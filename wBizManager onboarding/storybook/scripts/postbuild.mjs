// Gives the built Storybook's page a real title and a search description for the artifact.
import { readFileSync, writeFileSync } from 'node:fs';

const file = new URL('../storybook-static/index.html', import.meta.url);
const title = 'wBizManager onboarding flows';
const search = 'A Storybook of two interactive onboarding flows for wBizManager accounting: an Accounting setup checklist and a VAT setup that moves to Settings and back. ' +
  'Pick a scenario in the sidebar or toolbar, then step through animated scenes of the ERP screens with a setup checklist panel, slim progress bar, guide tips and side panel. ' +
  'Also known as a product tour, guided setup or onboarding walkthrough prototype.';
let html = readFileSync(file, 'utf8');
html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>\n  <meta name="claude:search" content="${search}">`);
writeFileSync(file, html);
console.log('titled', title);
