const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');

router.get('/', async (req, res) => {
    try {
        const [resultado] = await pool.query(
            'SELECT DATABASE() AS baseDatos, NOW() AS fechaServidor'
        );

        res.status(200).json({
            mensaje: 'API LabBook IPVG funcionando correctamente',
            baseDatos: resultado[0].baseDatos,
            fechaServidor: resultado[0].fechaServidor
        });

    } catch (error) {
        console.error('Error en la prueba:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar la base de datos'
        });
    }
});

module.exports = router;
