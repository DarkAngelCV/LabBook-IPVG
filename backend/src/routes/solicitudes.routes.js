const express = require('express');
const router = express.Router();

const { pool } = require('../config/database');
const {
  verificarToken,
  verificarRol
} = require('../middlewares/auth.middleware');

router.use(verificarToken);

router.post('/', verificarRol('SOLICITANTE'), async (req, res) => {
  const { equipo_id, motivo, fecha_devolucion_estimada } = req.body;

  if (!equipo_id || !motivo || !fecha_devolucion_estimada) {
    return res.status(400).json({
      mensaje: 'Equipo, motivo y fecha estimada de devolución son obligatorios.'
    });
  }

  if (typeof motivo !== 'string' || motivo.trim().length < 5) {
    return res.status(400).json({
      mensaje: 'El motivo debe tener al menos 5 caracteres.'
    });
  }

  const fecha = new Date(`${fecha_devolucion_estimada}T00:00:00`);

  if (
    Number.isNaN(fecha.getTime()) ||
    fecha.toISOString().slice(0, 10) !== fecha_devolucion_estimada
  ) {
    return res.status(400).json({
      mensaje: 'La fecha estimada de devolución no es válida.'
    });
  }

    const hoy = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());

  if (fecha_devolucion_estimada < hoy) {
    return res.status(400).json({
      mensaje: 'La fecha estimada de devolución no puede ser anterior al día actual.'
    });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [equipos] = await connection.query(
      `SELECT id, estado, encargado_id
       FROM equipos
       WHERE id = ?
       FOR UPDATE`,
      [equipo_id]
    );

    if (equipos.length === 0) {
      await connection.rollback();
      return res.status(404).json({ mensaje: 'Equipo no encontrado.' });
    }

    const equipo = equipos[0];

    if (equipo.encargado_id === req.usuario.id) {
      await connection.rollback();
      return res.status(403).json({
        mensaje: 'No puedes solicitar un equipo que está a tu cargo.'
      });
    }

    if (equipo.estado !== 'DISPONIBLE') {
      await connection.rollback();
      return res.status(409).json({
        mensaje: 'El equipo no se encuentra disponible.'
      });
    }

    const [duplicadas] = await connection.query(
      `SELECT id
       FROM solicitudes_prestamo
       WHERE equipo_id = ?
         AND solicitante_id = ?
         AND estado = 'PENDIENTE'`,
      [equipo_id, req.usuario.id]
    );

    if (duplicadas.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        mensaje: 'Ya tienes una solicitud pendiente para este equipo.'
      });
    }

    const [resultado] = await connection.query(
      `INSERT INTO solicitudes_prestamo
       (equipo_id, solicitante_id, motivo, fecha_devolucion_estimada, estado)
       VALUES (?, ?, ?, ?, 'PENDIENTE')`,
      [
        equipo_id,
        req.usuario.id,
        motivo.trim(),
        fecha_devolucion_estimada
      ]
    );

    await connection.commit();

    return res.status(201).json({
      mensaje: 'Solicitud creada correctamente.',
      solicitud: {
        id: resultado.insertId,
        equipo_id: Number(equipo_id),
        estado: 'PENDIENTE'
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error al crear solicitud:', error);
    return res.status(500).json({
      mensaje: 'Error interno al crear la solicitud.'
    });
  } finally {
    connection.release();
  }
});

router.get('/mis-solicitudes', verificarRol('SOLICITANTE'), async (req, res) => {
  try {
    const [solicitudes] = await pool.query(
      `SELECT s.*, e.nombre AS equipo, e.codigo_inventario,
              u.nombre AS encargado
       FROM solicitudes_prestamo s
       INNER JOIN equipos e ON e.id = s.equipo_id
       INNER JOIN usuarios u ON u.id = e.encargado_id
       WHERE s.solicitante_id = ?
       ORDER BY s.fecha_solicitud DESC`,
      [req.usuario.id]
    );

    return res.json({ solicitudes });
  } catch (error) {
    console.error('Error al listar mis solicitudes:', error);
    return res.status(500).json({
      mensaje: 'Error al obtener tus solicitudes.'
    });
  }
});

router.get(
  '/recibidas',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    try {
      const [solicitudes] = await pool.query(
        `SELECT s.*, e.nombre AS equipo, e.codigo_inventario,
                u.nombre AS solicitante, u.correo AS correo_solicitante
         FROM solicitudes_prestamo s
         INNER JOIN equipos e ON e.id = s.equipo_id
         INNER JOIN usuarios u ON u.id = s.solicitante_id
         WHERE e.encargado_id = ?
         ORDER BY s.fecha_solicitud DESC`,
        [req.usuario.id]
      );

      return res.json({ solicitudes });
    } catch (error) {
      console.error('Error al listar solicitudes recibidas:', error);
      return res.status(500).json({
        mensaje: 'Error al obtener las solicitudes recibidas.'
      });
    }
  }
);

router.patch(
  '/:id/aprobar',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [referencias] = await connection.query(
        'SELECT equipo_id FROM solicitudes_prestamo WHERE id = ?',
        [req.params.id]
      );

      if (referencias.length === 0) {
        await connection.rollback();
        return res.status(404).json({ mensaje: 'Solicitud no encontrada.' });
      }

      const equipoId = referencias[0].equipo_id;

      const [equipos] = await connection.query(
        `SELECT id, estado, encargado_id
         FROM equipos
         WHERE id = ?
         FOR UPDATE`,
        [equipoId]
      );

      const [solicitudes] = await connection.query(
        `SELECT *
         FROM solicitudes_prestamo
         WHERE id = ?
         FOR UPDATE`,
        [req.params.id]
      );

      const solicitud = solicitudes[0];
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

      if (solicitud.estado !== 'PENDIENTE') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'La solicitud ya no está pendiente.'
        });
      }

      if (equipo.estado !== 'DISPONIBLE') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'El equipo ya no está disponible para préstamo.'
        });
      }

      await connection.query(
        `UPDATE solicitudes_prestamo
         SET estado = 'APROBADA'
         WHERE id = ?`,
        [req.params.id]
      );

      await connection.query(
        `UPDATE solicitudes_prestamo
         SET estado = 'RECHAZADA'
         WHERE equipo_id = ?
           AND id <> ?
           AND estado = 'PENDIENTE'`,
        [equipoId, req.params.id]
      );

      await connection.query(
        `UPDATE equipos
         SET estado = 'RESERVADO'
         WHERE id = ?`,
        [equipoId]
      );

      const [prestamo] = await connection.query(
        `INSERT INTO prestamos
         (equipo_id, solicitud_id, encargado_id, solicitante_id, estado)
         VALUES (?, ?, ?, ?, 'PENDIENTE_RETIRO')`,
        [
          equipoId,
          req.params.id,
          equipo.encargado_id,
          solicitud.solicitante_id
        ]
      );

      await connection.commit();

      return res.json({
        mensaje: 'Solicitud aprobada y préstamo creado correctamente.',
        prestamo: {
          id: prestamo.insertId,
          equipo_id: equipoId,
          solicitud_id: Number(req.params.id),
          estado: 'PENDIENTE_RETIRO'
        }
      });
    } catch (error) {
      await connection.rollback();
      console.error('Error al aprobar solicitud:', error);
      return res.status(500).json({
        mensaje: 'Error interno al aprobar la solicitud.'
      });
    } finally {
      connection.release();
    }
  }
);

router.patch(
  '/:id/rechazar',
  verificarRol('ENCARGADO', 'ADMINISTRADOR'),
  async (req, res) => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [referencias] = await connection.query(
        'SELECT equipo_id FROM solicitudes_prestamo WHERE id = ?',
        [req.params.id]
      );

      if (referencias.length === 0) {
        await connection.rollback();
        return res.status(404).json({ mensaje: 'Solicitud no encontrada.' });
      }

      const [equipos] = await connection.query(
        `SELECT id, encargado_id
         FROM equipos
         WHERE id = ?
         FOR UPDATE`,
        [referencias[0].equipo_id]
      );

      const [solicitudes] = await connection.query(
        `SELECT * FROM solicitudes_prestamo
         WHERE id = ? FOR UPDATE`,
        [req.params.id]
      );

      const equipo = equipos[0];
      const solicitud = solicitudes[0];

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

      if (solicitud.estado !== 'PENDIENTE') {
        await connection.rollback();
        return res.status(409).json({
          mensaje: 'Solo se pueden rechazar solicitudes pendientes.'
        });
      }

      await connection.query(
        `UPDATE solicitudes_prestamo
         SET estado = 'RECHAZADA'
         WHERE id = ?`,
        [req.params.id]
      );

      await connection.commit();

      return res.json({ mensaje: 'Solicitud rechazada correctamente.' });
    } catch (error) {
      await connection.rollback();
      console.error('Error al rechazar solicitud:', error);
      return res.status(500).json({
        mensaje: 'Error interno al rechazar la solicitud.'
      });
    } finally {
      connection.release();
    }
  }
);

router.patch(
  '/:id/cancelar',
  verificarRol('SOLICITANTE'),
  async (req, res) => {
    try {
      const [resultado] = await pool.query(
        `UPDATE solicitudes_prestamo
         SET estado = 'CANCELADA'
         WHERE id = ?
           AND solicitante_id = ?
           AND estado = 'PENDIENTE'`,
        [req.params.id, req.usuario.id]
      );

      if (resultado.affectedRows === 0) {
        return res.status(409).json({
          mensaje: 'No puedes cancelar esta solicitud: no existe, no te pertenece o ya no está pendiente.'
        });
      }

      return res.json({ mensaje: 'Solicitud cancelada correctamente.' });
    } catch (error) {
      console.error('Error al cancelar solicitud:', error);
      return res.status(500).json({
        mensaje: 'Error interno al cancelar la solicitud.'
      });
    }
  }
);

module.exports = router;
