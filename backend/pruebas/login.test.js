const API = 'http://localhost:3000/api/usuarios';

async function probarLogin() {
    try {
        const respuesta = await fetch(`${API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                correo: 'estudiante@labbook.cl',
                password: 'LabBook123'
            })
        });

        const datos = await respuesta.json();

        console.log('ESTADO:', respuesta.status);
        console.log('RESPUESTA:', datos);

        if (respuesta.ok) {
            console.log('\nTOKEN JWT:');
            console.log(datos.token);
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

probarLogin();
