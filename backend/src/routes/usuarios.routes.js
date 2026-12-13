const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { pool } = require('../config/database');

const {
    verificarToken
} = require('../middlewares/auth.middleware');

const router = express.Router();


router.post('/registro', async (req, res) => {
    try {
        const { nombre, correo, password } = req.body;

        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        if (typeof nombre !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                mensaje: 'Los datos ingresados no son válidos.'
            });
        }

        const nombreLimpio = nombre.trim();
        const correoLimpio = correo.trim().toLowerCase();

        if (!nombreLimpio || nombreLimpio.length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre debe tener entre 1 y 100 caracteres.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio) ||
            correoLimpio.length > 150) {
            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 8 caracteres.'
            });
        }

        const [usuariosExistentes] = await pool.query(
            'SELECT id FROM usuarios WHERE correo = ?',
            [correoLimpio]
        );

        if (usuariosExistentes.length > 0) {
            return res.status(409).json({
                mensaje: 'El correo electrónico ya está registrado.'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [resultado] = await pool.query(
            `INSERT INTO usuarios
            (nombre, correo, password, rol)
            VALUES (?, ?, ?, 'SOLICITANTE')`,
            [nombreLimpio, correoLimpio, passwordHash]
        );

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente.',
            usuario: {
                id: resultado.insertId,
                nombre: nombreLimpio,
                correo: correoLimpio,
                rol: 'SOLICITANTE'
            }
        });

    } catch (error) {
        console.error('Error en registro:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al registrar el usuario.'
        });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (
            typeof correo !== 'string' ||
            typeof password !== 'string' ||
            !correo.trim() ||
            !password
        ) {
            return res.status(400).json({
                mensaje: 'Correo y contraseña son obligatorios.'
            });
        }

        const correoLimpio = correo.trim().toLowerCase();

        const [usuarios] = await pool.query(
            `SELECT id, nombre, correo, password, rol, estado
             FROM usuarios
             WHERE correo = ?`,
            [correoLimpio]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        const usuario = usuarios[0];

        if (usuario.estado !== 'ACTIVO') {
            return res.status(403).json({
                mensaje: 'Tu cuenta se encuentra inactiva.'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos.'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '8h'
            }
        );

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en login:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión.'
        });
    }
});


router.get('/perfil', verificarToken, async (req, res) => {
    try {
        const [usuarios] = await pool.query(
            `SELECT id, nombre, correo, rol, estado
             FROM usuarios
             WHERE id = ?`,
            [req.usuario.id]
        );

        if (usuarios.length === 0 ||
            usuarios[0].estado !== 'ACTIVO') {
            return res.status(401).json({
                mensaje: 'Usuario no válido o inactivo.'
            });
        }

        return res.status(200).json({
            mensaje: 'Perfil obtenido correctamente.',
            usuario: usuarios[0]
        });

    } catch (error) {
        console.error('Error al obtener perfil:', error.message);

        return res.status(500).json({
            mensaje: 'Error al obtener el perfil.'
        });
    }
});

module.exports = router;
