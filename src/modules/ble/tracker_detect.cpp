#if !defined(LITE_VERSION)
#include "tracker_detect.h"

#include "ble_common.h"
#include "core/display.h"
#include "core/mykeyboard.h"
#include "core/sd_functions.h"
#include <algorithm>
#include <globals.h>

// Passive scan only: nothing is transmitted and no tracker is contacted.
//
// A tracker away from its owner keeps the same address for about a day, so an address that has
// been around for TRK_FOLLOW_MS is worth a look. It is a hint, not proof: a tag that belongs to a
// neighbour behaves the same while you stay in one place. Walking away tells them apart.
static const uint32_t TRK_FOLLOW_MS = 10UL * 60UL * 1000UL;
static const uint32_t TRK_GONE_MS = 3UL * 60UL * 1000UL; // unheard this long: start counting again
static const int TRK_MAX = 32;
static const char *TRK_DIR = "/BruceTrackers";
static const char *TRK_LOG = "/BruceTrackers/alerts.csv";

struct Tracker {
    uint8_t addr[6];
    const char *kind;
    uint32_t first;
    uint32_t last;
    int8_t rssi;
    bool logged;
};

// Shared with the scan callback, which runs in the BLE task. Guarded by trk_mux.
static portMUX_TYPE trk_mux = portMUX_INITIALIZER_UNLOCKED;
static Tracker trk_list[TRK_MAX];
static int trk_count = 0;

// Manufacturer data, company id included. Null when it is not a tracker away from its owner.
static const char *trk_from_manufacturer(const uint8_t *d, size_t len) {
    // Apple, "Find My" frame (0x12) in its separated form (length 0x19)
    if (len < 5 || d[0] != 0x4C || d[1] != 0x00 || d[2] != 0x12 || d[3] != 0x19) return nullptr;
    switch (d[4] & 0x18) {
        case 0x10: return "AirTag";
        case 0x18: return "AirPods";
        default: return "Find My";
    }
}

static const char *trk_from_service(uint16_t uuid, const uint8_t *d, size_t len) {
    switch (uuid) {
        case 0xFD5A: return len >= 1 && (d[0] & 0xF8) == 0x10 ? "SmartTag" : nullptr;
        case 0xFEED: return len >= 2 && d[0] == 0x02 && d[1] == 0x00 ? "Tile" : nullptr;
        // Google shares this id with Eddystone beacons, told apart by the frame type
        case 0xFEAA: return len >= 1 && (d[0] == 0x40 || d[0] == 0x41) ? "Google tag" : nullptr;
        // Common format for unwanted tracker alerts; bit 0 set = its owner is nearby
        case 0xFCB2: return len >= 2 && !(d[1] & 0x01) ? "Tracker" : nullptr;
        default: return nullptr;
    }
}

static void trk_seen(const uint8_t *addr, const char *kind, int8_t rssi, uint32_t now) {
    portENTER_CRITICAL(&trk_mux);
    int i = 0;
    while (i < trk_count && memcmp(trk_list[i].addr, addr, 6) != 0) i++;
    bool fresh = i == trk_count;
    if (fresh) {
        if (trk_count < TRK_MAX) {
            trk_count++;
        } else { // full: reuse the one that has been silent the longest
            i = 0;
            for (int k = 1; k < TRK_MAX; k++)
                if (now - trk_list[k].last > now - trk_list[i].last) i = k;
        }
        memcpy(trk_list[i].addr, addr, 6);
    }
    Tracker &t = trk_list[i];
    if (fresh || now - t.last > TRK_GONE_MS) {
        t.first = now;
        t.logged = false;
    }
    t.kind = kind;
    t.last = now;
    t.rssi = rssi;
    portEXIT_CRITICAL(&trk_mux);
}

static bool trk_following(const Tracker &t, uint32_t now) {
    return now - t.last <= TRK_GONE_MS && t.last - t.first >= TRK_FOLLOW_MS;
}

class TrackerScanCallbacks : public NimBLEScanCallbacks {
    void onResult(const NimBLEAdvertisedDevice *dev) override {
        const char *kind = nullptr;
        for (uint8_t i = 0; !kind && i < dev->getManufacturerDataCount(); i++) {
            std::string d = dev->getManufacturerData(i);
            kind = trk_from_manufacturer((const uint8_t *)d.data(), d.size());
        }
        static const uint16_t uuids[] = {0xFD5A, 0xFEED, 0xFEAA, 0xFCB2};
        for (size_t i = 0; !kind && i < sizeof(uuids) / sizeof(uuids[0]); i++) {
            std::string d = dev->getServiceData(NimBLEUUID(uuids[i]));
            kind = trk_from_service(uuids[i], (const uint8_t *)d.data(), d.size());
        }
        if (kind) trk_seen(dev->getAddress().getVal(), kind, dev->getRSSI(), millis());
    }
};
static TrackerScanCallbacks trk_callbacks;

static String trk_mac(const Tracker &t) {
    char s[18];
    // NimBLE keeps the address least significant byte first
    snprintf(
        s,
        sizeof(s),
        "%02X:%02X:%02X:%02X:%02X:%02X",
        t.addr[5],
        t.addr[4],
        t.addr[3],
        t.addr[2],
        t.addr[1],
        t.addr[0]
    );
    return String(s);
}

static bool trk_log(const Tracker &t) {
    FS *fs = nullptr;
    if (!getFsStorage(fs) || !fs) return false;
    if (!fs->exists(TRK_DIR) && !fs->mkdir(TRK_DIR)) return false;
    bool isNew = !fs->exists(TRK_LOG);
    File file = fs->open(TRK_LOG, FILE_APPEND);
    if (!file) return false;
    if (isNew) file.println("time,uptime_s,kind,address,minutes,rssi");
    char when[20] = ""; // left empty while the clock has not been set
    time_t now = time(nullptr);
    struct tm tmNow;
    if (now > 1700000000 && localtime_r(&now, &tmNow))
        strftime(when, sizeof(when), "%Y-%m-%d %H:%M:%S", &tmNow);
    file.printf(
        "%s,%lu,%s,%s,%lu,%d\n",
        when,
        (unsigned long)(millis() / 1000),
        t.kind,
        trk_mac(t).c_str(),
        (unsigned long)((t.last - t.first) / 60000),
        t.rssi
    );
    file.close();
    return true;
}

void tracker_detect() {
    bool wasActive = BLEDevice::isInitialized();
    returnToMenu = false;
    if (!ble_scan_setup() || !pBLEScan) return; // it already told the user why

    portENTER_CRITICAL(&trk_mux);
    trk_count = 0;
    portEXIT_CRITICAL(&trk_mux);

    pBLEScan->clearResults();
    pBLEScan->setScanCallbacks(&trk_callbacks, true);
    pBLEScan->setActiveScan(false);
    pBLEScan->setMaxResults(0); // results go through the callback, none are stored

    drawMainBorderWithTitle("Tracker Detect");
    const int step = FONT_H(FP) + 4;
    const int topY = BORDER_PAD_Y + FM * LH + 4;
    const int rows = max(1, (tftHeight - topY - BORDER_PAD_X) / step - 2);
    const int maxChars = (tftWidth - 2 * BORDER_PAD_X) / (FONT_W(FP));
    auto line = [&](int row, String s, uint16_t color) {
        if ((int)s.length() > maxChars) s = s.substring(0, maxChars);
        while ((int)s.length() < maxChars) s += ' '; // overwrite the previous text without flicker
        tft.setTextSize(FP);
        tft.setTextColor(color, bruceConfig.bgColor);
        tft.drawString(s, BORDER_PAD_X, topY + row * step, 1);
    };

    int top = 0;
    uint32_t lastDraw = 0;
    bool logFailed = false;
    static Tracker view[TRK_MAX]; // static: too big for the task stack

    while (!check(EscPress) && !returnToMenu) {
        if (!pBLEScan->isScanning() && !pBLEScan->start(0, false)) {
            displayError("BLE scan failed", true);
            break;
        }
        bool move = false;
        if (check(NextPress)) {
            top++;
            move = true;
        }
        if (check(PrevPress)) {
            top--;
            move = true;
        }
        if (!move && lastDraw && millis() - lastDraw < 1000) {
            vTaskDelay(pdMS_TO_TICKS(20));
            continue;
        }
        lastDraw = millis();

        portENTER_CRITICAL(&trk_mux);
        int n = trk_count;
        memcpy(view, trk_list, n * sizeof(Tracker));
        portEXIT_CRITICAL(&trk_mux);
        uint32_t now = millis(); // after the copy, so no entry is newer than it

        int alerts = 0;
        for (int i = 0; i < n; i++) {
            if (!trk_following(view[i], now)) continue;
            alerts++;
            if (view[i].logged) continue;
            wakeUpScreen();
            logFailed = !trk_log(view[i]);
            portENTER_CRITICAL(&trk_mux);
            for (int k = 0; k < trk_count; k++)
                if (memcmp(trk_list[k].addr, view[i].addr, 6) == 0) trk_list[k].logged = true;
            portEXIT_CRITICAL(&trk_mux);
        }
        // Longest around first
        std::sort(view, view + n, [](const Tracker &a, const Tracker &b) {
            return a.last - a.first > b.last - b.first;
        });
        top = constrain(top, 0, max(0, n - rows));

        if (alerts) {
            line(0, "! " + String(alerts) + " near you for 10+ min" + (logFailed ? "  NO LOG" : ""), TFT_RED);
        } else {
            line(0, "Trackers away from owner: " + String(n), bruceConfig.priColor);
        }
        for (int r = 0; r < rows; r++) {
            if (top + r >= n) {
                line(r + 1, "", bruceConfig.priColor);
                continue;
            }
            const Tracker &t = view[top + r];
            bool gone = now - t.last > TRK_GONE_MS;
            String s = String(t.kind) + " " + String((t.last - t.first) / 60000) + "min " +
                       (gone ? String("gone") : String(t.rssi) + "dBm") + " " + trk_mac(t);
            line(r + 1, s, trk_following(t, now) ? TFT_RED : (gone ? TFT_DARKGREY : bruceConfig.priColor));
        }
        line(rows + 1, "Walk away to confirm   ESC: exit", bruceConfig.priColor);
    }

    pBLEScan->stop();
    pBLEScan->setMaxResults(0xFF);
    pBLEScan->setActiveScan(true);
    if (!wasActive) stopBLEStack();
}

#endif
