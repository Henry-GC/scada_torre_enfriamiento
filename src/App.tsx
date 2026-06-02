import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ScadaLayout } from "@/layouts/scada-layout"
import { DashboardPage } from "@/pages/dashboard-page"
import { AlarmsPage } from "@/pages/alarms-page"
import { HistoryPage } from "@/pages/history-page"
import { useScadaSocket } from "@/hooks/use-scada-socket"
import { useScadaStore } from "@/stores/scada-store"

function ScadaApp() {
  // Initialize WebSocket connection (mode-dependent)
  const mockMode = useScadaStore((s) => s.mockMode)
  useScadaSocket(mockMode)

  return (
    <Routes>
      <Route element={<ScadaLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="alarmas" element={<AlarmsPage />} />
        <Route path="historico" element={<HistoryPage />} />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <ScadaApp />
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            className: "glass-strong",
          }}
        />
      </TooltipProvider>
    </BrowserRouter>
  )
}

export default App
