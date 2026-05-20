import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { useScadaStore } from "@/stores/scada-store"
import { formatTime } from "@/lib/utils-scada"

export function MiniTrendChart() {
  const history = useScadaStore((s) => s.history)

  // Show last 30 data points
  const data = history.slice(-30).map((r) => ({
    time: formatTime(r.timestamp),
    temp: r.temperature,
    pressure: r.pressure,
  }))

  if (data.length < 2) {
    return (
      <div className="glass flex h-[140px] items-center justify-center rounded-xl p-4">
        <p className="text-xs text-muted-foreground">
          Recopilando datos de tendencia...
        </p>
      </div>
    )
  }

  return (
    <div className="glass space-y-2 rounded-xl p-4">
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Tendencia Reciente
      </h3>
      <div className="h-[120px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="tempGradientMini"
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
              <linearGradient
                id="pressureGradientMini"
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
            <XAxis
              dataKey="time"
              tick={{ fontSize: 9 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                fontSize: "11px",
              }}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="var(--scada-warning)"
              fill="url(#tempGradientMini)"
              strokeWidth={1.5}
              name="Temp °C"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey="pressure"
              stroke="var(--scada-info)"
              fill="url(#pressureGradientMini)"
              strokeWidth={1.5}
              name="Presión bar"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
