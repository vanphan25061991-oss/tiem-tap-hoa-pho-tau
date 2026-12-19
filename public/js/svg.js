// Hand-drawn cartoon SVG art generator (warm #4A2E22 outlines)

const INK = '#4A2E22';

export function renderAvatar(cfg, opts = {}) {
  const {
    gender = 'female',
    skin = '#FDE2C8',
    hair = 'bun',
    hairColor = '#3A2820',
    outfit = 'qipao',
    outfitColor = '#C83E3B',
    apron = 'mint',
    accessory = 'none',
  } = cfg || {};

  const size = opts.size || 96;
  const apronColor =
    apron === 'mint' ? '#2E9F7B' : apron === 'red' ? '#C83E3B' : apron === 'brown' ? '#8A5A3B' : null;

  // Back hair layer (female long/curly/braid/pony only; male curly stays on top!)
  let backHair = '';
  if (gender === 'female') {
    if (hair === 'long') {
      backHair = `<rect x="26" y="34" width="48" height="44" rx="18" fill="${hairColor}" stroke="${INK}" stroke-width="3.2"/>`;
    } else if (hair === 'curly') {
      backHair = `
        <circle cx="29" cy="46" r="10" fill="${hairColor}" stroke="${INK}" stroke-width="3"/>
        <circle cx="71" cy="46" r="10" fill="${hairColor}" stroke="${INK}" stroke-width="3"/>
        <circle cx="31" cy="60" r="9" fill="${hairColor}" stroke="${INK}" stroke-width="3"/>
        <circle cx="69" cy="60" r="9" fill="${hairColor}" stroke="${INK}" stroke-width="3"/>`;
    } else if (hair === 'pony') {
      backHair = `<path d="M68 28 Q86 30 82 56 Q74 52 70 42 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2"/>`;
    } else if (hair === 'braid') {
      backHair = `
        <circle cx="30" cy="58" r="6" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="29" cy="68" r="5" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="70" cy="58" r="6" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="71" cy="68" r="5" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>`;
    }
  }

  // Top hair layer — distinct male vs female silhouettes, all fully covering the head crown (y=19..21)
  let topHair = '';
  if (gender === 'male') {
    if (hair === 'spiky') {
      // Bold spiky anime tufts
      topHair = `
        <path d="M25 43 C24 29 31 18 50 18 C69 18 76 29 75 43 L69 36 L62 40 L54 34 L46 40 L38 34 L31 39 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M28 31 L24 16 L37 23 L45 9 L53 21 L63 10 L69 23 L77 17 L72 32" fill="${hairColor}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (hair === 'part') {
      // Stylish 7/3 side-swept comma bangs
      topHair = `
        <path d="M25 44 A25 25 0 0 1 75 44 L72 37 C63 31 54 30 43 37 C36 41 30 39 25 44 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M38 22 Q44 30 43 37" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    } else if (hair === 'curly') {
      // Fluffy boyish wavy top curls (no feminine long side curls)
      topHair = `
        <path d="M26 42 A24 24 0 0 1 74 42 C66 34 34 34 26 42 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3"/>
        <circle cx="33" cy="27" r="8.5" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="44" cy="21" r="9" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="57" cy="21" r="9" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>
        <circle cx="68" cy="27" r="8.5" fill="${hairColor}" stroke="${INK}" stroke-width="2.8"/>`;
    } else if (hair === 'topknot') {
      // Traditional Chinese warrior/samurai topknot with red tie
      topHair = `
        <path d="M44 19 L41 9 Q50 5 59 9 L56 19 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="43" y="16" width="14" height="4.5" rx="2" fill="#D83232" stroke="${INK}" stroke-width="2"/>
        <path d="M26 41 A24 24 0 0 1 74 41 C65 30 35 30 26 41 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else if (hair === 'neat') {
      // Ultra-clean short buzz cut hugging the skull
      topHair = `<path d="M27 38 A23.5 22 0 0 1 73 38 C64 30 36 30 27 38 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else {
      // 'short' — Classic boyish short textured fringe + sideburns
      topHair = `
        <path d="M25 46 L25 36 A25 24 0 0 1 75 36 L75 46 L70 43 L68 35 L60 40 L52 33 L44 40 L35 34 L31 43 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    }
  } else {
    if (hair === 'bun') {
      topHair = `
        <circle cx="50" cy="14" r="8.8" fill="${hairColor}" stroke="${INK}" stroke-width="3.2"/>
        <line x1="35" y1="14" x2="65" y2="14" stroke="#F2C14E" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M25 45 A25 25 0 0 1 75 45 C67 34 33 34 25 45 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else if (hair === 'double') {
      topHair = `
        <circle cx="27" cy="21" r="8.5" fill="${hairColor}" stroke="${INK}" stroke-width="3.2"/>
        <circle cx="73" cy="21" r="8.5" fill="${hairColor}" stroke="${INK}" stroke-width="3.2"/>
        <path d="M25 45 A25 25 0 0 1 75 45 C67 34 33 34 25 45 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    } else {
      topHair = `<path d="M25 45 A25 25 0 0 1 75 45 C66 34 34 34 25 45 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    }
  }

  // Outfit collar details
  let outfitExtra = '';
  const bodyColor = outfit === 'panda' ? '#FFFFFF' : outfitColor;
  if (outfit === 'qipao' || outfit === 'tang') {
    outfitExtra = `<path d="M40 65 L50 72 L60 65" fill="none" stroke="#F2C14E" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="55" cy="74" r="2" fill="#F2C14E"/>`;
  } else if (outfit === 'hanfu') {
    outfitExtra = `<path d="M36 65 L56 84 M64 65 L48 80" stroke="#FFF8EA" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (outfit === 'kungfu') {
    outfitExtra = `<path d="M42 66 L58 66 M44 73 L56 73" stroke="#FFF8EA" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (outfit === 'panda') {
    outfitExtra = `<circle cx="33" cy="76" r="6" fill="#2E2622"/><circle cx="67" cy="76" r="6" fill="#2E2622"/>`;
  }

  // Apron
  const apronSvg = apronColor
    ? `<rect x="37" y="70" width="26" height="26" rx="4" fill="${apronColor}" stroke="${INK}" stroke-width="3"/>
       <rect x="43" y="77" width="14" height="9" rx="2" fill="#FFF8EA" stroke="${INK}" stroke-width="2.2"/>`
    : '';

  // Accessories
  let accSvg = '';
  if (accessory === 'melon') {
    accSvg = `<path d="M30 25 A20 13 0 0 1 70 25 Z" fill="#C83E3B" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="11" r="3.6" fill="#F2C14E" stroke="${INK}" stroke-width="2.2"/>`;
  } else if (accessory === 'bamboo') {
    accSvg = `<path d="M12 28 L50 8 L88 28 Z" fill="#E6C37A" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="23" y1="23" x2="77" y2="23" stroke="#B88E42" stroke-width="2"/>`;
  } else if (accessory === 'flower') {
    accSvg = `<g transform="translate(69,28)">
      <circle cx="0" cy="-4" r="4" fill="#FF7C8A" stroke="${INK}" stroke-width="2"/>
      <circle cx="4" cy="1" r="4" fill="#FF7C8A" stroke="${INK}" stroke-width="2"/>
      <circle cx="-4" cy="1" r="4" fill="#FF7C8A" stroke="${INK}" stroke-width="2"/>
      <circle cx="0" cy="0" r="2.8" fill="#F2C14E"/>
    </g>`;
  } else if (accessory === 'glasses') {
    accSvg = `<circle cx="41" cy="46" r="6.5" fill="rgba(255,255,255,0.35)" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="59" cy="46" r="6.5" fill="rgba(255,255,255,0.35)" stroke="${INK}" stroke-width="2.6"/>
      <line x1="47.5" y1="46" x2="52.5" y2="46" stroke="${INK}" stroke-width="2.6"/>`;
  } else if (accessory === 'fan') {
    accSvg = `<path d="M72 82 L88 66 A18 18 0 0 1 92 86 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="2.6"/>
      <path d="M72 82 L88 75" stroke="#D83232" stroke-width="2"/>`;
  }

  const blush =
    gender === 'female'
      ? `<ellipse cx="34" cy="51" rx="4.2" ry="2.6" fill="#FF9E9E" opacity="0.75"/><ellipse cx="66" cy="51" rx="4.2" ry="2.6" fill="#FF9E9E" opacity="0.75"/>`
      : `<line x1="36" y1="39.5" x2="45" y2="40.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><line x1="55" y1="40.5" x2="64" y2="39.5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;

  return `<svg viewBox="0 0 100 104" width="${size}" height="${Math.round(size * 1.04)}" class="char-svg" aria-hidden="true">
    ${backHair}
    <!-- Body -->
    <path d="M27 96 L29 73 C29 65 37 63 50 63 C63 63 71 65 71 73 L73 96 Z" fill="${bodyColor}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
    ${outfitExtra}
    ${apronSvg}
    <!-- Head -->
    <circle cx="50" cy="44" r="23" fill="${skin}" stroke="${INK}" stroke-width="3.4"/>
    ${topHair}
    <!-- Face -->
    <circle cx="41" cy="46" r="3" fill="${INK}"/>
    <circle cx="59" cy="46" r="3" fill="${INK}"/>
    ${blush}
    <path d="M44 54 Q50 59 56 54" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    ${accSvg}
  </svg>`;
}

export function renderCat(opts = {}) {
  const size = opts.size || 62;
  const hat = opts.hat !== false;
  return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true">
    <!-- Tail -->
    <path d="M60 62 Q73 56 69 44" fill="none" stroke="#E5A93C" stroke-width="7" stroke-linecap="round"/>
    <path d="M60 62 Q73 56 69 44" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Ears -->
    <path d="M22 33 L19 16 L34 25 Z" fill="#F2B84B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M58 33 L61 16 L46 25 Z" fill="#F2B84B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- Body -->
    <ellipse cx="40" cy="58" rx="22" ry="16" fill="#F2B84B" stroke="${INK}" stroke-width="3"/>
    <!-- Belly -->
    <ellipse cx="40" cy="60" rx="13" ry="9" fill="#FFF4D6"/>
    <!-- Head -->
    <ellipse cx="40" cy="36" rx="21" ry="17" fill="#F2B84B" stroke="${INK}" stroke-width="3"/>
    <!-- Happy eyes -->
    <path d="M28 35 Q32 30 36 35" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M44 35 Q48 30 52 35" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M36 41 Q40 44 44 41" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="25" cy="40" rx="3.2" ry="2" fill="#FF8C8C" opacity="0.7"/>
    <ellipse cx="55" cy="40" rx="3.2" ry="2" fill="#FF8C8C" opacity="0.7"/>
    <!-- Red Collar + Gold Bell -->
    <path d="M24 50 Q40 56 56 50" fill="none" stroke="#D83232" stroke-width="5" stroke-linecap="round"/>
    <circle cx="40" cy="55" r="4.5" fill="#F2C14E" stroke="${INK}" stroke-width="2.2"/>
    ${hat ? `<path d="M23 24 C28 11 52 11 57 24 Z" fill="#D83232" stroke="${INK}" stroke-width="2.8"/>
      <rect x="21" y="21" width="38" height="6" rx="3" fill="#FFF8EA" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="57" cy="14" r="4.2" fill="#FFF8EA" stroke="${INK}" stroke-width="2.2"/>` : ''}
  </svg>`;
}

export function renderVendor(size = 82) {
  return `<svg viewBox="0 0 90 90" width="${size}" height="${size}" aria-hidden="true">
    <path d="M22 86 L26 60 C26 52 64 52 64 60 L68 86 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="3.2"/>
    <path d="M32 60 L32 86 M58 60 L58 86" stroke="#D83232" stroke-width="4"/>
    <circle cx="45" cy="40" r="22" fill="#F4C9A4" stroke="${INK}" stroke-width="3.2"/>
    <ellipse cx="32" cy="45" rx="4" ry="2.5" fill="#FF9E9E" opacity="0.75"/>
    <ellipse cx="58" cy="45" rx="4" ry="2.5" fill="#FF9E9E" opacity="0.75"/>
    <path d="M34 38 Q38 34 41 38" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M49 38 Q52 34 56 38" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M37 46 Q45 43 53 46" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M40 52 Q45 56 50 52" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <!-- Chef / festive cap -->
    <path d="M24 27 C28 11 62 11 66 27 Z" fill="#D83232" stroke="${INK}" stroke-width="3"/>
    <rect x="21" y="23" width="48" height="7" rx="3.5" fill="#FFF8EA" stroke="${INK}" stroke-width="2.6"/>
  </svg>`;
}

export function renderCustomer(cust, opts = {}) {
  const size = opts.size || 72;
  const isThief = !!opts.thief;
  const carrying = opts.carrying || null;
  if (isThief) {
    return `<svg viewBox="0 0 90 96" width="${size}" height="${Math.round(size * 1.06)}" aria-hidden="true">
      <path d="M24 90 L28 62 C28 54 62 54 62 62 L66 90 Z" fill="#353136" stroke="${INK}" stroke-width="3.2"/>
      <line x1="28" y1="70" x2="62" y2="70" stroke="#DDD" stroke-width="3"/>
      <line x1="26" y1="80" x2="64" y2="80" stroke="#DDD" stroke-width="3"/>
      <circle cx="45" cy="40" r="21" fill="#E8C2A2" stroke="${INK}" stroke-width="3.2"/>
      <path d="M24 34 C24 18 66 18 66 34 Z" fill="#2A262B" stroke="${INK}" stroke-width="3"/>
      <rect x="27" y="34" width="36" height="11" rx="5" fill="#2A262B"/>
      <circle cx="37" cy="39.5" r="2.6" fill="#FFF"/>
      <circle cx="53" cy="39.5" r="2.6" fill="#FFF"/>
      <path d="M39 50 Q45 47 51 50" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }

  const baseSvg = renderAvatar(
    {
      gender: cust.id === 'xiaoyu' || cust.id === 'linayi' || cust.id === 'xiaohua' ? 'female' : 'male',
      skin: cust.skin,
      hair: cust.hair,
      hairColor: cust.hairColor,
      outfit: 'tee',
      outfitColor: cust.shirt,
      apron: 'none',
      accessory: cust.hat || 'none',
    },
    { size }
  );

  if (!carrying) return baseSvg;

  return `<div style="position:relative;display:inline-block;">
    ${baseSvg}
    <div style="position:absolute;right:-6px;bottom:4px;width:24px;height:26px;background:#D9A464;border:2.2px solid ${INK};border-radius:4px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(74,46,34,0.2);">
      ${renderItemIcon(carrying, 18)}
    </div>
  </div>`;
}

// ---------- Hand-Drawn Product SVG Icons (80 items) ----------
const ICON_PATHS = {
  // FRUIT
  apple: `<path d="M24 14 C16 14 11 20 11 28 C11 36 16 42 22 42 C23.5 42 24 41 24 41 C24 41 24.5 42 26 42 C32 42 37 36 37 28 C37 20 32 14 24 14 Z" fill="#E04F45" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 14 Q25 8 29 7" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <ellipse cx="29" cy="11" rx="4.5" ry="2.4" transform="rotate(-25 29 11)" fill="#4CAF6A" stroke="${INK}" stroke-width="2"/>
    <path d="M16 22 Q18 19 20 20" fill="none" stroke="#FFF" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>`,

  watermelon: `<path d="M7 21 A17 17 0 0 0 41 21 Z" fill="#3B9C5B" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M10.5 21 A13.5 13.5 0 0 0 37.5 21 Z" fill="#E8534E"/>
    <circle cx="19" cy="26" r="1.4" fill="${INK}"/><circle cx="24" cy="29" r="1.4" fill="${INK}"/><circle cx="29" cy="26" r="1.4" fill="${INK}"/>`,

  banana: `<path d="M12 12 C12 28 24 38 38 35 C34 40 16 41 10 25 C8 19 10 14 12 12 Z" fill="#F5CA3E" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M11 12 L13 9" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,

  orange: `<circle cx="24" cy="26" r="14" fill="#F28C28" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="28" cy="12" rx="4.5" ry="2.3" transform="rotate(-20 28 12)" fill="#4CAF6A" stroke="${INK}" stroke-width="2"/>
    <circle cx="19" cy="22" r="1.5" fill="#FFD28A"/><circle cx="29" cy="30" r="1.3" fill="#D46E13"/>`,

  strawberry: `<path d="M24 41 C16 36 11 26 14 18 C16 14 32 14 34 18 C37 26 32 36 24 41 Z" fill="#E64A5A" stroke="${INK}" stroke-width="2.8"/>
    <path d="M17 16 L24 12 L31 16 L24 19 Z" fill="#4CAF6A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="20" cy="24" r="1.2" fill="#FFE082"/><circle cx="28" cy="24" r="1.2" fill="#FFE082"/><circle cx="24" cy="31" r="1.2" fill="#FFE082"/>`,

  grape: `<path d="M24 8 L24 14" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="19" cy="18" r="5" fill="#8A56AC" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="29" cy="18" r="5" fill="#8A56AC" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="16" cy="26" r="5" fill="#9E6AC2" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="26" r="5" fill="#8A56AC" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="32" cy="26" r="5" fill="#9E6AC2" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="20" cy="34" r="5" fill="#8A56AC" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="28" cy="34" r="5" fill="#8A56AC" stroke="${INK}" stroke-width="2.4"/>`,

  peach: `<path d="M24 14 C15 14 10 21 12 30 C14 37 24 42 24 42 C24 42 34 37 36 30 C38 21 33 14 24 14 Z" fill="#FF9E8A" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 16 Q21 28 24 40" fill="none" stroke="#E06D60" stroke-width="2.2"/>
    <ellipse cx="29" cy="12" rx="4.5" ry="2.4" transform="rotate(-20 29 12)" fill="#4CAF6A" stroke="${INK}" stroke-width="2"/>`,

  pear: `<path d="M24 12 C20 12 19 18 16 23 C12 29 14 40 24 40 C34 40 36 29 32 23 C29 18 28 12 24 12 Z" fill="#C9D94E" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 12 L26 7" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,

  mango: `<path d="M16 14 C24 10 36 16 35 28 C34 38 23 42 16 37 C11 33 10 18 16 14 Z" fill="#F7B32B" stroke="${INK}" stroke-width="2.8"/>
    <path d="M26 14 Q33 19 32 28" fill="none" stroke="#E86A33" stroke-width="3.2" stroke-linecap="round" opacity="0.7"/>`,

  lemon: `<ellipse cx="24" cy="25" rx="15" ry="11" transform="rotate(-20 24 25)" fill="#F9E04B" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="21" cy="22" r="1.4" fill="#FFF"/><circle cx="27" cy="27" r="1.2" fill="#D4B21E"/>`,

  // DRINK
  water: `<rect x="17" y="15" width="14" height="26" rx="4" fill="#CBEAF7" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19.5" y="8" width="9" height="7" rx="2" fill="#4BA3D9" stroke="${INK}" stroke-width="2.4"/>
    <rect x="17" y="23" width="14" height="8" fill="#5CB5E6" stroke="${INK}" stroke-width="2"/>`,

  coffee: `<path d="M11 21 H32 V31 C32 37 27 40 21.5 40 C16 40 11 37 11 31 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="2.8"/>
    <path d="M32 23 H36 C39 23 39 32 36 32 H32" fill="none" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="21.5" cy="21" rx="10.5" ry="3" fill="#6F4228" stroke="${INK}" stroke-width="2.2"/>
    <path d="M17 14 Q19 10 17 8 M24 14 Q26 10 24 8" fill="none" stroke="#A68A7B" stroke-width="2" stroke-linecap="round"/>`,

  milk: `<path d="M14 17 L24 9 L34 17 V40 H14 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="14" y="22" width="20" height="10" fill="#57A773" stroke="${INK}" stroke-width="2"/>
    <line x1="18" y1="27" x2="30" y2="27" stroke="#FFF" stroke-width="2.2" stroke-linecap="round"/>`,

  tea: `<rect x="13" y="13" width="22" height="27" rx="3" fill="#3B8C66" stroke="${INK}" stroke-width="2.8"/>
    <rect x="15" y="9" width="18" height="5" rx="2" fill="#D8A24A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="27" r="6.5" fill="#FFF4D6" stroke="${INK}" stroke-width="2"/>
    <text x="24" y="30" text-anchor="middle" font-size="9" font-weight="900" fill="${INK}">茶</text>`,

  juice: `<rect x="16" y="15" width="16" height="26" rx="4" fill="#FFA93A" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="9" width="10" height="6" rx="2" fill="#4CAF6A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="28" r="5" fill="#FFE082" stroke="${INK}" stroke-width="2"/>`,

  cola: `<path d="M18 14 L15 22 V39 C15 41 33 41 33 39 V22 L30 14 Z" fill="#5A2820" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="9" width="10" height="5" rx="1.5" fill="#D83232" stroke="${INK}" stroke-width="2.2"/>
    <rect x="15" y="23" width="18" height="8" fill="#D83232" stroke="${INK}" stroke-width="2"/>`,

  milktea: `<path d="M14 16 H34 L31 41 H17 Z" fill="#D9A773" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="27" y1="7" x2="24" y2="16" stroke="#D83232" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="20" cy="36" r="2.2" fill="${INK}"/><circle cx="25" cy="37" r="2.2" fill="${INK}"/><circle cx="28" cy="34" r="2.2" fill="${INK}"/>`,

  soymilk: `<path d="M15 15 H33 L30 40 H18 Z" fill="#F8EED3" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="15" rx="9" ry="2.6" fill="#FFF8EA" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="24" cy="28" r="4.5" fill="#E6C26B"/>`,

  yogurt: `<path d="M13 17 H35 L31 39 H17 Z" fill="#FCE4EC" stroke="${INK}" stroke-width="2.6"/>
    <rect x="12" y="13" width="24" height="5" rx="2.5" fill="#F06292" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="24" cy="28" r="4" fill="#F06292"/>`,

  greentea: `<rect x="16" y="14" width="16" height="27" rx="4" fill="#A5D6A7" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="8" width="10" height="6" rx="2" fill="#2E7D32" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="24" cy="27" rx="4" ry="6" fill="#4CAF50" stroke="${INK}" stroke-width="1.8"/>`,

  // VEG
  tomato: `<circle cx="24" cy="27" r="13" fill="#E53935" stroke="${INK}" stroke-width="2.8"/>
    <path d="M18 15 L24 12 L30 15 L24 18 Z" fill="#43A047" stroke="${INK}" stroke-width="2.2"/>`,

  cucumber: `<rect x="18" y="8" width="12" height="32" rx="6" transform="rotate(20 24 24)" fill="#52A447" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="22" cy="19" r="1.3" fill="#2E6B27"/><circle cx="26" cy="27" r="1.3" fill="#2E6B27"/>`,

  potato: `<ellipse cx="24" cy="26" rx="15" ry="11" transform="rotate(-12 24 26)" fill="#C99A5B" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="18" cy="24" r="1.3" fill="${INK}"/><circle cx="28" cy="28" r="1.3" fill="${INK}"/><circle cx="25" cy="21" r="1.2" fill="${INK}"/>`,

  carrot: `<path d="M16 14 L34 16 L20 40 Z" fill="#F27A24" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M24 14 L22 7 M26 14 L31 8" stroke="#43A047" stroke-width="3" stroke-linecap="round"/>`,

  cabbage: `<circle cx="24" cy="27" r="13" fill="#9CCC65" stroke="${INK}" stroke-width="2.8"/>
    <path d="M15 24 Q24 34 33 24 M19 18 Q24 26 29 18" fill="none" stroke="#FFF8EA" stroke-width="2.4" stroke-linecap="round"/>`,

  corn: `<ellipse cx="24" cy="24" rx="8" ry="15" fill="#F7C948" stroke="${INK}" stroke-width="2.6"/>
    <path d="M14 28 Q18 39 24 41 Q30 39 34 28 Q28 34 24 34 Q20 34 14 28 Z" fill="#66BB6A" stroke="${INK}" stroke-width="2.4"/>`,

  onion: `<path d="M24 11 C15 16 11 24 13 33 C15 39 33 39 35 33 C37 24 33 16 24 11 Z" fill="#C98A9E" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 13 Q19 25 24 37 M24 13 Q29 25 24 37" fill="none" stroke="#9C5C72" stroke-width="2"/>`,

  chili: `<path d="M16 14 C14 27 21 38 35 38 C31 32 25 26 24 15 Z" fill="#D83232" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M20 14 Q21 9 25 8" fill="none" stroke="#43A047" stroke-width="2.8" stroke-linecap="round"/>`,

  eggplant: `<path d="M28 13 C20 18 12 27 16 36 C20 42 32 39 35 31 C37 24 33 16 28 13 Z" fill="#7E4B9E" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 14 L30 10 L33 17 Z" fill="#43A047" stroke="${INK}" stroke-width="2.2"/>`,

  pumpkin: `<ellipse cx="24" cy="28" rx="15" ry="12" fill="#E87A24" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="24" cy="28" rx="7" ry="12" fill="#F59436" stroke="${INK}" stroke-width="2.2"/>
    <path d="M24 16 Q25 10 29 10" fill="none" stroke="#43A047" stroke-width="3" stroke-linecap="round"/>`,

  // SNACK
  bread: `<path d="M10 27 C10 17 17 13 24 13 C31 13 38 17 38 27 V36 H10 Z" fill="#E0A156" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <line x1="17" y1="18" x2="21" y2="24" stroke="#A66524" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="25" y1="18" x2="29" y2="24" stroke="#A66524" stroke-width="2.5" stroke-linecap="round"/>`,

  biscuit: `<rect x="11" y="13" width="26" height="24" rx="5" fill="#E8B86B" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="18" cy="20" r="1.8" fill="${INK}"/><circle cx="30" cy="20" r="1.8" fill="${INK}"/>
    <circle cx="18" cy="30" r="1.8" fill="${INK}"/><circle cx="30" cy="30" r="1.8" fill="${INK}"/>`,

  chocolate: `<rect x="12" y="10" width="24" height="30" rx="3" fill="#6D432E" stroke="${INK}" stroke-width="2.6"/>
    <path d="M12 22 H36 V40 H12 Z" fill="#D83232" stroke="${INK}" stroke-width="2.4"/>
    <line x1="24" y1="10" x2="24" y2="22" stroke="${INK}" stroke-width="2"/><line x1="12" y1="16" x2="36" y2="16" stroke="${INK}" stroke-width="2"/>`,

  candy: `<path d="M8 18 L15 24 L8 30 Z M40 18 L33 24 L40 30 Z" fill="#FF7C9C" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="24" cy="24" r="9.5" fill="#FF9EB5" stroke="${INK}" stroke-width="2.8"/>
    <path d="M18 22 Q24 18 30 22" fill="none" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>`,

  chips: `<rect x="12" y="11" width="24" height="28" rx="3" fill="#F2B830" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="24" cy="25" r="7" fill="#FFF4D6" stroke="${INK}" stroke-width="2.2"/>
    <path d="M19 25 Q24 21 29 25" fill="none" stroke="#D83232" stroke-width="2.4"/>`,

  cake: `<path d="M10 24 L36 16 V36 H10 Z" fill="#FFF4D6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M10 24 H36 V29 H10 Z" fill="#FF8DA1"/>
    <circle cx="23" cy="14" r="4" fill="#E53935" stroke="${INK}" stroke-width="2.2"/>`,

  icecream: `<path d="M17 24 L24 41 L31 24 Z" fill="#E6B067" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="24" cy="19" r="9" fill="#FF9EB5" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="24" cy="11" r="3" fill="#D83232" stroke="${INK}" stroke-width="2"/>`,

  baozi: `<path d="M10 33 C10 20 18 14 24 14 C30 14 38 20 38 33 C38 37 10 37 10 33 Z" fill="#FFFDF5" stroke="${INK}" stroke-width="2.8"/>
    <path d="M21 15 L24 20 L27 15" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,

  dumpling: `<path d="M9 30 C9 18 20 14 24 14 C28 14 39 18 39 30 C39 35 9 35 9 30 Z" fill="#FCE7C3" stroke="${INK}" stroke-width="2.8"/>
    <path d="M14 20 Q24 14 34 20" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 2"/>`,

  mooncake: `<circle cx="24" cy="25" r="14" fill="#D98B38" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="24" cy="25" r="9.5" fill="none" stroke="#F6D58E" stroke-width="2"/>
    <text x="24" y="29" text-anchor="middle" font-size="11" font-weight="900" fill="#6E3B10">月</text>`,

  // SPICE
  salt: `<rect x="14" y="13" width="20" height="27" rx="4" fill="#E3F2FD" stroke="${INK}" stroke-width="2.6"/>
    <rect x="14" y="22" width="20" height="9" fill="#42A5F5" stroke="${INK}" stroke-width="2"/>
    <text x="24" y="29.5" text-anchor="middle" font-size="9" font-weight="900" fill="#FFF">盐</text>`,

  sugar: `<rect x="14" y="13" width="20" height="27" rx="4" fill="#FFF8E1" stroke="${INK}" stroke-width="2.6"/>
    <rect x="14" y="22" width="20" height="9" fill="#F48FB1" stroke="${INK}" stroke-width="2"/>
    <text x="24" y="29.5" text-anchor="middle" font-size="9" font-weight="900" fill="#FFF">糖</text>`,

  soysauce: `<path d="M19 14 L15 24 V40 H33 V24 L29 14 Z" fill="#4A2618" stroke="${INK}" stroke-width="2.6"/>
    <rect x="20" y="9" width="8" height="5" fill="#D83232" stroke="${INK}" stroke-width="2.2"/>
    <rect x="17" y="25" width="14" height="9" fill="#F2C14E" stroke="${INK}" stroke-width="1.8"/>`,

  vinegar: `<path d="M19 14 L15 24 V40 H33 V24 L29 14 Z" fill="#6B3A24" stroke="${INK}" stroke-width="2.6"/>
    <rect x="20" y="9" width="8" height="5" fill="#F2C14E" stroke="${INK}" stroke-width="2.2"/>
    <rect x="17" y="25" width="14" height="9" fill="#E8534E" stroke="${INK}" stroke-width="1.8"/>`,

  chilisauce: `<rect x="14" y="16" width="20" height="24" rx="4" fill="#D83232" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="10" width="16" height="6" rx="2" fill="#F2C14E" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="28" r="5" fill="#FFF4D6"/>`,

  oil: `<rect x="13" y="16" width="22" height="24" rx="4" fill="#F7C948" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="9" width="10" height="7" rx="2" fill="#D83232" stroke="${INK}" stroke-width="2.4"/>
    <path d="M24 23 C21 28 21 32 24 32 C27 32 27 28 24 23 Z" fill="#FFF8EA"/>`,

  pepper: `<rect x="16" y="16" width="16" height="24" rx="4" fill="#7D6B5D" stroke="${INK}" stroke-width="2.6"/>
    <rect x="17" y="10" width="14" height="6" rx="2" fill="#CCC" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="21" cy="27" r="1.5" fill="#FFF"/><circle cx="27" cy="27" r="1.5" fill="#FFF"/><circle cx="24" cy="31" r="1.5" fill="#FFF"/>`,

  ginger: `<path d="M12 27 C12 21 18 19 21 21 C22 15 29 14 31 19 C36 18 39 24 35 29 C32 35 14 35 12 27 Z" fill="#DFB06A" stroke="${INK}" stroke-width="2.6"/>`,

  garlic: `<path d="M24 11 C21 17 12 21 12 30 C12 37 36 37 36 30 C36 21 27 17 24 11 Z" fill="#FFF8EE" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 14 V35 M18 22 Q18 32 20 35 M30 22 Q30 32 28 35" fill="none" stroke="#D5C2B0" stroke-width="2"/>`,

  honey: `<rect x="13" y="16" width="22" height="24" rx="6" fill="#F5A623" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="10" width="16" height="6" rx="2" fill="#C97B2E" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="24" cy="28" rx="6" ry="4" fill="#FFF4D6"/>`,

  // DRY
  rice: `<path d="M12 16 H36 L38 39 H10 Z" fill="#F5E6CA" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M15 16 L18 10 H30 L33 16" fill="#E8C99B" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="28" r="6.5" fill="#D83232"/>
    <text x="24" y="31.5" text-anchor="middle" font-size="9" font-weight="900" fill="#FFF">米</text>`,

  noodles: `<rect x="12" y="14" width="24" height="25" rx="4" fill="#F8E2A6" stroke="${INK}" stroke-width="2.6"/>
    <path d="M16 20 Q20 18 24 20 T32 20 M16 26 Q20 24 24 26 T32 26 M16 32 Q20 30 24 32 T32 32" fill="none" stroke="#C98B38" stroke-width="2.4" stroke-linecap="round"/>`,

  egg: `<ellipse cx="19" cy="27" rx="8" ry="11" fill="#FCE5C4" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="30" cy="29" rx="7.5" ry="10" fill="#F7D3A2" stroke="${INK}" stroke-width="2.6"/>`,

  tofu: `<path d="M10 22 L24 14 L38 22 L24 30 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M10 22 V33 L24 41 V30 Z" fill="#F4ECDC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M38 22 V33 L24 41 V30 Z" fill="#E8DCC8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,

  redbean: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#FFF4E6" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="20" cy="24" r="3.5" fill="#9E2A2B"/><circle cx="28" cy="23" r="3.5" fill="#9E2A2B"/><circle cx="24" cy="31" r="3.5" fill="#9E2A2B"/>`,

  peanut: `<path d="M17 15 C12 18 13 24 17 26 C13 29 14 37 21 38 C28 39 33 33 30 27 C34 23 32 14 25 13 C22 12 19 13 17 15 Z" fill="#DFB273" stroke="${INK}" stroke-width="2.8"/>`,

  walnut: `<circle cx="24" cy="25" r="13" fill="#B57B48" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 12 V38 M15 21 Q24 25 33 21 M16 30 Q24 27 32 30" fill="none" stroke="#784A24" stroke-width="2.2"/>`,

  mushroom: `<path d="M10 25 C10 14 38 14 38 25 Z" fill="#8C5A3C" stroke="${INK}" stroke-width="2.8"/>
    <rect x="19" y="25" width="10" height="14" rx="3" fill="#F2DFC4" stroke="${INK}" stroke-width="2.6"/>`,

  seaweed: `<rect x="12" y="12" width="24" height="26" rx="3" fill="#2D4A3E" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="17" width="16" height="16" rx="2" fill="#3E6B58"/>`,

  jujube: `<ellipse cx="20" cy="27" rx="8" ry="10" transform="rotate(-15 20 27)" fill="#A82C2C" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="30" cy="25" rx="7.5" ry="9.5" transform="rotate(15 30 25)" fill="#C43B3B" stroke="${INK}" stroke-width="2.6"/>`,

  // DAILY
  toothbrush: `<line x1="12" y1="38" x2="34" y2="12" stroke="#4BA3D9" stroke-width="5" stroke-linecap="round"/>
    <line x1="12" y1="38" x2="34" y2="12" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="27" y="9" width="9" height="6" rx="1.5" transform="rotate(-48 31 12)" fill="#FFF" stroke="${INK}" stroke-width="2"/>`,

  towel: `<rect x="12" y="13" width="24" height="25" rx="4" fill="#6EC6B5" stroke="${INK}" stroke-width="2.8"/>
    <line x1="12" y1="29" x2="36" y2="29" stroke="#FFF8EA" stroke-width="3.5"/>`,

  soap: `<rect x="10" y="16" width="28" height="18" rx="9" fill="#FFABC2" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="35" cy="12" r="3" fill="#CBEAF7" stroke="${INK}" stroke-width="1.6"/>`,

  tissue: `<rect x="10" y="22" width="28" height="16" rx="3" fill="#7AC4E8" stroke="${INK}" stroke-width="2.6"/>
    <path d="M18 22 C17 14 23 11 26 15 C29 12 32 16 30 22 Z" fill="#FFF" stroke="${INK}" stroke-width="2.4"/>`,

  umbrella: `<path d="M9 25 A15 15 0 0 1 39 25 Z" fill="#E04F45" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 25 V37 C24 40 28 40 29 37" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,

  cup: `<rect x="13" y="16" width="18" height="22" rx="3" fill="#90CAF9" stroke="${INK}" stroke-width="2.6"/>
    <path d="M31 20 H36 C39 20 39 32 36 32 H31" fill="none" stroke="${INK}" stroke-width="2.6"/>`,

  chopsticks: `<line x1="12" y1="38" x2="32" y2="10" stroke="#C98B55" stroke-width="4" stroke-linecap="round"/>
    <line x1="19" y1="39" x2="38" y2="12" stroke="#A66524" stroke-width="4" stroke-linecap="round"/>`,

  bowl: `<path d="M9 21 H39 C39 33 32 38 24 38 C16 38 9 33 9 21 Z" fill="#FFF8EA" stroke="${INK}" stroke-width="2.8"/>
    <path d="M12 26 H36" stroke="#D83232" stroke-width="2.6"/>`,

  battery: `<rect x="15" y="13" width="18" height="27" rx="3" fill="#43A047" stroke="${INK}" stroke-width="2.6"/>
    <rect x="20" y="9" width="8" height="4" rx="1" fill="#CCC" stroke="${INK}" stroke-width="2"/>
    <path d="M25 19 L20 27 H25 L23 34 L29 25 H24 Z" fill="#F9E04B"/>`,

  bag: `<path d="M12 19 H36 L34 40 H14 Z" fill="#E8B86B" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M18 19 C18 11 30 11 30 19" fill="none" stroke="${INK}" stroke-width="2.8"/>`,

  // STATIONERY
  pen: `<path d="M12 36 L17 26 L32 11 L37 16 L22 31 Z" fill="#3C70B5" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M12 36 L17 31" stroke="${INK}" stroke-width="2.6"/>`,

  pencil: `<path d="M12 36 L16 27 L31 12 L36 17 L21 32 Z" fill="#F5CA3E" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="30" y="10" width="7" height="5" transform="rotate(45 33 12)" fill="#FF8DA1" stroke="${INK}" stroke-width="2"/>`,

  notebook: `<rect x="13" y="10" width="23" height="30" rx="3" fill="#4CAF6A" stroke="${INK}" stroke-width="2.6"/>
    <rect x="17" y="16" width="15" height="8" rx="1.5" fill="#FFF8EA" stroke="${INK}" stroke-width="2"/>
    <line x1="13" y1="16" x2="10" y2="16" stroke="${INK}" stroke-width="2.6"/><line x1="13" y1="25" x2="10" y2="25" stroke="${INK}" stroke-width="2.6"/><line x1="13" y1="34" x2="10" y2="34" stroke="${INK}" stroke-width="2.6"/>`,

  eraser: `<rect x="11" y="17" width="26" height="16" rx="3" transform="rotate(-15 24 25)" fill="#FF9EB5" stroke="${INK}" stroke-width="2.6"/>
    <rect x="22" y="14" width="14" height="16" rx="2" transform="rotate(-15 24 25)" fill="#5CB5E6" stroke="${INK}" stroke-width="2.4"/>`,

  ruler: `<rect x="9" y="18" width="30" height="12" rx="2" transform="rotate(-25 24 24)" fill="#F7C948" stroke="${INK}" stroke-width="2.6"/>`,

  scissors: `<circle cx="17" cy="34" r="5" fill="none" stroke="#E04F45" stroke-width="3"/>
    <circle cx="31" cy="34" r="5" fill="none" stroke="#E04F45" stroke-width="3"/>
    <line x1="19" y1="29" x2="31" y2="11" stroke="#90A4AE" stroke-width="3.5" stroke-linecap="round"/>
    <line x1="29" y1="29" x2="17" y2="11" stroke="#90A4AE" stroke-width="3.5" stroke-linecap="round"/>`,

  backpack: `<rect x="12" y="14" width="24" height="26" rx="8" fill="#E05A47" stroke="${INK}" stroke-width="2.8"/>
    <rect x="16" y="25" width="16" height="11" rx="3" fill="#F2C14E" stroke="${INK}" stroke-width="2.2"/>
    <path d="M19 14 C19 8 29 8 29 14" fill="none" stroke="${INK}" stroke-width="2.8"/>`,

  folder: `<path d="M9 14 H20 L24 18 H39 V38 H9 Z" fill="#F5B841" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`,

  tape: `<circle cx="24" cy="25" r="13" fill="#FCE59B" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="24" cy="25" r="6" fill="#FFF8EA" stroke="${INK}" stroke-width="2.4"/>`,

  book: `<rect x="12" y="10" width="24" height="30" rx="3" fill="#3E6599" stroke="${INK}" stroke-width="2.8"/>
    <line x1="17" y1="10" x2="17" y2="40" stroke="#F2C14E" stroke-width="2.6"/>
    <rect x="21" y="17" width="11" height="7" rx="1" fill="#FFF8EA"/>`,

  // EXTRA FRUIT (10)
  pineapple: `<ellipse cx="24" cy="29" rx="11" ry="12" fill="#F2B830" stroke="${INK}" stroke-width="2.6"/>
    <path d="M17 24 L31 34 M31 24 L17 34" stroke="#B87A14" stroke-width="1.8"/>
    <path d="M16 18 L20 10 L24 16 L28 9 L32 18 Z" fill="#43A047" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
  cherry: `<path d="M18 28 Q22 14 26 10 Q28 16 32 28" fill="none" stroke="#43A047" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="17" cy="31" r="7.5" fill="#D82E3F" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="31" cy="32" r="7.5" fill="#C42333" stroke="${INK}" stroke-width="2.6"/>`,
  kiwi: `<ellipse cx="24" cy="25" rx="14" ry="11" fill="#9E7348" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="25" rx="10" ry="7.5" fill="#8BC34A" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="24" cy="25" rx="4" ry="2.8" fill="#E6F4C8"/>`,
  coconut: `<circle cx="24" cy="26" r="14" fill="#7D5236" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="20" cy="22" r="2" fill="${INK}"/><circle cx="27" cy="22" r="2" fill="${INK}"/><circle cx="23.5" cy="27" r="2" fill="${INK}"/>`,
  lychee: `<circle cx="24" cy="26" r="13" fill="#E3546A" stroke="${INK}" stroke-width="2.8"/>
    <circle cx="19" cy="22" r="1.4" fill="#9E2438"/><circle cx="28" cy="23" r="1.4" fill="#9E2438"/><circle cx="24" cy="30" r="1.4" fill="#9E2438"/>`,
  dragonfruit: `<ellipse cx="24" cy="26" rx="12" ry="14" fill="#E0407B" stroke="${INK}" stroke-width="2.6"/>
    <path d="M14 20 L10 14 M34 20 L38 14 M24 12 L24 7" stroke="#57B86A" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="24" cy="27" rx="7" ry="8.5" fill="#FFF8FA"/>`,
  pomelo: `<circle cx="24" cy="27" r="14" fill="#E8D35A" stroke="${INK}" stroke-width="2.8"/>
    <path d="M24 13 L26 9" stroke="#43A047" stroke-width="3" stroke-linecap="round"/>`,
  tangerine: `<circle cx="24" cy="27" r="13" fill="#FF8C24" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="28" cy="13" rx="4" ry="2.2" transform="rotate(-20 28 13)" fill="#4CAF50" stroke="${INK}" stroke-width="2"/>`,
  blueberry: `<circle cx="19" cy="28" r="8" fill="#4A68B8" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="30" cy="25" r="8" fill="#5D7CD0" stroke="${INK}" stroke-width="2.6"/>`,
  avocado: `<path d="M24 10 C17 10 13 21 14 31 C15 38 33 38 34 31 C35 21 31 10 24 10 Z" fill="#5D8C3E" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="28" rx="7" ry="8" fill="#C9E265"/>
    <circle cx="24" cy="30" r="4.5" fill="#8A5A3B" stroke="${INK}" stroke-width="2"/>`,

  // EXTRA DRINK (10)
  blacktea: `<rect x="16" y="14" width="16" height="27" rx="4" fill="#C45335" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="8" width="10" height="6" rx="2" fill="#F2C14E" stroke="${INK}" stroke-width="2.2"/>`,
  soda: `<rect x="15" y="14" width="18" height="26" rx="4" fill="#5CC8E6" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="21" cy="24" r="2.2" fill="#FFF"/><circle cx="27" cy="29" r="2.6" fill="#FFF"/>`,
  orangejuice: `<path d="M15 15 H33 L30 40 H18 Z" fill="#FFA22B" stroke="${INK}" stroke-width="2.6"/>
    <line x1="28" y1="8" x2="25" y2="15" stroke="#4CAF50" stroke-width="3" stroke-linecap="round"/>`,
  mineralwater: `<rect x="17" y="14" width="14" height="27" rx="4" fill="#DCF4FF" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19.5" y="8" width="9" height="6" rx="2" fill="#2196F3" stroke="${INK}" stroke-width="2.2"/>
    <path d="M18 28 Q24 24 30 28" fill="none" stroke="#2196F3" stroke-width="2.2"/>`,
  coconutwater: `<rect x="15" y="13" width="18" height="27" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
    <rect x="15" y="22" width="18" height="10" fill="#2E8B6E" stroke="${INK}" stroke-width="2"/>`,
  lemontea: `<path d="M14 16 H34 L31 40 H17 Z" fill="#D9822B" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="32" cy="16" r="5" fill="#F9E04B" stroke="${INK}" stroke-width="2.2"/>`,
  herbaltea: `<rect x="15" y="13" width="18" height="27" rx="3" fill="#D83232" stroke="${INK}" stroke-width="2.6"/>
    <rect x="17" y="19" width="14" height="14" fill="#F2C14E"/>`,
  hotchoco: `<path d="M12 20 H32 V32 C32 37 27 40 22 40 C17 40 12 37 12 32 Z" fill="#7A4930" stroke="${INK}" stroke-width="2.6"/>
    <path d="M32 23 H36 C39 23 39 32 36 32 H32" fill="none" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="19" cy="18" r="3" fill="#FFF8EA"/><circle cx="25" cy="18" r="3" fill="#FFF8EA"/>`,
  beer: `<rect x="15" y="14" width="18" height="26" rx="3" fill="#F5C03E" stroke="${INK}" stroke-width="2.6"/>
    <rect x="15" y="14" width="18" height="7" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>`,
  oolong: `<rect x="16" y="14" width="16" height="27" rx="4" fill="#B57B3A" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="8" width="10" height="6" rx="2" fill="#4A2E22" stroke="${INK}" stroke-width="2.2"/>`,

  // EXTRA VEG (10)
  broccoli: `<rect x="20" y="27" width="8" height="13" rx="2" fill="#8BC34A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="17" cy="21" r="7" fill="#3B8C47" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="24" cy="17" r="7.5" fill="#4CAF50" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="31" cy="21" r="7" fill="#3B8C47" stroke="${INK}" stroke-width="2.4"/>`,
  spinach: `<path d="M24 39 L24 22 M24 26 C14 24 13 12 24 11 C35 12 34 24 24 26 Z" fill="#3B8C47" stroke="${INK}" stroke-width="2.6"/>`,
  lettuce: `<circle cx="24" cy="26" r="13" fill="#81C784" stroke="${INK}" stroke-width="2.6"/>
    <path d="M15 24 Q24 18 33 24 M17 31 Q24 26 31 31" fill="none" stroke="#E8F5E9" stroke-width="2.2"/>`,
  radish: `<path d="M17 16 H31 L24 40 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M24 16 L20 9 M24 16 L28 9" stroke="#43A047" stroke-width="3" stroke-linecap="round"/>`,
  sweetpotato: `<ellipse cx="24" cy="26" rx="15" ry="9" transform="rotate(-18 24 26)" fill="#B5465D" stroke="${INK}" stroke-width="2.6"/>`,
  celery: `<rect x="17" y="13" width="5" height="27" rx="2" fill="#7CB342" stroke="${INK}" stroke-width="2.2"/>
    <rect x="24" y="11" width="5" height="29" rx="2" fill="#8BC34A" stroke="${INK}" stroke-width="2.2"/>`,
  scallion: `<line x1="15" y1="39" x2="29" y2="10" stroke="#43A047" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="21" y1="40" x2="34" y2="12" stroke="#66BB6A" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="16" cy="38" r="3.5" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>`,
  greenbean: `<path d="M14 14 Q28 24 20 38 M22 12 Q36 22 28 38" fill="none" stroke="#43A047" stroke-width="5" stroke-linecap="round"/>`,
  wintermelon: `<ellipse cx="24" cy="26" rx="15" ry="11" fill="#6AA86D" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="26" rx="10" ry="7" fill="#E8F5E9"/>`,
  bellpepper: `<path d="M14 20 C14 15 34 15 34 20 C36 30 33 38 24 38 C15 38 12 30 14 20 Z" fill="#43A047" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 16 L25 10" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,

  // EXTRA SNACK (10)
  popcorn: `<path d="M14 21 H34 L31 40 H17 Z" fill="#D83232" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="19" cy="18" r="5" fill="#FFF4C2" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="25" cy="15" r="5.5" fill="#FFF4C2" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="30" cy="18" r="5" fill="#FFF4C2" stroke="${INK}" stroke-width="2.2"/>`,
  pudding: `<path d="M13 35 L17 18 H31 L35 35 Z" fill="#F9E076" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M17 18 H31 L30 23 H18 Z" fill="#7A4930"/>`,
  jelly: `<path d="M12 35 C12 20 36 20 36 35 Z" fill="#FF8DA1" stroke="${INK}" stroke-width="2.6"/>`,
  gum: `<rect x="11" y="16" width="26" height="18" rx="4" fill="#6EC6B5" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="21" width="16" height="8" rx="2" fill="#FFF"/>`,
  sunflowerseed: `<rect x="13" y="12" width="22" height="27" rx="4" fill="#E6B85C" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="26" rx="4" ry="7" fill="#3A2820"/>`,
  sausage: `<rect x="18" y="10" width="12" height="28" rx="6" transform="rotate(20 24 24)" fill="#D9534F" stroke="${INK}" stroke-width="2.6"/>`,
  zongzi: `<polygon points="24,11 38,36 10,36" fill="#4E9454" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="16" y1="26" x2="32" y2="26" stroke="#FCE7C3" stroke-width="2.4"/>`,
  tangyuan: `<path d="M10 24 H38 C38 35 31 39 24 39 C17 39 10 35 10 24 Z" fill="#5CA4D6" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="19" cy="22" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="2.2"/>
    <circle cx="29" cy="22" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="2.2"/>`,
  sandwich: `<polygon points="10,34 24,13 38,34" fill="#F2D091" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="14" y1="30" x2="34" y2="30" stroke="#4CAF50" stroke-width="3"/>`,
  donut: `<circle cx="24" cy="25" r="13" fill="#FF9EB5" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="24" cy="25" r="5" fill="#FFF8EA" stroke="${INK}" stroke-width="2.4"/>`,

  // EXTRA SPICE (10)
  ketchup: `<rect x="16" y="15" width="16" height="25" rx="4" fill="#E53935" stroke="${INK}" stroke-width="2.6"/>
    <rect x="20" y="9" width="8" height="6" rx="1.5" fill="#FFF" stroke="${INK}" stroke-width="2.2"/>`,
  oystersauce: `<rect x="16" y="15" width="16" height="25" rx="4" fill="#5D3A24" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="23" width="16" height="8" fill="#D83232"/>`,
  sesameoil: `<rect x="16" y="15" width="16" height="25" rx="4" fill="#D4882A" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="9" width="10" height="6" rx="2" fill="#4A2E22" stroke="${INK}" stroke-width="2.2"/>`,
  staranise: `<polygon points="24,10 28,20 38,24 28,28 24,38 20,28 10,24 20,20" fill="#8A4B2A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
  cinnamon: `<rect x="15" y="11" width="7" height="28" rx="3" transform="rotate(15 18 25)" fill="#9E5A34" stroke="${INK}" stroke-width="2.4"/>
    <rect x="24" y="11" width="7" height="28" rx="3" transform="rotate(-12 27 25)" fill="#854826" stroke="${INK}" stroke-width="2.4"/>`,
  sichuanpepper: `<rect x="13" y="13" width="22" height="26" rx="4" fill="#B53B33" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="20" cy="25" r="2.5" fill="#4A2E22"/><circle cx="28" cy="25" r="2.5" fill="#4A2E22"/><circle cx="24" cy="31" r="2.5" fill="#4A2E22"/>`,
  cookingwine: `<rect x="16" y="15" width="16" height="25" rx="4" fill="#E6BA53" stroke="${INK}" stroke-width="2.6"/>
    <rect x="19" y="9" width="10" height="6" rx="2" fill="#D83232" stroke="${INK}" stroke-width="2.2"/>`,
  peanutbutter: `<rect x="14" y="16" width="20" height="24" rx="4" fill="#C98A46" stroke="${INK}" stroke-width="2.6"/>
    <rect x="16" y="10" width="16" height="6" rx="2" fill="#D83232" stroke="${INK}" stroke-width="2.2"/>`,
  curry: `<rect x="11" y="14" width="26" height="22" rx="3" fill="#E89A24" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="24" cy="25" r="6" fill="#C43A32"/>`,
  jam: `<rect x="14" y="16" width="20" height="24" rx="5" fill="#D84C7F" stroke="${INK}" stroke-width="2.6"/>
    <rect x="15" y="10" width="18" height="6" rx="2" fill="#FFF8EA" stroke="${INK}" stroke-width="2.2"/>`,

  // EXTRA DRY (10)
  mungbean: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#E8F5E9" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="20" cy="24" r="3" fill="#43A047"/><circle cx="28" cy="23" r="3" fill="#43A047"/><circle cx="24" cy="31" r="3" fill="#43A047"/>`,
  soybean: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#FFF8E1" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="20" cy="24" r="3" fill="#E6B84C"/><circle cx="28" cy="23" r="3" fill="#E6B84C"/><circle cx="24" cy="31" r="3" fill="#E6B84C"/>`,
  flour: `<rect x="12" y="13" width="24" height="27" rx="4" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
    <rect x="12" y="23" width="24" height="8" fill="#D8A24A" stroke="${INK}" stroke-width="2"/>`,
  vermicelli: `<rect x="12" y="14" width="24" height="25" rx="4" fill="#E3F2FD" stroke="${INK}" stroke-width="2.6"/>
    <path d="M16 20 H32 M16 26 H32 M16 32 H32" stroke="#90CAF9" stroke-width="2.4" stroke-linecap="round"/>`,
  woodear: `<circle cx="20" cy="25" r="8" fill="#4A3D3A" stroke="${INK}" stroke-width="2.4"/>
    <circle cx="29" cy="27" r="7" fill="#3A2F2D" stroke="${INK}" stroke-width="2.4"/>`,
  goji: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#FFF3E0" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="20" cy="25" rx="3.5" ry="2.2" fill="#E53935"/><ellipse cx="28" cy="24" rx="3.5" ry="2.2" fill="#E53935"/><ellipse cx="24" cy="31" rx="3.5" ry="2.2" fill="#E53935"/>`,
  sesame: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#F5E6CA" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="19" cy="24" r="1.8" fill="#2E2622"/><circle cx="25" cy="22" r="1.8" fill="#2E2622"/><circle cx="29" cy="28" r="1.8" fill="#2E2622"/><circle cx="21" cy="31" r="1.8" fill="#2E2622"/>`,
  almond: `<ellipse cx="20" cy="26" rx="6" ry="10" transform="rotate(-18 20 26)" fill="#C98B4B" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="29" cy="26" rx="6" ry="10" transform="rotate(18 29 26)" fill="#B57536" stroke="${INK}" stroke-width="2.4"/>`,
  raisin: `<rect x="12" y="13" width="24" height="27" rx="5" fill="#F3E5F5" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="20" cy="25" r="3" fill="#6A3E82"/><circle cx="28" cy="24" r="3" fill="#6A3E82"/><circle cx="24" cy="31" r="3" fill="#6A3E82"/>`,
  instantnoodle: `<rect x="10" y="14" width="28" height="22" rx="3" fill="#E8534E" stroke="${INK}" stroke-width="2.6"/>
    <circle cx="24" cy="25" r="6" fill="#F7C948" stroke="${INK}" stroke-width="2"/>`,

  // EXTRA DAILY (10)
  toothpaste: `<polygon points="10,27 32,16 37,24 15,35" fill="#5CB5E6" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`,
  shampoo: `<rect x="15" y="16" width="18" height="24" rx="5" fill="#7AC4A8" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 16 V10 H31" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
  comb: `<rect x="11" y="16" width="26" height="8" rx="3" fill="#E68A5C" stroke="${INK}" stroke-width="2.4"/>
    <path d="M14 24 V34 M19 24 V34 M24 24 V34 M29 24 V34 M34 24 V34" stroke="${INK}" stroke-width="2.4"/>`,
  mirror: `<circle cx="24" cy="21" r="11" fill="#CBEAF7" stroke="${INK}" stroke-width="2.6"/>
    <rect x="21" y="32" width="6" height="9" rx="2" fill="#E88D9C" stroke="${INK}" stroke-width="2.2"/>`,
  slippers: `<ellipse cx="18" cy="25" rx="6" ry="12" fill="#5CA4D6" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="31" cy="25" rx="6" ry="12" fill="#5CA4D6" stroke="${INK}" stroke-width="2.4"/>`,
  mask: `<rect x="11" y="17" width="26" height="16" rx="5" fill="#CBEAF7" stroke="${INK}" stroke-width="2.6"/>
    <path d="M11 21 Q6 25 11 29 M37 21 Q42 25 37 29" fill="none" stroke="${INK}" stroke-width="2.2"/>`,
  candle: `<rect x="19" y="19" width="10" height="21" rx="2" fill="#FFF8EA" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 8 C20 13 21 18 24 18 C27 18 28 13 24 8 Z" fill="#FF9800" stroke="${INK}" stroke-width="2"/>`,
  flashlight: `<rect x="12" y="20" width="18" height="10" rx="2" fill="#5D6A70" stroke="${INK}" stroke-width="2.6"/>
    <polygon points="30,17 37,15 37,35 30,33" fill="#F2C14E" stroke="${INK}" stroke-width="2.4"/>`,
  thermos: `<rect x="17" y="13" width="14" height="27" rx="4" fill="#D8534E" stroke="${INK}" stroke-width="2.6"/>
    <rect x="18" y="8" width="12" height="5" rx="2" fill="#4A2E22"/>`,
  plate: `<ellipse cx="24" cy="26" rx="16" ry="10" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="24" cy="26" rx="10" ry="5.5" fill="none" stroke="#5CA4D6" stroke-width="2"/>`,

  // EXTRA STAT (10)
  dictionary: `<rect x="11" y="10" width="26" height="30" rx="3" fill="#B53B33" stroke="${INK}" stroke-width="2.6"/>
    <text x="24" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="#FCE29C">词</text>`,
  brush: `<line x1="13" y1="38" x2="32" y2="14" stroke="#A66D3E" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M31 15 L37 8 L35 17 Z" fill="#2E2622" stroke="${INK}" stroke-width="1.8"/>`,
  ink: `<rect x="15" y="17" width="18" height="22" rx="4" fill="#2E2A32" stroke="${INK}" stroke-width="2.6"/>
    <rect x="18" y="11" width="12" height="6" rx="2" fill="#5D6A70" stroke="${INK}" stroke-width="2.2"/>`,
  paper: `<rect x="13" y="10" width="22" height="29" rx="2" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
    <line x1="17" y1="18" x2="31" y2="18" stroke="#D5C2B0" stroke-width="2"/><line x1="17" y1="25" x2="31" y2="25" stroke="#D5C2B0" stroke-width="2"/>`,
  envelope: `<rect x="9" y="15" width="30" height="20" rx="3" fill="#FCE7C3" stroke="${INK}" stroke-width="2.6"/>
    <polyline points="10,16 24,26 38,16" fill="none" stroke="${INK}" stroke-width="2.4"/>`,
  stapler: `<path d="M10 31 H38 V35 H10 Z M12 24 L36 18 V24 L12 29 Z" fill="#3E6599" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
  calculator: `<rect x="13" y="10" width="22" height="30" rx="4" fill="#607D8B" stroke="${INK}" stroke-width="2.6"/>
    <rect x="17" y="14" width="14" height="7" rx="1.5" fill="#A5D6A7" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="19" cy="27" r="1.8" fill="#FFF"/><circle cx="24" cy="27" r="1.8" fill="#FFF"/><circle cx="29" cy="27" r="1.8" fill="#FFF"/>
    <circle cx="19" cy="33" r="1.8" fill="#FFF"/><circle cx="24" cy="33" r="1.8" fill="#FFF"/><circle cx="29" cy="33" r="1.8" fill="#F2C14E"/>`,
  pencilcase: `<rect x="9" y="17" width="30" height="16" rx="6" fill="#E88D9C" stroke="${INK}" stroke-width="2.6"/>
    <line x1="11" y1="23" x2="37" y2="23" stroke="${INK}" stroke-width="2"/>`,
  stickynote: `<rect x="12" y="12" width="24" height="24" rx="2" fill="#FFF176" stroke="${INK}" stroke-width="2.6"/>
    <polygon points="28,36 36,28 36,36" fill="#FBC02D"/>`,
  calendar: `<rect x="11" y="13" width="26" height="26" rx="3" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
    <rect x="11" y="13" width="26" height="8" rx="2" fill="#D83232" stroke="${INK}" stroke-width="2.2"/>
    <text x="24" y="33" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">19</text>`,
};

export function renderItemIcon(itemId, size = 40) {
  const inner = ICON_PATHS[itemId] || ICON_PATHS.apple;
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" class="item-svg" aria-hidden="true">${inner}</svg>`;
}
