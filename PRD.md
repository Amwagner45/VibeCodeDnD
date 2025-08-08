# PRD: VibeCodeDnD – Browser-Only VTT MVP (GitHub Pages)

Version: 1.0
Owner: You
Status: Draft for approval

1) Summary
A lightweight, browser-only virtual tabletop (VTT) demo that runs entirely on GitHub Pages with no managed backend or database. Users can create a session locally, import a map image, overlay a grid, add tokens, and drag tokens with snap-to-grid. Persistence is local-only (IndexedDB) with export/import for sharing. Optional peer-to-peer (P2P) collaboration is considered for later, using WebRTC signaling hosted by third parties (no self-hosted servers).

2) Goals & Non-Goals
- Goals (MVP)
  - Single-page web app served from GitHub Pages
  - Create local tabletop sessions
  - Import a tilemap image and configure grid (size, offset)
  - Add/move tokens with snap-to-grid
  - Local persistence (auto-save) and manual export/import of sessions
  - Responsive and keyboard-accessible basic controls
- Non-Goals (v1)
  - No hosted database, no user accounts
  - No guaranteed real-time multiplayer (optional P2P experiment)
  - No fog-of-war, lighting, dice, rules automation, chat, or audio/video

3) Constraints & Assumptions
- Hosting: GitHub Pages (static files only; no server code)
- Data: Stored in browser (IndexedDB); export/import JSON for portability
- Assets: Images remain local; for sharing, users export a bundle (JSON + images)
- Optional P2P: If enabled later, must rely on external signaling (no maintenance)

4) Target Users & Roles
- Dungeon Master (DM): Owns local board setup and can change grid/map and move any token
- Player: Can move their own tokens (in local demo; P2P later allows remote control)

5) MVP Scope (Functional Requirements)
- Session Management
  - Create a new local session
  - Auto-save to IndexedDB
  - Export session (JSON + references to images) as a zip
  - Import session from zip
- Map & Grid
  - Import a background image (PNG/JPG/WebP)
  - Grid overlay configuration: cell size (px), offset X/Y
  - Toggle grid visibility
- Tokens
  - Add token: name + image + size in cells (e.g., 1x1, 2x2)
  - Drag to move with snap-to-grid; arrow keys to nudge by cell
  - Delete token
- UI Basics
  - Canvas with zoom/pan
  - Left panel: Assets (maps/tokens)
  - Right panel: Inspector (selected token properties)
  - Bottom toolbar: select, pan, grid toggle, zoom controls
- Persistence
  - IndexedDB (via Dexie) for sessions and assets
  - Export/import to share
- Accessibility & Responsiveness
  - Keyboard movement (arrows), focus outlines, labels
  - Mobile/touch: pinch-zoom, two-finger pan, press-hold select

6) Out of Scope (for now)
- Auth, invites, hosted multiplayer, chat, dice
- Cloud file storage or CDN
- Multi-map scenes, layers beyond tokens/grid

7) UX & IA (Information Architecture)
- Routes
  - / (Home): New session, Import session
  - /board: Main canvas and panels
- Layout
  - Top bar: Project name, Help, Export/Import
  - Left: Asset Manager (upload map/token, list)
  - Center: PixiJS canvas
  - Right: Inspector (token properties: name, size, visibility)
  - Bottom: Tools (select, pan, grid, zoom), coordinates display
- Key Flows
  1) New session -> upload map -> grid calibrate -> add tokens -> drag & snap
  2) Save auto -> export session to share
  3) Import session to resume on another device
- Accessibility
  - WCAG 2.1 AA targets for contrast and focus
  - Keyboard shortcuts: G (grid toggle), +/- (zoom), arrows (move), Shift+arrows (x5)

8) Architecture & Tech Stack
- Frontend-only SPA
  - Build tooling: Vite + TypeScript
  - Framework: React
  - Rendering: PixiJS (WebGL-accelerated 2D)
  - State: Zustand (UI state) + React Query optional (for async/file ops)
  - Persistence: IndexedDB via Dexie
  - Styling: Tailwind CSS + Headless UI/Radix primitives
  - Validation: Zod
- Optional (later)
  - Realtime P2P: yjs + y-webrtc (CRDT-based), using public signaling servers
  - Note: Reliability of public signaling servers is not guaranteed

9) Data Model (Client-Side)
- Session
  - id, name, createdAt, updatedAt
  - activeMapId, grid: {cellSizePx, offsetX, offsetY, visible}
- MapAsset
  - id, name, imageBlob (or BlobRef), width, height
- Token
  - id, sessionId, mapId, name, imageBlob (or BlobRef), sizeCells: {w, h}, xCell, yCell, zIndex
- Storage Strategy
  - IndexedDB tables: sessions, maps, tokens, blobs
  - Blobs stored in a separate store keyed by content hash for dedupe
  - Export: bundle JSON + referenced blobs into a zip

10) Asset Handling
- Upload: Validate MIME (image/*), limit size (e.g., 10–20 MB)
- Optimize in browser: create a downscaled preview (OffscreenCanvas/Canvas)
- Large maps: warn if dimensions exceed recommended maximum (e.g., 12k x 12k)

11) Realtime Strategy (Optional Phase)
- Approach: P2P collaboration using yjs + y-webrtc for token/map state
- Assumptions
  - No proprietary servers; use public signaling servers bundled with y-webrtc
  - Use public STUN servers for NAT traversal (e.g., Google STUN)
- Limitations
  - No uptime guarantees; suitable for demo only
  - Users must share a room ID and have the same map assets (or import shared bundle)

12) Performance Targets
- Initial load < 2s on broadband (cold cache)
- Drag latency ~60 FPS locally; snap computation in < 8ms per frame
- Memory bounded by map size and token count; cull off-canvas sprites

13) Deployment
- GitHub Pages configuration
  - Static export via Vite
  - SPA fallback: provide 404.html to redirect to index.html
  - Asset paths relative to repo name (set base in Vite config)
- Release process
  - Push to main, GitHub Actions build and deploy to gh-pages branch

14) Milestones & Acceptance Criteria
- M0: Scaffold
  - Vite + React + TS, Tailwind, PixiJS, Dexie
  - GH Pages deploy pipeline working
  - AC: App loads on GitHub Pages
- M1: Map & Grid
  - Upload map, display on canvas
  - Grid overlay with size/offset controls
  - AC: User can align grid to image
- M2: Tokens & Snap
  - Upload token images, add tokens, drag with snap-to-grid, keyboard move
  - AC: Token positions persist after reload
- M3: Persistence & Share
  - IndexedDB auto-save; export/import zip bundle
  - AC: Export on Device A, import on Device B reproduces board
- M4 (Optional): P2P Demo
  - Join room by code; basic shared token positions via yjs
  - AC: Two browsers see token moves in near real-time (best effort)

15) Risks & Mitigations
- Large images overwhelm memory -> show warnings, downscale previews, recommend sizes
- Browser storage quotas vary -> show storage usage and allow clean-up; encourage export
- P2P reliability (if enabled) -> label as experimental; provide local-only default
- GitHub Pages SPA routing -> ensure 404.html fallback and Vite base path

16) Metrics (Qualitative for MVP)
- Time-to-first-interactive (manual observation)
- FPS during drag on mid-range laptop
- Successful export/import round-trips in testing

17) Open Questions
- Should we include a minimal “measure tool” line ruler?
- Do we enforce a strict grid (square only) or prepare for hex later?
- Is P2P worth adding in MVP, or keep strictly local demo?
