const mysql = require('mysql2/promise');

// Configuración de la conexión a tu base de datos local
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'admin', 
    database: 'fiusac_rate',
    port: 3306
});

// probamos la conexión
db.getConnection()
    .then(() => console.log('Conexión exitosa a la base de datos MySQL'))
    .catch((err) => console.error('Error conectando a MySQL:', err.message));

module.exports = db;