import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage, RegisterPage } from './pages/Auth';
import { HomePage } from './pages/Home';
import {
  ManufacturerDashboard,
  DistributorDashboard,
  SupplierDashboard,
  PharmacistDashboard,
  BuyerDashboard,
  RegulatorDashboard,
} from './pages/Dashboards';
import { DrugVerificationPage } from './pages/Verification';

const BASENAME = import.meta.env.BASE_URL || '/';

function App() {
  return (
    <Router basename={BASENAME}>
      <AuthProvider>
        <AppProvider>
          <div className="min-h-screen bg-primary">
            <Navbar />
            <Toaster position="top-right" />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Public but authenticated verification page */}
              <Route path="/verify" element={<DrugVerificationPage />} />

              {/* Protected Manufacturer Routes */}
              <Route
                path="/manufacturer"
                element={
                  <ProtectedRoute requiredRole="MANUFACTURER">
                    <ManufacturerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Distributor Routes */}
              <Route
                path="/distributor"
                element={
                  <ProtectedRoute requiredRole="DISTRIBUTOR">
                    <DistributorDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Supplier Routes */}
              <Route
                path="/supplier"
                element={
                  <ProtectedRoute requiredRole="SUPPLIER">
                    <SupplierDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Pharmacist Routes */}
              <Route
                path="/pharmacist"
                element={
                  <ProtectedRoute requiredRole="PHARMACY">
                    <PharmacistDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Buyer/Patient Routes */}
              <Route
                path="/buyer"
                element={
                  <ProtectedRoute requiredRole="PATIENT">
                    <BuyerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Regulator Routes */}
              <Route
                path="/regulator"
                element={
                  <ProtectedRoute requiredRole="REGULATOR">
                    <RegulatorDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </AppProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
