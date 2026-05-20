import { BrowserRouter, Routes, Route } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ScadaLayout } from "@/layouts/scada-layout"
import { DashboardPage } from "@/pages/dashboard-page"
import { AlarmsPage } from "@/pages/alarms-page"
import { HistoryPage } from "@/pages/history-page"
import { useScadaSocket } from "@/hooks/use-scada-socket"

function ScadaApp() {
  // Initialize WebSocket connection (mock mode for development)
  useScadaSocket(true)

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
