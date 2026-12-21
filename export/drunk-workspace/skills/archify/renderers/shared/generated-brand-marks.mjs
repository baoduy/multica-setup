// Multica bundle patch: live caps a skill's supporting files at 8 MB in total, so
// upstream's generated brand marks (Simple Icons data) ship gzipped and base64-encoded
// in generated-brand-marks.gz.b64.
// Regenerate with: gzip -9nc <upstream generated-brand-marks.mjs> | base64 > generated-brand-marks.gz.b64
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';

const b64 = fs.readFileSync(new URL('./generated-brand-marks.gz.b64', import.meta.url), 'utf8');
const m = await import('data:text/javascript;base64,' + gunzipSync(Buffer.from(b64, 'base64')).toString('base64'));

export const { BRAND_MARKS } = m;
