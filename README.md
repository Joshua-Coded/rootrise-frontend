# Imbuto - web app

Imbuto connects smallholder farmers with capital providers. Extension officers verify every farmer project (land visit
and input plan) before investors can see it. Five stakeholder dashboards: farmers, community agents, extension
officers, investors and ministries. Investors only see verified projects in countries that have launched. Every
decision is written to a public, tamper-evident log that anyone can re-check.

Imbuto Technologies Ltd, Kigali, Rwanda.

This repo holds the Next.js web app and the `ImbutoAnchor` contract. The API, database and audit log live in the
[backend repo](https://github.com/Joshua-Coded/rootrise_backend).

## Pages

| Route | Who | What |
| --- | --- | --- |
| `/` | Everyone | Landing page with live platform numbers |
| `/projects`, `/projects/[id]` | Everyone | Approved projects, funding progress, public history; investors pledge here |
| `/verify` | Everyone | Re-checks the whole audit chain (and its blockchain anchors, when anchoring is on) |
| `/how-it-works`, `/about` | Everyone | How the platform works, mission and roadmap |
| `/register`, `/login` | Farmers, investors | Self-service accounts |
| `/dashboard` | Investors, farmers | Pledges and payments, or verification and funding requests |
| `/agent` | Community agents | Register farmers with consent, apply and request funding for them |
| `/admin` | Administrators, officials | Verification queue, project decisions, payments, accounts, anchoring |

## Not built yet

The landing copy describes the target model. In the code today:

- There is no extension officer role. Administrators verify farmers, and administrators or government officials approve
  projects. There is no land visit or input plan step.
- There is no country launch gating. Investors can see approved projects from every country.
- On-chain anchoring exists but is switched off in production, so the public pages make no blockchain claims while it
  is off.

## Run it locally

Start the backend first (see its README), then:

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

## The anchor contract

`contracts/ImbutoAnchor.sol` stores the head hash of the backend's audit chain at increasing sequence numbers. Only
the publisher (the backend's key) can anchor, anchors are never overwritten, and the owner can replace a compromised
publisher.

```bash
npm test               # contract tests
npm run node           # local chain (separate terminal)
npm run deploy:local   # prints the ANCHOR_* values for the backend .env
```

For Sepolia, set `SEPOLIA_URL`, `PRIVATE_KEY` (owner) and `ANCHOR_PUBLISHER` in `.env`, then `npm run deploy:sepolia`.

## Design

Chakra UI with a custom theme in `src/lib/theme.ts`: Fraunces for headings, Inter for text, and a palette taken from
African hill farms (terrace green, ochre, earth, warm paper).
