# Tablero de metas

Página sencilla para seguir las metas personales del año: progreso total, avance por área de la vida y una tarjeta por meta, con contador numérico o con pasos para marcar.

## Privacidad

El código es público, pero **las metas no lo son**. Cada persona las escribe en la página y se guardan solo en su navegador (`localStorage`); no se envían a ningún servidor.

- Con **⋯ → Descargar copia de seguridad** se guarda un archivo `.json` con todas las metas.
- Con **⋯ → Restaurar copia** se cargan en otro navegador o dispositivo.
- Si se borran los datos del navegador sin haber hecho copia, las metas se pierden.

## Publicar con GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Build and deployment → Source**, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/ (root)`, y pulsa **Save**.
4. En uno o dos minutos la página estará en `https://<usuario>.github.io/<repositorio>/`.

## Archivos

- `index.html`: estructura de la página.
- `styles.css`: estilos, con modo claro y oscuro automáticos.
- `app.js`: lógica del tablero y guardado local.

No necesita instalar nada ni compilar: basta con abrir `index.html` en el navegador.
