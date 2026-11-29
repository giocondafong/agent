# My Ikigai — Life OS

A personal sanctuary for reflection and intentional living, inspired by the Japanese philosophy of Ikigai and the Wheel of Life. It combines a reflective journal with a gentle life-strategy dashboard.

**The metric that matters: _Am I building a life I genuinely enjoy living?_**

## Sections

- **Today**: date, season of life, daily reflection, Life Score, Wheel of Life overview, monthly focus and a daily mood check-in.
- **Wheel of Life**: 10 areas scored from 1 to 10 (sliders or by dragging the radar points), notes, “what a 10/10 looks like”, goals, monthly evaluations, comparison between months, evolution over time and gentle insights.
- **Ikigai**: four circles with an interactive Venn diagram, ideas you can place in several circles (drag them between columns or tap the tags), and a synthesis offered as an evolving hypothesis.
- **Life Vision**: an editable manifesto, core values and the life you want to build.
- **Ikigai Habits**: ten daily practices, personal notes and a weekly view without streaks.
- **Flow & Joy**, **Inner Peace** (gratitude, prayer and meditation journal, quotes), **Moai** (people and meaningful moments), **Finances**, **Career & Growth**, **Monthly Reflection** (with an automatic summary) and the **2027 Journey** by quarter.

## Privacy and data

Everything is stored **only in the browser** (`localStorage`). Nothing is sent to any server.

- The sidebar has **Export data (JSON)** for backups and **Import backup** to restore them or move to another device.
- **Reset app** clears everything and restores the initial Wheel of Life.
- The repository is public: the initial Wheel of Life scores and reflections are written into the code (`app/src/store.jsx`, function `seed`).

## Development

The source code lives in `app/` (React + Vite + Lucide). The build is written to the repository root so GitHub Pages can serve it directly from `main` / `(root)`.

```bash
cd app
npm install
npm run dev     # local development
npm run build   # regenerates index.html and assets/ at the root
```

The original goals board is still available at `/metas/`.
