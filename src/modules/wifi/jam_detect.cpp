#if !defined(LITE_VERSION)
#include "jam_detect.h"

#include "esp_err.h"
#include "esp_wifi.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "nvs_flash.h"

#include "core/display.h"
#include "core/mykeyboard.h"
#include "core/sd_functions.h"
#include "core/wifi/wifi_common.h"
#include "wifi_spectrum.h"
#include <Arduino.h>
#include <globals.h>

static const uint8_t JD_CHANNELS[] = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13};
static const int JD_NCH = sizeof(JD_CHANNELS) / sizeof(JD_CHANNELS[0]);

// HARDWARE CONSTRAINT: the ESP32 has a single WiFi radio, so it can only listen to
// one channel at a time. We hop quickly, and when a channel shows any deauth we stay
// on it for a full second to measure its real rate. A lone deauth is normal traffic
// (a client leaving, an AP kicking an idle station), so it must not raise the alert.
static const uint16_t JD_DWELL = 110;       // ms per quiet channel; just over one beacon interval
static const uint16_t JD_CONFIRM = 1000;    // ms on a channel where deauths were seen
static const uint32_t JD_LOG_EVERY = 10000; // ms between log lines for the same channel
static const char *JD_LOG_DIR = "/BruceJamDetect";
static const char *JD_LOG_FILE = "/BruceJamDetect/events.csv";

// A network named by the deauth frames of the current window.
struct JdTarget {
    uint8_t bssid[6];
    uint8_t dest[6]; // last station addressed (ff:ff:ff:ff:ff:ff = everyone)
    uint16_t reason;
    uint16_t count;
    char ssid[33]; // filled from a beacon of the same BSSID, if one is heard
};
static const int JD_MAX_TARGETS = 6;

// Shared with the RX callback, which runs in the WiFi task. Guarded by jd_mux.
static portMUX_TYPE jd_mux = portMUX_INITIALIZER_UNLOCKED;
static JdTarget jd_targets[JD_MAX_TARGETS];
static int jd_ntargets = 0;
static uint32_t jd_deauth = 0;

static void jd_rx_cb(void *buf, wifi_promiscuous_pkt_type_t type) {
    const wifi_promiscuous_pkt_t *pkt = (const wifi_promiscuous_pkt_t *)buf;
    if (!pkt || type != WIFI_PKT_MGMT) return;
    const uint8_t *f = pkt->payload;
    int len = (int)pkt->rx_ctrl.sig_len - 4; // without FCS
    if (len < 24) return;
    uint8_t fsub = f[0] >> 4; // 0x0C deauth, 0x0A disassoc, 0x08 beacon, 0x05 probe response
    const uint8_t *bssid = f + 16;

    if (fsub == 0x0C || fsub == 0x0A) {
        portENTER_CRITICAL(&jd_mux);
        jd_deauth++;
        int i = 0;
        while (i < jd_ntargets && memcmp(jd_targets[i].bssid, bssid, 6) != 0) i++;
        if (i == jd_ntargets && jd_ntargets < JD_MAX_TARGETS) {
            memset(&jd_targets[i], 0, sizeof(JdTarget));
            memcpy(jd_targets[i].bssid, bssid, 6);
            jd_ntargets++;
        }
        if (i < jd_ntargets) {
            memcpy(jd_targets[i].dest, f + 4, 6);
            // Protected (802.11w) frames carry an encrypted body, so no readable reason
            if (len >= 26 && !(f[1] & 0x40)) jd_targets[i].reason = f[24] | (f[25] << 8);
            if (jd_targets[i].count < UINT16_MAX) jd_targets[i].count++;
        }
        portEXIT_CRITICAL(&jd_mux);
    } else if ((fsub == 0x08 || fsub == 0x05) && len >= 38 && f[36] == 0) {
        int n = f[37]; // the SSID element is always the first one
        if (n == 0 || n > 32 || 38 + n > len) return;
        portENTER_CRITICAL(&jd_mux);
        for (int i = 0; i < jd_ntargets; i++) {
            if (jd_targets[i].ssid[0] || memcmp(jd_targets[i].bssid, bssid, 6) != 0) continue;
            // The name comes from the air: keep only what is safe to draw and to write as CSV
            for (int k = 0; k < n; k++) {
                char c = (char)f[38 + k];
                bool safe = c >= 32 && c < 127 && c != '"' && c != ',';
                jd_targets[i].ssid[k] = safe ? c : '?';
            }
            jd_targets[i].ssid[n] = 0;
        }
        portEXIT_CRITICAL(&jd_mux);
    }
}

static void jd_reset_window() {
    portENTER_CRITICAL(&jd_mux);
    jd_deauth = 0;
    jd_ntargets = 0;
    portEXIT_CRITICAL(&jd_mux);
}

static uint32_t jd_count() {
    portENTER_CRITICAL(&jd_mux);
    uint32_t n = jd_deauth;
    portEXIT_CRITICAL(&jd_mux);
    return n;
}

// Copies the network named by most deauths in this window. False when there is none.
static bool jd_top_target(JdTarget &out) {
    bool found = false;
    portENTER_CRITICAL(&jd_mux);
    for (int i = 0; i < jd_ntargets; i++) {
        if (!found || jd_targets[i].count > out.count) out = jd_targets[i];
        found = true;
    }
    portEXIT_CRITICAL(&jd_mux);
    return found;
}

static String jd_mac(const uint8_t *m) {
    char s[18];
    snprintf(s, sizeof(s), "%02X:%02X:%02X:%02X:%02X:%02X", m[0], m[1], m[2], m[3], m[4], m[5]);
    return String(s);
}

// Appends one attack to the CSV, on the SD card or LittleFS. False if it could not be written.
static bool jd_log(uint8_t ch, uint16_t rate, const JdTarget &t) {
    FS *fs = nullptr;
    if (!getFsStorage(fs) || !fs) return false;
    if (!fs->exists(JD_LOG_DIR) && !fs->mkdir(JD_LOG_DIR)) return false;
    bool isNew = !fs->exists(JD_LOG_FILE);
    File file = fs->open(JD_LOG_FILE, FILE_APPEND);
    if (!file) return false;
    if (isNew) file.println("time,uptime_s,channel,deauth_per_s,bssid,ssid,dest,reason");

    char when[20] = ""; // left empty while the clock has not been set
    time_t now = time(nullptr);
    struct tm tmNow;
    if (now > 1700000000 && localtime_r(&now, &tmNow))
        strftime(when, sizeof(when), "%Y-%m-%d %H:%M:%S", &tmNow);
    file.printf(
        "%s,%lu,%u,%u,%s,%s,%s,%u\n",
        when,
        (unsigned long)(millis() / 1000),
        ch,
        rate,
        jd_mac(t.bssid).c_str(),
        t.ssid,
        jd_mac(t.dest).c_str(),
        t.reason
    );
    file.close();
    return true;
}

static void jd_start_wifi() {
    ensureWifiPlatform();
    nvs_flash_init();
    wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
    esp_err_t e = esp_wifi_init(&cfg);
    if (e != ESP_OK && e != ESP_ERR_WIFI_INIT_STATE)
        Serial.printf("[JamDetect] wifi_init: %s\n", esp_err_to_name(e));
    esp_wifi_set_storage(WIFI_STORAGE_RAM);
    esp_wifi_set_mode(WIFI_MODE_STA);
    e = esp_wifi_start();
    if (e != ESP_OK && e != ESP_ERR_WIFI_INIT_STATE)
        Serial.printf("[JamDetect] wifi_start: %s\n", esp_err_to_name(e));
    esp_wifi_disconnect(); // drop any STA association so channel hopping isn't locked to one channel
    wifiAllowChannels13();
    esp_wifi_set_promiscuous(true);
    // deauth, disassoc and beacons are all management frames
    wifi_promiscuous_filter_t filt = {};
    filt.filter_mask = WIFI_PROMIS_FILTER_MASK_MGMT;
    esp_wifi_set_promiscuous_filter(&filt);
    esp_wifi_set_promiscuous_rx_cb(jd_rx_cb);
}

static void jd_stop_wifi() {
    esp_wifi_set_promiscuous(false);
    esp_wifi_set_promiscuous_rx_cb(NULL);
    esp_wifi_stop();
    wifiDisconnect();
    vTaskDelay(1 / portTICK_RATE_MS);
}

// Rates are unbounded, so normalise against twice the alert threshold: a channel
// sitting exactly on the threshold fills half the lobe and anything past double
// it saturates. Keeps the shared spectrum view fed with plain 0-100 levels.
static void jd_normalize(const uint16_t *src, uint8_t *dst, uint32_t thr) {
    uint32_t scale = thr * 2;
    if (scale < 4) scale = 4;
    for (int i = 0; i < JD_NCH; i++) {
        uint8_t ch = JD_CHANNELS[i];
        uint32_t v = (uint32_t)src[ch] * 100UL / scale;
        dst[ch] = (uint8_t)(v > 100 ? 100 : v);
    }
}

void jam_detect_setup() {
    returnToMenu = false;

    uint16_t dps[WifiSpectrumView::CH_MAX] = {0};  // last measured deauth/s per channel (latched)
    uint16_t peak[WifiSpectrumView::CH_MAX] = {0}; // peak-hold
    uint8_t lvl[WifiSpectrumView::CH_MAX] = {0};   // dps[] scaled to the 0-100 the view wants
    uint8_t lvlPeak[WifiSpectrumView::CH_MAX] = {0};
    uint32_t threshold = 10; // deauth/s to flag (adjustable)
    int idx = 0;
    int attackCh = -1;
    String attackNet[WifiSpectrumView::CH_MAX]; // network hit on each channel
    uint32_t lastLog[WifiSpectrumView::CH_MAX] = {0};
    uint32_t logged = 0;
    bool logFailed = false;

    WifiSpectrumView view;
    if (!view.begin("Jam Detect")) {
        displayError("Out of memory", true);
        return;
    }

    jd_start_wifi();
    view.commit(lvl, JD_CHANNELS[0]);
    view.status("CH" + String(JD_CHANNELS[0]) + " scanning  thr" + String(threshold) + "/s");

    for (;;) {
        if (returnToMenu) break;

        uint8_t ch = JD_CHANNELS[idx];
        esp_wifi_set_channel(ch, WIFI_SECOND_CHAN_NONE);
        vTaskDelay(5 / portTICK_PERIOD_MS); // brief radio settle (kept short vs the dwell)

        jd_reset_window();

        // Short listen; the first deauth extends it to JD_CONFIRM so the rate is counted over
        // a real second instead of being extrapolated from a single frame. The alert is still
        // drawn as soon as the count reaches the threshold.
        bool tripped = false;
        uint32_t window = JD_DWELL;
        uint32_t t0 = millis();
        uint32_t lastFrame = 0;
        while (millis() - t0 < window) {
            if (check(EscPress)) {
                returnToMenu = true;
                break;
            }
            // Boards with an encoder only report Prev/Next
            if ((check(UpPress) || check(NextPress)) && threshold < 250) threshold += 5;
            if ((check(DownPress) || check(PrevPress)) && threshold > 5) threshold -= 5;

            uint32_t seen = jd_count();
            if (seen > 0) window = JD_CONFIRM;
            if (!tripped && seen >= threshold) {
                tripped = true;
                attackCh = ch;
                view.status("! ATTACK CH" + String(ch) + "  measuring...", true);
            }
            // Keep the trace breathing between hops; the dwell is short, so this
            // usually lands once per channel.
            if (millis() - lastFrame >= 60) {
                lastFrame = millis();
                view.animate(lvl, lvlPeak, ch, attackCh >= 0);
            }
            vTaskDelay(5 / portTICK_PERIOD_MS);
        }
        if (returnToMenu) break;

        uint32_t d = jd_count() * 1000UL / window;
        if (d > 65535) d = 65535;
        dps[ch] = (uint16_t)d;
        if (dps[ch] > peak[ch]) peak[ch] = dps[ch];

        JdTarget target;
        if (dps[ch] >= threshold && jd_top_target(target)) {
            attackNet[ch] = target.ssid[0] ? String(target.ssid) : jd_mac(target.bssid);
            if (lastLog[ch] == 0 || millis() - lastLog[ch] >= JD_LOG_EVERY) {
                lastLog[ch] = millis();
                logFailed = !jd_log(ch, dps[ch], target);
                if (!logFailed) logged++;
            }
        }

        // Worst channel at/over the threshold. Readings persist until the channel is visited
        // again, so an attack stays flagged while we listen elsewhere.
        attackCh = -1;
        uint16_t worst = 0;
        for (int i = 0; i < JD_NCH; i++) {
            uint8_t c = JD_CHANNELS[i];
            if (dps[c] >= threshold && dps[c] >= worst) {
                worst = dps[c];
                attackCh = c;
            }
        }

        jd_normalize(dps, lvl, threshold);
        jd_normalize(peak, lvlPeak, threshold);

        view.animate(lvl, lvlPeak, ch, attackCh >= 0);
        view.commit(lvl, ch);
        if (attackCh >= 0) {
            view.status(
                "! ATTACK CH" + String(attackCh) + " " + String(dps[attackCh]) + "/s " + attackNet[attackCh] +
                    (logFailed ? "  NO LOG" : ""),
                true
            );
        } else {
            view.status("CH" + String(ch) + " clear  thr" + String(threshold) + "/s  log" + String(logged));
        }

        idx = (idx + 1) % JD_NCH;
        if (idx == 0) drawStatusBar(); // keep battery/clock fresh once per sweep
    }

    view.end();
    jd_stop_wifi();
}

#endif
