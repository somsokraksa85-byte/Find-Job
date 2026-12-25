import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import MaintenanceGate from "./components/common/MaintenanceGate";
import ConfirmDialog from "./components/common/ConfirmDialog";
import AppRoutes from "./routes";
import "./index.css";

function App() {
  return (
    <Router>
      <AuthProvider>
        <SettingsProvider>
          <MaintenanceGate>
            <AppRoutes />
          </MaintenanceGate>
        </SettingsProvider>
        <ConfirmDialog />
        <Toaster
          position="top-center"
          containerStyle={{ top: 88 }}
          toastOptions={{
            duration: 4000,
            style: {
              background: "#fff",
              color: "#333",
              borderRadius: "12px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              padding: "12px 16px",
            },
            success: {
              iconTheme: {
                primary: "#22c55e",
                secondary: "#fff",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "#fff",
              },
            },
          }}
        />
      </AuthProvider>
    </Router>
  );
}

export default App;
