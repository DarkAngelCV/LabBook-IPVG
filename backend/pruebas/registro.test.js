const API = 'http://localhost:3000/api/usuarios';

async function probarRegistro() {
    try {
        const respuesta = await fetch(`${API}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre: 'Estudiante LabBook',
                correo: 'estudiante@labbook.cl',
                password: 'LabBook123'
            })
        });

        const datos = await respuesta.json();

        console.log('ESTADO:', respuesta.status);
        console.log('RESPUESTA:', datos);

    } catch (error) {
        console.error('Error:', error.message);
    }
}

probarRegistro();
