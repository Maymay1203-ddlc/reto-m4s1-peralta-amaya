const express = require('express');
const app = express();

// El puerto SIEMPRE viene de process.env.PORT (lo asigna Render)
const PUERTO = process.env.PORT || 3000;
const ALUMNO = process.env.NOMBRE_ALUMNO || 'Estudiante CECyTEH';
const TIENDA = process.env.NOMBRE_TIENDA || 'Cómics Hidalgo';

// Catalogo de ejemplo (en memoria, sin base de datos)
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

// Escapa texto para no inyectar HTML
function esc(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// Pagina principal con buscador: /?q=batman
app.get('/', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  const lista = comics.filter(c =>
    !q || c.titulo.toLowerCase().includes(q) || c.autor.toLowerCase().includes(q) || c.editorial.toLowerCase().includes(q)
  );

  const tarjetas = lista.map(c => `
    <article class="card">
      <h3>${esc(c.titulo)}</h3>
      <p>${esc(c.autor)} · ${esc(c.editorial)}</p>
      <p class="precio">$${c.precio} MXN</p>
      <p class="stock">${c.stock > 0 ? 'En existencia: ' + c.stock : 'Agotado'}</p>
    </article>`).join('') || '<p>No encontramos cómics con esa búsqueda.</p>';

  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(TIENDA)}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; background: #fff8e1; color: #222; }
    header { background: #b71c1c; color: #fff; padding: 24px; text-align: center; }
    main { max-width: 900px; margin: 20px auto; padding: 0 16px; }
    form { text-align: center; margin-bottom: 20px; }
    input { padding: 10px; width: 60%; max-width: 320px; }
    button { padding: 10px 16px; background: #b71c1c; color: #fff; border: 0; cursor: pointer; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
    .card { background: #fff; border: 3px solid #222; border-radius: 6px; padding: 12px; box-shadow: 4px 4px 0 #222; }
    .precio { font-weight: bold; color: #b71c1c; }
    .stock { font-size: 0.9em; color: #555; }
    footer { text-align: center; padding: 20px; color: #666; font-size: 0.9em; }
  </style>
</head>
<body>
  <header>
    <h1>${esc(TIENDA)}</h1>
    <p>Tu librería de cómics y manga</p>
  </header>
  <main>
    <form method="get" action="/">
      <input name="q" placeholder="Busca por título, autor o editorial" value="${esc(q)}">
      <button type="submit">Buscar</button>
    </form>
    <section class="grid">${tarjetas}</section>
  </main>
  <footer>Proyecto M4S1 CECyTEH · Alumno: ${esc(ALUMNO)}</footer>
</body>
</html>`);
});

// API JSON del catalogo
app.get('/api/comics', (req, res) => {
  res.json({ tienda: TIENDA, total: comics.length, comics });
});

// Ruta de salud (health check)
app.get('/salud', (req, res) => {
  res.json({ estado: 'ok', mensaje: 'Servidor activo', puerto: PUERTO });
});

// Ruta no encontrada (404)
app.use((req, res) => {
  res.status(404).send('<h1>404</h1><p>Esa página no existe. <a href="/">Volver a la tienda</a></p>');
});

app.listen(PUERTO, () => {
  console.log(`Servidor escuchando en el puerto ${PUERTO}`);
});