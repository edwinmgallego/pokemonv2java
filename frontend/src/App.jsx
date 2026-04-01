import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import { AuthProvider } from './context/AuthContext';
import './index.css';

// Componente Layout Base (Background Orbs)
const Layout = ({ children }) => (
  <div className="app-container">
    <div className="bg-orb bg-orb-1"></div>
    <div className="bg-orb bg-orb-2"></div>
    <main className="main-content">
      {children}
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/scanner" element={<Scanner />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
