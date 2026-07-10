# SoilForce Serial Bridge

A real, runnable Python backend for stations whose microcontroller has no
WiFi of its own and can only talk over USB serial to a computer.

## When to use this

- Your board (e.g. plain Arduino Uno without WiFi) is plugged into a PC/Raspberry Pi via USB.
- The board prints one line of JSON per reading to its Serial Monitor.
- This script runs on that computer, reads each line, and POSTs it to the
  same Supabase `ingest_reading` RPC that WiFi-connected boards call directly.

## Setup

```bash
cd artifacts/soilforce/tools
pip install -r requirements.txt
python serial_bridge.py \
  --port /dev/ttyUSB0 \
  --baud 115200 \
  --supabase-url https://YOUR-PROJECT.supabase.co \
  --anon-key YOUR_SUPABASE_ANON_KEY \
  --ingest-token YOUR_STATION_INGEST_TOKEN
```

All four values can also be set as environment variables
(`SOILFORCE_SERIAL_PORT`, `SOILFORCE_BAUD_RATE`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `SOILFORCE_INGEST_TOKEN`) instead of flags.

Find your station's ingest token on the Stations page in the SoilForce app
after registering a station — it's shown once, with a copy button.

## Firmware side

Your Arduino/ESP32/ESP8266 sketch should print exactly one JSON object per
line over Serial, for example:

```cpp
Serial.println("{\"soil_moisture\":41.2,\"temperature\":22.5,\"humidity\":55.1}");
```

Any subset of these numeric fields is accepted: `soil_moisture`,
`temperature`, `humidity`, `pressure`, `rainfall`, `light`,
`battery_voltage`.

This script is a real, working backend — not a mock. Every reading it
forwards lands in your Supabase `readings` table exactly like a
directly-WiFi-connected station.
