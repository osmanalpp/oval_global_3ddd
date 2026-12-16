# OVAL GLOBAL — Immersive 3D Logistics Website

Interactive, corporate 3D web experience built for **OVAL GLOBAL** (International Air Freight, Ocean Freight & Container Transportation, Warehousing & Storage Solutions, and Global Logistics).

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (White-dominant architectural blue & navy design system)
- **Three.js + React Three Fiber + React Three Drei**
- **GSAP + ScrollTrigger** (Scroll-synchronized 3D camera journey without scroll hijacking)
- **Framer Motion + Lucide Icons**

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Quote Form Backend Configuration

By default, the **Get a Quote** section runs in a clearly labeled **Demonstration Mode** (performs full client-side validation and displays a local payload preview without sending data externally).

To connect a live quote submission endpoint, set the environment variable:

```bash
VITE_QUOTE_API_URL=https://api.your-domain.com/quotes
```

## Replacing Procedural 3D Models with Custom `.glb` Assets

All 3D assets (`AircraftModel`, `ContainerShipModel`, `TerminalPortModel`, `WarehouseModel`, `GlobalNetworkGlobe`, and `CargoContainerModel`) are rendered procedurally with zero broken external asset links.

To substitute custom Draco/Meshopt compressed `.glb` files later, place them in `public/models/` and update the registry in `src/three/assetLoader.ts`.
