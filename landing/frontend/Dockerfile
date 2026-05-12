# ============================================
# MediCore Landing Frontend - multi-stage build
# Stage 1: build con Node
# Stage 2: servir estáticos con nginx
# ============================================

# ----- BUILD STAGE -----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY . .
RUN npm run build

# ----- SERVE STAGE -----
FROM nginx:alpine

# Copiar el build de Vite (dist/)
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración custom de nginx con proxy al backend
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
