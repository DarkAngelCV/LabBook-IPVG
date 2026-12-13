const BASE_URL = 'http://localhost:3000/api';

async function request(ruta, metodo = 'GET', datos = null, token = null) {
  const opciones = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' }
  };

  if (token) {
    opciones.headers.Authorization = `Bearer ${token}`;
  }

  if (datos) {
    opciones.body = JSON.stringify(datos);
  }

  const respuesta = await fetch(`${BASE_URL}${ruta}`, opciones);
  const resultado = await respuesta.json();

  console.log(`${metodo} ${ruta} -> ${respuesta.status}`, resultado);
  return { status: respuesta.status, data: resultado };
}

async function ejecutar() {
  console.log('\n--- PRUEBA DE PRÉSTAMOS LABBOOK ---\n');

  const login = await request('/usuarios/login', 'POST', {
    correo: 'encargado@labbook.cl',
    password: 'Encargado123'
  });

  if (login.status !== 200) {
    throw new Error('No se pudo iniciar sesión como encargado.');
  }

  const token = login.data.token;

  const listado = await request('/prestamos/gestion', 'GET', null, token);

  if (listado.status !== 200) {
    throw new Error('No se pudieron consultar los préstamos.');
  }

  const prestamo = listado.data.prestamos.find(
    item => item.estado === 'PENDIENTE_RETIRO'
  );

  if (!prestamo) {
    throw new Error(
      'No hay préstamos pendientes de retiro. Primero ejecuta la prueba de solicitudes y aprueba una.'
    );
  }

  const retiro = await request(
    `/prestamos/${prestamo.id}/retirar`,
    'PATCH',
    {},
    token
  );

  if (retiro.status !== 200) {
    throw new Error('No se pudo confirmar el retiro.');
  }

  const retiroDuplicado = await request(
    `/prestamos/${prestamo.id}/retirar`,
    'PATCH',
    {},
    token
  );

  if (retiroDuplicado.status !== 409) {
    throw new Error('No se bloqueó el segundo retiro.');
  }

  const devolucion = await request(
    `/prestamos/${prestamo.id}/devolver`,
    'PATCH',
    {},
    token
  );

  if (devolucion.status !== 200) {
    throw new Error('No se pudo registrar la devolución.');
  }

  const devolucionDuplicada = await request(
    `/prestamos/${prestamo.id}/devolver`,
    'PATCH',
    {},
    token
  );

  if (devolucionDuplicada.status !== 409) {
    throw new Error('No se bloqueó la segunda devolución.');
  }

  const prestamosFinales = await request(
    '/prestamos/gestion',
    'GET',
    null,
    token
  );

  const prestamoFinal = prestamosFinales.data.prestamos.find(
    item => item.id === prestamo.id
  );

  const equipos = await request('/equipos', 'GET', null, token);

  const equipoFinal = equipos.data.equipos.find(
    item => item.id === prestamo.equipo_id
  );

  console.log('\n--- RESULTADO FINAL ---');
  console.log('Estado del préstamo:', prestamoFinal?.estado);
  console.log('Estado del equipo:', equipoFinal?.estado);
  console.log('Fecha de retiro:', prestamoFinal?.fecha_retiro);
  console.log('Fecha de devolución:', prestamoFinal?.fecha_devolucion_real);

  if (
    prestamoFinal?.estado !== 'DEVUELTO' ||
    equipoFinal?.estado !== 'DISPONIBLE'
  ) {
    throw new Error('Los estados finales no son los esperados.');
  }

  console.log('\nPRUEBA DE PRÉSTAMOS COMPLETADA CORRECTAMENTE.');
}

ejecutar().catch(error => {
  console.error('\nERROR EN LA PRUEBA:', error.message);
  process.exitCode = 1;
});
