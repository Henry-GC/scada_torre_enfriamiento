import type { AlarmSeverity } from "@/types/scada"
import { Badge } from "@/components/ui/badge"

interface AlarmBadgeProps {
  severity: AlarmSeverity
  className?: string
}

export function AlarmBadge({ severity, className = "" }: AlarmBadgeProps) {
  const styles = {
    INFO: "bg-[var(--scada-info)]/15 text-[var(--scada-info)] border-[var(--scada-info)]/30",
    WARNING:
      "bg-[var(--scada-warning)]/15 text-[var(--scada-warning)] border-[var(--scada-warning)]/30",
    CRITICAL:
      "bg-[var(--scada-critical)]/15 text-[var(--scada-critical)] border-[var(--scada-critical)]/30 animate-pulse-glow",
  }

  return (
    <Badge
      variant="outline"
      className={`text-[9px] font-bold tracking-wider ${styles[severity]} ${className}`}
    >
      {severity}
    </Badge>
  )
}

interface AlarmStatusBadgeProps {
  status: "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED"
  className?: string
}

export function AlarmStatusBadge({
  status,
  className = "",
}: AlarmStatusBadgeProps) {
  const styles = {
    ACTIVE:
      "bg-[var(--scada-critical)]/10 text-[var(--scada-critical)] border-[var(--scada-critical)]/20",
    ACKNOWLEDGED:
      "bg-[var(--scada-warning)]/10 text-[var(--scada-warning)] border-[var(--scada-warning)]/20",
    RESOLVED:
      "bg-[var(--scada-active)]/10 text-[var(--scada-active)] border-[var(--scada-active)]/20",
  }

  const labels = {
    ACTIVE: "ACTIVA",
    ACKNOWLEDGED: "RECONOCIDA",
    RESOLVED: "RESUELTA",
  }

  return (
    <Badge
      variant="outline"
      className={`text-[9px] font-bold tracking-wider ${styles[status]} ${className}`}
    >
      {labels[status]}
    </Badge>
  )
}
