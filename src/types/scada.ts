// ── System Modes ────────────────────────────────────────────────────────────
export type SystemMode = "AUTO" | "MANUAL"

// ── Fan Types ───────────────────────────────────────────────────────────────
export type FanType = "LOW_TEMP" | "HIGH_TEMP"

export interface Fan {
  id: number
  name: string
  type: FanType
  status: boolean
  mode: SystemMode
}

// ── Telemetry ───────────────────────────────────────────────────────────────
export interface TelemetryData {
  temperature: number
  pressure: number
  fansActive: number
  mode: SystemMode
  timestamp: string
}

// ── Alarms ──────────────────────────────────────────────────────────────────
export type AlarmSeverity = "INFO" | "WARNING" | "CRITICAL"
export type AlarmStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED"

export interface Alarm {
  id: string
  severity: AlarmSeverity
  message: string
  timestamp: string
  status: AlarmStatus
}

// ── History ─────────────────────────────────────────────────────────────────
export interface HistoryRecord {
  timestamp: string
  temperature: number
  pressure: number
  fansActive: number
}

export type HistoryRange = "1h" | "24h" | "7d"

// ── WebSocket Messages ──────────────────────────────────────────────────────
export type WsIncoming =
  | {
      type: "telemetry"
      temperature: number
      pressure: number
      fansActive: number
      mode: SystemMode
    }
  | {
      type: "fan_update"
      fanId: number
      status: boolean
      mode: SystemMode
    }
  | {
      type: "alarm"
      severity: AlarmSeverity
      message: string
      timestamp: string
    }

export type WsOutgoing =
  | { action: "toggle_fan"; fanId: number; status: boolean }
  | { action: "set_mode"; mode: SystemMode }

// ── Connection ──────────────────────────────────────────────────────────────
export type ConnectionStatus = "connected" | "connecting" | "disconnected"
