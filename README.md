# 🏥 MediCore - Clínica Médica

Proyecto final de DevOps que implementa una arquitectura cloud con dos ambientes diferenciados (Internet vs Intranet), contenedores Docker, base de datos persistente, monitoreo con CloudWatch y automatización con Lambda y Bash.

## 📋 Tabla de contenidos

- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura](#arquitectura)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo correrlo localmente](#cómo-correrlo-localmente)
- [Despliegue en AWS](#despliegue-en-aws)
- [Credenciales demo](#credenciales-demo)

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express |
| Base de datos | MySQL 8.0 |
| Contenedores | Docker + Docker Compose |
| Cloud | AWS (EC2, VPC, CloudWatch, Lambda) |
| Automatización | Bash scripts |
| Servidor web | Nginx (reverse proxy) |

## Arquitectura

El sistema vive en una **VPC con dos subnets**:

- **Subnet pública** (`10.0.1.0/24`)
  - EC2 Landing: web pública en puerto 80
  - EC2 Bastion: solo SSH (puerto 22) para administración
- **Subnet privada** (`10.0.2.0/24`)
  - EC2 Intranet: sistema interno sin IP pública, solo accesible desde el bastion

Ambas EC2 envían sus logs a CloudWatch. Un Metric Filter detecta líneas que contienen `ERROR`, dispara una alarma y la alarma invoca una función Lambda que registra el incidente.

Ver el diagrama completo en `docs/arquitectura.md`.

## Estructura del proyecto

```
medicore/
├── landing/                  # Aplicación pública (Internet)
│   ├── backend/              # API Express - puerto 3000
│   ├── frontend/             # React + Vite - puerto 80
│   └── docker-compose.yml
├── intranet/                 # Aplicación interna (Intranet)
│   ├── backend/              # API Express con JWT - puerto 4000
│   ├── frontend/             # React panel admin - puerto 80
│   └── docker-compose.yml
├── database/
│   └── init.sql              # Esquema y datos seed
├── scripts/                  # Automatización Bash
│   ├── deploy.sh
│   ├── start_app.sh
│   ├── stop_app.sh
│   └── view_logs.sh
├── lambda/                   # Función Lambda para alarmas
│   └── error_handler.py
├── docs/                     # Diagramas y guías
└── .env.example
```

## Cómo correrlo localmente

Requisitos: Docker y Docker Compose instalados.

```bash
# 1. Clonar el repo
git clone https://github.com/<tu-usuario>/medicore.git
cd medicore

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Levantar la landing (puerto 80)
cd landing
docker-compose up -d --build

# 4. En otra terminal, levantar la intranet (puerto 8080)
# Nota: en local cambiamos el puerto para no chocar
cd ../intranet
# Edita docker-compose.yml: cambia "80:80" por "8080:80" en frontend
docker-compose up -d --build
```

Acceso local:
- Landing: http://localhost
- Intranet: http://localhost:8080

## Despliegue en AWS

Ver guía completa paso a paso en `docs/guia-aws.md`.

Resumen:
1. Crear VPC con subnets pública y privada
2. Lanzar 3 EC2 (landing, bastion, intranet)
3. Configurar Security Groups
4. Clonar el repo en cada EC2 y correr scripts de deploy
5. Configurar CloudWatch Agent en cada EC2
6. Crear Log Groups, Metric Filters, Alarmas y Lambda

## Credenciales demo

**Intranet:**
- Usuario: `admin` · Contraseña: `admin123`
- Usuario: `doctor` · Contraseña: `admin123`
- Usuario: `recepcion` · Contraseña: `admin123`

⚠️ **Estas credenciales son solo para la demo del proyecto. En producción se generarían hashes únicos.**

## Endpoints útiles para probar

**Landing (puerto 80):**
- `GET /` - Sitio web
- `GET /api/health` - Status del servicio
- `GET /api/servicios` - Lista de servicios
- `GET /api/medicos` - Lista de médicos
- `POST /api/contacto` - Enviar formulario
- `GET /api/test-error` - **Genera un ERROR a propósito** (para demo de CloudWatch)

**Intranet (puerto 80 desde la red interna):**
- `POST /api/auth/login` - Login
- `GET /api/dashboard` - Métricas (auth)
- `GET /api/pacientes` - Listado (auth)
- `GET /api/consultas` - Listado (auth)
- `GET /api/bitacora` - Auditoría (auth + rol admin)
- `GET /api/test-error` - **Genera un ERROR** (auth)

## Autor

[Tu nombre aquí]

## Licencia

MIT
