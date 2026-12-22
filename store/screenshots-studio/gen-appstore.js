/**
 * Namflix — Apple App Store screenshots generator.
 * Uses the native iOS captures (status bar + Dynamic Island kept) inside a
 * clean iPhone frame, on the brand gradient with a Tajawal headline.
 * Output 1290x2796 (accepted for 6.5" / 6.7" / 6.9" iPhone slots). EN + AR.
 */
const sharp = require('sharp');
const fs = require('fs');

const RAW = '/Users/mohamed/Desktop/namflix/namflix-app/store/screens-raw/v104';
const OUTBASE = '/Users/mohamed/Desktop/namflix/namflix-app/store/ios/screenshots/iphone';
const W = 1290, H = 2796;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function stars(n) {
  let s = '', seed = 11;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < n; i++) {
    const x = Math.round(rnd() * W), y = Math.round(rnd() * H * 0.68);
    const r = (rnd() * 1.8 + 0.5).toFixed(1), o = (rnd() * 0.32 + 0.08).toFixed(2);
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#F2C9A6" opacity="${o}"/>`;
  }
  return s;
}

function bgSvg(headline, sub, rtl) {
  const dir = rtl ? ' direction="rtl"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stop-color="#241109"/><stop offset="0.5" stop-color="#140a05"/><stop offset="1" stop-color="#070301"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="60%" r="55%">
        <stop offset="0" stop-color="#C24E1A" stop-opacity="0.30"/><stop offset="1" stop-color="#C24E1A" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${stars(110)}
    <rect width="${W}" height="${H}" fill="url(#glow)"/>
    <text x="${W / 2}" y="300" text-anchor="middle"${dir} font-family="Tajawal" font-weight="700" font-size="98" fill="#F5E9DC" letter-spacing="0.4">${esc(headline)}</text>
    <text x="${W / 2}" y="400" text-anchor="middle"${dir} font-family="Tajawal" font-weight="500" font-size="48" fill="#E0A06A" opacity="0.95">${esc(sub)}</text>
  </svg>`;
}

const APPLE_MASK = __dirname + '/ios17pm-mask.png'; // Apple's exact iPhone 17 Pro Max screen-corner shape
const MASK_W = 1320, MASK_H = 2868;

async function makeSlide({ raw, headline, sub, rtl, out }) {
  const devW = 940;
  const devH = Math.round(devW * (MASK_H / MASK_W)); // match Apple screen aspect
  const screenR = Math.round(devW * 0.141);          // Apple corner radius at this scale

  // round the capture with Apple's real corner shape
  const mask = await sharp(APPLE_MASK).resize(devW, devH).ensureAlpha().toBuffer();
  const screen = await sharp(raw)
    .resize(devW, devH)
    .composite([
      { input: mask, blend: 'dest-in' },
      // Dynamic Island, drawn on every slide (simulator captures don't always include it)
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${devW}" height="${devH}"><rect x="${Math.round(devW * 0.3576)}" y="${Math.round(devW * 0.0318)}" width="${Math.round(devW * 0.2841)}" height="${Math.round(devW * 0.0833)}" rx="${Math.round(devW * 0.0417)}" fill="#000"/></svg>`), left: 0, top: 0 },
    ])
    .png().toBuffer();

  // iPhone 17 Pro Max titanium body: thin black bezel + brushed titanium rail + side buttons
  const BLK = 16, RAIL = 15, BTN = 7;
  const bodyW = devW + (BLK + RAIL) * 2, bodyH = devH + (BLK + RAIL) * 2;
  const bodyR = screenR + BLK + RAIL;
  const fw = bodyW + BTN * 2, fh = bodyH + 4;
  const bx = BTN, by = 0;
  const sLeft = bx + BLK + RAIL, sTop = by + BLK + RAIL;

  const lX = bx - 4, rX = bx + bodyW - BTN + 1, bwid = BTN + 6;
  const btn = (x, y, h) => `<rect x="${x}" y="${(by + bodyH * y).toFixed(0)}" width="${bwid}" height="${h}" rx="3.5" fill="url(#rail)"/>`;

  const frame = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh}">
       <defs>
         <linearGradient id="ti" x1="0" y1="0" x2="1" y2="0">
           <stop offset="0" stop-color="#6f6f77"/><stop offset="0.10" stop-color="#3a3a40"/>
           <stop offset="0.5" stop-color="#26262b"/><stop offset="0.90" stop-color="#3a3a40"/>
           <stop offset="1" stop-color="#6f6f77"/>
         </linearGradient>
         <linearGradient id="rail" x1="0" y1="0" x2="1" y2="0">
           <stop offset="0" stop-color="#7a7a82"/><stop offset="1" stop-color="#2c2c31"/>
         </linearGradient>
       </defs>
       <!-- side buttons: Action + Volume up/down (left), Side + Camera Control (right) -->
       ${btn(lX, 0.150, 46)}
       ${btn(lX, 0.235, 92)}
       ${btn(lX, 0.345, 92)}
       ${btn(rX, 0.205, 118)}
       ${btn(rX, 0.360, 66)}
       <!-- titanium body -->
       <rect x="${bx}" y="${by}" width="${bodyW}" height="${bodyH}" rx="${bodyR}" fill="url(#ti)"/>
       <!-- inner black bezel -->
       <rect x="${bx + RAIL}" y="${by + RAIL}" width="${bodyW - RAIL * 2}" height="${bodyH - RAIL * 2}" rx="${bodyR - RAIL}" fill="#060607"/>
     </svg>`);

  // soft contact shadow under the device
  const shadow = await sharp(Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fw}" height="${fh}"><rect x="10" y="24" width="${fw - 20}" height="${fh - 20}" rx="${bodyR}" fill="#000"/></svg>`))
    .blur(38).png().toBuffer();

  const fx = Math.round((W - fw) / 2), fyTop = 500;
  await sharp(Buffer.from(bgSvg(headline, sub, rtl)))
    .composite([
      { input: shadow, left: fx, top: fyTop + 8, opacity: 0.55 },
      { input: frame, left: fx, top: fyTop },
      { input: screen, left: fx + sLeft, top: fyTop + sTop },
    ])
    .png().toFile(out);
}

const DECKS = {
  en: [
    { raw: 'en-01-home.png',    headline: 'Your journey to sleep',      sub: 'Built to calm you, not grab you', rtl: false },
    { raw: 'en-05-player.png',  headline: 'Sounds that melt insomnia',  sub: 'Layer sounds, let the screen go dark', rtl: false },
    { raw: 'en-02-tools.png',   headline: 'A tool for every night',     sub: 'Breathing, wind-down, a 14-night plan', rtl: false },
    { raw: 'en-03-listen.png',  headline: 'Sleep radio, all night',     sub: 'Rain, shore, fireside, endless calm', rtl: false },
    { raw: 'en-04-methods.png', headline: 'Beat insomnia with evidence', sub: 'Clinically-proven sleep methods', rtl: false },
  ],
  ar: [
    { raw: 'ar-01-home.png',    headline: 'رحلتك إلى النوم',       sub: 'مصمَّمة لتهدّئك، لا لتشدّك', rtl: true },
    { raw: 'ar-05-player.png',  headline: 'أصوات تُذيب الأرق',      sub: 'امزج صوتين، ودَع الشاشة تُظلم', rtl: true },
    { raw: 'ar-02-tools.png',   headline: 'أداة لكل ليلة',          sub: 'تنفّس وتهدئة وبرنامج 14 ليلة', rtl: true },
    { raw: 'ar-03-listen.png',  headline: 'راديو النوم طوال الليل', sub: 'مطر وشاطئ ونار وسكون بلا نهاية', rtl: true },
    { raw: 'ar-04-methods.png', headline: 'علاج الأرق بالأدلّة',    sub: 'أساليب نوم مثبتة علميًا', rtl: true },
  ],
};

(async () => {
  for (const [locale, slides] of Object.entries(DECKS)) {
    const dir = `${OUTBASE}/${locale}`;
    fs.mkdirSync(dir, { recursive: true });
    let i = 1;
    for (const s of slides) {
      await makeSlide({ ...s, raw: `${RAW}/${s.raw}`, out: `${dir}/${String(i).padStart(2, '0')}.png` });
      console.log('wrote', locale, String(i).padStart(2, '0'));
      i++;
    }
  }
  console.log('done →', OUTBASE);
})();
