import { create } from "zustand"
import type {
  Alarm,
  AlarmStatus,
  ConnectionStatus,
  Fan,
  HistoryRecord,
  SystemMode,
  WsOutgoing,
} from "@/types/scada"
import { DEFAULT_FANS } from "@/lib/constants"

// ── Store Interface ─────────────────────────────────────────────────────────

interface ScadaState {
  // Telemetry
  temperature: number
  pressure: number
  fansActive: number
  mode: SystemMode

  // Fans
  fans: Fan[]

  // Alarms
  alarms: Alarm[]

  // History
  history: HistoryRecord[]

  // Connection
  connectionStatus: ConnectionStatus

  // Sound
  soundEnabled: boolean

  // Mock Mode
  mockMode: boolean

  // WebSocket Command Sender
  sendCommand: (command: WsOutgoing) => void
}

interface ScadaActions {
  // Telemetry
  updateTelemetry: (data: {
    temperature: number
    pressure: number
    fansActive: number
    mode: SystemMode
  }) => void

  // Fans
  updateFan: (fanId: number, status: boolean, mode: SystemMode) => void

  // Alarms
  addAlarm: (alarm: Omit<Alarm, "id" | "status">) => void
  acknowledgeAlarm: (id: string) => void
  resolveAlarm: (id: string) => void
  acknowledgeAll: () => void
  setAlarmStatus: (id: string, status: AlarmStatus) => void

  // History
  addHistoryRecord: (record: HistoryRecord) => void
  setHistory: (records: HistoryRecord[]) => void

  // Connection
  setConnectionStatus: (status: ConnectionStatus) => void

  // Mode
  setMode: (mode: SystemMode) => void

  // Sound
  toggleSound: () => void

  // Mock Mode
  setMockMode: (mockMode: boolean) => void
  setSendCommand: (send: (command: WsOutgoing) => void) => void

  // Reset
  reset: () => void
}

export type ScadaStore = ScadaState & ScadaActions

const initialState: ScadaState = {
  temperature: 35,
  pressure: 5.0,
  fansActive: 0,
  mode: "AUTO",
  fans: DEFAULT_FANS,
  alarms: [],
  history: [],
  connectionStatus: "disconnected",
  soundEnabled: false,
  mockMode: true,
  sendCommand: () => {},
}

// ── Store ───────────────────────────────────────────────────────────────────

export const useScadaStore = create<ScadaStore>((set) => ({
  ...initialState,

  updateTelemetry: (data) =>
    set({
      temperature: data.temperature,
      pressure: data.pressure,
      fansActive: data.fansActive,
      mode: data.mode,
    }),

  updateFan: (fanId, status, mode) =>
    set((state) => ({
      fans: state.fans.map((fan) =>
        fan.id === fanId ? { ...fan, status, mode } : fan,
      ),
    })),

  addAlarm: (alarm) =>
    set((state) => ({
      alarms: [
        {
          ...alarm,
          id: `ALM-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          status: "ACTIVE" as const,
        },
        ...state.alarms,
      ],
    })),

  acknowledgeAlarm: (id) =>
    set((state) => ({
      alarms: state.alarms.map((a) =>
        a.id === id ? { ...a, status: "ACKNOWLEDGED" as const } : a,
      ),
    })),

  resolveAlarm: (id) =>
    set((state) => ({
      alarms: state.alarms.map((a) =>
        a.id === id ? { ...a, status: "RESOLVED" as const } : a,
      ),
    })),

  acknowledgeAll: () =>
    set((state) => ({
      alarms: state.alarms.map((a) =>
        a.status === "ACTIVE" ? { ...a, status: "ACKNOWLEDGED" as const } : a,
      ),
    })),

  setAlarmStatus: (id, status) =>
    set((state) => ({
      alarms: state.alarms.map((a) => (a.id === id ? { ...a, status } : a)),
    })),

  addHistoryRecord: (record) =>
    set((state) => ({
      // Keep max ~10080 records (7 days at 1-min intervals)
      history: [...state.history, record].slice(-10080),
    })),

  setHistory: (records) => set({ history: records }),

  setConnectionStatus: (status) => set({ connectionStatus: status }),

  setMode: (mode) => set({ mode }),

  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),

  setMockMode: (mockMode) => set({ mockMode }),

  setSendCommand: (sendCommand) => set({ sendCommand }),

  reset: () => set(initialState),
}))
