import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const [error, setError] = useState('');
  
  // esta herramienta nos permite "saltar" de una pantalla a otra
  const navigate = useNavigate();

  const manejarLogin = (e) => {
    e.preventDefault(); // evita que la página se recargue
    
    // disparamos los datos al endpoint de tu backend
    axios.post('http://localhost:3000/api/login', { correo, contrasenia })
      .then(res => {
        // guardamos al usuario en la memoria del navegador antes de saltar
        localStorage.setItem('usuarioFIUSAC', JSON.stringify(res.data.usuario));
        
        // si el backend dice que todo está bien, pasamos al muro
        navigate('/feed'); 
      })
      .catch(err => {
        setError('Correo o contraseña incorrectos');
      });
  };

  return (
    <div style={{ padding: '50px', fontFamily: 'Arial, sans-serif', maxWidth: '400px', margin: '0 auto' }}>
      <h2>Iniciar Sesión</h2>
      <form onSubmit={manejarLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label>Correo Electrónico:</label><br />
          <input 
            type="email" 
            value={correo} 
            onChange={e => setCorreo(e.target.value)} 
            required 
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <div>
          <label>Contraseña:</label><br />
          <input 
            type="password" 
            value={contrasenia} 
            onChange={e => setContrasenia(e.target.value)} 
            required 
            style={{ width: '100%', padding: '8px' }}
          />
        </div>
        <button type="submit" style={{ padding: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', cursor: 'pointer' }}>
          Entrar
        </button>
      </form>
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
            <p>¿No tienes cuenta?{' '}
                <span 
                    onClick={() => navigate('/registro')} 
                    style={{ color: '#007BFF', cursor: 'pointer', textDecoration: 'underline', fontWeight: 'bold' }}
                >
                    Regístrate aquí
                </span>
            </p>
        </div>

        {error && <p style={{ color: 'red', marginTop: '15px', textAlign: 'center' }}>{error}</p>}
        </div>
  );
}

export default Login;