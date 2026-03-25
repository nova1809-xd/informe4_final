import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Perfil() {
  const [usuario, setUsuario] = useState(null);
  const [cursosAprobados, setCursosAprobados] = useState([]);
  const [todosLosCursos, setTodosLosCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuarioFIUSAC');
    if (!usuarioGuardado) {
      navigate('/login');
      return;
    }
    const { id_usuario } = JSON.parse(usuarioGuardado);

    // cargar datos del perfil
    axios.get(`http://localhost:3000/api/usuarios/${id_usuario}`)
      .then(res => setUsuario(res.data))
      .catch(err => console.error(err));

    // cargar cursos aprobados del usuario
    cargarCursosAprobados(id_usuario);

    // cargar la lista completa de cursos para el desplegable
    axios.get('http://localhost:3000/api/cursos')
      .then(res => setTodosLosCursos(res.data))
      .catch(err => console.error(err));
  }, [navigate]);

  const cargarCursosAprobados = (id_usuario) => {
    axios.get(`http://localhost:3000/api/usuarios/${id_usuario}/cursos-aprobados`)
      .then(res => setCursosAprobados(res.data))
      .catch(err => console.error(err));
  };

  const agregarCursoAprobado = (e) => {
    e.preventDefault();
    if (!cursoSeleccionado) return alert("Selecciona un curso primero");

    const { id_usuario } = JSON.parse(localStorage.getItem('usuarioFIUSAC'));
    axios.post(`http://localhost:3000/api/usuarios/${id_usuario}/cursos-aprobados`, { id_curso: parseInt(cursoSeleccionado) })
      .then(() => {
        alert("¡Curso agregado a tu perfil!");
        cargarCursosAprobados(id_usuario);
      })
      .catch(err => alert("Error al agregar el curso"));
  };

  const cerrarSesion = () => {
    localStorage.removeItem('usuarioFIUSAC');
    navigate('/login');
  };

  if (!usuario) return <p>Cargando perfil...</p>;

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button onClick={() => navigate('/feed')} style={{ padding: '10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px' }}>⬅ Volver al Muro</button>
        <button onClick={cerrarSesion} style={{ padding: '10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px' }}>Cerrar Sesión</button>
      </div>

      <h2>Mi Perfil</h2>
      <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
        <p><strong>Nombre:</strong> {usuario.nombre} {usuario.apellidos}</p>
        <p><strong>Correo Electrónico:</strong> {usuario.correo}</p>
        <p><strong>Registro Académico:</strong> {usuario.registro_academico}</p>
      </div>

      <h3 style={{ marginTop: '30px' }}>Mis Cursos Aprobados</h3>
      <ul style={{ paddingLeft: '20px' }}>
        {cursosAprobados.length === 0 ? <p>No tienes cursos aprobados registrados.</p> :
          cursosAprobados.map(c => <li key={c.id_curso} style={{ marginBottom: '5px' }}>{c.nombre_curso}</li>)
        }
      </ul>

      <div style={{ backgroundColor: '#e9ecef', padding: '15px', borderRadius: '8px', marginTop: '20px' }}>
        <h4>Añadir nuevo curso aprobado</h4>
        <form onSubmit={agregarCursoAprobado} style={{ display: 'flex', gap: '10px' }}>
          <select value={cursoSeleccionado} onChange={(e) => setCursoSeleccionado(e.target.value)} required style={{ padding: '8px', flex: 1 }}>
            <option value="">-- Selecciona un curso --</option>
            {todosLosCursos.map(c => <option key={c.id_curso} value={c.id_curso}>{c.nombre_curso}</option>)}
          </select>
          <button type="submit" style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px' }}>Guardar</button>
        </form>
      </div>
    </div>
  );
}

export default Perfil;