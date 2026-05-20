import type { Fan } from "@/types/scada"

// ── Temperature Ranges (°C) ─────────────────────────────────────────────────
export const TEMP_LOW_MIN = 40
export const TEMP_LOW_MAX = 60
export const TEMP_HIGH_MIN = 60
export const TEMP_HIGH_MAX = 80
export const TEMP_ABSOLUTE_MIN = 20
export const TEMP_ABSOLUTE_MAX = 100

// ── Pressure Ranges (bar) ───────────────────────────────────────────────────
export const PRESSURE_MIN = 3
export const PRESSURE_IDEAL = 5
export const PRESSURE_MAX = 7
export const PRESSURE_ABSOLUTE_MIN = 0
export const PRESSURE_ABSOLUTE_MAX = 10

// ── Fan Configuration ───────────────────────────────────────────────────────
export const FANS_LOW_TEMP_COUNT = 8
export const FANS_HIGH_TEMP_COUNT = 2
export const FANS_TOTAL = FANS_LOW_TEMP_COUNT + FANS_HIGH_TEMP_COUNT

export const DEFAULT_FANS: Fan[] = [
  ...Array.from({ length: FANS_LOW_TEMP_COUNT }, (_, i) => ({
    id: i + 1,
    name: `FAN-${String(i + 1).padStart(2, "0")}`,
    type: "LOW_TEMP" as const,
    status: false,
    mode: "AUTO" as const,
  })),
  ...Array.from({ length: FANS_HIGH_TEMP_COUNT }, (_, i) => ({
    id: FANS_LOW_TEMP_COUNT + i + 1,
    name: `FAN-${String(FANS_LOW_TEMP_COUNT + i + 1).padStart(2, "0")}`,
    type: "HIGH_TEMP" as const,
    status: false,
    mode: "AUTO" as const,
  })),
]

// ── WebSocket ───────────────────────────────────────────────────────────────
export const WS_URL = `ws://${window.location.hostname}:1880/ws/scada`
export const WS_RECONNECT_INTERVAL = 3000
export const WS_MAX_RECONNECT_ATTEMPTS = 20
export const WS_HEARTBEAT_INTERVAL = 30000

// ── History ─────────────────────────────────────────────────────────────────
export const HISTORY_RECORD_INTERVAL = 60000 // 1 minute
