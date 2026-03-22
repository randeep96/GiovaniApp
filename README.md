# GiovaniApp

A natural language fabric recommendation engine for Giovani, a premium fabric supplier.

---

## What It Does

Giovani's customers — tailors, designers, boutiques, and trade buyers — describe what they need in plain language ("I need something for a summer wedding"). GiovaniApp translates those descriptions into ranked fabric recommendations from Giovani's catalog, with AI-generated explanations for why each fabric fits and what kind of look it creates.

---

## How It Works

1. **Natural language in** — the user types a free-text description of their need
2. **Claude extracts attributes** — the LLM parses the query into structured fabric attributes (season, occasion, weight range, pattern, colour family, tags)
3. **Catalog is filtered and ranked** — fabrics are scored against the extracted attributes using a weighted match algorithm
4. **Claude explains the matches** — a second LLM call writes a 1–2 sentence explanation and a style note for each top result
5. **Ranked recommendations out** — the UI shows the top 5 fabrics with match scores, specs, and AI commentary

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Styling | Tailwind CSS |
| LLM | Anthropic Claude (`claude-sonnet-4-6`) via `@anthropic-ai/sdk` |
| Catalog | `data/fabrics.json` (imported from CSV/Excel) |
| Language | TypeScript |

---

## Project Structure

```
/app
  layout.tsx              Root layout + Tailwind globals
  page.tsx                Main search UI (client component)
  /api/recommend
    route.ts              POST endpoint: extract → filter → explain → respond

/components
  SearchBar.tsx           Text input + example queries
  FabricCard.tsx          Single recommendation card
  RecommendationList.tsx  List of FabricCards with interpretation banner

/lib
  claude.ts               Anthropic SDK client — extraction and explanation calls
  catalogSearch.ts        Weighted scoring and ranking against fabrics.json

/prompts
  extractAttributes.ts    System prompts and user prompt builders

/data
  fabrics.json            Giovani's fabric catalog

/types
  fabric.ts               Shared TypeScript types (Fabric, FabricQuery, etc.)

/scripts
  import.ts               One-time CSV → fabrics.json converter
```

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set your API key

Copy `.env.local` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_key_here
```

Get a key at [console.anthropic.com](https://console.anthropic.com).

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Importing Your Catalog

If you have a CSV file of Giovani's fabrics, convert it to `data/fabrics.json` using the import script:

```bash
npm run import-catalog -- --input path/to/fabrics.csv
```

**Expected CSV columns** (pipe `|` as separator for array fields):

| Column | Type | Example |
|---|---|---|
| id | string | FAB001 |
| code | string | GV-SLK-001 |
| name | string | Ivory Silk Chiffon |
| composition | string | 100% silk |
| weightGsm | number | 60 |
| season | pipe-separated | spring\|summer |
| occasions | pipe-separated | wedding\|formal |
| pattern | string | plain |
| color | string | ivory |
| colorFamily | string | neutral |
| finish | string (optional) | sheen |
| priceTier | string | luxury |
| inStock | boolean | true |
| tags | pipe-separated | lightweight\|elegant |
| description | string | A fine ivory silk chiffon… |

Valid values:
- **season**: `spring`, `summer`, `autumn`, `winter`, `all`
- **occasions**: `wedding`, `evening`, `business`, `casual`, `beach`, `formal`, `relaxed`
- **pattern**: `plain`, `stripe`, `check`, `herringbone`, `floral`, `jacquard`, `tweed`
- **colorFamily**: `neutral`, `warm`, `cool`, `bright`, `pastel`, `dark`
- **priceTier**: `entry`, `mid`, `premium`, `luxury`

---

## API

### `POST /api/recommend`

**Request body:**
```json
{ "query": "I need something for a summer wedding" }
```

**Response:**
```json
{
  "interpretation": "Lightweight elegant fabric suitable for a warm-weather wedding.",
  "results": [
    {
      "fabric": { ...FabricObject },
      "matchScore": 0.87,
      "explanation": "This ivory silk chiffon is ideal — its light weight and natural sheen suit summer wedding wear perfectly.",
      "styleNote": "Creates a refined, fluid look. Best for unlined garments or relaxed tailoring."
    }
  ]
}
```

---

## Recommendation Scoring

Each fabric is scored against the extracted query attributes:

| Attribute | Weight |
|---|---|
| Occasion match | 3 |
| Season match | 3 |
| Pattern match | 2 |
| Weight GSM in range | 2 |
| Colour family match | 1 |
| Tag matches | 1 each |

The top 5 in-stock fabrics by score are returned.

---

## Phases

| Phase | Status | Scope |
|---|---|---|
| **Phase 1** | ✅ Current | Fabric filtering agent — natural language in, ranked recommendations out |
| **Phase 2** | Planned | Styling concept layer — richer occasion/garment/look guidance |
| **Phase 3** | Planned | Stock integration — live inventory, quantities, substitutes |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |

---

## Verification

After running `npm run dev`:

1. Type **"I need something for a summer wedding"** → should return lightweight, elegant fabrics in neutral/pastel tones
2. Type **"sharp business suit fabric"** → should return structured, darker-tone woolens
3. Type **"light breathable fabric for a beach event"** → should return lightweight, warm-season linens or cottons
4. Each result should show: fabric name, composition, weight, match score, explanation, and style note
5. Check `/api/recommend` in DevTools for the correct JSON shape
