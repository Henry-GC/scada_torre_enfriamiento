import { useMemo } from "react"

interface GaugeProps {
  value: number
  min: number
  max: number
  label: string
  unit: string
  zones?: { start: number; end: number; color: string }[]
  size?: number
}

export function TemperatureGauge({
  value,
  min = 20,
  max = 100,
  label = "Temperatura",
  unit = "°C",
  size = 180,
}: GaugeProps) {
  const zones = useMemo(
    () => [
      { start: 20, end: 40, color: "var(--scada-info)" },
      { start: 40, end: 60, color: "var(--scada-active)" },
      { start: 60, end: 80, color: "var(--scada-warning)" },
      { start: 80, end: 100, color: "var(--scada-critical)" },
    ],
    [],
  )

  return (
    <RadialGauge
      value={value}
      min={min}
      max={max}
      label={label}
      unit={unit}
      zones={zones}
      size={size}
      ticks={[20, 40, 60, 80, 100]}
      tickLabels={["20", "40", "60", "80", "100"]}
    />
  )
}

export function PressureGauge({
  value,
  min = 0,
  max = 10,
  label = "Presión",
  unit = "bar",
  size = 180,
}: GaugeProps) {
  const zones = useMemo(
    () => [
      { start: 0, end: 3, color: "var(--scada-critical)" },
      { start: 3, end: 4, color: "var(--scada-warning)" },
      { start: 4, end: 6, color: "var(--scada-active)" },
      { start: 6, end: 7, color: "var(--scada-warning)" },
      { start: 7, end: 10, color: "var(--scada-critical)" },
    ],
    [],
  )

  return (
    <RadialGauge
      value={value}
      min={min}
      max={max}
      label={label}
      unit={unit}
      zones={zones}
      size={size}
      ticks={[0, 3, 5, 7, 10]}
      tickLabels={["0", "3", "5", "7", "10"]}
    />
  )
}

// ── Internal Radial Gauge ───────────────────────────────────────────────────

interface RadialGaugeProps {
  value: number
  min: number
  max: number
  label: string
  unit: string
  zones: { start: number; end: number; color: string }[]
  size: number
  ticks: number[]
  tickLabels: string[]
}

function RadialGauge({
  value,
  min,
  max,
  label,
  unit,
  zones,
  size,
  ticks,
  tickLabels,
}: RadialGaugeProps) {
  const cx = size / 2
  const cy = size / 2
  const radius = size / 2 - 20
  const strokeWidth = 10
  const innerRadius = radius - strokeWidth / 2

  // Gauge spans 270° (from 135° to 405°)
  const startAngle = 135
  const endAngle = 405
  const totalAngle = endAngle - startAngle

  const clampedValue = Math.max(min, Math.min(max, value))
  const valueAngle =
    startAngle + ((clampedValue - min) / (max - min)) * totalAngle

  // Convert angle to SVG coordinates
  const angleToCoords = (angle: number, r: number) => {
    const rad = (angle * Math.PI) / 180
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    }
  }

  // Create arc path
  const createArc = (
    startA: number,
    endA: number,
    r: number,
  ) => {
    const start = angleToCoords(startA, r)
    const end = angleToCoords(endA, r)
    const largeArc = endA - startA > 180 ? 1 : 0
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`
  }

  // Determine current color
  const currentColor =
    zones.find((z) => clampedValue >= z.start && clampedValue < z.end)
      ?.color ?? zones[zones.length - 1].color

  // Needle
  const needleEnd = angleToCoords(valueAngle, innerRadius - 4)
  const needleBase1 = angleToCoords(valueAngle - 90, 4)
  const needleBase2 = angleToCoords(valueAngle + 90, 4)

  return (
    <div className="glass flex flex-col items-center rounded-xl p-4">
      <svg
        width={size}
        height={size * 0.75}
        viewBox={`0 ${size * 0.1} ${size} ${size * 0.75}`}
        className="overflow-visible"
      >
        {/* Track */}
        <path
          d={createArc(startAngle, endAngle, innerRadius)}
          className="gauge-track"
          strokeWidth={strokeWidth}
        />

        {/* Zone arcs */}
        {zones.map((zone, i) => {
          const zoneStart =
            startAngle +
            ((Math.max(zone.start, min) - min) / (max - min)) * totalAngle
          const zoneEnd =
            startAngle +
            ((Math.min(zone.end, max) - min) / (max - min)) * totalAngle
          return (
            <path
              key={i}
              d={createArc(zoneStart, zoneEnd, innerRadius)}
              fill="none"
              stroke={zone.color}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              opacity={0.25}
            />
          )
        })}

        {/* Active arc (value) */}
        <path
          d={createArc(startAngle, valueAngle, innerRadius)}
          fill="none"
          stroke={currentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="gauge-fill"
          style={{
            filter: `drop-shadow(0 0 6px ${currentColor})`,
          }}
        />

        {/* Tick marks */}
        {ticks.map((tick, i) => {
          const tickAngle =
            startAngle + ((tick - min) / (max - min)) * totalAngle
          const outer = angleToCoords(tickAngle, innerRadius + 8)
          const inner = angleToCoords(tickAngle, innerRadius + 2)
          const labelPos = angleToCoords(tickAngle, innerRadius + 18)
          return (
            <g key={i}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="currentColor"
                strokeWidth={1.5}
                opacity={0.3}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {tickLabels[i]}
              </text>
            </g>
          )
        })}

        {/* Needle */}
        <polygon
          points={`${needleEnd.x},${needleEnd.y} ${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y}`}
          fill={currentColor}
          className="transition-all duration-700 ease-out"
          style={{
            filter: `drop-shadow(0 0 4px ${currentColor})`,
          }}
        />

        {/* Center dot */}
        <circle
          cx={cx}
          cy={cy}
          r={6}
          fill={currentColor}
          opacity={0.8}
        />
        <circle
          cx={cx}
          cy={cy}
          r={3}
          fill="var(--background)"
        />

        {/* Value text */}
        <text
          x={cx}
          y={cy + 24}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-foreground text-2xl font-bold"
          style={{ fontSize: size * 0.14 }}
        >
          {typeof value === "number" ? value.toFixed(1) : value}
        </text>
        <text
          x={cx}
          y={cy + 42}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-muted-foreground"
          style={{ fontSize: size * 0.07 }}
        >
          {unit}
        </text>
      </svg>

      <p className="mt-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  )
}
