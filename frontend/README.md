# DetectIt Frontend

React + Vite web app for DetectIt. Users paste a link and get a phishing score from 0 to 100, the reasons behind it and what to do next.

## Pages
| Route | Page |
|---|---|
| `/` | Scan link: paste a link, see the score, risk profile, reasons and advice |
| `/guide` | Learn to spot scams: how to read a link and 8 simple checks |
| `/clicked` | Clicked a scam?: step-by-step help for what to do after clicking |

## Run
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Connect the ML API
The app sends each link to the DetectIt API at `http://localhost:8000`. Start the API first, from the project folder:
```bash
uvicorn api.main:app --port 8000
```
The app sends `POST /predict` with `{"url": "..."}` and uses `phishing_probability` from the answer:

```json
{ "url": "...", "phishing_probability": 0.9, "model_probability": 0.26, "is_phishing": true, "known_site": null, "lookalike": {"kind": "brand_other_ending", "brand": "roblox"}, "checks": {"domain": "roblox.com.ml", "on_hosting_service": false, "in_blocklist": false, "domain_age": null, "resolves": true, "certificate": null}, "check_reasons": [], "model": "XGBoost (Version 2)" }
```

- `known_site` (for example `{"domain": "google.com", "name": "Google", "shared_content": true, "rank": null}`): the result shows a note that the link goes to a well-known or popular website (with its Tranco `rank`), and a warning when anyone can share content on that website.
- `lookalike`: the result shows a warning that names the copied brand.
- `checks` and `check_reasons`: the result shows the live website checks (blocklist, website age, HTTPS certificate, online) and how they changed the score.

The request can wait up to 15 seconds, because the live checks contact other servers.

If the API is not reachable (or does not answer in 15 seconds), the app uses a simple demo score made in the browser, and the result says "Demo score".

To use another API address, copy `.env.example` to `.env` and change `VITE_API_URL`. Set it to an empty value to always use the demo score.

## Structure
```
src/
├── components/        header, footer, background model animation, link input
│   └── scan/          score gauge, radar chart, reasons, score bars, advice, address view, known-site, look-alike and live-check cards
├── pages/             ScanPage, GuidePage, ClickedPage
├── lib/               URL features, demo score and report, API client, hooks
├── data/              guide and "clicked a scam" content
└── styles.css
```

## Build
```bash
npm run build
```
The output is in `dist/`.
