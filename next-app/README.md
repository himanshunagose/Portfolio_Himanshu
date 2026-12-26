# Himanshu Nagose, portfolio

A portfolio you explore as a small town. Every project, job and skill is a building.
Built with Next.js, React and TypeScript, and exported as plain static files.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `out/` |
| `npm run preview` | Serves `out/` at http://localhost:4173 |
| `npm run lint`, `npm run typecheck` | Code checks |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests. Needs Chrome and a test build, see below |

Browser tests need a build with two variables set. They never contact Formspree.

```bash
NEXT_PUBLIC_E2E=1 NEXT_PUBLIC_FORMSPREE_ID=test npm run build
npm run test:e2e
```

Run a normal `npm run build` again before you deploy.

## Environment

| Variable | Use |
| --- | --- |
| `NEXT_PUBLIC_FORMSPREE_ID` | Formspree form that receives messages. Without it the form shows the email address instead |
| `NEXT_PUBLIC_SITE_URL` | Public address, used in the sitemap and link previews |

Both are read at build time and are visible in the browser. Do not put secrets in them.

## Choose the view

The portfolio has two views of the same content: the **map** and a **normal** page. Choose in `src/content/views.ts`, then build again.

| `show` | `first` | Result |
| --- | --- | --- |
| `"both"` | `"map"` | The map opens first. A switch leads to the normal page at `/normal` |
| `"both"` | `"normal"` | The normal page opens first. A switch leads to the map at `/map` |
| `"map"` | not used | Only the map |
| `"normal"` | not used | Only the normal page |

The browser tests expect the first row.

## Change the content

| To change | Edit |
| --- | --- |
| Text, projects, skills | `src/content/portfolio.ts` |
| Buildings, tours, career timeline | `src/content/places.ts` |
| Resume | Replace `public/Himanshu-Nagose-Resume.pdf`, keep the same name, and leave the phone number out |
| Mera Agent screenshots | `public/images/` and `src/components/demos/StoreScreens.tsx` |

## How the map works

- `src/town/geometry.ts` turns grid positions into SVG.
- `src/town/drawing.ts` draws the town. Each building is one function.
- `src/town/controller.ts` moves the camera and handles pointer, touch and keyboard input.
- `src/components/TownState.tsx` holds what the page and the map share, such as the tour and the replay.
