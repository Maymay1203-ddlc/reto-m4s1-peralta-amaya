const express = require('express');
const app = express();

app.use(express.urlencoded({ extended: false }));

const PUERTO = process.env.PORT || 3000;
const ALUMNO = process.env.NOMBRE_ALUMNO || 'Estudiante CECyTEH';
const TIENDA = process.env.NOMBRE_TIENDA || 'Cómics Hidalgo';
const CLAVE_ADMIN = process.env.CLAVE_ADMIN || '';

const MAX_COMICS = 200;

const comics = [
  { id: 1, titulo: 'Watchmen', autor: 'Alan Moore', editorial: 'DC', precio: 420, stock: 5 },
  { id: 2, titulo: 'Maus', autor: 'Art Spiegelman', editorial: 'Pantheon', precio: 380, stock: 3 },
  { id: 3, titulo: 'Saga Vol. 1', autor: 'Brian K. Vaughan', editorial: 'Image', precio: 350, stock: 8 },
  { id: 4, titulo: 'The Sandman: Preludios', autor: 'Neil Gaiman', editorial: 'Vertigo', precio: 400, stock: 4 },
  { id: 5, titulo: 'Batman: Year One', autor: 'Frank Miller', editorial: 'DC', precio: 330, stock: 6 },
  { id: 6, titulo: 'Spider-Man: Blue', autor: 'Jeph Loeb', editorial: 'Marvel', precio: 310, stock: 7 },
  { id: 7, titulo: 'Akira Vol. 1', autor: 'Katsuhiro Otomo', editorial: 'Kodansha', precio: 450, stock: 2 },
  { id: 8, titulo: 'One Piece Vol. 1', autor: 'Eiichiro Oda', editorial: 'Shueisha', precio: 190, stock: 12 }
];

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Plantilla comun de pagina
function pagina(contenido) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(TIENDA)}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #fff8e1; color: #222; }
    header { background: #b71c1c; color: #fff; padding: 24px; text-align: center; }
    header a { color: #fff; text-decoration: none; }
    main { max-width: 900px; margin: 20px auto; padding: 0 16px; }
    .barra { text-align: center; margin-bottom: 20px; }
    input { padding: 10px; width: 60%; max-width: 320px; }
    button, .boton { padding: 10px 16px; background: #b71c1c; color: #fff; border: 0; cursor: pointer; text-decoration: none; display: inline-block; font-size: 1em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
    .card { background: #fff; border: 3px solid #222; border-radius: 6px; padding: 12px; box-shadow: 4px 4px 0 #222; }
    .precio { font-weight: bold; color: #b71c1c; }
    .stock { font-size: 0.9em; color: #555; }
    .ok { background: #e8f5e9; border: 2px solid #2e7d32; padding: 10px; margin-bottom: 16px; text-align: center; }
    .error { background: #ffebee; border: 2px solid #b71c1c; padding: 10px; margin-bottom: 16px; }
    .formulario { background: #fff; border: 3px solid #222; box-shadow: 4px 4px 0 #222; padding: 20px; max-width: 480px; margin: 0 auto; }
    .formulario label { display: block; margin-top: 12px; font-weight: bold; }
    .formulario input { width: 100%; max-width: none; box-sizing: border-box; }
    footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
  </style>
</head>
<body>
  <header>
    <h1><a href="/">${esc(TIENDA)}</a></h1>
    <p>Tu librería de cómics y manga</p>
  </header>
  <main>${contenido}</main>
  <footer>Proyecto M4S1 CECyTEH · Alumno: ${esc(ALUMNO)}</footer>
</body>
</html>`;
}

function formulario(errores = [], v = {}) {
  const avisoErrores = errores.length
    ? `<div class="error"><strong>Revisa esto:</strong><ul>${errores.map(e => `<li>${esc(e)}</li>`).join('')}</ul></div>`
    : '';
  const campoClave = CLAVE_ADMIN
    ? `<label for="clave">Clave de administrador</label>
       <input id="clave" name="clave" type="password" required>`
    : '';
  return `
    <h2 style="text-align:center">Agregar un cómic</h2>
    ${avisoErrores}
    <form class="formulario" method="post" action="/agregar">
      <label for="titulo">Título</label>
      <input id="titulo" name="titulo" maxlength="120" required value="${esc(v.titulo || '')}">
      <label for="autor">Autor</label>
      <input id="autor" name="autor" maxlength="100" required value="${esc(v.autor || '')}">
      <label for="editorial">Editorial</label>
      <input id="editorial" name="editorial" maxlength="80" required value="${esc(v.editorial || '')}">
      <label for="precio">Precio (MXN)</label>
      <input id="precio" name="precio" type="number" step="0.01" min="0.01" required value="${esc(v.precio || '')}">
      <label for="stock">Existencias</label>
      <input id="stock" name="stock" type="number" step="1" min="0" required value="${esc(v.stock || '')}">
      ${campoClave}
      <p style="text-align:center"><button type="submit">Guardar cómic</button>
      <a class="boton" style="background:#555" href="/">Cancelar</a></p>
    </form>`;
}

app.get('/', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const lista = comics.filter(c =>
    !q || c.titulo.toLowerCase().includes(q) || c.autor.toLowerCase().includes(q) || c.editorial.toLowerCase().includes(q)
  );

  const tarjetas = lista.map(c => `
    <article class="card">
      <h3>${esc(c.titulo)}</h3>
      <p>${esc(c.autor)} · ${esc(c.editorial)}</p>
      <p class="precio">$${Number(c.precio).toFixed(2)} MXN</p>
      <p class="stock">${c.stock > 0 ? 'En existencia: ' + c.stock : 'Agotado'}</p>
    </article>`).join('') || '<p>No encontramos cómics con esa búsqueda.</p>';

  const aviso = req.query.ok ? '<div class="ok">Cómic agregado correctamente.</div>' : '';

  res.send(pagina(`
    ${aviso}
    <div class="barra">
      <form method="get" action="/" style="display:inline">
        <input name="q" placeholder="Busca por título, autor o editorial" value="${esc(q)}">
        <button type="submit">Buscar</button>
      </form>
      <a class="boton" href="/agregar">+ Agregar cómic</a>
    </div>
    <section class="grid">${tarjetas}</section>`));
});

app.get('/agregar', (req, res) => {
  res.send(pagina(formulario()));
});

app.post('/agregar', (req, res) => {
  const titulo = (req.body.titulo || '').toString().trim();
  const autor = (req.body.autor || '').toString().trim();
  const editorial = (req.body.editorial || '').toString().trim();
  const precio = Number(req.body.precio);
  const stock = Number(req.body.stock);
  const clave = (req.body.clave || '').toString();
  const errores = [];

  if (CLAVE_ADMIN && clave !== CLAVE_ADMIN) errores.push('La clave de administrador es incorrecta.');
  if (!titulo || titulo.length > 120) errores.push('El título es obligatorio (máximo 120 caracteres).');
  if (!autor || autor.length > 100) errores.push('El autor es obligatorio (máximo 100 caracteres).');
  if (!editorial || editorial.length > 80) errores.push('La editorial es obligatoria (máximo 80 caracteres).');
  if (!Number.isFinite(precio) || precio <= 0 || precio > 100000) errores.push('El precio debe ser un número mayor a 0.');
  if (!Number.isInteger(stock) || stock < 0 || stock > 10000) errores.push('Las existencias deben ser un número entero de 0 en adelante.');
  if (comics.length >= MAX_COMICS) errores.push('El catálogo está lleno.');
  if (comics.some(c => c.titulo.toLowerCase() === titulo.toLowerCase() && c.autor.toLowerCase() === autor.toLowerCase())) {
    errores.push('Ese cómic ya está en el catálogo.');
  }

  if (errores.length) {
    return res.status(400).send(pagina(formulario(errores, { titulo, autor, editorial, precio: req.body.precio, stock: req.body.stock })));
  }

  const nuevoId = comics.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  comics.push({ id: nuevoId, titulo, autor, editorial, precio: Math.round(precio * 100) / 100, stock });
  res.redirect('/?ok=1');
});

app.get('/api/comics', (req, res) => {
  res.json({ tienda: TIENDA, total: comics.length, comics });
});

app.get('/salud', (req, res) => {
  res.json({ estado: 'ok', mensaje: 'Servidor activo', puerto: PUERTO });
});

app.use((req, res) => {
  res.status(404).send(pagina('<h1>404</h1><p>Esa página no existe. <a href="/">Volver a la tienda</a></p>'));
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en el puerto ${PUERTO}`);
});