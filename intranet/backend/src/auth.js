const jwt = require('jsonwebtoken');
const logger = require('./logger');
const { pool } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'medicore_secret_change_in_prod_2026';

function authRequired(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) {
        logger.warn(`Acceso sin token: ${req.method} ${req.path} desde ${req.ip}`);
        return res.status(401).json({ error: 'Token requerido' });
    }

    const token = auth.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        logger.error(`ERROR token inválido desde ${req.ip}: ${err.message}`);
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
}

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.rol)) {
            logger.warn(`Acceso denegado por rol: usuario=${req.user?.username} rol=${req.user?.rol} intentó ${req.path}`);
            return res.status(403).json({ error: 'Permisos insuficientes' });
        }
        next();
    };
}

async function audit(userId, accion, entidad, entidadId, detalle, ip) {
    try {
        await pool.query(
            'INSERT INTO bitacora (usuario_id, accion, entidad, entidad_id, detalle, ip_origen) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, accion, entidad, entidadId, detalle, ip]
        );
    } catch (err) {
        logger.error(`ERROR al escribir bitácora: ${err.message}`);
    }
}

module.exports = { authRequired, requireRole, audit, JWT_SECRET };
