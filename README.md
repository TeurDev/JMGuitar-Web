# Jota Martínez · Web

Web de Jota Martínez, guitarrista. Hecha con [Astro](https://astro.build): genera HTML estático, rápido y sin servidor.

Tiene tres estilos (jazz, blues y rock) que cambian colores, tipografía y fotos con un botón. El estilo elegido se recuerda entre páginas.

## Empezar

Necesitas **Node 22.23 o superior** (o Node 24) (`node -v` para comprobarlo).

```bash
npm install      # solo la primera vez
npm run dev      # servidor de desarrollo en http://localhost:4321
```

Otros comandos:

| Comando           | Qué hace                                         |
| ----------------- | ------------------------------------------------ |
| `npm run build`   | Genera la web final en `dist/`                   |
| `npm run preview` | Sirve `dist/` en local para probar la versión final |
| `npm run check`   | Revisa tipos y errores en los `.astro` y `.ts`   |

## Dónde se cambia cada cosa

**Todo el contenido está en `src/contenido/`, en archivos JSON.** No hace falta tocar código: se edita el texto, se guarda y la web se actualiza sola con `npm run dev`. Lo que va entre corchetes, como `[Sala]` o `[Precio]`, es un hueco pendiente de rellenar con datos de Jota.

| Quiero cambiar…                                   | Archivo                            |
| ------------------------------------------------- | ---------------------------------- |
| Próximos bolos                                    | `src/contenido/bolos.json`         |
| Nombre, lema, WhatsApp, email, ciudad y redes     | `src/contenido/general.json`       |
| Quién ha hecho la web (pie): nombre y enlace       | `src/contenido/general.json` → `creditos` |
| Datos del titular (aviso legal y privacidad)      | `src/contenido/general.json` → `titular` |
| "Ya ha sonado en" (trayectoria y cinta de la home) | `src/contenido/trayectoria.json`  |
| Temas, formato, precios, pasos y preguntas de clases | `src/contenido/clases.json`     |
| Galería (orden, categoría, descripción), carrete e Instagram | `src/contenido/fotos.json` |
| Patrocinadores del pie (y la línea de la Coca-Cola) | `src/contenido/patrocinadores.json` |
| Fotos de portada, foco, clases y contacto de cada estilo | `src/data/fotos.ts`          |
| Colores y tipografías de cada estilo              | `src/styles/global.css` (arriba del todo) |

Si algo está mal escrito (una fecha, un enlace, una foto que no existe…), la web no compila y el error dice el archivo, la línea del dato y qué arreglar. Por ejemplo:

```text
Hay un error en src/contenido/bolos.json:
  · [3].fecha: la fecha va como AAAA-MM-DD, por ejemplo "2027-01-24"
```

### Bolos (`bolos.json`)

Una lista; cada bolo es un bloque entre llaves:

```json
[
  {
    "fecha": "2027-01-24",
    "sala": "Café Central",
    "ciudad": "Madrid",
    "detalle": "Trío de jazz",
    "entradas": "https://…"
  }
]
```

- `fecha`: siempre `AAAA-MM-DD`. Se ordenan solos por fecha y en la web sale el año al lado del mes.
- `agotado`: `true` cambia el botón "Entradas" por "Agotado". Si no se pone, es como `false`.
- `entradas`: enlace a la venta. Si se deja vacío (`""`), el botón lleva a la página de contacto.
- `detalle` es opcional.
- Los bolos pasados desaparecen solos al compilar la web. Si no queda ninguno, la agenda enlaza a Instagram.
- En la página En directo salen de 4 en 4 y se pasa de página con los botones (o deslizando en el móvil).

### Fotos (`fotos.json`)

1. Copia la foto a `src/assets/fotos/` (JPG grande, sin miedo: Astro la optimiza y la convierte a WebP).
2. Añádela en `fotos.json` por su nombre de archivo:

```json
{ "archivo": "nueva-foto.jpg", "categoria": "directo", "descripcion": "Sala Clamores, enero de 2027", "alt": "Jota tocando una Telecaster" }
```

- `descripcion`: el texto que sale debajo de la foto en el visor. Puede quedarse vacío (`""`): el hueco se mantiene y nada se mueve.
- `alt`: descripción para personas ciegas y para Google. Si se deja vacío, se usa la descripción.
- `categoria`: una de las de la lista `categorias` (se pueden añadir más ahí).
- `carrete` e `instagram` son listas de nombres de archivo, en el orden en que salen. En `instagram`, para que una foto lleve a su publicación: `{ "archivo": "foto.jpg", "enlace": "https://www.instagram.com/p/…" }`. Sin enlace, lleva al perfil.

### Vídeo del riff (`public/video/riff.mp4`)

En la portada, al pasar el ratón por la foto (escritorio) el vídeo se reproduce sin sonido; con "Escuchar un riff" suena el riff y se ve el vídeo hasta que termina. El color de cada estilo (ámbar, blanco y negro, natural) lo pone la web, así que el vídeo va con su color normal.

Para cambiarlo, sustituye el archivo por otro con el mismo nombre:

- MP4 (H.264 + AAC), vertical, mejor en 2:3 (por ejemplo 720×1080). También vale 9:16: se recorta un poco por arriba y por abajo.
- Unos 10 segundos y 2–3 MB como mucho. El sonido del vídeo es el riff que se oye.

### Patrocinadores (`patrocinadores.json`)

Cada patrocinador es un bloque `{ ... }` con `nombre`, `web`, `instagram`, `logo` y `logoMovil`. Para quitar uno, borra su bloque; para añadir uno, copia otro y cámbialo. El enlace va a su web; si `web` está vacío, a su Instagram. Los logos van en `src/assets/patrocinadores/` (mejor SVG, o PNG con fondo transparente): `logo` es el grande, para ordenador, y `logoMovil` el icono pequeño para el móvil. Si falta uno, se usa el otro. Da igual de qué color sea: la web lo pinta del color del estilo activo. Sin logo, sale su nombre escrito. `broma` es la línea pequeña de debajo; vacía (`""`), no sale.

### Precios (`clases.json`)

Los precios están guardados pero no se publican: para enseñarlos, rellénalos y pon `"mostrarPrecios": true`. En `trayectoria.json`, lo que lleva `"oculto": true` tampoco sale; al rellenarlo, borra esa línea.

### Formulario de contacto

No usa servidor: compone el mensaje y abre WhatsApp o el correo de quien escribe. Solo hace falta rellenar `whatsapp` (con prefijo de país y sin `+`, por ejemplo `"34600000000"`) y `email` en `general.json`.

## Estructura

```text
public/              Archivos que se copian tal cual (favicon, robots.txt, imagen para redes)
src/
├── assets/fotos/    Fotos originales (Astro las optimiza al compilar)
├── contenido/       Textos y datos editables (JSON): bolos, clases, fotos…
├── components/      Piezas reutilizables (cabecera, pie, tiras de fotos…)
│   ├── inicio/      Secciones de la página de inicio
│   ├── directo/     Agenda de bolos
│   └── galeria/     Filtros y hoja de contactos
├── data/            Lee y valida los JSON de contenido/ (no hace falta tocarlo)
├── layouts/         Plantilla común de todas las páginas
├── lib/             Utilidades (estilos, rutas, validación)
├── pages/           Una página por archivo: index, en-directo, galeria, clases, contacto, 404
├── scripts/         JavaScript del navegador (cambio de estilo, animaciones, tiras)
└── styles/          CSS global y variables de cada estilo
```

## Git

```bash
git init
git add .
git commit -m "Primera versión de la web"
```

`node_modules/` y `dist/` no se suben: están en `.gitignore`.

## Páginas legales

`/aviso-legal/` y `/privacidad/` se enlazan desde el pie. Cogen los datos de `general.json`:

- Nombre: `titular.nombre`; si está vacío, se usa el nombre de la web ("Jota Martínez").
- `contacto.ciudad` (por ejemplo "Alicante") y `contacto.email`.
- `titular.nif` y `titular.domicilio` son opcionales: si se dejan vacíos, no aparecen. Si un gestor dice que hacen falta, basta con rellenarlos. Si la web cambia (por ejemplo, si se añaden estadísticas de visitas), hay que revisar la política de privacidad y su fecha.

## Publicar

La web se publica en GitHub Pages con GitHub Actions (`.github/workflows/deploy.yml`). Se vuelve a generar y publicar:

- cada vez que se suben cambios a `main`;
- a mano, desde la pestaña **Actions → Publicar en GitHub Pages → Run workflow**;
- **cada día a las 4:17 UTC**, para que los bolos pasados desaparezcan solos. Un bolo se ve todo el día en que se toca (hora de España) y desaparece al día siguiente.

GitHub desactiva las tareas programadas de un repositorio público si pasan 60 días sin ningún cambio (avisa por email). Si pasa, se reactiva en **Actions → Publicar en GitHub Pages → Enable workflow**, o basta con subir cualquier cambio, como un bolo nuevo.

### Dominio

La web está en **jotamartinez.es** (registrado en IONOS). Lo que hace falta para que funcione:

- En IONOS (DNS de jotamartinez.es): cuatro registros `A` para `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`, y un `CNAME` para `www` → `teurdev.github.io`. Ningún otro registro `A`, `AAAA` o `CNAME` en `@` ni en `www`.
- El registro `TXT` que da GitHub para verificar el dominio: no se borra nunca.
- En GitHub, **Settings → Pages** del repositorio: dominio `jotamartinez.es` y **Enforce HTTPS** marcado.
- En `astro.config.mjs`: `site` es el dominio y no hay `base`.

Si se cambia de dominio, hay que cambiarlo en esos cuatro sitios y en la línea `Sitemap:` de `public/robots.txt`.
