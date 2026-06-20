import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Procurement from './pages/Procurement';
import Production from './pages/Production';
import Sales from './pages/Sales';

const PrivateRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const hasAccess = !allowedRoles || allowedRoles.includes(user.role) || user.role === 'Admin';
  if (!hasAccess) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppLayout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-950 text-dark-100 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-hidden flex flex-col bg-dark-950">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            
            <Route 
              path="/inventory" 
              element={
                <PrivateRoute allowedRoles={['InventoryManager', 'ProductionManager', 'SalesManager']}>
                  <Inventory />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/procurement" 
              element={
                <PrivateRoute allowedRoles={['ProcurementManager']}>
                  <Procurement />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/production" 
              element={
                <PrivateRoute allowedRoles={['ProductionManager']}>
                  <Production />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/sales" 
              element={
                <PrivateRoute allowedRoles={['SalesManager']}>
                  <Sales />
                </PrivateRoute>
              } 
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route 
            path="/*" 
            element={
              <PrivateRoute>
                <AppLayout />
              </PrivateRoute>
            } 
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
