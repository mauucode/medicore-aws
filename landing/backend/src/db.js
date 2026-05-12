// ============================================
// Pool de conexiones MySQL con reintentos al iniciar
// ============================================
const mysql = require('mysql2/promise');
const logger = require('./logger');

const dbConfig = {
    host: process.env.DB_HOST || 'mysql',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'medicore_user',
    password: process.env.DB_PASSWORD || 'medicore_pass',
    database: process.env.DB_NAME || 'medicore',
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

async function testConnection(retries = 10, delayMs = 3000) {
    for (let i = 1; i <= retries; i++) {
        try {
            const conn = await pool.getConnection();
            await conn.ping();
            await conn.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
            conn.release();
            logger.info(`Conexión a MySQL establecida (${dbConfig.host}:${dbConfig.port}) UTF-8`);
            return true;
        } catch (err) {
            logger.warn(`Intento ${i}/${retries} - MySQL no disponible: ${err.message}`);
            if (i === retries) {
                logger.error(`ERROR: No se pudo conectar a MySQL después de ${retries} intentos`);
                throw err;
            }
            await new Promise(r => setTimeout(r, delayMs));
        }
    }
}

module.exports = { pool, testConnection };
