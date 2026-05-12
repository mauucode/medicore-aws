// ============================================
// MediCore Landing - API pública
// ============================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const logger = require('./logger');
const { pool, testConnection } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares de seguridad
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// FORZAR UTF-8 en todas las respuestas JSON
// Sin esto, algunos clientes interpretan los bytes como Latin-1
app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});

// Rate limiting - protección contra abuso
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100,
    message: { error: 'Demasiadas solicitudes, intenta más tarde' }
});
app.use('/api/', limiter);

// Middleware de logging de requests
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent')
    });
    next();
});

// ============================================
// ENDPOINTS PÚBLICOS
// ============================================

// Health check (lo usa Docker y CloudWatch)
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 as ok');
        res.json({ status: 'ok', db: rows[0].ok === 1, timestamp: new Date().toISOString() });
    } catch (err) {
        logger.error(`ERROR en health check: ${err.message}`);
        res.status(503).json({ status: 'degraded', db: false });
    }
});

// Listar servicios activos
app.get('/api/servicios', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, nombre, descripcion, precio_desde, icono FROM servicios WHERE activo = 1'
        );
        logger.info(`Servicios consultados: ${rows.length} resultados`);
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al consultar servicios: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar servicios' });
    }
});

// Listar médicos activos
app.get('/api/medicos', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, nombre, especialidad, bio FROM medicos WHERE activo = 1'
        );
        logger.info(`Médicos consultados: ${rows.length} resultados`);
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al consultar médicos: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar médicos' });
    }
});

// Recibir formulario de contacto
app.post('/api/contacto', async (req, res) => {
    const { nombre, email, telefono, asunto, mensaje } = req.body;

    // Validación
    if (!nombre || !email || !mensaje) {
        logger.warn(`Contacto rechazado - datos incompletos: ${JSON.stringify({ nombre, email })}`);
        return res.status(400).json({ error: 'Nombre, email y mensaje son obligatorios' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        logger.warn(`Contacto rechazado - email inválido: ${email}`);
        return res.status(400).json({ error: 'Email inválido' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO contactos (nombre, email, telefono, asunto, mensaje) VALUES (?, ?, ?, ?, ?)',
            [nombre, email, telefono || null, asunto || null, mensaje]
        );
        logger.info(`Contacto guardado id=${result.insertId} de ${email}`);
        res.status(201).json({ ok: true, id: result.insertId, mensaje: 'Recibimos tu mensaje, te contactaremos pronto' });
    } catch (err) {
        logger.error(`ERROR al guardar contacto: ${err.message}`);
        res.status(500).json({ error: 'No se pudo guardar el mensaje' });
    }
});

// Endpoint de prueba para generar errores (útil para demo de CloudWatch)
app.get('/api/test-error', (req, res) => {
    logger.error('ERROR: endpoint de prueba disparado intencionalmente');
    res.status(500).json({ error: 'Error de prueba generado' });
});

// Manejador 404
app.use((req, res) => {
    logger.warn(`404 - Ruta no encontrada: ${req.method} ${req.path}`);
    res.status(404).json({ error: 'Recurso no encontrado' });
});

// Manejador de errores no capturados
app.use((err, req, res, next) => {
    logger.error(`ERROR no manejado: ${err.message}`, { stack: err.stack });
    res.status(500).json({ error: 'Error interno del servidor' });
});

// ============================================
// ARRANQUE
// ============================================
async function start() {
    try {
        await testConnection();
        app.listen(PORT, '0.0.0.0', () => {
            logger.info(`MediCore Landing API corriendo en puerto ${PORT}`);
        });
    } catch (err) {
        logger.error(`ERROR fatal al iniciar: ${err.message}`);
        process.exit(1);
    }
}

// Captura de errores globales
process.on('uncaughtException', (err) => {
    logger.error(`ERROR uncaughtException: ${err.message}`, { stack: err.stack });
});
process.on('unhandledRejection', (reason) => {
    logger.error(`ERROR unhandledRejection: ${reason}`);
});

start();
