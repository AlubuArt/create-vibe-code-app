# Project Plan for create-vibe-code-app v1.0

**Produktbeskrivelse (kort):**
`create-vibe-code-app` er et CLI-værktøj til lynhurtig oprettelse af projekter skræddersyet til AI-drevet udvikling. Det understøtter flere skabeloner (Next.js, Vercel AI SDK m.fl.), henter en `project-plan.md` (lokal eller fra URL), og konfigurerer automatisk linting, tooling og Cursor-agent via `.cursor/rules/`, så AI kan eksekvere en detaljeret projektplan fra start.

## Overordnede mål for v1.0

* Udvide template-udvalget betydeligt baseret på Beta-succes.
* Gøre CLI'en mere fleksibel med konfigurationer og flags.
* Forbedre dokumentation og onboarding.
* Bygge videre på Beta's fundament med Vercel AI og dynamisk template discovery.

## Nye v1.0-features

### 1. Udvidet template-katalog

* Tilføj følgende nye templates under `templates/` (udover eksisterende `next` og `vercel-ai`):

  * `react`: Create React App + TypeScript + CSS Modules
  * `node-api`: Express.js + TypeScript + ESLint + Jest
  * `python-fastapi`: FastAPI + Pydantic + pytest
  * `blog-starter`: Next.js + Markdown-baseret SSG + Tailwind CSS
  * `full-stack`: Next.js + tRPC + Prisma + PostgreSQL
* Hver template leveres med:

  * `package.json`/`pyproject.toml` med afhængigheder
  * Standard `project-plan.md` til skabelonens typiske use-case
  * `.cursor/rules/project-guide.mdc` med tilpasset agent-manifest (entrypoint → `project-plan.md`)
  * Basis-kode i `src/` eller `app/` mappestruktur

### 2. Forbedret CLI-argumenthåndtering

* `--template <name>`: vælg f.eks. `react`, `node-api`, `python-fastapi`, `blog-starter`, `full-stack`, `vercel-ai` (standard: `next`).
* `--list-templates`: vis en oversigt over tilgængelige templates med kort beskrivelse (udbygget fra Beta).
* `--plan <path|url>`: hent projektplan fra lokal sti eller URL (raw markdown). Timeout: 5s (bygger på Beta-implementering).
* `--package-manager <npm|yarn|pnpm>`: vælg pakkehåndtering til installation.
* `--no-install`: spring installation af dependencies over.
* `--git`: automatisk `git init` og initial commit efter oprettelse.

### 3. Skabelonspecifikke tilpasninger

* **React-template:** inkluder `src/index.tsx`, `src/App.tsx`, `public/index.html`, CSS-moduler.
* **Node-API-template:** `src/server.ts`, `routes/`, `controllers/`, `tests/` med Jest-konfiguration.
* **Python-FastAPI-template:** `app/main.py`, `app/schemas.py`, `tests/` med pytest setup.
* **Blog-starter:** `pages/`, `posts/` folder med eksempelfiler, `next.config.js` til MDX.
* **Full-stack-template:** Next.js + tRPC + Prisma med database setup guides.

### 4. Advanced Hooks & Extensions

* Under `~/.create-vibe-code-app/hooks/` muliggør brugertilføjede scripts:

  * `pre-copy.js`: køres før template-kopi
  * `post-create.js`: køres efter opsætning (eks. git init, initial commit)
* Hooks kan definere yderligere tilpasninger (f.eks. custom rename, ekstra filgenerering)

### 5. Forbedret fejlhåndtering & logging

* Centraliseret logger med forskellige niveauer (`info`, `warn`, `error`, `debug`).
* Ved ukendt template: udskriv error og tilgængelige templates (bygger på Beta).
* Ved HTTP-fejl i `--plan`: fallback til skabelonens indbyggede `project-plan.md` og vis advarsel (udvider Beta-funktionalitet).
* Hvis `--no-install` ikke er sat, men installation fejler: vis kommandoer til manuel genkøring.

### 6. CI/CD & quality gates

* Automatisk oprettelse af `.github/workflows/ci.yml` i alle templates:

  * Kør build/test lint ved push til `main`.
  * Deployment-skabelon til Vercel/Heroku/AWS baseret på template.
* Integreret med eksisterende test-setup fra Beta.

### 7. Dokumentation & Onboarding

* Root `README.md` opdateret med v1.0-kommandoer og flags (bygger på Beta-dokumentation).
* Hvert template-mappe indeholder en kort `README.md` med detaljer om templaten (scripts, strukturer).
* `docs/overview.md`: Visuel introduktion (diagram) over CLI-flow og template-arkitektur.
* Migration guide fra Beta til v1.0.

### 8. Test-suiter

* **Unit tests:** Jest for core-funktioner (parsing, kopiering, placeholder-substitution, HTTP-fetch) - udvider Beta's test-suite.
* **Integration tests:** Kør CLI mod hver template-variant og verificer, at:

  * Strukturen er korrekt
  * Dependencies installerer
  * `project-plan.md` findes og indeholder korrekte projektnavn
  * `.cursor/rules/project-guide.mdc` er korrekt konfigureret
* **End-to-end tests:** Simuler brugerflow med `--plan` fra en offentlig gist-URL.

### 9. Release & versionering

* Tag `v1.0.0` når alle kerne-features er implementeret og testet.
* Publicér CLI på npm under `create-vibe-code-app` (konsistent med Beta-navngivning).
* Opret GitHub Release med changelog.
* Backward compatibility med Beta-konfigurationer.

## Basis fra Beta (allerede implementeret)

### ✅ Core Features fra Beta:
- **Template Selection**: `--template` flag med validation
- **Vercel AI Template**: Komplet template med AI chat funktionalitet
- **Dynamic Template Discovery**: `--list-templates` kommando
- **URL Fetching**: Robust URL fetching med 5s timeout og error handling
- **Enhanced Error Messages**: Brugervenlige fejlmeddelelser
- **CLI Improvements**: Forbedret argument parsing og validation
- **Cursor Integration**: `.cursor/rules/` konfiguration (ikke cursor.yaml)

### ✅ Eksisterende Templates:
- **next**: Next.js + TypeScript + Tailwind CSS
- **vercel-ai**: Next.js + Vercel AI SDK + Chat interface

> Når du implementerer et punkt, tilføj `✅` i begyndelsen af linjen for at tracke fremskridt.

## Udviklingsstrategi

### Fase 1: Template Expansion
- [ ] Implementer `react` template
- [ ] Implementer `node-api` template  
- [ ] Implementer `python-fastapi` template

### Fase 2: CLI Enhancement
- [ ] Tilføj `--package-manager` flag
- [ ] Tilføj `--no-install` flag
- [ ] Tilføj `--git` flag med automatisk commit

### Fase 3: Advanced Features
- [ ] Hooks system implementering
- [ ] Forbedret logging system
- [ ] CI/CD template generation

### Fase 4: Documentation & Testing
- [ ] Komplet test-suite for alle templates
- [ ] Dokumentation update
- [ ] Migration guide

### Fase 5: Release
- [ ] v1.0.0 tag og release
- [ ] npm publish under `create-vibe-code-app`
- [ ] GitHub release med changelog
