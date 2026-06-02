import { useCallback, useEffect, useRef } from "react"
import { toast } from "sonner"
import { useScadaStore } from "@/stores/scada-store"
import {
  WS_URL,
  WS_RECONNECT_INTERVAL,
  WS_MAX_RECONNECT_ATTEMPTS,
  WS_HEARTBEAT_INTERVAL,
  HISTORY_RECORD_INTERVAL,
} from "@/lib/constants"
import {
  generateMockTelemetry,
  generateMockFans,
  generateMockAlarms,
  generateMockHistory,
} from "@/lib/mock-data"
import type { WsIncoming, WsOutgoing } from "@/types/scada"

/**
 * Custom hook for SCADA WebSocket communication with Node-RED.
 *
 * Features:
 * - Auto-reconnection with exponential backoff
 * - Heartbeat monitoring
 * - Typed incoming/outgoing messages
 * - Mock mode for development without Node-RED
 * - Automatic history recording every 60s
 */
export function useScadaSocket(mockMode = true) {
  const store = useScadaStore.getState()
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectAttempts = useRef(0)
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const heartbeatInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const historyInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const mockInterval = useRef<ReturnType<typeof setInterval> | null>(null)
  const isMounted = useRef(true)

  // ── Handle Incoming Messages ────────────────────────────────────────────
  const handleMessage = useCallback(
    (data: WsIncoming) => {
      switch (data.type) {
        case "telemetry":
          store.updateTelemetry({
            temperature: data.temperature,
            pressure: data.pressure,
            fansActive: data.fansActive,
            mode: data.mode,
          })
          break

        case "fan_update":
          store.updateFan(data.fanId, data.status, data.mode)
          break

        case "alarm": {
          store.addAlarm({
            severity: data.severity,
            message: data.message,
            timestamp: data.timestamp,
          })

          // Toast notification
          const toastFn =
            data.severity === "CRITICAL"
              ? toast.error
              : data.severity === "WARNING"
                ? toast.warning
                : toast.info
          toastFn(data.message, {
            description: new Date(data.timestamp).toLocaleTimeString("es-EC"),
            duration: data.severity === "CRITICAL" ? 10000 : 5000,
          })

          // Play alarm sound if enabled
          if (
            useScadaStore.getState().soundEnabled &&
            data.severity === "CRITICAL"
          ) {
            playAlarmSound()
          }
          break
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // ── Record History ──────────────────────────────────────────────────────
  const startHistoryRecording = useCallback(() => {
    historyInterval.current = setInterval(() => {
      if (!isMounted.current) return
      const { temperature, pressure, fansActive } =
        useScadaStore.getState()
      store.addHistoryRecord({
        timestamp: new Date().toISOString(),
        temperature,
        pressure,
        fansActive,
      })
    }, HISTORY_RECORD_INTERVAL)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Mock Mode ───────────────────────────────────────────────────────────
  const startMockSimulation = useCallback(() => {
    store.setConnectionStatus("connected")

    // Seed with mock alarms and history
    const mockAlarms = generateMockAlarms(12)
    mockAlarms.forEach((a) =>
      store.addAlarm({
        severity: a.severity,
        message: a.message,
        timestamp: a.timestamp,
      }),
    )

    const mockHistory = generateMockHistory("1h")
    store.setHistory(mockHistory)

    // Start live simulation
    mockInterval.current = setInterval(() => {
      if (!isMounted.current) return

      const currentStoreMode = useScadaStore.getState().mode
      const telemetry = {
        ...generateMockTelemetry(),
        mode: currentStoreMode,
      }

      if (currentStoreMode === "AUTO") {
        // Update fans based on temperature
        const fans = generateMockFans(telemetry.temperature)
        fans.forEach((fan) => {
          store.updateFan(fan.id, fan.status, "AUTO")
        })
      } else {
        // MANUAL mode: fansActive is the number of active fans in the store
        const currentFans = useScadaStore.getState().fans
        telemetry.fansActive = currentFans.filter((f) => f.status).length
      }

      handleMessage(telemetry)

      // Occasional mock alarm
      if (Math.random() > 0.97) {
        const alarmMessages = [
          {
            severity: "WARNING" as const,
            message: "Fluctuación de presión detectada",
          },
          {
            severity: "INFO" as const,
            message: "Ventilador activado automáticamente",
          },
          {
            severity: "CRITICAL" as const,
            message: "Temperatura en zona crítica",
          },
        ]
        const alarm =
          alarmMessages[Math.floor(Math.random() * alarmMessages.length)]
        handleMessage({
          type: "alarm",
          ...alarm,
          timestamp: new Date().toISOString(),
        })
      }
    }, 2000)

    startHistoryRecording()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── WebSocket Connection ────────────────────────────────────────────────
  function clearHeartbeat() {
    if (heartbeatInterval.current) {
      clearInterval(heartbeatInterval.current)
      heartbeatInterval.current = null
    }
  }

  function scheduleReconnect() {
    if (reconnectAttempts.current >= WS_MAX_RECONNECT_ATTEMPTS) {
      console.warn("[SCADA WS] Máximo de intentos de reconexión alcanzado")
      return
    }
    const delay = Math.min(
      WS_RECONNECT_INTERVAL * Math.pow(1.5, reconnectAttempts.current),
      30000,
    )
    reconnectAttempts.current += 1
    console.log(
      `[SCADA WS] Reconectando en ${Math.round(delay / 1000)}s (intento ${reconnectAttempts.current})`,
    )
    reconnectTimeout.current = setTimeout(() => {
      connect()
    }, delay)
  }

  function connect() {
    if (!isMounted.current) return
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    store.setConnectionStatus("connecting")

    try {
      const ws = new WebSocket(WS_URL)
      wsRef.current = ws

      ws.onopen = () => {
        if (!isMounted.current) return
        reconnectAttempts.current = 0
        store.setConnectionStatus("connected")
        console.log("[SCADA WS] Conectado a", WS_URL)

        // Request immediate state synchronization from Node-RED
        ws.send(JSON.stringify({ action: "sync" }))

        // Start heartbeat
        heartbeatInterval.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ action: "heartbeat" }))
          }
        }, WS_HEARTBEAT_INTERVAL)

        startHistoryRecording()
      }

      ws.onmessage = (event) => {
        if (!isMounted.current) return
        try {
          const data: WsIncoming = JSON.parse(event.data)
          handleMessage(data)
        } catch (err) {
          console.warn("[SCADA WS] Mensaje inválido:", event.data, err)
        }
      }

      ws.onclose = () => {
        if (!isMounted.current) return
        store.setConnectionStatus("disconnected")
        clearHeartbeat()
        scheduleReconnect()
      }

      ws.onerror = (err) => {
        console.error("[SCADA WS] Error:", err)
        ws.close()
      }
    } catch (err) {
      console.error("[SCADA WS] Conexión fallida:", err)
      store.setConnectionStatus("disconnected")
      scheduleReconnect()
    }
  }

  function disconnect() {
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current)
      reconnectTimeout.current = null
    }
    clearHeartbeat()
    if (wsRef.current) {
      wsRef.current.onclose = null
      wsRef.current.close()
      wsRef.current = null
    }
    store.setConnectionStatus("disconnected")
  }

  // ── Send Commands ───────────────────────────────────────────────────────
  const sendCommand = useCallback((command: WsOutgoing) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(command))
      console.log("[SCADA WS] Comando enviado:", command)
    } else if (mockMode) {
      // Simular comportamiento local en modo mock
      if (command.action === "toggle_fan") {
        store.updateFan(command.fanId, command.status, "MANUAL")
        console.log(`[MOCK WS] Toggled fan ${command.fanId} to ${command.status}`)
      } else if (command.action === "set_mode") {
        store.setMode(command.mode)
        useScadaStore.getState().fans.forEach((fan) => {
          store.updateFan(fan.id, fan.status, command.mode)
        })
        console.log(`[MOCK WS] Set mode to ${command.mode}`)
      }
    } else {
      console.warn("[SCADA WS] No se puede enviar, socket no abierto")
      toast.error("Sin conexión al servidor")
    }
  }, [mockMode, store])

  // Register sendCommand in the store
  useEffect(() => {
    store.setSendCommand(sendCommand)
    return () => {
      store.setSendCommand(() => { })
    }
  }, [sendCommand, store])

  // ── Lifecycle ───────────────────────────────────────────────────────────
  useEffect(() => {
    isMounted.current = true

    if (mockMode) {
      startMockSimulation()
    } else {
      connect()
    }

    return () => {
      isMounted.current = false
      if (mockInterval.current) clearInterval(mockInterval.current)
      if (historyInterval.current) clearInterval(historyInterval.current)
      disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockMode])

  return {
    sendCommand,
    disconnect,
    reconnect: connect,
  }
}

// ── Alarm Sound ─────────────────────────────────────────────────────────────

function playAlarmSound() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 800
    osc.type = "square"
    gain.gain.value = 0.1
    osc.start()
    osc.stop(ctx.currentTime + 0.3)
    setTimeout(() => {
      const osc2 = ctx.createOscillator()
      const gain2 = ctx.createGain()
      osc2.connect(gain2)
      gain2.connect(ctx.destination)
      osc2.frequency.value = 600
      osc2.type = "square"
      gain2.gain.value = 0.1
      osc2.start()
      osc2.stop(ctx.currentTime + 0.3)
    }, 350)
  } catch {
    // Audio not available
  }
}
