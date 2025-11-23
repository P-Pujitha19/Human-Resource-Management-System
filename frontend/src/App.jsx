import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import RegisterOrg from './pages/RegisterOrg';
import Login from './pages/Login';
import Employees from './pages/Employees';
import Teams from './pages/Teams';

function App() {
  const [user, setUser] = useState(null);
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <BrowserRouter>
      <div style={{ padding: 20 }}>
        <nav style={{ marginBottom: 20 }}>
          <Link to="/">Home</Link>
          <Link to="/employees">Employees</Link>
          <Link to="/teams">Teams</Link>
          {!token ? <Link to="/login" style={{ marginLeft: 12 }}>Login</Link> : <button onClick={handleLogout} style={{ marginLeft: 12 }}>Logout</button>}
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<RegisterOrg onRegistered={u => setUser(u)} />} />
          <Route path="/login" element={<Login onLogin={u => setUser(u)} />} />
          <Route path="/employees" element={token ? <Employees /> : <Navigate to="/login" />} />
          <Route path="/teams" element={token ? <Teams /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function Home() {
  return (
    <div>
      <h1>HRMS Dashboard</h1>
      <p>Use the nav to manage employees & teams.</p>
    </div>
  );
}

export default App;
