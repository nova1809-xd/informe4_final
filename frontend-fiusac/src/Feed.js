import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Feed() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [busqueda, setBusqueda] = useState(''); 
  const [cursos, setCursos] = useState([]);
  const [catedraticos, setCatedraticos] = useState([]);

  const [mensaje, setMensaje] = useState('');
  const [cursoSeleccionado, setCursoSeleccionado] = useState('');
  const [catedraticoSeleccionado, setCatedraticoSeleccionado] = useState('');

  // estados para manejar los comentarios
  const [comentarios, setComentarios] = useState({}); 
  const [nuevoComentario, setNuevoComentario] = useState({}); 
  const navigate = useNavigate();

  const cargarDatos = () => {
    axios.get('http://localhost:3000/api/publicaciones')
      .then(res => setPublicaciones(res.data))
      .catch(err => console.error(err));
    axios.get('http://localhost:3000/api/cursos').then(res => setCursos(res.data));
    axios.get('http://localhost:3000/api/catedraticos').then(res => setCatedraticos(res.data));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const crearPublicacion = (e) => {
    e.preventDefault();
    const usuarioGuardado = localStorage.getItem('usuarioFIUSAC');
    if (!usuarioGuardado) return alert("Error de sesión.");
    const usuarioLogueado = JSON.parse(usuarioGuardado);

    axios.post('http://localhost:3000/api/publicaciones', {
      id_usuario: usuarioLogueado.id_usuario,
      mensaje: mensaje,
      id_curso: cursoSeleccionado ? parseInt(cursoSeleccionado) : null,
      id_catedratico: catedraticoSeleccionado ? parseInt(catedraticoSeleccionado) : null
    }).then(() => {
      alert("¡Publicación exitosa!");
      setMensaje(''); setCursoSeleccionado(''); setCatedraticoSeleccionado('');
      cargarDatos();
    }).catch(err => alert("Error al publicar"));
  };

  // funciones para cargar y enviar comentarios
  const cargarComentarios = (id_publicacion) => {
    axios.get(`http://localhost:3000/api/publicaciones/${id_publicacion}/comentarios`)
      .then(res => {
        setComentarios(prev => ({ ...prev, [id_publicacion]: res.data }));
      }).catch(err => console.error(err));
  };

  const enviarComentario = (id_publicacion) => {
    const texto = nuevoComentario[id_publicacion];
    if (!texto) return;
    const usuarioLogueado = JSON.parse(localStorage.getItem('usuarioFIUSAC'));

    axios.post(`http://localhost:3000/api/publicaciones/${id_publicacion}/comentarios`, {
      id_usuario: usuarioLogueado.id_usuario,
      mensaje: texto
    }).then(() => {
      setNuevoComentario(prev => ({ ...prev, [id_publicacion]: '' }));
      cargarComentarios(id_publicacion); // recargar los comentarios de este post
    }).catch(err => alert("Error al enviar comentario"));
  };

  const publicacionesFiltradas = publicaciones.filter(pub => {
    const termino = busqueda.toLowerCase();
    const curso = pub.curso ? pub.curso.toLowerCase() : '';
    const catedratico = pub.catedratico ? pub.catedratico.toLowerCase() : '';
    const autor = pub.autor ? pub.autor.toLowerCase() : ''; 
    return curso.includes(termino) || catedratico.includes(termino) || autor.includes(termino);
  });

return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* encabezado */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Rate My Professor FIUSAC</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {/* ir al perfil */}
          <button onClick={() => navigate('/perfil')} style={{ padding: '10px 15px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
            👤 Ver Mi Perfil
          </button>
          {/* cerrar sesión */}
          <button 
            onClick={() => {
              localStorage.removeItem('usuarioFIUSAC');
              navigate('/login');
            }} 
            style={{ padding: '10px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/*crear publi */}
      <div style={{ backgroundColor: '#f4f4f4', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>Escribe una reseña</h3>
        <form onSubmit={crearPublicacion} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label><strong>Curso:</strong></label><br/>
              <select value={cursoSeleccionado} onChange={e => setCursoSeleccionado(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value="">-- Opcional --</option>
                {cursos.map(c => <option key={c.id_curso} value={c.id_curso}>{c.nombre_curso}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label><strong>Catedrático:</strong></label><br/>
              <select value={catedraticoSeleccionado} onChange={e => setCatedraticoSeleccionado(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                <option value="">-- Opcional --</option>
                {catedraticos.map(cat => <option key={cat.id_catedratico} value={cat.id_catedratico}>{cat.nombres} {cat.apellidos}</option>)}
              </select>
            </div>
          </div>
          <textarea placeholder="¿Qué te pareció?" value={mensaje} onChange={(e) => setMensaje(e.target.value)} required style={{ padding: '10px', fontSize: '15px', borderRadius: '5px', height: '60px' }} />
          <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Publicar</button>
        </form>
      </div>

      {/* barra */}
      <input type="text" placeholder="🔍 Buscar por nombre de curso, catedrático o autor..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '8px', border: '1px solid #ccc', marginBottom: '20px' }} />

      {/* publis */}
      <h2>Últimas Publicaciones</h2>
      {publicacionesFiltradas.length === 0 ? <p>No se encontraron publicaciones...</p> :
        publicacionesFiltradas.map(pub => (
          <div key={pub.id_publicacion} style={{ border: '1px solid #ccc', margin: '10px 0', padding: '15px', borderRadius: '8px', backgroundColor: '#fdfdfd' }}>
            <h3 style={{ margin: '0 0 5px 0', color: '#0056b3' }}>Autor: {pub.autor}</h3>
            <p style={{ margin: '0 0 10px 0', fontSize: '16px' }}>{pub.mensaje}</p>
            <div style={{ fontSize: '13px', color: '#555', borderTop: '1px solid #eee', paddingTop: '10px', marginBottom: '10px' }}>
              <strong>Curso:</strong> {pub.curso || 'Ninguno'} | <strong>Catedrático:</strong> {pub.catedratico || 'Ninguno'} <br/>
              <em>Fecha: {new Date(pub.fecha).toLocaleString()}</em>
            </div>

            {/* SECCIÓN DE COMENTARIOS */}
            <div style={{ backgroundColor: '#f0f0f0', padding: '10px', borderRadius: '5px' }}>
              <button onClick={() => cargarComentarios(pub.id_publicacion)} style={{ background: 'none', border: 'none', color: '#007BFF', cursor: 'pointer', padding: '0', fontSize: '14px', marginBottom: '10px' }}>
                💬 Ver / Actualizar Comentarios
              </button>
              
              {comentarios[pub.id_publicacion] && (
                <div style={{ marginTop: '10px', fontSize: '14px' }}>
                  {comentarios[pub.id_publicacion].length === 0 ? <p style={{ color: '#777', margin: '5px 0' }}>No hay comentarios aún.</p> : 
                    comentarios[pub.id_publicacion].map(com => (
                      <div key={com.id_comentario} style={{ borderBottom: '1px solid #ddd', paddingBottom: '5px', marginBottom: '5px' }}>
                        <strong>{com.autor}:</strong> {com.mensaje}
                      </div>
                    ))
                  }
                  <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                    <input type="text" placeholder="Escribe un comentario..." value={nuevoComentario[pub.id_publicacion] || ''} onChange={(e) => setNuevoComentario(prev => ({ ...prev, [pub.id_publicacion]: e.target.value }))} style={{ flex: 1, padding: '5px' }} />
                    <button onClick={() => enviarComentario(pub.id_publicacion)} style={{ padding: '5px 10px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '3px' }}>Enviar</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))
      }
    </div>
  );
}

export default Feed;