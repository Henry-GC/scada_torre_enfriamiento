import { useMemo, useState } from "react"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts"
import { useScadaStore } from "@/stores/scada-store"
import { generateMockHistory } from "@/lib/mock-data"
import { formatTime } from "@/lib/utils-scada"
import type { HistoryRange } from "@/types/scada"

export function HistoryPage() {
  const [range, setRange] = useState<HistoryRange>("1h")
  const storeHistory = useScadaStore((s) => s.history)

  const data = useMemo(() => {
    // Use store history for 1h, generate mock for longer ranges
    if (range === "1h" && storeHistory.length > 10) {
      return storeHistory.map((r) => ({
        time: formatTime(r.timestamp),
        temperature: r.temperature,
        pressure: r.pressure,
        fans: r.fansActive,
      }))
    }
    return generateMockHistory(range).map((r) => ({
      time: formatTime(r.timestamp),
      temperature: r.temperature,
      pressure: r.pressure,
      fans: r.fansActive,
    }))
  }, [range, storeHistory])

  const ranges: { value: HistoryRange; label: string }[] = [
    { value: "1h", label: "Última Hora" },
    { value: "24h", label: "24 Horas" },
    { value: "7d", label: "7 Días" },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-wide text-foreground">
            Registro Histórico
          </h1>
          <p className="text-xs text-muted-foreground">
            Tendencias y análisis de variables del proceso
          </p>
        </div>

        {/* Range selector */}
        <div className="flex gap-1 rounded-lg border border-border/50 bg-card/50 p-0.5">
          {ranges.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition-all ${
                range === r.value
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Temperature Chart */}
      <div className="glass space-y-3 rounded-xl p-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          🌡️ Temperatura (°C)
        </h2>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="tempGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="var(--scada-warning)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--scada-warning)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={[20, 100]}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <ReferenceLine
                y={60}
                stroke="var(--scada-warning)"
                strokeDasharray="5 5"
                label={{
                  value: "HIGH TEMP",
                  fill: "var(--scada-warning)",
                  fontSize: 9,
                }}
              />
              <ReferenceLine
                y={80}
                stroke="var(--scada-critical)"
                strokeDasharray="5 5"
                label={{
                  value: "CRÍTICO",
                  fill: "var(--scada-critical)",
                  fontSize: 9,
                }}
              />
              <Area
                type="monotone"
                dataKey="temperature"
                stroke="var(--scada-warning)"
                fill="url(#tempGradient)"
                strokeWidth={2}
                name="Temperatura"
                dot={false}
                activeDot={{ r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pressure Chart */}
      <div className="glass space-y-3 rounded-xl p-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          🔵 Presión (bar)
        </h2>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id="pressureGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="var(--scada-info)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--scada-info)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={[0, 10]}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <ReferenceLine
                y={3}
                stroke="var(--scada-critical)"
                strokeDasharray="5 5"
                label={{
                  value: "MÍN",
                  fill: "var(--scada-critical)",
                  fontSize: 9,
                }}
              />
              <ReferenceLine
                y={5}
                stroke="var(--scada-active)"
                strokeDasharray="5 5"
                label={{
                  value: "IDEAL",
                  fill: "var(--scada-active)",
                  fontSize: 9,
                }}
              />
              <ReferenceLine
                y={7}
                stroke="var(--scada-critical)"
                strokeDasharray="5 5"
                label={{
                  value: "MÁX",
                  fill: "var(--scada-critical)",
                  fontSize: 9,
                }}
              />
              <Area
                type="monotone"
                dataKey="pressure"
                stroke="var(--scada-info)"
                fill="url(#pressureGradient)"
                strokeWidth={2}
                name="Presión"
                dot={false}
                activeDot={{ r: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fans Active Chart */}
      <div className="glass space-y-3 rounded-xl p-4">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          🌀 Ventiladores Activos
        </h2>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                domain={[0, 10]}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar
                dataKey="fans"
                fill="var(--scada-active)"
                radius={[3, 3, 0, 0]}
                name="Ventiladores"
                opacity={0.7}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
