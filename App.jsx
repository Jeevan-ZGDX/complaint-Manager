import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "./Pages/Login";
import AdminDashboard from "./Pages/AdminDashboard";
import VictimComplaint from "./Pages/VictimComplaint";
import VictimStatus from "./Pages/VictimStatus";
import HOME from "./Pages/Home";
import FIRServices from "./Pages/FIRServices";
import FIRForm from "./Components/FIRForm";
import FIRAudio from "./Components/FIRAudio";
import FIRLogs from "./Pages/FIRLogs";

// Components
import ProtectedRoute from "./Components/ProtectedRoute";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute requiredRole="admin">
              <FIRServices />
            </ProtectedRoute>
          }
        >
          <Route path="form" element={<FIRForm />} />
          <Route path="audio" element={<FIRAudio />} />
        </Route>
        <Route
          path="/admin/logs"
          element={
            <ProtectedRoute requiredRole="admin">
              <FIRLogs />
            </ProtectedRoute>
          }
        />

        {/* Victim Routes */}
        <Route
          path="/victim/complaint"
          element={
            <ProtectedRoute requiredRole="victim">
              <VictimComplaint />
            </ProtectedRoute>
          }
        />
        <Route
          path="/victim/status"
          element={
            <ProtectedRoute requiredRole="victim">
              <VictimStatus />
            </ProtectedRoute>
          }
        />

        {/* Legacy Routes (for backward compatibility) */}
        <Route path="/" element={<HOME />} />
        <Route path="/services" element={<FIRServices />}>
          <Route path="form" element={<FIRForm />} />
          <Route path="audio" element={<FIRAudio />} />
        </Route>
        <Route path="/fir-logs" element={<FIRLogs />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
