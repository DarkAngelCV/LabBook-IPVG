const express = require('express');
const router = express.Router();

const { pool } = require('../config/database');
const {
  verificarToken,
  verificarRol
} = require('../middlewares/auth.middleware');

router.use(verificarToken);

router.get(
  '/mis-prestamos',
  verificarRol('SOLICITANTE'),
  async (req, res) => {
    try {
      const [prestamos] = await pool.query(
        `SELECT p.*, e.nombre AS equipo, e.codigo_inventario,
                u.nombre AS encargado
         FROM prestamos p
         INNER JOIN equipos e ON e.id = p.equipo_id
         INNER JOIN usuarios u ON u.id = p.encargado_id
         WHERE p.solicitante_id = ?
         ORDER BY p.id DESC`,
        [req.usuario.id]
      );

      return res.json({ prestamos });
    } catch (error) {
      console.error('Error al consultar mis préstamos:', error);
      return res.status(500).json({
        mensaje: 'Error al obtener tus préstamos.'
      });
    }
  }
);

router.get(
  '/gestion',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    try {
      const [prestamos] = await pool.query(
        `SELECT p.*, e.nombre AS equipo, e.codigo_inventario,
                u.nombre AS solicitante
         FROM prestamos p
         INNER JOIN equipos e ON e.id = p.equipo_id
         INNER JOIN usuarios u ON u.id = p.solicitante_id
         WHERE e.encargado_id = ?
         ORDER BY p.id DESC`,
        [req.usuario.id]
      );

      return res.json({ prestamos });
    } catch (error) {
      console.error('Error al consultar préstamos:', error);
      return res.status(500).json({
        mensaje: 'Error al obtener los préstamos.'
      });
    }
  }
);

router.patch(
  '/:id/retirar',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [prestamos] = await connection.query(
        `SELECT *
         FROM prestamos
         WHERE id = ?
         FOR UPDATE`,
        [req.params.id]
      );

      if (prestamos.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          mensaje: 'Préstamo no encontrado.'
        });
      }

      const prestamo = prestamos[0];

      const [equipos] = await connection.query(
        `SELECT id, estado, encargado_id
         FROM equipos
         WHERE id = ?
         FOR UPDATE`,
        [prestamo.equipo_id]
      );

      const equipo = equipos[0];

      if (
        !equipo ||
        (equipo.encargado_id !== req.usuario.id &&
         req.usuario.rol !== 'ADMINISTRADOR')
      ) {
        await connection.rollback();
        return res.status(403).json({
          mensaje: 'No tienes permiso para gestionar este equipo.'
        });
      }

      if (prestamo.estado !== 'PENDIENTE_RETIRO') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'El préstamo no está pendiente de retiro.'
        });
      }

      if (equipo.estado !== 'RESERVADO') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'El equipo no se encuentra reservado.'
        });
      }

      await connection.query(
        `UPDATE prestamos
         SET estado = 'EN_CURSO',
             fecha_retiro = NOW()
         WHERE id = ?`,
        [prestamo.id]
      );

      await connection.query(
        `UPDATE equipos
         SET estado = 'PRESTADO'
         WHERE id = ?`,
        [equipo.id]
      );

      await connection.commit();

      return res.json({
        mensaje: 'Retiro confirmado correctamente.',
        prestamo: {
          id: prestamo.id,
          estado: 'EN_CURSO'
        },
        equipo: {
          id: equipo.id,
          estado: 'PRESTADO'
        }
      });
    } catch (error) {
      await connection.rollback();
      console.error('Error al confirmar retiro:', error);
      return res.status(500).json({
        mensaje: 'Error interno al confirmar el retiro.'
      });
    } finally {
      connection.release();
    }
  }
);

router.patch(
  '/:id/devolver',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [prestamos] = await connection.query(
        `SELECT *
         FROM prestamos
         WHERE id = ?
         FOR UPDATE`,
        [req.params.id]
      );

      if (prestamos.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          mensaje: 'Préstamo no encontrado.'
        });
      }

      const prestamo = prestamos[0];

      const [equipos] = await connection.query(
        `SELECT id, estado, encargado_id
         FROM equipos
         WHERE id = ?
         FOR UPDATE`,
        [prestamo.equipo_id]
      );

      const equipo = equipos[0];

      if (
        !equipo ||
        (equipo.encargado_id !== req.usuario.id &&
         req.usuario.rol !== 'ADMINISTRADOR')
      ) {
        await connection.rollback();
        return res.status(403).json({
          mensaje: 'No tienes permiso para gestionar este equipo.'
        });
      }

      if (prestamo.estado !== 'EN_CURSO') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'Solo se pueden devolver préstamos que estén en curso.'
        });
      }

      if (equipo.estado !== 'PRESTADO') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'El equipo no figura como prestado.'
        });
      }

      await connection.query(
        `UPDATE prestamos
         SET estado = 'DEVUELTO',
             fecha_devolucion_real = NOW()
         WHERE id = ?`,
        [prestamo.id]
      );

      await connection.query(
        `UPDATE equipos
         SET estado = 'DISPONIBLE'
         WHERE id = ?`,
        [equipo.id]
      );

      await connection.commit();

      return res.json({
        mensaje: 'Devolución registrada correctamente.',
        prestamo: {
          id: prestamo.id,
          estado: 'DEVUELTO'
        },
        equipo: {
          id: equipo.id,
          estado: 'DISPONIBLE'
        }
      });
    } catch (error) {
      await connection.rollback();
      console.error('Error al registrar devolución:', error);
      return res.status(500).json({
        mensaje: 'Error interno al registrar la devolución.'
      });
    } finally {
      connection.release();
    }
  }
);

module.exports = router;
