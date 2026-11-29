# My Ikigai — Life OS

Un sistema operativo personal para la alineación, no para la productividad. Combina la rueda de la vida, la exploración del ikigai, un tablero para ordenar la mente, un diario, hábitos inspirados en los 10 principios del ikigai, finanzas, relaciones, espiritualidad y una lista de vida.

**Pregunta guía:** ¿Estoy construyendo una vida que disfruto de verdad, o solo una vida que parece exitosa?

## Seis secciones

1. **Inicio — ¿Dónde estoy?** Instantánea de la rueda, hasta 3 sugerencias de atención, 3 prioridades, cinco preguntas para el día, fechas próximas y recordatorios. Si el check-in muestra agobio o poca energía, la pantalla se simplifica a una prioridad, una tarea pequeña, un gesto de cuidado y una alegría.
2. **Mapa de vida.** Rueda (satisfacción e importancia), reflexión por área, historial, visión y manifiesto, fortalezas, salud y energía, relaciones y moai, finanzas y carrera.
3. **Mi ikigai.** Cuatro círculos con diagrama de Venn, síntesis como hipótesis, patrones que vuelven y los 10 principios por semanas.
4. **Foco y plan.** Bandeja y tablero Ahora / Próximo / Más adelante / Soltar, filtro por energía, foco de 90 días (máx. 3 prioridades), proyectos (máx. 3 activos sugeridos), incubadora de ideas (máx. 2 activas), casa y gestiones, y el año por trimestres.
5. **Diario.** Check-in diario, reflexión semanal, revisión mensual, espiritualidad e historial con patrones calculados solo con lo escrito.
6. **Mi vida.** Alegrías, lista de vida, lugares y recuerdos con fotos, y flow.

## Privacidad

Todo se guarda **solo en el navegador** (`localStorage`, y las fotos en IndexedDB). Nada se envía a ningún servidor ni a servicios externos.

- **Exportar datos (JSON)** incluye las fotos; **Importar copia** las restaura. Acepta también copias de la versión anterior y las migra.
- **Reiniciar app** vuelve a un estado neutro.
- Este repositorio es público y **no contiene datos personales**: el contenido personal se carga importando una copia privada.

## Desarrollo

El código fuente está en `app/` (React + Vite + Lucide). La compilación se escribe en la raíz del repositorio para que GitHub Pages la sirva desde `main` / `(root)`.

```bash
cd app
npm install
npm run dev     # desarrollo local
npm run build   # regenera index.html y assets/ en la raíz
```

El tablero de metas original sigue en `/metas/`.
