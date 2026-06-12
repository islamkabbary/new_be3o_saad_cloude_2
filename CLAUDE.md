# Be3ly — Master Project Guide for Claude
> **This file is the single source of truth for any AI/agent opening this repo.** Read it first, end to end, before touching any file. It tells you what the project is, what every folder/file does, what is finished, what is broken or pending, and the rules you must follow when working here.

> ⚠️ **About the global CLAUDE.md** — There is a `c:\Users\islam\Desktop\CLAUDE.md` describing a Laravel/PHP stack. **Be3ly is NOT Laravel.** It is a pure Next.js 15 frontend (TypeScript + React 19). Apply the *spirit* of those rules (clean code, small files, root-cause fixes, no breaking changes, security awareness) but using Next.js / React idioms — do not invent Laravel artifacts here.

---

## 0) TL;DR for a new session

- **What:** Be3ly — Egyptian classifieds/marketplace web app (buy & sell electronics, vehicles, furniture, clothes, watches, jobs).
- **Stack:** Next.js 15.4.6 (App Router), React 19.1, TypeScript 5 (strict), Tailwind CSS 4 + DaisyUI 5, Formik + Yup, Axios.
- **Backend:** External REST API. Base URL is read from `NEXT_PUBLIC_API_URL` (no fallback — `src/lib/api.ts` throws on import if missing).
- **Auth:** Token in `localStorage` (used by axios interceptor) **plus** httpOnly cookie `userToken` (used by middleware to gate `/AddPost/*`). Both are set on login, cleared on logout / 401.
- **Status:** All originally identified Critical / High / Low issues from the audit are fixed. Pages are wired to real API endpoints. Outstanding work is mostly **backend coordination** (search, favorites toggle, ad counts) — not frontend bugs.
- **Run:** `npm install && npm run dev` → http://localhost:3000.

---

## 1) Project identity

| Property | Value |
|---|---|
| Package name | `be3ly` ([package.json](package.json)) |
| Framework | Next.js 15.4.6 (App Router, route groups, dynamic segments) |
| Runtime | React 19.1.0 / React DOM 19.1.0 |
| Language | TypeScript ^5 (strict mode in [tsconfig.json](tsconfig.json)) |
| Styling | Tailwind CSS ^4.1.12 (`@tailwindcss/postcss`) + DaisyUI ^5.0.50 |
| UI primitives | Headless UI ^2.2.7, Heroicons ^2.2.0, FontAwesome Free ^7.0.0 |
| Forms / validation | Formik ^2.4.6 + Yup ^1.7.1 |
| HTTP | Axios ^1.12.2 |
| Carousels | react-slick ^0.31.0 + slick-carousel ^1.8.1 |
| Lint / format | ESLint ^9 + `eslint-config-next` 15.4.6, Prettier ^3.8.0 |
| Git branch | `main` (user: `islamkabbary`) |

**Scripts** (from [package.json](package.json)):
- `npm run dev` — Next.js dev server
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — Next.js lint

---

## 2) Top-level layout

```
saad/
├── CLAUDE.md                         ← THIS FILE
├── README.md                         ← default create-next-app README (ignore)
├── PROJECT_REPORT.md                 ← historical session log (Arabic) — useful context
├── PROJECT_REVIEW.md                 ← earlier review notes
├── CODE_AUDIT_REPORT.md              ← line-by-line audit, all fixes tracked (read for history)
├── package.json / package-lock.json
├── tsconfig.json                     ← TypeScript strict, "@/*" → "./src/*" alias
├── next.config.ts                    ← images.remotePatterns (NOT deprecated `domains`)
├── postcss.config.mjs                ← Tailwind 4 PostCSS plugin
├── eslint.config.mjs                 ← Flat config, Next + Prettier compat
├── next-env.d.ts                     ← auto-generated, do not edit
├── .env.local                        ← LOCAL (not committed). Must define NEXT_PUBLIC_API_URL
├── .env.example                      ← template — copy to .env.local
├── public/                           ← static assets (logo, category icons, app store badge)
├── myDocs/                           ← Postman collection + environment for the backend API
└── src/
    ├── middleware.ts
    ├── lib/
    │   └── api.ts
    └── app/                          ← App Router root
```

---

## 3) Source tree — file by file

> Every file below is part of the project. If you are about to edit one, you have just been told what it does and what state it's in. **Read the file before editing.** Do not modify a file you have not opened.

### 3.1 Root infrastructure

#### [src/middleware.ts](src/middleware.ts)
- Reads `userToken` from cookies. If absent, redirects to `/Login`.
- Matcher: `['/AddPost/:path*']` — protects every page under `/AddPost/*` (Account, EditProfile, FavAds, Messages, MyAds, PostAd/*).
- **Do not** widen the matcher without approval. Public pages (Home, category pages, Details, Login, Register, ForgotPassword, ResetPassword, Search, Contact, About) must remain accessible without auth.

#### [src/lib/api.ts](src/lib/api.ts)
- Single shared Axios instance. **Always** import this for backend calls — never `import axios` directly in feature code (only `set-token` / `clear-token` route handlers may use raw `axios`).
- `baseURL = process.env.NEXT_PUBLIC_API_URL`. **Throws on import** if the env var is missing — this is intentional, do not add a fallback.
- Request interceptor attaches `Authorization: Bearer <token>` from `localStorage.userToken`.
- Response interceptor on `401`: clears `localStorage.userToken`, POSTs `/api/auth/clear-token` to clear the cookie, then `window.location.href = '/Login'`.
- Backend response shape convention: `{ success: boolean, data: ... }`. Code expects this shape.

### 3.2 App Router root files

| File | Purpose |
|---|---|
| [src/app/layout.tsx](src/app/layout.tsx) | Root layout. Loads Poppins (300–700) via `next/font`, FontAwesome CSS, `globals.css`. Wraps app in `<UserContextProvider>` and renders shared `<Navbar />` + `<Footer />`. Defines default `metadata` with title template `'%s — Be3ly'`. **Server component** — do not add `'use client'` here. |
| [src/app/page.tsx](src/app/page.tsx) | Landing page entry. Renders the home page composition (Header / Slider / LatestProduct / WhyChoose). |
| [src/app/globals.css](src/app/globals.css) | Tailwind v4 import + global tokens, brand color `#09537C`, fixed heading scale (h1 48px → h6 18px). **Do not restore the old oversized scale** (h4 was 56px and broke form labels). |
| [src/app/loading.tsx](src/app/loading.tsx) | Suspense fallback shown during route transitions — brand-colored spinner. |
| [src/app/error.tsx](src/app/error.tsx) | Per-route runtime error boundary with `Try Again` (calls `reset()`). |
| [src/app/global-error.tsx](src/app/global-error.tsx) | Catches errors that occur in the root layout itself. |
| [src/app/not-found.tsx](src/app/not-found.tsx) | Custom 404 in brand color with "Go Home" button. |
| [src/app/opengraph-image.tsx](src/app/opengraph-image.tsx) | OG image generator (Next.js convention). |
| [src/app/robots.ts](src/app/robots.ts) | `robots.txt` generator. |
| [src/app/sitemap.ts](src/app/sitemap.ts) | Sitemap generator. |
| [src/app/favicon.ico](src/app/favicon.ico) | Favicon. |

### 3.3 Contexts — `src/app/Context/`

#### [src/app/Context/UserContext.tsx](src/app/Context/UserContext.tsx)
- Exposes `{ isLoggedIn, user, isLoading, setIsLoggedIn, setUser, logout }` via `useUser()`.
- On mount: checks `localStorage.userToken`, if present calls `GET /user/profile` and sets `user`.
- `logout()`: clears `localStorage`, POSTs `/api/auth/clear-token`, resets state.
- `User` interface: `{ id, name, email, phone?, address? }`. **This is what the rest of the app expects** — extend it carefully if adding fields.
- Profile fetch failure is intentionally swallowed (UI falls back to a generic greeting). Do not change to a hard error without UX approval.

#### [src/app/Context/PostAdContext.tsx](src/app/Context/PostAdContext.tsx)
- Multi-step "Post an Ad" draft store. Persists text fields to `localStorage` under key `postAdDraft`.
- `PostAdData` shape: `title, category, price, priceType, currency, description, condition, phone, address, country` — all strings.
- Images (`File[]`) are kept in memory only — **not** persisted (File objects aren't serializable).
- `resetPostAdData()` clears state, images, and the localStorage draft. Must be called after a successful publish.
- Corrupt JSON in localStorage is handled (parse error → remove the key, return defaults).

### 3.4 Server route handlers — `src/app/api/auth/`

| File | Purpose |
|---|---|
| `set-token/route.ts` | POST. Receives `{ token }`, sets it as an httpOnly `userToken` cookie (used by `middleware.ts`). Called by Login/Register pages right after a successful auth response. |
| `clear-token/route.ts` | POST. Clears the `userToken` cookie. Called from `logout()` and from the 401 response interceptor in `api.ts`. |

These two are the **only** places the cookie is written/cleared. Do not duplicate cookie logic elsewhere.

### 3.5 Shared layout chrome — `src/app/_mainlayout/`

> Underscore prefix = Next.js *private folder* (not routable). The inner files are named `page.tsx` for historical reasons — they are imported as components from `layout.tsx`, **not** rendered as routes.

| Folder | What it is |
|---|---|
| [_navbar/page.tsx](src/app/_mainlayout/_navbar/page.tsx) | Top navigation: logo, search input (routes to `/Search?search=...`), nav links, language/region dropdowns, login/account button. Has a separate `productCategories` array used by the "All Categories" dropdown — **do not** map the full nav array there (that bug was fixed in H-6). Search input has `aria-label`. |
| [_footer/page.tsx](src/app/_mainlayout/_footer/page.tsx) | Footer with link columns, App Store badge, social icons. |
| [_navsteps/page.tsx](src/app/_mainlayout/_navsteps/page.tsx) | Stepper for the AddPost/PostAd flow (Ad Info → Ad Details → User Info). Uses `usePathname()` to highlight active step. JSX-in-data was cleaned up (M-8). |
| [_usersidebar/page.tsx](src/app/_mainlayout/_usersidebar/page.tsx) | Sidebar inside `/AddPost/*` showing the logged-in user (name, email from `useUser()`), navigation to Account/EditProfile/MyAds/FavAds/Messages, and Logout. **No hardcoded user data** — was fixed in H-2. |
| [_msgSideBar/page.tsx](src/app/_mainlayout/_msgSideBar/page.tsx) | Conversations list for the Messages section. |

### 3.6 Shared UI components — `src/app/_components/`

| Folder | What it is | Notes |
|---|---|---|
| [Header/page.tsx](src/app/_components/Header/page.tsx) | Hero header on the home page. | |
| [HomeSlider/page.tsx](src/app/_components/HomeSlider/page.tsx) | Category slider on the home page (react-slick). Uses `>=` breakpoints for responsive slide counts (M-15 fix). | "200 Ads" placeholder text was removed; ad counts here are still **not** wired to real API counts (open backend item). |
| [LatestProduct/page.tsx](src/app/_components/LatestProduct/page.tsx) | Home-page section showing categories from `GET /categories`. Naming is misleading (it shows categories, not products) — renaming is a TODO but holds historical wiring. Each card links to `/Electronics`, `/Vehicle`, etc. via `CATEGORY_ROUTES` map. | |
| [CategoryPage/index.tsx](src/app/_components/CategoryPage/index.tsx) | Reusable listing component used by every category page (Electronics/Vehicle/Watches/Jobs/Clothes/Furniture). Fetches real ads from the API and renders cards linking to `/Details/{id}`. | |
| [ProductCardSkeleton/index.tsx](src/app/_components/ProductCardSkeleton/index.tsx) | Skeleton loader for ad cards. **Reuse this** instead of inventing new skeletons. |
| [WhyChoose/page.tsx](src/app/_components/WhyChoose/page.tsx) | "Why choose us" marketing block. |
| [AdSteps/](src/app/_components/AdSteps/) | Helper components for the PostAd multi-step flow (`layout.tsx` + `page.tsx`). |

### 3.7 Public pages — `src/app/(myproject)/`

> `(myproject)` is a **route group** — it groups files without affecting URLs. So `(myproject)/HomePage/page.tsx` is reachable at `/HomePage`.

#### Static & marketing
| Folder | URL | What it is | State |
|---|---|---|---|
| `HomePage/` | `/HomePage` | Home composition (Hero, Slider, LatestProduct, WhyChoose). | ✅ Done (real API for categories) |
| `About/` | `/About` | About page. Mock data, duplicate categories, broken `/Details` link, hardcoded "ahmed zaki" — all fixed in audit. | ✅ Done |
| `Contact/` | `/Contact` | Real contact page (not search). Has a `layout.tsx`. | ✅ Done |

#### Auth flow
| Folder | URL | What it is | State |
|---|---|---|---|
| `Login/` | `/Login` | Formik + Yup login. On success: `localStorage.setItem('userToken', token)` + POST `/api/auth/set-token` + redirect. Has `layout.tsx`. | ✅ Done. "Keep me logged in" checkbox is intentionally **disabled** (L-1). Social login buttons disabled with tooltip (L-2). |
| `Register/` | `/Register` | Formik + Yup registration. Same dual-write auth pattern as Login. Has `layout.tsx`. | ✅ Done |
| `ForgotPassword/` | `/ForgotPassword` | Email entry to request a reset link. Has `layout.tsx`. | ✅ Done |
| `ResetPassword/` | `/ResetPassword` | Token-based password reset form. Has `layout.tsx`. | ✅ Done (added in recent commit) |

#### Browsing & search
| Folder | URL | What it is | State |
|---|---|---|---|
| `Search/` | `/Search` | Search results page (consumes `?search=...`). Has `layout.tsx`. | ⚠️ UI ready. **Backend `/ads?search=` endpoint required** — until then, displays a friendly placeholder (no internal endpoint string in UI). |
| `Electronics/` | `/Electronics` | Renders `<CategoryPage category="electronics" />`. | ✅ Done |
| `Vehicle/` | `/Vehicle` | same | ✅ Done |
| `Watches/` | `/Watches` | same | ✅ Done |
| `Furniture/` | `/Furniture` | same | ✅ Done |
| `Clothes/` | `/Clothes` | same | ✅ Done |
| `Jobs/` | `/Jobs` | same | ✅ Done |
| `Details/[id]/page.tsx` | `/Details/:id` | Single ad page. Fetches `GET /ads/:id`. Renders skeleton → error → details, with image gallery + `tel:` Call Now. | ✅ Done. Heart/favorite handler still pending backend (M-14). |

#### Authenticated area `/AddPost/*` (gated by middleware)
| Folder | URL | What it is | State |
|---|---|---|---|
| `AddPost/layout.tsx` | — | Wraps the whole authenticated area in `<PostAdProvider>` + sidebar. | ✅ |
| `AddPost/page.tsx` | `/AddPost` | Landing inside the authenticated area. | ✅ |
| `AddPost/Account/page.tsx` | `/AddPost/Account` | Profile dashboard. Quick action buttons are `<Link>` (M-12 fix). Stats now wired (M-11). | ✅ |
| `AddPost/EditProfile/page.tsx` | `/AddPost/EditProfile` | `GET /user/profile` + `POST /user/profile`. Yup `profileSchema`, skeleton + error UI. | ✅ |
| `AddPost/MyAds/page.tsx` | `/AddPost/MyAds` | `GET /user/ads`. Skeleton + error. | ⚠️ Working but endpoint to be confirmed by backend. |
| `AddPost/FavAds/page.tsx` | `/AddPost/FavAds` | `GET /user/favorites`. Each card links to `/Details/${ad.id}` (H-4 fix). | ⚠️ Same as above — backend confirmation pending. UI for favorite toggle is in but POST/DELETE not yet wired. |
| `AddPost/Messages/page.tsx` + `layout.tsx` | `/AddPost/Messages` | Conversations + thread view. | ✅ basic UI done |
| `AddPost/PostAd/layout.tsx` | — | Wraps the multi-step flow with `<NavSteps />`. |
| `AddPost/PostAd/page.tsx` | `/AddPost/PostAd` | Step entry / redirect to `AdInfo`. |
| `AddPost/PostAd/AdInfo/page.tsx` | `/AddPost/PostAd/AdInfo` | **Step 1** — title + category. `GET /categories` with loading state (M-17 fix). Yup `adInfoSchema`. |
| `AddPost/PostAd/AdDetails/page.tsx` | `/AddPost/PostAd/AdDetails` | **Step 2** — price/currency/priceType, description, condition, image upload. Blob URL leak fixed via revoke + unmount cleanup (C-3). Bare `<img>` tag for blob previews is intentional and accepted (M-18). |
| `AddPost/PostAd/UserInfo/page.tsx` | `/AddPost/PostAd/UserInfo` | **Step 3** — phone, address, country. On submit: builds `FormData` reading from `postAdData` (previous steps) + `values` (current step), POSTs to the create-ad endpoint, then `resetPostAdData()`. Race condition (H-3) is fixed — do not reintroduce a stale `updatePostAdData()` before the FormData build. |

---

## 4) Routing rules & conventions

1. **Folder names use `PascalCase`** for page segments (`HomePage`, `AddPost`, `EditProfile`, `Details`, `ForgotPassword`, …). This is the project convention. **Do not rename to kebab-case.**
2. **Private folders (`_components`, `_mainlayout`)** are not routable — Next.js convention. Files inside are imported by name.
3. **Route groups** — `(myproject)` does not appear in URLs.
4. **Dynamic segment** — only one: `/Details/[id]`.
5. **Per-page metadata** — pages that need a custom `<title>` use a small `layout.tsx` that exports `metadata` (Login, Register, ForgotPassword, ResetPassword, Search, Contact, Messages have one). Server component pages can export `metadata` directly. Client pages (`'use client'`) cannot — they need a layout wrapper.
6. **Pages that use hooks/state must start with `'use client'`.** Default to server components when possible.

---

## 5) Auth flow — exact contract

```
LOGIN
1. User submits Login form
2. POST <NEXT_PUBLIC_API_URL>/auth/login → { success, data: { token, user } }
3. localStorage.setItem('userToken', token)
4. POST /api/auth/set-token  (Next route) → sets httpOnly cookie
5. setIsLoggedIn(true), redirect

REQUEST
- Axios interceptor reads localStorage.userToken → Authorization: Bearer ...
- Backend MAY also read the httpOnly cookie

401
- Interceptor clears localStorage
- POSTs /api/auth/clear-token (clears cookie)
- window.location.href = '/Login'

LOGOUT (UserContext.logout)
- localStorage.removeItem('userToken')
- POST /api/auth/clear-token
- setUser(null), setIsLoggedIn(false)

MIDDLEWARE
- Reads cookie 'userToken'. If missing → redirect /Login (only on /AddPost/*)
```

> **Known limitation:** the dual-storage (localStorage + cookie) is a known compromise. Full elimination requires the backend to accept the token from the cookie and `withCredentials: true` on axios. Do not change this unilaterally — it's tracked in CODE_AUDIT_REPORT.md as the C-1 architectural item.

---

## 6) What is finished, what is pending, what is broken

### ✅ Finished (do not "improve" without a request)
- Middleware route protection for `/AddPost/*`
- Single shared axios instance with interceptors
- UserContext stores a real `User` object (not the raw token)
- PostAdContext with localStorage draft persistence + image cleanup
- All 6 category pages use the shared `CategoryPage` with real API data
- Dynamic ad detail page `/Details/[id]` with skeleton/error/gallery/Call Now
- Login, Register, ForgotPassword, ResetPassword pages
- Contact, Search, About pages with proper semantics (Search is its own route)
- Custom 404, error.tsx, global-error.tsx, loading.tsx
- SEO: default metadata + per-route layouts for client pages, robots.ts, sitemap.ts, opengraph-image.tsx
- Yup validation schemas across all forms
- Image upload with blob URL cleanup (no memory leak)
- Heading typography fixed (h1 48 → h6 18)
- All audit items C-1..C-4, H-1..H-9, M-1..M-19 (except M-18, accepted), L-1..L-9 — see [CODE_AUDIT_REPORT.md](CODE_AUDIT_REPORT.md)
- Recent commits: pages connected to real API responses, endpoint mismatches corrected, favorites UI added, debug colors removed, broken durations/heights fixed

### ⚠️ Pending — needs backend coordination (not a frontend bug)
| Item | Needed from backend |
|---|---|
| `/Search` real results | `GET /ads?search=...` endpoint |
| MyAds page | Confirm `GET /user/ads` path + response shape |
| FavAds page | Confirm `GET /user/favorites` path |
| Favorite toggle (heart icon on cards & details) | `POST /user/favorites/{adId}` + `DELETE /user/favorites/{adId}` |
| HomeSlider category counts | An ads-per-category count endpoint |
| Cookie-only auth (eliminate dual storage) | Backend must read token from the httpOnly cookie |

### 🟡 Open architectural / naming items
- `LatestProduct` is named after products but renders categories. Renaming is a known TODO; do not rename in passing — coordinate with the team (it touches imports + the home page composition).
- `M-18` accepted: blob URL `<img>` in `AdDetails` is OK because `next/image` doesn't optimize blob URLs.

### 🚫 Known intentional placeholders (do NOT "fix" silently)
- "Keep me logged in" checkbox in Login/Register — disabled until cookie maxAge logic is implemented.
- Social login buttons (Google/Facebook) — disabled with tooltip until OAuth is set up.

---

## 7) Conventions you must follow when editing

### Code
- **TypeScript strict** — no `any`, no implicit any. Define interfaces for every API response shape.
- **Path alias** — use `@/` (e.g. `import api from '@/lib/api'`). Configured in [tsconfig.json](tsconfig.json).
- **Server vs client** — default server. Add `'use client'` only where you use hooks, state, browser APIs, or event handlers.
- **HTTP** — `import api from '@/lib/api'`. Never `import axios` in feature code.
- **Forms** — Formik + Yup. Do not introduce react-hook-form, zod, or any other validation lib.
- **Styling** — Tailwind v4 utility classes + DaisyUI. No raw CSS files outside `globals.css`. No inline debug colors (recent commits explicitly removed them — do not reintroduce).
- **Icons** — Heroicons or FontAwesome Free. Don't add new icon packs.
- **Images** — `next/image` everywhere except blob URL previews (M-18 exception).
- **Skeletons over blank states** — reuse `ProductCardSkeleton`.
- **API response shape** — assume `{ success: boolean, data: ... }`. Always check `data?.success` before reading `data.data`.

### File & folder layout
- New page → put it under `(myproject)/PascalCaseName/page.tsx`.
- Reusable UI → `_components/<Name>/(page|index).tsx`.
- Layout chrome → `_mainlayout/_<name>/page.tsx`.
- Cross-cutting state → new context under `Context/`. Wrap it in the appropriate layout (root for global, `AddPost/layout.tsx` for authenticated-only).
- Do not create new top-level folders without approval.

### Engineering rules
- **Small files, small components.** Extract sub-components when a file passes ~200 lines.
- **Separation of concerns.** Keep API calls out of JSX bodies — lift to a small hook or a `lib/` helper if reused.
- **Root-cause fixes.** Don't paper over bugs. The audit history makes this expectation explicit.
- **Minimal safe changes.** Don't refactor unrelated code in a bug-fix PR.
- **No breaking changes** to API contracts, route paths, auth flow, or the dual-storage auth pattern without explicit instructions.
- **No new dependencies** without justification. Prefer what's already installed.
- **No silent catches.** If you must catch, log meaningfully and surface to the user when relevant.
- **No `console.log`/`console.error` in production code paths.** Use proper error UI.
- **Performance:** lazy-load heavy components, paginate long lists, avoid `'use client'` when not needed, use `next/image`, eager-load relationships in API calls when controlled.
- **A11y:** every interactive element needs hover/focus/disabled states; inputs need labels or `aria-label`.
- **Mobile first** — never break a mobile layout for a desktop fix.
- **Security:**
  - Never hardcode secrets. Only `NEXT_PUBLIC_*` may be exposed to the client. Server-only secrets must NOT have that prefix.
  - Never log tokens or PII.
  - Always validate user input on the client (Yup) AND rely on backend validation.
  - Never commit `.env.local`.
- **Docs:** do not create new markdown files unless explicitly requested.
- **Emojis:** none in code or commits unless requested.

---

## 8) Git & commit style

Recent history (read this style — match it):
```
feat(frontend): connect all ad pages to real API responses
fix(api): correct endpoint mismatches + add ResetPassword page + favorites UI
feat(seo+ux): add SEO files, forgot password page, share button, fix error types
fix(layout): remove debug colors, fix msgSideBar, fix FavAds duration
fix(components): remove dead route, fix debug colors, wrong alt text, hero heading
```

Branch prefixes: `feat/`, `fix/`, `refactor/`, `perf/`, `chore/`.

Rules:
- Conventional commit format `type(scope): subject`.
- Use a HEREDOC for multi-line commit messages.
- Stage specific files — never `git add .` (avoids `.env.local`, secrets, build artifacts).
- Never `--amend` published commits, never `--no-verify`, never force-push to `main`.
- Main branch: `main`. Git user: `islamkabbary`.

---

## 9) Environment & running

`.env.local` (required — app crashes on import without it):
```
NEXT_PUBLIC_API_URL=https://your-backend-host/api
```

Run:
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

If a frontend change isn't visible in the browser, restart `npm run dev` or run `npm run build`.

Backend reference: `myDocs/New Be3o PostgreSQL API.postman_collection.json` and `myDocs/be3o.postman_environment.json` describe the available endpoints — consult these before assuming a path.

---

## 10) Where to look when…

| You need to… | Look at |
|---|---|
| Add a new authenticated page | `src/app/(myproject)/AddPost/<Name>/page.tsx` + extend `_usersidebar` if it should appear in sidebar nav |
| Add a new public category | New page under `(myproject)/<Name>/page.tsx` rendering `<CategoryPage category="..." />`, then add to navbar `productCategories`, footer, HomeSlider data |
| Hit a new API endpoint | `import api from '@/lib/api'` → `api.get('/path')`. Define a TS interface for the response. |
| Add a new context | New file in `src/app/Context/`, wrap in the appropriate `layout.tsx` |
| Add a form | Formik + Yup schema, error display, loading state, disabled submit button on `isSubmitting` |
| Change auth behavior | `src/lib/api.ts`, `src/app/Context/UserContext.tsx`, `src/middleware.ts`, `src/app/api/auth/*` — coordinate all four |
| Add SEO to a client page | Create `layout.tsx` next to it with `export const metadata` |
| Reuse loading UI | `ProductCardSkeleton` for ad cards; `loading.tsx` for full-route fallback |
| Understand history of a fix | [CODE_AUDIT_REPORT.md](CODE_AUDIT_REPORT.md) and [PROJECT_REPORT.md](PROJECT_REPORT.md) |

---

## 11) Anti-patterns to refuse

If the user asks for any of these, **push back and ask for confirmation** — they would break the project:

1. Storing the JWT in plain `localStorage` only, with no cookie (would break middleware).
2. Removing `middleware.ts` or its matcher (opens `/AddPost/*` to anonymous users).
3. Importing axios directly in components (bypasses interceptors → broken auth).
4. Adding `'use client'` to `src/app/layout.tsx` (breaks `metadata` export — fixed historically).
5. Restoring the giant heading scale in `globals.css` (breaks all form labels).
6. Hardcoding mock data into category pages or sidebar (regresses H-2, M-4).
7. Linking to `/Details` without an `id` (regresses H-4).
8. Renaming `(myproject)`, `_components`, `_mainlayout`, or any PascalCase page folder (breaks routes & imports).
9. Adding new top-level folders or new dependencies without approval.
10. Creating documentation files unprompted.

---

## 12) Mindset

You are working as a **senior engineering partner**, not a code generator. That means:

- **Read first.** Open the file. Understand the surrounding patterns. Then change.
- **Smallest change that solves the problem.** No drive-by refactors.
- **Match the existing style** even when generic best practice differs — the codebase is the source of truth.
- **Be concise** in chat replies. The user prefers short, direct answers and direct fixes over long explanations.
- **When in doubt, ask.** Especially for: auth changes, API contracts, route renames, dependency changes, anything in `globals.css`, anything that touches multiple folders.
- **State unknowns.** If a backend endpoint is unconfirmed, say so — don't pretend it works.

---

*This file is maintained as the single onboarding document for any new AI session in this repo. Keep it accurate. Last updated: 2026-04-08.*
