import { useMemo, useState } from "react"
import { useScadaStore } from "@/stores/scada-store"
import { AlarmBadge, AlarmStatusBadge } from "@/components/alarm-badge"
import { formatTimestamp } from "@/lib/utils-scada"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Bell,
  CheckCheck,
  Search,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react"
import type { AlarmSeverity, AlarmStatus } from "@/types/scada"

export function AlarmsPage() {
  const { alarms, acknowledgeAlarm, acknowledgeAll, resolveAlarm } =
    useScadaStore()

  const [search, setSearch] = useState("")
  const [severityFilter, setSeverityFilter] = useState<
    AlarmSeverity | "ALL"
  >("ALL")
  const [statusFilter, setStatusFilter] = useState<AlarmStatus | "ALL">(
    "ALL",
  )

  const activeAlarms = useMemo(
    () => alarms.filter((a) => a.status === "ACTIVE"),
    [alarms],
  )

  const filteredAlarms = useMemo(() => {
    return alarms.filter((alarm) => {
      if (
        search &&
        !alarm.message.toLowerCase().includes(search.toLowerCase())
      )
        return false
      if (severityFilter !== "ALL" && alarm.severity !== severityFilter)
        return false
      if (statusFilter !== "ALL" && alarm.status !== statusFilter)
        return false
      return true
    })
  }, [alarms, search, severityFilter, statusFilter])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-wide text-foreground">
            Sistema de Alarmas
          </h1>
          <p className="text-xs text-muted-foreground">
            Monitoreo y gestión de alarmas del proceso
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={acknowledgeAll}
          disabled={activeAlarms.length === 0}
          className="gap-1.5 text-xs"
        >
          <CheckCheck className="size-3.5" />
          Reconocer Todas
        </Button>
      </div>

      {/* Active Alarms Panel */}
      {activeAlarms.length > 0 && (
        <div className="glass rounded-xl border border-[var(--scada-critical)]/20 p-4">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="size-4 text-[var(--scada-critical)] animate-pulse-glow" />
            <h2 className="text-xs font-semibold tracking-wider text-[var(--scada-critical)] uppercase">
              Alarmas Activas ({activeAlarms.length})
            </h2>
          </div>
          <ScrollArea className="max-h-[200px]">
            <div className="space-y-2">
              {activeAlarms.map((alarm) => (
                <div
                  key={alarm.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/50 bg-card/30 px-3 py-2 animate-slide-in-right"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlarmBadge severity={alarm.severity} />
                    <p className="truncate text-xs text-foreground">
                      {alarm.message}
                    </p>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                      {formatTimestamp(alarm.timestamp)}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => acknowledgeAlarm(alarm.id)}
                      className="h-6 px-2 text-[10px]"
                      title="Reconocer"
                    >
                      <Bell className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => resolveAlarm(alarm.id)}
                      className="h-6 px-2 text-[10px]"
                      title="Resolver"
                    >
                      <ShieldCheck className="size-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Filters */}
      <div className="glass flex flex-wrap items-center gap-2 rounded-xl p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar alarma..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>
        <Select
          value={severityFilter}
          onValueChange={(v) =>
            setSeverityFilter(v as AlarmSeverity | "ALL")
          }
        >
          <SelectTrigger className="h-8 w-[130px] text-xs">
            <SelectValue placeholder="Severidad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas</SelectItem>
            <SelectItem value="CRITICAL">Crítica</SelectItem>
            <SelectItem value="WARNING">Advertencia</SelectItem>
            <SelectItem value="INFO">Info</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(v) =>
            setStatusFilter(v as AlarmStatus | "ALL")
          }
        >
          <SelectTrigger className="h-8 w-[140px] text-xs">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos</SelectItem>
            <SelectItem value="ACTIVE">Activa</SelectItem>
            <SelectItem value="ACKNOWLEDGED">Reconocida</SelectItem>
            <SelectItem value="RESOLVED">Resuelta</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Alarm History Table */}
      <div className="glass overflow-hidden rounded-xl">
        <ScrollArea className="max-h-[calc(100vh-420px)]">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-[10px] font-semibold tracking-wider uppercase">
                  Hora
                </TableHead>
                <TableHead className="text-[10px] font-semibold tracking-wider uppercase">
                  Severidad
                </TableHead>
                <TableHead className="text-[10px] font-semibold tracking-wider uppercase">
                  Mensaje
                </TableHead>
                <TableHead className="text-[10px] font-semibold tracking-wider uppercase">
                  Estado
                </TableHead>
                <TableHead className="text-right text-[10px] font-semibold tracking-wider uppercase">
                  Acciones
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlarms.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-xs text-muted-foreground"
                  >
                    No se encontraron alarmas
                  </TableCell>
                </TableRow>
              ) : (
                filteredAlarms.map((alarm) => (
                  <TableRow
                    key={alarm.id}
                    className="group transition-colors"
                  >
                    <TableCell className="text-[11px] tabular-nums text-muted-foreground">
                      {formatTimestamp(alarm.timestamp)}
                    </TableCell>
                    <TableCell>
                      <AlarmBadge severity={alarm.severity} />
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate text-xs">
                      {alarm.message}
                    </TableCell>
                    <TableCell>
                      <AlarmStatusBadge status={alarm.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {alarm.status === "ACTIVE" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => acknowledgeAlarm(alarm.id)}
                            className="h-6 px-2 text-[10px]"
                          >
                            Reconocer
                          </Button>
                        )}
                        {alarm.status !== "RESOLVED" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => resolveAlarm(alarm.id)}
                            className="h-6 px-2 text-[10px]"
                          >
                            Resolver
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    </div>
  )
}
