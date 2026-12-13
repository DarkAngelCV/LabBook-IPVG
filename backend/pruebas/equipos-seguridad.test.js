const API = 'http://localhost:3000/api';

async function probarSeguridad() {
    try {
        const login = await fetch(`${API}/usuarios/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                correo: 'estudiante@labbook.cl',
                password: 'LabBook123'
            })
        });

        const datos = await login.json();

        if (!login.ok) {
            throw new Error(datos.mensaje);
        }

        const intento = await fetch(`${API}/equipos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${datos.token}`
            },
            body: JSON.stringify({
                nombre: 'Tablet de prueba',
                categoria: 'Informática',
                codigo_inventario: 'LAB-TAB-001'
            })
        });

        console.log('INTENTO DE SOLICITANTE:', intento.status);
        console.log(await intento.json());

    } catch (error) {
        console.error('ERROR:', error.message);
    }
}

probarSeguridad();
