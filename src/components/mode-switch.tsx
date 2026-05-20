import { Switch } from "@/components/ui/switch"
import type { SystemMode } from "@/types/scada"

interface ModeSwitchProps {
  mode: SystemMode
  onSetMode: (mode: SystemMode) => void
}

export function ModeSwitch({ mode, onSetMode }: ModeSwitchProps) {
  const isManual = mode === "MANUAL"

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`text-[10px] font-semibold tracking-wider transition-colors ${
          !isManual ? "text-primary" : "text-muted-foreground"
        }`}
      >
        AUTO
      </span>
      <Switch
        checked={isManual}
        onCheckedChange={(checked) =>
          onSetMode(checked ? "MANUAL" : "AUTO")
        }
        className="data-[state=checked]:bg-[var(--scada-warning)]"
      />
      <span
        className={`text-[10px] font-semibold tracking-wider transition-colors ${
          isManual
            ? "text-[var(--scada-warning)]"
            : "text-muted-foreground"
        }`}
      >
        MANUAL
      </span>
    </div>
  )
}
