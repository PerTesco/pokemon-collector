const SAVE_KEY = 'pokemonCollectorSave.v1';
const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

const UPGRADES = {
  runningShoes: { baseCost: 50, growth: 1.6, currency: 'coins' },
  incense: { baseCost: 100, growth: 1.8, currency: 'coins' },
  coinBooster: { baseCost: 75, growth: 1.7, currency: 'coins' },
  luckyCharm: { baseCost: 10, growth: 1.9, currency: 'dust' },
};

function defaultState() {
  return {
    coins: 0,
    dust: 0,
    encounters: 0,
    upgrades: { runningShoes: 0, incense: 0, coinBooster: 0, luckyCharm: 0 },
    // dex[pokemonId] = { variantKey: count }
    dex: {},
    rarest: null, // { pokemonId, variantKey, chanceProduct }
  };
}

let state = load();
let onCooldown = false;

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed, upgrades: { ...defaultState().upgrades, ...(parsed.upgrades || {}) } };
  } catch {
    return defaultState();
  }
}

function save() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function upgradeCost(key) {
  const def = UPGRADES[key];
  const lvl = state.upgrades[key];
  return Math.ceil(def.baseCost * Math.pow(def.growth, lvl));
}

function spawnWeightFor(pokemon) {
  let w = TIER_WEIGHT[pokemon.tier];
  if (pokemon.tier !== 'common') {
    const incenseLvl = state.upgrades.incense;
    w *= 1 + incenseLvl * 0.1;
  }
  return w;
}

function rollPokemon() {
  const weights = POKEMON.map(spawnWeightFor);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < POKEMON.length; i++) {
    r -= weights[i];
    if (r <= 0) return POKEMON[i];
  }
  return POKEMON[POKEMON.length - 1];
}

function rollVariant() {
  const luckMult = 1 + state.upgrades.luckyCharm * 0.05;
  for (const v of VARIANTS) {
    if (v.key === 'normal') return v;
    const chance = Math.min(v.chance * luckMult, 1);
    if (Math.random() < chance) return v;
  }
  return VARIANT_BY_KEY.normal;
}

function cooldownMs() {
  const lvl = state.upgrades.runningShoes;
  return Math.max(600 - lvl * 40, 150);
}

function recordCatch(pokemon, variant) {
  state.encounters++;
  const entry = state.dex[pokemon.id] || {};
  const isNew = !entry[variant.key];
  entry[variant.key] = (entry[variant.key] || 0) + 1;
  state.dex[pokemon.id] = entry;

  const coinBoostMult = 1 + state.upgrades.coinBooster * 0.15;
  const coinsEarned = Math.max(1, Math.round(5 * variant.coinMult * coinBoostMult));

  if (isNew) {
    state.coins += coinsEarned;
  } else {
    const dustEarned = Math.max(1, Math.round(variant.coinMult * 0.5));
    state.dust += dustEarned;
  }

  const rarityScore = spawnWeightFor(pokemon) > 0 ? (1 / spawnWeightFor(pokemon)) / variant.chance : 1 / variant.chance;
  if (!state.rarest || rarityScore > state.rarest.score) {
    state.rarest = { pokemonId: pokemon.id, variantKey: variant.key, score: rarityScore };
  }

  return { isNew, coinsEarned };
}

function spriteUrl(pokemon, variant) {
  const shinyLike = variant.key !== 'normal';
  return `${SPRITE_BASE}/${shinyLike ? 'shiny/' : ''}${pokemon.id}.png`;
}

function explore() {
  if (onCooldown) return;
  onCooldown = true;
  setTimeout(() => { onCooldown = false; }, cooldownMs());

  const pokemon = rollPokemon();
  const variant = rollVariant();
  const { isNew, coinsEarned } = recordCatch(pokemon, variant);
  save();
  renderEncounter(pokemon, variant, isNew, coinsEarned);
  renderStats();
  renderShop();
  renderPokedex();
}

function renderEncounter(pokemon, variant, isNew, coinsEarned) {
  const stage = document.getElementById('stage');
  const placeholder = document.getElementById('stagePlaceholder');
  if (placeholder) placeholder.remove();

  const wrap = document.createElement('div');
  wrap.className = `reveal ${variant.cssClass}`;
  wrap.innerHTML = `
    ${variant.key !== 'normal' ? `<div class="variant-tag">${variant.emoji} ${variant.label.toUpperCase()}!</div>` : ''}
    <img class="sprite" src="${spriteUrl(pokemon, variant)}" alt="${pokemon.name}" onerror="this.src='${SPRITE_BASE}/${pokemon.id}.png'" />
    <div class="pokemon-name">#${String(pokemon.id).padStart(3, '0')} ${pokemon.name}</div>
    <div class="catch-info">${isNew ? 'Nieuw in de Pokédex!' : 'Duplicate'} · +${coinsEarned} 🪙</div>
  `;
  stage.innerHTML = '';
  stage.appendChild(wrap);

  const log = document.getElementById('log');
  const line = document.createElement('div');
  line.className = 'log-line';
  line.innerHTML = `<span class="${variant.cssClass}">${variant.emoji} #${String(pokemon.id).padStart(3, '0')} ${pokemon.name}${variant.key !== 'normal' ? ` (${variant.label})` : ''}</span> ${isNew ? '<em>NEW</em>' : ''}`;
  log.prepend(line);
  while (log.children.length > 12) log.removeChild(log.lastChild);
}

function renderStats() {
  const totalPokemon = POKEMON.length;
  const totalVariantSlots = totalPokemon * VARIANTS.length;

  let dexCount = 0;
  let variantCount = 0;
  let shinyPlusCount = 0;
  for (const p of POKEMON) {
    const entry = state.dex[p.id];
    if (!entry) continue;
    dexCount++;
    for (const key of Object.keys(entry)) {
      variantCount++;
      if (key !== 'normal') shinyPlusCount++;
    }
  }
  // shinyPlusCount above counts any non-normal variant per pokemon combos; clamp "Shinies+" stat to per-pokemon "has at least one rare variant"
  let hasRareVariant = 0;
  for (const p of POKEMON) {
    const entry = state.dex[p.id];
    if (entry && Object.keys(entry).some((k) => k !== 'normal')) hasRareVariant++;
  }

  document.getElementById('coins').textContent = state.coins.toLocaleString('nl-NL');
  document.getElementById('dust').textContent = state.dust.toLocaleString('nl-NL');
  document.getElementById('statEncounters').textContent = state.encounters.toLocaleString('nl-NL');
  document.getElementById('statDex').textContent = `${dexCount} / ${totalPokemon}`;
  document.getElementById('statVariants').textContent = `${variantCount} / ${totalVariantSlots}`;
  document.getElementById('statShinies').textContent = `${hasRareVariant} / ${totalPokemon}`;
  document.getElementById('statCompletion').textContent = `${((variantCount / totalVariantSlots) * 100).toFixed(2)}%`;

  const rarestEl = document.getElementById('statRarest');
  if (state.rarest) {
    const p = POKEMON.find((x) => x.id === state.rarest.pokemonId);
    const v = VARIANT_BY_KEY[state.rarest.variantKey];
    rarestEl.textContent = `${v.emoji} ${v.label} ${p.name}`;
  } else {
    rarestEl.textContent = '—';
  }
}

function renderShop() {
  for (const key of Object.keys(UPGRADES)) {
    const el = document.getElementById(`shop-${key}`);
    el.querySelector('.lvl').textContent = state.upgrades[key];
    el.querySelector('.cost').textContent = upgradeCost(key).toLocaleString('nl-NL');
    const btn = el.querySelector('.buy-btn');
    const currency = UPGRADES[key].currency;
    const canAfford = state[currency] >= upgradeCost(key);
    btn.disabled = !canAfford;
  }
}

function buyUpgrade(key) {
  const def = UPGRADES[key];
  const cost = upgradeCost(key);
  if (state[def.currency] < cost) return;
  state[def.currency] -= cost;
  state.upgrades[key]++;
  save();
  renderShop();
  renderStats();
}

function renderPokedex() {
  const grid = document.getElementById('pokedexGrid');
  grid.innerHTML = '';
  for (const p of POKEMON) {
    const entry = state.dex[p.id] || {};
    const discovered = Object.keys(entry).length > 0;
    const card = document.createElement('div');
    card.className = `dex-card ${discovered ? '' : 'undiscovered'}`;
    card.dataset.id = p.id;
    const variantBadges = VARIANTS.slice().reverse().map((v) => {
      const has = !!entry[v.key];
      return `<span class="dex-badge ${has ? 'has' : ''}" title="${v.label}">${v.emoji || '●'}</span>`;
    }).join('');
    card.innerHTML = `
      <img src="${discovered ? `${SPRITE_BASE}/${p.id}.png` : ''}" alt="" class="dex-sprite" />
      <div class="dex-id">#${String(p.id).padStart(3, '0')}</div>
      <div class="dex-name">${discovered ? p.name : '???'}</div>
      <div class="dex-badges">${variantBadges}</div>
    `;
    card.addEventListener('click', () => openModal(p));
    grid.appendChild(card);
  }
}

function openModal(pokemon) {
  const entry = state.dex[pokemon.id] || {};
  const backdrop = document.getElementById('modalBackdrop');
  const modal = document.getElementById('modal');
  const discovered = Object.keys(entry).length > 0;
  const rows = VARIANTS.slice().reverse().map((v) => {
    const count = entry[v.key] || 0;
    return `<div class="modal-variant-row ${count ? 'has' : ''}">
      <span>${v.emoji} ${v.label}</span>
      <span>${count > 0 ? `x${count}` : (discovered ? '🔒' : '???')}</span>
    </div>`;
  }).join('');
  const completion = ((Object.keys(entry).length / VARIANTS.length) * 100).toFixed(0);
  modal.innerHTML = `
    <button class="modal-close" id="modalClose">✕</button>
    <img src="${discovered ? `${SPRITE_BASE}/${pokemon.id}.png` : ''}" class="modal-sprite" alt="" />
    <h2>#${String(pokemon.id).padStart(3, '0')} ${discovered ? pokemon.name : '???'}</h2>
    <p class="modal-tier">Tier: ${pokemon.tier}</p>
    <div class="modal-variants">${rows}</div>
    <p class="modal-completion">Collection: ${completion}%</p>
  `;
  backdrop.classList.add('open');
  document.getElementById('modalClose').addEventListener('click', closeModal);
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
}

function resetSave() {
  if (!confirm('Weet je zeker dat je je hele save wilt wissen?')) return;
  state = defaultState();
  save();
  document.getElementById('stage').innerHTML = '<div class="stage-placeholder">Klik EXPLORE om je avontuur te beginnen.</div>';
  document.getElementById('log').innerHTML = '';
  renderStats();
  renderShop();
  renderPokedex();
}

function init() {
  document.getElementById('exploreBtn').addEventListener('click', explore);
  document.getElementById('resetBtn').addEventListener('click', resetSave);
  document.getElementById('modalBackdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modalBackdrop') closeModal();
  });
  document.querySelectorAll('.buy-btn').forEach((btn) => {
    btn.addEventListener('click', () => buyUpgrade(btn.dataset.upgrade));
  });
  renderStats();
  renderShop();
  renderPokedex();
}

document.addEventListener('DOMContentLoaded', init);
