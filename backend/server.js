// 1. Importar las dependencias que instalamos
const express = require('express');
const cors = require('cors');
const path = require('path'); // Módulo nativo de Node para trabajar con rutas de archivos

// 2. Inicializar la aplicación de Express
const app = express();
const PORT = 3000; // El puerto en el que se ejecutará nuestro servidor

// 3. Configurar los Middlewares
// El middleware de CORS es fundamental para permitir que tu frontend (que estará en otro puerto)
// pueda hacer peticiones a este backend.
app.use(cors());

// Este es el middleware que sirve los archivos estáticos (nuestras imágenes).
// Le decimos a Express: "Cuando llegue una petición que empiece con '/assets',
// busca el archivo correspondiente dentro de la carpeta 'assets' de mi proyecto".
app.use('/assets', express.static(path.join(__dirname, 'assets')));

// 4. Definir las Rutas de nuestra API (los "Endpoints")

// Endpoint principal para obtener la configuración de los assets.
// Cuando el frontend haga una petición GET a http://localhost:3000/api/config,
// este código se ejecutará. Lo cambiamos a '/api/character-config' para que coincida con el frontend.
app.get('/api/character-config', (req, res) => {
  // Le decimos que envíe el archivo 'assets.json' como respuesta.
  // Usamos path.join para construir la ruta al archivo de forma segura.
  res.sendFile(path.join(__dirname, 'assets.json'));
});

// Añadimos una ruta para la raíz '/' para evitar el error 404.
// Ahora, cuando visites http://localhost:3000, verás este mensaje.
app.get('/', (req, res) => {
  res.send('<h1>Backend del Generador de NPC</h1><p>¡El servidor está funcionando correctamente!</p>');
});

// 5. Iniciar el servidor para que empiece a escuchar peticiones
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend iniciado y escuchando en http://localhost:${PORT}`);
  console.log('Endpoints disponibles:');
  console.log(`  - Configuración: http://localhost:${PORT}/api/character-config`);
  console.log(`  - Assets: http://localhost:${PORT}/assets/<nombre_carpeta>/<nombre_archivo.png>`);
});
