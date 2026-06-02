import { useScadaStore } from "@/stores/scada-store"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Wifi, WifiOff, Loader2 } from "lucide-react"

export function ConnectionIndicator() {
  const status = useScadaStore((s) => s.connectionStatus)

  const config = {
    connected: {
      icon: Wifi,
      color: "text-[var(--scada-active)]",
      label: "Conectado",
      glow: "shadow-[0_0_6px_2px_var(--scada-glow-green)]",
      pulse: false,
    },
    connecting: {
      icon: Loader2,
      color: "text-[var(--scada-warning)]",
      label: "Conectando...",
      glow: "",
      pulse: true,
    },
    disconnected: {
      icon: WifiOff,
      color: "text-[var(--scada-critical)]",
      label: "Desconectado",
      glow: "shadow-[0_0_6px_2px_var(--scada-glow-red)]",
      pulse: false,
    },
  }

  const c = config[status]
  const Icon = c.icon

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div
            className={`flex items-center gap-1.5 rounded-full px-2 py-1 ${c.color}`}
          />
        }
      >
        <span
          className={`inline-flex size-2 rounded-full bg-current ${c.pulse ? "animate-pulse" : "animate-led-pulse"}`}
        />
        <Icon
          className={`size-3.5 ${c.pulse ? "animate-spin" : ""} ${c.glow}`}
        />
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p className="text-xs">{c.label}</p>
      </TooltipContent>
    </Tooltip>
  )
}
