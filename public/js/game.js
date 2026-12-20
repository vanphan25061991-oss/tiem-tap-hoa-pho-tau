import {
  CATEGORIES,
  CREATOR_OPTIONS,
  CUSTOMERS,
  DAY1_STARTER_IDS,
  ITEM_MAP,
  ITEMS,
  LEVELS,
  LICENSE_EXAMS,
  MEASURE_WORDS,
  ORDER_TEMPLATES,
  PET_CARE_QUIZZES,
  PETS,
  ROBOT_TRAINING_SENTENCES,
  ROBOTS,
  SCRATCH_PRIZES,
  STAGES,
  generatePriceOptions,
  priceToChinese,
  qtyToChinese,
} from './data.js?v=16';
import { renderAvatar, renderCat, renderCustomer, renderItemIcon, renderVendor } from './svg.js';
import { sound } from './audio.js?v=13';
import { api } from './api.js';

const LOCAL_KEY = 'pho_tau_lam_giau_v1';

// ---------- Default State ----------
function createDefaultState() {
  return {
    created: false,
    onboardDone: false,
    shopName: '',
    level: 'zero',
    day: 1,
    phase: 'morning', // 'morning' | 'afternoon'
    money: 0,
    rep: 0,
    stars: 3.0,
    stage: 1, // 1 = 小卖部, 2 = 便利店, 3 = 大超市, 4 = 唐人街总店
    guardHired: false,
    pets: [], // owned pet ids
    robots: [], // owned robot ids
    lastPetCareDay: 0,
    lastRobotTrainDay: 0,
    lastClearanceDay: 0,
    cloudBonusClaimed: false,
    avatar: {
      gender: 'female',
      skin: CREATOR_OPTIONS.skins[0],
      hair: 'bun',
      hairColor: CREATOR_OPTIONS.hairColors[0],
      outfit: 'qipao',
      outfitColor: CREATOR_OPTIONS.outfitColors[0],
      apron: 'mint',
      accessory: 'none',
    },
    inventory: {}, // { itemId: qty }
    vocab: {}, // { itemId: { level: 1|2|3, lastDay: number, seenCount: number } }
    soldCounts: {}, // { itemId: count }
    licenses: {}, // { licId: { passed: true, score: number } }
    todayWords: [],
    settings: {
      bgmVol: 0.6,
      sfxVol: 0.85,
      ttsVol: 1.0,
      ttsRate: 0.95,
    },
  };
}

let state = createDefaultState();
let currentUser = null;
let saveSyncTimer = null;
let activeScreen = 'scrOnboard';

// Street navigation state
let playerX = 1010;
let streetWalkTimer = null;
let streetNpcTimer = null;
const BUILDINGS = [
  { id: 'office', x: 340, name: 'Văn phòng Phố Tàu', zh: '商业办公室', sub: 'Thi giấy phép' },
  { id: 'tea', x: 640, name: 'Quán trà', zh: '茶馆', sub: 'Thuê bảo vệ' },
  { id: 'shop', x: 1010, name: 'Tiệm của bạn', zh: '小卖部', sub: 'Vào tiệm' },
  { id: 'market', x: 1470, name: 'Chợ sỉ', zh: '批发市场', sub: 'Nhập hàng' },
  { id: 'pet', x: 1850, name: 'Tiệm thú cưng', zh: '宠物店', sub: 'Mở ở GĐ2', minStage: 2 },
  { id: 'robot', x: 2140, name: 'Tiệm robot', zh: '机器人店', sub: 'Mở ở GĐ3', minStage: 3 },
];

// Market session state
let marketSession = null;
let pickerSelected = [];
let pickerCat = 'all';

// Shop session state
let shopSession = null;
let shopSpeed = 1;
let checkoutTimer = null;
let thiefTimeout = null;

// Gift scratch state
let giftSession = null;

// License exam state
let licCat = 'fruit';
let examSession = null;

// Auth modal mode
let authMode = 'save'; // 'save' | 'restore'
let pendingOtpEmail = '';

// Tutorial state
let tutStep = 0;

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2500);
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function persistState(syncCloud = true) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // ignore quota error
  }
  if (syncCloud && currentUser) {
    clearTimeout(saveSyncTimer);
    saveSyncTimer = setTimeout(async () => {
      try {
        await api.putSave(state);
        updateCloudBadge();
      } catch {
        // retry on next persist
      }
    }, 600);
  }
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return {
        ...createDefaultState(),
        ...parsed,
        avatar: { ...createDefaultState().avatar, ...(parsed.avatar || {}) },
        settings: { ...createDefaultState().settings, ...(parsed.settings || {}) },
      };
    }
  } catch {
    return null;
  }
  return null;
}

function learnWord(itemId, upgrade = false) {
  const rec = state.vocab[itemId];
  if (!rec) {
    state.vocab[itemId] = { level: 1, lastDay: state.day, seenCount: 1 };
  } else {
    rec.seenCount = (rec.seenCount || 1) + 1;
    if (upgrade && rec.lastDay < state.day && rec.level < 3) {
      rec.level += 1;
    }
    rec.lastDay = state.day;
  }
  if (!state.todayWords.includes(itemId)) {
    state.todayWords.push(itemId);
  }
}

// ---------- Responsive Stage Scaling & Snowfall ----------
function updateStageScale() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / 844, vh / 390);
  document.documentElement.style.setProperty('--s', String(Math.max(0.45, Math.min(scale, 2.2))));
}

function initSnow() {
  const canvas = $('snowCanvas');
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const flakes = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2.5,
    vy: 0.25 + Math.random() * 0.5,
    vx: -0.2 + Math.random() * 0.4,
    a: 0.35 + Math.random() * 0.5,
  }));

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.y += f.vy / Math.max(h, 400);
      f.x += f.vx / Math.max(w, 600);
      if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
      if (f.x > 1) f.x = 0;
      if (f.x < 0) f.x = 1;
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ---------- Screen Router & HUD ----------
function showScreen(id) {
  activeScreen = id;
  if (id !== 'scrStreet') stopStreetNpcs();
  document.querySelectorAll('.screen').forEach((el) => el.classList.toggle('active', el.id === id));

  const wrap = $('wrap');
  wrap.className = '';
  if (id === 'scrShop') wrap.classList.add('mode-shop');
  else if (id === 'scrCreator') wrap.classList.add('mode-creator');
  else if (id === 'scrLicence') wrap.classList.add('mode-licence');
  else if (id === 'scrLedger' || id === 'scrGift') wrap.classList.add('mode-ledger');

  const showHud = ['scrStreet', 'scrMarket', 'scrShop'].includes(id);
  $('hud').classList.toggle('hidden', !showHud);
  $('hudShopClock').classList.toggle('hidden', id !== 'scrShop');
  $('btnShopSpeed').classList.toggle('hidden', id !== 'scrShop');

  updateHud();
}

function updateHud() {
  $('hudMoney').textContent = `¥${state.money}`;
  $('hudDay').textContent = `第${state.day}天`;
  $('hudWords').textContent = `${Object.keys(state.vocab).length} từ`;
  $('hudStars').textContent = `★ ${state.stars.toFixed(1)}`;
  updateCloudBadge();
  updateStageWidget();
}

function updateCloudBadge() {
  const lbl = $('hudCloudLabel');
  if (currentUser) {
    const short = currentUser.email.split('@')[0].slice(0, 10);
    lbl.textContent = `✓ ${short}`;
  } else {
    lbl.textContent = 'Lưu tiệm';
  }
}

function hasPetBuff(key) {
  return (state.pets || []).some((id) => PETS.find((p) => p.id === id)?.buffKey === key);
}

function hasRobotBuff(key) {
  return (state.robots || []).some((id) => ROBOTS.find((r) => r.id === id)?.buffKey === key);
}

function updateStageWidget() {
  const cur = STAGES.find((s) => s.stage === state.stage) || STAGES[0];
  $('stageName').textContent = `${cur.zh} · Lv.${cur.stage}`;
  $('stageCode').textContent = `GĐ${cur.stage}`;

  if (!cur.nextRep) {
    $('stageFill').style.width = '100%';
    $('stageSub').textContent = '🏆 Đại gia Phố Tàu · Cấp tối đa!';
    return;
  }

  const pct = Math.min(100, Math.round((state.rep / cur.nextRep) * 100));
  $('stageFill').style.width = `${pct}%`;
  $('stageSub').textContent =
    state.rep >= cur.nextRep && state.money >= cur.nextMoney
      ? `✨ Đủ điều kiện! Bấm lên ${cur.nextZh}`
      : `Uy tín ${state.rep}/${cur.nextRep} · lên ${cur.nextZh}`;
}

// ---------- Screen 1: Welcome / Onboard ----------
function renderOnboardVisuals() {
  $('onboardBg').innerHTML = `
    <svg viewBox="0 0 1280 390" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
      <!-- Twinkling string lights -->
      <path d="M0 32 Q320 62 640 34 T1280 34" fill="none" stroke="#4A2E22" stroke-width="2.4"/>
      ${[60,150,240,330,420,510,600,690,780,870,960,1050,1140,1220]
        .map((x, idx) => {
          const colors = ['#E8534E', '#F2C14E', '#57B894', '#5CA4D6'];
          const y = 38 + Math.sin(idx * 0.7) * 10;
          return `<circle class="bulb" cx="${x}" cy="${y}" r="7" fill="${colors[idx % 4]}" stroke="#4A2E22" stroke-width="2.2"/>`;
        })
        .join('')}
      <!-- Stylized Street Buildings -->
      <rect x="40" y="130" width="190" height="190" fill="#F2E2C4" stroke="#4A2E22" stroke-width="4"/>
      <rect x="28" y="110" width="214" height="32" rx="6" fill="#2E8B6E" stroke="#4A2E22" stroke-width="4"/>
      <rect x="260" y="112" width="160" height="208" fill="#E8D2AE" stroke="#4A2E22" stroke-width="4"/>
      <polygon points="246,114 340,76 434,114" fill="#C43A32" stroke="#4A2E22" stroke-width="4"/>
      <rect x="440" y="96" width="400" height="224" fill="#F7E8CC" stroke="#4A2E22" stroke-width="4"/>
      <polygon points="414,104 452,66 828,66 866,104" fill="#4E8382" stroke="#4A2E22" stroke-width="4"/>
      <rect x="866" y="116" width="210" height="204" fill="#EDD8B5" stroke="#4A2E22" stroke-width="4"/>
      <rect x="854" y="98" width="234" height="24" fill="#C98B55" stroke="#4A2E22" stroke-width="4"/>
      <rect x="1100" y="130" width="160" height="190" fill="#F2E2C4" stroke="#4A2E22" stroke-width="4"/>
      <!-- Road -->
      <rect x="0" y="318" width="1280" height="72" fill="#B69364" stroke="#4A2E22" stroke-width="4"/>
      <line x1="0" y1="354" x2="1280" y2="354" stroke="#FFF8EA" stroke-width="4" stroke-dasharray="28 32" opacity="0.7"/>
    </svg>`;

  $('onboardArt').innerHTML = `
    <div style="position:relative;width:205px;height:185px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;">
      <svg viewBox="0 0 210 155" width="204" height="150" style="position:absolute;top:6px;">
        <rect x="22" y="42" width="166" height="106" fill="#FFFDF8" stroke="#4A2E22" stroke-width="4"/>
        <polygon points="10,44 24,14 186,14 200,44" fill="#53898A" stroke="#4A2E22" stroke-width="4" stroke-linejoin="round"/>
        <rect x="52" y="54" width="106" height="32" rx="6" fill="#D83232" stroke="#4A2E22" stroke-width="3.2"/>
        <text x="105" y="76" text-anchor="middle" fill="#FCE29C" font-size="18" font-weight="900" class="zh">小卖部</text>
        <rect x="84" y="96" width="42" height="52" fill="#CBEAF7" stroke="#4A2E22" stroke-width="3.2"/>
      </svg>
      <div style="display:flex;align-items:flex-end;gap:14px;position:relative;z-index:2;margin-bottom:4px;">
        ${renderAvatar(state.avatar, { size: 70 })}
        ${renderCat({ size: 62 })}
      </div>
    </div>`;

  $('btnStartNew').textContent = state.onboardDone ? 'Vào tiệm chơi tiếp ▶' : 'Chơi ngay ▶';
}

// ---------- Screen 2: Character Creator ----------
let creatorTab = 'face';

function openCreator() {
  showScreen('scrCreator');
  renderCreator();
}

function renderCreator() {
  $('creatorAvatarPreview').innerHTML = renderAvatar(state.avatar, { size: 112 });
  $('creatorCatPreview').innerHTML = renderCat({ size: 52 });

  const hairList = CREATOR_OPTIONS.hairStyles[state.avatar.gender];
  const hairObj = hairList.find((h) => h.id === state.avatar.hair) || hairList[0];
  const outfitObj = CREATOR_OPTIONS.outfits.find((o) => o.id === state.avatar.outfit) || CREATOR_OPTIONS.outfits[0];
  $('creatorCaption').textContent = `${hairObj.vi} · ${outfitObj.vi}`;

  document.querySelectorAll('.gender-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.gender === state.avatar.gender);
  });
  document.querySelectorAll('[data-ctab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.ctab === creatorTab);
  });

  const body = $('creatorBody');
  if (creatorTab === 'face') {
    body.innerHTML = `
      <div>
        <div class="opt-label">Màu da</div>
        <div class="swatch-row">
          ${CREATOR_OPTIONS.skins
            .map(
              (c) =>
                `<button type="button" class="swatch ${state.avatar.skin === c ? 'active' : ''}" style="background:${c}" data-skin="${c}"></button>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <div class="opt-label">Kiểu tóc</div>
        <div class="choice-grid">
          ${hairList
            .map(
              (h) =>
                `<button type="button" class="choice-pill ${state.avatar.hair === h.id ? 'active' : ''}" data-hair="${h.id}">
                  <span class="hz zh">${h.hz}</span><span class="vi">${h.vi}</span>
                </button>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <div class="opt-label">Màu tóc</div>
        <div class="swatch-row">
          ${CREATOR_OPTIONS.hairColors
            .map(
              (c) =>
                `<button type="button" class="swatch ${state.avatar.hairColor === c ? 'active' : ''}" style="background:${c}" data-hcolor="${c}"></button>`
            )
            .join('')}
        </div>
      </div>`;
  } else if (creatorTab === 'outfit') {
    body.innerHTML = `
      <div>
        <div class="opt-label">Trang phục</div>
        <div class="choice-grid">
          ${CREATOR_OPTIONS.outfits
            .map(
              (o) =>
                `<button type="button" class="choice-pill ${state.avatar.outfit === o.id ? 'active' : ''}" data-outfit="${o.id}">
                  <span class="hz zh">${o.hz}</span><span class="vi">${o.vi}</span>
                </button>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <div class="opt-label">Màu áo</div>
        <div class="swatch-row">
          ${CREATOR_OPTIONS.outfitColors
            .map(
              (c) =>
                `<button type="button" class="swatch ${state.avatar.outfitColor === c ? 'active' : ''}" style="background:${c}" data-ocolor="${c}"></button>`
            )
            .join('')}
        </div>
      </div>
      <div>
        <div class="opt-label">Tạp dề</div>
        <div class="choice-grid" style="grid-template-columns:repeat(4,1fr);">
          ${CREATOR_OPTIONS.aprons
            .map(
              (a) =>
                `<button type="button" class="choice-pill ${state.avatar.apron === a.id ? 'active' : ''}" data-apron="${a.id}">
                  <span class="hz">${a.vi}</span>
                </button>`
            )
            .join('')}
        </div>
      </div>`;
  } else {
    body.innerHTML = `
      <div>
        <div class="opt-label">Phụ kiện (chạm để nghe phát âm tiếng Trung 🔊)</div>
        <div class="choice-grid">
          ${CREATOR_OPTIONS.accessories
            .map(
              (a) =>
                `<button type="button" class="choice-pill ${state.avatar.accessory === a.id ? 'active' : ''}" data-acc="${a.id}" data-speak="${a.hz}">
                  <span class="hz zh">${a.hz}</span><span class="vi">${a.vi}</span>
                </button>`
            )
            .join('')}
        </div>
      </div>`;
  }

  body.querySelectorAll('[data-skin]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.skin = b.dataset.skin; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-hair]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.hair = b.dataset.hair; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-hcolor]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.hairColor = b.dataset.hcolor; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-outfit]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.outfit = b.dataset.outfit; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-ocolor]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.outfitColor = b.dataset.ocolor; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-apron]').forEach((b) =>
    b.addEventListener('click', () => { state.avatar.apron = b.dataset.apron; sound.play('click'); renderCreator(); })
  );
  body.querySelectorAll('[data-acc]').forEach((b) =>
    b.addEventListener('click', () => {
      state.avatar.accessory = b.dataset.acc;
      sound.play('click');
      if (b.dataset.acc !== 'none') sound.speak(b.dataset.speak);
      renderCreator();
    })
  );
}

function randomizeCreator() {
  const g = Math.random() < 0.5 ? 'female' : 'male';
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  state.avatar = {
    gender: g,
    skin: pick(CREATOR_OPTIONS.skins),
    hair: pick(CREATOR_OPTIONS.hairStyles[g]).id,
    hairColor: pick(CREATOR_OPTIONS.hairColors),
    outfit: pick(CREATOR_OPTIONS.outfits).id,
    outfitColor: pick(CREATOR_OPTIONS.outfitColors),
    apron: pick(CREATOR_OPTIONS.aprons).id,
    accessory: pick(CREATOR_OPTIONS.accessories).id,
  };
  sound.play('click');
  renderCreator();
}

// ---------- Screen 3: Chinatown Street & Onboarding ----------
function openStreet(targetX = null) {
  showScreen('scrStreet');
  if (typeof targetX === 'number') playerX = targetX;
  renderStreet();

  if (!state.onboardDone) {
    startCatOnboarding(1);
  } else {
    updateStreetGuide();
  }
}

function renderStreet() {
  const shopSign = state.shopName || 'Tiệm của bạn';
  const stageInfo = STAGES.find((s) => s.stage === state.stage) || STAGES[0];
  const stageZh = stageInfo.zh;

  $('streetBuildings').innerHTML = `
    <!-- String Lights Across Street -->
    <svg viewBox="0 0 2400 70" width="2400" height="70" style="position:absolute;top:24px;left:0;pointer-events:none;z-index:1;">
      <path d="M0 14 Q300 48 600 18 T1200 18 T1800 18 T2400 18" fill="none" stroke="#4A2E22" stroke-width="2.4"/>
      ${Array.from({ length: 30 }, (_, i) => {
        const x = 40 + i * 80;
        const y = 24 + Math.sin(i * 0.8) * 11;
        const col = ['#E8534E', '#F2C14E', '#57B894', '#5CA4D6'][i % 4];
        return `<circle class="bulb" cx="${x}" cy="${y}" r="6.5" fill="${col}" stroke="#4A2E22" stroke-width="2.2"/>`;
      }).join('')}
    </svg>

    <!-- 1. Văn phòng Phố Tàu -->
    <div class="building" data-bid="office" style="left:210px;width:260px;height:184px;">
      <div class="b-tag mint">📋 Giấy phép · 办公室</div>
      <svg viewBox="0 0 260 184" width="260" height="184">
        <rect x="16" y="34" width="228" height="148" fill="#F2E4C8" stroke="#4A2E22" stroke-width="4"/>
        <rect x="6" y="16" width="248" height="28" rx="6" fill="#2A8A6C" stroke="#4A2E22" stroke-width="4"/>
        <rect x="64" y="48" width="132" height="32" rx="6" fill="#FFF8EA" stroke="#4A2E22" stroke-width="3"/>
        <text x="130" y="69" text-anchor="middle" font-size="14" font-weight="900" fill="#4A2E22" class="zh">商业办公室</text>
        <rect x="40" y="102" width="52" height="42" fill="#CBEAF7" stroke="#4A2E22" stroke-width="3"/>
        <rect x="168" y="102" width="52" height="42" fill="#CBEAF7" stroke="#4A2E22" stroke-width="3"/>
        <rect x="106" y="96" width="48" height="86" fill="#7AB3A0" stroke="#4A2E22" stroke-width="3.2"/>
      </svg>
    </div>

    <!-- 2. Quán trà 茶馆 -->
    <div class="building" data-bid="tea" style="left:530px;width:220px;height:178px;">
      <div class="b-tag">${state.guardHired ? '🛡 Anh Hổ đang trực' : '🍵 Quán trà · Thuê bảo vệ'}</div>
      <svg viewBox="0 0 220 178" width="220" height="178">
        <rect x="16" y="42" width="188" height="134" fill="#EBD3AC" stroke="#4A2E22" stroke-width="4"/>
        <polygon points="4,46 28,12 192,12 216,46" fill="#B53B33" stroke="#4A2E22" stroke-width="4" stroke-linejoin="round"/>
        <rect x="66" y="54" width="88" height="30" rx="6" fill="#4A2E22"/>
        <text x="110" y="75" text-anchor="middle" font-size="17" font-weight="900" fill="#F2C14E" class="zh">茶馆</text>
        <rect x="82" y="98" width="56" height="78" fill="#A66E43" stroke="#4A2E22" stroke-width="3.2"/>
      </svg>
    </div>

    <!-- 3. Tiệm của bạn (Centerpiece!) -->
    <div class="building" data-bid="shop" style="left:820px;width:380px;height:212px;">
      <div class="b-tag ${state.phase === 'afternoon' ? 'btn-pulse' : 'mint'}">
        ${state.phase === 'afternoon' ? '🔔 Mở cửa bán hàng!' : '🏪 Vào tiệm'}
      </div>
      <svg viewBox="0 0 380 212" width="380" height="212">
        <!-- Main wall -->
        <rect x="26" y="56" width="328" height="154" fill="#FFF7E4" stroke="#4A2E22" stroke-width="4"/>
        <!-- Pillars -->
        <rect x="26" y="56" width="16" height="154" fill="#C43A32" stroke="#4A2E22" stroke-width="3.2"/>
        <rect x="338" y="56" width="16" height="154" fill="#C43A32" stroke="#4A2E22" stroke-width="3.2"/>
        <!-- Roof -->
        <polygon points="8,62 34,20 346,20 372,62" fill="${state.stage >= 2 ? '#2B8A6E' : '#518687'}" stroke="#4A2E22" stroke-width="4" stroke-linejoin="round"/>
        <!-- Dynamic Shop Nameplate -->
        <rect x="112" y="24" width="156" height="28" rx="8" fill="#8A5A3B" stroke="#4A2E22" stroke-width="3"/>
        <text x="190" y="43" text-anchor="middle" font-size="13" font-weight="800" fill="#FFF8EA">${shopSign}</text>
        <!-- Chinese Red Signboard -->
        <rect x="116" y="66" width="148" height="38" rx="7" fill="#D83232" stroke="#4A2E22" stroke-width="3.4"/>
        <rect x="121" y="71" width="138" height="28" rx="4" fill="none" stroke="#F2C14E" stroke-width="2"/>
        <text x="190" y="92" text-anchor="middle" font-size="22" font-weight="900" fill="#FCE29C" class="brush">${stageZh}</text>
        <!-- Lanterns -->
        <g style="transform-origin:70px 62px;animation:swing 3s ease-in-out infinite;">
          <ellipse cx="70" cy="82" rx="14" ry="16" fill="#D83232" stroke="#4A2E22" stroke-width="3"/>
          <line x1="70" y1="98" x2="70" y2="108" stroke="#F2C14E" stroke-width="3"/>
        </g>
        <g style="transform-origin:310px 62px;animation:swing 3s ease-in-out infinite 0.8s;">
          <ellipse cx="310" cy="82" rx="14" ry="16" fill="#D83232" stroke="#4A2E22" stroke-width="3"/>
          <line x1="310" y1="98" x2="310" y2="108" stroke="#F2C14E" stroke-width="3"/>
        </g>
        <!-- Door + Windows -->
        <rect x="150" y="116" width="80" height="94" fill="#CBEAF7" stroke="#4A2E22" stroke-width="3.5"/>
        <circle cx="190" cy="144" r="14" fill="#3B9C5B" stroke="#4A2E22" stroke-width="2.5"/>
        <circle cx="190" cy="144" r="6" fill="#CBEAF7" stroke="#4A2E22" stroke-width="2"/>
        <rect x="54" y="122" width="82" height="54" fill="#F2D7A4" stroke="#4A2E22" stroke-width="3"/>
        <rect x="244" y="122" width="82" height="54" fill="#F2D7A4" stroke="#4A2E22" stroke-width="3"/>
        <!-- Mini Fruit Crate -->
        <polygon points="244,180 330,180 322,208 252,208" fill="#A66D3E" stroke="#4A2E22" stroke-width="3"/>
        <circle cx="270" cy="176" r="9" fill="#E04F45" stroke="#4A2E22" stroke-width="2.4"/>
        <circle cx="290" cy="176" r="9" fill="#F28C28" stroke="#4A2E22" stroke-width="2.4"/>
        <path d="M300 176 A10 10 0 0 0 320 176 Z" fill="#3B9C5B" stroke="#4A2E22" stroke-width="2.4"/>
      </svg>
    </div>

    <!-- 4. Chợ sỉ 批发市场 -->
    <div class="building" data-bid="market" style="left:1320px;width:300px;height:186px;">
      <div class="b-tag ${state.phase === 'morning' ? 'btn-pulse' : ''}">🛒 Chợ sỉ · 批发市场</div>
      <svg viewBox="0 0 300 186" width="300" height="186">
        <rect x="16" y="48" width="268" height="136" fill="#F6E2BE" stroke="#4A2E22" stroke-width="4"/>
        <!-- Striped Awning -->
        <path d="M8 50 L22 18 H278 L292 50 Z" fill="#D83232" stroke="#4A2E22" stroke-width="4" stroke-linejoin="round"/>
        ${[42,98,154,210].map((x) => `<rect x="${x}" y="20" width="28" height="28" fill="#FFF8EA"/>`).join('')}
        <rect x="70" y="60" width="160" height="34" rx="6" fill="#D83232" stroke="#4A2E22" stroke-width="3.2"/>
        <text x="150" y="84" text-anchor="middle" font-size="20" fill="#FCE29C" class="brush">批发市场</text>
        <!-- Crates -->
        <rect x="38" y="128" width="66" height="54" fill="#B87D4B" stroke="#4A2E22" stroke-width="3"/>
        <rect x="116" y="128" width="68" height="54" fill="#B87D4B" stroke="#4A2E22" stroke-width="3"/>
        <rect x="196" y="128" width="66" height="54" fill="#B87D4B" stroke="#4A2E22" stroke-width="3"/>
      </svg>
    </div>

    <!-- 5. Tiệm thú cưng (Stage 2) -->
    <div class="building" data-bid="pet" style="left:1740px;width:220px;height:168px;opacity:${state.stage >= 2 ? 1 : 0.72};">
      <div class="b-tag ${state.stage >= 2 ? 'mint' : 'locked'}">${state.stage >= 2 ? '🐾 Tiệm thú cưng' : '🔒 Mở ở GĐ2'}</div>
      <svg viewBox="0 0 220 168" width="220" height="168">
        <rect x="16" y="36" width="188" height="130" fill="#FCE4D6" stroke="#4A2E22" stroke-width="4"/>
        <rect x="8" y="16" width="204" height="26" rx="6" fill="#E68A5C" stroke="#4A2E22" stroke-width="4"/>
        <text x="110" y="74" text-anchor="middle" font-size="18" font-weight="900" fill="#4A2E22" class="zh">宠物店</text>
        <rect x="76" y="94" width="68" height="72" fill="#FFF8EA" stroke="#4A2E22" stroke-width="3"/>
      </svg>
    </div>

    <!-- 6. Tiệm robot (Stage 3) -->
    <div class="building" data-bid="robot" style="left:2030px;width:220px;height:168px;opacity:${state.stage >= 3 ? 1 : 0.72};">
      <div class="b-tag ${state.stage >= 3 ? 'mint' : 'locked'}">${state.stage >= 3 ? '🤖 Tiệm robot' : '🔒 Mở ở GĐ3'}</div>
      <svg viewBox="0 0 220 168" width="220" height="168">
        <rect x="16" y="36" width="188" height="130" fill="#DCECF5" stroke="#4A2E22" stroke-width="4"/>
        <rect x="8" y="16" width="204" height="26" rx="6" fill="#4E7EA3" stroke="#4A2E22" stroke-width="4"/>
        <text x="110" y="74" text-anchor="middle" font-size="18" font-weight="900" fill="#4A2E22" class="zh">机器人店</text>
        <rect x="76" y="94" width="68" height="72" fill="#FFF8EA" stroke="#4A2E22" stroke-width="3"/>
      </svg>
    </div>
  `;

  $('streetCat').innerHTML = renderCat({ size: 58 });
  $('streetPlayer').innerHTML = renderAvatar(state.avatar, { size: 78 });

  $('streetBuildings')
    .querySelectorAll('.building')
    .forEach((el) => {
      el.addEventListener('click', () => {
        const b = BUILDINGS.find((x) => x.id === el.dataset.bid);
        if (b) walkToBuilding(b);
      });
    });

  syncStreetCamera();
  startStreetNpcs();
}

function stopStreetNpcs() {
  if (streetNpcTimer) {
    clearInterval(streetNpcTimer);
    streetNpcTimer = null;
  }
}

function startStreetNpcs() {
  stopStreetNpcs();
  const container = $('streetNpcs');
  if (!container) return;

  const npcs = [
    { cust: CUSTOMERS[0], minX: 380, maxX: 980, x: 520, dir: 1 },
    { cust: CUSTOMERS[1], minX: 760, maxX: 1480, x: 1180, dir: -1 },
    { cust: CUSTOMERS[2], minX: 980, maxX: 1750, x: 1420, dir: 1 },
    { cust: CUSTOMERS[3], minX: 280, maxX: 880, x: 760, dir: -1 },
  ];

  container.innerHTML = '';
  const els = npcs.map((n, i) => {
    const el = document.createElement('div');
    el.className = 'street-npc';
    el.style.left = `${n.x}px`;
    el.style.bottom = `${64 + (i % 2) * 14}px`;
    el.innerHTML = renderCustomer(n.cust, { size: 62 });
    container.appendChild(el);
    return el;
  });

  const stepWalk = () => {
    npcs.forEach((n, i) => {
      n.x = n.dir > 0 ? n.maxX : n.minX;
      n.dir *= -1;
      els[i].style.left = `${n.x}px`;
    });
  };

  requestAnimationFrame(() => {
    void container.offsetWidth;
    stepWalk();
  });
  streetNpcTimer = setInterval(stepWalk, 5600);
}

function syncStreetCamera() {
  const player = $('streetPlayer');
  player.style.left = `${playerX}px`;
  // Center playerX at x=422 in the 844px stage
  const camOffset = 422 - playerX;
  $('streetWorld').style.transform = `translateX(${camOffset}px)`;
}

function walkToBuilding(b) {
  if (!state.onboardDone) return;
  sound.play('click');
  const player = $('streetPlayer');
  player.classList.add('walking');
  playerX = b.x;
  syncStreetCamera();

  clearTimeout(streetWalkTimer);
  streetWalkTimer = setTimeout(() => {
    player.classList.remove('walking');
    enterBuilding(b.id);
  }, 460);
}

function walkDelta(dx) {
  if (!state.onboardDone) return;
  playerX = Math.max(260, Math.min(2180, playerX + dx));
  const player = $('streetPlayer');
  player.classList.add('walking');
  syncStreetCamera();
  clearTimeout(streetWalkTimer);
  streetWalkTimer = setTimeout(() => player.classList.remove('walking'), 320);
}

function enterBuilding(id) {
  if (id === 'market') {
    // Allow going to market anytime (morning for 3 new words + restock, or afternoon to restock old items!)
    openMarket();
  } else if (id === 'shop') {
    const totalStock = Object.values(state.inventory).reduce((a, b) => a + b, 0);
    if (state.phase === 'morning' && totalStock === 0) {
      showToast('Kệ hàng đang trống! Đi sang Chợ sỉ nhập hàng trước nhé.');
      return;
    }
    openShop();
  } else if (id === 'office') {
    openLicence();
  } else if (id === 'tea') {
    openTeaModal();
  } else if (id === 'pet') {
    openPetShop('adopt');
  } else if (id === 'robot') {
    openRobotShop('buy');
  }
}

function updateStreetGuide() {
  const guide = $('streetGuide');
  if (!state.onboardDone) {
    guide.classList.add('hidden');
    return;
  }
  guide.classList.remove('hidden');
  const pendingLic = LICENSE_EXAMS.find(
    (e) => e.id !== 'lic6' && state.day >= e.unlockDay && !state.licenses[e.id]?.passed
  );
  if (state.phase === 'morning' && pendingLic) {
    $('guideArrow').textContent = '←';
    $('guideTitle').textContent = 'Văn phòng · thi Giấy phép';
    $('guideSub').textContent = `Thi "${pendingLic.title}" (10 câu) để mở khoá nhập hàng mới!`;
    guide.onclick = () => walkToBuilding(BUILDINGS.find((b) => b.id === 'office'));
  } else if (state.phase === 'morning') {
    $('guideArrow').textContent = '→';
    $('guideTitle').textContent = 'Chợ sỉ 批发市场';
    $('guideSub').textContent = `Sáng ngày ${state.day} · nhập hàng & học từ mới · chạm để đi`;
    guide.onclick = () => walkToBuilding(BUILDINGS.find((b) => b.id === 'market'));
  } else {
    $('guideArrow').textContent = '🏪';
    $('guideTitle').textContent = `Vào ${state.shopName || 'tiệm của bạn'}`;
    $('guideSub').textContent = 'Hàng đã lên kệ · mở cửa đón khách chiều ngay!';
    guide.onclick = () => walkToBuilding(BUILDINGS.find((b) => b.id === 'shop'));
  }
}

// ---------- Mèo Thần Tài Guided Onboarding ----------
function startCatOnboarding(step) {
  const overlay = $('catTalk');
  overlay.classList.remove('hidden');
  $('catDialogSvg').innerHTML = renderCat({ size: 84 });

  if (step === 1) {
    $('catMsg').innerHTML =
      'Meo~ Chào chủ tiệm mới! Mình là <strong>Nguyên Bảo</strong> (Mèo Thần Tài). Trước tiên, đặt tên cho tiệm tạp hoá của bạn để treo biển hiệu nhé!';
    $('catActions').innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <input type="text" id="shopNameInput" class="cat-input" maxlength="20" placeholder="VD: Tiệm Minh Anh" value="${state.shopName || ''}" />
        <button type="button" class="btn btn-mint" id="btnConfirmShopName">Treo biển ▶</button>
      </div>`;
    $('shopNameInput').focus();
    const submitName = () => {
      const val = $('shopNameInput').value.trim() || 'Tiệm Phố Tàu';
      state.shopName = val;
      sound.play('stamp');
      renderStreet();
      startCatOnboarding(2);
    };
    $('btnConfirmShopName').onclick = submitName;
    $('shopNameInput').onkeydown = (e) => { if (e.key === 'Enter') submitName(); };
  } else if (step === 2) {
    $('catMsg').innerHTML =
      `Biển hiệu <strong>"${state.shopName}"</strong> đẹp quá! Tặng bạn phong bao lì xì khai trương <strong style="color:#D83232;">开业红包 +¥400</strong> làm vốn đi chợ sỉ buổi sáng!`;
    $('catActions').innerHTML = `<button type="button" class="btn btn-orange" id="btnClaimRedEnv">🧧 Nhận lì xì ¥400</button>`;
    $('btnClaimRedEnv').onclick = () => {
      state.money = 400;
      sound.play('coin');
      updateHud();
      startCatOnboarding(3);
    };
  } else if (step === 3) {
    $('catMsg').innerHTML = 'Bạn đang ở mức tiếng Trung nào? Nguyên Bảo sẽ chỉnh độ khó & gợi ý Pinyin cho vừa sức!';
    $('catActions').innerHTML = `
      <div class="level-grid">
        ${LEVELS.map(
          (l) => `
          <button type="button" class="level-card" data-lvl="${l.id}">
            <strong>${l.title}</strong>
            <span>${l.desc}</span>
          </button>`
        ).join('')}
      </div>`;
    $('catActions')
      .querySelectorAll('[data-lvl]')
      .forEach((btn) => {
        btn.onclick = () => {
          state.level = btn.dataset.lvl;
          state.onboardDone = true;
          state.created = true;
          state.phase = 'morning';
          sound.play('fanfare');
          overlay.classList.add('hidden');
          persistState();
          updateStreetGuide();
          showToast('Khai trương thuận lợi! Chạm vào Chợ sỉ để nhập mẻ hàng đầu tiên nhé!');
        };
      });
  }
}

// ---------- Screen 4: Wholesale Market (Max 3 New Words + Up to 50 Old-Item Bulk Restock) ----------
const MAX_NEW_PER_TRIP = 3;
const MAX_RESTOCK_PER_TRIP = 50;

function openMarket() {
  showScreen('scrMarket');
  $('vendorSvg').innerHTML = renderVendor(58);
  $('marketReceipt').classList.add('hidden');

  if (state.day === 1 && Object.keys(state.vocab).length === 0) {
    $('marketPicker').classList.add('hidden');
    $('marketWorkArea').classList.remove('hidden');
    startMarketFlow(DAY1_STARTER_IDS, []);
  } else {
    $('marketWorkArea').classList.add('hidden');
    $('marketPicker').classList.remove('hidden');
    // Keep low-stock old items pre-selected, leave NEW words at 0/3 so player chooses manually!
    const hasEmptyOld = Object.keys(state.vocab).some((id) => (state.inventory[id] || 0) <= 1);
    pickerCat = state.phase !== 'morning' ? 'restock' : hasEmptyOld ? 'restock' : 'all';
    pickerSelected = getInitialOldRestockPicks();
    renderPicker();
  }
}

function isCategoryUnlocked(cat) {
  if (!cat) return false;
  if (cat.reqLicense) return !!state.licenses[cat.reqLicense]?.passed;
  return cat.unlockDay <= state.day;
}

function getUnlockedItems() {
  const unlockedCats = new Set(CATEGORIES.filter((c) => isCategoryUnlocked(c)).map((c) => c.id));
  return ITEMS.filter((i) => unlockedCats.has(i.cat));
}

function getInitialOldRestockPicks() {
  return ITEMS
    .filter((i) => state.vocab[i.id] && (state.inventory[i.id] || 0) <= 1)
    .sort((a, b) => (state.inventory[a.id] || 0) - (state.inventory[b.id] || 0))
    .slice(0, 10)
    .map((i) => i.id);
}

function selectAllLowOldItems() {
  const existingNew = pickerSelected.filter((id) => !state.vocab[id]).slice(0, MAX_NEW_PER_TRIP);
  const lowOld = ITEMS.filter((i) => state.vocab[i.id] && (state.inventory[i.id] || 0) <= 2)
    .sort((a, b) => (state.inventory[a.id] || 0) - (state.inventory[b.id] || 0))
    .slice(0, MAX_RESTOCK_PER_TRIP)
    .map((i) => i.id);
  if (lowOld.length === 0) {
    // If all old items have > 2 stock, select all learned items (up to 50) so user can top up freely!
    const allOld = ITEMS.filter((i) => !!state.vocab[i.id])
      .sort((a, b) => (state.inventory[a.id] || 0) - (state.inventory[b.id] || 0))
      .slice(0, MAX_RESTOCK_PER_TRIP)
      .map((i) => i.id);
    if (allOld.length === 0) {
      showToast('Bạn chưa có món cũ nào để nhập bù!');
      return pickerSelected;
    }
    showToast(`Đã chọn tất cả ${allOld.length} món cũ để nhập thêm!`);
    return [...allOld, ...existingNew];
  }
  showToast(`Đã chọn ${lowOld.length} món cũ sắp hết hàng (tồn ≤ 2)!`);
  return [...lowOld, ...existingNew];
}

function suggestMarketItems() {
  const pool = getUnlockedItems();
  const unseen = pool.filter((i) => !state.vocab[i.id]);
  const lowOld = pool
    .filter((i) => state.vocab[i.id] && (state.inventory[i.id] || 0) <= 2)
    .sort((a, b) => (state.inventory[a.id] || 0) - (state.inventory[b.id] || 0));

  const newPicks = shuffle(unseen).slice(0, MAX_NEW_PER_TRIP);
  const oldPicks = lowOld.slice(0, 10);
  return [...oldPicks.map((i) => i.id), ...newPicks.map((i) => i.id)];
}

function renderPicker() {
  const unlockedCats = new Set(CATEGORIES.filter((c) => isCategoryUnlocked(c)).map((c) => c.id));
  const oldLearnedCount = Object.keys(state.vocab).length;

  $('pickerCats').innerHTML = [
    `<button type="button" class="cat-pill ${pickerCat === 'restock' ? 'active' : ''}" data-pcat="restock">📦 Hàng cũ (${oldLearnedCount})</button>`,
    `<button type="button" class="cat-pill ${pickerCat === 'all' ? 'active' : ''}" data-pcat="all">Tất cả</button>`,
    ...CATEGORIES.map((c) => {
      const locked = !unlockedCats.has(c.id);
      return `<button type="button" class="cat-pill ${pickerCat === c.id ? 'active' : ''}" data-pcat="${c.id}">
        ${locked ? '🔒 ' : ''}${c.hz} ${c.vi}
      </button>`;
    }),
  ].join('');

  $('pickerCats')
    .querySelectorAll('[data-pcat]')
    .forEach((b) => {
      b.onclick = () => {
        pickerCat = b.dataset.pcat;
        sound.play('click');
        renderPicker();
      };
    });

  let list;
  let lockBannerHtml = '';
  if (pickerCat === 'restock') {
    list = ITEMS.filter((i) => !!state.vocab[i.id]).sort(
      (a, b) => (state.inventory[a.id] || 0) - (state.inventory[b.id] || 0)
    );
  } else if (pickerCat === 'all') {
    // Show unlocked categories first, then locked categories
    list = [
      ...ITEMS.filter((i) => unlockedCats.has(i.cat) || !!state.vocab[i.id]),
      ...ITEMS.filter((i) => !unlockedCats.has(i.cat) && !state.vocab[i.id]),
    ];
    const nextPendingLic = LICENSE_EXAMS.find(
      (e) => e.id !== 'lic6' && state.day >= e.unlockDay && !state.licenses[e.id]?.passed
    );
    if (nextPendingLic) {
      lockBannerHtml = `<div style="grid-column:1/-1;background:#FFF4D6;border:2px solid #D88A1E;border-radius:10px;padding:6px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:800;color:#7A4400;">
        <span>📋 Cần thi đậu Giấy phép "${nextPendingLic.title}" (Ngày ${nextPendingLic.unlockDay}) để mở khoá thêm nhóm hàng mới!</span>
        <button type="button" class="btn btn-red btn-sm" id="btnGoLicFromPicker" style="padding:3px 10px;font-size:11px;flex-shrink:0;">Thi Giấy phép ▶</button>
      </div>`;
    }
  } else {
    list = ITEMS.filter((i) => i.cat === pickerCat);
    const activeCatObj = CATEGORIES.find((c) => c.id === pickerCat);
    if (activeCatObj && !unlockedCats.has(activeCatObj.id)) {
      const reqEx = LICENSE_EXAMS.find((e) => e.id === activeCatObj.reqLicense);
      const canTakeNow = reqEx && state.day >= reqEx.unlockDay;
      lockBannerHtml = `<div style="grid-column:1/-1;background:#FFF4D6;border:2px solid #D88A1E;border-radius:10px;padding:7px 10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;font-weight:800;color:#7A4400;">
        <span>🔒 ${canTakeNow ? `Phải thi đậu Giấy phép "${reqEx.title}" để mở khoá nhập nhóm ${activeCatObj.hz} ${activeCatObj.vi}!` : `Nhóm ${activeCatObj.hz} ${activeCatObj.vi} mở thi Giấy phép từ Ngày ${activeCatObj.unlockDay}.`}</span>
        ${canTakeNow ? `<button type="button" class="btn btn-red btn-sm" id="btnGoLicFromPicker" style="padding:3px 10px;font-size:11px;flex-shrink:0;">Qua Văn phòng thi ▶</button>` : ''}
      </div>`;
    }
  }

  $('pickerGrid').innerHTML =
    lockBannerHtml +
    (list.length === 0
      ? '<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--muted);">Chưa có món cũ nào trong danh mục này.</div>'
      : list
          .map((item) => {
            const cat = CATEGORIES.find((c) => c.id === item.cat);
            const isOld = !!state.vocab[item.id];
            const locked = !isOld && !unlockedCats.has(cat.id);
            const sel = pickerSelected.includes(item.id);
            const stock = state.inventory[item.id] || 0;
            const lockLabel = cat.reqLicense
              ? state.day >= cat.unlockDay
                ? '🔒 Cần thi Giấy phép'
                : `🔒 Giấy phép Ngày ${cat.unlockDay}`
              : `Mở ngày ${cat.unlockDay}`;
            return `
              <button type="button" class="pick-card ${sel ? 'selected' : ''} ${locked ? 'locked' : ''}" data-pid="${item.id}" ${locked ? 'disabled' : ''}>
                ${renderItemIcon(item.id, 32)}
                <div style="min-width:0;flex:1;">
                  <div style="font-size:12px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${isOld ? `<span class="zh" style="color:#1F835F;">${item.hz}</span> ` : '✨ '}${item.vi}
                  </div>
                  <div style="font-size:10.5px;color:${locked ? '#B35300' : stock === 0 && isOld ? '#D83232' : 'var(--muted)'};font-weight:${locked || (stock === 0 && isOld) ? '800' : '600'};">
                    ${locked ? lockLabel : isOld ? `¥${item.cost} · ${stock === 0 ? 'HẾT HÀNG!' : `tồn ${stock}`}` : `Từ mới · ¥${item.cost}`}
                  </div>
                </div>
              </button>`;
          })
          .join(''));

  const goLicBtn = $('btnGoLicFromPicker');
  if (goLicBtn) {
    goLicBtn.onclick = () => {
      sound.play('click');
      openLicence();
    };
  }

  $('pickerGrid')
    .querySelectorAll('[data-pid]')
    .forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.pid;
        const isOld = !!state.vocab[id];
        sound.play('click');
        if (pickerSelected.includes(id)) {
          pickerSelected = pickerSelected.filter((x) => x !== id);
        } else {
          const curNew = pickerSelected.filter((x) => !state.vocab[x]).length;
          const curOld = pickerSelected.filter((x) => !!state.vocab[x]).length;
          if (!isOld && curNew >= MAX_NEW_PER_TRIP) {
            showToast(`Mỗi lần đi chợ học tối đa ${MAX_NEW_PER_TRIP} từ mới (vẫn chọn thêm hàng cũ thoải mái nhé!).`);
            return;
          }
          if (isOld && curOld >= MAX_RESTOCK_PER_TRIP) {
            showToast(`Mỗi chuyến nhập bù tối đa ${MAX_RESTOCK_PER_TRIP} món cũ nhé!`);
            return;
          }
          pickerSelected.push(id);
          // Speak Chinese pronunciation immediately when selecting any item in 购物单 (also caches for 0ms Flashcard playback!)
          if (ITEM_MAP[id]) sound.speak(ITEM_MAP[id].hz);
        }
        renderPicker();
      };
    });

  const newCnt = pickerSelected.filter((x) => !state.vocab[x]).length;
  const oldCnt = pickerSelected.filter((x) => !!state.vocab[x]).length;
  $('pickerCount').textContent = `Từ mới: ${newCnt}/${MAX_NEW_PER_TRIP} · Nhập bù hàng cũ: ${oldCnt}/${MAX_RESTOCK_PER_TRIP}`;
  $('btnPickerGo').disabled = pickerSelected.length === 0;
}

function startMarketFlow(itemIds, clearanceIds = []) {
  // Run Lão Bàng Clearance audio quiz at most once per day (Day 2+)
  if (state.day >= 2 && state.lastClearanceDay !== state.day && clearanceIds.length === 0) {
    const learned = Object.keys(state.vocab);
    clearanceIds = shuffle(learned).slice(0, Math.min(2, learned.length));
    state.lastClearanceDay = state.day;
  }

  // Separate old restock items vs new words to learn
  const oldIds = itemIds.filter((id) => !!state.vocab[id]);
  const newIds = itemIds.filter((id) => !state.vocab[id]);
  const useBulkRestock = oldIds.length >= 2;
  const sortedQueue = [...oldIds, ...newIds];

  // Prefetch pronunciation of all queued new items & clearance items so Flashcards auto-speak INSTANTLY!
  [...clearanceIds, ...newIds].forEach((id) => {
    const it = ITEM_MAP[id];
    if (it) sound.prefetch(it.hz);
  });

  const bulkQtys = {};
  oldIds.forEach((id) => {
    const stock = state.inventory[id] || 0;
    bulkQtys[id] = stock === 0 ? 4 : 3;
  });

  const nextAfterClearance = useBulkRestock
    ? 'bulk_restock'
    : sortedQueue.length > 0 && !!state.vocab[sortedQueue[0]]
    ? 'qty'
    : 'flash';

  marketSession = {
    clearanceQueue: clearanceIds,
    clearanceIdx: 0,
    clearanceDiscount: 0,
    oldIds,
    newIds,
    useBulkRestock,
    bulkQtys,
    queue: sortedQueue,
    idx: 0,
    step: clearanceIds.length > 0 ? 'clearance' : nextAfterClearance,
    cart: [],
    newWordsCount: 0,
  };
  renderMarketStep();
}

function renderMarketChecklist() {
  const ms = marketSession;
  $('marketProg').textContent = `${ms.cart.length}/${ms.queue.length}`;
  $('marketChecklist').innerHTML = ms.queue
    .map((id, i) => {
      const item = ITEM_MAP[id];
      const done = i < ms.idx;
      const cur = ms.step !== 'clearance' && i === ms.idx;
      return `<div class="check-item ${done ? 'done' : cur ? 'current' : ''}">
        <span>${item.vi}</span>
        ${done ? '<span>✓</span>' : ''}
      </div>`;
    })
    .join('');
}

function renderMarketStep() {
  const ms = marketSession;
  renderMarketChecklist();

  // Clearance audio quiz (Day 2+ Lão Bàng Xả Hàng Cũ)
  if (ms.step === 'clearance') {
    const itemId = ms.clearanceQueue[ms.clearanceIdx];
    const item = ITEM_MAP[itemId];
    $('marketRibbon').innerHTML = `<span class="brush">清仓</span> <span>Lão Bàng xả hàng cũ · ${ms.clearanceIdx + 1}/${ms.clearanceQueue.length}</span>`;
    $('vendorQuote').textContent = '胖老板: Nghe đúng món cũ giảm ngay 30%!';

    const distractors = shuffle(ITEMS.filter((x) => x.id !== itemId)).slice(0, 3);
    const options = shuffle([item, ...distractors]);

    $('marketCardBody').innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#C45A00;">ÔN TẬP NGHE · GIẢM GIÁ SỈ 30%</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin:10px 0 8px;">
        <button type="button" class="speak-btn" id="btnSpeakClear" style="width:48px;height:48px;font-size:22px;">🔊</button>
        <div style="text-align:left;">
          <div class="zh" style="font-size:21px;font-weight:900;">听一听，是哪个？</div>
          <div style="font-size:12px;font-weight:800;color:#0E8A61;">Tīng yi tīng, shì nǎge? · Nghe rồi chọn hình</div>
        </div>
      </div>
      <div class="quiz-grid" id="clearChoices">
        ${options
          .map(
            (opt) => `
          <button type="button" class="quiz-opt" data-cid="${opt.id}" style="display:flex;align-items:center;justify-content:center;padding:12px;">
            ${renderItemIcon(opt.id, 46)}
          </button>`
          )
          .join('')}
      </div>`;

    sound.speak(item.hz);
    $('btnSpeakClear').onclick = () => sound.speak(item.hz);

    $('clearChoices')
      .querySelectorAll('[data-cid]')
      .forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.cid === itemId) {
            btn.classList.add('right');
            sound.play('correct');
            learnWord(itemId, true);
            ms.clearanceDiscount = 0.3;
            showToast(`Chuẩn! "${item.hz}" lên cấp nhớ & giảm 30% hôm nay!`);
            setTimeout(() => {
              ms.clearanceIdx++;
              if (ms.clearanceIdx >= ms.clearanceQueue.length) {
                if (ms.useBulkRestock && ms.oldIds.length >= 2) {
                  ms.step = 'bulk_restock';
                } else {
                  const nextId = ms.queue[ms.idx];
                  ms.step = nextId && state.vocab[nextId] ? 'qty' : 'flash';
                }
              }
              renderMarketStep();
            }, 650);
          } else {
            btn.classList.add('wrong', 'shake');
            btn.disabled = true;
            sound.play('wrong');
          }
        };
      });
    return;
  }

  // Fast 1-screen Bulk Old-Item Restock (supports up to 50 old items at once!)
  if (ms.step === 'bulk_restock') {
    const botDisc = hasRobotBuff('wholesaleDiscount') ? 0.2 : 0;
    const totalDisc = Math.min(0.45, (ms.clearanceDiscount || 0) + botDisc);
    const hasDisc = totalDisc > 0;
    const discPct = Math.round(totalDisc * 100);
    const getUnitCost = (it) => (hasDisc ? Math.max(1, Math.round(it.cost * (1 - totalDisc))) : it.cost);

    $('marketRibbon').innerHTML = `<span class="brush">补货</span> <span>Nhập bù hàng cũ (${ms.oldIds.length} món)${hasDisc ? ` · −${discPct}%` : ''}</span>`;
    $('vendorQuote').textContent = hasDisc
      ? `胖老板: Đã giảm ${discPct}%! Chỉnh số lượng nhập bù hàng cũ rồi bấm xác nhận nhé!`
      : `胖老板: Chọn số lượng nhập bù ${ms.oldIds.length} món cũ (tối đa 50 món/chuyến)!`;

    const renderBulkBody = () => {
      let bulkTotal = 0;
      let bulkSelectedCnt = 0;
      ms.oldIds.forEach((id) => {
        const q = ms.bulkQtys[id] || 0;
        if (q > 0) {
          bulkSelectedCnt++;
          bulkTotal += q * getUnitCost(ITEM_MAP[id]);
        }
      });

      const overBudget = bulkTotal > state.money;
      $('marketCardBody').innerHTML = `
        <div class="bulk-restock-wrap">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:11.5px;font-weight:800;color:#1F835F;">
              NHẬP BÙ NHANH HÀNG CŨ ${hasDisc ? `<span class="disc-badge">🔥 GIẢM ${discPct}%</span>` : ''}
            </span>
            <div style="display:flex;gap:5px;">
              <button type="button" class="btn btn-paper btn-sm" id="btnBulkAll3" style="padding:2px 8px;font-size:10.5px;">Tất cả ×3</button>
              <button type="button" class="btn btn-paper btn-sm" id="btnBulkAll5" style="padding:2px 8px;font-size:10.5px;">Tất cả ×5</button>
            </div>
          </div>
          <div class="bulk-restock-list" id="bulkRestockList">
            ${ms.oldIds
              .map((id) => {
                const it = ITEM_MAP[id];
                const uCost = getUnitCost(it);
                const stock = state.inventory[id] || 0;
                const q = ms.bulkQtys[id] || 0;
                return `
                  <div class="bulk-restock-row">
                    <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
                      ${renderItemIcon(it.id, 26)}
                      <div style="min-width:0;">
                        <div style="font-size:11.5px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                          <span class="zh">${it.hz}</span> <span style="color:var(--muted);font-weight:700;">${it.vi}</span>
                        </div>
                        <div style="font-size:10px;color:var(--muted);">
                          tồn ${stock} · ${hasDisc ? `<s style="opacity:0.55;">¥${it.cost}</s> <b style="color:#0E8A61;">¥${uCost}</b>` : `¥${uCost}`}/${it.mw}
                        </div>
                      </div>
                    </div>
                    <div class="bulk-stepper">
                      <button type="button" class="bulk-btn" data-bdec="${it.id}">−</button>
                      <span class="bulk-qty">${q}</span>
                      <button type="button" class="bulk-btn" data-binc="${it.id}">+</button>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>
          <div class="bulk-restock-foot">
            <span style="color:${overBudget ? '#D83232' : 'var(--ink)'};">
              Tổng: <strong>¥${bulkTotal}</strong> · Vốn: ¥${state.money}
            </span>
            <button type="button" class="btn btn-mint btn-sm" id="btnBulkConfirm" ${overBudget ? 'disabled' : ''}>
              ${bulkSelectedCnt > 0 ? `✅ Nhập bù ${bulkSelectedCnt} món →` : 'Bỏ qua nhập bù →'}
            </button>
          </div>
        </div>`;

      $('btnBulkAll3').onclick = () => {
        sound.play('click');
        ms.oldIds.forEach((id) => (ms.bulkQtys[id] = 3));
        renderBulkBody();
      };
      $('btnBulkAll5').onclick = () => {
        sound.play('click');
        ms.oldIds.forEach((id) => (ms.bulkQtys[id] = 5));
        renderBulkBody();
      };
      $('bulkRestockList').querySelectorAll('[data-bdec]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.bdec;
          ms.bulkQtys[id] = Math.max(0, (ms.bulkQtys[id] || 0) - 1);
          sound.play('click');
          renderBulkBody();
        };
      });
      $('bulkRestockList').querySelectorAll('[data-binc]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.binc;
          ms.bulkQtys[id] = Math.min(20, (ms.bulkQtys[id] || 0) + 1);
          sound.play('click');
          renderBulkBody();
        };
      });
      $('btnBulkConfirm').onclick = () => {
        sound.play('coin');
        ms.oldIds.forEach((id) => {
          const q = ms.bulkQtys[id] || 0;
          if (q > 0) {
            const it = ITEM_MAP[id];
            const uCost = getUnitCost(it);
            ms.cart.push({ id, qty: q, unitCost: uCost, totalCost: q * uCost, isNew: false });
          }
        });
        // Advance queue index past all old items straight into new words (or receipt!)
        ms.idx = ms.oldIds.length;
        ms.step = ms.idx < ms.queue.length ? 'flash' : 'done';
        renderMarketStep();
      };
    };

    renderBulkBody();
    return;
  }

  // Done with queue -> show receipt!
  if (ms.idx >= ms.queue.length) {
    showMarketReceipt();
    return;
  }

  const itemId = ms.queue[ms.idx];
  const item = ITEM_MAP[itemId];
  const isNew = !state.vocab[itemId];
  const botDisc = hasRobotBuff('wholesaleDiscount') ? 0.2 : 0;
  const totalDisc = Math.min(0.45, (ms.clearanceDiscount || 0) + botDisc);
  const unitCost = totalDisc > 0 ? Math.max(1, Math.round(item.cost * (1 - totalDisc))) : item.cost;

  $('marketRibbon').innerHTML = `<span class="brush">进货</span> <span>Nhập hàng · món ${ms.idx + 1}/${ms.queue.length}</span>`;

  if (ms.step === 'flash') {
    $('vendorQuote').textContent = isNew ? '胖老板: Từ mới đấy, nghe kỹ phát âm nhé!' : '胖老板: Món quen nè, ôn nhanh rồi lấy hàng!';
    $('marketCardBody').innerHTML = `
      <div style="font-size:11.5px;font-weight:800;color:${isNew ? '#C45A00' : '#1F835F'};">${isNew ? 'TỪ MỚI' : 'ÔN TỪ CŨ'}</div>
      <div class="flash-circle" style="margin:8px auto 10px;">${renderItemIcon(item.id, 64)}</div>
      <div class="flash-word" style="justify-content:center;">
        <span class="flash-hz zh">${item.hz}</span>
        <span class="flash-py">${item.py}</span>
        <button type="button" class="speak-btn" id="btnFlashSpeak">🔊</button>
      </div>
      <div class="flash-vi">${item.vi} · lượng từ: <button type="button" class="link-btn" id="btnFlashMw" style="font-size:14px;"><strong class="zh">${item.mw}</strong> (${item.mwPy}) ⓘ</button></div>
      <button type="button" class="btn btn-mint" id="btnFlashNext">Nhớ rồi, kiểm tra nhanh ▶</button>`;

    sound.speak(item.hz);
    $('btnFlashSpeak').onclick = () => sound.speak(item.hz);
    $('btnFlashMw').onclick = () => { sound.play('click'); openMeasureModal(item.mw); };
    $('btnFlashNext').onclick = () => {
      sound.play('click');
      ms.step = 'quiz';
      renderMarketStep();
    };
  } else if (ms.step === 'quiz') {
    // Rotate 5 authentic quiz formats (including Listening-to-Picture from original!)
    const mode = ms.idx % 5;
    const distractors = shuffle(ITEMS.filter((x) => x.id !== item.id)).slice(0, 3);
    const options = shuffle([item, ...distractors]);

    let promptHtml = '';
    if (mode === 0) {
      promptHtml = `<div style="margin:2px auto;">${renderItemIcon(item.id, 54)}</div>
        <div class="zh" style="font-size:18px;font-weight:900;">这是什么？ <span style="font-size:12px;color:var(--muted);">Đây là gì?</span></div>`;
    } else if (mode === 1) {
      promptHtml = `<div style="font-size:21px;font-weight:900;margin:4px 0;">"${item.vi}"</div>
        <div class="zh" style="font-size:14px;color:var(--muted);">用中文怎么说？ (Tiếng Trung nói sao?)</div>`;
    } else if (mode === 2) {
      promptHtml = `<div style="display:flex;align-items:center;justify-content:center;gap:8px;">
          <span class="zh" style="font-size:28px;font-weight:900;">${item.hz}</span>
          <button type="button" class="speak-btn" id="btnQuizSpeak">🔊</button>
        </div>
        <div style="font-size:13px;color:var(--muted);">是什么意思？ (Nghĩa là gì?)</div>`;
    } else if (mode === 3) {
      promptHtml = `<div style="display:flex;align-items:center;justify-content:center;gap:8px;">
          <span style="font-size:24px;font-weight:900;color:#1F835F;">${item.py}</span>
          <button type="button" class="speak-btn" id="btnQuizSpeak">🔊</button>
        </div>
        <div style="font-size:13px;color:var(--muted);">Chọn đúng chữ Hán tương ứng</div>`;
    } else {
      promptHtml = `<div style="display:flex;align-items:center;justify-content:center;gap:12px;margin:4px 0 8px;">
          <button type="button" class="speak-btn" id="btnQuizSpeak" style="width:46px;height:46px;font-size:20px;">🔊</button>
          <div style="text-align:left;">
            <div class="zh" style="font-size:20px;font-weight:900;">听一听，是哪个？</div>
            <div style="font-size:12px;font-weight:800;color:#0E8A61;">Tīng yi tīng, shì nǎge? · Nghe rồi chọn hình</div>
          </div>
        </div>`;
    }

    $('marketCardBody').innerHTML = `
      ${promptHtml}
      <div class="quiz-grid" id="marketQuizChoices">
        ${options
          .map((opt) => {
            if (mode === 4) {
              return `<button type="button" class="quiz-opt" data-qid="${opt.id}" style="display:flex;align-items:center;justify-content:center;padding:12px;">
                ${renderItemIcon(opt.id, 44)}
              </button>`;
            }
            if (mode === 2) {
              return `<button type="button" class="quiz-opt" data-qid="${opt.id}" style="font-size:14px;font-weight:800;">${opt.vi}</button>`;
            }
            if (mode === 1 || mode === 3) {
              return `<button type="button" class="quiz-opt" data-qid="${opt.id}">
                <div class="zh" style="font-size:20px;font-weight:900;">${opt.hz}</div>
              </button>`;
            }
            return `<button type="button" class="quiz-opt" data-qid="${opt.id}">
              <div class="zh" style="font-size:18px;font-weight:900;">${opt.hz}</div>
              <div style="font-size:11.5px;color:#1F835F;font-weight:700;">${opt.py}</div>
            </button>`;
          })
          .join('')}
      </div>`;

    const spk = $('btnQuizSpeak');
    if (spk) spk.onclick = () => sound.speak(item.hz);
    if (mode === 4) sound.speak(item.hz);

    $('marketQuizChoices')
      .querySelectorAll('[data-qid]')
      .forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.qid === item.id) {
            btn.classList.add('right');
            sound.play('correct');
            sound.speak(item.hz);
            setTimeout(() => {
              ms.step = 'qty';
              renderMarketStep();
            }, 420);
          } else {
            btn.classList.add('wrong', 'shake');
            btn.disabled = true;
            sound.play('wrong');
          }
        };
      });
  } else if (ms.step === 'qty') {
    const hasDisc = totalDisc > 0;
    const discPct = Math.round(totalDisc * 100);
    $('vendorQuote').textContent = hasDisc
      ? `胖老板: Đã giảm ${discPct}%! Lấy mấy ${item.mw} ${item.hz}?`
      : `胖老板: Lấy mấy ${item.mw} (${item.mwPy}) ${item.hz}?`;
    const qtys = isNew ? [1, 2, 3, 5] : [1, 2, 3, 5, 10];
    const profitEach = Math.max(1, item.price - unitCost);
    $('marketCardBody').innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#1F835F;">
        CHỌN SỐ LƯỢNG NHẬP (Vốn còn: ¥${state.money - ms.cart.reduce((s, c) => s + c.totalCost, 0)})
        ${hasDisc ? `<span class="disc-badge">🔥 GIẢM ${discPct}%</span>` : ''}
      </div>
      <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:8px 0;">
        ${renderItemIcon(item.id, 44)}
        <div style="text-align:left;">
          <div class="zh" style="font-size:22px;font-weight:900;">${item.hz} <span style="font-size:14px;color:#1F835F;">${item.py}</span></div>
          <div style="font-size:12px;color:var(--muted);">
            Nhập ${hasDisc ? `<s style="opacity:0.6;">¥${item.cost}</s> <strong style="color:#D83232;">¥${unitCost}</strong>` : `<strong>¥${unitCost}</strong>`} → bán <strong>¥${item.price}</strong> · <span style="color:#0E8A61;font-weight:800;">lãi ¥${profitEach} mỗi ${item.mw}</span>
          </div>
        </div>
      </div>
      <div class="qty-row" style="justify-content:center;" id="qtyChoices">
        ${qtys
          .map((q) => {
            const qz = qtyToChinese(q, item.mw);
            const total = q * unitCost;
            const origTotal = q * item.cost;
            return `<button type="button" class="qty-btn" data-qty="${q}">
              <strong class="zh">${qz.hz}${item.mw}</strong>
              <div>${qz.py} ${item.mwPy}</div>
              <span>×${q} · ${hasDisc ? `<s style="opacity:0.55;">¥${origTotal}</s> <b style="color:#D83232;">¥${total}</b>` : `¥${total}`}</span>
            </button>`;
          })
          .join('')}
      </div>
      <button type="button" class="link-btn" id="btnQtyMwHelp" style="font-size:12px;">📏 Tại sao dùng lượng từ <strong class="zh">${item.mw}</strong> (${item.mwPy})? Xem bảng lượng từ</button>`;

    $('btnQtyMwHelp').onclick = () => { sound.play('click'); openMeasureModal(item.mw); };
    $('qtyChoices')
      .querySelectorAll('[data-qty]')
      .forEach((btn) => {
        btn.onclick = () => {
          const q = Number(btn.dataset.qty);
          const totalCost = q * unitCost;
          const remainingMoney = state.money - ms.cart.reduce((s, c) => s + c.totalCost, 0);
          if (totalCost > remainingMoney && q > 2) {
            showToast('Tiền vốn sắp hết rồi, chọn gói nhỏ hơn nhé!');
            sound.play('wrong');
            return;
          }
          sound.play('coin');
          const qz = qtyToChinese(q, item.mw);
          sound.speak(`${qz.hz}${item.mw}${item.hz}`);
          if (isNew) ms.newWordsCount++;
          ms.cart.push({ id: item.id, qty: q, unitCost, totalCost, isNew });
          ms.idx++;
          const nextId = ms.queue[ms.idx];
          ms.step = nextId && state.vocab[nextId] ? 'qty' : 'flash';
          renderMarketStep();
        };
      });
  }
}

function showMarketReceipt() {
  const ms = marketSession;
  $('marketWorkArea').classList.add('hidden');
  $('marketReceipt').classList.remove('hidden');

  const grandTotal = ms.cart.reduce((s, c) => s + c.totalCost, 0);
  $('receiptDayLabel').textContent = `PHIẾU NHẬP HÀNG · 第${state.day}天`;
  $('receiptNewWords').textContent = String(ms.newWordsCount);
  $('receiptTotal').textContent = `¥${grandTotal}`;
  $('receiptList').innerHTML = ms.cart
    .map((c) => {
      const item = ITEM_MAP[c.id];
      return `<div class="receipt-row">
        <div style="display:flex;align-items:center;gap:6px;">
          ${renderItemIcon(c.id, 24)}
          <strong class="zh">${item.hz}</strong>
          <span style="color:#1F835F;font-size:11px;">${item.py}</span>
          <span style="color:var(--muted);font-size:11px;">${item.vi}</span>
        </div>
        <strong>×${c.qty} · ¥${c.totalCost}</strong>
      </div>`;
    })
    .join('');

  $('btnTakeHome').onclick = () => {
    sound.play('register');
    state.money = Math.max(0, state.money - grandTotal);
    for (const c of ms.cart) {
      state.inventory[c.id] = (state.inventory[c.id] || 0) + c.qty;
      learnWord(c.id, false);
    }
    state.phase = 'afternoon';
    persistState();
    openStreet(1010);
    showToast('Đã mang hàng về tiệm! Bấm vào tiệm để mở cửa đón khách nhé.');
  };
}

// ---------- Screen 5: Shop Interior (3 Patrolling Customers on Right-Center + Left Order Card) ----------
const SHOP_SLOT_ZONES = [
  { minX: 332, maxX: 404, stopX: 356 },
  { minX: 424, maxX: 498, stopX: 466 },
  { minX: 520, maxX: 598, stopX: 574 },
];

function openShop() {
  showScreen('scrShop');
  $('shopKeeper').innerHTML = renderAvatar(state.avatar, { size: 78 });
  $('shopCounterName').textContent = state.shopName || 'Tiệm của bạn';
  $('checkoutOverlay').classList.add('hidden');
  $('thiefAlert').classList.add('hidden');
  $('orderCard').classList.add('hidden');
  $('orderHintBar').textContent = 'Chạm vào khách có biểu tượng 🛒 để nghe khách gọi món!';
  $('orderHintBar').classList.remove('hidden');
  $('shopCustomers').innerHTML = '';
  $('regScreen').textContent = '¥ ----';
  $('shopCounter').classList.remove('pay-ready');
  $('shopCounter').onclick = () => {
    if (!shopSession || shopSession.closed) return;
    const waitingPay = shopSession.slots.find((o) => o && o.state === 'at_counter');
    if (waitingPay && $('checkoutOverlay').classList.contains('hidden')) {
      sound.play('click');
      openCheckoutMiniGame(waitingPay);
    }
  };

  // Progressive customer volume scaling up every day & shop stage so players review old words thoroughly!
  // Day 1: 12, Day 2: 16, Day 3: 20, Day 4: 24, Day 5: 28, Day 6: 32, Day 7: 36, Day 8+: 40..60 (+stage & Robot VIP)
  const dayQuota = state.day <= 7 ? 8 + state.day * 4 : Math.min(60, 36 + (state.day - 7) * 4);
  const stageBonus = (state.stage - 1) * 4;
  const quota = dayQuota + stageBonus + (hasRobotBuff('vipTraffic') ? 5 : 0);
  shopSession = {
    quota,
    spawned: 0,
    served: 0,
    lost: 0,
    revenue: 0,
    tips: 0,
    cogs: 0,
    repGain: 0,
    regularSeen: 0,
    regularServed: 0,
    regularTips: 0,
    thiefLostItems: 0,
    thiefLostCost: 0,
    thievesCaughtByGuard: 0,
    thiefCount: 0,
    askedCounts: {},
    minute: 9 * 60,
    slots: [null, null, null], // 3 concurrent customers
    activeSlot: -1,
    activeCust: null,
    hintUsed: false,
    thiefSpawned: false,
    closed: false,
    timers: [],
  };

  renderShelves();
  updateShopClock();
  sound.prefetch('多少钱？');

  // Walk in 3 customers from the left door (出口) staggered smoothly
  for (let s = 0; s < 3; s++) {
    const t = setTimeout(() => spawnCustomerIntoSlot(s), s * (shopSpeed === 2 ? 320 : 550));
    shopSession.timers.push(t);
  }

  // Customers patrol back & forth ("đi tới lui") between shelves until the player clicks them!
  shopSession.browseInterval = setInterval(() => {
    if (!shopSession || shopSession.closed) return;
    if (!$('checkoutOverlay').classList.contains('hidden')) return;
    shopSession.slots.forEach((o, idx) => {
      if (!o || !o.arrived || !o.el || o.el.classList.contains('leaving') || o.state === 'at_counter') return;
      if (shopSession.activeSlot === idx) return; // stay still while player is serving this customer
      const z = SHOP_SLOT_ZONES[idx];
      o.patrolDir = o.patrolDir ? -o.patrolDir : 1;
      const nextX = o.patrolDir > 0 ? z.maxX : z.minX;
      const dur = shopSpeed === 2 ? 1200 : 2100;
      o.el.classList.add('walking');
      o.el.style.transitionDuration = `${dur}ms`;
      o.el.style.left = `${nextX}px`;
      const stopT = setTimeout(() => {
        if (o.el && !o.el.classList.contains('leaving')) o.el.classList.remove('walking');
      }, dur + 30);
      shopSession.timers.push(stopT);
    });
  }, 2600);
}

function renderShelves() {
  // Deterministic, fixed-order categorization matching real convenience store layout:
  // Shelf 1 (果蔬): ALL Fruits & Vegetables in fixed catalog order
  // Shelf 2 (百货): ALL Non-cold Snacks, Spices, Dry goods, Daily items, Stationery + Dry Tea/Hot Cocoa
  // Fridge  (冷饮): ALL Cold Drinks & Cold/Frozen items
  const ownedIds = ITEMS.map((i) => i.id).filter(
    (id) => (state.inventory[id] || 0) > 0 || state.vocab[id]
  );

  const produceIds = ownedIds.filter((id) => {
    const it = ITEM_MAP[id];
    return !it.cold && (it.cat === 'fruit' || it.cat === 'veg');
  });
  const coldIds = ownedIds.filter((id) => ITEM_MAP[id].cold);
  const groceryIds = ownedIds.filter((id) => {
    const it = ITEM_MAP[id];
    return !it.cold && it.cat !== 'fruit' && it.cat !== 'veg';
  });

  const renderSlot = (id, compact = false) => {
    const item = ITEM_MAP[id];
    const qty = state.inventory[id] || 0;
    return `
      <button type="button" class="shelf-item ${qty <= 0 ? 'empty' : ''}" data-sid="${id}" title="${item.hz} (${item.py}) · ¥${item.price}">
        <span class="shelf-price">¥${item.price}</span>
        <span class="shelf-qty">${qty}</span>
        <div>${renderItemIcon(id, compact ? 24 : 28)}</div>
        <span class="shelf-label zh">${item.hz}</span>
      </button>`;
  };

  const denseCold = coldIds.length > 6;
  $('shelfCold').classList.toggle('dense', denseCold);
  $('shelfHot').innerHTML =
    produceIds.map((id) => renderSlot(id, produceIds.length > 6)).join('') ||
    '<div style="font-size:11px;color:#FFF8EA;padding:12px;">Chưa có trái cây/rau</div>';
  $('shelfNew').innerHTML =
    groceryIds.map((id) => renderSlot(id, groceryIds.length > 6)).join('') ||
    '<div style="font-size:11px;color:#FFF8EA;padding:12px;">Chưa có tạp hoá</div>';
  $('shelfCold').innerHTML =
    coldIds.map((id) => renderSlot(id, denseCold)).join('') ||
    '<div style="font-size:11px;color:#6B4A3A;padding:12px;">Chưa có đồ lạnh</div>';

  document.querySelectorAll('.shelf-item').forEach((btn) => {
    btn.onclick = () => onShelfClick(btn.dataset.sid);
  });
}

function updateShopClock() {
  if (!shopSession) return;
  const h = Math.floor(shopSession.minute / 60);
  const m = shopSession.minute % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  $('hudShopClock').textContent = `${hh}:${mm} · ${shopSession.served}/${shopSession.quota}`;
  $('btnShopSpeed').textContent = `×${shopSpeed}`;
}

function buildCustomerOrder(excludeCustIds = []) {
  const stocked = Object.keys(state.inventory).filter((id) => state.inventory[id] > 0);
  const learned = Object.keys(state.vocab);
  const asked = shopSession?.askedCounts || {};

  // Pick least-asked items with preference for lower SRS mastery so old vocabulary gets thoroughly reviewed!
  const pickWeighted = (ids) => {
    if (ids.length === 0) return null;
    const sorted = [...ids].sort((a, b) => {
      const ca = asked[a] || 0;
      const cb = asked[b] || 0;
      if (ca !== cb) return ca - cb;
      const la = state.vocab[a]?.level || 1;
      const lb = state.vocab[b]?.level || 1;
      return la - lb;
    });
    // Pick randomly among the top 4 freshest / least-mastered candidates for natural variety
    const topPool = sorted.slice(0, Math.min(4, sorted.length));
    return topPool[Math.floor(Math.random() * topPool.length)];
  };

  const todaySet = new Set(state.todayWords || []);
  const oldStocked = stocked.filter((id) => !todaySet.has(id));
  const todayStocked = stocked.filter((id) => todaySet.has(id));
  const outOfStockLearned = learned.filter((id) => (state.inventory[id] || 0) <= 0);

  let itemId;
  // Authentic out-of-stock trigger (~22% when any learned item is at 0 stock) so players practice 没有了 (+5 Uy tín)!
  if (outOfStockLearned.length > 0 && Math.random() < 0.22) {
    itemId = pickWeighted(outOfStockLearned);
  } else if (stocked.length > 0) {
    if (oldStocked.length > 0 && todayStocked.length > 0) {
      // 55% old words (spaced-repetition review!) + 45% today's newly learned words
      itemId = Math.random() < 0.55 ? pickWeighted(oldStocked) : pickWeighted(todayStocked);
    } else {
      itemId = pickWeighted(stocked);
    }
  } else if (learned.length > 0) {
    itemId = pickWeighted(learned);
  } else {
    itemId = 'apple';
  }

  if (shopSession?.askedCounts) {
    shopSession.askedCounts[itemId] = (shopSession.askedCounts[itemId] || 0) + 1;
  }

  const item = ITEM_MAP[itemId];
  const stock = state.inventory[itemId] || 0;
  // Progressive quantities matching original pacing: Day 1 = 1, Day 2 = 1-2, Day 3+ = 1-3.
  // If all learned items are stocked but one item only has 1 left on Day 2+, occasionally ask for 2 so 没有了 can still appear naturally!
  let maxQty = 1;
  if (state.day === 2) maxQty = Math.min(2, Math.max(1, stock));
  else if (state.day >= 3) maxQty = Math.min(3, Math.max(1, stock));
  let qty = maxQty === 1 ? 1 : 1 + Math.floor(Math.random() * maxQty);
  if (state.day >= 2 && stock === 1 && outOfStockLearned.length === 0 && Math.random() < 0.14) {
    qty = 2;
  }
  const eligibleTpls = ORDER_TEMPLATES.filter((t) => (t.minDay || 1) <= state.day);
  const tpl = eligibleTpls[Math.floor(Math.random() * eligibleTpls.length)] || ORDER_TEMPLATES[0];
  const qz = qtyToChinese(qty, item.mw);
  const availCusts = CUSTOMERS.filter((c) => !excludeCustIds.includes(c.id));
  const pool = availCusts.length > 0 ? availCusts : CUSTOMERS;
  const cust = pool[Math.floor(Math.random() * pool.length)];

  return {
    uid: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    cust,
    itemId,
    item,
    qty,
    hz: tpl.hz(qz.hz, item.mw, item.hz),
    py: tpl.py(qz.py, item.mwPy, item.py),
    vi: tpl.vi(qty, item.vi),
    totalPrice: qty * item.price,
    totalCost: qty * item.cost,
    hearts: 2,
    state: 'browsing', // 'browsing' | 'at_counter' | 'leaving'
    arrived: false,
    el: null,
  };
}

function spawnCustomerIntoSlot(slotIdx) {
  if (!shopSession || shopSession.closed) return;
  if (shopSession.spawned >= shopSession.quota) {
    checkIfShopComplete();
    return;
  }

  const usedIds = shopSession.slots.filter(Boolean).map((o) => o.cust.id);
  const order = buildCustomerOrder(usedIds);
  order.slotIdx = slotIdx;
  shopSession.spawned++;
  if (order.cust.regular) shopSession.regularSeen++;
  shopSession.slots[slotIdx] = order;

  const actor = document.createElement('div');
  actor.className = 'cust-actor walking';
  actor.style.left = '-48px';
  actor.dataset.slot = String(slotIdx);
  // Neutral speech bubble ONLY (no item icon spoiler — player listens/reads Chinese to remember!)
  actor.innerHTML = `
    <div class="cust-buy-badge hidden" title="Bấm vào khách để nghe gọi món">💬 Gọi món</div>
    <div class="cust-nameplate zh">${order.cust.regular ? '❤ ' : ''}${order.cust.name}</div>
    <div class="cust-sprite">${renderCustomer(order.cust, { size: 68 })}</div>`;
  actor.onclick = () => {
    if (!order.arrived || !shopSession || shopSession.closed || !$('checkoutOverlay').classList.contains('hidden')) return;
    sound.play('click');
    if (order.state === 'at_counter') {
      openCheckoutMiniGame(order);
    } else if (order.state === 'browsing') {
      selectCustomerSlot(slotIdx, true);
    }
  };
  order.el = actor;
  $('shopCustomers').appendChild(actor);
  sound.prefetch(order.hz);

  // Force reflow before updating left so CSS walk transition ALWAYS fires smoothly
  const targetX = SHOP_SLOT_ZONES[slotIdx].stopX;
  const walkDuration = shopSpeed === 2 ? 700 : 1250;
  actor.style.transitionDuration = `${walkDuration}ms`;
  void actor.offsetWidth;
  actor.style.left = `${targetX}px`;

  const arriveTimer = setTimeout(() => {
    if (!shopSession || shopSession.closed || shopSession.slots[slotIdx] !== order) return;
    order.arrived = true;
    actor.classList.remove('walking');
    actor.querySelector('.cust-buy-badge')?.classList.remove('hidden');
    // Wait for player to click a customer ("bấm dô người thì nó mới nói")!
  }, walkDuration + 40);
  shopSession.timers.push(arriveTimer);
}

function selectCustomerSlot(slotIdx, speakNow = false) {
  if (!shopSession || shopSession.closed) return;
  const order = shopSession.slots[slotIdx];
  if (!order || !order.arrived) return;

  shopSession.activeSlot = slotIdx;
  shopSession.activeCust = order;
  shopSession.hintUsed = false;

  // Stop the selected customer at a clean spot beside the order card
  if (order.el) {
    order.el.classList.remove('walking');
    order.el.style.transitionDuration = '350ms';
    order.el.style.left = `${SHOP_SLOT_ZONES[slotIdx].stopX}px`;
  }

  shopSession.slots.forEach((o, i) => {
    if (o?.el) o.el.classList.toggle('active', i === slotIdx);
  });

  const lvlObj = LEVELS.find((l) => l.id === state.level) || LEVELS[0];
  const isRegularBlind = order.cust.regular && state.day >= 3;
  $('orderCustName').textContent = isRegularBlind
    ? `❤ Khách quen · ${order.cust.name} (${order.cust.vi})`
    : `${order.cust.regular ? '❤ ' : ''}${order.cust.name} (${order.cust.vi})`;
  $('orderHearts').textContent = '❤️'.repeat(order.hearts) + '🤍'.repeat(2 - order.hearts);
  $('orderHz').textContent = order.hz;
  $('orderPy').textContent = order.py;
  $('orderPy').classList.toggle('hidden', !lvlObj.showPinyin || isRegularBlind);
  $('orderVi').textContent = order.vi;
  $('orderVi').classList.add('hidden');
  $('orderCard').classList.remove('hidden');
  $('orderHintBar').textContent = isRegularBlind
    ? '❤ Khách quen chỉ nói tên món (ẩn Pinyin) · nghe kỹ nhận thêm tip!'
    : 'Chạm vào món khách gọi trên kệ hoặc tủ lạnh';
  $('orderHintBar').classList.remove('hidden');

  if (speakNow) sound.speak(order.hz);
}

function walkCustomerOut(order, boughtItem) {
  if (!order || !order.el) return;
  const actor = order.el;
  actor.classList.remove('active');
  actor.classList.add('leaving', 'walking');
  actor.querySelector('.cust-buy-badge')?.classList.add('hidden');

  if (boughtItem) {
    const sprite = actor.querySelector('.cust-sprite');
    if (sprite) sprite.innerHTML = renderCustomer(order.cust, { size: 68, carrying: order.itemId });
    const exitMs = shopSpeed === 2 ? 750 : 1250;
    actor.style.transitionDuration = `${exitMs}ms`;
    actor.style.left = '-64px';
    setTimeout(() => actor.remove(), exitMs + 60);
  } else {
    const exitMs = shopSpeed === 2 ? 550 : 950;
    actor.style.transitionDuration = `${exitMs}ms`;
    actor.style.left = '-64px';
    setTimeout(() => actor.remove(), exitMs + 60);
  }
}

function advanceAfterCustomer(slotIdx, boughtItem) {
  if (!shopSession || shopSession.closed) return;
  const departing = shopSession.slots[slotIdx];
  shopSession.slots[slotIdx] = null;
  shopSession.activeSlot = -1;
  shopSession.activeCust = null;
  $('orderCard').classList.add('hidden');
  $('orderHintBar').textContent = 'Chạm vào khách có biểu tượng 🛒 để nghe khách gọi món!';
  $('orderHintBar').classList.remove('hidden');

  walkCustomerOut(departing, boughtItem);

  if (shopSession.served + shopSession.lost >= shopSession.quota) {
    setTimeout(finishShopDay, 900);
    return;
  }

  // Thief Event: up to 1 thief on Days 1-3 (75% chance after customer 2), up to 2 thieves on Day 4+ (around customer 3 & 10+)
  const maxThievesToday = state.day >= 4 ? 2 : 1;
  const thiefThreshold = shopSession.thiefCount === 0 ? 2 : 9;
  const thiefChance = shopSession.thiefCount === 0 ? 0.65 : 0.45;
  if (shopSession.thiefCount < maxThievesToday && shopSession.served >= thiefThreshold && Math.random() < thiefChance) {
    shopSession.thiefCount++;
    if (state.guardHired) {
      shopSession.thievesCaughtByGuard++;
      shopSession.repGain += 10;
      state.rep += 10;
      sound.play('correct');
      updateHud();
      showToast('💪 保安 虎哥 (Anh Hổ) vừa tóm gọn 1 tên trộm trước cửa! +10 uy tín!');
    } else {
      setTimeout(() => triggerThiefEvent(slotIdx), 550);
      return;
    }
  }

  // Refill vacated slot with a new walking customer!
  const refillTimer = setTimeout(() => spawnCustomerIntoSlot(slotIdx), shopSpeed === 2 ? 400 : 700);
  shopSession.timers.push(refillTimer);
}

function checkIfShopComplete() {
  if (!shopSession || shopSession.closed) return;
  const anyLeft = shopSession.slots.some(Boolean);
  if (!anyLeft && shopSession.spawned >= shopSession.quota) {
    finishShopDay();
  }
}

function triggerThiefEvent(refillSlotIdx = 0) {
  shopSession.thiefSpawned = true;
  $('orderCard').classList.add('hidden');
  $('thiefSvg').innerHTML = renderCustomer(null, { size: 46, thief: true });
  $('thiefAlert').classList.remove('hidden');
  $('thiefTimerFill').style.width = '100%';
  sound.prefetch('站住！');
  sound.play('thief');

  // Spawn real Thief actor sneaking on the shop floor — directly clickable to catch too!
  const thiefActor = document.createElement('div');
  thiefActor.className = 'cust-actor walking';
  thiefActor.style.left = '-48px';
  thiefActor.style.zIndex = '20';
  thiefActor.style.cursor = 'pointer';
  thiefActor.title = 'Bấm để hô 站住！ bắt trộm!';
  thiefActor.innerHTML = `
    <div class="cust-nameplate zh" style="background:#D83232;color:#FFF;">🚨 小偷 · Bấm bắt!</div>
    <div class="cust-sprite">${renderCustomer(null, { size: 68, thief: true })}</div>`;
  $('shopCustomers').appendChild(thiefActor);
  thiefActor.style.transitionDuration = '950ms';
  void thiefActor.offsetWidth;
  thiefActor.style.left = `${SHOP_SLOT_ZONES[refillSlotIdx].stopX}px`;

  let thiefResolved = false;
  const fleeThief = () => {
    thiefActor.style.pointerEvents = 'none';
    thiefActor.classList.add('leaving', 'walking');
    thiefActor.style.transitionDuration = '650ms';
    thiefActor.style.left = '-64px';
    setTimeout(() => thiefActor.remove(), 700);
  };

  const totalMs = 5500;
  const start = performance.now();
  clearInterval(shopSession.thiefBarTimer);
  shopSession.thiefBarTimer = setInterval(() => {
    const pct = Math.max(0, 100 - ((performance.now() - start) / totalMs) * 100);
    $('thiefTimerFill').style.width = `${pct}%`;
  }, 60);

  const resumeShop = () => {
    clearInterval(shopSession.thiefBarTimer);
    fleeThief();
    setTimeout(() => spawnCustomerIntoSlot(refillSlotIdx), 550);
  };

  clearTimeout(thiefTimeout);
  thiefTimeout = setTimeout(() => {
    if (thiefResolved) return;
    thiefResolved = true;
    $('thiefAlert').classList.add('hidden');
    const stocked = Object.keys(state.inventory).filter((id) => state.inventory[id] > 0);
    let lostCost = 10;
    if (stocked.length > 0) {
      const stolenId = stocked[Math.floor(Math.random() * stocked.length)];
      state.inventory[stolenId] = Math.max(0, state.inventory[stolenId] - 1);
      lostCost = ITEM_MAP[stolenId]?.cost || 10;
      renderShelves();
    } else {
      state.money = Math.max(0, state.money - 15);
      lostCost = 15;
    }
    shopSession.thiefLostItems++;
    shopSession.thiefLostCost += lostCost;
    updateHud();
    showToast(`Ôi không! Kẻ trộm cuỗm mất 1 món (vốn ¥${lostCost})! Lên GĐ2 thuê Anh Hổ bảo vệ nhé.`);
    resumeShop();
  }, totalMs);

  const catchThiefNow = () => {
    if (thiefResolved) return;
    thiefResolved = true;
    clearTimeout(thiefTimeout);
    $('thiefAlert').classList.add('hidden');
    sound.play('correct');
    setTimeout(() => sound.speak('站住！'), 100);
    shopSession.repGain += 15;
    state.rep += 15;
    updateHud();
    showToast('站住！Bắt gọn kẻ trộm! +15 Uy tín!');
    resumeShop();
  };

  $('btnCatchThief').onclick = catchThiefNow;
  thiefActor.onclick = catchThiefNow;
}

function updateCounterReadyUI() {
  if (!shopSession) return;
  const waiting = shopSession.slots.find((o) => o && o.state === 'at_counter');
  $('shopCounter').classList.toggle('pay-ready', !!waiting);
  $('regScreen').textContent = waiting ? `¥ ${waiting.totalPrice}` : '¥ ----';
}

function sendCustomerToCounter(ord) {
  ord.state = 'at_counter';
  ord.arrived = false;
  shopSession.activeSlot = -1;
  shopSession.activeCust = null;
  $('orderCard').classList.add('hidden');
  $('orderHintBar').textContent = 'Khách đã qua quầy thu ngân! Bấm vào khách (💰 Tính tiền!) hoặc máy tính tiền để đọc giá.';
  $('orderHintBar').classList.remove('hidden');

  const actor = ord.el;
  if (actor) {
    actor.classList.remove('active');
    actor.classList.add('walking');
    const badge = actor.querySelector('.cust-buy-badge');
    if (badge) {
      badge.classList.add('pay-ready');
      badge.textContent = '💰 Tính tiền!';
    }
    const sprite = actor.querySelector('.cust-sprite');
    if (sprite) sprite.innerHTML = renderCustomer(ord.cust, { size: 68, carrying: ord.itemId });

    // Stagger counter queue slightly if multiple customers wait at counter
    const atCounterCount = shopSession.slots.filter((o) => o && o.state === 'at_counter').length;
    const counterX = 608 - (atCounterCount - 1) * 34;
    const walkMs = shopSpeed === 2 ? 480 : 820;
    actor.style.transitionDuration = `${walkMs}ms`;
    actor.style.left = `${counterX}px`;
    const arriveT = setTimeout(() => {
      if (!shopSession || shopSession.closed) return;
      ord.arrived = true;
      actor.classList.remove('walking');
      updateCounterReadyUI();
    }, walkMs + 30);
    shopSession.timers.push(arriveT);
  }
  updateCounterReadyUI();
}

function onShelfClick(itemId) {
  if (!shopSession || !shopSession.activeCust) return;
  const ord = shopSession.activeCust;
  if (ord.state !== 'browsing') return;

  if (itemId !== ord.itemId) {
    sound.play('wrong');
    ord.hearts = Math.max(0, (ord.hearts ?? 2) - 1);
    $('orderHearts').textContent = '❤️'.repeat(ord.hearts) + '🤍'.repeat(2 - ord.hearts);
    const clicked = ITEM_MAP[itemId];

    if (ord.hearts <= 0) {
      // Customer loses patience after 2 wrong items and leaves!
      shopSession.lost++;
      state.stars = Math.max(1.0, +(state.stars - 0.12).toFixed(2));
      sound.speak('不是这个。');
      updateHud();
      updateShopClock();
      showToast(`Khách bỏ đi vì đưa nhầm món 2 lần! (${clicked.hz} ≠ món khách gọi)`);
      advanceAfterCustomer(ord.slotIdx, false);
      return;
    }

    showToast(`Nhầm món (${clicked.hz} · ${clicked.vi})! Còn 1 lần thử — nghe kỹ lại nhé.`);
    $('orderCard').classList.add('shake');
    setTimeout(() => $('orderCard').classList.remove('shake'), 380);
    return;
  }

  const stock = state.inventory[itemId] || 0;
  if (stock < ord.qty) {
    sound.play('wrong');
    showToast(`Món này không đủ ${ord.qty} cái! Bấm "没有了 · Hết hàng" nhé.`);
    return;
  }

  // Correct shelf item! Deduct stock and send customer to queue at the checkout counter!
  state.inventory[itemId] = stock - ord.qty;
  state.soldCounts[itemId] = (state.soldCounts[itemId] || 0) + ord.qty;
  learnWord(itemId, ord.cust.regular);
  renderShelves();
  sound.play('coin');
  sendCustomerToCounter(ord);
}

function openCheckoutMiniGame(ord) {
  if (!ord || ord.state !== 'at_counter') return;
  $('orderCard').classList.add('hidden');
  $('orderHintBar').classList.add('hidden');
  $('checkoutOverlay').classList.remove('hidden');

  // Strict exact price calculation: qty × retail price
  const exactTotal = ord.qty * ord.item.price;
  ord.totalPrice = exactTotal;

  // Stage 2+ (便利店): ~50% of checkouts are 找钱 (Making Change: customer pays round bill -> 找您...块)!
  const isChangeMode = state.stage >= 2 && Math.random() < 0.5;
  const roundBills = [10, 20, 50, 100, 200, 500];
  const paidBill = isChangeMode ? (roundBills.find((b) => b > exactTotal) || exactTotal + 10) : exactTotal;
  const changeAmt = Math.max(1, paidBill - exactTotal);

  if (isChangeMode) {
    $('checkoutRibbon').innerHTML = `<span class="brush">收银台</span> <span>Thối tiền · 找钱</span>`;
    $('checkoutPrice').textContent = `¥${paidBill}`;
    $('regScreen').textContent = `¥ ${exactTotal}`;
    $('checkoutPromptTitle').innerHTML = `Khách đưa ¥${paidBill} · <span class="zh">找钱</span>`;
    $('checkoutBreakdown').textContent = `Tổng ¥${exactTotal} (${ord.qty} × ${ord.item.hz}) · chọn câu thối tiền đúng`;
  } else {
    $('checkoutRibbon').innerHTML = `<span class="brush">收银台</span> <span>Đọc giá</span>`;
    $('checkoutPrice').textContent = `¥${exactTotal}`;
    $('regScreen').textContent = `¥ ${exactTotal}`;
    $('checkoutPromptTitle').innerHTML = `Khách hỏi <span class="zh">多少钱？</span>`;
    $('checkoutBreakdown').textContent = `${ord.qty} × ${ord.item.hz} (${ord.item.vi} · ¥${ord.item.price}) = ¥${exactTotal}`;
  }

  let payHearts = 2;
  const updatePayHearts = () => {
    $('checkoutHearts').textContent = isChangeMode
      ? `Chọn đúng câu thối tiền (sai 2 lần khách bỏ đi · ${'❤️'.repeat(payHearts)}${'🤍'.repeat(2 - payHearts)})`
      : `Chọn đúng cách đọc tiếng Trung (sai 2 lần khách bỏ đi · ${'❤️'.repeat(payHearts)}${'🤍'.repeat(2 - payHearts)})`;
  };
  updatePayHearts();

  const rawOptions = generatePriceOptions(isChangeMode ? changeAmt : exactTotal);
  const options = isChangeMode
    ? rawOptions.map((o) => ({ ...o, hz: `找您${o.hz}`, py: `zhǎo nín ${o.py}` }))
    : rawOptions;
  const correctOpt = options.find((o) => o.correct);
  if (correctOpt) sound.prefetch(correctOpt.hz);

  const choicesEl = $('checkoutChoices');
  choicesEl.innerHTML = options
    .map(
      (opt, i) => `
      <button type="button" class="quiz-opt" data-pidx="${i}">
        <div class="zh" style="font-size:18px;font-weight:900;">${opt.hz}</div>
        <div style="font-size:11.5px;color:#1F835F;font-weight:700;">${opt.py}</div>
      </button>`
    )
    .join('');

  const openPromptZh = isChangeMode ? `给你${priceToChinese(paidBill).hz}。` : '多少钱？';
  $('btnCheckoutSpeak').onclick = () => sound.speak(openPromptZh);
  sound.speak(openPromptZh);

  // Day 1-3 shows 1-10 Chinese numeral cheat sheet; Day 4+ removes it just like original!
  const cs = $('checkoutCheatSheet');
  if (cs) cs.classList.toggle('hidden', state.day >= 4);

  const extraMs = hasRobotBuff('extraCheckoutTime') ? 4000 : 0;
  const totalMs = (shopSpeed === 2 ? 5500 : 8500) + extraMs;
  const start = performance.now();
  let finished = false;

  clearInterval(checkoutTimer);
  checkoutTimer = setInterval(() => {
    const pct = Math.max(0, 100 - ((performance.now() - start) / totalMs) * 100);
    $('checkoutTimerFill').style.width = `${pct}%`;
    if (pct <= 0) {
      clearInterval(checkoutTimer);
    }
  }, 60);

  const settleSale = (fastBonus) => {
    if (finished) return;
    finished = true;
    clearInterval(checkoutTimer);

    // Balanced original-style tips: ¥1-2 base + ¥2 regular bonus (+¥1 pet tip boost)
    let tip = !shopSession.hintUsed && fastBonus ? 1 + Math.floor(Math.random() * 2) : 0;
    const regularBonus = ord.cust.regular && !shopSession.hintUsed ? 2 : 0;
    if (tip > 0 && hasPetBuff('tipBoost')) tip += 1;
    const totalTip = tip + regularBonus;
    const rev = exactTotal;
    const robotBonus = hasRobotBuff('vipTraffic') ? Math.ceil(exactTotal * 0.25) : 0;
    const changeRepBonus = isChangeMode ? 3 : 0;
    let repEarned = (totalTip > 0 ? 12 : 8) + changeRepBonus;
    if (hasPetBuff('repBoost')) repEarned = Math.ceil(repEarned * 1.25);

    shopSession.served++;
    if (ord.cust.regular) {
      shopSession.regularServed++;
      shopSession.regularTips += totalTip;
    }
    shopSession.revenue += rev;
    shopSession.tips += totalTip + robotBonus;
    shopSession.cogs += ord.totalCost;
    shopSession.repGain += repEarned;
    shopSession.minute = Math.min(18 * 60, shopSession.minute + Math.max(5, Math.round(540 / shopSession.quota)));

    state.money += rev + totalTip + robotBonus;
    state.rep += repEarned;
    state.stars = Math.min(5.0, +(state.stars + (totalTip > 0 ? 0.08 : 0.03)).toFixed(2));
    updateHud();
    updateShopClock();

    showToast(
      isChangeMode
        ? `Thối đúng ¥${changeAmt} (+3 uy tín)! +¥${rev}${totalTip > 0 ? ` & tip +¥${totalTip}` : ''}!`
        : totalTip > 0
        ? `Chuẩn xác! +¥${rev} & tip +¥${totalTip}${regularBonus ? ' (❤ Khách quen)' : ''}${robotBonus ? ` (+¥${robotBonus} Robot)` : ''}!`
        : `Đã thu +¥${rev}!`
    );

    setTimeout(() => {
      $('checkoutOverlay').classList.add('hidden');
      advanceAfterCustomer(ord.slotIdx, true);
      updateCounterReadyUI();
    }, 950);
  };

  choicesEl.querySelectorAll('[data-pidx]').forEach((btn) => {
    btn.onclick = () => {
      if (finished) return;
      const opt = options[Number(btn.dataset.pidx)];
      if (opt.correct) {
        btn.classList.add('right');
        choicesEl.querySelectorAll('button').forEach((x) => (x.disabled = true));
        sound.play('register');
        setTimeout(() => sound.speak(opt.hz), 140);
        const elapsed = performance.now() - start;
        settleSale(elapsed < totalMs);
      } else {
        btn.classList.add('wrong', 'shake');
        btn.disabled = true;
        shopSession.hintUsed = true;
        payHearts = Math.max(0, payHearts - 1);
        updatePayHearts();
        sound.play('wrong');

        if (payHearts <= 0) {
          // 2 wrong price readings -> customer walks out and item returns to shelf!
          finished = true;
          clearInterval(checkoutTimer);
          state.inventory[ord.itemId] = (state.inventory[ord.itemId] || 0) + ord.qty;
          renderShelves();
          shopSession.lost++;
          state.stars = Math.max(1.0, +(state.stars - 0.15).toFixed(2));
          sound.speak('算错了。');
          updateHud();
          updateShopClock();
          showToast('Đọc sai giá 2 lần! Khách trả lại hàng và bỏ đi...');
          setTimeout(() => {
            $('checkoutOverlay').classList.add('hidden');
            advanceAfterCustomer(ord.slotIdx, false);
            updateCounterReadyUI();
          }, 750);
        }
      }
    };
  });
}

function handleOutOfStock() {
  if (!shopSession || !shopSession.activeCust) return;
  const ord = shopSession.activeCust;
  const stock = state.inventory[ord.itemId] || 0;

  sound.speak('没有了。');
  if (stock >= ord.qty) {
    // Player had stock but sent customer away!
    shopSession.lost++;
    state.stars = Math.max(1.0, +(state.stars - 0.1).toFixed(2));
    sound.play('wrong');
    showToast(`Có hàng mà! ${ord.item.hz} vẫn còn trên kệ. Khách bỏ đi rồi!`);
  } else {
    shopSession.served++;
    shopSession.repGain += 5;
    state.rep += 5;
    sound.play('correct');
    showToast(`Đúng rồi! Hết hàng · nói 没有了 (méiyǒu le) · +5 uy tín · mai nhớ nhập thêm ${ord.item.hz} nhé!`);
  }
  shopSession.minute = Math.min(18 * 60, shopSession.minute + Math.max(5, Math.round(540 / shopSession.quota)));
  updateHud();
  updateShopClock();
  setTimeout(() => advanceAfterCustomer(ord.slotIdx, false), 380);
}

function finishShopDay() {
  if (!shopSession || shopSession.closed) return;
  shopSession.closed = true;
  if (shopSession.browseInterval) clearInterval(shopSession.browseInterval);
  if (shopSession.thiefBarTimer) clearInterval(shopSession.thiefBarTimer);
  (shopSession.timers || []).forEach((t) => clearTimeout(t));
  clearInterval(checkoutTimer);
  clearTimeout(thiefTimeout);

  // Authentic Stage 2+ daily upkeep matching original Ledger (宠物粮 -¥5/pet, 保安 虎哥 -¥8/day)
  const petCost = (state.pets || []).length * 5;
  const guardCost = state.guardHired ? 8 : 0;
  shopSession.petCost = petCost;
  shopSession.guardCost = guardCost;
  if (petCost + guardCost > 0) {
    state.money = Math.max(0, state.money - (petCost + guardCost));
    updateHud();
  }

  persistState();
  openLedger();
}

// ---------- Screen 6: End-of-Day Ledger ----------
function openLedger() {
  showScreen('scrLedger');
  const s = shopSession || { revenue: 0, tips: 0, cogs: 0, lost: 0, repGain: 0, served: 0, quota: 10, petCost: 0, guardCost: 0 };
  const profit = s.revenue + s.tips - s.cogs - (s.petCost || 0) - (s.guardCost || 0);

  $('ledgerDayLabel').textContent = `Sổ cuối ngày · 第${state.day}天`;
  $('lgRev').textContent = `+¥${s.revenue}`;
  $('lgTip').textContent = `+¥${s.tips}`;
  $('lgRegular').textContent = `${s.regularServed || 0}/${s.regularSeen || 0} · tip +¥${s.regularTips || 0}`;
  $('lgCost').textContent = `-¥${s.cogs}`;
  $('lgLost').textContent = `${s.lost} khách`;
  const petRow = $('lgPetRow');
  if (petRow) {
    petRow.classList.toggle('hidden', !(s.petCost > 0));
    if (s.petCost > 0) $('lgPet').textContent = `-¥${s.petCost}`;
  }
  const guardRow = $('lgGuardRow');
  if (guardRow) {
    guardRow.classList.toggle('hidden', !(s.guardCost > 0));
    if (s.guardCost > 0) $('lgGuard').textContent = `-¥${s.guardCost}`;
  }
  const thiefRow = $('lgThiefRow');
  if (thiefRow) {
    if ((s.thiefLostItems || 0) > 0) {
      thiefRow.classList.remove('hidden');
      thiefRow.firstElementChild.textContent = '小偷 Bị trộm hàng';
      $('lgThief').style.color = 'var(--red)';
      $('lgThief').textContent = `-${s.thiefLostItems} món (vốn ¥${s.thiefLostCost || 0})`;
    } else if ((s.thievesCaughtByGuard || 0) > 0) {
      thiefRow.classList.remove('hidden');
      thiefRow.firstElementChild.textContent = '抓小偷 Bảo vệ 虎哥 bắt trộm';
      $('lgThief').style.color = '#1F835F';
      $('lgThief').textContent = `Bắt được ${s.thievesCaughtByGuard} tên ✓`;
    } else {
      thiefRow.classList.add('hidden');
    }
  }
  $('lgProfit').textContent = `${profit >= 0 ? '+' : ''}¥${profit}`;
  $('lgProfit').style.color = profit >= 0 ? '#1F835F' : 'var(--red)';

  $('lgRepGain').textContent = `+${s.repGain}`;
  const targetRep = state.stage === 1 ? 700 : 1800;
  $('lgRepTotal').textContent = `Tổng ${state.rep}/${targetRep}`;
  $('lgCusts').textContent = `${s.served}/${s.quota}`;

  const vocabVals = Object.values(state.vocab);
  const seen = vocabVals.filter((v) => v.level === 1).length;
  const recog = vocabVals.filter((v) => v.level === 2).length;
  const mastered = vocabVals.filter((v) => v.level === 3).length;
  $('lgWordsRatio').textContent = `${vocabVals.length}/${ITEMS.length} từ`;
  $('lgWordsFill').style.width = `${Math.round((vocabVals.length / ITEMS.length) * 100)}%`;
  $('lgSrsLine').textContent = `Gặp ${seen} · Nhận ra ${recog} · Thuộc ${mastered}`;
}

// ---------- Screen 7: Scratch Card Gift ----------
function openGift() {
  showScreen('scrGift');
  const prize = SCRATCH_PRIZES[Math.floor(Math.random() * SCRATCH_PRIZES.length)];
  giftSession = { prize, claimed: false };

  $('giftPrizeTitle').textContent = prize.title;
  $('giftPrizeDesc').textContent = prize.desc;
  $('scratchHint').textContent = 'Dùng chuột hoặc tay cào lớp giấy đỏ nhé!';

  const words = state.todayWords.length > 0 ? state.todayWords : Object.keys(state.vocab).slice(0, 6);
  $('giftWordCount').textContent = `${words.length} từ`;
  $('giftWordChips').innerHTML = words
    .map((id) => {
      const it = ITEM_MAP[id];
      return it ? `<div class="gift-chip"><strong class="zh">${it.hz}</strong> <span style="color:#1F835F;">${it.py}</span></div>` : '';
    })
    .join('');

  initScratchCanvas();
}

function initScratchCanvas() {
  const canvas = $('scratchCanvas');
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#C83430';
  ctx.fillRect(0, 0, w, h);

  // Decorative festive stars/snowflakes on red foil
  ctx.fillStyle = 'rgba(255, 224, 130, 0.35)';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('✦', 22, 34);
  ctx.fillText('福', 94, 82);
  ctx.fillText('✦', 168, 42);
  ctx.fillText('✦', 44, 126);
  ctx.fillText('✦', 154, 122);

  let drawing = false;
  let strokes = 0;

  const scratchAt = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * w;
    const y = ((clientY - rect.top) / rect.height) * h;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    strokes++;
    if (strokes > 14 && !giftSession.claimed) {
      revealGiftPrize();
    }
  };

  canvas.onpointerdown = (e) => {
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    scratchAt(e.clientX, e.clientY);
  };
  canvas.onpointermove = (e) => {
    if (drawing) scratchAt(e.clientX, e.clientY);
  };
  canvas.onpointerup = () => { drawing = false; };
  canvas.onpointercancel = () => { drawing = false; };
}

function revealGiftPrize() {
  if (!giftSession || giftSession.claimed) return;
  giftSession.claimed = true;
  const canvas = $('scratchCanvas');
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

  const { prize } = giftSession;
  state.money += prize.money;
  state.rep += prize.rep;
  sound.play('fanfare');
  $('scratchHint').textContent = `🎉 Đã nhận: ${prize.title}!`;
  updateHud();
  persistState();
}

function advanceToNextMorning() {
  if (giftSession && !giftSession.claimed) {
    revealGiftPrize();
  }
  state.day += 1;
  state.phase = 'morning';
  state.todayWords = [];
  if (hasPetBuff('dailyLuck')) {
    state.money += 30;
  }
  persistState();
  openStreet(1010);

  if (state.day === 2 && !currentUser) {
    openAuthModal('save');
  } else {
    showToast(
      hasPetBuff('dailyLuck')
        ? `Chào sáng ngày ${state.day}! Cá chép Koi mang lộc +¥30!`
        : `Chào sáng ngày ${state.day}! Ra Chợ sỉ chọn món mới nhé.`
    );
  }
}

// ---------- Screen 8: Business Licenses (Văn phòng Phố Tàu · Thi dịch câu) ----------
function openLicence() {
  showScreen('scrLicence');
  $('licOverview').classList.remove('hidden');
  $('licExamModal').classList.add('hidden');
  renderLicenceView();
}

function renderLicenceView() {
  $('licCatList').innerHTML = CATEGORIES.map((c) => {
    const catItems = ITEMS.filter((i) => i.cat === c.id);
    const soldUnique = catItems.filter((i) => (state.soldCounts[i.id] || 0) > 0).length;
    return `<button type="button" class="lic-cat-btn ${licCat === c.id ? 'active' : ''}" data-lcat="${c.id}">
      <span style="display:inline-flex;align-items:center;gap:5px;">
        ${renderItemIcon(c.icon, 18)}
        <span>${c.hz} ${c.vi}</span>
      </span>
      <span style="color:var(--muted);">${soldUnique}/${catItems.length}</span>
    </button>`;
  }).join('');

  $('licCatList')
    .querySelectorAll('[data-lcat]')
    .forEach((b) => {
      b.onclick = () => { licCat = b.dataset.lcat; sound.play('click'); renderLicenceView(); };
    });

  const curCat = CATEGORIES.find((c) => c.id === licCat) || CATEGORIES[0];
  const catItems = ITEMS.filter((i) => i.cat === curCat.id);
  const soldItems = catItems.filter((i) => (state.soldCounts[i.id] || 0) > 0);
  // Show up to 3 actual sold-item SVG icons in the mint header (or category icon if 0 sold)
  const bannerIcons = soldItems.length > 0 ? soldItems.slice(0, 3) : [{ id: curCat.icon }];
  $('licCatIcon').innerHTML = `<div style="display:flex;align-items:center;gap:4px;">${bannerIcons.map((it) => renderItemIcon(it.id, 28)).join('')}</div>`;
  $('licCatHeadline').textContent = `${curCat.vi} đã bán được: ${soldItems.length} món`;
  $('licCatWords').textContent =
    soldItems.length > 0 ? soldItems.map((i) => i.hz).join(' · ') : 'Chưa bán món nào trong danh mục này';

  $('licExamsList').innerHTML = LICENSE_EXAMS.map((ex) => {
    const rec = state.licenses[ex.id] || {};
    const passed = !!rec.passed;
    const paid = !!rec.paid;
    const locked = state.day < ex.unlockDay;
    const examPool = ITEMS.filter((i) => ex.cats.includes(i.cat));
    const badgeItems = examPool.slice(0, 6);
    const slotsHtml = badgeItems
      .map((it) => {
        const revealed = passed && (state.vocab[it.id] || (state.soldCounts[it.id] || 0) > 0);
        return revealed
          ? `<span class="lic-slot-circle unlocked" title="${it.hz} (${it.vi})">${renderItemIcon(it.id, 18)}</span>`
          : `<span class="lic-slot-circle">?</span>`;
      })
      .join('');

    const fee = ex.fee || 20;
    const btnLabel = paid ? 'Thi lại · miễn phí' : `Thi dịch câu · ¥${fee}`;

    return `
      <div class="lic-exam-row">
        <div style="min-width:144px;">
          <strong style="font-size:12.5px;display:block;">${ex.title}</strong>
          <div style="font-size:10.5px;color:var(--muted);">
            Ngày ${ex.unlockDay} · ${examPool.length} món · <strong style="color:#C45A00;">dịch 10 câu</strong>
          </div>
        </div>
        <div class="lic-slots">${slotsHtml}</div>
        <div style="flex-shrink:0;">
          ${
            passed
              ? `<span class="lic-granted-pill">Đã cấp ✓</span>`
              : locked
              ? `<button type="button" class="btn btn-paper btn-sm" style="min-width:104px;background:#EAE0CC;border-color:transparent;box-shadow:none;color:#8A7660;" disabled>Mở ngày ${ex.unlockDay}</button>`
              : `<button type="button" class="btn btn-red btn-sm" style="min-width:104px;padding:6px 10px;font-size:11.5px;" data-exam="${ex.id}">${btnLabel}</button>`
          }
        </div>
      </div>`;
  }).join('');

  $('licExamsList')
    .querySelectorAll('[data-exam]')
    .forEach((b) => {
      b.onclick = () => startLicenseExam(b.dataset.exam);
    });
}

function viQtyWord(q, cap = false) {
  if (q === 1) return cap ? 'Một' : 'một';
  if (q === 2) return cap ? 'Hai' : 'hai';
  return String(q);
}

function capFirst(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function buildSentenceVariant(pattern, item, qty, priceOverride = null) {
  const qz = qtyToChinese(qty, item.mw);
  if (pattern === 'want') {
    return {
      hz: `我要${qz.hz}${item.mw}${item.hz}。`,
      py: `Wǒ yào ${qz.py} ${item.mwPy} ${item.py}.`,
      vi: `Tôi muốn ${viQtyWord(qty)} ${item.vi}.`,
      hasQty: true,
    };
  }
  if (pattern === 'wantBuy') {
    return {
      hz: `我想买${qz.hz}${item.mw}${item.hz}。`,
      py: `Wǒ xiǎng mǎi ${qz.py} ${item.mwPy} ${item.py}.`,
      vi: `Tôi muốn mua ${viQtyWord(qty)} ${item.vi}.`,
      hasQty: true,
    };
  }
  if (pattern === 'buy') {
    return {
      hz: `我买${qz.hz}${item.mw}${item.hz}。`,
      py: `Wǒ mǎi ${qz.py} ${item.mwPy} ${item.py}.`,
      vi: `Tôi mua ${viQtyWord(qty)} ${item.vi}.`,
      hasQty: true,
    };
  }
  if (pattern === 'pleaseGive') {
    return {
      hz: `请给我${qz.hz}${item.mw}${item.hz}。`,
      py: `Qǐng gěi wǒ ${qz.py} ${item.mwPy} ${item.py}.`,
      vi: `Làm ơn đưa tôi ${viQtyWord(qty)} ${item.vi}.`,
      hasQty: true,
    };
  }
  if (pattern === 'boss') {
    return {
      hz: `老板，来${qz.hz}${item.mw}${item.hz}！`,
      py: `Lǎobǎn, lái ${qz.py} ${item.mwPy} ${item.py}!`,
      vi: `Chủ tiệm ơi, cho ${viQtyWord(qty)} ${item.vi}!`,
      hasQty: true,
    };
  }
  if (pattern === 'thisIs') {
    return {
      hz: `这是${item.hz}。`,
      py: `Zhè shì ${item.py}.`,
      vi: `Đây là ${item.vi}.`,
      hasQty: false,
    };
  }
  if (pattern === 'hasQ') {
    return {
      hz: `有${item.hz}吗？`,
      py: `Yǒu ${item.py} ma?`,
      vi: `Có ${item.vi} không?`,
      hasQty: false,
    };
  }
  // 'price' pattern: e.g. 两瓶绿茶十块。 / 一瓶水三块。
  const total = priceOverride != null ? priceOverride : item.price * qty;
  const pz = priceToChinese(total);
  return {
    hz: `${qz.hz}${item.mw}${item.hz}${pz.hz}。`,
    py: `${capFirst(qz.py)} ${item.mwPy} ${item.py} ${pz.py}.`,
    vi: `${viQtyWord(qty, true)} ${item.vi} giá ¥${total}.`,
    hasQty: true,
    isPrice: true,
    total,
  };
}

function buildLicenseExamQuestions(ex) {
  // 100% authentic original rule: ONLY test words the player has actually selected & learned in their shop!
  const learnedItems = Object.keys(state.vocab)
    .map((id) => ITEM_MAP[id])
    .filter(Boolean);
  const starterPool = DAY1_STARTER_IDS.map((id) => ITEM_MAP[id]).filter(Boolean);

  const poolMap = new Map();
  shuffle(learnedItems).forEach((it) => poolMap.set(it.id, it));
  // Safety fallback ONLY if player somehow has fewer than 4 learned words (so 4-choice options stay valid)
  if (poolMap.size < 4) {
    starterPool.forEach((it) => poolMap.set(it.id, it));
  }
  const pool = [...poolMap.values()];

  // Progressive difficulty schedules — strictly ordered Easy -> Medium -> Hard -> Hardest (Q1 -> Q10)
  // AND scaling smoothly across license tiers (Day 3 -> Day 4-5 -> Day 6-7 -> Day 8 Master)!
  const tierIdx = Math.max(0, LICENSE_EXAMS.findIndex((e) => e.id === ex.id));
  let schedule;
  if (tierIdx === 0) {
    // Ngày 3 (Cấp 1 · Nhẹ nhàng): 5 Trung+Pinyin -> 2 Việt→Trung -> 2 Chỉ nghe -> 1 Ẩn Pinyin giá tiền
    schedule = [
      { mode: 'zh2vi', pattern: 'thisIs', qty: 1, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'want', qty: 1, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'hasQ', qty: 1, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'want', qty: 2, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'wantBuy', qty: 1, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'want', qty: 1, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'want', qty: 2, diff: 'Trung bình' },
      { mode: 'listen', pattern: 'thisIs', qty: 1, diff: 'Khá' },
      { mode: 'listen', pattern: 'want', qty: 2, diff: 'Khá' },
      { mode: 'zh_nopy', pattern: 'price', qty: 1, diff: 'Khó' },
    ];
  } else if (tierIdx <= 2) {
    // Ngày 4–5 (Cấp 2–3 · Cân bằng): 3 Trung+Pinyin -> 3 Việt→Trung -> 2 Chỉ nghe -> 2 Ẩn Pinyin giá tiền
    schedule = [
      { mode: 'zh2vi', pattern: 'thisIs', qty: 1, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'wantBuy', qty: 2, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'hasQ', qty: 1, diff: 'Dễ' },
      { mode: 'vi2zh', pattern: 'want', qty: 1, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'wantBuy', qty: 2, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'boss', qty: 2, diff: 'Trung bình' },
      { mode: 'listen', pattern: 'want', qty: 1, diff: 'Khá' },
      { mode: 'listen', pattern: 'buy', qty: 2, diff: 'Khá' },
      { mode: 'zh_nopy', pattern: 'price', qty: 1, diff: 'Khó' },
      { mode: 'zh_nopy', pattern: 'price', qty: 2, diff: 'Khó' },
    ];
  } else if (tierIdx <= 4) {
    // Ngày 6–7 (Cấp 4–5 · Nâng cao): 2 Trung+Pinyin -> 3 Việt→Trung -> 2 Chỉ nghe -> 3 Ẩn Pinyin
    schedule = [
      { mode: 'zh2vi', pattern: 'wantBuy', qty: 2, diff: 'Dễ' },
      { mode: 'zh2vi', pattern: 'pleaseGive', qty: 2, diff: 'Dễ' },
      { mode: 'vi2zh', pattern: 'want', qty: 2, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'boss', qty: 1, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'pleaseGive', qty: 2, diff: 'Trung bình' },
      { mode: 'listen', pattern: 'hasQ', qty: 1, diff: 'Khá' },
      { mode: 'listen', pattern: 'wantBuy', qty: 2, diff: 'Khá' },
      { mode: 'zh_nopy', pattern: 'pleaseGive', qty: 2, diff: 'Khó' },
      { mode: 'zh_nopy', pattern: 'price', qty: 1, diff: 'Khó' },
      { mode: 'zh_nopy', pattern: 'price', qty: 2, diff: 'Khó' },
    ];
  } else {
    // Ngày 8+ (Tổng hợp HSK 3–4 · Thử thách cao nhất): 1 Trung+Pinyin -> 3 Việt→Trung -> 3 Chỉ nghe -> 3 Ẩn Pinyin
    schedule = [
      { mode: 'zh2vi', pattern: 'pleaseGive', qty: 2, diff: 'Dễ' },
      { mode: 'vi2zh', pattern: 'wantBuy', qty: 2, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'boss', qty: 2, diff: 'Trung bình' },
      { mode: 'vi2zh', pattern: 'pleaseGive', qty: 1, diff: 'Trung bình' },
      { mode: 'listen', pattern: 'want', qty: 2, diff: 'Khá' },
      { mode: 'listen', pattern: 'boss', qty: 1, diff: 'Khá' },
      { mode: 'listen', pattern: 'pleaseGive', qty: 2, diff: 'Khá' },
      { mode: 'zh_nopy', pattern: 'boss', qty: 2, diff: 'Khó' },
      { mode: 'zh_nopy', pattern: 'price', qty: 2, diff: 'Khó' },
      { mode: 'zh_nopy', pattern: 'price', qty: 2, diff: 'Khó' },
    ];
  }

  return schedule.map((spec, idx) => {
    const item = pool[idx % pool.length];
    const qty = spec.qty || (Math.random() < 0.5 ? 1 : 2);
    const otherQty = qty === 1 ? 2 : 1;
    const correct = buildSentenceVariant(spec.pattern, item, qty);
    const others = shuffle(pool.filter((x) => x.id !== item.id));

    const optList = [{ ...correct, correct: true }];
    const seenKeys = new Set([spec.mode === 'vi2zh' ? correct.hz : correct.vi]);

    const pushCandidate = (cand) => {
      const key = spec.mode === 'vi2zh' ? cand.hz : cand.vi;
      if (seenKeys.has(key) || optList.length >= 4) return;
      seenKeys.add(key);
      optList.push({ ...cand, correct: false });
    };

    if (spec.pattern === 'price') {
      // Distractor 1: same item, opposite qty
      pushCandidate(buildSentenceVariant('price', item, otherQty));
      // Distractor 2: same item & qty, nearby wrong price
      const altPrice = Math.max(2, correct.total + (Math.random() < 0.5 ? 2 : -2) || 4);
      pushCandidate(buildSentenceVariant('price', item, qty, altPrice === correct.total ? correct.total + 3 : altPrice));
      // Distractor 3+: different learned items
      for (const o of others) pushCandidate(buildSentenceVariant('price', o, qty));
    } else if (correct.hasQty) {
      // Distractor 1: same item, opposite qty (tests 一 vs 两!)
      pushCandidate(buildSentenceVariant(spec.pattern, item, otherQty));
      // Distractors 2-3: different learned items with authentic measure words
      for (const o of others) pushCandidate(buildSentenceVariant(spec.pattern, o, qty));
    } else {
      for (const o of others) pushCandidate(buildSentenceVariant(spec.pattern, o, 1));
    }

    return {
      mode: spec.mode,
      pattern: spec.pattern,
      diff: spec.diff || 'Trung bình',
      item,
      correct,
      options: shuffle(optList),
    };
  });
}

function startLicenseExam(examId) {
  const ex = LICENSE_EXAMS.find((e) => e.id === examId);
  if (!ex) return;
  const rec = state.licenses[ex.id] || {};
  const fee = ex.fee || 20;

  if (!rec.paid && state.money >= fee) {
    state.money -= fee;
    state.licenses[ex.id] = { ...rec, paid: true };
    persistState();
    updateHud();
    showToast(`Đã đóng lệ phí thi ¥${fee} · thi lại không mất thêm!`);
  } else if (!rec.paid) {
    state.licenses[ex.id] = { ...rec, paid: true };
    persistState();
    showToast('Văn phòng Phố Tàu hỗ trợ miễn phí lệ phí thi cho bạn!');
  }

  const questions = buildLicenseExamQuestions(ex);
  // Prefetch all 10 exam Chinese sentences for instant zero-lag audio
  questions.forEach((q) => sound.prefetch(q.correct.hz));
  examSession = { exam: ex, questions, idx: 0, score: 0, locked: false };

  $('licExamModal').classList.remove('hidden');
  $('btnExamQuit').onclick = () => {
    sound.play('click');
    $('licExamModal').classList.add('hidden');
    renderLicenceView();
  };
  renderExamQuestion();
}

function renderExamQuestion() {
  const es = examSession;
  if (!es) return;

  if (es.idx >= es.questions.length) {
    const passed = es.score >= 7;
    if (passed) {
      state.licenses[es.exam.id] = { ...(state.licenses[es.exam.id] || {}), paid: true, passed: true, score: es.score };
      if (es.exam.rewardMoney > 0) state.money += es.exam.rewardMoney;
      state.rep += es.exam.rewardRep;
      sound.play('fanfare');
      showToast(
        `🎉 Chúc mừng! Đúng ${es.score}/10 câu · Cấp phép "${es.exam.title}" (+${es.exam.rewardRep} Uy tín)! Ra Chợ sỉ nhập hàng mới ngay!`
      );
      persistState();
      updateHud();
    } else {
      sound.play('wrong');
      showToast(`Mới đúng ${es.score}/10 câu (cần đúng 7 câu). Ôn lại rồi thi lại miễn phí nhé!`);
    }
    $('licExamModal').classList.add('hidden');
    renderLicenceView();
    return;
  }

  const q = es.questions[es.idx];
  es.locked = false;

  $('examProgress').textContent = `Câu ${es.idx + 1}/10 (${q.diff || 'Dễ'}) · cần đúng 7 câu`;
  $('examScore').textContent = `Đúng ${es.score}`;
  $('examBarFill').style.width = `${Math.round((es.idx / 10) * 100)}%`;

  const mainEl = $('examPrompt');
  const subEl = $('examSub');
  const spkEl = $('btnExamSpeak');

  if (q.mode === 'vi2zh') {
    mainEl.classList.remove('zh');
    mainEl.textContent = q.correct.vi;
    subEl.textContent = 'Chọn câu tiếng Trung đúng nghĩa';
    spkEl.onclick = () => sound.speak(q.correct.hz);
    $('examChoices').innerHTML = q.options
      .map(
        (opt, i) => `<button type="button" class="lic-exam-opt zh" data-eidx="${i}" style="font-size:16px;">${opt.hz}</button>`
      )
      .join('');
  } else if (q.mode === 'listen') {
    mainEl.classList.remove('zh');
    mainEl.textContent = '🔊 Nghe câu này';
    subEl.textContent = 'Chỉ nghe thôi! Bấm loa nghe lại';
    spkEl.onclick = () => sound.speak(q.correct.hz);
    sound.speak(q.correct.hz);
    $('examChoices').innerHTML = q.options
      .map(
        (opt, i) => `<button type="button" class="lic-exam-opt" data-eidx="${i}">${opt.vi}</button>`
      )
      .join('');
  } else if (q.mode === 'zh2vi') {
    mainEl.classList.add('zh');
    mainEl.textContent = q.correct.hz;
    subEl.textContent = q.correct.py;
    spkEl.onclick = () => sound.speak(q.correct.hz);
    sound.speak(q.correct.hz);
    $('examChoices').innerHTML = q.options
      .map(
        (opt, i) => `<button type="button" class="lic-exam-opt" data-eidx="${i}">${opt.vi}</button>`
      )
      .join('');
  } else {
    // 'zh_nopy': Chinese sentence WITHOUT pinyin (tests reading Hanzi + prices!)
    mainEl.classList.add('zh');
    mainEl.textContent = q.correct.hz;
    subEl.textContent = 'Đọc chữ Hán (ẩn Pinyin) rồi chọn nghĩa đúng';
    spkEl.onclick = () => sound.speak(q.correct.hz);
    sound.speak(q.correct.hz);
    $('examChoices').innerHTML = q.options
      .map(
        (opt, i) => `<button type="button" class="lic-exam-opt" data-eidx="${i}">${opt.vi}</button>`
      )
      .join('');
  }

  $('examChoices')
    .querySelectorAll('[data-eidx]')
    .forEach((btn) => {
      btn.onclick = () => {
        if (es.locked) return;
        es.locked = true;
        const picked = q.options[Number(btn.dataset.eidx)];
        const allBtns = [...$('examChoices').querySelectorAll('[data-eidx]')];
        allBtns.forEach((b) => (b.disabled = true));

        // On listening questions, reveal the hidden Chinese sentence + pinyin immediately during feedback!
        if (q.mode === 'listen') {
          mainEl.classList.add('zh');
          mainEl.textContent = q.correct.hz;
          subEl.textContent = q.correct.py;
        }

        if (picked.correct) {
          es.score++;
          $('examScore').textContent = `Đúng ${es.score}`;
          btn.classList.add('right');
          sound.play('correct');
          if (q.mode === 'vi2zh') sound.speak(q.correct.hz);
        } else {
          btn.classList.add('wrong', 'shake');
          const rightIdx = q.options.findIndex((o) => o.correct);
          if (rightIdx >= 0 && allBtns[rightIdx]) allBtns[rightIdx].classList.add('right');
          sound.play('wrong');
        }

        $('examBarFill').style.width = `${Math.round(((es.idx + 1) / 10) * 100)}%`;

        setTimeout(() => {
          es.idx++;
          renderExamQuestion();
        }, picked.correct ? 680 : 1050);
      };
    });
}

// ---------- Modals: Vocab, Measure Words, Auth/OTP, Settings, Tutorial, Tea, Leaderboard ----------
let vocabCat = 'all';
let vocabLevelFilter = 0; // 0 = all, 1 = Gặp, 2 = Nhận ra, 3 = Thuộc

function openVocabModal() {
  $('modVocab').classList.remove('hidden');
  renderVocabModal();
}

function renderVocabModal() {
  const learnedIds = Object.keys(state.vocab);
  const seen = learnedIds.filter((id) => state.vocab[id].level === 1).length;
  const recog = learnedIds.filter((id) => state.vocab[id].level === 2).length;
  const mastered = learnedIds.filter((id) => state.vocab[id].level === 3).length;

  $('vocabStats').innerHTML = `
    <div class="srs-filter-row">
      <button type="button" class="srs-pill ${vocabLevelFilter === 0 ? 'active' : ''}" data-vlvl="0">${learnedIds.length} từ</button>
      <button type="button" class="srs-pill ${vocabLevelFilter === 1 ? 'active' : ''}" data-vlvl="1">🟡 ${seen} Gặp</button>
      <button type="button" class="srs-pill ${vocabLevelFilter === 2 ? 'active' : ''}" data-vlvl="2">🔵 ${recog} Nhận ra</button>
      <button type="button" class="srs-pill ${vocabLevelFilter === 3 ? 'active' : ''}" data-vlvl="3">🟢 ${mastered} Thuộc</button>
    </div>`;

  $('vocabStats')
    .querySelectorAll('[data-vlvl]')
    .forEach((b) => {
      b.onclick = () => { vocabLevelFilter = Number(b.dataset.vlvl); sound.play('click'); renderVocabModal(); };
    });

  $('vocabCats').innerHTML = [
    `<button type="button" class="lic-cat-btn ${vocabCat === 'all' ? 'active' : ''}" data-vcat="all"><span>Tất cả</span><span>${learnedIds.length}</span></button>`,
    ...CATEGORIES.map((c) => {
      const cnt = learnedIds.filter((id) => ITEM_MAP[id]?.cat === c.id).length;
      if (cnt === 0) return '';
      return `<button type="button" class="lic-cat-btn ${vocabCat === c.id ? 'active' : ''}" data-vcat="${c.id}"><span>${c.hz} ${c.vi}</span><span>${cnt}</span></button>`;
    }),
  ].join('');

  $('vocabCats')
    .querySelectorAll('[data-vcat]')
    .forEach((b) => {
      b.onclick = () => { vocabCat = b.dataset.vcat; sound.play('click'); renderVocabModal(); };
    });

  const shown = learnedIds.filter(
    (id) =>
      (vocabCat === 'all' || ITEM_MAP[id]?.cat === vocabCat) &&
      (vocabLevelFilter === 0 || state.vocab[id]?.level === vocabLevelFilter)
  );
  $('vocabGrid').innerHTML =
    shown.length === 0
      ? '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:32px;">Chưa có từ nào trong mục này — ra Chợ sỉ nhập hàng để học thêm nhé!</div>'
      : shown
          .map((id) => {
            const it = ITEM_MAP[id];
            const rec = state.vocab[id];
            const lvl = rec.level;
            const stale = state.day - (rec.lastDay || state.day) >= 2 && lvl < 3;
            return `
              <button type="button" class="vocab-card" data-vspeak="${it.hz}" title="Bấm để nghe phát âm ${it.hz}">
                ${stale ? '<span class="forget-dot" title="Lâu chưa gặp lại, dễ quên"></span>' : ''}
                <div class="srs-dots">
                  <span class="srs-dot ${lvl >= 1 ? (lvl === 1 ? 'seen' : 'on') : ''}"></span>
                  <span class="srs-dot ${lvl >= 2 ? 'on' : ''}"></span>
                  <span class="srs-dot ${lvl >= 3 ? 'on' : ''}"></span>
                </div>
                <div>${renderItemIcon(id, 30)}</div>
                <div class="zh" style="font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:4px;">
                  <span>${it.hz}</span>
                  <span style="font-size:12px;background:var(--mintl);border:1.5px solid var(--ink);border-radius:6px;padding:0 3px;">🔊</span>
                </div>
                <div style="font-size:11px;color:#1F835F;font-weight:700;">${it.py} · <span class="zh">${it.mw}</span></div>
                <div style="font-size:11px;color:var(--muted);">${it.vi}</div>
              </button>`;
          })
          .join('');

  $('vocabGrid')
    .querySelectorAll('[data-vspeak]')
    .forEach((b) => {
      b.onclick = () => sound.speak(b.dataset.vspeak);
    });
}

function openMeasureModal(highlightMw = null) {
  $('modMeasure').classList.remove('hidden');
  // Put highlighted measure word first if requested from Flashcard/Market
  const list = highlightMw
    ? [...MEASURE_WORDS.filter((m) => m.mw === highlightMw), ...MEASURE_WORDS.filter((m) => m.mw !== highlightMw)]
    : MEASURE_WORDS;

  $('measureGrid').innerHTML = list
    .map((m) => {
      const isHi = highlightMw && m.mw === highlightMw;
      const sampleHtml = (m.sampleIds || [])
        .map((id) => {
          const it = ITEM_MAP[id];
          if (!it) return '';
          const q1 = qtyToChinese(1, m.mw);
          return `<button type="button" class="mw-sample-chip" data-mwspeak="${q1.hz}${m.mw}${it.hz}" title="${q1.py} ${m.py} ${it.py}">
            ${renderItemIcon(id, 16)} <span class="zh">${it.hz}</span> (${it.vi})
          </button>`;
        })
        .join('');

      return `
        <div class="mw-card ${isHi ? 'highlight' : ''}">
          <div class="mw-card-head">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <span class="mw-badge-zh zh">${m.mw}</span>
              <div style="min-width:0;">
                <div style="font-size:13px;font-weight:900;color:#1F835F;">${m.py} · <span style="color:var(--ink);">${m.vi}</span></div>
                <div style="font-size:11.5px;color:#C24E00;font-weight:800;">VD: <span class="zh">${m.exampleHz}</span> (${m.examplePy})</div>
              </div>
            </div>
            <button type="button" class="speak-btn" style="width:30px;height:30px;font-size:14px;" data-mwspeak="${m.exampleHz}" title="Nghe ví dụ">🔊</button>
          </div>
          <div style="font-size:11px;color:var(--muted);line-height:1.4;">${m.rule}</div>
          <div class="mw-samples">${sampleHtml}</div>
        </div>`;
    })
    .join('');

  $('measureGrid')
    .querySelectorAll('[data-mwspeak]')
    .forEach((b) => {
      b.onclick = () => sound.speak(b.dataset.mwspeak);
    });
  $('measureGrid').scrollTop = 0;
}

function openAuthModal(mode = 'save') {
  authMode = mode;
  $('modAuth').classList.remove('hidden');
  $('authError').textContent = '';
  $('authStepCode').classList.add('hidden');
  $('authDevHint').classList.add('hidden');

  if (currentUser && mode !== 'restore') {
    $('authRibbonZh').textContent = '云存档';
    $('authRibbonVi').textContent = 'Tài khoản lưu mây';
    $('authDesc').textContent = 'Tiệm của bạn đang được bảo vệ trên cơ sở dữ liệu SQLite.';
    $('authStepEmail').classList.add('hidden');
    $('authLoggedInfo').classList.remove('hidden');
    $('authUserEmail').textContent = currentUser.email;
  } else {
    $('authStepEmail').classList.remove('hidden');
    $('authLoggedInfo').classList.add('hidden');
    if (mode === 'restore') {
      $('authRibbonZh').textContent = '回店';
      $('authRibbonVi').textContent = 'Về tiệm cũ';
      $('authDesc').innerHTML = 'Nhập email bạn đã dùng để lưu tiệm. Hệ thống sẽ gửi mã OTP 6 số để khôi phục dữ liệu từ SQLite.';
    } else {
      $('authRibbonZh').textContent = '存档';
      $('authRibbonVi').textContent = 'Lưu tiệm lên mây';
      $('authDesc').innerHTML = 'Nhập email để lưu tiệm vĩnh viễn vào SQLite và nhận ngay lì xì <strong style="white-space:nowrap;">+¥50!</strong>';
    }
    $('authEmailInput').focus();
  }
}

async function handleSendOtp() {
  const email = $('authEmailInput').value.trim();
  $('authError').textContent = '';
  if (!email) {
    $('authError').textContent = 'Vui lòng nhập email của bạn.';
    return;
  }
  $('btnSendOtp').disabled = true;
  try {
    const res = await api.requestOtp(email, authMode);
    pendingOtpEmail = res.email;
    $('authStepCode').classList.remove('hidden');
    if (res.devCode) {
      $('authDevHint').classList.remove('hidden');
      $('authDevHint').innerHTML = `🔧 Chế độ local dev (chưa cấu hình SMTP): Mã OTP của bạn là <strong style="font-size:16px;letter-spacing:2px;color:#D83232;">${res.devCode}</strong>`;
      $('authCodeInput').value = res.devCode;
    } else {
      $('authDevHint').classList.remove('hidden');
      $('authDevHint').textContent = res.message;
    }
    $('authCodeInput').focus();
    sound.play('click');
  } catch (err) {
    $('authError').textContent = err.message;
    sound.play('wrong');
  } finally {
    $('btnSendOtp').disabled = false;
  }
}

async function handleVerifyOtp() {
  const code = $('authCodeInput').value.trim();
  $('authError').textContent = '';
  $('btnVerifyOtp').disabled = true;
  try {
    const overwrite = authMode === 'save' && state.onboardDone;
    const res = await api.verifyOtp(pendingOtpEmail, code, overwrite ? state : null, overwrite);
    currentUser = res.user;

    if (authMode === 'restore' && res.state) {
      state = {
        ...createDefaultState(),
        ...res.state,
        avatar: { ...createDefaultState().avatar, ...(res.state.avatar || {}) },
      };
      persistState(false);
      $('modAuth').classList.add('hidden');
      sound.play('fanfare');
      showToast(`Chào mừng quay lại "${state.shopName}" · Ngày ${state.day}!`);
      openStreet(1010);
      return;
    }

    if (!state.cloudBonusClaimed && state.onboardDone) {
      state.cloudBonusClaimed = true;
      state.money += 50;
      showToast('☁ Đã lưu tiệm lên SQLite & nhận lì xì +¥50!');
    } else {
      showToast('☁ Đã kết nối & đồng bộ tiệm thành công!');
    }
    persistState(true);
    updateHud();
    sound.play('fanfare');
    $('modAuth').classList.add('hidden');
  } catch (err) {
    $('authError').textContent = err.message;
    sound.play('wrong');
  } finally {
    $('btnVerifyOtp').disabled = false;
  }
}

function openTeaModal() {
  $('modTea').classList.remove('hidden');
  if (state.guardHired) {
    $('teaBody').innerHTML =
      '<strong>Anh Hổ (保安 虎哥):</strong> "Yên tâm nhé chủ tiệm! Có tôi đứng canh trước cửa, đám trộm vặt không dám bén mảng đâu!"';
    $('teaActions').innerHTML = `<button type="button" class="btn btn-mint btn-sm" data-close="modTea">Cảm ơn Anh Hổ!</button>`;
  } else if (state.stage < 2) {
    $('teaBody').innerHTML =
      '<strong>Anh Hổ (虎哥):</strong> "Tiệm nhỏ giai đoạn 1 cứ tự hô <strong>站住！</strong> (Đứng lại!) khi thấy trộm nhé! Khi nào nâng cấp lên <strong>便利店 (GĐ2)</strong>, tôi sẽ nhận làm bảo vệ <strong>保安</strong> cho tiệm với phí ¥200."';
    $('teaActions').innerHTML = `<button type="button" class="btn btn-mint btn-sm" data-close="modTea">Đã hiểu!</button>`;
  } else {
    const jobs = shuffle([
      { hz: '保安', py: 'bǎo’ān', ok: true },
      { hz: '司机', py: 'sījī', ok: false },
      { hz: '医生', py: 'yīshēng', ok: false },
      { hz: '老师', py: 'lǎoshī', ok: false },
    ]);
    sound.prefetch('保安');
    $('teaBody').innerHTML = `
      <div style="margin-bottom:8px;">
        <strong>虎哥: <span class="zh">你要请什么人？</span></strong> (Bạn muốn thuê người gì?)<br/>
        <span style="font-size:12px;color:var(--muted);">Thuê bảo vệ canh tiệm vĩnh viễn: phí <strong>¥200</strong> (bạn đang có ¥${state.money}). Chọn đúng nghề để thuê:</span>
      </div>
      <div class="quiz-grid" id="teaJobQuiz" style="max-width:none;">
        ${jobs
          .map(
            (j, i) => `<button type="button" class="quiz-opt" data-jidx="${i}">
              <span class="zh" style="font-size:16px;font-weight:900;">${j.hz}</span>
              <span style="font-size:11.5px;color:#1F835F;font-weight:700;margin-left:4px;">${j.py}</span>
            </button>`
          )
          .join('')}
      </div>`;
    $('teaActions').innerHTML = `<button type="button" class="btn btn-paper btn-sm" data-close="modTea">Ra phố</button>`;
    $('teaJobQuiz')
      .querySelectorAll('[data-jidx]')
      .forEach((b) => {
        b.onclick = () => {
          const picked = jobs[Number(b.dataset.jidx)];
          if (!picked.ok) {
            b.classList.add('wrong', 'shake');
            b.disabled = true;
            sound.play('wrong');
            showToast(`"${picked.hz}" không phải bảo vệ! Hãy chọn đúng từ "bảo vệ" nhé.`);
            return;
          }
          if (state.money < 200) {
            sound.play('wrong');
            showToast('Chưa đủ ¥200 để thuê 保安 虎哥!');
            return;
          }
          b.classList.add('right');
          state.money -= 200;
          state.guardHired = true;
          sound.play('fanfare');
          sound.speak('保安');
          persistState();
          updateHud();
          renderStreet();
          setTimeout(() => {
            $('modTea').classList.add('hidden');
            showToast('🛡 Đã thuê 保安 虎哥 (Anh Hổ)! Anh ấy sẽ tự động tóm trộm giúp bạn!');
          }, 420);
        };
      });
  }
  $('teaActions').querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => $('modTea').classList.add('hidden')));
}

async function openLeaderboard() {
  $('modBoard').classList.remove('hidden');
  $('boardList').innerHTML = '<div style="text-align:center;padding:24px;color:var(--muted);">Đang tải bảng xếp hạng từ SQLite...</div>';
  try {
    const res = await api.leaderboard();
    const list = res.entries || [];
    if (list.length === 0) {
      $('boardList').innerHTML =
        '<div style="text-align:center;padding:24px;color:var(--muted);">Chưa có chủ tiệm nào lưu mây. Hãy bấm "☁ Lưu tiệm" để ghi danh lên bảng vàng nhé!</div>';
      return;
    }
    $('boardList').innerHTML = list
      .map(
        (e, i) => `
        <div class="ledger-row" style="padding:8px 10px;">
          <span><strong>#${i + 1}</strong> ${e.shop_name} <small style="color:var(--muted);">(Ngày ${e.day} · GĐ${e.stage})</small></span>
          <span>⭐ ${e.reputation} UT · 📚 ${e.words_learned} từ · ¥${e.money}</span>
        </div>`
      )
      .join('');
  } catch {
    $('boardList').innerHTML = '<div style="text-align:center;padding:20px;color:var(--red);">Không tải được bảng xếp hạng.</div>';
  }
}

function openTutorial(step = 0) {
  tutStep = step;
  $('modTutorial').classList.remove('hidden');
  const steps = [
    {
      title: 'Bước 1/3 · Sáng: ra Chợ sỉ nhập hàng',
      visual: `<div style="display:flex;justify-content:center;gap:12px;">${renderItemIcon('apple', 48)}${renderItemIcon('watermelon', 48)}${renderItemIcon('coffee', 48)}</div>`,
      desc: 'Mỗi món hàng tương ứng 1 từ tiếng Trung. Nghe phát âm, trả lời trắc nghiệm và chọn số lượng theo lượng từ (个, 瓶, 杯...) để nhập hàng về tiệm.',
    },
    {
      title: 'Bước 2/3 · Chiều: bán hàng ở tiệm',
      visual: `<div style="font-size:24px;font-weight:900;" class="zh">我要一个西瓜。 🔊</div>`,
      desc: 'Khách vào tiệm sẽ gọi món bằng tiếng Trung. Chạm đúng món trên kệ hoặc tủ lạnh; nếu hết hàng hãy bấm "没有了 · Hết hàng".',
    },
    {
      title: 'Bước 3/3 · Quầy thu ngân: đọc giá nhận tip',
      visual: `<div class="price-lcd" style="display:inline-block;font-size:22px;padding:6px 16px;">¥16 → 十六块</div>`,
      desc: 'Chọn nhanh cách đọc giá tiếng Trung đúng trước khi hết giờ để nhận thêm tiền tip, tăng uy tín và nâng cấp tiệm!',
    },
  ];
  const cur = steps[tutStep];
  $('tutStepTitle').textContent = cur.title;
  $('tutVisual').innerHTML = cur.visual;
  $('tutDesc').textContent = cur.desc;
  $('btnTutNext').textContent = tutStep < 2 ? 'Tiếp →' : 'Bắt đầu chơi!';
}

function tryUpgradeStage() {
  const cur = STAGES.find((s) => s.stage === state.stage);
  if (!cur || !cur.nextRep) {
    showToast('🏆 Bạn đã đạt cấp tối đa — Tổng đại lý Phố Tàu (唐人街总店)!');
    return;
  }
  if (state.rep >= cur.nextRep && state.money >= cur.nextMoney) {
    state.money -= cur.nextMoney;
    state.stage += 1;
    // Authentic Stage 2 Opening Red Envelope (开业红包 +¥300!)
    let bonusMsg = '';
    if (state.stage === 2) {
      state.money += 300;
      bonusMsg = ' Nhận lì xì 开业红包 +¥300! Mở khoá Thối tiền (找钱), Bảo vệ Anh Hổ (保安) & Tiệm thú cưng (宠物店)!';
    } else if (state.stage === 3) {
      state.money += 400;
      bonusMsg = ' Nhận lì xì +¥400 & mở khoá Tiệm robot (机器人店)!';
    } else {
      bonusMsg = ' Đỉnh cao thương gia Phố Tàu!';
    }
    sound.play('fanfare');
    persistState();
    updateHud();
    renderStreet();
    const nextInfo = STAGES.find((s) => s.stage === state.stage);
    showToast(`🎉 开业大吉! Khai trương ${nextInfo.vi} ${nextInfo.zh} (GĐ${state.stage})!${bonusMsg}`);
  } else {
    showToast(`Cần đủ ${cur.nextRep} Uy tín (hiện ${state.rep}) và ¥${cur.nextMoney} (hiện ¥${state.money}) để lên ${cur.nextZh}!`);
  }
}

// ---------- Stage 2: Pet Shop (宠物店) ----------
function openPetShop(tab = 'adopt') {
  $('modPet').classList.remove('hidden');
  $('tabPetAdopt').className = tab === 'adopt' ? 'btn btn-mint btn-sm' : 'btn btn-paper btn-sm';
  $('tabPetCare').className = tab === 'care' ? 'btn btn-mint btn-sm' : 'btn btn-paper btn-sm';
  $('tabPetAdopt').onclick = () => { sound.play('click'); openPetShop('adopt'); };
  $('tabPetCare').onclick = () => { sound.play('click'); openPetShop('care'); };

  const body = $('petModalBody');
  const unlocked = state.stage >= 2;

  if (tab === 'adopt') {
    body.innerHTML = `
      ${!unlocked ? '<div class="otp-box" style="margin:0 0 8px;">🔒 Nâng cấp tiệm lên <strong>便利店 (GĐ2)</strong> để nhận nuôi thú cưng! Bạn có thể bấm từng bé để nghe phát âm tiếng Trung trước.</div>' : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        ${PETS.map((p) => {
          const owned = (state.pets || []).includes(p.id);
          return `
            <div class="panel" style="padding:10px 12px;border-width:2.5px;border-radius:14px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span style="font-size:28px;">${p.emoji}</span>
                  <div>
                    <div class="zh" style="font-size:16px;font-weight:900;">${p.hz} <span style="font-size:12px;color:#1F835F;">${p.py}</span></div>
                    <div style="font-size:12px;font-weight:700;color:var(--muted);">${p.vi}</div>
                  </div>
                </div>
                <button type="button" class="speak-btn" data-pspeak="${p.hz}">🔊</button>
              </div>
              <div style="font-size:11.5px;background:var(--mintl);padding:4px 8px;border-radius:8px;font-weight:700;color:#155E45;">✨ ${p.buff}</div>
              <div style="text-align:right;">
                ${
                  owned
                    ? '<span class="stamp-badge" style="background:#228B67;">✓ Đang đồng hành</span>'
                    : `<button type="button" class="btn btn-orange btn-sm" data-buypet="${p.id}" ${!unlocked ? 'disabled' : ''}>Nhận nuôi · ¥${p.price}</button>`
                }
              </div>
            </div>`;
        }).join('')}
      </div>`;

    body.querySelectorAll('[data-pspeak]').forEach((b) => (b.onclick = () => sound.speak(b.dataset.pspeak)));
    body.querySelectorAll('[data-buypet]').forEach((b) => {
      b.onclick = () => {
        const pet = PETS.find((p) => p.id === b.dataset.buypet);
        if (!pet || state.money < pet.price) {
          sound.play('wrong');
          showToast('Chưa đủ tiền để nhận nuôi bé này!');
          return;
        }
        // Authentic Pet Shop naming quiz: "Chủ tiệm hỏi 你要哪个？ Gọi đúng tên..."
        const opts = shuffle([pet, ...PETS.filter((p) => p.id !== pet.id).slice(0, 3)]);
        sound.prefetch(pet.hz);
        body.innerHTML = `
          <div style="text-align:center;padding:8px 4px;">
            <div style="font-size:44px;margin-bottom:4px;">${pet.emoji}</div>
            <div style="font-size:14px;font-weight:900;margin-bottom:4px;">
              Chủ tiệm hỏi <span class="zh" style="color:var(--red);">你要哪个？</span>
            </div>
            <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">
              Gọi đúng tên tiếng Trung của <strong>${pet.vi}</strong> để đón về (¥${pet.price}):
            </div>
            <div class="quiz-grid" id="petAdoptQuiz" style="max-width:420px;margin:0 auto 10px;">
              ${opts
                .map(
                  (o) => `<button type="button" class="quiz-opt" data-poid="${o.id}">
                    <div class="zh" style="font-size:16px;font-weight:900;">${o.hz}</div>
                    <div style="font-size:11px;color:#1F835F;font-weight:700;">${o.py}</div>
                  </button>`
                )
                .join('')}
            </div>
            <button type="button" class="btn btn-paper btn-sm" id="btnPetQuizBack">← Quay lại</button>
          </div>`;
        $('btnPetQuizBack').onclick = () => { sound.play('click'); openPetShop('adopt'); };
        $('petAdoptQuiz')
          .querySelectorAll('[data-poid]')
          .forEach((ob) => {
            ob.onclick = () => {
              if (ob.dataset.poid !== pet.id) {
                ob.classList.add('wrong', 'shake');
                ob.disabled = true;
                sound.play('wrong');
                return;
              }
              ob.classList.add('right');
              state.money -= pet.price;
              state.pets = [...(state.pets || []), pet.id];
              sound.play('fanfare');
              sound.speak(pet.hz);
              updateHud();
              persistState();
              setTimeout(() => {
                showToast(`🐾 Đã đón ${pet.vi} (${pet.hz}) về tiệm! ${pet.buff}`);
                openPetShop('adopt');
              }, 420);
            };
          });
      };
    });
  } else {
    if (!unlocked) {
      body.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted);">🔒 Mở khoá ở Giai đoạn 2 (便利店) để chơi mini-game chăm thú học từ mỗi ngày!</div>';
      return;
    }
    if (state.lastPetCareDay === state.day) {
      body.innerHTML = '<div style="text-align:center;padding:30px;font-weight:700;color:#1F835F;">✅ Hôm nay bạn đã chăm thú xong rồi! Mai quay lại chơi tiếp nhé.</div>';
      return;
    }
    const q = PET_CARE_QUIZZES[Math.floor(Math.random() * PET_CARE_QUIZZES.length)];
    const opts = shuffle(q.opts);
    body.innerHTML = `
      <div style="text-align:center;padding:8px;">
        <div style="font-size:12px;font-weight:800;color:#C45A00;">CHĂM THÚ HỌC CỤM TỪ · THƯỞNG +¥25 &amp; +20 UY TÍN</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 4px;">
          <span class="zh" style="font-size:28px;font-weight:900;">${q.hz}</span>
          <button type="button" class="speak-btn" id="btnPetCareSpeak">🔊</button>
        </div>
        <div style="font-size:14px;color:#1F835F;font-weight:800;margin-bottom:10px;">${q.py}</div>
        <div class="quiz-grid" style="margin:0 auto;" id="petCareOpts">
          ${opts.map((o) => `<button type="button" class="quiz-opt" data-pc="${o}" style="font-weight:800;">${o}</button>`).join('')}
        </div>
      </div>`;
    sound.speak(q.hz);
    $('btnPetCareSpeak').onclick = () => sound.speak(q.hz);
    $('petCareOpts')
      .querySelectorAll('[data-pc]')
      .forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.pc === q.vi) {
            btn.classList.add('right');
            state.lastPetCareDay = state.day;
            state.money += 25;
            state.rep += 20;
            sound.play('fanfare');
            updateHud();
            persistState();
            showToast(`🐾 Chính xác! "${q.hz}" = ${q.vi}. Nhận +¥25 & +20 Uy tín!`);
            setTimeout(() => openPetShop('care'), 650);
          } else {
            btn.classList.add('wrong', 'shake');
            btn.disabled = true;
            sound.play('wrong');
          }
        };
      });
  }
}

// ---------- Stage 3: Robot Shop (机器人店) ----------
function openRobotShop(tab = 'buy') {
  $('modRobot').classList.remove('hidden');
  $('tabRobotBuy').className = tab === 'buy' ? 'btn btn-mint btn-sm' : 'btn btn-paper btn-sm';
  $('tabRobotTrain').className = tab === 'train' ? 'btn btn-mint btn-sm' : 'btn btn-paper btn-sm';
  $('tabRobotBuy').onclick = () => { sound.play('click'); openRobotShop('buy'); };
  $('tabRobotTrain').onclick = () => { sound.play('click'); openRobotShop('train'); };

  const body = $('robotModalBody');
  const unlocked = state.stage >= 3;

  if (tab === 'buy') {
    body.innerHTML = `
      ${!unlocked ? '<div class="otp-box" style="margin:0 0 8px;">🔒 Nâng cấp tiệm lên <strong>大超市 (GĐ3)</strong> để trang bị Robot AI! Bạn có thể bấm loa nghe từ vựng công nghệ trước.</div>' : ''}
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${ROBOTS.map((r) => {
          const owned = (state.robots || []).includes(r.id);
          return `
            <div class="panel" style="padding:10px 14px;border-width:2.5px;border-radius:14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:30px;">${r.emoji}</span>
                <div>
                  <div class="zh" style="font-size:16px;font-weight:900;">${r.hz} <span style="font-size:12px;color:#1F835F;">${r.py}</span> · <span style="font-size:13px;">${r.vi}</span></div>
                  <div style="font-size:12px;color:#155E45;font-weight:700;margin-top:2px;">⚡ ${r.buff}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" class="speak-btn" data-rspeak="${r.hz}">🔊</button>
                ${
                  owned
                    ? '<span class="stamp-badge" style="background:#228B67;">✓ Đang chạy</span>'
                    : `<button type="button" class="btn btn-orange btn-sm" data-buybot="${r.id}" ${!unlocked ? 'disabled' : ''}>Mua · ¥${r.price}</button>`
                }
              </div>
            </div>`;
        }).join('')}
      </div>`;

    body.querySelectorAll('[data-rspeak]').forEach((b) => (b.onclick = () => sound.speak(b.dataset.rspeak)));
    body.querySelectorAll('[data-buybot]').forEach((b) => {
      b.onclick = () => {
        const bot = ROBOTS.find((r) => r.id === b.dataset.buybot);
        if (!bot || state.money < bot.price) {
          sound.play('wrong');
          showToast('Chưa đủ tiền để mua Robot này!');
          return;
        }
        state.money -= bot.price;
        state.robots = [...(state.robots || []), bot.id];
        sound.play('fanfare');
        sound.speak(bot.hz);
        updateHud();
        persistState();
        showToast(`🤖 Đã kích hoạt ${bot.vi}! ${bot.buff}`);
        openRobotShop('buy');
      };
    });
  } else {
    if (!unlocked) {
      body.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted);">🔒 Mở khoá ở Giai đoạn 3 (大超市) để luyện nghe câu giao tiếp HSK 3–4 với Robot AI!</div>';
      return;
    }
    if (state.lastRobotTrainDay === state.day) {
      body.innerHTML = '<div style="text-align:center;padding:30px;font-weight:700;color:#1F835F;">✅ Hôm nay bạn đã hoàn thành bài luyện câu với Robot! Mai quay lại nhé.</div>';
      return;
    }
    const q = ROBOT_TRAINING_SENTENCES[Math.floor(Math.random() * ROBOT_TRAINING_SENTENCES.length)];
    const opts = shuffle(q.opts);
    body.innerHTML = `
      <div style="text-align:center;padding:6px;">
        <div style="font-size:12px;font-weight:800;color:#C45A00;">LUYỆN NGHE CÂU GIAO TIẾP HSK 3–4 · THƯỞNG +¥40 &amp; +30 UY TÍN</div>
        <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 4px;">
          <span class="zh" style="font-size:22px;font-weight:900;">${q.hz}</span>
          <button type="button" class="speak-btn" id="btnRobSpeak">🔊</button>
        </div>
        <div style="font-size:13px;color:#1F835F;font-weight:800;margin-bottom:10px;">${q.py}</div>
        <div class="quiz-grid" style="margin:0 auto;max-width:540px;" id="robOpts">
          ${opts.map((o) => `<button type="button" class="quiz-opt" data-rc="${o}" style="font-weight:700;font-size:12.5px;">${o}</button>`).join('')}
        </div>
      </div>`;
    sound.speak(q.hz);
    $('btnRobSpeak').onclick = () => sound.speak(q.hz);
    $('robOpts')
      .querySelectorAll('[data-rc]')
      .forEach((btn) => {
        btn.onclick = () => {
          if (btn.dataset.rc === q.vi) {
            btn.classList.add('right');
            state.lastRobotTrainDay = state.day;
            state.money += 40;
            state.rep += 30;
            sound.play('fanfare');
            updateHud();
            persistState();
            showToast(`🤖 Xuất sắc! Nhận +¥40 & +30 Uy tín!`);
            setTimeout(() => openRobotShop('train'), 650);
          } else {
            btn.classList.add('wrong', 'shake');
            btn.disabled = true;
            sound.play('wrong');
          }
        };
      });
  }
}

// ---------- Wire Up Global Events ----------
function bindEvents() {
  window.addEventListener('resize', updateStageScale);
  updateStageScale();

  // Unlock AudioContext reliably on any user interaction
  const unlockAudio = () => {
    sound.ensureCtx();
  };
  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('click', unlockAudio);
  document.addEventListener('keydown', unlockAudio);

  // Keyboard navigation on street
  window.addEventListener('keydown', (e) => {
    if (activeScreen !== 'scrStreet' || !$('catTalk').classList.contains('hidden')) return;
    if (document.querySelector('.modal-backdrop:not(.hidden)')) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') walkDelta(-160);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') walkDelta(160);
  });

  // Close modal buttons
  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sound.play('click');
      $(btn.dataset.close).classList.add('hidden');
    });
  });

  // Welcome
  $('btnStartNew').onclick = () => {
    sound.play('click');
    if (state.onboardDone) openStreet(1010);
    else openCreator();
  };
  $('btnRestoreFromHome').onclick = () => {
    sound.play('click');
    openAuthModal('restore');
  };

  // Creator
  document.querySelectorAll('.gender-btn').forEach((b) => {
    b.onclick = () => {
      state.avatar.gender = b.dataset.gender;
      state.avatar.hair = CREATOR_OPTIONS.hairStyles[b.dataset.gender][0].id;
      sound.play('click');
      renderCreator();
    };
  });
  document.querySelectorAll('[data-ctab]').forEach((b) => {
    b.onclick = () => { creatorTab = b.dataset.ctab; sound.play('click'); renderCreator(); };
  });
  $('btnRandChar').onclick = randomizeCreator;
  $('btnFinishChar').onclick = () => {
    sound.play('fanfare');
    openStreet(1010);
  };

  // Street
  $('btnWalkLeft').onclick = () => walkDelta(-220);
  $('btnWalkRight').onclick = () => walkDelta(220);
  $('btnOpenBoard').onclick = () => { sound.play('click'); openLeaderboard(); };
  $('streetCat').onclick = () => {
    sound.play('click');
    sound.speak('欢迎光临！');
    showToast('Nguyên Bảo: 欢迎光临！(Hoan nghênh quý khách!)');
  };
  $('stageWidget').onclick = tryUpgradeStage;

  // Market Picker
  $('btnMarketBackStreet').onclick = () => { sound.play('click'); openStreet(1470); };
  $('btnPickerAllOld').onclick = () => {
    sound.play('click');
    pickerSelected = selectAllLowOldItems();
    renderPicker();
  };
  $('btnPickerSuggest').onclick = () => {
    sound.play('click');
    pickerSelected = suggestMarketItems();
    renderPicker();
  };
  $('btnPickerGo').onclick = () => {
    if (pickerSelected.length === 0) return;
    sound.play('click');
    $('marketPicker').classList.add('hidden');
    $('marketWorkArea').classList.remove('hidden');
    startMarketFlow([...pickerSelected]);
  };

  // Shop
  $('btnShopSpeed').onclick = () => {
    shopSpeed = shopSpeed === 1 ? 2 : 1;
    sound.play('click');
    updateShopClock();
  };
  $('btnSpeakOrder').onclick = () => {
    if (shopSession?.activeCust) sound.speak(shopSession.activeCust.hz);
  };
  $('btnOutOfStock').onclick = handleOutOfStock;
  $('btnShowHint').onclick = () => {
    if (!shopSession?.activeCust) return;
    if (!hasPetBuff('freeHint')) shopSession.hintUsed = true;
    $('orderVi').classList.remove('hidden');
    sound.play('click');
    showToast(
      hasPetBuff('freeHint')
        ? '🦜 Vẹt gợi ý miễn phí — vẫn được nhận tiền tip!'
        : 'Đã hiện nghĩa tiếng Việt (lượt này không tính tiền tip)'
    );
  };
  $('btnCloseShopEarly').onclick = () => {
    sound.play('click');
    const rem = shopSession ? Math.max(0, shopSession.quota - shopSession.served - shopSession.lost) : 0;
    $('closeShopMsg').textContent =
      rem > 0
        ? `Còn ${rem} lượt khách nữa là hết ngày! Bạn muốn bán tiếp hay đóng cửa sớm để tổng kết sổ cuối ngày?`
        : 'Bạn muốn đóng cửa tiệm để xem sổ cuối ngày ngay bây giờ?';
    $('modCloseShop').classList.remove('hidden');
  };
  $('btnConfirmCloseShop').onclick = () => {
    sound.play('click');
    $('modCloseShop').classList.add('hidden');
    finishShopDay();
  };

  // Ledger & Gift
  $('btnLedgerNext').onclick = () => { sound.play('click'); openGift(); };
  $('btnScratchQuick').onclick = revealGiftPrize;
  $('btnNextMorning').onclick = advanceToNextMorning;

  // Licence
  $('btnCloseLic').onclick = () => { sound.play('click'); openStreet(340); };
  $('btnLicBackStreet').onclick = () => { sound.play('click'); openStreet(340); };

  // HUD & Settings
  $('btnOpenVocab').onclick = () => { sound.play('click'); openVocabModal(); };
  $('btnOpenMeasure').onclick = () => { sound.play('click'); openMeasureModal(); };
  $('btnVocabMeasure').onclick = () => { sound.play('click'); $('modVocab').classList.add('hidden'); openMeasureModal(); };
  $('btnCloudStatus').onclick = () => { sound.play('click'); openAuthModal('save'); };
  $('gearBtn').onclick = () => { sound.play('click'); $('modSettings').classList.remove('hidden'); };
  $('muteBtn').onclick = () => {
    const muted = sound.toggleMute();
    $('muteBtn').textContent = muted ? '🔇' : '🔊';
    $('muteBtn').classList.toggle('muted', muted);
    showToast(muted ? 'Đã tắt âm thanh' : 'Đã bật âm thanh & nhạc nền');
  };
  $('btnTestSound').onclick = () => {
    sound.muted = false;
    $('muteBtn').textContent = '🔊';
    $('muteBtn').classList.remove('muted');
    sound.ensureCtx();
    sound.play('fanfare');
    sound.speak('你好，欢迎光临！');
    showToast('🔊 Đang phát thử nhạc & giọng đọc tiếng Trung (你好，欢迎光临！)');
  };

  $('rngBgm').oninput = (e) => {
    state.settings.bgmVol = Number(e.target.value) / 100;
    sound.applySettings(state.settings);
    persistState(false);
  };
  $('rngSfx').oninput = (e) => {
    state.settings.sfxVol = Number(e.target.value) / 100;
    sound.applySettings(state.settings);
    persistState(false);
  };
  $('rngTts').oninput = (e) => {
    state.settings.ttsVol = Number(e.target.value) / 100;
    sound.applySettings(state.settings);
    persistState(false);
  };
  document.querySelectorAll('[data-rate]').forEach((b) => {
    b.onclick = () => {
      state.settings.ttsRate = Number(b.dataset.rate);
      sound.applySettings(state.settings);
      document.querySelectorAll('[data-rate]').forEach((x) => {
        x.className = x === b ? 'btn btn-mint btn-sm' : 'btn btn-paper btn-sm';
      });
      sound.speak('你好！');
      persistState(false);
    };
  });

  $('btnOpenTut').onclick = () => { $('modSettings').classList.add('hidden'); openTutorial(0); };
  $('btnSettingsVocab').onclick = () => { $('modSettings').classList.add('hidden'); openVocabModal(); };
  $('btnSettingsMeasure').onclick = () => { $('modSettings').classList.add('hidden'); openMeasureModal(); };
  $('btnSettingsCloud').onclick = () => { $('modSettings').classList.add('hidden'); openAuthModal('save'); };
  $('btnResetGame').onclick = async () => {
    if (!confirm('Xoá toàn bộ tiến trình tiệm hiện tại để chơi lại từ đầu?')) return;
    localStorage.removeItem(LOCAL_KEY);
    if (currentUser) {
      try { await api.deleteSave(); } catch { /* ignore */ }
    }
    state = createDefaultState();
    $('modSettings').classList.add('hidden');
    showScreen('scrOnboard');
    renderOnboardVisuals();
    showToast('Đã đặt lại trò chơi từ đầu!');
  };

  // Tutorial
  $('btnTutNext').onclick = () => {
    sound.play('click');
    if (tutStep < 2) openTutorial(tutStep + 1);
    else $('modTutorial').classList.add('hidden');
  };

  // Auth / Cloud Save
  $('btnSendOtp').onclick = handleSendOtp;
  $('btnVerifyOtp').onclick = handleVerifyOtp;
  $('btnSyncNow').onclick = async () => {
    try {
      await api.putSave(state);
      sound.play('correct');
      showToast('☁ Đã đồng bộ lên SQLite!');
    } catch (err) {
      showToast(err.message);
    }
  };
  $('btnLogout').onclick = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    currentUser = null;
    updateCloudBadge();
    $('modAuth').classList.add('hidden');
    showToast('Đã đăng xuất tài khoản mây.');
  };

  // Portable Save Code Export / Import (PHOTAU-base64)
  $('btnCopySaveCode').onclick = async () => {
    try {
      const json = JSON.stringify(state);
      const b64 = btoa(unescape(encodeURIComponent(json)));
      const code = `PHOTAU-${b64}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        $('importSaveInput').value = code;
        $('importSaveInput').select();
        document.execCommand('copy');
      }
      sound.play('correct');
      showToast('📋 Đã sao chép mã lưu tiệm! Dán lưu vào Ghi chú/Zalo để chuyển máy bất cứ lúc nào.');
    } catch {
      sound.play('wrong');
      showToast('Không thể tạo mã sao lưu.');
    }
  };

  $('btnImportSaveCode').onclick = () => {
    const raw = ($('importSaveInput').value || '').trim();
    if (!raw.startsWith('PHOTAU-')) {
      sound.play('wrong');
      $('authError').textContent = 'Mã sao lưu chưa đúng định dạng (phải bắt đầu bằng PHOTAU-).';
      return;
    }
    try {
      const json = decodeURIComponent(escape(atob(raw.slice(7))));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object') throw new Error('invalid');
      state = {
        ...createDefaultState(),
        ...parsed,
        avatar: { ...createDefaultState().avatar, ...(parsed.avatar || {}) },
        settings: { ...createDefaultState().settings, ...(parsed.settings || {}) },
      };
      persistState(true);
      $('importSaveInput').value = '';
      $('modAuth').classList.add('hidden');
      sound.play('fanfare');
      showToast(`🎉 Đã khôi phục tiệm "${state.shopName || 'Phố Tàu'}" · Ngày ${state.day}!`);
      if (state.onboardDone) openStreet(1010);
      else openCreator();
    } catch {
      sound.play('wrong');
      $('authError').textContent = 'Mã sao lưu bị lỗi hoặc thiếu ký tự, vui lòng kiểm tra lại.';
    }
  };
}

// ---------- Boot ----------
async function boot() {
  const local = loadLocalState();
  if (local) state = local;

  sound.applySettings(state.settings);
  $('rngBgm').value = String(Math.round((state.settings.bgmVol ?? 0.45) * 100));
  $('rngSfx').value = String(Math.round((state.settings.sfxVol ?? 0.75) * 100));
  $('rngTts').value = String(Math.round((state.settings.ttsVol ?? 1.0) * 100));

  bindEvents();
  initSnow();
  renderOnboardVisuals();

  // Check existing backend session
  try {
    const me = await api.me();
    if (me.authenticated && me.user) {
      currentUser = me.user;
      const cloud = await api.getSave();
      if (cloud.state && (!state.onboardDone || (cloud.state.day || 1) >= state.day)) {
        state = {
          ...createDefaultState(),
          ...cloud.state,
          avatar: { ...createDefaultState().avatar, ...(cloud.state.avatar || {}) },
        };
        persistState(false);
      }
      renderOnboardVisuals();
      updateHud();
    }
  } catch {
    // Offline/local fallback
  }
}

boot();
