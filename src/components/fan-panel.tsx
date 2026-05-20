import { useScadaStore } from "@/stores/scada-store"
import { FanCard } from "@/components/fan-card"
import { ModeSwitch } from "@/components/mode-switch"

interface FanPanelProps {
  onToggleFan: (fanId: number, status: boolean) => void
  onSetMode: (mode: "AUTO" | "MANUAL") => void
}

export function FanPanel({ onToggleFan, onSetMode }: FanPanelProps) {
  const { fans, mode } = useScadaStore()

  const lowTempFans = fans.filter((f) => f.type === "LOW_TEMP")
  const highTempFans = fans.filter((f) => f.type === "HIGH_TEMP")
  const isAuto = mode === "AUTO"

  return (
    <div className="glass space-y-4 rounded-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-foreground">
            Panel de Ventiladores
          </h2>
          <p className="text-[10px] text-muted-foreground">
            {fans.filter((f) => f.status).length} de {fans.length} activos
          </p>
        </div>
        <ModeSwitch mode={mode} onSetMode={onSetMode} />
      </div>

      {isAuto && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-[10px] text-primary">
          <span className="font-semibold">MODO AUTOMÁTICO</span> — Los
          ventiladores se controlan según la temperatura del sistema.
        </div>
      )}

      {/* LOW TEMP Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[var(--scada-info)]" />
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Low Temp{" "}
            <span className="font-normal">(40°C – 60°C)</span>
          </h3>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-4 lg:grid-cols-4">
          {lowTempFans.map((fan) => (
            <FanCard
              key={fan.id}
              fan={fan}
              disabled={isAuto}
              onToggle={onToggleFan}
            />
          ))}
        </div>
      </div>

      {/* HIGH TEMP Section */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-[var(--scada-warning)]" />
          <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            High Temp{" "}
            <span className="font-normal">(60°C – 80°C)</span>
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {highTempFans.map((fan) => (
            <FanCard
              key={fan.id}
              fan={fan}
              disabled={isAuto}
              onToggle={onToggleFan}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
