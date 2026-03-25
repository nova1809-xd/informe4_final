const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(cors());

// ENDPOINT 1: GET (obtener publicaciones)
app.get('/api/publicaciones', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.id_publicacion, p.mensaje, p.fecha, u.nombre AS autor, c.nombre_curso AS curso, cat.nombres AS catedratico
            FROM Publicacion p
            JOIN Usuario u ON p.id_usuario = u.id_usuario
            LEFT JOIN Curso c ON p.id_curso = c.id_curso
            LEFT JOIN Catedratico cat ON p.id_catedratico = cat.id_catedratico
            ORDER BY p.fecha DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener las publicaciones' });
    }
});

// ENDPOINT 2: POST (crear un nuevo usuario)
app.post('/api/usuarios', async (req, res) => {
    try {
        const { nombre, apellidos, correo, contrasenia, registro_academico } = req.body;
        const [result] = await db.query(
            'INSERT INTO Usuario (nombre, apellidos, correo, contrasenia, registro_academico) VALUES (?, ?, ?, ?, ?)',
            [nombre, apellidos, correo, contrasenia, registro_academico]
        );
        res.status(201).json({ mensaje: 'Usuario creado exitosamente', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear el usuario' });
    }
});

// ENDPOINT 3: POST (login de usuario)
app.post('/api/login', async (req, res) => {
    try {
        const { correo, contrasenia } = req.body;
        
        // buscamos si existe un usuario con ese correo y contraseña
        const [usuarios] = await db.query(
            'SELECT id_usuario, nombre, apellidos, registro_academico FROM Usuario WHERE correo = ? AND contrasenia = ?',
            [correo, contrasenia]
        );
        
        // si el arreglo viene vacío, los datos son incorrectos
        if (usuarios.length === 0) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
        }
        
        // si sí existe, devolvemos los datos del usuario
        res.status(200).json({ 
            mensaje: 'Login exitoso', 
            usuario: usuarios[0] 
        });
        
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error en el servidor durante el login' });
    }
});

// ENDPOINT 4: POST (crear una nueva publicación)
app.post('/api/publicaciones', async (req, res) => {
    try {
        const { id_usuario, mensaje, id_curso, id_catedratico } = req.body;
        
        // insertamos la publicacion en la base datos
        const [result] = await db.query(
            'INSERT INTO Publicacion (id_usuario, mensaje, id_curso, id_catedratico, fecha) VALUES (?, ?, ?, ?, NOW())',
            [id_usuario, mensaje, id_curso || null, id_catedratico || null]
        );
        
        res.status(201).json({ mensaje: 'Publicación creada exitosamente', id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al guardar la publicación' });
    }
});

// ENDPOINT 5: GET (obtener lista de cursos para el formulario)
app.get('/api/cursos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id_curso, nombre_curso FROM Curso');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener los cursos' });
    }
});

// ENDPOINT 6: GET (obtener lista de catedráticos para el formulario)
app.get('/api/catedraticos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id_catedratico, nombres, apellidos FROM Catedratico');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener los catedráticos' });
    }
});

// ENDPOINT 7: GET (obtener datos del perfil de usuario)
app.get('/api/usuarios/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id_usuario, nombre, apellidos, correo, registro_academico FROM Usuario WHERE id_usuario = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(rows[0]); // devolvemos el primer usuario encontrado
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener el perfil' });
    }
});

// ENDPOINT 8: GET (obtener los cursos aprobados de un usuario)
app.get('/api/usuarios/:id/cursos-aprobados', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT ca.id_curso, c.nombre_curso 
            FROM Curso_Aprobado ca 
            JOIN Curso c ON ca.id_curso = c.id_curso 
            WHERE ca.id_usuario = ?
        `, [req.params.id]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener cursos aprobados' });
    }
});

// ENDPOINT 9: POST (agregar un curso aprobado al usuario)
app.post('/api/usuarios/:id/cursos-aprobados', async (req, res) => {
    try {
        const { id_curso } = req.body;
        await db.query('INSERT INTO Curso_Aprobado (id_usuario, id_curso) VALUES (?, ?)', [req.params.id, id_curso]);
        res.status(201).json({ mensaje: 'Curso aprobado registrado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al registrar el curso aprobado' });
    }
});

// ENDPOINT 10: GET (obtener comentarios de una publicación específica)
app.get('/api/publicaciones/:id/comentarios', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.id_comentario, c.mensaje, c.fecha, u.nombre AS autor
            FROM Comentario c
            JOIN Usuario u ON c.id_usuario = u.id_usuario
            WHERE c.id_publicacion = ?
            ORDER BY c.fecha ASC
        `, [req.params.id]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener los comentarios' });
    }
});

// ENDPOINT 11: POST (crear un nuevo comentario en una publicación)
app.post('/api/publicaciones/:id/comentarios', async (req, res) => {
    try {
        const { id_usuario, mensaje } = req.body;
        await db.query('INSERT INTO Comentario (id_publicacion, id_usuario, mensaje, fecha) VALUES (?, ?, ?, NOW())', [req.params.id, id_usuario, mensaje]);
        res.status(201).json({ mensaje: 'Comentario creado exitosamente' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear el comentario' });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});