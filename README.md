# Pokémon Collector — Alpha

Een browser-based verzamel-clicker geïnspireerd op Pokémon: klik op **EXPLORE**,
ontmoet een wilde Pokémon, en ontdek in welke **variant** hij verschijnt.

## Concept

Elke encounter is een dubbele kansworp:

1. **Welke Pokémon?** — de 151 Kanto-Pokémon hebben elk een spawn-gewicht
   (`common` / `rare` / `legendary`), dus Pidgey kom je veel vaker tegen dan Mewtwo.
2. **Welke variant?** — onafhankelijk van welke Pokémon het is, wordt er gerold
   op 8 varianten, van gewoon tot extreem zeldzaam:

   | Variant    | Kans        |
   |------------|-------------|
   | Normal     | altijd      |
   | Shiny      | 1 / 100     |
   | Silver     | 1 / 250     |
   | Gold       | 1 / 1.000   |
   | Ruby       | 1 / 2.500   |
   | Emerald    | 1 / 5.000   |
   | Diamond    | 1 / 25.000  |
   | Prismatic  | 1 / 100.000 |

   151 Pokémon × 8 varianten = **1.208 collectibles** om te vinden. Een
   `Prismatic Mewtwo` is daardoor astronomisch zeldzaam — precies het soort
   vondst waar je een screenshot van maakt.

3. **Pokédex & completion%** — elke gevangen combinatie wordt bijgehouden.
   Duplicates zijn niet nutteloos: ze leveren **PokéDust** op, waarmee je
   permanente upgrades koopt.
4. **Shop** — Running Shoes (kortere cooldown), Incense (hogere kans op
   rare/legendary Pokémon), Coin Booster (meer coins per catch) en Lucky
   Charm (hogere variant-kansen, gekocht met dust).

Dit is bewust een kleine verticale slice: geen gevechten, geen gyms, geen
regio's — puur de loop **Explore → Reveal → Rarity → Catch → Pokédex →
Upgrade → Repeat**. Doel is testen of die loop op zichzelf al leuk is.

## Draaien

Geen build-stap nodig — het is statische HTML/CSS/JS.

```bash
# vanuit deze map, met een simpele static server (aanrader i.v.m. sprite-caching):
python3 -m http.server 8000
# open http://localhost:8000
```

Of open `index.html` direct in de browser (werkt ook, want er wordt geen
`fetch`/module-syntax gebruikt).

Sprites worden opgehaald van de publieke
[PokéAPI sprites](https://github.com/PokeAPI/sprites) repository. Varianten
boven Shiny hebben geen eigen officiële sprite — die worden visueel gemaakt
met CSS-filters/animaties bovenop de shiny-sprite.

Voortgang wordt lokaal opgeslagen in `localStorage` (per browser).

## Belangrijk: IP-status

Dit is een **niet-commercieel fanproject/prototype**, puur om het
spelconcept te testen. Pokémon, Pokémon-namen en -personages zijn
handelsmerken/IP van Nintendo, Game Freak en The Pokémon Company. Dit
project heeft geen officiële licentie of goedkeuring van hen.

Voordat dit ooit gepubliceerd, gehost voor het brede publiek of
gemonetiseerd wordt, moet dat punt apart en expliciet uitgezocht worden
(of het concept overgezet worden naar een eigen creature-IP). Zie
[The Pokémon Company's richtlijnen](https://www.pokemon.com/us/pokemon-news/pok-mon-fan-content-guidelines)
— games/apps met Pokémon-IP vallen daar expliciet niet onder toegestane
monetisering.

## Mogelijke uitbreidingen (bewust nog niet gebouwd)

- Eggs, evoluties, trading
- Meerdere gebieden (Forest, Ocean, Volcano, ...) met eigen spawn-tabellen
- Achievements / mastery-badges per Pokémon (bv. "100x Pidgey gevangen")
- Prestige / "Journey Reset" voor permanente mastery-upgrades
- Daily encounters, limited-time events, leaderboards
- Sapphire-variant, seizoenen, weer-effecten op spawns
