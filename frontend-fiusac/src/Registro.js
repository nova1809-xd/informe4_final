import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Registro() {
  const [formData, setFormData] = useState({
    nombre: '',
    apellidos: '',
    registro_academico: '',
    correo: '',
    contrasenia: '' 
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // enviamos los datos al backend para crear el usuario
    axios.post('http://localhost:3000/api/usuarios', formData)
      .then(res => {
        alert("¡Registro exitoso! Ya puedes iniciar sesión.");
        navigate('/login');
      })
      .catch(err => {
        console.error(err);
        alert("Error al registrar el usuario");
      });
  };

  return (
    <div style={{ padding: '50px', maxWidth: '400px', margin: '0 auto', fontFamily: 'Arial' }}>
      <h2 style={{ textAlign: 'center' }}>Registro FIUSAC</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input name="nombre" placeholder="Nombres" onChange={handleChange} required style={{ padding: '10px' }} />
        <input name="apellidos" placeholder="Apellidos" onChange={handleChange} required style={{ padding: '10px' }} />
        <input name="registro_academico" placeholder="Carnet" onChange={handleChange} required style={{ padding: '10px' }} />
        <input name="correo" type="email" placeholder="Correo electrónico" onChange={handleChange} required style={{ padding: '10px' }} />
        
        <input 
          name="contrasenia" 
          type="password" 
          placeholder="Contraseña" 
          onChange={handleChange} 
          required 
          style={{ padding: '10px' }} 
        />
        
        <button type="submit" style={{ padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
          Crear Cuenta
        </button>
        <button type="button" onClick={() => navigate('/login')} style={{ background: 'none', border: 'none', color: '#007BFF', cursor: 'pointer' }}>
          ¿Ya tienes cuenta? Inicia sesión
        </button>
      </form>
    </div>
  );
}

export default Registro;