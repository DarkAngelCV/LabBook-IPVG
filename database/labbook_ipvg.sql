
CREATE DATABASE IF NOT EXISTS labbook_ipvg
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE labbook_ipvg;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM(
        'SOLICITANTE',
        'ENCARGADO',
        'ADMINISTRADOR'
    ) NOT NULL DEFAULT 'SOLICITANTE',
    estado ENUM(
        'ACTIVO',
        'INACTIVO'
    ) NOT NULL DEFAULT 'ACTIVO',
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE equipos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    categoria VARCHAR(100) NOT NULL,
    codigo_inventario VARCHAR(50) NOT NULL UNIQUE,
    estado ENUM(
        'DISPONIBLE',
        'RESERVADO',
        'PRESTADO',
        'INACTIVO'
    ) NOT NULL DEFAULT 'DISPONIBLE',
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    encargado_id INT NOT NULL,

    CONSTRAINT fk_equipo_encargado
        FOREIGN KEY (encargado_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_equipo_estado (estado),
    INDEX idx_equipo_encargado (encargado_id)
) ENGINE=InnoDB;

CREATE TABLE solicitudes_prestamo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    solicitante_id INT NOT NULL,
    motivo TEXT NOT NULL,
    fecha_solicitud DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_devolucion_estimada DATE NOT NULL,
    estado ENUM(
        'PENDIENTE',
        'APROBADA',
        'RECHAZADA',
        'CANCELADA'
    ) NOT NULL DEFAULT 'PENDIENTE',

    CONSTRAINT fk_solicitud_equipo
        FOREIGN KEY (equipo_id)
        REFERENCES equipos(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_solicitud_solicitante
        FOREIGN KEY (solicitante_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_solicitud_equipo_estado (equipo_id, estado),
    INDEX idx_solicitud_solicitante (solicitante_id)
) ENGINE=InnoDB;

CREATE TABLE prestamos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipo_id INT NOT NULL,
    solicitud_id INT NOT NULL UNIQUE,
    encargado_id INT NOT NULL,
    solicitante_id INT NOT NULL,
    fecha_retiro DATETIME NULL,
    fecha_devolucion_real DATETIME NULL,
    estado ENUM(
        'PENDIENTE_RETIRO',
        'EN_CURSO',
        'DEVUELTO'
    ) NOT NULL DEFAULT 'PENDIENTE_RETIRO',

    CONSTRAINT fk_prestamo_equipo
        FOREIGN KEY (equipo_id)
        REFERENCES equipos(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_prestamo_solicitud
        FOREIGN KEY (solicitud_id)
        REFERENCES solicitudes_prestamo(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_prestamo_encargado
        FOREIGN KEY (encargado_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_prestamo_solicitante
        FOREIGN KEY (solicitante_id)
        REFERENCES usuarios(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_prestamo_equipo (equipo_id),
    INDEX idx_prestamo_encargado (encargado_id),
    INDEX idx_prestamo_solicitante (solicitante_id)
) ENGINE=InnoDB;
