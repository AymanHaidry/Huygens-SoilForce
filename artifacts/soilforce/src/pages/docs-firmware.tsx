import { useState } from "react";
import { ClipboardCopy, CheckCircle } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string ?? "https://YOUR-REF.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string ?? "YOUR_ANON_KEY";
const INGEST_ENDPOINT = `${SUPABASE_URL}/rest/v1/rpc/ingest_reading`;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
    >
      {copied ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function CodeBlock({ code, lang = "cpp" }: { code: string; lang?: string }) {
  return (
    <div className="rounded-xl overflow-hidden border border-border/20 my-4">
      <div className="bg-[#2d2d2d] px-4 py-2 flex items-center justify-between">
        <span className="text-xs text-gray-400 font-mono">{lang}</span>
        <CopyButton text={code} />
      </div>
      <pre className="bg-[#1e1e1e] p-5 overflow-x-auto text-sm text-gray-300 font-mono leading-relaxed whitespace-pre">{code}</pre>
    </div>
  );
}

function Section({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-20">
      <h2 className="text-2xl font-serif text-foreground mb-1">{title}</h2>
      {subtitle && <p className="text-muted-foreground mb-6">{subtitle}</p>}
      {!subtitle && <div className="mb-6" />}
      {children}
    </section>
  );
}

const ESP32_FULL = `// SoilForce ESP32 firmware — full example
// Reads capacitive soil moisture + DHT22 air temp/humidity,
// posts a reading every 60 s. Works on any ESP32 DevKit board.
//
// Libraries needed (install via Arduino IDE Library Manager):
//   DHT sensor library  by Adafruit  (+ Adafruit Unified Sensor)
//   ArduinoJson          by Benoit Blanchon

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "DHT.h"

// ── Config ─────────────────────────────────────────────────
const char* WIFI_SSID        = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD    = "YOUR_WIFI_PASSWORD";
const char* SUPABASE_URL     = "${SUPABASE_URL}";
const char* SUPABASE_ANON    = "${SUPABASE_ANON_KEY}";
const char* INGEST_TOKEN     = "YOUR_STATION_INGEST_TOKEN";   // from Stations page
const int   POST_INTERVAL_S  = 60;   // reading frequency in seconds

// ── Pin assignments ─────────────────────────────────────────
#define MOISTURE_PIN   34    // ADC pin for capacitive soil moisture sensor
#define DHT_PIN        4     // DHT22 data pin
#define DHT_TYPE       DHT22

// ── Calibration (adjust to your sensor) ─────────────────────
// Read raw ADC when sensor is in dry air → AIR_VALUE
// Read raw ADC when sensor is submerged  → WATER_VALUE
const int AIR_VALUE   = 3400;
const int WATER_VALUE = 1400;

DHT dht(DHT_PIN, DHT_TYPE);

// ── Setup ────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  dht.begin();

  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" connected: " + WiFi.localIP().toString());
}

// ── Helpers ──────────────────────────────────────────────────
float readSoilMoisture() {
  int raw = analogRead(MOISTURE_PIN);
  float pct = map(raw, AIR_VALUE, WATER_VALUE, 0, 100);
  return constrain(pct, 0.0, 100.0);
}

bool postReading(float moisture, float temperature, float humidity) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  String url = String(SUPABASE_URL) + "/rest/v1/rpc/ingest_reading";
  http.begin(url);
  http.addHeader("apikey",        SUPABASE_ANON);
  http.addHeader("Authorization", String("Bearer ") + SUPABASE_ANON);
  http.addHeader("Content-Type",  "application/json");

  StaticJsonDocument<256> doc;
  doc["p_ingest_token"] = INGEST_TOKEN;
  doc["p_soil_moisture"] = moisture;
  doc["p_temperature"]   = temperature;
  doc["p_humidity"]       = humidity;

  String body;
  serializeJson(doc, body);

  int code = http.POST(body);
  http.end();

  Serial.printf("POST %d  moisture=%.1f%%  temp=%.1fC  hum=%.1f%%\\n",
                code, moisture, temperature, humidity);
  return code == 200;
}

// ── Loop ─────────────────────────────────────────────────────
void loop() {
  float moisture    = readSoilMoisture();
  float temperature = dht.readTemperature();
  float humidity    = dht.readHumidity();

  if (!isnan(temperature) && !isnan(humidity)) {
    postReading(moisture, temperature, humidity);
  } else {
    Serial.println("DHT read failed — skipping");
  }

  delay(POST_INTERVAL_S * 1000UL);
}`;

const ESP8266_FULL = `// SoilForce ESP8266 firmware (NodeMCU / Wemos D1 Mini)
// Minimal: soil moisture only.  Add more sensors as needed.
//
// Libraries: ArduinoJson (Benoit Blanchon)

#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>

const char* WIFI_SSID    = "YOUR_WIFI_SSID";
const char* WIFI_PASS    = "YOUR_WIFI_PASSWORD";
const char* SUPABASE_URL = "${SUPABASE_URL}";
const char* ANON_KEY     = "${SUPABASE_ANON_KEY}";
const char* TOKEN        = "YOUR_STATION_INGEST_TOKEN";

#define MOISTURE_PIN A0   // Only one ADC pin on ESP8266
#define AIR_VALUE   950
#define WATER_VALUE 450

void setup() {
  Serial.begin(115200);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(400); Serial.print("."); }
  Serial.println("\\nWiFi OK");
}

void loop() {
  int raw = analogRead(MOISTURE_PIN);
  float pct = constrain(map(raw, AIR_VALUE, WATER_VALUE, 0, 100), 0.0, 100.0);

  WiFiClientSecure client;
  client.setInsecure();   // for dev; use fingerprint in production
  HTTPClient http;
  http.begin(client, String(SUPABASE_URL) + "/rest/v1/rpc/ingest_reading");
  http.addHeader("apikey",       ANON_KEY);
  http.addHeader("Authorization","Bearer " + String(ANON_KEY));
  http.addHeader("Content-Type", "application/json");

  StaticJsonDocument<128> doc;
  doc["p_ingest_token"]  = TOKEN;
  doc["p_soil_moisture"] = pct;
  String body; serializeJson(doc, body);

  int code = http.POST(body);
  Serial.printf("POST %d  moisture=%.1f%%\\n", code, pct);
  http.end();

  delay(60000);
}`;

const ARDUINO_UNO_WIFI = `// SoilForce Arduino Uno WiFi Rev2 firmware
// Uses the WiFiNINA library (pre-installed in Arduino IDE for Uno WiFi Rev2)
//
// Libraries: WiFiNINA (Arduino), ArduinoJson (Benoit Blanchon)

#include <WiFiNINA.h>
#include <ArduinoJson.h>

const char* SSID     = "YOUR_WIFI_SSID";
const char* PASS     = "YOUR_WIFI_PASSWORD";
const char* HOST     = "YOUR-REF.supabase.co";   // just the hostname
const char* ANON_KEY = "${SUPABASE_ANON_KEY}";
const char* TOKEN    = "YOUR_STATION_INGEST_TOKEN";

WiFiSSLClient client;

void setup() {
  Serial.begin(9600);
  while (!Serial);
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\\nWiFi connected");
}

void loop() {
  float moisture = analogRead(A0) / 1023.0 * 100.0;   // simple ratio — calibrate properly

  if (client.connect(HOST, 443)) {
    StaticJsonDocument<128> doc;
    doc["p_ingest_token"]  = TOKEN;
    doc["p_soil_moisture"] = moisture;
    String body; serializeJson(doc, body);

    String req = "POST /rest/v1/rpc/ingest_reading HTTP/1.1\\r\\n";
    req += "Host: " + String(HOST) + "\\r\\n";
    req += "apikey: " + String(ANON_KEY) + "\\r\\n";
    req += "Authorization: Bearer " + String(ANON_KEY) + "\\r\\n";
    req += "Content-Type: application/json\\r\\n";
    req += "Content-Length: " + String(body.length()) + "\\r\\n";
    req += "Connection: close\\r\\n\\r\\n";
    req += body;
    client.print(req);

    while (client.available()) { String line = client.readStringUntil('\\n'); Serial.println(line); }
    client.stop();
  } else {
    Serial.println("Connection failed");
  }
  delay(60000);
}`;

const RASPBERRY_PI = `#!/usr/bin/env python3
"""
SoilForce Raspberry Pi sensor script.

Reads soil moisture via MCP3008 ADC over SPI, air temperature + humidity
via a DHT22, then POSTs a reading every 60 seconds.

Hardware:
  - MCP3008 ADC connected to SPI0 (GPIO 10/9/11/8)
  - Capacitive soil moisture sensor output → MCP3008 CH0
  - DHT22 data pin → GPIO 4

Dependencies:
  pip install adafruit-circuitpython-mcp3xxx adafruit-circuitpython-dht requests
"""

import time
import board
import busio
import adafruit_dht
import digitalio
import adafruit_mcp3xxx.mcp3008 as MCP
from adafruit_mcp3xxx.analog_in import AnalogIn
import requests

# ── Config ──────────────────────────────────────────────────
SUPABASE_URL  = "${SUPABASE_URL}"
ANON_KEY      = "${SUPABASE_ANON_KEY}"
INGEST_TOKEN  = "YOUR_STATION_INGEST_TOKEN"   # from Stations page
INTERVAL_S    = 60

# ── Calibration ─────────────────────────────────────────────
AIR_VOLTAGE   = 3.3     # volts when sensor is in dry air
WATER_VOLTAGE = 1.5     # volts when sensor is submerged

# ── Hardware init ────────────────────────────────────────────
spi  = busio.SPI(clock=board.SCK, MISO=board.MISO, MOSI=board.MOSI)
cs   = digitalio.DigitalInOut(board.D8)
mcp  = MCP.MCP3008(spi, cs)
chan = AnalogIn(mcp, MCP.P0)
dht  = adafruit_dht.DHT22(board.D4, use_pulseio=False)

RPC_URL = f"{SUPABASE_URL}/rest/v1/rpc/ingest_reading"
HEADERS = {
    "apikey":        ANON_KEY,
    "Authorization": f"Bearer {ANON_KEY}",
    "Content-Type":  "application/json",
}

def read_moisture_pct() -> float:
    v = chan.voltage
    pct = (AIR_VOLTAGE - v) / (AIR_VOLTAGE - WATER_VOLTAGE) * 100
    return max(0.0, min(100.0, pct))

def post_reading(moisture: float, temperature: float, humidity: float) -> None:
    payload = {
        "p_ingest_token":  INGEST_TOKEN,
        "p_soil_moisture": round(moisture, 1),
        "p_temperature":   round(temperature, 1),
        "p_humidity":      round(humidity, 1),
    }
    r = requests.post(RPC_URL, headers=HEADERS, json=payload, timeout=10)
    print(f"POST {r.status_code}  moisture={moisture:.1f}%  temp={temperature:.1f}°C  hum={humidity:.1f}%")

if __name__ == "__main__":
    print(f"SoilForce station starting — posting every {INTERVAL_S}s")
    while True:
        try:
            moisture    = read_moisture_pct()
            temperature = dht.temperature
            humidity    = dht.humidity
            if temperature is not None and humidity is not None:
                post_reading(moisture, temperature, humidity)
            else:
                print("DHT read failed, skipping")
        except Exception as e:
            print(f"Error: {e}")
        time.sleep(INTERVAL_S)`;

const CURL_TEST = `# Quick smoke-test — paste your real values and run this on any machine.
# A 200 OK response means your ingest endpoint is working.

curl -X POST \\
  "${INGEST_ENDPOINT}" \\
  -H "apikey: ${SUPABASE_ANON_KEY.slice(0, 20)}...YOUR_ANON_KEY" \\
  -H "Authorization: Bearer YOUR_ANON_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "p_ingest_token":  "YOUR_STATION_INGEST_TOKEN",
    "p_soil_moisture": 42.5,
    "p_temperature":   21.3,
    "p_humidity":      58.1
  }'`;

const WIRING_ESP32 = `Capacitive soil moisture sensor → ESP32 DevKit v1
─────────────────────────────────────────────────
Sensor VCC   →  3.3V  (pin 3V3)
Sensor GND   →  GND
Sensor AOUT  →  GPIO 34  (ADC1_CH6, input-only)

DHT22 → ESP32
─────────────────────────────────────────────────
DHT22 VCC   →  3.3V  (or 5V — check your module)
DHT22 GND   →  GND
DHT22 DATA  →  GPIO 4
              (add 10kΩ pull-up resistor DATA→VCC if bare sensor; 
               not needed if your module has one built in)

Notes:
• GPIO 34–39 are input-only ADC pins; use them for analog sensors.
• Avoid GPIO 12 at boot (strapping pin) — can cause boot issues if HIGH.
• Place a 100nF decoupling capacitor between VCC and GND close to the sensor.`;

const CALIBRATION = `Calibrating your capacitive soil moisture sensor
─────────────────────────────────────────────────
Capacitive sensors output a voltage (or raw ADC value) that
varies inversely with moisture. Higher value = drier.

Step 1: Measure AIR_VALUE
  • Leave the sensor in dry air for 5 minutes
  • Read the raw ADC in setup():  Serial.println(analogRead(MOISTURE_PIN));
  • Record this value → your AIR_VALUE constant

Step 2: Measure WATER_VALUE
  • Submerge ONLY the sensing area (below the line on the PCB) in water
  • Read raw ADC again
  • Record → your WATER_VALUE constant

Step 3: Map to percentage
  int raw = analogRead(MOISTURE_PIN);
  float pct = map(raw, AIR_VALUE, WATER_VALUE, 0, 100);
  pct = constrain(pct, 0.0, 100.0);

Step 4: Field verification
  • Test in bone-dry soil (should read near 0–10%)
  • Test in freshly watered soil (should read 60–90%)
  • Adjust AIR_VALUE / WATER_VALUE if readings are out of range`;

export default function DocsFirmware() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-12">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-3">Firmware Guide</h1>
        <p className="text-lg text-muted-foreground">
          Real, working firmware for every supported board. Copy, fill in your WiFi + ingest token, flash, done.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <a href="#esp32" className="text-primary hover:underline">ESP32 →</a>
          <a href="#esp8266" className="text-primary hover:underline">ESP8266 →</a>
          <a href="#uno-wifi" className="text-primary hover:underline">Arduino Uno WiFi →</a>
          <a href="#pi" className="text-primary hover:underline">Raspberry Pi →</a>
          <a href="#wiring" className="text-primary hover:underline">Wiring →</a>
          <a href="#calibration" className="text-primary hover:underline">Calibration →</a>
          <a href="#curl" className="text-primary hover:underline">Test with curl →</a>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-12 text-sm text-amber-800">
        <strong>Before you flash:</strong> complete the <a href="/docs/setup" className="underline underline-offset-2">setup guide</a> (schema applied, account created, station registered) so you have a real ingest token to paste in.
      </div>

      <Section id="esp32" title="ESP32 DevKit" subtitle="The most popular SoilForce build. Dual-core, WiFi + BLE, plenty of ADC pins.">
        <p className="text-sm text-muted-foreground mb-2">
          Install libraries via <strong>Arduino IDE → Sketch → Include Library → Manage Libraries</strong>:
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono mx-1">DHT sensor library</code> (Adafruit),
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono mx-1">Adafruit Unified Sensor</code>,
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono mx-1">ArduinoJson</code> (Blanchon).
        </p>
        <CodeBlock code={ESP32_FULL} lang="cpp — ESP32" />
      </Section>

      <Section id="esp8266" title="ESP8266 NodeMCU / Wemos D1 Mini" subtitle="Lower-cost option. Only one ADC pin (A0) so best for single-sensor setups.">
        <CodeBlock code={ESP8266_FULL} lang="cpp — ESP8266" />
      </Section>

      <Section id="uno-wifi" title="Arduino Uno WiFi Rev2" subtitle="Uses the NINA WiFi co-processor via the WiFiNINA library. No ESP needed.">
        <p className="text-sm text-muted-foreground mb-2">
          Install: <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">WiFiNINA</code> (Arduino),
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono mx-1">ArduinoJson</code>.
        </p>
        <CodeBlock code={ARDUINO_UNO_WIFI} lang="cpp — Arduino Uno WiFi Rev2" />
      </Section>

      <Section id="pi" title="Raspberry Pi" subtitle="Runs full Python. Great for multi-sensor arrays, camera modules, or local logging.">
        <CodeBlock code={RASPBERRY_PI} lang="python — Raspberry Pi (all models)" />
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-800 mt-2">
          For a plain Arduino Uno (no WiFi) connected to a Raspberry Pi or any laptop over USB, use the <strong>serial bridge</strong> script instead: <a href="/docs/hardware#serial" className="underline underline-offset-2">Hardware Guide → Serial Bridge</a>.
        </div>
      </Section>

      <Section id="wiring" title="Wiring reference">
        <CodeBlock code={WIRING_ESP32} lang="wiring — ESP32 + capacitive moisture + DHT22" />
      </Section>

      <Section id="calibration" title="Sensor calibration">
        <CodeBlock code={CALIBRATION} lang="calibration procedure" />
      </Section>

      <Section id="curl" title="Test with curl" subtitle="Verify your ingest endpoint works before flashing — run this from any terminal.">
        <CodeBlock code={CURL_TEST} lang="bash" />
        <p className="text-sm text-muted-foreground mt-2">
          A <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">200</code> response with a JSON reading object means the RPC is live and your token is valid.
          A <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">400</code> with <em>"invalid ingest token"</em> means the token is wrong or the station doesn't exist.
        </p>
      </Section>
    </div>
  );
}
