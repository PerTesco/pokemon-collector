// Kanto Pokédex (#1-151) with a simple spawn-rarity tier per Pokémon.
// Tiering is a hand-picked approximation for gameplay feel, not official data.
const LEGENDARY_IDS = new Set([144, 145, 146, 150, 151]);
const RARE_IDS = new Set([
  26, 59, 62, 65, 68, 71, 73, 76, 78, 82, 87, 89, 91, 94, 97, 99, 101, 103,
  105, 106, 107, 110, 112, 115, 121, 122, 123, 124, 125, 126, 127, 130, 131,
  132, 134, 135, 136, 138, 139, 140, 141, 142, 143, 147, 148, 149,
]);

const POKEMON_NAMES = [
  'Bulbasaur', 'Ivysaur', 'Venusaur', 'Charmander', 'Charmeleon', 'Charizard',
  'Squirtle', 'Wartortle', 'Blastoise', 'Caterpie', 'Metapod', 'Butterfree',
  'Weedle', 'Kakuna', 'Beedrill', 'Pidgey', 'Pidgeotto', 'Pidgeot', 'Rattata',
  'Raticate', 'Spearow', 'Fearow', 'Ekans', 'Arbok', 'Pikachu', 'Raichu',
  'Sandshrew', 'Sandslash', 'Nidoran♀', 'Nidorina', 'Nidoqueen',
  'Nidoran♂', 'Nidorino', 'Nidoking', 'Clefairy', 'Clefable', 'Vulpix',
  'Ninetales', 'Jigglypuff', 'Wigglytuff', 'Zubat', 'Golbat', 'Oddish',
  'Gloom', 'Vileplume', 'Paras', 'Parasect', 'Venonat', 'Venomoth', 'Diglett',
  'Dugtrio', 'Meowth', 'Persian', 'Psyduck', 'Golduck', 'Mankey', 'Primeape',
  'Growlithe', 'Arcanine', 'Poliwag', 'Poliwhirl', 'Poliwrath', 'Abra',
  'Kadabra', 'Alakazam', 'Machop', 'Machoke', 'Machamp', 'Bellsprout',
  'Weepinbell', 'Victreebel', 'Tentacool', 'Tentacruel', 'Geodude',
  'Graveler', 'Golem', 'Ponyta', 'Rapidash', 'Slowpoke', 'Slowbro',
  'Magnemite', 'Magneton', "Farfetch'd", 'Doduo', 'Dodrio', 'Seel',
  'Dewgong', 'Grimer', 'Muk', 'Shellder', 'Cloyster', 'Gastly', 'Haunter',
  'Gengar', 'Onix', 'Drowzee', 'Hypno', 'Krabby', 'Kingler', 'Voltorb',
  'Electrode', 'Exeggcute', 'Exeggutor', 'Cubone', 'Marowak', 'Hitmonlee',
  'Hitmonchan', 'Lickitung', 'Koffing', 'Weezing', 'Rhyhorn', 'Rhydon',
  'Chansey', 'Tangela', 'Kangaskhan', 'Horsea', 'Seadra', 'Goldeen',
  'Seaking', 'Staryu', 'Starmie', 'Mr. Mime', 'Scyther', 'Jynx',
  'Electabuzz', 'Magmar', 'Pinsir', 'Tauros', 'Magikarp', 'Gyarados',
  'Lapras', 'Ditto', 'Eevee', 'Vaporeon', 'Jolteon', 'Flareon', 'Porygon',
  'Omanyte', 'Omastar', 'Kabuto', 'Kabutops', 'Aerodactyl', 'Snorlax',
  'Articuno', 'Zapdos', 'Moltres', 'Dratini', 'Dragonair', 'Dragonite',
  'Mewtwo', 'Mew',
];

function tierFor(id) {
  if (LEGENDARY_IDS.has(id)) return 'legendary';
  if (RARE_IDS.has(id)) return 'rare';
  return 'common';
}

const TIER_WEIGHT = { common: 100, rare: 12, legendary: 1 };

const POKEMON = POKEMON_NAMES.map((name, i) => {
  const id = i + 1;
  return { id, name, tier: tierFor(id) };
});

// Variants, checked from rarest to most common. `chance` is the
// independent per-encounter probability of rolling at least this rare.
const VARIANTS = [
  { key: 'prismatic', label: 'Prismatic', emoji: '\u{1F308}', chance: 1 / 100000, coinMult: 2500, cssClass: 'variant-prismatic' },
  { key: 'diamond', label: 'Diamond', emoji: '\u{1F48E}', chance: 1 / 25000, coinMult: 500, cssClass: 'variant-diamond' },
  { key: 'emerald', label: 'Emerald', emoji: '\u{1F49A}', chance: 1 / 5000, coinMult: 100, cssClass: 'variant-emerald' },
  { key: 'ruby', label: 'Ruby', emoji: '\u{1F534}', chance: 1 / 2500, coinMult: 50, cssClass: 'variant-ruby' },
  { key: 'gold', label: 'Gold', emoji: '\u{1F947}', chance: 1 / 1000, coinMult: 25, cssClass: 'variant-gold' },
  { key: 'silver', label: 'Silver', emoji: '\u{1F948}', chance: 1 / 250, coinMult: 10, cssClass: 'variant-silver' },
  { key: 'shiny', label: 'Shiny', emoji: '✨', chance: 1 / 100, coinMult: 5, cssClass: 'variant-shiny' },
  { key: 'normal', label: 'Normal', emoji: '', chance: 1, coinMult: 1, cssClass: 'variant-normal' },
];

const VARIANT_ORDER = VARIANTS.map((v) => v.key); // rarest first
const VARIANT_BY_KEY = Object.fromEntries(VARIANTS.map((v) => [v.key, v]));
