# RootRise Africa Technologies - web app

Verified funding for farmers across Africa. Field agents bring farmers on board without a smartphone, administrators and
government officials review every farmer and project, investors pledge, and every decision is written to a public,
tamper-evident log anchored on a blockchain.

This repo holds the Next.js web app and the `RootRiseAnchor` contract. The API, database and audit log live in
[`rootrise_backend`](https://github.com/Joshua-Coded/rootrise_backend).

## Pages

| Route | Who | What |
| --- | --- | --- |
| `/` | Everyone | Landing page with live platform numbers |
| `/projects`, `/projects/[id]` | Everyone | Approved projects, funding progress, public history; investors pledge here |
| `/verify` | Everyone | Re-checks the whole audit chain and its blockchain anchors |
| `/how-it-works`, `/about` | Everyone | How the platform works, mission and roadmap |
| `/register`, `/login` | Farmers, investors | Self-service accounts |
| `/dashboard` | Investors, farmers | Pledges and payments, or verification and funding requests |
| `/agent` | Field agents | Register farmers with consent, apply and request funding for them |
| `/admin` | Administrators, officials | Verification queue, project decisions, payments, accounts, anchoring |

## Run it locally

Start the backend first (see its README), then:

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

## The anchor contract

`contracts/RootRiseAnchor.sol` stores the head hash of the backend's audit chain at increasing sequence numbers. Only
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
