import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './pages/Dashboard';
import ToolPage from './pages/ToolPage';
import Auth from './pages/Auth';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tool/:toolId" element={<ToolPage />} />
        <Route path="/auth" element={<Auth />} />
      </Routes>
    </Router>
  );
}
export default App;