#if !defined(LITE_VERSION)
#include "twin_detect.h"

#include "core/display.h"
#include "core/mykeyboard.h"
#include "core/sd_functions.h"
#include "core/utils.h"
#include "core/wifi/wifi_common.h"
#include "esp_wifi.h"
#include "wifi_spectrum.h"
#include <WiFi.h>
#include <globals.h>
#include <vector>

// Passive: it only scans and compares, it never connects or transmits anything but the
// probe requests of a normal WiFi scan.

static const char *TD_DIR = "/BruceTwinDetect";
static const char *TD_TRUSTED = "/BruceTwinDetect/trusted.csv"; // bssid,auth,ssid
static const char *TD_LOG = "/BruceTwinDetect/alerts.csv";
static const size_t TD_MAX_ALERTS = 24;

struct TwinAp {
    String ssid;
    String bssid;
    int auth;
};

enum TwinVerdict {
    TWIN_UNWATCHED, // nobody trusted this name
    TWIN_OK,
    TWIN_NEW_AP,   // same name and security, unknown device: a new mesh node or an imitation
    TWIN_SECURITY, // same name with a security type never seen for it: strong sign of an imitation
};

static TwinVerdict td_classify(const TwinAp &ap, const std::vector<TwinAp> &trusted) {
    bool watched = false, authKnown = false;
    for (const TwinAp &t : trusted) {
        if (t.ssid != ap.ssid) continue;
        watched = true;
        if (t.bssid == ap.bssid) return t.auth == ap.auth ? TWIN_OK : TWIN_SECURITY;
        if (t.auth == ap.auth) authKnown = true;
    }
    if (!watched) return TWIN_UNWATCHED;
    return authKnown ? TWIN_NEW_AP : TWIN_SECURITY;
}

static bool td_parse(const String &line, TwinAp &out) {
    int a = line.indexOf(',');
    int b = a < 0 ? -1 : line.indexOf(',', a + 1);
    if (a != 17 || b < 0 || b + 1 >= (int)line.length()) return false;
    out.bssid = line.substring(0, a);
    out.auth = line.substring(a + 1, b).toInt();
    out.ssid = line.substring(b + 1); // last field, so it may contain commas
    return true;
}

// Names with control characters would break the one-line-per-entry file.
static bool td_storable(const String &ssid) {
    if (ssid.length() == 0) return false;
    for (size_t i = 0; i < ssid.length(); i++)
        if ((uint8_t)ssid[i] < 32) return false;
    return true;
}

static String td_auth_name(int auth) {
    switch (auth) {
        case WIFI_AUTH_OPEN: return "Open";
        case WIFI_AUTH_WEP: return "WEP";
        case WIFI_AUTH_WPA_PSK: return "WPA";
        case WIFI_AUTH_WPA2_PSK: return "WPA2";
        case WIFI_AUTH_WPA_WPA2_PSK: return "WPA/WPA2";
        case WIFI_AUTH_WPA2_ENTERPRISE: return "WPA2-Ent";
        case WIFI_AUTH_WPA3_PSK: return "WPA3";
        case WIFI_AUTH_WPA2_WPA3_PSK: return "WPA2/WPA3";
        default: return "Auth " + String(auth);
    }
}

static bool td_fs(FS *&fs) {
    if (!getFsStorage(fs) || !fs) return false;
    return fs->exists(TD_DIR) || fs->mkdir(TD_DIR);
}

static std::vector<TwinAp> td_load() {
    std::vector<TwinAp> list;
    FS *fs = nullptr;
    if (!getFsStorage(fs) || !fs || !fs->exists(TD_TRUSTED)) return list;
    File file = fs->open(TD_TRUSTED, FILE_READ);
    while (file && file.available()) {
        String line = file.readStringUntil('\n');
        if (line.endsWith("\r")) line.remove(line.length() - 1);
        TwinAp ap;
        if (td_parse(line, ap)) list.push_back(ap);
    }
    if (file) file.close();
    return list;
}

static bool td_save(const std::vector<TwinAp> &list) {
    FS *fs = nullptr;
    if (!td_fs(fs)) return false;
    File file = fs->open(TD_TRUSTED, FILE_WRITE);
    if (!file) return false;
    for (const TwinAp &ap : list) file.printf("%s,%d,%s\n", ap.bssid.c_str(), ap.auth, ap.ssid.c_str());
    file.close();
    return true;
}

static bool td_log(const TwinAp &ap, TwinVerdict verdict, int channel, int rssi) {
    FS *fs = nullptr;
    if (!td_fs(fs)) return false;
    bool isNew = !fs->exists(TD_LOG);
    File file = fs->open(TD_LOG, FILE_APPEND);
    if (!file) return false;
    if (isNew) file.println("time,uptime_s,alert,bssid,security,channel,rssi,ssid");
    char when[20] = ""; // left empty while the clock has not been set
    time_t now = time(nullptr);
    struct tm t;
    if (now > 1700000000 && localtime_r(&now, &t)) strftime(when, sizeof(when), "%Y-%m-%d %H:%M:%S", &t);
    file.printf(
        "%s,%lu,%s,%s,%s,%d,%d,%s\n",
        when,
        (unsigned long)(millis() / 1000),
        verdict == TWIN_SECURITY ? "security" : "new_ap",
        ap.bssid.c_str(),
        td_auth_name(ap.auth).c_str(),
        channel,
        rssi,
        ap.ssid.c_str()
    );
    file.close();
    return true;
}

static void td_wifi_on() {
    ensureWifiPlatform();
    if (WiFi.getMode() == WIFI_MODE_NULL) WiFi.mode(WIFI_MODE_STA);
    wifiAllowChannels13();
}

static TwinAp td_scanned(int i) {
    TwinAp ap;
    ap.ssid = WiFi.SSID(i);
    ap.bssid = WiFi.BSSIDstr(i);
    ap.auth = (int)WiFi.encryptionType(i);
    return ap;
}

static void td_add(std::vector<TwinAp> &list, const TwinAp &ap) {
    for (TwinAp &t : list) {
        if (t.bssid == ap.bssid && t.ssid == ap.ssid) {
            t.auth = ap.auth;
            return;
        }
    }
    list.push_back(ap);
}

// Pick a name; every AP announcing it right now becomes trusted.
static void td_trust_menu() {
    displayTextLine("Scanning..");
    int n = WiFi.scanNetworks(false, false);
    std::vector<TwinAp> seen;
    for (int i = 0; i < n; i++) {
        TwinAp ap = td_scanned(i);
        if (td_storable(ap.ssid)) seen.push_back(ap);
    }
    WiFi.scanDelete();
    if (seen.empty()) {
        displayError("No networks found", true);
        return;
    }

    String chosen;
    std::vector<String> names;
    options = {};
    for (const TwinAp &ap : seen) {
        bool dup = false;
        for (const String &s : names) dup = dup || s == ap.ssid;
        if (dup) continue;
        names.push_back(ap.ssid);
        String name = ap.ssid;
        options.push_back({name.c_str(), [&chosen, name]() { chosen = name; }});
    }
    loopOptions(options);
    options.clear();
    if (chosen.length() == 0) return;

    std::vector<TwinAp> trusted = td_load();
    int added = 0;
    for (const TwinAp &ap : seen) {
        if (ap.ssid != chosen) continue;
        td_add(trusted, ap);
        added++;
    }
    if (td_save(trusted)) displaySuccess("Trusted: " + String(added) + " AP", true);
    else displayError("Could not save", true);
}

static void td_forget_menu() {
    std::vector<TwinAp> trusted = td_load();
    if (trusted.empty()) {
        displayInfo("No trusted networks", true);
        return;
    }
    String chosen;
    std::vector<String> names;
    options = {};
    for (const TwinAp &ap : trusted) {
        bool dup = false;
        for (const String &s : names) dup = dup || s == ap.ssid;
        if (dup) continue;
        names.push_back(ap.ssid);
        String name = ap.ssid;
        options.push_back({name.c_str(), [&chosen, name]() { chosen = name; }});
    }
    loopOptions(options);
    options.clear();
    if (chosen.length() == 0) return;

    std::vector<TwinAp> kept;
    for (const TwinAp &ap : trusted)
        if (ap.ssid != chosen) kept.push_back(ap);
    if (td_save(kept)) displaySuccess("Forgotten", true);
    else displayError("Could not save", true);
}

struct TwinAlert {
    TwinAp ap;
    TwinVerdict verdict;
    int channel;
    int rssi;
};

static void td_draw(const std::vector<TwinAlert> &alerts, size_t top, size_t trustedCount, uint32_t scans) {
    drawMainBorderWithTitle("Twin Detect");
    int y = BORDER_PAD_Y + FM * LH + 4;
    const int step = FONT_H(FP) + 3;
    const int maxChars = (tftWidth - 2 * BORDER_PAD_X) / (FONT_W(FP));
    auto line = [&](String s, uint16_t color) {
        if ((int)s.length() > maxChars) s = s.substring(0, maxChars);
        tft.setTextColor(color, bruceConfig.bgColor);
        tft.drawString(s, BORDER_PAD_X, y, 1);
        y += step;
    };

    tft.setTextSize(FP);
    line("Trusted AP: " + String(trustedCount) + "   Scans: " + String(scans), bruceConfig.priColor);
    if (alerts.empty()) { line(scans ? "No imitations seen" : "Scanning..", bruceConfig.priColor); }
    for (size_t i = top; i < alerts.size() && y + 2 * step < tftHeight - 2 * step; i++) {
        const TwinAlert &a = alerts[i];
        bool bad = a.verdict == TWIN_SECURITY;
        line(String(bad ? "! SECURITY CHANGED " : "? NEW AP ") + a.ap.ssid, bad ? TFT_RED : TFT_YELLOW);
        line(
            "  " + a.ap.bssid + " " + td_auth_name(a.ap.auth) + " ch" + String(a.channel) + " " +
                String(a.rssi) + "dBm",
            bruceConfig.priColor
        );
    }
    y = tftHeight - 2 * step;
    line(alerts.empty() ? "ESC: exit" : "SEL: trust an AP  ESC: exit", bruceConfig.priColor);
}

static void td_monitor() {
    std::vector<TwinAp> trusted = td_load();
    if (trusted.empty()) {
        displayInfo("Trust a network first", true);
        return;
    }

    std::vector<TwinAlert> alerts;
    size_t top = 0;
    uint32_t scans = 0;
    bool logWarned = false;
    bool redraw = true;
    WiFi.scanNetworks(true, false);

    for (;;) {
        if (redraw) {
            td_draw(alerts, top, trusted.size(), scans);
            redraw = false;
        }
        if (check(EscPress)) break;
        if (check(NextPress) && top + 1 < alerts.size()) {
            top++;
            redraw = true;
        }
        if (check(PrevPress) && top > 0) {
            top--;
            redraw = true;
        }
        if (check(SelPress) && !alerts.empty()) {
            int pick = -1;
            options = {};
            for (size_t i = 0; i < alerts.size(); i++) {
                String label = alerts[i].ap.bssid + " " + alerts[i].ap.ssid;
                options.push_back({label.c_str(), [&pick, i]() { pick = (int)i; }});
            }
            options.push_back({"Back", []() {}});
            loopOptions(options);
            options.clear();
            if (pick >= 0) {
                td_add(trusted, alerts[pick].ap);
                if (!td_save(trusted)) displayError("Could not save", true);
                alerts.erase(alerts.begin() + pick);
                top = 0;
            }
            if (returnToMenu) break;
            redraw = true;
        }

        int n = WiFi.scanComplete();
        if (n == WIFI_SCAN_RUNNING) {
            vTaskDelay(pdMS_TO_TICKS(20));
            continue;
        }
        for (int i = 0; i < n; i++) {
            TwinAp ap = td_scanned(i);
            TwinVerdict verdict = td_classify(ap, trusted);
            if (verdict != TWIN_NEW_AP && verdict != TWIN_SECURITY) continue;

            bool known = false;
            for (TwinAlert &a : alerts) {
                if (a.ap.bssid != ap.bssid || a.ap.ssid != ap.ssid || a.ap.auth != ap.auth) continue;
                a.channel = WiFi.channel(i);
                a.rssi = WiFi.RSSI(i);
                known = true;
            }
            if (known || alerts.size() >= TD_MAX_ALERTS) continue;
            TwinAlert alert = {ap, verdict, (int)WiFi.channel(i), (int)WiFi.RSSI(i)};
            // Worst first, so a changed security type is never hidden below the fold
            if (verdict == TWIN_SECURITY) alerts.insert(alerts.begin(), alert);
            else alerts.push_back(alert);
            wakeUpScreen();
            if (!td_log(ap, verdict, alert.channel, alert.rssi) && !logWarned) {
                logWarned = true;
                displayWarning("Alerts not saved", false);
            }
        }
        if (n >= 0) scans++;
        WiFi.scanDelete();
        WiFi.scanNetworks(true, false);
        redraw = true;
        vTaskDelay(pdMS_TO_TICKS(20));
    }

    esp_wifi_scan_stop();
    WiFi.scanDelete();
}

void twin_detect_menu() {
    bool wasOff = WiFi.getMode() == WIFI_MODE_NULL;
    td_wifi_on();
    returnToMenu = false;
    while (!returnToMenu) {
        int choice = -1; // run after loopOptions returns: the actions reuse the global options list
        options = {
            {"Monitor",        [&]() { choice = 0; }},
            {"Trust network",  [&]() { choice = 1; }},
            {"Forget network", [&]() { choice = 2; }},
        };
        addOptionToMainMenu();
        loopOptions(options, MENU_TYPE_SUBMENU, "Twin Detect");
        options.clear();
        if (choice == 0) td_monitor();
        else if (choice == 1) td_trust_menu();
        else if (choice == 2) td_forget_menu();
        else break;
    }
    if (wasOff) wifiDisconnect();
}

#endif
