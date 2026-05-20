import type { ReactNode } from "react"

interface KpiCardProps {
  icon: ReactNode
  label: string
  value: string | number
  unit?: string
  status?: "normal" | "warning" | "critical"
  subtitle?: string
}

export function KpiCard({
  icon,
  label,
  value,
  unit,
  status = "normal",
  subtitle,
}: KpiCardProps) {
  const statusStyles = {
    normal: {
      border: "border-[var(--scada-active)]/20",
      glow: "",
      valueColor: "text-[var(--scada-active)]",
      iconBg: "bg-[var(--scada-active)]/10 text-[var(--scada-active)]",
    },
    warning: {
      border: "border-[var(--scada-warning)]/30",
      glow: "shadow-[0_0_20px_-4px_var(--scada-glow-red)]",
      valueColor: "text-[var(--scada-warning)]",
      iconBg: "bg-[var(--scada-warning)]/10 text-[var(--scada-warning)]",
    },
    critical: {
      border: "border-[var(--scada-critical)]/40",
      glow: "shadow-[0_0_25px_-4px_var(--scada-glow-red)]",
      valueColor: "text-[var(--scada-critical)]",
      iconBg: "bg-[var(--scada-critical)]/10 text-[var(--scada-critical)]",
    },
  }

  const s = statusStyles[status]

  return (
    <div
      className={`glass group relative overflow-hidden rounded-xl p-4 transition-all duration-300 hover:scale-[1.02] ${s.border} ${s.glow}`}
    >
      {/* Status line at top */}
      <div
        className={`absolute left-0 top-0 h-0.5 w-full ${
          status === "normal"
            ? "bg-[var(--scada-active)]"
            : status === "warning"
              ? "bg-[var(--scada-warning)]"
              : "bg-[var(--scada-critical)]"
        }`}
      />

      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            {label}
          </p>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-bold tabular-nums tracking-tight ${s.valueColor}`}
            >
              {typeof value === "number" ? value.toFixed(1) : value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-[10px] text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={`rounded-lg p-2 ${s.iconBg}`}>{icon}</div>
      </div>
    </div>
  )
}
