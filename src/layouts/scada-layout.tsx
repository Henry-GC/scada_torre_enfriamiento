import { NavLink, Outlet } from "react-router-dom"
import {
  LayoutDashboard,
  Bell,
  BarChart3,
  Activity,
  Volume2,
  VolumeOff,
} from "lucide-react"
import { ConnectionIndicator } from "@/components/connection-indicator"
import { useScadaStore } from "@/stores/scada-store"
import { getSystemStatus, getSystemStatusLabel } from "@/lib/utils-scada"
import { useEffect, useState } from "react"

const NAV_ITEMS = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/alarmas", icon: Bell, label: "Alarmas" },
  { to: "/historico", icon: BarChart3, label: "Histórico" },
]

export function ScadaLayout() {
  const {
    temperature,
    pressure,
    alarms,
    soundEnabled,
    toggleSound,
    mockMode,
    setMockMode,
  } = useScadaStore()
  const [clock, setClock] = useState(new Date())

  const activeAlarmCount = alarms.filter((a) => a.status === "ACTIVE").length
  const status = getSystemStatus(temperature, pressure)
  const statusLabel = getSystemStatusLabel(status)

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const statusColors = {
    normal: "text-[var(--scada-active)]",
    warning: "text-[var(--scada-warning)]",
    critical: "text-[var(--scada-critical)]",
  }

  const statusBg = {
    normal: "bg-[var(--scada-active)]/10",
    warning: "bg-[var(--scada-warning)]/10",
    critical: "bg-[var(--scada-critical)]/10",
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background scada-grid-bg">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="glass-strong z-50 flex h-14 shrink-0 items-center justify-between px-4">
        {/* Left: Logo & System Name */}
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/20">
            <Activity className="size-5 text-primary" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-wide text-foreground">
              SCADA — Torre de Enfriamiento
            </h1>
            <p className="text-[10px] font-medium tracking-widest text-muted-foreground uppercase">
              Termoesmeraldas 1
            </p>
          </div>
          <div className="sm:hidden">
            <h1 className="text-xs font-bold text-foreground">SCADA</h1>
          </div>
        </div>

        {/* Center: Navigation */}
        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary/15 text-primary shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`
              }
            >
              <item.icon className="size-4" />
              <span className="hidden md:inline">{item.label}</span>
              {item.to === "/alarmas" && activeAlarmCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-[var(--scada-critical)] text-[9px] font-bold text-white animate-pulse-glow">
                  {activeAlarmCount > 9 ? "9+" : activeAlarmCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right: Status & Clock */}
        <div className="flex items-center gap-3">
          {/* System Status Badge */}
          <div
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide sm:flex ${statusBg[status]} ${statusColors[status]}`}
          >
            <span
              className={`size-1.5 rounded-full bg-current ${status !== "normal" ? "animate-pulse-glow" : ""}`}
            />
            {statusLabel}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            title={soundEnabled ? "Desactivar sonido" : "Activar sonido"}
          >
            {soundEnabled ? (
              <Volume2 className="size-4" />
            ) : (
              <VolumeOff className="size-4" />
            )}
          </button>

          {/* Mock/Live Toggle */}
          <button
            onClick={() => setMockMode(!mockMode)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide border transition-all duration-300 ${
              mockMode
                ? "bg-[var(--scada-warning)]/10 text-[var(--scada-warning)] border-[var(--scada-warning)]/20 hover:bg-[var(--scada-warning)]/20 cursor-pointer"
                : "bg-[var(--scada-active)]/10 text-[var(--scada-active)] border-[var(--scada-active)]/20 hover:bg-[var(--scada-active)]/25 cursor-pointer shadow-[0_0_10px_-2px_var(--scada-glow-green)]"
            }`}
            title={mockMode ? "Cambiar a modo real (Node-RED)" : "Cambiar a modo simulador"}
          >
            <span
              className={`size-1.5 rounded-full bg-current ${!mockMode ? "animate-pulse" : ""}`}
            />
            {mockMode ? "SIMULADOR" : "LIVE WS"}
          </button>

          {/* Connection Indicator */}
          <ConnectionIndicator />

          {/* Clock */}
          <div className="hidden items-center gap-1.5 text-xs tabular-nums text-muted-foreground lg:flex">
            <span className="font-mono text-[11px]">
              {clock.toLocaleTimeString("es-EC", { hour12: false })}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content ────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-auto p-3 md:p-4">
        <Outlet />
      </main>
    </div>
  )
}
