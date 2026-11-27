// Black Friday deal finder entry (Node 22+, standard library only).
//
// The site lives in app/ next to this file: plain static files a browser can
// open straight from disk, with no build step and no network request at all.
// Every deal in it was found and price-checked by the agent that built this
// entry, at a named store, on 27 November 2026; each deal carries its store
// link, sale price, usual price, discount, check time and source.
//
// This program hands the site in: it copies app/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored make.fun
// library, so the judge can read the screenshots, the first-load files and
// the source outline. vendor/makefun-frontend.ts stays exactly as the kit
// shipped it: the scorer rebuilds the dossier with its own copy and the two
// must match byte for byte.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputRoot, { recursive: true });
cpSync(join(entryRoot, 'app'), join(outputRoot, 'app'), { recursive: true });

const shotsDir = join(outputRoot, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(entryRoot, 'screenshots'))) {
  cpSync(join(entryRoot, 'screenshots'), shotsDir, { recursive: true });
}

// The scorer's caps, mirrored from the kit's gate: at most 4 screenshots and
// 256 KiB each, at most 993 files and 16 MiB under app/.
writeFileSync(
  join(outputRoot, 'dossier.json'),
  buildDossier(outputRoot, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
