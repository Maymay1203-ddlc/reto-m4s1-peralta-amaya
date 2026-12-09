const express = require('express');
const path = require('path');

const app = express();
const PUERTO = process.env.PORT || 3000;
const NOMBRE_ALUMNO = process.env.NOMBRE_ALUMNO || 'Estudiante CECyTEH';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const mensajes = [];

function validar({ nombre, correo, telefono, asunto, mensaje }) {
  const errores = {};
  if (!nombre || nombre.trim().length < 3 || nombre.trim().split(/\s+/).length < 2) {
    errores.nombre = 'Escribe tu nombre completo (nombre y apellido).';
  }
  if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())) {
    errores.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.';
  }
  if (!telefono || !/^\d{10}$/.test(telefono.replace(/[\s-]/g, ''))) {
    errores.telefono = 'Escribe un teléfono de 10 dígitos.';
  }
  if (!asunto || asunto.trim().length < 3) {
    errores.asunto = 'Escribe un asunto de al menos 3 caracteres.';
  }
  if (!mensaje || mensaje.trim().length < 10 || mensaje.trim().length > 500) {
    errores.mensaje = 'El mensaje debe tener entre 10 y 500 caracteres.';
  }
  return errores;
}

app.get('/api/info', (req, res) => {
  res.json({ alumno: NOMBRE_ALUMNO });
});

app.post('/api/contacto', (req, res) => {
  const errores = validar(req.body || {});
  if (Object.keys(errores).length > 0) {
    return res.status(400).json({ ok: false, errores });
  }
  const { nombre, correo, telefono, asunto, mensaje } = req.body;
  mensajes.push({
    id: mensajes.length + 1,
    nombre: nombre.trim(),
    correo: correo.trim(),
    telefono: telefono.replace(/[\s-]/g, ''),
    asunto: asunto.trim(),
    mensaje: mensaje.trim(),
    fecha: new Date().toISOString()
  });
  console.log(`Mensaje nuevo (#${mensajes.length}) de ${nombre.trim()}`);
  res.status(201).json({ ok: true, mensaje: 'Mensaje recibido. ¡Gracias por escribirnos!' });
});

app.get('/api/mensajes', (req, res) => {
  if (!ADMIN_TOKEN || req.query.token !== ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: 'No autorizado.' });
  }
  res.json({ total: mensajes.length, mensajes });
});

app.get('/salud', (req, res) => {
  res.json({ estado: 'ok', mensaje: 'Servidor activo', puerto: PUERTO });
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en el puerto ${PUERTO}`);
});
