const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root', // <-- Confirme sua senha aqui
    database: 'la_brasserie',
    port: 3307,
    waitForConnections: true,
    connectionLimit: 10
});

// Testa a conexão assim que o servidor liga
pool.getConnection()
    .then(conn => {
        console.log('Conectado ao MySQL com sucesso!');
        conn.release();
    })
    .catch(err => {
        console.error('FALHA AO CONECTAR NO MYSQL:', err.code, '-', err.message);
    });

module.exports = pool;