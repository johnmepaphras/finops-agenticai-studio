import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppShell } from "@/components/AppShell";
import Login from "@/pages/Login";
import Overview from "@/pages/Overview";
import AiStudio from "@/pages/AiStudio";
import Reports from "@/pages/Reports";
import Reconciliation from "@/pages/Reconciliation";
import DataSources from "@/pages/DataSources";
import Dashboards from "@/pages/Dashboards";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                <Route path="/" element={<Navigate to="/ai-studio" replace />} />
                <Route path="/overview" element={<Overview />} />
                <Route path="/ai-studio" element={<AiStudio />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/dashboards" element={<Dashboards />} />
                <Route path="/reconciliation" element={<Reconciliation />} />
                <Route path="/data-sources" element={<DataSources />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
