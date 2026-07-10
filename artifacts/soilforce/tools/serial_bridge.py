#!/usr/bin/env python3
"""
Huygens SoilForce — Serial-to-API bridge.

Runs on a PC/laptop that has an Arduino, ESP32, ESP8266, or other
microcontroller connected over USB. It reads newline-delimited JSON
sensor readings from the device's Serial Monitor output and forwards
each one to the real Supabase ingest_reading RPC over HTTPS — the same
endpoint a WiFi-connected device would call directly.

Use this when your device has no WiFi/network of its own and only
talks over USB serial to a computer that does.

Firmware side (Arduino/ESP32/ESP8266, C++) should print ONE line of
JSON per reading, e.g.:

    Serial.println("{\"soil_moisture\":41.2,\"temperature\":22.5,\"humidity\":55.1}");

Supported reading fields (all optional, all numbers):
    soil_moisture, temperature, humidity, pressure, rainfall, light,
    soil_temperature, soil_ph, wind_speed, uv_index, battery_voltage

Setup:
    pip install pyserial requests
    python serial_bridge.py --port /dev/ttyUSB0 --baud 115200 \
        --supabase-url https://YOUR-PROJECT.supabase.co \
        --anon-key YOUR_ANON_KEY \
        --ingest-token YOUR_STATION_INGEST_TOKEN

Or set environment variables instead of flags:
    SOILFORCE_SERIAL_PORT, SOILFORCE_BAUD_RATE,
    SUPABASE_URL, SUPABASE_ANON_KEY, SOILFORCE_INGEST_TOKEN

The ingest token comes from the "Register a station" flow in the
SoilForce web app (Stations page) — each station has its own token,
and the ingest_reading Postgres function (see supabase/schema.sql)
validates it server-side before writing the reading and marking the
station "active". No Supabase auth session is required for ingestion;
only the per-station token, kept secret by the person running this
script.
"""

import argparse
import json
import os
import sys
import time
from typing import Optional

import requests
import serial

READING_FIELDS = {
    "soil_moisture": "p_soil_moisture",
    "temperature": "p_temperature",
    "humidity": "p_humidity",
    "pressure": "p_pressure",
    "rainfall": "p_rainfall",
    "light": "p_light",
    "battery_voltage": "p_battery_voltage",
}


def build_rpc_url(supabase_url: str) -> str:
    return supabase_url.rstrip("/") + "/rest/v1/rpc/ingest_reading"


def post_reading(
    rpc_url: str,
    anon_key: str,
    ingest_token: str,
    reading: dict,
    timeout: float = 10.0,
) -> requests.Response:
    payload = {"p_ingest_token": ingest_token}
    for source_key, rpc_key in READING_FIELDS.items():
        if source_key in reading and reading[source_key] is not None:
            payload[rpc_key] = reading[source_key]

    headers = {
        "apikey": anon_key,
        "Authorization": f"Bearer {anon_key}",
        "Content-Type": "application/json",
    }
    return requests.post(rpc_url, headers=headers, json=payload, timeout=timeout)


def parse_line(line: str) -> Optional[dict]:
    line = line.strip()
    if not line:
        return None
    try:
        data = json.loads(line)
    except json.JSONDecodeError:
        return None
    if not isinstance(data, dict):
        return None
    return data


def run(args: argparse.Namespace) -> None:
    rpc_url = build_rpc_url(args.supabase_url)
    print(f"[serial_bridge] listening on {args.port} @ {args.baud} baud")
    print(f"[serial_bridge] forwarding to {rpc_url}")

    ser = serial.Serial(args.port, args.baud, timeout=1)
    time.sleep(2)  # allow boards that reset on connect to settle

    try:
        while True:
            raw = ser.readline().decode("utf-8", errors="replace")
            reading = parse_line(raw)
            if reading is None:
                if raw.strip():
                    print(f"[serial_bridge] skipping non-JSON line: {raw.strip()!r}")
                continue

            try:
                response = post_reading(
                    rpc_url, args.anon_key, args.ingest_token, reading
                )
            except requests.RequestException as exc:
                print(f"[serial_bridge] request failed: {exc}", file=sys.stderr)
                continue

            if response.ok:
                print(f"[serial_bridge] ingested: {reading}")
            else:
                print(
                    f"[serial_bridge] ingest failed ({response.status_code}): {response.text}",
                    file=sys.stderr,
                )
    except KeyboardInterrupt:
        print("\n[serial_bridge] stopped")
    finally:
        ser.close()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument(
        "--port",
        default=os.environ.get("SOILFORCE_SERIAL_PORT"),
        help="Serial port, e.g. /dev/ttyUSB0, /dev/cu.usbserial-XXXX, or COM3",
    )
    parser.add_argument(
        "--baud",
        type=int,
        default=int(os.environ.get("SOILFORCE_BAUD_RATE", "115200")),
        help="Serial baud rate (must match Serial.begin(...) in firmware)",
    )
    parser.add_argument(
        "--supabase-url",
        default=os.environ.get("SUPABASE_URL"),
        help="Your Supabase project URL, e.g. https://xxxx.supabase.co",
    )
    parser.add_argument(
        "--anon-key",
        default=os.environ.get("SUPABASE_ANON_KEY"),
        help="Your Supabase project anon/public API key",
    )
    parser.add_argument(
        "--ingest-token",
        default=os.environ.get("SOILFORCE_INGEST_TOKEN"),
        help="The station's ingest_token, shown after registering a station in the web app",
    )
    args = parser.parse_args()

    missing = [
        name
        for name, value in (
            ("--port", args.port),
            ("--supabase-url", args.supabase_url),
            ("--anon-key", args.anon_key),
            ("--ingest-token", args.ingest_token),
        )
        if not value
    ]
    if missing:
        parser.error(f"missing required arguments/env vars: {', '.join(missing)}")

    return args


if __name__ == "__main__":
    run(parse_args())
