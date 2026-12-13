require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { probarConexion } = require('./config/database');

const pruebaRoutes = require('./routes/prueba.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const equiposRoutes = require('./routes/equipos.routes');
const solicitudesRoutes = require('./routes/solicitudes.routes');
const prestamosRoutes = require('./routes/prestamos.routes');

const app = express();

app.use(cors({
    origin: 'http://localhost:4200'
}));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.status(200).json({
        proyecto: 'LabBook IPVG',
        mensaje: 'Servidor funcionando correctamente'
    });
});

app.use('/api/prueba', pruebaRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/equipos', equiposRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/prestamos', prestamosRoutes);


app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Ruta no encontrada'
    });
});

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
        if (!process.env.JWT_SECRET) {
        console.error('Error: falta configurar JWT_SECRET en el archivo .env');
        process.exit(1);
    }
    try {
        await probarConexion();

        app.listen(PORT, () => {
            console.log(' LABBOOK IPVG - BACKEND');
            console.log(` Servidor: http://localhost:${PORT}`);
            console.log(` API: http://localhost:${PORT}/api/prueba`);
        });

    } catch (error) {
        console.error('No se pudo iniciar el servidor');
        process.exit(1);
    }
};

iniciarServidor();
