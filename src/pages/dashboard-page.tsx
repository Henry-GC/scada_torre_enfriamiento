import { useScadaStore } from "@/stores/scada-store"
import { KpiCard } from "@/components/kpi-card"
import { TemperatureGauge, PressureGauge } from "@/components/gauges"
import { FanPanel } from "@/components/fan-panel"
import { MiniTrendChart } from "@/components/mini-trend-chart"
import {
  getTemperatureStatus,
  getPressureStatus,
  getSystemStatus,
  getSystemStatusLabel,
} from "@/lib/utils-scada"
import {
  Thermometer,
  Gauge,
  Fan,
  Activity,
} from "lucide-react"
import type { WsOutgoing } from "@/types/scada"
import { toast } from "sonner"

export function DashboardPage() {
  const {
    temperature,
    pressure,
    fansActive,
    mode,
    fans,
    updateFan,
    setMode,
  } = useScadaStore()

  const tempStatus = getTemperatureStatus(temperature)
  const pressureStatus = getPressureStatus(pressure)
  const systemStatus = getSystemStatus(temperature, pressure)
  const systemLabel = getSystemStatusLabel(systemStatus)

  // In a real app, these would send via WebSocket
  const handleToggleFan = (fanId: number, newStatus: boolean) => {
    const _command: WsOutgoing = {
      action: "toggle_fan",
      fanId,
      status: newStatus,
    }
    // sendCommand(command) — uncomment when connected to Node-RED
    updateFan(fanId, newStatus, "MANUAL")
    const fan = fans.find((f) => f.id === fanId)
    toast.info(
      `${fan?.name ?? `FAN-${fanId}`} ${newStatus ? "encendido" : "apagado"} manualmente`,
    )
  }

  const handleSetMode = (newMode: "AUTO" | "MANUAL") => {
    const _command: WsOutgoing = {
      action: "set_mode",
      mode: newMode,
    }
    // sendCommand(command) — uncomment when connected to Node-RED
    setMode(newMode)
    toast.info(`Modo cambiado a ${newMode}`)
  }

  return (
    <div className="space-y-4">
      {/* ── KPI Cards ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={<Thermometer className="size-5" />}
          label="Temperatura"
          value={temperature}
          unit="°C"
          status={tempStatus}
          subtitle={
            temperature >= 60
              ? "Zona HIGH TEMP"
              : temperature >= 40
                ? "Zona LOW TEMP"
                : "Temperatura normal"
          }
        />
        <KpiCard
          icon={<Gauge className="size-5" />}
          label="Presión"
          value={pressure}
          unit="bar"
          status={pressureStatus}
          subtitle={
            pressure < 3
              ? "⚠ Bajo mínimo (3 bar)"
              : pressure > 7
                ? "⚠ Sobre máximo (7 bar)"
                : "Rango normal"
          }
        />
        <KpiCard
          icon={<Fan className="size-5" />}
          label="Ventiladores"
          value={`${fansActive}/10`}
          status={fansActive >= 8 ? "warning" : "normal"}
          subtitle={`${fansActive} activos`}
        />
        <KpiCard
          icon={<Activity className="size-5" />}
          label="Estado"
          value={systemLabel}
          status={systemStatus}
          subtitle={`Modo: ${mode}`}
        />
      </div>

      {/* ── Main Grid: Gauges + Fan Panel ────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-[auto_1fr]">
        {/* Gauges Column */}
        <div className="flex flex-col gap-4 sm:flex-row lg:flex-col">
          <TemperatureGauge
            value={temperature}
            min={20}
            max={100}
            label="Temperatura"
            unit="°C"
            size={200}
          />
          <PressureGauge
            value={pressure}
            min={0}
            max={10}
            label="Presión"
            unit="bar"
            size={200}
          />
        </div>

        {/* Fan Panel */}
        <FanPanel
          onToggleFan={handleToggleFan}
          onSetMode={handleSetMode}
        />
      </div>

      {/* ── Mini Trend Chart ─────────────────────────────────────────── */}
      <MiniTrendChart />
    </div>
  )
}
