import {
  PRESSURE_MAX,
  PRESSURE_MIN,
  TEMP_HIGH_MAX,
  TEMP_HIGH_MIN,
  TEMP_LOW_MAX,
  TEMP_LOW_MIN,
  FANS_LOW_TEMP_COUNT,
} from "./constants"

// ── Temperature Utilities ───────────────────────────────────────────────────

export type StatusLevel = "normal" | "warning" | "critical"

export function getTemperatureStatus(temp: number): StatusLevel {
  if (temp < TEMP_LOW_MIN) return "normal"
  if (temp <= TEMP_LOW_MAX) return "normal"
  if (temp <= TEMP_HIGH_MAX) return "warning"
  return "critical"
}

export function getTemperatureColor(temp: number): string {
  if (temp < TEMP_LOW_MIN) return "var(--scada-active)"
  if (temp <= TEMP_LOW_MAX) return "var(--scada-active)"
  if (temp <= TEMP_HIGH_MIN) return "var(--scada-warning)"
  if (temp <= TEMP_HIGH_MAX) return "var(--scada-warning)"
  return "var(--scada-critical)"
}

// ── Pressure Utilities ──────────────────────────────────────────────────────

export function getPressureStatus(pressure: number): StatusLevel {
  if (pressure < PRESSURE_MIN || pressure > PRESSURE_MAX) return "critical"
  if (
    pressure < PRESSURE_MIN + 0.5 ||
    pressure > PRESSURE_MAX - 0.5
  )
    return "warning"
  return "normal"
}

export function getPressureColor(pressure: number): string {
  const status = getPressureStatus(pressure)
  if (status === "critical") return "var(--scada-critical)"
  if (status === "warning") return "var(--scada-warning)"
  return "var(--scada-active)"
}

// ── System Status ───────────────────────────────────────────────────────────

export function getSystemStatus(
  temp: number,
  pressure: number,
): StatusLevel {
  const tStatus = getTemperatureStatus(temp)
  const pStatus = getPressureStatus(pressure)
  if (tStatus === "critical" || pStatus === "critical") return "critical"
  if (tStatus === "warning" || pStatus === "warning") return "warning"
  return "normal"
}

export function getSystemStatusLabel(status: StatusLevel): string {
  switch (status) {
    case "normal":
      return "NORMAL"
    case "warning":
      return "PRECAUCIÓN"
    case "critical":
      return "CRÍTICO"
  }
}

// ── Fan Logic ───────────────────────────────────────────────────────────────

/**
 * Determines how many fans should be active in AUTO mode based on temperature.
 * LOW_TEMP fans (1-8): activate proportionally between 40-60°C
 * HIGH_TEMP fans (9-10): activate when temp > 60°C
 */
export function getAutoFanCount(temperature: number): {
  lowTemp: number
  highTemp: number
} {
  let lowTemp = 0
  let highTemp = 0

  if (temperature >= TEMP_LOW_MIN) {
    const ratio = Math.min(
      (temperature - TEMP_LOW_MIN) / (TEMP_LOW_MAX - TEMP_LOW_MIN),
      1,
    )
    lowTemp = Math.ceil(ratio * FANS_LOW_TEMP_COUNT)
  }

  if (temperature >= TEMP_HIGH_MIN) {
    const ratio = Math.min(
      (temperature - TEMP_HIGH_MIN) / (TEMP_HIGH_MAX - TEMP_HIGH_MIN),
      1,
    )
    highTemp = Math.ceil(ratio * 2)
  }

  return { lowTemp, highTemp }
}

// ── Formatting ──────────────────────────────────────────────────────────────

export function formatTimestamp(ts: string): string {
  const date = new Date(ts)
  return date.toLocaleString("es-EC", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
}

export function formatTime(ts: string): string {
  const date = new Date(ts)
  return date.toLocaleTimeString("es-EC", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}
