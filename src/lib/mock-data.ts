import type { Alarm, Fan, HistoryRecord } from "@/types/scada"
import {
  DEFAULT_FANS,
  FANS_LOW_TEMP_COUNT,
  FANS_HIGH_TEMP_COUNT,
} from "@/lib/constants"

// ── Random Helpers ──────────────────────────────────────────────────────────

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function randomInt(min: number, max: number): number {
  return Math.floor(randomBetween(min, max + 1))
}

// ── Mock Telemetry ──────────────────────────────────────────────────────────

let mockTemp = 45
let mockPressure = 5.0
let mockTempDirection = 1

export function generateMockTelemetry() {
  // Simulate gradual temperature change with occasional spikes
  mockTempDirection =
    Math.random() > 0.95
      ? -mockTempDirection
      : mockTempDirection
  mockTemp += mockTempDirection * randomBetween(0.1, 1.5)
  mockTemp = Math.max(25, Math.min(90, mockTemp))

  // Pressure oscillates around ideal
  mockPressure += randomBetween(-0.3, 0.3)
  mockPressure = Math.max(1, Math.min(9, mockPressure))

  // Determine active fans based on temperature
  let fansActive = 0
  if (mockTemp >= 40) {
    const lowRatio = Math.min((mockTemp - 40) / 20, 1)
    fansActive = Math.ceil(lowRatio * FANS_LOW_TEMP_COUNT)
  }
  if (mockTemp >= 60) {
    const highRatio = Math.min((mockTemp - 60) / 20, 1)
    fansActive += Math.ceil(highRatio * FANS_HIGH_TEMP_COUNT)
  }

  return {
    type: "telemetry" as const,
    temperature: Math.round(mockTemp * 10) / 10,
    pressure: Math.round(mockPressure * 100) / 100,
    fansActive,
    mode: "AUTO" as const,
  }
}

// ── Mock Fans ───────────────────────────────────────────────────────────────

export function generateMockFans(temperature: number): Fan[] {
  return DEFAULT_FANS.map((fan) => {
    let shouldBeActive = false

    if (fan.type === "LOW_TEMP") {
      const threshold = 40 + ((fan.id - 1) / FANS_LOW_TEMP_COUNT) * 20
      shouldBeActive = temperature >= threshold
    } else {
      const highIdx = fan.id - FANS_LOW_TEMP_COUNT
      const threshold = 60 + ((highIdx - 1) / FANS_HIGH_TEMP_COUNT) * 20
      shouldBeActive = temperature >= threshold
    }

    return { ...fan, status: shouldBeActive, mode: "AUTO" as const }
  })
}

// ── Mock Alarms ─────────────────────────────────────────────────────────────

const ALARM_TEMPLATES = [
  {
    severity: "CRITICAL" as const,
    message: "Temperatura excede límite máximo (80°C)",
  },
  {
    severity: "WARNING" as const,
    message: "Temperatura en zona HIGH TEMP (>60°C)",
  },
  { severity: "CRITICAL" as const, message: "Presión fuera de rango" },
  { severity: "WARNING" as const, message: "Presión baja - revisar sistema" },
  { severity: "WARNING" as const, message: "Presión alta - aliviar sistema" },
  {
    severity: "INFO" as const,
    message: "Modo manual activado por operador",
  },
  { severity: "CRITICAL" as const, message: "Falla en ventilador FAN-03" },
  {
    severity: "WARNING" as const,
    message: "Pérdida de comunicación con PLC",
  },
  {
    severity: "INFO" as const,
    message: "Sistema restaurado a modo automático",
  },
  {
    severity: "CRITICAL" as const,
    message: "Temperatura crítica - activación de emergencia",
  },
]

export function generateMockAlarms(count = 15): Alarm[] {
  const now = Date.now()
  return Array.from({ length: count }, (_, i) => {
    const template =
      ALARM_TEMPLATES[randomInt(0, ALARM_TEMPLATES.length - 1)]
    const statuses = ["ACTIVE", "ACKNOWLEDGED", "RESOLVED"] as const
    return {
      id: `ALM-MOCK-${String(i + 1).padStart(3, "0")}`,
      severity: template.severity,
      message: template.message,
      timestamp: new Date(
        now - i * randomInt(120000, 600000),
      ).toISOString(),
      status: statuses[randomInt(0, 2)],
    }
  })
}

// ── Mock History ────────────────────────────────────────────────────────────

export function generateMockHistory(
  range: "1h" | "24h" | "7d",
): HistoryRecord[] {
  const now = Date.now()
  let points: number
  let intervalMs: number

  switch (range) {
    case "1h":
      points = 60
      intervalMs = 60000 // 1 minute
      break
    case "24h":
      points = 288
      intervalMs = 300000 // 5 minutes
      break
    case "7d":
      points = 336
      intervalMs = 1800000 // 30 minutes
      break
  }

  let temp = 45
  let pressure = 5.0

  return Array.from({ length: points }, (_, i) => {
    // Smooth sinusoidal variation with noise
    const t = (i / points) * Math.PI * 4
    temp = 50 + 15 * Math.sin(t) + randomBetween(-2, 2)
    temp = Math.max(25, Math.min(85, temp))

    pressure = 5 + 1.5 * Math.sin(t * 0.7) + randomBetween(-0.3, 0.3)
    pressure = Math.max(1.5, Math.min(8.5, pressure))

    let fansActive = 0
    if (temp >= 40) {
      const ratio = Math.min((temp - 40) / 20, 1)
      fansActive = Math.ceil(ratio * FANS_LOW_TEMP_COUNT)
    }
    if (temp >= 60) {
      const ratio = Math.min((temp - 60) / 20, 1)
      fansActive += Math.ceil(ratio * FANS_HIGH_TEMP_COUNT)
    }

    return {
      timestamp: new Date(now - (points - i) * intervalMs).toISOString(),
      temperature: Math.round(temp * 10) / 10,
      pressure: Math.round(pressure * 100) / 100,
      fansActive,
    }
  })
}
