-- ============================================
-- MediCore - Base de datos inicial
-- ============================================
-- IMPORTANTE: estas tres líneas fuerzan el encoding
-- del cliente que carga este archivo. Sin ellas,
-- MySQL puede interpretar el archivo como latin1
-- y guardar todos los acentos doblemente codificados.
-- ============================================
SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;
SET character_set_client = utf8mb4;
SET character_set_connection = utf8mb4;
SET character_set_results = utf8mb4;

CREATE DATABASE IF NOT EXISTS medicore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medicore;

-- --------------------------------------------
-- TABLAS PÚBLICAS (consumidas por la landing)
-- --------------------------------------------

CREATE TABLE IF NOT EXISTS servicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NOT NULL,
    precio_desde DECIMAL(10,2) DEFAULT 0,
    icono VARCHAR(50) DEFAULT 'medical',
    activo TINYINT(1) DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    especialidad VARCHAR(80) NOT NULL,
    cedula VARCHAR(20) NOT NULL UNIQUE,
    foto_url VARCHAR(255),
    bio TEXT,
    activo TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS contactos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL,
    telefono VARCHAR(20),
    asunto VARCHAR(150),
    mensaje TEXT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_creado (creado_en)
);

-- --------------------------------------------
-- TABLAS INTERNAS (solo intranet)
-- --------------------------------------------

CREATE TABLE IF NOT EXISTS usuarios_internos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(120) NOT NULL,
    rol ENUM('admin','doctor','recepcion') NOT NULL DEFAULT 'recepcion',
    activo TINYINT(1) DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login DATETIME NULL
);

CREATE TABLE IF NOT EXISTS pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    genero ENUM('M','F','Otro') NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(120),
    direccion VARCHAR(200),
    tipo_sangre VARCHAR(5),
    alergias TEXT,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nombre (nombre)
);

CREATE TABLE IF NOT EXISTS consultas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    medico_id INT NOT NULL,
    fecha DATETIME NOT NULL,
    motivo VARCHAR(255) NOT NULL,
    diagnostico TEXT,
    tratamiento TEXT,
    estatus ENUM('agendada','en_curso','completada','cancelada') DEFAULT 'agendada',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (paciente_id) REFERENCES pacientes(id) ON DELETE CASCADE,
    FOREIGN KEY (medico_id) REFERENCES medicos(id),
    INDEX idx_fecha (fecha),
    INDEX idx_estatus (estatus)
);

CREATE TABLE IF NOT EXISTS bitacora (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    accion VARCHAR(100) NOT NULL,
    entidad VARCHAR(50),
    entidad_id INT,
    detalle TEXT,
    ip_origen VARCHAR(45),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios_internos(id),
    INDEX idx_creado (creado_en)
);

-- --------------------------------------------
-- DATOS SEED
-- --------------------------------------------

INSERT INTO servicios (nombre, descripcion, precio_desde, icono) VALUES
('Medicina General', 'Consulta médica general con diagnóstico y receta. Atención preventiva y curativa para toda la familia.', 350.00, 'stethoscope'),
('Pediatría', 'Atención médica especializada para niños y adolescentes desde recién nacidos hasta los 17 años.', 500.00, 'baby'),
('Cardiología', 'Evaluación cardiovascular completa, electrocardiograma y seguimiento de pacientes con padecimientos cardíacos.', 850.00, 'heart'),
('Laboratorio Clínico', 'Análisis de sangre, orina y estudios especializados con resultados en 24 horas.', 200.00, 'flask'),
('Nutrición', 'Planes alimenticios personalizados para perder peso, ganar masa muscular o controlar enfermedades.', 450.00, 'apple'),
('Psicología', 'Terapia individual, de pareja y familiar con especialistas certificados.', 600.00, 'brain');

INSERT INTO medicos (nombre, especialidad, cedula, bio) VALUES
('Dra. María Fernández González', 'Medicina General', '7845632', 'Egresada de la UANL con 15 años de experiencia en atención primaria.'),
('Dr. Carlos Ramírez Sánchez', 'Pediatría', '6234109', 'Pediatra certificado por el Consejo Mexicano de Pediatría, especialista en alergias infantiles.'),
('Dra. Laura Treviño Cantú', 'Cardiología', '5512388', 'Cardióloga clínica con maestría en hemodinamia, 20 años de experiencia.'),
('Dr. Roberto Herrera Vázquez', 'Nutrición', '8923451', 'Nutriólogo deportivo y clínico, especialista en obesidad y diabetes.'),
('Dra. Ana Sofía Mendoza', 'Psicología', '7012987', 'Psicóloga cognitivo-conductual con maestría en terapia familiar.');

-- Usuario admin de prueba (password: admin123 - hash bcrypt)
-- El hash corresponde a "admin123" usando bcrypt con 10 rounds
INSERT INTO usuarios_internos (username, password_hash, nombre_completo, rol) VALUES
('admin', '$2b$10$rOEpZWmAQyqz0X.7VTKDDe7N5LqzKQDQs9rJg5KrFx7Y1jKnEqNGy', 'Administrador Sistema', 'admin'),
('doctor', '$2b$10$rOEpZWmAQyqz0X.7VTKDDe7N5LqzKQDQs9rJg5KrFx7Y1jKnEqNGy', 'Dr. Demo Doctor', 'doctor'),
('recepcion', '$2b$10$rOEpZWmAQyqz0X.7VTKDDe7N5LqzKQDQs9rJg5KrFx7Y1jKnEqNGy', 'Recepcionista Demo', 'recepcion');

INSERT INTO pacientes (nombre, fecha_nacimiento, genero, telefono, email, tipo_sangre, alergias) VALUES
('Juan Pérez López', '1985-03-15', 'M', '8112345678', 'juan@example.com', 'O+', 'Penicilina'),
('María García Ruiz', '1992-07-22', 'F', '8198765432', 'maria@example.com', 'A+', 'Ninguna'),
('Pedro Sánchez Díaz', '1978-11-08', 'M', '8155667788', 'pedro@example.com', 'B-', 'Mariscos, AINEs'),
('Ana López Martínez', '2001-01-30', 'F', '8133221100', 'ana@example.com', 'AB+', 'Polen');

INSERT INTO consultas (paciente_id, medico_id, fecha, motivo, diagnostico, estatus) VALUES
(1, 1, '2026-05-10 09:00:00', 'Dolor de cabeza recurrente', 'Migraña tensional', 'completada'),
(2, 2, '2026-05-11 10:30:00', 'Revisión pediátrica anual', NULL, 'agendada'),
(3, 3, '2026-05-12 11:00:00', 'Dolor en el pecho', 'Estudio en proceso', 'en_curso'),
(4, 5, '2026-05-13 16:00:00', 'Ansiedad y estrés laboral', NULL, 'agendada');
