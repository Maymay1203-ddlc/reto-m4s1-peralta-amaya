const form = document.getElementById('formulario');
const estado = document.getElementById('estado');
const boton = document.getElementById('enviar');
const mensaje = document.getElementById('mensaje');
const contador = document.getElementById('contador');
const campos = ['nombre', 'correo', 'telefono', 'asunto', 'mensaje'];

// Nombre del alumno (viene de la variable de entorno del servidor)
fetch('/api/info')
  .then((r) => r.json())
  .then((d) => { document.getElementById('alumno').textContent = d.alumno; })
  .catch(() => { document.getElementById('alumno').textContent = 'Estudiante CECyTEH'; });

mensaje.addEventListener('input', () => { contador.textContent = mensaje.value.length; });

function limpiarErrores() {
  campos.forEach((c) => {
    document.getElementById('error-' + c).textContent = '';
    document.getElementById(c).classList.remove('invalido');
  });
}

function mostrarErrores(errores) {
  Object.entries(errores).forEach(([campo, texto]) => {
    document.getElementById('error-' + campo).textContent = texto;
    document.getElementById(campo).classList.add('invalido');
  });
  const primero = campos.find((c) => errores[c]);
  if (primero) document.getElementById(primero).focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  limpiarErrores();
  estado.textContent = '';
  estado.className = 'estado';

  const datos = Object.fromEntries(campos.map((c) => [c, document.getElementById(c).value]));

  boton.disabled = true;
  boton.textContent = 'Enviando...';
  try {
    const resp = await fetch('/api/contacto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const resultado = await resp.json();
    if (resp.ok) {
      estado.textContent = resultado.mensaje;
      estado.classList.add('ok');
      form.reset();
      contador.textContent = '0';
    } else if (resultado.errores) {
      mostrarErrores(resultado.errores);
      estado.textContent = 'Revisa los campos marcados.';
      estado.classList.add('fallo');
    } else {
      throw new Error('Respuesta inesperada');
    }
  } catch (err) {
    estado.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.';
    estado.classList.add('fallo');
  } finally {
    boton.disabled = false;
    boton.textContent = 'Enviar mensaje';
  }
});
