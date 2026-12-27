function shadeColor(hex, percent) {
  if (!hex || !hex.startsWith('#')) return '#333333';
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + Math.round(2.55 * percent)));
  return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

function getContrastColor(hex) {
  if (!hex || !hex.startsWith('#')) return '#FFFFFF';
  const num = parseInt(hex.slice(1), 16);
  const r = num >> 16;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 165 ? '#141414' : '#F2F1EC';
}

const MODELS = {
  modelA: { skin: '#C99A7B', hi: '#E0B496', sh: '#A07052', hair: '#1B1816', glasses: true, curls: true, beanie: false },
  modelB: { skin: '#BD8B6C', hi: '#D6A585', sh: '#956649', hair: '#211D1B', glasses: false, curls: false, beanie: false },
  modelC: { skin: '#D8B197', hi: '#ECCBB4', sh: '#AE856B', hair: '#2B2623', glasses: false, curls: false, beanie: true },
  modelD: { skin: '#734A34', hi: '#8E5F47', sh: '#523221', hair: '#151312', glasses: false, curls: false, beanie: false },
};

function renderHeadHTML(m, cx, cy, isBack = false, beanie = false) {
  if (isBack) {
    return `<rect x="${cx - 15}" y="${cy + 22}" width="30" height="28" rx="4" fill="${m.sh}"/>
      <ellipse cx="${cx}" cy="${cy}" rx="28" ry="33" fill="${m.hair}"/>
      ${beanie ? `<path d="M${cx - 29} ${cy + 2} C${cx - 29} ${cy - 38} ${cx + 29} ${cy - 38} ${cx + 29} ${cy + 2} Z" fill="#35373A"/>` : ''}`;
  }
  const hairPath = m.curls
    ? `<path d="M${cx - 29} ${cy - 4} C${cx - 36} ${cy - 38} ${cx - 12} ${cy - 46} ${cx} ${cy - 42} C${cx + 14} ${cy - 47} ${cx + 36} ${cy - 36} ${cx + 29} ${cy - 4} C${cx + 24} ${cy - 18} ${cx + 12} ${cy - 24} ${cx} ${cy - 22} C${cx - 12} ${cy - 24} ${cx - 24} ${cy - 18} ${cx - 29} ${cy - 4} Z" fill="${m.hair}"/>`
    : `<path d="M${cx - 27} ${cy - 6} C${cx - 27} ${cy - 36} ${cx + 27} ${cy - 36} ${cx + 27} ${cy - 6} C${cx + 20} ${cy - 18} ${cx - 20} ${cy - 18} ${cx - 27} ${cy - 6} Z" fill="${m.hair}"/>`;

  const face = `<rect x="${cx - 14}" y="${cy + 20}" width="28" height="32" rx="6" fill="${m.sh}"/>
    <ellipse cx="${cx}" cy="${cy + 24}" rx="14" ry="6" fill="${m.skin}" opacity="0.25"/>
    <ellipse cx="${cx - 26}" cy="${cy + 2}" rx="5" ry="9" fill="${m.sh}"/>
    <ellipse cx="${cx + 26}" cy="${cy + 2}" rx="5" ry="9" fill="${m.sh}"/>
    <path d="M${cx - 25} ${cy - 10} C${cx - 25} ${cy - 30} ${cx + 25} ${cy - 30} ${cx + 25} ${cy - 10} L${cx + 23} ${cy + 12} C${cx + 20} ${cy + 28} ${cx + 10} ${cy + 34} ${cx} ${cy + 34} C${cx - 10} ${cy + 34} ${cx - 20} ${cy + 28} ${cx - 23} ${cy + 12} Z" fill="${m.skin}"/>
    <ellipse cx="${cx - 6}" cy="${cy - 4}" rx="10" ry="12" fill="${m.hi}" opacity="0.28"/>
    <path d="M${cx - 15} ${cy - 5} Q${cx - 9} ${cy - 7} ${cx - 4} ${cy - 5}" stroke="${m.hair}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M${cx + 4} ${cy - 5} Q${cx + 9} ${cy - 7} ${cx + 15} ${cy - 5}" stroke="${m.hair}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${
      m.glasses
        ? `<rect x="${cx - 20}" y="${cy - 2}" width="17" height="9" rx="1.5" fill="#0B0B0C"/><rect x="${cx + 3}" y="${cy - 2}" width="17" height="9" rx="1.5" fill="#0B0B0C"/><line x1="${cx - 3}" y1="${cy + 1}" x2="${cx + 3}" y2="${cy + 1}" stroke="#0B0B0C" stroke-width="2"/><line x1="${cx - 17}" y1="${cy}" x2="${cx - 11}" y2="${cy}" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>`
        : `<ellipse cx="${cx - 9}" cy="${cy + 1}" rx="3" ry="1.8" fill="#1F1916"/><ellipse cx="${cx + 9}" cy="${cy + 1}" rx="3" ry="1.8" fill="#1F1916"/>`
    }
    <path d="M${cx} ${cy + 1} L${cx - 2} ${cy + 14} L${cx + 3} ${cy + 14}" stroke="${m.sh}" stroke-width="1.3" fill="none"/>
    <path d="M${cx - 8} ${cy + 22} Q${cx} ${cy + 24} ${cx + 8} ${cy + 22}" stroke="${m.sh}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

  const hat = beanie || m.beanie
    ? `<g><path d="M${cx - 29} ${cy - 6} C${cx - 29} ${cy - 44} ${cx + 29} ${cy - 44} ${cx + 29} ${cy - 6} Z" fill="#323438"/><rect x="${cx - 30}" y="${cy - 14}" width="60" height="12" rx="3" fill="#232528"/></g>`
    : hairPath;
  return face + hat;
}

function getBackdrop(uid) {
  return `<defs>
    <linearGradient id="bg_${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F6F6F6"/>
      <stop offset="76%" stop-color="#EFEFEF"/>
      <stop offset="100%" stop-color="#E5E5E5"/>
    </linearGradient>
    <pattern id="camo_${uid}" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="#4B503B"/>
      <path d="M0 10 Q15 0 28 14 Q18 26 0 20 Z" fill="#2E3224"/>
      <path d="M22 28 Q34 18 40 30 L40 40 L18 40 Z" fill="#63694F"/>
      <ellipse cx="12" cy="32" rx="8" ry="5" fill="#1F2218"/>
    </pattern>
    <pattern id="waffle_${uid}" width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M0 4 H8 M4 0 V8" stroke="rgba(0,0,0,0.12)" stroke-width="0.9"/>
    </pattern>
  </defs>
  <rect width="360" height="480" fill="url(#bg_${uid})"/>
  <ellipse cx="180" cy="456" rx="92" ry="12" fill="rgba(0,0,0,0.09)"/>`;
}

export function buildFlatLaySVG(product, color) {
  const col = color || product.colors?.[0] || { slug: 'black', hex: '#141414', fam: 'Black' };
  const uid = `fl_${product.slug}_${col.slug}`.replace(/[^a-zA-Z0-9_]/g, '');
  const c = col.camo ? `url(#camo_${uid})` : col.hex;
  const s = shadeColor(col.hex, -22);
  const d = shadeColor(col.hex, -36);
  const isLight = col.fam === 'White';
  const stroke = isLight ? '#CAC8C2' : 'rgba(255,255,255,0.12)';
  const logoInk = getContrastColor(col.hex);
  const defs = `<defs><pattern id="camo_${uid}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#4B503B"/><path d="M0 10 Q15 0 28 14 Q18 26 0 20 Z" fill="#2E3224"/><ellipse cx="26" cy="30" rx="10" ry="6" fill="#63694F"/></pattern></defs>`;

  if (product.type === 'socks') {
    const ink = isLight ? '#1D2D5C' : '#E5E5E5';
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="480" fill="#F4F4F4"/>
      ${[0, 1, 2, 3].map((i) => `<g transform="translate(${82 + i * 44} ${128 + i * 7})"><path d="M0 0 L38 0 L38 176 Q38 202 66 216 Q78 224 72 238 Q60 246 28 232 L0 212 Z" fill="${c}" stroke="${stroke}"/><rect x="0" y="16" width="38" height="3" fill="${ink}" opacity="0.6"/><text x="19" y="64" text-anchor="middle" fill="${ink}" font-size="7.5" font-weight="700" letter-spacing="1.2" transform="rotate(-90 19 64)">GARMENTS</text></g>`).join('')}
    </svg>`;
  }
  if (product.type === 'cap') {
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="480" fill="#F4F4F4"/>
      <ellipse cx="180" cy="302" rx="96" ry="14" fill="rgba(0,0,0,0.08)"/>
      <path d="M84 252 Q180 310 276 252 Q252 290 180 294 Q108 290 84 252 Z" fill="${d}"/>
      <path d="M88 250 C86 154 130 128 180 128 C230 128 274 154 272 250 Z" fill="${c}" stroke="${stroke}"/>
      <path d="M180 128 L180 250" stroke="${s}" stroke-width="1.5" opacity="0.65"/>
      <ellipse cx="180" cy="128" rx="7" ry="4" fill="${s}"/>
      <text x="180" y="212" text-anchor="middle" fill="#EAE8E1" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="48">${product.capEmblem || 'NY'}</text>
    </svg>`;
  }
  if (product.type === 'sneaker') {
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="480" fill="#F4F4F4"/>
      <ellipse cx="180" cy="316" rx="126" ry="12" fill="rgba(0,0,0,0.08)"/>
      <path d="M70 268 Q84 206 134 198 L190 236 L274 254 Q296 260 298 286 L70 286 Z" fill="${c}" stroke="${stroke}"/>
      <line x1="150" y1="212" x2="176" y2="232" stroke="#EBEAE4" stroke-width="5"/>
      <line x1="168" y1="222" x2="194" y2="242" stroke="#EBEAE4" stroke-width="5"/>
      <path d="M66 284 L302 284 L298 310 Q180 316 68 308 Z" fill="#EAE6DC" stroke="#D5D0C5"/>
    </svg>`;
  }
  if (product.type === 'denim') {
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${defs}<rect width="360" height="480" fill="#F4F4F4"/>
      <rect x="114" y="88" width="132" height="24" fill="${s}"/>
      <path d="M114 112 L246 112 L254 402 L198 402 L180 206 L162 402 L106 402 Z" fill="${c}" stroke="${stroke}"/>
      <rect x="126" y="264" width="26" height="12" fill="#F4F4F4"/><rect x="202" y="218" width="22" height="6" fill="#F4F4F4"/>
    </svg>`;
  }
  if (product.type === 'shorts') {
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="480" fill="#F4F4F4"/>
      <rect x="104" y="150" width="152" height="26" fill="${s}"/>
      <path d="M104 176 L256 176 L270 338 L190 338 L180 256 L170 338 L90 338 Z" fill="${c}" stroke="${stroke}"/>
    </svg>`;
  }
  const isHoodie = product.type === 'hoodie';
  const isLong = product.type === 'longsleeve' || product.type === 'henley' || isHoodie || product.type === 'jacket';
  return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${defs}<rect width="360" height="480" fill="#F4F4F4"/>
    ${isHoodie ? `<path d="M134 128 Q180 82 226 128 L214 148 L146 148 Z" fill="${s}" stroke="${stroke}"/>` : ''}
    ${isLong ? `<path d="M106 136 L60 322 L94 330 L126 206 Z" fill="${c}" stroke="${stroke}"/><path d="M254 136 L300 322 L266 330 L234 206 Z" fill="${c}" stroke="${stroke}"/>` : `<path d="M106 136 L58 228 L98 242 L128 190 Z" fill="${c}" stroke="${stroke}"/><path d="M254 136 L302 228 L262 242 L232 190 Z" fill="${c}" stroke="${stroke}"/>`}
    <path d="M106 132 L254 132 L252 356 L108 356 Z" fill="${c}" stroke="${stroke}"/>
    ${product.type === 'jacket' ? `<path d="M136 122 L180 158 L224 122 L214 110 L146 110 Z" fill="#A69B90"/><line x1="180" y1="158" x2="180" y2="356" stroke="${s}" stroke-width="2.5"/>` : `<path d="M148 132 Q180 154 212 132" fill="none" stroke="${s}" stroke-width="5"/>`}
    ${isHoodie ? `<path d="M136 270 L224 270 L236 330 L124 330 Z" fill="${s}" opacity="0.25"/><text x="200" y="200" fill="${logoInk}" font-size="8.5" font-weight="700" letter-spacing="1.4">GARMENTS</text>` : ''}
  </svg>`;
}

export function buildModelSVG(product, color, slideType = 'front') {
  if (slideType === 'flatlay') return buildFlatLaySVG(product, color);
  const col = color || product.colors?.[0] || { slug: 'black', hex: '#141414', fam: 'Black' };
  const uid = `${product.slug}_${col.slug}_${slideType}`.replace(/[^a-zA-Z0-9_]/g, '');
  const m = MODELS[product.model] || MODELS.modelA;
  const base = col.camo ? `url(#camo_${uid})` : col.hex;
  const sh = shadeColor(col.hex, -22);
  const deep = shadeColor(col.hex, -36);
  const isLight = col.fam === 'White';
  const ink = getContrastColor(col.hex);
  const stroke = isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.10)';

  if (slideType === 'detail') {
    const tex =
      product.type === 'longsleeve' || product.type === 'henley'
        ? `<rect width="360" height="480" fill="${base}"/><rect width="360" height="480" fill="url(#waffle_${uid})"/>`
        : `<rect width="360" height="480" fill="${base}"/><path d="M0 120 Q90 100 180 125 T360 115 M0 240 Q100 220 190 250 T360 235 M0 360 Q90 340 180 365 T360 355" stroke="${ink}" stroke-opacity="0.09" stroke-width="2" fill="none"/>`;
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><pattern id="camo_${uid}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#4B503B"/><path d="M0 10 Q15 0 28 14 Q18 26 0 20 Z" fill="#2E3224"/><ellipse cx="26" cy="30" rx="10" ry="6" fill="#63694F"/></pattern><pattern id="waffle_${uid}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 6 H12 M6 0 V12" stroke="${ink}" stroke-opacity="0.16" stroke-width="1"/></pattern></defs>
      ${tex}
      <rect x="92" y="182" width="176" height="86" fill="#0E0E0E" stroke="rgba(255,255,255,0.22)"/>
      <text x="180" y="218" text-anchor="middle" fill="#FFF" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="22" letter-spacing="4">GARMENTS</text>
      <text x="180" y="238" text-anchor="middle" fill="#BDBDBD" font-size="8.5" letter-spacing="2.5">LONDON · ARCHIVE</text>
      <text x="180" y="256" text-anchor="middle" fill="#888" font-size="7.5" letter-spacing="1.4">${String(product.gsm || '').toUpperCase()}</text>
    </svg>`;
  }

  if (product.type === 'cap') {
    const isBack = slideType === 'back';
    const capB = product.capEmblem || 'NY';
    const viewBox = slideType === 'closeup' ? '70 40 220 260' : '0 0 360 480';
    return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      ${getBackdrop(uid)}
      <path d="M72 480 L84 352 Q122 322 180 322 Q238 322 276 352 L288 480 Z" fill="#1E1F22"/>
      <path d="M138 322 Q180 356 222 322" fill="none" stroke="#303236" stroke-width="5"/>
      <rect x="150" y="238" width="60" height="92" rx="14" fill="${m.sh}"/>
      <ellipse cx="122" cy="196" rx="11" ry="20" fill="${m.sh}"/>
      <ellipse cx="238" cy="196" rx="11" ry="20" fill="${m.sh}"/>
      <path d="M126 170 C126 112 234 112 234 170 L230 218 C224 258 202 274 180 274 C158 274 136 258 130 218 Z" fill="${isBack ? m.hair : m.skin}"/>
      ${!isBack ? `<rect x="138" y="184" width="38" height="20" rx="2" fill="#0B0B0C"/><rect x="184" y="184" width="38" height="20" rx="2" fill="#0B0B0C"/><line x1="176" y1="192" x2="184" y2="192" stroke="#0B0B0C" stroke-width="3"/><path d="M162 242 Q180 246 198 242" stroke="${m.sh}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : ''}
      <path d="M112 168 C110 86 144 68 180 68 C216 68 250 86 248 168 Z" fill="${base}" stroke="${stroke}"/>
      <path d="M180 68 L180 168" stroke="${sh}" stroke-width="1.5" opacity="0.65"/>
      <ellipse cx="180" cy="68" rx="8" ry="4.5" fill="${sh}"/>
      ${!isBack ? `<path d="M108 164 Q180 198 252 164 Q238 188 180 194 Q122 188 108 164 Z" fill="${deep}"/><text x="180" y="142" text-anchor="middle" fill="#EAE8E1" font-family="Playfair Display, Georgia, serif" font-weight="700" font-size="38">${capB}</text>` : `<path d="M148 168 Q180 142 212 168 Z" fill="${m.hair}"/><rect x="152" y="156" width="56" height="8" rx="2" fill="${sh}"/>`}
    </svg>`;
  }

  if (product.type === 'sneaker' || product.type === 'socks') {
    const sockColor = product.type === 'socks' ? base : '#F4F3F0';
    const shoeColor = product.type === 'sneaker' ? base : '#1B1B1D';
    const sockInk = getContrastColor(product.type === 'socks' ? col.hex : '#F4F3F0');
    return `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      ${getBackdrop(uid)}
      <rect x="116" y="40" width="44" height="130" fill="${m.skin}"/>
      <rect x="114" y="160" width="48" height="186" fill="${sockColor}" stroke="${stroke}"/>
      <text x="138" y="238" text-anchor="middle" fill="${sockInk}" font-size="11" font-weight="700" letter-spacing="2" transform="rotate(-90 138 238)">GARMENTS</text>
      <path d="M90 368 Q104 334 134 334 L168 358 L178 386 L86 386 Z" fill="${shoeColor}"/>
      <path d="M84 386 L180 386 L178 408 Q130 412 86 408 Z" fill="#EAE6DC" stroke="#CFCAC0"/>
      <rect x="200" y="40" width="44" height="130" fill="${m.skin}"/>
      <rect x="198" y="160" width="48" height="186" fill="${sockColor}" stroke="${stroke}"/>
      <text x="222" y="238" text-anchor="middle" fill="${sockInk}" font-size="11" font-weight="700" letter-spacing="2" transform="rotate(-90 222 238)">GARMENTS</text>
      <path d="M188 358 Q210 334 240 334 L274 368 L278 386 L186 386 Z" fill="${shoeColor}"/>
      <path d="M184 386 L280 386 L278 408 Q232 412 186 408 Z" fill="#EAE6DC" stroke="#CFCAC0"/>
    </svg>`;
  }

  const isBack = slideType === 'back';
  const isBottom = product.type === 'denim' || product.type === 'shorts';
  const isJacket = product.type === 'jacket';
  const isHoodie = product.type === 'hoodie';
  const isLong = product.type === 'longsleeve' || product.type === 'henley' || isHoodie || isJacket;
  const topFill = isBottom ? '#F0EFEA' : base;
  const topShade = isBottom ? '#D7D5CE' : sh;
  const botFill = isBottom ? base : isLight ? '#232426' : '#1E1F22';
  const botShade = isBottom ? sh : '#141517';
  const viewBox = slideType === 'closeup' ? '78 96 204 220' : '0 0 360 480';

  return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    ${getBackdrop(uid)}
    ${renderHeadHTML(m, 180, 62, isBack, product.type === 'beanie')}
    ${
      product.type === 'shorts'
        ? `<rect x="132" y="328" width="38" height="106" fill="${m.skin}"/><rect x="190" y="328" width="38" height="106" fill="${m.skin}"/><path d="M116 258 L244 258 L252 344 L184 344 L180 296 L176 344 L108 344 Z" fill="${botFill}" stroke="${stroke}"/>`
        : `<path d="M116 262 L244 262 L246 432 L190 432 L180 302 L170 432 L114 432 Z" fill="${botFill}" stroke="${stroke}"/><line x1="180" y1="262" x2="180" y2="302" stroke="${botShade}" stroke-width="1.8"/>`
    }
    <path d="M110 430 L170 430 L174 448 L108 448 Z" fill="#1C1C1E"/><path d="M106 446 L176 446 L174 456 L108 456 Z" fill="#EAE6DC"/>
    <path d="M190 430 L250 430 L252 448 L186 448 Z" fill="#1C1C1E"/><path d="M186 446 L254 446 L252 456 L188 456 Z" fill="#EAE6DC"/>
    <ellipse cx="96" cy="${isLong ? 268 : 244}" rx="10" ry="13" fill="${m.skin}"/><ellipse cx="264" cy="${isLong ? 268 : 244}" rx="10" ry="13" fill="${m.skin}"/>
    ${!isLong ? `<rect x="86" y="190" width="20" height="54" rx="8" fill="${m.skin}"/><rect x="254" y="190" width="20" height="54" rx="8" fill="${m.skin}"/>` : ''}
    ${isLong ? `<path d="M112 114 L76 260 L108 266 L128 168 Z" fill="${topFill}" stroke="${stroke}"/><path d="M248 114 L284 260 L252 266 L232 168 Z" fill="${topFill}" stroke="${stroke}"/>` : `<path d="M110 112 L74 196 L108 206 L128 158 Z" fill="${topFill}" stroke="${stroke}"/><path d="M250 112 L286 196 L252 206 L232 158 Z" fill="${topFill}" stroke="${stroke}"/>`}
    <path d="M110 112 Q180 100 250 112 L246 276 L114 276 Z" fill="${topFill}" stroke="${stroke}"/>
    ${product.type === 'henley' || product.type === 'longsleeve' ? `<path d="M110 112 Q180 100 250 112 L246 276 L114 276 Z" fill="url(#waffle_${uid})"/>` : ''}
    ${isHoodie || isJacket ? `<rect x="118" y="274" width="124" height="7" fill="#F4F3F0"/>` : ''}
    ${isHoodie ? `<path d="M138 112 Q180 76 222 112 L212 132 L148 132 Z" fill="${topShade}" stroke="${stroke}"/>` : ''}
    ${isJacket ? `<path d="M142 104 L180 138 L218 104 L208 92 L152 92 Z" fill="#A69B90"/><line x1="180" y1="138" x2="180" y2="276" stroke="${topShade}" stroke-width="2.5"/>` : ''}
    ${!isHoodie && !isJacket ? `<path d="M150 112 Q180 132 210 112" fill="none" stroke="${topShade}" stroke-width="4.5"/>` : ''}
    ${isHoodie && !isBack ? `<path d="M136 218 L224 218 L234 260 L126 260 Z" fill="${topShade}" opacity="0.28"/><text x="206" y="168" fill="${ink}" font-size="7.5" font-weight="700" letter-spacing="1.2">GARMENTS</text>` : ''}
    ${isBack && (isHoodie || product.type === 'tee') ? `<text x="180" y="168" text-anchor="middle" fill="${ink}" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="22" letter-spacing="2" opacity="0.82">GARMENTS</text><text x="180" y="182" text-anchor="middle" fill="${ink}" font-size="8" letter-spacing="2" opacity="0.65">OWNERS CLUB</text>` : ''}
  </svg>`;
}

export default function GarmentSVG({ product, color, slideType = 'front', className = '' }) {
  // If product has a custom uploaded/external image URL, render that photo
  if (product.image) {
    return (
      <img
        src={product.image}
        alt={product.name}
        className={`h-full w-full object-cover object-top ${className}`}
      />
    );
  }
  const markup = slideType === 'flatlay' ? buildFlatLaySVG(product, color) : buildModelSVG(product, color, slideType);
  return (
    <div
      className={`h-full w-full [&>svg]:h-full [&>svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
