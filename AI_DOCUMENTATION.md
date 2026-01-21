# AI Documentation - Vite React SSR Project

> **Package Manager:** Questo progetto usa **Yarn** come package manager. Tutti i comandi devono essere eseguiti con `yarn` invece di `npm`.

> **Node Version:** Richiede Node.js **v22** o superiore. Usa `nvm use 22` per attivare la versione corretta.

---

## 📋 Indice

- [Architettura del Progetto](#architettura-del-progetto)
- [Tech Stack](#tech-stack)
- [Struttura del Progetto](#struttura-del-progetto)
- [Flusso SSR](#flusso-ssr)
- [Entry Points](#entry-points)
- [Sistema di Build](#sistema-di-build)
- [Server Express](#server-express)
- [Routing](#routing)
- [Stili](#stili)
- [Code Quality & Formatting](#code-quality--formatting)
- [Variabili d'Ambiente](#variabili-dambiente)
- [Comandi Disponibili](#comandi-disponibili)
- [Configurazione Vite](#configurazione-vite)
- [Note di Sviluppo](#note-di-sviluppo)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)
- [Sviluppi Futuri](#sviluppi-futuri)
- [Risorse](#risorse)
- [Stili](#stili)
- [Variabili d'Ambiente](#variabili-dambiente)
- [Comandi Disponibili](#comandi-disponibili)

---

## 🏗️ Architettura del Progetto

Questo progetto implementa un'applicazione **React 19** con **Server-Side Rendering (SSR)** usando **Vite** come build tool e **Express** come server Node.js.

### Caratteristiche Principali

- ✅ **SSR completo** - Rendering lato server per SEO e performance
- ✅ **Hydration** - Idratazione React lato client per interattività
- ✅ **HMR** - Hot Module Replacement in development
- ✅ **Dual Build** - Build separati per client e server
- ✅ **Production Ready** - Compression e static file serving ottimizzati
- ✅ **Code Splitting** - Route-based lazy loading con React.lazy() e Suspense

---

## 🛠️ Tech Stack

| Tecnologia       | Versione | Scopo                             |
| ---------------- | -------- | --------------------------------- |
| **React**        | 19.2.0   | UI Library                        |
| **Vite**         | 7.2.4    | Build Tool & Dev Server           |
| **Express**      | 5.2.1    | HTTP Server                       |
| **React Router** | 7.12.0   | Client & Server Routing           |
| **SASS**         | 1.97.2   | CSS Preprocessor                  |
| **Compression**  | 1.8.1    | Response Compression (Production) |
| **Sirv**         | 3.0.2    | Static File Serving (Production)  |
| **Prettier**     | 3.8.0    | Code Formatter                    |
| **Husky**        | 9.1.7    | Git Hooks Manager                 |
| **lint-staged**  | 16.2.7   | Pre-commit File Linter            |

### DevDependencies

- `@vitejs/plugin-react` - Plugin React per Vite
- `eslint` + plugins - Linting e code quality
- `prettier` + eslint integration - Code formatting
- `husky` - Git hooks per pre-commit checks
- `lint-staged` - Formattazione automatica su file staged
- `cross-env` - Cross-platform environment variables

---

## 📁 Struttura del Progetto

```
ssr/
├── public/                 # Asset statici (vite.svg, etc.)
├── src/
│   ├── pages/             # Componenti pagina
│   │   ├── Home.js        # Homepage con counter
│   │   └── About.js       # Pagina About
│   ├── assets/            # Asset importati (react.svg, etc.)
│   ├── App.js             # Root component con Routes
│   ├── App.scss           # Stili App
│   ├── index.scss         # Stili globali
│   ├── entry-client.js    # Entry point client (hydration)
│   ├── entry-server.js    # Entry point server (SSR)
│   └── main.js            # Entry point development (non usato in prod)
├── dist/                  # Build output (generato)
│   ├── client/            # Bundle client + HTML
│   └── server/            # Bundle server SSR
├── server.js              # Express server (dev + prod)
├── vite.config.js         # Configurazione Vite
├── eslint.config.js       # Configurazione ESLint (flat config)
├── index.html             # Template HTML
├── package.json           # Dependencies & scripts
├── .prettierrc            # Configurazione Prettier
├── .prettierignore        # File ignorati da Prettier
├── .husky/                # Git hooks (Husky)
│   └── pre-commit         # Pre-commit hook per lint-staged
├── .vscode/               # Configurazione VS Code
│   └── settings.json      # Format-on-save e ESLint integration
└── AI_DOCUMENTATION.md    # Questa documentazione
```

---

## 🔄 Flusso SSR

### Diagramma di Flusso Completo

```mermaid
graph TD
    A[Browser Request] -->|GET /| B[Express Server]
    B --> C{Environment?}

    C -->|Development| D[Vite Dev Server]
    C -->|Production| E[Static Bundle]

    D --> F[Load index.html]
    D --> G[Transform HTML with Vite]
    D --> H[SSR Load entry-server.js]

    E --> I[Load dist/client/index.html]
    E --> J[Import dist/server/entry-server.js]

    F --> K[entry-server.js]
    G --> K
    H --> K
    I --> K
    J --> K

    K --> L[StaticRouter with location=url]
    L --> M[renderToString App]
    M --> N[Generated HTML]

    N --> O[Replace app-html placeholder]
    O --> P[Replace app-head placeholder]
    P --> Q[Send HTML to Browser]

    Q --> R[Browser receives HTML]
    R --> S[Parse & Display SSR content]
    S --> T[Load entry-client.js]
    T --> U[hydrateRoot with BrowserRouter]
    U --> V[React takes control]
    V --> W[Interactive App]
```

### Step-by-Step del Processo SSR

#### 1️⃣ **Request Iniziale**

```
Browser → GET / → Express Server (server.js)
```

#### 2️⃣ **Caricamento Template**

- **Dev**: Legge `index.html` e lo trasforma con `vite.transformIndexHtml()`
- **Prod**: Usa template pre-caricato da `dist/client/index.html`

#### 3️⃣ **SSR Module Loading**

- **Dev**: `vite.ssrLoadModule('/src/entry-server.js')`
- **Prod**: `import('./dist/server/entry-server.js')`

#### 4️⃣ **Rendering Server-Side**

```javascript
// entry-server.js
export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  )
}
```

#### 5️⃣ **HTML Injection**

```javascript
// server.js
const html = template
  .replace(`<!--app-head-->`, rendered.head ?? '')
  .replace(`<!--app-html-->`, rendered.html ?? '')
```

#### 6️⃣ **Response**

```
Express → Send HTML → Browser
```

#### 7️⃣ **Client Hydration**

```javascript
// entry-client.js
hydrateRoot(
  document.getElementById('root'),
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
```

---

## 🚪 Entry Points

### `entry-client.js` - Client Hydration

```javascript
import { hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'

hydrateRoot(
  document.getElementById('root'),
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

**Scopo:**

- Idrata il markup HTML ricevuto dal server
- Attiva `BrowserRouter` per il routing lato client
- Rende l'app interattiva

**Caricato da:** `<script type="module" src="/src/entry-client.js">` in `index.html`

---

### `entry-server.js` - Server Rendering

```javascript
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'

export function render(url) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>
  )
  return { html }
}
```

> **⚠️ Nota React Router 7:** In React Router 7, `StaticRouter` è esportato direttamente da `react-router-dom`, non da `react-router-dom/server` come nelle versioni precedenti.

**Scopo:**

- Renderizza l'app React come stringa HTML
- Usa `StaticRouter` con `location` preso dall'URL della richiesta
- Ritorna HTML da iniettare nel template

**Chiamato da:** `server.js` nella route `*all`

---

## 🔨 Sistema di Build

### Build Dual: Client + Server

```json
{
  "scripts": {
    "build": "npm run build:client && npm run build:server",
    "build:client": "vite build --outDir dist/client",
    "build:server": "vite build --ssr src/entry-server.js --outDir dist/server"
  }
}
```

### Build Client (`dist/client/`)

- Bundle JavaScript ottimizzato
- CSS estratto e minimizzato
- `index.html` processato con asset references
- Asset statici copiati

### Build Server (`dist/server/`)

- `entry-server.js` compilato per Node.js
- Nessun HTML, solo modulo ESM
- Import di React bundle per SSR

---

## 🖥️ Server Express

### Middleware Stack

#### Development Mode

```javascript
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
})
app.use(vite.middlewares) // HMR, Transform, Static files
```

#### Production Mode

```javascript
app.use(compression())                        // Gzip/Brotli compression
app.use(base, sirv('./dist/client', {...}))  // Static file serving
```

### Request Filter Middleware

Prima del route handler SSR, un middleware filtra le richieste non-HTML per evitare log spazzatura e migliorare le performance:

```javascript
// Skip SSR for non-HTML requests (favicon, .well-known, etc.)
app.use((req, res, next) => {
  const url = req.originalUrl
  if (
    (url.includes('.') && !url.endsWith('.html')) ||
    url.startsWith('/.well-known/') ||
    url === '/favicon.ico'
  ) {
    return res.status(404).end()
  }
  next()
})
```

**Richieste filtrate:**

- File statici con estensione (`.ico`, `.json`, `.png`, etc.) eccetto `.html`
- Path `.well-known/*` (Chrome DevTools, Apple App Site Association, etc.)
- `favicon.ico` esplicito

**Benefici:**

- ✅ Evita log "No routes matched location" per richieste di sistema
- ✅ Non esegue SSR per risorse non pertinenti
- ✅ Risponde velocemente con 404 per richieste invalide
- ✅ Log più puliti in development e production

### Route Handler

```javascript
app.use('*all', async (req, res) => {
  // Extract URL path, ensuring it starts with /
  const url = base !== '/' && req.originalUrl.startsWith(base)
    ? req.originalUrl.slice(base.length)
    : req.originalUrl

  // Load template & render function
  const template = /* ... */
  const render = /* ... */

  // Render app
  const rendered = await render(url)

  // Inject into template
  const html = template
    .replace(`<!--app-head-->`, rendered.head ?? '')
    .replace(`<!--app-html-->`, rendered.html ?? '')

  res.status(200).set({ 'Content-Type': 'text/html' }).send(html)
})
```

> **⚠️ Importante:** Non usare `req.originalUrl.replace(base, '')` quando `base = '/'` perché `replace()` sostituisce tutte le occorrenze e rimuoverebbe tutti gli slash dall'URL. Usa `slice()` per rimuovere solo il prefisso.

### Template Placeholders

| Placeholder       | Scopo                   | Esempio                       |
| ----------------- | ----------------------- | ----------------------------- |
| `<!--app-head-->` | Meta tags, CSS, scripts | `<title>`, `<meta>`, `<link>` |
| `<!--app-html-->` | Rendered React content  | `<div>...</div>`              |

---

## 🧭 Routing

### React Router 7 con SSR

#### App.js - Route Definition

```javascript
import { Routes, Route } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
    </Routes>
  )
}
```

#### Client vs Server Router

| Environment | Router          | Location Source       |
| ----------- | --------------- | --------------------- |
| **Client**  | `BrowserRouter` | `window.location`     |
| **Server**  | `StaticRouter`  | `location={url}` prop |

#### Navigation

```javascript
import { Link } from 'react-router-dom'

;<Link to="/about">Go to About</Link>
```

---

## 🎨 Stili

### SASS Configuration

#### Vite Config (`vite.config.js`)

```javascript
export default defineConfig({
  plugins: [react()],
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/, // JSX in .js files
  },
  // SASS funziona out-of-the-box, nessuna config necessaria
})
```

#### File Structure

```
src/
├── index.scss      # Stili globali
├── App.scss        # Stili App component
└── pages/
    └── *.scss      # Stili per pagina (future)
```

#### Usage

```javascript
import './App.scss' // Importa SCSS nel componente
```

### CSS Modules (Opzionale)

```javascript
import styles from './Component.module.scss'

;<div className={styles.container}>...</div>
```

---

## � Code Quality & Formatting

### Prettier

Prettier è configurato per formattare automaticamente il codice secondo uno stile consistente.

#### Configurazione (`.prettierrc`)

```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "jsxSingleQuote": false,
  "bracketSpacing": true,
  "bracketSameLine": false
}
```

**Caratteristiche:**

- ✅ No semicolons
- ✅ Single quotes (eccetto JSX)
- ✅ 100 caratteri max per riga
- ✅ Trailing commas in ES5
- ✅ Arrow functions senza parentesi quando possibile

#### File Ignorati (`.prettierignore`)

```
dist/
build/
node_modules/
.cache/
.vite/
*.log
.DS_Store
```

### ESLint + Prettier Integration

ESLint è configurato per lavorare insieme a Prettier senza conflitti.

#### Configurazione (`eslint.config.js`)

```javascript
import prettierPlugin from 'eslint-plugin-prettier'
import prettierConfig from 'eslint-config-prettier'

export default defineConfig([
  {
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      ...prettierConfig.rules, // Disabilita regole che confliggono
      'prettier/prettier': 'error', // Prettier errors come ESLint errors
    },
  },
])
```

**Benefici:**

- ✅ ESLint controlla logica e best practices
- ✅ Prettier formatta lo stile del codice
- ✅ Nessun conflitto tra i due tools
- ✅ Errori di formattazione visibili in ESLint

### Husky - Git Hooks

Husky gestisce i git hooks per eseguire controlli automatici prima dei commit.

#### Setup

```bash
# Husky è già configurato, si attiva automaticamente dopo yarn install
yarn install  # Installa e configura Husky
```

#### Pre-commit Hook (`.husky/pre-commit`)

```bash
yarn lint-staged
```

**Quando si attiva:**

- ⚡ Prima di ogni commit
- ⚡ Solo sui file staged (veloce)
- ⚡ Blocca il commit se ci sono errori

### lint-staged

Esegue linter e formatter solo sui file modificati (staged), non su tutto il progetto.

#### Configurazione (`package.json`)

```json
{
  "lint-staged": {
    "*.{js,jsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,scss,css,html}": ["prettier --write"]
  }
}
```

**Workflow automatico:**

1. Fai modifiche ai file
2. `git add .`
3. `git commit -m "message"`
4. ⚡ Husky → lint-staged → ESLint → Prettier
5. Se tutto ok → commit completato
6. Se errori → commit bloccato, fix richiesto

**File processati:**

- `.js`, `.jsx` → ESLint fix + Prettier format
- `.json`, `.md`, `.scss`, `.css`, `.html` → Solo Prettier format

### VS Code Integration

Il progetto include configurazione VS Code per format-on-save automatico.

#### Configurazione (`.vscode/settings.json`)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

**Funzionalità:**

- ✅ Format-on-save con Prettier
- ✅ ESLint auto-fix al salvataggio
- ✅ Formattazione consistente per tutti i tipi di file

**Prerequisito:** Installa l'estensione [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

---

## �🌍 Variabili d'Ambiente

### Environment Variables

| Variable   | Default | Scopo                        |
| ---------- | ------- | ---------------------------- |
| `NODE_ENV` | -       | `development` o `production` |
| `PORT`     | `5173`  | Porta del server             |
| `BASE`     | `/`     | Base path per l'app          |

### Usage

```javascript
const isProduction = process.env.NODE_ENV === 'production'
const port = process.env.PORT || 5173
const base = process.env.BASE || '/'
```

### Cross-Platform

```json
{
  "scripts": {
    "preview": "cross-env NODE_ENV=production node server"
  }
}
```

---

## 🚀 Comandi Disponibili

> **Nota:** Usa sempre `yarn` per eseguire i comandi

### Development

```bash
yarn dev
```

- Avvia server Express in dev mode
- Vite middleware attivo (HMR)
- Server su `http://localhost:5173`

### Build

```bash
yarn build
```

- Esegue `build:client` + `build:server`
- Output in `dist/client/` e `dist/server/`

### Preview Production

```bash
yarn preview
```

- Avvia server in production mode
- Richiede build precedente
- Usa bundle da `dist/`

### Individual Builds

```bash
yarn build:client   # Solo client bundle
yarn build:server   # Solo server bundle
```

### Code Quality

```bash
yarn lint
```

- Esegue ESLint su tutto il progetto
- Report errori e warnings
- Non modifica file

```bash
yarn lint:fix
```

- Esegue ESLint con auto-fix
- Corregge automaticamente errori fixabili
- Mostra errori rimanenti

```bash
yarn format
```

- Formatta tutti i file in `src/` con Prettier
- Scrive modifiche ai file
- Utile per formattare tutto il progetto

```bash
yarn format:check
```

- Verifica formattazione senza modificare
- Utile in CI/CD
- Exit code ≠ 0 se ci sono file non formattati

---

## 🔧 Configurazione Vite

### `vite.config.js`

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  // Abilita JSX nei file .js
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.js$/,
    exclude: [],
  },

  // Ottimizzazione dependencies
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
    },
  },
})
```

### Plugin React

- Fast Refresh (HMR)
- JSX Transform automatico
- Support React 19

---

## 📝 Note di Sviluppo

### JSX nei file .js

Per convenzione del progetto, i file React hanno estensione `.js` invece di `.jsx`. Vite è configurato per processare JSX in tutti i file `.js` nella cartella `src/`.

### SASS vs CSS

Tutti i file di stile usano l'estensione `.scss`. Vite compila automaticamente SASS senza configurazione aggiuntiva.

### React Router SSR Pattern

- **Client**: `BrowserRouter` gestisce routing tramite History API
- **Server**: `StaticRouter` renderizza la route corrente basata sull'URL della richiesta
- Entrambi wrappano lo stesso `<App />` component

**Importante - React Router 7 Changes:**

```javascript
// Tutti gli import vengono da react-router-dom (unificato)
import { BrowserRouter, StaticRouter, Link, Routes, Route } from 'react-router-dom'

// NON più separati come in v6:
// import { StaticRouter } from 'react-router-dom/server'  // ❌ v6 only
```

### Code Splitting

Il progetto usa **route-based code splitting** con `React.lazy()` e `Suspense`:

```javascript
import { lazy, Suspense } from 'react'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))

function App() {
  return (
    <Suspense fallback={<div className="loading">Loading...</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </Suspense>
  )
}
```

**Benefici:**

- Bundle iniziale più piccolo - solo codice di routing
- Ogni route carica il proprio chunk solo quando necessario
- Migliore performance First Contentful Paint
- React 19 supporta Suspense SSR nativo - nessun problema di hydration

**SSR Behavior:**

- **Server**: Renderizza tutto normalmente (vede i lazy imports)
- **Client**: Scarica solo i chunk necessari per la route corrente
- **Hydration**: Funziona correttamente senza mismatch

### Error Handling

Il server cattura errori SSR e:

- Fixa lo stack trace in dev con `vite.ssrFixStacktrace(e)`
- Logga l'errore
- Ritorna status 500 con stack trace

---

## 🎯 Best Practices

1. ✅ **Usa sempre Yarn** - Evita mismatch tra package manager
2. ✅ **Node 22+** - Esegui `nvm use 22` prima di lavorare sul progetto
3. ✅ **Environment Separation** - Testa sia dev che prod mode
4. ✅ **SSR-Safe Code** - Evita codice client-only (window, document) nei componenti
5. ✅ **Hydration Matching** - Server e client devono renderizzare lo stesso markup iniziale
6. ✅ **Code Quality** - Lascia che Husky e lint-staged gestiscano formattazione automaticamente
7. ✅ **Format-on-save** - Usa VS Code con Prettier extension per feedback immediato
8. ✅ **Commit frequenti** - Pre-commit hooks mantengono code quality alto senza overhead

---

## 🐛 Troubleshooting

### Errore: No routes matched location "path"

**Causa:** L'URL passato a `StaticRouter` non inizia con `/` o è malformato

**Sintomi:**

- SSR non funziona per route specifiche (es. `/about`)
- Console server mostra "No routes matched location"
- HTML sorgente ha `<div id="root"></div>` vuoto
- Client-side routing funziona correttamente

**Soluzione:** Verifica che l'URL in `server.js` sia estratto correttamente:

```javascript
// ❌ SBAGLIATO - con base='/' rimuove tutti gli slash
const url = req.originalUrl.replace(base, '')

// ✅ CORRETTO - usa slice per rimuovere solo il prefisso
const url =
  base !== '/' && req.originalUrl.startsWith(base)
    ? req.originalUrl.slice(base.length)
    : req.originalUrl
```

### Errore: Missing "./server" specifier in "react-router-dom"

**Causa:** Tentativo di importare da `react-router-dom/server` (API React Router 6)

**Soluzione:** In React Router 7, usa:

```javascript
import { StaticRouter } from 'react-router-dom' // ✅ Corretto
// NON: import { StaticRouter } from 'react-router-dom/server'  // ❌ Sbagliato
```

### Errore: JSX syntax in .js file

**Soluzione:** Verifica che `vite.config.js` abbia la configurazione `esbuild.loader = 'jsx'`

### Errore: Hydration mismatch

**Causa:** Differenze tra render server e client

**Soluzione:** Controlla che:

- StaticRouter e BrowserRouter wrappano lo stesso `<App />`
- Non ci siano effetti client-only che modificano il DOM iniziale

### Port già in uso

```bash
PORT=3000 yarn dev  # Usa porta custom
```

### Build fallisce

```bash
rm -rf dist node_modules
yarn install
yarn build
```

### Pre-commit hook non funziona

**Causa:** Husky non è installato correttamente o `.husky/pre-commit` non è eseguibile

**Soluzione:**

```bash
# Reinstalla Husky
yarn husky init

# Assicurati che sia eseguibile
chmod +x .husky/pre-commit

# Verifica contenuto del file
cat .husky/pre-commit  # Deve contenere: yarn lint-staged
```

### Prettier e ESLint in conflitto

**Causa:** Configurazione non corretta o plugin mancanti

**Soluzione:**

- Verifica che `eslint-config-prettier` sia installato
- Controlla che `eslint.config.js` includa `prettierConfig.rules`
- Assicurati che VS Code usi Prettier come default formatter

### Format-on-save non funziona in VS Code

**Causa:** Prettier extension non installata o configurazione VS Code mancante

**Soluzione:**

1. Installa [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
2. Verifica che `.vscode/settings.json` esista
3. Reload VS Code window

### Commit bloccato da lint-staged

**Causa:** File staged hanno errori ESLint o problemi di formattazione

**Soluzione:**

```bash
# Vedi gli errori
yarn lint

# Prova auto-fix
yarn lint:fix

# Formatta manualmente
yarn format

# Se tutto ok, riprova commit
git commit -m "message"
```

---

## � Sviluppi Futuri

Questa sezione contiene feature e ottimizzazioni pianificate ma non ancora implementate.

### Bundle Analysis Tools

**Tools da valutare:**

- `rollup-plugin-visualizer` - Visualizzazione interactiva del bundle con treemap/sunburst
- `bundlesize` - CI/CD integration per monitorare crescita bundle
- `@size-limit/preset-app` - Tracking dimensioni bundle nel tempo

**Ottimizzazioni future:**

1. **Build-time compression** - Pre-compressione Brotli degli asset statici
   - Nota: Runtime compression già attivo tramite Express middleware
   - Beneficio marginale, da valutare solo con asset molto grandi
2. **Vendor chunking avanzato** - Separazione granulare delle librerie per caching ottimale
3. **Tree-shaking aggressivo** - Configurazione avanzata `rollupOptions.treeshake`
4. **Critical CSS extraction** - Inline critical CSS per First Contentful Paint

**Metriche target:**

- Bundle client iniziale: < 200 KB (gzipped)
- React vendor chunk: ~140 KB
- Router chunk: ~50 KB
- Total CSS: < 50 KB
- Time to Interactive: < 3s

### React Compiler (Experimental)

**Status:** Beta/Experimental - non pronto per produzione

**Features:**

- Memoizzazione automatica dei componenti
- Eliminazione manuale di `useMemo`/`useCallback`/`React.memo`
- Ottimizzazione automatica re-renders

**Quando implementare:**

- Aspettare release stabile
- React team consiglia uso in produzione solo dopo v1.0

### Performance Monitoring

**Tools da considerare:**

- Web Vitals tracking client-side
- Lighthouse CI integration
- Real User Monitoring (RUM)
- Bundle size tracking automatico in CI/CD

---

## �📚 Risorse

- [Vite SSR Guide](https://vite.dev/guide/ssr.html)
- [React 19 Docs](https://react.dev)
- [React Router 7 Docs](https://reactrouter.com)
- [Express.js](https://expressjs.com)
- [SASS Documentation](https://sass-lang.com)
- [Prettier](https://prettier.io)
- [ESLint](https://eslint.org)
- [Husky](https://typicode.github.io/husky/)
- [lint-staged](https://github.com/lint-staged/lint-staged)

---

**Ultima modifica:** 21 gennaio 2026
