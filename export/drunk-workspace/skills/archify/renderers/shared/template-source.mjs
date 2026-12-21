// Multica bundle patch: upstream assets/template.html exceeds the live 1 MB file
// limit, so it ships gzipped and base64-encoded in assets/template.html.gz.b64.
// Regenerate with: gzip -9nc <upstream assets/template.html> | base64 > assets/template.html.gz.b64
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';

let template;
export function readTemplate() {
  return template ??= gunzipSync(Buffer.from(fs.readFileSync(new URL('../../assets/template.html.gz.b64', import.meta.url), 'utf8'), 'base64')).toString('utf8');
}
