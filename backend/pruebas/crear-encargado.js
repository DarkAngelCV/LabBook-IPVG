require('dotenv').config();

const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/database');

async function crearEncargado() {
    try {
        const nombre = 'Encargado LabBook';
        const correo = 'encargado@labbook.cl';
        const password = 'Encargado123';

        const [existentes] = await pool.query(
            'SELECT id FROM usuarios WHERE correo = ?',
            [correo]
        );

        if (existentes.length > 0) {
            console.log('El encargado ya existe.');
            return;
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [resultado] = await pool.query(
            `INSERT INTO usuarios
            (nombre, correo, password, rol)
            VALUES (?, ?, ?, 'ENCARGADO')`,
            [nombre, correo, passwordHash]
        );

        console.log('ENCARGADO CREADO CORRECTAMENTE');
        console.log('ID:', resultado.insertId);
        console.log('Correo:', correo);
        console.log('Contraseña:', password);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

crearEncargado();
