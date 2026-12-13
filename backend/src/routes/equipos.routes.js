const express = require('express');
const { pool } = require('../config/database');

const {
    verificarToken,
    verificarRol
} = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(verificarToken);

router.get('/', async (req, res) => {
    try {
        const [equipos] = await pool.query(
            `SELECT
                e.id,
                e.nombre,
                e.descripcion,
                e.categoria,
                e.codigo_inventario,
                e.estado,
                e.fecha_registro,
                e.encargado_id,
                u.nombre AS encargado
             FROM equipos e
             INNER JOIN usuarios u ON e.encargado_id = u.id
             WHERE e.estado != 'INACTIVO'
             ORDER BY e.fecha_registro DESC`
        );

        res.status(200).json({
            total: equipos.length,
            equipos
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            mensaje: 'Error al obtener los equipos.'
        });
    }
});


router.get(
    '/mis-equipos',
    verificarRol('ENCARGADO', 'ADMINISTRADOR'),
    async (req, res) => {
        try {
            const [equipos] = await pool.query(
                `SELECT * FROM equipos
                 WHERE encargado_id = ?
                 ORDER BY fecha_registro DESC`,
                [req.usuario.id]
            );

            res.status(200).json({
                total: equipos.length,
                equipos
            });

        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                mensaje: 'Error al obtener tus equipos.'
            });
        }
    }
);


router.get('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'Identificador de equipo inválido.'
            });
        }

        const [equipos] = await pool.query(
            `SELECT e.*, u.nombre AS encargado
             FROM equipos e
             INNER JOIN usuarios u ON e.encargado_id = u.id
             WHERE e.id = ?`,
            [id]
        );

        if (equipos.length === 0) {
            return res.status(404).json({
                mensaje: 'Equipo no encontrado.'
            });
        }

        res.status(200).json({
            equipo: equipos[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            mensaje: 'Error al consultar el equipo.'
        });
    }
});


router.post(
    '/',
    verificarRol('ENCARGADO', 'ADMINISTRADOR'),
    async (req, res) => {
        try {
            const {
                nombre,
                descripcion,
                categoria,
                codigo_inventario
            } = req.body;

            if (
                typeof nombre !== 'string' ||
                typeof categoria !== 'string' ||
                typeof codigo_inventario !== 'string' ||
                !nombre.trim() ||
                !categoria.trim() ||
                !codigo_inventario.trim()
            ) {
                return res.status(400).json({
                    mensaje: 'Nombre, categoría y código de inventario son obligatorios.'
                });
            }

            if (
                nombre.trim().length > 120 ||
                categoria.trim().length > 100 ||
                codigo_inventario.trim().length > 50 ||
                (descripcion !== undefined &&
                 descripcion !== null &&
                 typeof descripcion !== 'string')
            ) {
                return res.status(400).json({
                    mensaje: 'Uno o más campos tienen un formato inválido.'
                });
            }

            const [encargados] = await pool.query(
                `SELECT id FROM usuarios
                 WHERE id = ? AND estado = 'ACTIVO'`,
                [req.usuario.id]
            );

            if (encargados.length === 0) {
                return res.status(403).json({
                    mensaje: 'El usuario encargado no está activo.'
                });
            }

            const [resultado] = await pool.query(
                `INSERT INTO equipos
                (nombre, descripcion, categoria, codigo_inventario, encargado_id)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    nombre.trim(),
                    descripcion || null,
                    categoria.trim(),
                    codigo_inventario.trim(),
                    req.usuario.id
                ]
            );

            res.status(201).json({
                mensaje: 'Equipo registrado correctamente.',
                equipo: {
                    id: resultado.insertId,
                    nombre: nombre.trim(),
                    categoria: categoria.trim(),
                    codigo_inventario: codigo_inventario.trim(),
                    estado: 'DISPONIBLE',
                    encargado_id: req.usuario.id
                }
            });

        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    mensaje: 'El código de inventario ya está registrado.'
                });
            }

            console.error(error.message);
            res.status(500).json({
                mensaje: 'Error al registrar el equipo.'
            });
        }
    }
);


router.put(
    '/:id',
    verificarRol('ENCARGADO', 'ADMINISTRADOR'),
    async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    mensaje: 'Identificador inválido.'
                });
            }

            const {
                nombre,
                descripcion,
                categoria,
                codigo_inventario
            } = req.body;

            if (
                typeof nombre !== 'string' ||
                typeof categoria !== 'string' ||
                typeof codigo_inventario !== 'string' ||
                !nombre.trim() ||
                !categoria.trim() ||
                !codigo_inventario.trim()
            ) {
                return res.status(400).json({
                    mensaje: 'Completa los campos obligatorios.'
                });
            }

            if (
                nombre.trim().length > 120 ||
                categoria.trim().length > 100 ||
                codigo_inventario.trim().length > 50 ||
                (descripcion !== undefined &&
                 descripcion !== null &&
                 typeof descripcion !== 'string')
            ) {
                return res.status(400).json({
                    mensaje: 'Los datos del equipo no son válidos.'
                });
            }

            const [equipos] = await pool.query(
                'SELECT * FROM equipos WHERE id = ?',
                [id]
            );

            if (equipos.length === 0) {
                return res.status(404).json({
                    mensaje: 'Equipo no encontrado.'
                });
            }

            const equipo = equipos[0];

            if (
                equipo.encargado_id !== req.usuario.id &&
                req.usuario.rol !== 'ADMINISTRADOR'
            ) {
                return res.status(403).json({
                    mensaje: 'No eres el propietario de este equipo.'
                });
            }

            if (equipo.estado === 'INACTIVO') {
                return res.status(409).json({
                    mensaje: 'No se puede editar un equipo inactivo.'
                });
            }

            await pool.query(
                `UPDATE equipos
                 SET nombre = ?,
                     descripcion = ?,
                     categoria = ?,
                     codigo_inventario = ?
                 WHERE id = ?`,
                [
                    nombre.trim(),
                    descripcion || null,
                    categoria.trim(),
                    codigo_inventario.trim(),
                    id
                ]
            );

            res.status(200).json({
                mensaje: 'Equipo actualizado correctamente.'
            });

        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({
                    mensaje: 'El código de inventario ya está registrado.'
                });
            }

            console.error(error.message);
            res.status(500).json({
                mensaje: 'Error al actualizar el equipo.'
            });
        }
    }
);


router.patch(
    '/:id/inactivar',
    verificarRol('ENCARGADO', 'ADMINISTRADOR'),
    async (req, res) => {
        try {
            const id = Number(req.params.id);

            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    mensaje: 'Identificador inválido.'
                });
            }

            const [equipos] = await pool.query(
                'SELECT * FROM equipos WHERE id = ?',
                [id]
            );

            if (equipos.length === 0) {
                return res.status(404).json({
                    mensaje: 'Equipo no encontrado.'
                });
            }

            const equipo = equipos[0];

            if (
                equipo.encargado_id !== req.usuario.id &&
                req.usuario.rol !== 'ADMINISTRADOR'
            ) {
                return res.status(403).json({
                    mensaje: 'No eres el propietario de este equipo.'
                });
            }

            if (equipo.estado === 'INACTIVO') {
                return res.status(409).json({
                    mensaje: 'El equipo ya está inactivo.'
                });
            }

            if (
                equipo.estado === 'RESERVADO' ||
                equipo.estado === 'PRESTADO'
            ) {
                return res.status(409).json({
                    mensaje: 'No puedes inactivar un equipo reservado o prestado.'
                });
            }

            await pool.query(
                `UPDATE equipos
                 SET estado = 'INACTIVO'
                 WHERE id = ?`,
                [id]
            );

            res.status(200).json({
                mensaje: 'Equipo inactivado correctamente.'
            });

        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                mensaje: 'Error al inactivar el equipo.'
            });
        }
    }
);

module.exports = router;
