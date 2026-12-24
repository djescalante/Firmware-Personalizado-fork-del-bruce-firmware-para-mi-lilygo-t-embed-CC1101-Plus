#include "bright.h"
#include <Arduino.h>
#include <driver/gpio.h>
#include <math.h>

uint16_t hal_bright_curve(uint8_t percent, const HalBrightCurve &curve) {
    if (percent > 100) percent = 100;
    float linear = percent / 100.0f;
    float scaled = curve.gamma == 1.0f ? linear : powf(linear, curve.gamma);
    uint16_t duty = curve.pwm_min + (uint16_t)roundf(scaled * (curve.pwm_max - curve.pwm_min));
    return curve.invert ? (uint16_t)(curve.pwm_min + curve.pwm_max - duty) : duty;
}

void hal_bright_attach(const uint8_t *pins, uint8_t pin_count) {
    for (uint8_t i = 0; i < pin_count; i++) ledcAttach(pins[i], HAL_BRIGHT_PWM_FREQ, HAL_BRIGHT_PWM_RES_BITS);
}

void hal_bright_set(const uint8_t *pins, uint8_t pin_count, uint8_t percent, const HalBrightCurve &curve) {
    uint16_t duty = hal_bright_curve(percent, curve);
    for (uint8_t i = 0; i < pin_count; i++) {
        if (!ledcWrite(pins[i], duty)) {
            ledcDetach(pins[i]);
            ledcAttach(pins[i], HAL_BRIGHT_PWM_FREQ, HAL_BRIGHT_PWM_RES_BITS);
            ledcWrite(pins[i], duty);
        }
    }
    vTaskDelay(pdMS_TO_TICKS(10));
}

uint8_t hal_bright_aw9364_level(uint8_t percent) {
    if (percent > 100) percent = 100;
    return (percent * HAL_BRIGHT_AW9364_LEVELS + 99) / 100; // round up: only 0% is off
}

uint8_t hal_bright_aw9364_pulses(uint8_t fromLevel, uint8_t toLevel) {
    return (HAL_BRIGHT_AW9364_LEVELS + fromLevel - toLevel) % HAL_BRIGHT_AW9364_LEVELS;
}

void hal_bright_aw9364_set(uint8_t pin, uint8_t percent) {
    // The dimming timer (input task) and the menus (loop task) both get here.
    static SemaphoreHandle_t mutex = xSemaphoreCreateMutex();
    static portMUX_TYPE pulseMux = portMUX_INITIALIZER_UNLOCKED;
    static bool ready = false;
    static uint8_t level = 0;

    const uint8_t target = hal_bright_aw9364_level(percent);
    const gpio_num_t gpio = (gpio_num_t)pin;

    xSemaphoreTake(mutex, portMAX_DELAY);
    if (!ready || (target == 0 && level != 0)) {
        // Off. Also done once at boot, as the chip may still hold a level from the launcher.
        if (!ready) pinMode(pin, OUTPUT);
        gpio_set_level(gpio, 0);
        delay(5); // longer than the 2.5 ms shutdown time
        level = 0;
        ready = true;
    }
    if (target != level) {
        // No interrupts between pulses: a stretched LOW would turn the chip off mid-count.
        portENTER_CRITICAL(&pulseMux);
        if (level == 0) {
            gpio_set_level(gpio, 1);
            delayMicroseconds(30); // start-up time
            level = HAL_BRIGHT_AW9364_LEVELS;
        }
        for (uint8_t n = hal_bright_aw9364_pulses(level, target); n > 0; n--) {
            gpio_set_level(gpio, 0);
            delayMicroseconds(2);
            gpio_set_level(gpio, 1);
            delayMicroseconds(2);
        }
        level = target;
        portEXIT_CRITICAL(&pulseMux);
    }
    xSemaphoreGive(mutex);
}
