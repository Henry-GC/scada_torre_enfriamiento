import { Fan as FanIcon } from "lucide-react"
import type { Fan } from "@/types/scada"

interface FanCardProps {
  fan: Fan
  disabled: boolean
  onToggle: (fanId: number, newStatus: boolean) => void
}

export function FanCard({ fan, disabled, onToggle }: FanCardProps) {
  const isActive = fan.status

  return (
    <button
      disabled={disabled}
      onClick={() => onToggle(fan.id, !fan.status)}
      className={`group relative flex flex-col items-center gap-2 rounded-xl border p-3 transition-all duration-300 ${
        disabled
          ? "cursor-not-allowed opacity-70"
          : "cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
      } ${
        isActive
          ? "border-[var(--scada-active)]/30 bg-[var(--scada-active)]/5 shadow-[0_0_15px_-3px_var(--scada-glow-green)]"
          : "border-border/50 bg-card/50"
      }`}
    >
      {/* Type badge */}
      <span
        className={`absolute right-1.5 top-1.5 rounded px-1 py-0.5 text-[8px] font-bold tracking-wider ${
          fan.type === "HIGH_TEMP"
            ? "bg-[var(--scada-warning)]/15 text-[var(--scada-warning)]"
            : "bg-[var(--scada-info)]/15 text-[var(--scada-info)]"
        }`}
      >
        {fan.type === "HIGH_TEMP" ? "HI" : "LO"}
      </span>

      {/* Fan icon with rotation */}
      <div
        className={`relative flex items-center justify-center rounded-full p-2 transition-all duration-300 ${
          isActive
            ? "bg-[var(--scada-active)]/10"
            : "bg-muted/50"
        }`}
      >
        <FanIcon
          className={`size-7 transition-colors ${
            isActive
              ? "text-[var(--scada-active)] animate-fan-spin"
              : "text-muted-foreground"
          }`}
        />
        {/* LED indicator */}
        <span
          className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background ${
            isActive
              ? "bg-[var(--scada-active)] animate-led-pulse"
              : "bg-muted-foreground/40"
          }`}
          style={isActive ? { color: "var(--scada-active)" } : undefined}
        />
      </div>

      {/* Name */}
      <span className="text-[11px] font-semibold tracking-wide text-foreground">
        {fan.name}
      </span>

      {/* Status */}
      <span
        className={`text-[9px] font-medium tracking-wider uppercase ${
          isActive
            ? "text-[var(--scada-active)]"
            : "text-muted-foreground"
        }`}
      >
        {isActive ? "ENCENDIDO" : "APAGADO"}
      </span>

      {/* Mode badge */}
      <span
        className={`rounded-full px-1.5 py-0.5 text-[8px] font-semibold ${
          fan.mode === "AUTO"
            ? "bg-primary/10 text-primary"
            : "bg-[var(--scada-warning)]/10 text-[var(--scada-warning)]"
        }`}
      >
        {fan.mode}
      </span>
    </button>
  )
}
