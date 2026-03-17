from __future__ import annotations

import os
from datetime import datetime
from typing import Any

import requests


TOMORROW_IO_URL = "https://api.tomorrow.io/v4/weather/forecast"
OPENWEATHERMAP_ONECALL_URL = "https://api.openweathermap.org/data/3.0/onecall"


def _coerce_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _parse_iso_timestamp(value: str | None) -> str:
    if not value:
        return datetime.utcnow().isoformat()
    try:
        if value.endswith("Z"):
            value = value.replace("Z", "+00:00")
        return datetime.fromisoformat(value).isoformat()
    except ValueError:
        return datetime.utcnow().isoformat()


def get_tomorrowio_data(lat: float, lon: float) -> list[dict[str, Any]]:
    """Fetch 1-hour forecast from Tomorrow.io and normalize to common weather schema."""
    api_key = os.getenv("TOMORROW_IO_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Tomorrow.io API key is not configured")

    response = requests.get(
        TOMORROW_IO_URL,
        params={
            "location": f"{lat},{lon}",
            "timesteps": "1h",
            "units": "metric",
            "apikey": api_key,
        },
        timeout=12,
    )
    response.raise_for_status()

    intervals = (
        response.json()
        .get("timelines", {})
        .get("hourly", [])
    )

    rows: list[dict[str, Any]] = []
    for entry in intervals[:48]:
        values = entry.get("values", {})
        rows.append(
            {
                "temperature": _coerce_float(values.get("temperature")),
                "humidity": _coerce_float(values.get("humidity")),
                "wind_speed": _coerce_float(values.get("windSpeed")),
                "precipitation": _coerce_float(values.get("precipitationIntensity")),
                "rain_probability": _coerce_float(values.get("precipitationProbability")),
                "timestamp": _parse_iso_timestamp(entry.get("time")),
            }
        )

    if not rows:
        raise RuntimeError("Tomorrow.io response missing hourly data")

    return rows


def get_openweathermap_data(lat: float, lon: float) -> list[dict[str, Any]]:
    """Fetch hourly weather from OpenWeatherMap OneCall and normalize fields."""
    api_key = os.getenv("OPENWEATHERMAP_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("OpenWeatherMap API key is not configured")

    response = requests.get(
        OPENWEATHERMAP_ONECALL_URL,
        params={
            "lat": lat,
            "lon": lon,
            "appid": api_key,
            "units": "metric",
            "exclude": "current,minutely,daily,alerts",
        },
        timeout=12,
    )
    response.raise_for_status()

    hourly = response.json().get("hourly", [])
    rows: list[dict[str, Any]] = []

    for item in hourly[:48]:
        rain_amount = 0.0
        rain_field = item.get("rain")
        if isinstance(rain_field, dict):
            rain_amount = _coerce_float(rain_field.get("1h"), 0.0)

        rows.append(
            {
                "temperature": _coerce_float(item.get("temp")),
                "humidity": _coerce_float(item.get("humidity")),
                "wind_speed": _coerce_float(item.get("wind_speed")),
                "precipitation": rain_amount,
                "rain_probability": _coerce_float(item.get("pop"), 0.0) * 100.0,
                "timestamp": datetime.utcfromtimestamp(int(item.get("dt", 0))).isoformat(),
            }
        )

    if not rows:
        raise RuntimeError("OpenWeatherMap response missing hourly data")

    return rows
