import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import AddMemory from './pages/AddMemory';
import Gallery from './pages/Gallery';
import PrivateJournal from './pages/PrivateJournal';
import Themes from './pages/Themes';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Set up axios defaults
axios.defaults.baseURL = API;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('pink');

  // Add event listener for cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'memory_jar_token') {
        if (e.newValue) {
          // Token added in another tab
          axios.defaults.headers.common['Authorization'] = `Bearer ${e.newValue}`;
          setIsAuthenticated(true);
          fetchUserData();
        } else {
          // Token removed in another tab
          setIsAuthenticated(false);
          setUser(null);
          setTheme('pink');
          delete axios.defaults.headers.common['Authorization'];
        }
      }
    };

    const handleThemeChange = (e) => {
      setTheme(e.detail.theme);
      document.body.className = document.body.className.replace(/theme-\w+/g, '') + ` theme-${e.detail.theme}`;
    };

    const handleDataRefresh = () => {
      if (isAuthenticated) {
        fetchUserData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('themeChanged', handleThemeChange);
    window.addEventListener('dataChanged', handleDataRefresh);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('themeChanged', handleThemeChange);
      window.removeEventListener('dataChanged', handleDataRefresh);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const token = localStorage.getItem('memory_jar_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setIsAuthenticated(true);
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get('/user/dashboard');
      setUser(response.data);
      setTheme(response.data.theme || 'pink');
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user data:', error);
      localStorage.removeItem('memory_jar_token');
      delete axios.defaults.headers.common['Authorization'];
      setIsAuthenticated(false);
      setUser(null);
      setTheme('pink');
      setLoading(false);
    }
  };

  const handleLogin = async (token, userData) => {
    localStorage.setItem('memory_jar_token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setIsAuthenticated(true);
    
    // Fetch complete user data from database
    try {
      const response = await axios.get('/user/dashboard');
      setUser(response.data);
      setTheme(response.data.theme || 'pink');
    } catch (error) {
      setUser(userData);
    }
    
    toast.success('Welcome to your Memory Jar! ✨');
  };

  const handleLogout = () => {
    localStorage.removeItem('memory_jar_token');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setUser(null);
    setTheme('pink');
    toast.success('Goodbye! Your memories are safe! 💖');
  };

  const updateTheme = async (newTheme) => {
    setTheme(newTheme);
    // Also update the user object to reflect the change
    if (user) {
      setUser({ ...user, theme: newTheme });
    }
  };

  // Refresh user data periodically to sync across tabs
  useEffect(() => {
    if (isAuthenticated) {
      const interval = setInterval(() => {
        fetchUserData();
      }, 30000); // Refresh every 30 seconds
      
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center theme-${theme}`}>
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-200 border-t-pink-500"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen theme-${theme}`}>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={
              !isAuthenticated ? 
                <LoginPage onLogin={handleLogin} /> : 
                <Navigate to="/" replace />
            } 
          />
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
                <Dashboard user={user} onLogout={handleLogout} /> : 
                <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/add-memory" 
            element={
              isAuthenticated ? 
                <AddMemory user={user} /> : 
                <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/gallery" 
            element={
              isAuthenticated ? 
                <Gallery user={user} /> : 
                <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/journal" 
            element={
              isAuthenticated ? 
                <PrivateJournal user={user} /> : 
                <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/themes" 
            element={
              isAuthenticated ? 
                <Themes currentTheme={theme} onThemeChange={updateTheme} /> : 
                <Navigate to="/login" replace />
            } 
          />
        </Routes>
      </Router>
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;