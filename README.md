# VKHACKERS website

React 19 + Vite, with a real-time 3D diamond in React Three Fiber (three.js), a custom refraction shader and Lenis smooth scrolling.

- `npm install` once, then `npm run dev` to open the site while editing
- `npm run build` makes the finished site in `dist/`, ready to upload to any web host

| To change | Edit |
| --- | --- |
| Business name, contact email, services, process, promises, sample finding | `src/content.js` |
| Headlines and paragraphs | `src/components/Sections.jsx` |
| Service drawings and sideways cards | `src/components/Services.jsx` |
| Colours, type and layout | `src/styles.css` |
| Where the diamond goes in each section | `src/scene/timeline.js` |

Each element marked `data-k` needs one matching entry in `FRAMES` in `timeline.js`, in page order.

`versions/` keeps the earlier designs. To restore the lock design, copy `versions/lock-design/src` and its `index.html` back here, then run
`npm install @fontsource-variable/anybody @fontsource-variable/instrument-sans`.
