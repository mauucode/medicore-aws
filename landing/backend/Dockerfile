# ============================================
# MediCore Landing Backend
# ============================================
FROM node:20-alpine

WORKDIR /app

# Instalar dependencias primero (mejor cacheo)
COPY package.json ./
RUN npm install --omit=dev

# Copiar código fuente
COPY src ./src

# Crear directorio de logs y darle permisos
RUN mkdir -p /app/logs && chmod 755 /app/logs

# Variables por defecto
ENV NODE_ENV=production
ENV PORT=3000
ENV LOG_DIR=/app/logs

# Healthcheck que verifica que el API responde
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

EXPOSE 3000

CMD ["node", "src/server.js"]
