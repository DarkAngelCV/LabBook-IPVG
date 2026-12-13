const API = 'http://localhost:3000/api/usuarios';

async function probarPerfil() {
    try {
        const login = await fetch(`${API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                correo: 'estudiante@labbook.cl',
                password: 'LabBook123'
            })
        });

        const datosLogin = await login.json();

        if (!login.ok) {
            throw new Error(datosLogin.mensaje);
        }

        const token = datosLogin.token;

        const perfil = await fetch(`${API}/perfil`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log('PERFIL CON TOKEN:', perfil.status);
        console.log(await perfil.json());

        const perfilSinToken = await fetch(`${API}/perfil`);

        console.log('\nPERFIL SIN TOKEN:', perfilSinToken.status);
        console.log(await perfilSinToken.json());

    } catch (error) {
        console.error('Error:', error.message);
    }
}

probarPerfil();
