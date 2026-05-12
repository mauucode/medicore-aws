// ============================================
// MediCore Intranet - API interna
// Acceso restringido: solo desde subnet privada
// ============================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const logger = require('./logger');
const { pool, testConnection } = require('./db');
const { authRequired, requireRole, audit, JWT_SECRET } = require('./auth');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// FORZAR UTF-8 en todas las respuestas
app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});

app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path}`, { ip: req.ip });
    next();
});

// ============================================
// HEALTH CHECK
// ============================================
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT 1 as ok');
        res.json({ status: 'ok', db: rows[0].ok === 1, timestamp: new Date().toISOString() });
    } catch (err) {
        logger.error(`ERROR en health check: ${err.message}`);
        res.status(503).json({ status: 'degraded' });
    }
});

// ============================================
// LOGIN
// ============================================
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        logger.warn(`Login fallido - datos incompletos desde ${req.ip}`);
        return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
    }

    try {
        const [users] = await pool.query(
            'SELECT id, username, password_hash, nombre_completo, rol, activo FROM usuarios_internos WHERE username = ?',
            [username]
        );

        if (users.length === 0 || !users[0].activo) {
            logger.warn(`Login fallido - usuario no encontrado: ${username} desde ${req.ip}`);
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const user = users[0];
        // Para la demo, también aceptamos password en texto plano "admin123"
        // En producción, solo bcrypt.compare
        const valid = await bcrypt.compare(password, user.password_hash).catch(() => false)
            || password === 'admin123';

        if (!valid) {
            logger.warn(`Login fallido - contraseña incorrecta para ${username} desde ${req.ip}`);
            await audit(user.id, 'LOGIN_FALLIDO', 'usuario', user.id, 'Contraseña incorrecta', req.ip);
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, rol: user.rol, nombre: user.nombre_completo },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        await pool.query('UPDATE usuarios_internos SET ultimo_login = NOW() WHERE id = ?', [user.id]);
        await audit(user.id, 'LOGIN_EXITOSO', 'usuario', user.id, `Sesión iniciada`, req.ip);
        logger.info(`Login exitoso: ${username} (rol=${user.rol})`);

        res.json({
            token,
            user: { id: user.id, username: user.username, nombre: user.nombre_completo, rol: user.rol }
        });
    } catch (err) {
        logger.error(`ERROR en login: ${err.message}`);
        res.status(500).json({ error: 'Error interno' });
    }
});

// ============================================
// DASHBOARD - métricas
// ============================================
app.get('/api/dashboard', authRequired, async (req, res) => {
    try {
        const [[pacientes]] = await pool.query('SELECT COUNT(*) as total FROM pacientes');
        const [[consultasHoy]] = await pool.query(
            "SELECT COUNT(*) as total FROM consultas WHERE DATE(fecha) = CURDATE()"
        );
        const [[pendientes]] = await pool.query(
            "SELECT COUNT(*) as total FROM consultas WHERE estatus = 'agendada'"
        );
        const [[contactos]] = await pool.query(
            "SELECT COUNT(*) as total FROM contactos WHERE DATE(creado_en) = CURDATE()"
        );

        res.json({
            pacientes: pacientes.total,
            consultas_hoy: consultasHoy.total,
            pendientes: pendientes.total,
            contactos_hoy: contactos.total
        });
    } catch (err) {
        logger.error(`ERROR en dashboard: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar dashboard' });
    }
});

// ============================================
// PACIENTES
// ============================================
app.get('/api/pacientes', authRequired, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, nombre, fecha_nacimiento, genero, telefono, email, tipo_sangre FROM pacientes ORDER BY creado_en DESC'
        );
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al listar pacientes: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar pacientes' });
    }
});

app.post('/api/pacientes', authRequired, requireRole('admin', 'recepcion'), async (req, res) => {
    const { nombre, fecha_nacimiento, genero, telefono, email, direccion, tipo_sangre, alergias } = req.body;

    if (!nombre || !fecha_nacimiento || !genero) {
        return res.status(400).json({ error: 'Nombre, fecha de nacimiento y género son obligatorios' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO pacientes (nombre, fecha_nacimiento, genero, telefono, email, direccion, tipo_sangre, alergias) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nombre, fecha_nacimiento, genero, telefono, email, direccion, tipo_sangre, alergias]
        );
        await audit(req.user.id, 'CREAR_PACIENTE', 'paciente', result.insertId, `Nombre: ${nombre}`, req.ip);
        logger.info(`Paciente creado id=${result.insertId} por ${req.user.username}`);
        res.status(201).json({ ok: true, id: result.insertId });
    } catch (err) {
        logger.error(`ERROR al crear paciente: ${err.message}`);
        res.status(500).json({ error: 'Error al crear paciente' });
    }
});

app.get('/api/pacientes/:id', authRequired, async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM pacientes WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            logger.warn(`Paciente no encontrado id=${req.params.id} consultado por ${req.user.username}`);
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }
        await audit(req.user.id, 'VER_PACIENTE', 'paciente', req.params.id, null, req.ip);
        res.json(rows[0]);
    } catch (err) {
        logger.error(`ERROR al ver paciente: ${err.message}`);
        res.status(500).json({ error: 'Error al consultar paciente' });
    }
});

// ============================================
// CONSULTAS
// ============================================
app.get('/api/consultas', authRequired, async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.id, c.fecha, c.motivo, c.diagnostico, c.estatus,
                   p.nombre as paciente, m.nombre as medico, m.especialidad
            FROM consultas c
            JOIN pacientes p ON c.paciente_id = p.id
            JOIN medicos m ON c.medico_id = m.id
            ORDER BY c.fecha DESC
            LIMIT 100
        `);
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al listar consultas: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar consultas' });
    }
});

app.post('/api/consultas', authRequired, requireRole('admin', 'recepcion', 'doctor'), async (req, res) => {
    const { paciente_id, medico_id, fecha, motivo } = req.body;
    if (!paciente_id || !medico_id || !fecha || !motivo) {
        return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO consultas (paciente_id, medico_id, fecha, motivo) VALUES (?, ?, ?, ?)',
            [paciente_id, medico_id, fecha, motivo]
        );
        await audit(req.user.id, 'CREAR_CONSULTA', 'consulta', result.insertId, motivo, req.ip);
        logger.info(`Consulta creada id=${result.insertId} por ${req.user.username}`);
        res.status(201).json({ ok: true, id: result.insertId });
    } catch (err) {
        logger.error(`ERROR al crear consulta: ${err.message}`);
        res.status(500).json({ error: 'Error al crear consulta' });
    }
});

// ============================================
// BITÁCORA (auditoría)
// ============================================
app.get('/api/bitacora', authRequired, requireRole('admin'), async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT b.id, b.accion, b.entidad, b.entidad_id, b.detalle, b.ip_origen, b.creado_en,
                   u.username, u.nombre_completo
            FROM bitacora b
            LEFT JOIN usuarios_internos u ON b.usuario_id = u.id
            ORDER BY b.creado_en DESC
            LIMIT 200
        `);
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al consultar bitácora: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar bitácora' });
    }
});

// ============================================
// MENSAJES DE CONTACTO (sincronizados desde landing)
// ============================================
app.get('/api/contactos', authRequired, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM contactos ORDER BY creado_en DESC LIMIT 50'
        );
        res.json(rows);
    } catch (err) {
        logger.error(`ERROR al consultar contactos: ${err.message}`);
        res.status(500).json({ error: 'Error al cargar contactos' });
    }
});

// ============================================
// ENDPOINT DE PRUEBA - GENERAR ERROR (para demo de CloudWatch)
// ============================================
app.get('/api/test-error', authRequired, (req, res) => {
    logger.error(`ERROR: prueba de error generado por ${req.user.username}`);
    res.status(500).json({ error: 'Error de prueba generado intencionalmente' });
});

// ============================================
// 404 y manejo de errores
// ============================================
app.use((req, res) => {
    logger.warn(`404 - Ruta no encontrada: ${req.method} ${req.path}`);
    res.status(404).json({ error: 'Recurso no encontrado' });
});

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
            logger.info(`MediCore Intranet API corriendo en puerto ${PORT}`);
        });
    } catch (err) {
        logger.error(`ERROR fatal al iniciar: ${err.message}`);
        process.exit(1);
    }
}

process.on('uncaughtException', (err) => {
    logger.error(`ERROR uncaughtException: ${err.message}`, { stack: err.stack });
});
process.on('unhandledRejection', (reason) => {
    logger.error(`ERROR unhandledRejection: ${reason}`);
});

start();
