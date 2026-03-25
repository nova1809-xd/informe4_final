import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Feed from './Feed';
import Perfil from './Perfil';
import Registro from './Registro';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/registro" element={<Registro />} /> {/* 2. Nueva ruta */}
      </Routes>
    </Router>
  );
}

export default App;