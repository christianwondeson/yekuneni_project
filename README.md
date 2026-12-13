# Yekuneni Import and Export PLC

Export catalogue and enquiry platform for **Yekuneni Import and Export PLC** (Addis Ababa, Ethiopia), showcasing Ethiopian spices (black cumin seed, dry ginger, spice blends), washed and unwashed (natural) green coffee beans, and oil seeds (sesame seed, niger seed) with interactive 3D product previews and multilingual support.

## Develop locally

```bash
cp .env.example .env
corepack enable
pnpm install
pnpm dev
```

`.env.example` sets `AUTH_DISABLED=true` as a commented-out option; uncomment it to skip sign-in while developing.

## Project layout

- `app/`: routes, 3D product viewer, and UI components
- `actions/`: operations shared by the UI and the app's assistant
- `server/`: server plugins and the database client
- `drizzle/`: schema and migrations
