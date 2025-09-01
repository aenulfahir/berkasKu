import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { DocumentProvider } from './contexts/DocumentContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { SettingsProvider } from './contexts/SettingsContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DocumentList from './pages/DocumentList';
import Reminders from './pages/Reminders';
import Guide from './pages/Guide';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import About from './pages/About';
import AuthPage from './pages/AuthPage';
import EmailConfirmation from './pages/EmailConfirmation';
import EmailVerification from './pages/EmailVerification';

function AppContent() {
  return (
    <Router>
      <DocumentProvider>
        <Routes>
          {/* Public Routes */}
          <Route 
            path="/auth" 
            element={
              <ProtectedRoute requireAuth={false}>
                <AuthPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/confirm-email" 
            element={
              <ProtectedRoute requireAuth={false}>
                <EmailConfirmation />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/verify-email" 
            element={
              <ProtectedRoute requireAuth={false}>
                <EmailVerification />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/" 
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="documents" element={<DocumentList />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="guide" element={<Guide />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="about" element={<About />} />
          </Route>
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DocumentProvider>
    </Router>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SettingsProvider>
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </SettingsProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
