// Immagine social 1080x1350 da un JSON (pill, title, items, out) con Playwright (font in scripts/fonts): node scripts/social-img.js f.json
// Solo viola #5B3DF5 e bianco, senza foto né loghi di enti (Antonio, 31/12/2026).
const { chromium } = require('playwright');
const fs = require('fs');
const F = __dirname + '/fonts/node_modules/@fontsource/';
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url('data:font/woff2;base64,${fs.readFileSync(F + file).toString('base64')}') format('woff2')}`;
const css = [
  font('Brico', 'bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2', 800),
  font('Inter', 'inter/files/inter-latin-500-normal.woff2', 500),
  font('Inter', 'inter/files/inter-latin-700-normal.woff2', 700),
].join('\n');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(`<html><head><style>${css}
  body{margin:0;width:1080px;height:1350px;background:#5B3DF5;color:#fff;font-family:Inter;position:relative;overflow:hidden}
  .b1{position:absolute;right:-150px;top:-150px;width:420px;height:420px;border-radius:110px;background:#fff;opacity:.14;transform:rotate(-12deg)}
  .b2{position:absolute;left:-140px;bottom:-190px;width:460px;height:460px;border-radius:110px;background:#fff;opacity:.14;transform:rotate(14deg)}
  .col{position:absolute;left:72px;right:72px;top:76px;bottom:200px;display:flex;flex-direction:column;align-items:flex-start;gap:44px}
  .pill{background:#fff;color:#5B3DF5;font-weight:700;font-size:32px;padding:14px 28px;border-radius:999px}
  h1{margin:0;font-family:Brico;font-weight:800;font-size:100px;line-height:1.02;letter-spacing:-2px;text-wrap:balance}
  ul{width:100%;margin:auto 0 0;padding:0;list-style:none;display:grid;gap:20px}
  li{background:#fff;color:#5B3DF5;border-radius:28px;padding:28px 32px;font-size:40px;font-weight:500;line-height:1.25;display:flex;gap:22px;align-items:flex-start}
  li b{font-weight:700}
  li i{flex:none;width:50px;height:50px;border-radius:16px;background:#5B3DF5;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:700;font-size:30px}
  .brand{position:absolute;right:72px;bottom:64px;display:flex;align-items:center;gap:18px;font-weight:700;font-size:32px;text-align:left}
  .g{width:72px;height:72px;border-radius:20px;background:#fff;color:#5B3DF5;font-family:Brico;font-weight:800;font-size:42px;display:grid;place-items:center}
  .sub{font-weight:500;font-size:26px}
  </style></head><body><div class="b1"></div><div class="b2"></div>
  <div class="col"><span class="pill">${d.pill}</span>
  <h1>${d.title}</h1>
  <ul>${d.items.map(x=>`<li><i>✓</i><span>${x}</span></li>`).join('')}</ul></div>
  <div class="brand"><span class="g">F</span><span>Pratiche Flaiano<br><span class="sub">CAF UNSIC e Patronato ENASC · Vigne Nuove, Roma</span></span></div>
  </body></html>`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: d.out, ...(d.out.endsWith('.png')?{type:'png'}:{type:'jpeg',quality:90}) });
  await b.close();
})();
