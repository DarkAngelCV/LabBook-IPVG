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
  console.log('\n--- PRUEBA DE SOLICITUDES LABBOOK ---\n');

  const loginEncargado = await request('/usuarios/login', 'POST', {
    correo: 'encargado@labbook.cl',
    password: 'Encargado123'
  });

  if (loginEncargado.status !== 200) {
    throw new Error('No se pudo iniciar sesión como encargado.');
  }

  const tokenEncargado = loginEncargado.data.token;

  const listado = await request('/equipos', 'GET', null, tokenEncargado);

  const equipo = listado.data.equipos.find(
    item => item.codigo_inventario === 'LAB-OSC-001'
  );

  if (!equipo) {
    throw new Error('No se encontró el equipo LAB-OSC-001.');
  }

  await request('/usuarios/registro', 'POST', {
    nombre: 'Estudiante Dos',
    correo: 'estudiante2@labbook.cl',
    password: 'LabBook123'
  });

  const loginUno = await request('/usuarios/login', 'POST', {
    correo: 'estudiante@labbook.cl',
    password: 'LabBook123'
  });

  const loginDos = await request('/usuarios/login', 'POST', {
    correo: 'estudiante2@labbook.cl',
    password: 'LabBook123'
  });

  if (loginUno.status !== 200 || loginDos.status !== 200) {
    throw new Error('No se pudo iniciar sesión con los solicitantes.');
  }

  const tokenUno = loginUno.data.token;
  const tokenDos = loginDos.data.token;

    console.log('\n--- PRUEBA DE FECHA PASADA ---');

  const fechaPasada = await request(
    '/solicitudes',
    'POST',
    {
      equipo_id: equipo.id,
      motivo: 'Prueba de fecha anterior.',
      fecha_devolucion_estimada: '2020-01-01'
    },
    tokenUno
  );

  if (fechaPasada.status !== 400) {
    throw new Error('La validación de fecha pasada falló.');
  }

  console.log('VALIDACIÓN DE FECHA PASADA CORRECTA.');

  const datosSolicitud = {
    equipo_id: equipo.id,
    motivo: 'Necesito utilizar el equipo para una práctica de laboratorio.',
    fecha_devolucion_estimada: '2027-01-15'
  };

  const solicitudUno = await request(
    '/solicitudes',
    'POST',
    datosSolicitud,
    tokenUno
  );

  const solicitudDos = await request(
    '/solicitudes',
    'POST',
    datosSolicitud,
    tokenDos
  );

  if (solicitudUno.status !== 201 || solicitudDos.status !== 201) {
    throw new Error('No se pudieron crear las dos solicitudes.');
  }

  const duplicada = await request(
    '/solicitudes',
    'POST',
    datosSolicitud,
    tokenUno
  );

  if (duplicada.status !== 409) {
    throw new Error('La validación de solicitud duplicada falló.');
  }

  await request('/solicitudes/recibidas', 'GET', null, tokenEncargado);

  const aprobacion = await request(
    `/solicitudes/${solicitudUno.data.solicitud.id}/aprobar`,
    'PATCH',
    {},
    tokenEncargado
  );

  if (aprobacion.status !== 200) {
    throw new Error('No se pudo aprobar la solicitud.');
  }

  const misSolicitudesUno = await request(
    '/solicitudes/mis-solicitudes',
    'GET',
    null,
    tokenUno
  );

  const misSolicitudesDos = await request(
    '/solicitudes/mis-solicitudes',
    'GET',
    null,
    tokenDos
  );

  const equiposFinales = await request(
    '/equipos',
    'GET',
    null,
    tokenEncargado
  );

  const equipoFinal = equiposFinales.data.equipos.find(
    item => item.id === equipo.id
  );

  console.log('\n--- RESULTADO FINAL ---');
  console.log('Primera solicitud:', misSolicitudesUno.data.solicitudes[0]?.estado);
  console.log('Segunda solicitud:', misSolicitudesDos.data.solicitudes[0]?.estado);
  console.log('Estado del equipo:', equipoFinal?.estado);
  console.log('Préstamo creado:', aprobacion.data.prestamo);

  if (
    misSolicitudesUno.data.solicitudes[0]?.estado !== 'APROBADA' ||
    misSolicitudesDos.data.solicitudes[0]?.estado !== 'RECHAZADA' ||
    equipoFinal?.estado !== 'RESERVADO' ||
    aprobacion.data.prestamo?.estado !== 'PENDIENTE_RETIRO'
  ) {
    throw new Error('El flujo de aprobación no terminó con los estados esperados.');
  }

  console.log('\nPRUEBA COMPLETADA CORRECTAMENTE.');
}

ejecutar().catch(error => {
  console.error('\nERROR EN LA PRUEBA:', error.message);
  process.exitCode = 1;
});
