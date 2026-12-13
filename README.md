# Yekuneni Import and Export PLC

Web platform for **Yekuneni Import and Export PLC** (Addis Ababa, Ethiopia), presenting Ethiopian export commodities — spices (black cumin seed, dry ginger, spice blends), washed and unwashed (natural) green Arabica coffee beans, and oil seeds (sesame seed, niger seed) — with interactive Three.js 3D product previews, multilingual support, and business enquiry intake.

## Features

- **Export Catalogue & Categories:** Filterable product catalogue, category editorial pages, and individual product detail pages backed by PostgreSQL / PGlite and Drizzle ORM.
- **Interactive 3D Product Viewer (`ProductScene3D`):** Real-time Three.js / React Three Fiber 3D specimens for dry ginger, washed and natural green coffee beans, black cumin seed, sesame seed, niger seed, and spice pods with orbit/zoom/preset camera controls.
- **Multilingual UI (`EN`, `አማ`, `OM`, `ትግ`):** Full client-side localization across English, Amharic, Afaan Oromo, and Tigrinya, including category and product catalogue content.
- **Business Enquiry & Assistant:** Contact/quote request form with international country calling-code validation (client + server Zod validation) and an assistant widget (`ask-assistant`) with typo-tolerant catalogue search.

## Tech Stack

- **Frontend:** React 19, React Router, Tailwind CSS v4, Three.js (`@react-three/fiber`), TanStack React Query
- **Backend & Data:** H3 / Nitro server, Drizzle ORM (`drizzle/schema.ts`), PostgreSQL / PGlite
- **Testing & Tooling:** Vitest, TypeScript, pnpm

## Project Structure

```text
.
├── actions/                  # Server & assistant actions
│   ├── ask-assistant.ts      # Typo-tolerant catalogue & FAQ assistant
│   ├── create-inquiry.ts     # Enquiry submission with E.164 phone validation
│   ├── list-categories.ts    # Category queries
│   ├── list-products.ts      # Product filtering & search
│   ├── get-product.ts        # Single product lookup
│   └── ...
├── app/
│   ├── components/
│   │   ├── layout/Layout.tsx # App shell (Header, Footer, ChatWidget)
│   │   ├── site/             # Header, Footer, ProductCard, ProductScene3D, Photo, UI
│   │   └── ui/               # Reusable UI primitives
│   ├── lib/
│   │   ├── i18n.tsx          # EN / AM / OM / TI translations (UI, categories, products)
│   │   ├── site.ts           # Company name, contact details, navigation config
│   │   └── theme.ts          # Dark/light theme state
│   └── routes/               # App routes
│       ├── _index.tsx        # Home (/)
│       ├── products._index.tsx
│       ├── products.$slug.tsx
│       ├── categories.$slug.tsx
│       ├── about.tsx
│       ├── process.tsx
│       ├── quality.tsx
│       ├── faq.tsx
│       └── contact.tsx
├── drizzle/
│   ├── schema.ts             # categories, products, product_specs, inquiries tables
│   └── migrations/           # SQL migrations (0000–0011)
├── public/images/            # Category, product, and logistics photography
├── server/                   # Database client, auth middleware, server plugins & routes
└── tests/                    # Unit & hook tests
```

## Getting Started

```bash
cp .env.example .env
corepack enable
pnpm install
pnpm db:migrate
pnpm dev
```

The app runs at `http://localhost:8080`.

## Scripts

- `pnpm dev` — Start the development server
- `pnpm build` — Build for production
- `pnpm start` — Start the production server
- `pnpm typecheck` — Run TypeScript typechecking
- `pnpm test` — Run Vitest test suite
- `pnpm db:migrate` — Apply Drizzle SQL migrations
- `pnpm db:generate` — Generate new Drizzle migrations from `drizzle/schema.ts`
