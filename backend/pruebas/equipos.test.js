const API = 'http://localhost:3000/api';

async function probarEquipos() {
    try {
        const login = await fetch(`${API}/usuarios/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                correo: 'encargado@labbook.cl',
                password: 'Encargado123'
            })
        });

        const datosLogin = await login.json();

        if (!login.ok) {
            throw new Error(datosLogin.mensaje);
        }

        const token = datosLogin.token;

        console.log('LOGIN:', login.status);

        const registro = await fetch(`${API}/equipos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                nombre: 'Osciloscopio digital',
                descripcion: 'Equipo de medición para laboratorio electrónico.',
                categoria: 'Electrónica',
                codigo_inventario: 'LAB-OSC-001'
            })
        });

        const datosEquipo = await registro.json();

        console.log('\nREGISTRO EQUIPO:', registro.status);
        console.log(datosEquipo);

        const listado = await fetch(`${API}/equipos`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log('\nLISTADO:', listado.status);
        console.log(await listado.json());

        const misEquipos = await fetch(
            `${API}/equipos/mis-equipos`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        console.log('\nMIS EQUIPOS:', misEquipos.status);
        console.log(await misEquipos.json());

    } catch (error) {
        console.error('ERROR:', error.message);
    }
}

probarEquipos();
