# VKHACKERS website

React 19 + Vite, with a real-time 3D scene in React Three Fiber (three.js) and Lenis smooth scrolling.

- `npm install` once, then `npm run dev` to open the site while editing
- `npm run build` makes the finished site in `dist/`, ready to upload to any web host

| To change | Edit |
| --- | --- |
| Contact email, services, process, promises, sample finding | `src/content.js` |
| Headlines and paragraphs | `src/components/Sections.jsx` |
| Colours and layout | `src/styles.css` (section colours also in `src/scene/Backdrop.jsx`) |
| Camera path and 3D moments, one per section | `src/scene/timeline.js` |

If you add, remove or reorder sections, update `FRAMES` in `timeline.js` to match.
`static-version/` holds the earlier single-file page.
