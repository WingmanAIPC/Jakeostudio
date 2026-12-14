# portfolio-refresh screenshots

Screenshots and Lighthouse reports for the `portfolio-refresh` PR. Not site code: this branch only holds review images.

- `before/`: https://jakeo.studio (production) before the change
- `after/`: the `portfolio-refresh` production build (`next build && next start`), preview mode, so TODO notes are visible. `prod-mode-*` shots are the same build with `VERCEL_ENV=production`, where every TODO and unconfirmed line is removed.
- `lighthouse/`: Lighthouse 12.8 mobile reports (JSON + HTML) for `/`, `/work/wingman`, `/work`

`vercel.json` turns off Vercel deployments for this branch.
