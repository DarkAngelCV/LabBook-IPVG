const API = 'http://localhost:3000/api';

async function probar() {
  const login = await fetch(`${API}/usuarios/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      correo: 'encargado@labbook.cl',
      password: 'Encargado123'
    })
  });

  const datosLogin = await login.json();

  if (!login.ok) {
    console.log('Error al iniciar sesión:', datosLogin);
    return;
  }

  const token = datosLogin.token;

  const respuesta = await fetch(`${API}/prestamos/2/retirar`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({})
  });

  const resultado = await respuesta.json();

  console.log('Código HTTP:', respuesta.status);
  console.log('Respuesta:', resultado);
}

probar();
