# 月影城 II：蝕月安魂曲 · Moonshadow Castle II: Eclipse Requiem

The sequel to [Moonshadow Castle](https://ywchen0711.github.io/moonshadow-castle/): a gothic castle-exploration action RPG with Diablo II style loot, in the browser. Chinese and English, keyboard, gamepad or touch.

**Play:** https://ywchen0711.github.io/moonshadow-castle-2/

## Story

A hundred years ago the silver-haired swordsman Lucien struck down the Count, and Moonshadow Castle sank beneath the lake. Tonight the moon has turned black again. The lake draws back and a taller, darker castle rises from its bed, where the Eclipse Choir sings a requiem to wake the thing hiding deepest in the moon's shadow.

Lucien's great-grandson **Rowan** takes up his sword and his great-grandmother's red cloak. Helping him are Seline, a moon priestess of Elise's line, and Grim, the ghost of the castle's clockmaker, who keeps a shop. At the top waits Bishop Mordain. Behind him, in the Reversed Castle, waits the Moonless King.

## What is the same and what is new

The rules are the first game's, in full:
- relics that open new paths;
- RPG growth and Diablo II style loot (qualities, affixes, sockets and gems, gambling and the stash);
- elite forms with their own drops;
- the gallery;
- save rooms and warp rooms;
- an ending and a true ending.

Everything you meet is new:

- **A new castle of 368 rooms in 20 areas.** These include Mirelake Landing and the Eclipse Gatehouse, the Ossuary, the Sunken Chapel, the Astral Library, the Eclipse Garden, the Armory, the Gear Spire, the Forbidden Laboratory and the Silver Mines. Further on are the Bell Spire, the Storm Battlements, the Hall of Mirrors, the Crimson Tower, the Frost Reliquary, the Iron Foundry, the Phantom Theater, the Ancient Aqueduct, the Catacomb Depths and the Eclipse Throne.
- **The Reversed Castle.** It has 368 more rooms with tougher monsters (+25 levels, −40% resistances) and better loot. Ten of its areas have bosses of their own.
- **8 relics:**
  - Raven Feather (double jump);
  - Shadowstep Boots (slide);
  - Nightwing Sigil (bat form);
  - Star Chart (shows the map);
  - Firefly Sprite (a healing companion);
  - Chalice of Mist (mist form, passes iron bars);
  - Mermaid Scale (swim in deep water);
  - Eye of the Eclipse (opens the Reversed Castle).
- **109 monster species and 30 bosses**, each boss with its own entrance line and attack pattern. Every monster and boss is an animated sprite. Most come from open pixel-art packs with recoloured variants. The rest are pixel art drawn for the game (`tools/draw_monsters.py`, CC0, each species its own palette): the harpies, owls, frogs, jellies and bats, and bosses such as the Forbidden Codex and the Storm Griffin. All are drawn at whole-pixel scales, and bosses time their attack frames so the wind-up is the warning.
- **134 uniques and 8 sets.** Every species' elite form drops a unique of its own.
- **The look.** Rowan's HUD portrait is Charles Gabriel's young warrior with his hair recoloured silver (`tools/build_portrait_cg.py`).
  - **Hero:** an animated, white-haired, red-cloaked swordsman.
  - **Monsters and bosses:** animated sprites.
  - **Walls:** brick and cave autotiles.
  - **Backdrops:** parallax castle halls, church, caves, woods, ramparts and a moonlit sky, recoloured to each area's palette.
- **A recorded soundtrack:** 28 open-licence tracks, one per area plus boss, final boss, save room, shop, prologue, game over and both endings. They crossfade as you move.

## Controls

| | Keyboard | Gamepad (Xbox / PS / Switch Pro) | Touch |
|---|---|---|---|
| Move / crouch | ← → / ↓ | d-pad / left stick | stick |
| Jump (again in the air: double jump) | Z / Space | A / ✕ | 跳 / Jump |
| Attack | X | X / □ | 攻 / Atk |
| Sub-weapon | ↑ + X, or C | Y / △ (or ↑ + X) | 副 / Sub |
| Backdash | A | B / ○ | 退 / Dash |
| Bat form | S | LB | 蝠 / Bat |
| Mist form (with the relic) | D | RB | 霧 / Mist |
| Drop through a ledge / slide | ↓ + jump | ↓ + A | |
| Menu / map | Enter / M | Start / Back | ☰ / 🗺 |

In the menus, shop, gallery and title screen, the arrow keys or d-pad move the highlight to the nearest item in that direction. For example, ↓ goes from the equipment slots straight into the bag list. Z / Space / gamepad A chooses, and X / Backspace / gamepad B goes back. Taking damage makes the controller rumble (Chrome / Edge).

## Development

Plain ES modules: no build step. Serve the folder and open `index.html`.

```
npm test                         # node tools/check.mjs && node tools/test.mjs && node tools/audit.mjs
python tools/build_sprites.py    # sprite sheets (assets/sprites, js/spritedata.js) from assets/art
python tools/pixellab/build_rock9.py   # the rock wall atlas in assets/env_pl (PixelLab wall tiles and backdrops, js/env.js)
python tools/build_env.py        # the older open-art wall tiles and backdrops (assets/env, no longer loaded)
python tools/gen_uniques.py      # the uniques and sets in js/items.js
node tools/areashots.mjs           # every area, both castles (shots/areas)
node tools/shots.mjs area,area:boss   # screenshots; node tools/look.mjs: title, gallery, bosses, music, phone
```

- `tools/check.mjs` stitches every room into one tile grid and checks progression with each relic set (cautious and generous jumps). It checks that each relic is reachable with the ones before it, every gate holds, and there are no dead ends.
- `tools/test.mjs` drives the real game logic. It covers jumps, every kind of gate, combat and levelling, every monster and boss, items and the shop, saving, loot, deep water, the Reversed Castle portal and both endings.
- `tools/audit.mjs` runs the real physics through the whole castle:
  - climbs every stairwell and shaft;
  - walks every door both ways (including iron bars in mist form and flooded doors by swimming);
  - checks that every item and statue is in reach.

The first game's engine is the base. The sequel changes:
- the hero's hitbox (38 px, for the new sprite);
- side doors with iron bars or deep water, which now work;
- flying spellcasters, which drift close after casting.

### Art, caching and checks

```
python tools/draw_monsters.py && python tools/build_sprites.py   # hand-drawn sheets, then every sprite sheet (+ js/spritedata.js)
node tools/stamp.mjs                                             # before every commit: content-hash versions (npm test checks)
node tools/ingameshots.mjs <tag>      # every monster, boss, summon and projectile as the game draws it, at 1x in a real room
node tools/rendercheck.mjs            # every room, both castles, desktop and phone: no sky past a ceiling/wall when shaking, canvas state, room cache
node tools/stalecache.mjs <old-rev> [.] | --live <url>           # an update on a warm browser cache
```

- `stamp.mjs` versions every module and the stylesheet by content hash through an import map. Each sprite sheet's URL carries its hash. A returning player can never mix new code with old cached sheets.
- The game waits for the sheets before play starts. A sheet that fails is retried once, then reported in the console.
- The armoured knights are Master484's Knight of Finlandia (CC-BY 3.0), one baked palette each; the Axe Armor uses its axe-raise and throw frames. The gargoyles are Redshrike's bat-winged creature (CC-BY, via Emcee Flesher's bestiary) in stone, slate and red; the Bell Gargoyle is ansimuz's flying demon in stone. Credits: `assets/art/CREDITS.md` and the in-game credits screen.
- `tools/test.mjs` also checks that every monster (elites too) spawns in open space in every room it lives in, that no ground monster ends up in a wall or out of its room, and that regular monsters look smaller than bosses.

## Credits

### Art

All under the licences in each pack's `LICENSE.txt` in `assets/art/`. The full list is in `assets/art/CREDITS.md`.

- **Gothicvania packs** (Cemetery, Church, Town, Swamp, Patreon Collection) and the caverns, by **Luis Zuno (@ansimuz)**, CC0: the hero, skeletons, ghosts, the fallen angel, burning ghoul, skeleton wizard, hell hound, hell beast, fire skull, wolf, the flying demon and the Nightmare, and the backdrops and cave tiles. "Artwork created by Luis Zuno (@ansimuz)", https://ansimuz.com. The hell hound is also published by ansimuz under CC-BY 3.0.
- **LuizMelo**, CC0: flying eye, goblin, mushroom, skeleton, bat, mimic, rat, slime, fire worm, and the Evil Wizards. https://luizmelo.itch.io
- **Ars Notoria bosses and monsters** by **Balmer**, from original sprites by **Stephen Challener (Redshrike)**, CC-BY 3.0: the three mages, Andromalius, the gnu, the disciple and the minion. https://opengameart.org/content/bosses-and-monsters-spritesheets-ars-notoria
- **Charles Gabriel (CharlesGabriel)**, CC-BY 3.0: the hero's portrait, from his 48x48 faces (hair recoloured), https://opengameart.org/content/48x48-faces-1st-sheet
- **MoikMellah**, CC0: dungeon bricks. **tautomer**, CC0: ice golem. **DanyOctrome**, CC0: steel golem. **ZaninDevelopers**, CC0: creepy ghost.

### Music

| Slot | Title | Author | Licence | Source |
|---|---|---|---|---|
| title | "Reflections Upon the Black Mirror" | Hitctrl | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/reflections-upon-the-black-mirror) |
| prologue | "Vampire's Piano" | TAD | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [link](https://opengameart.org/content/vampires-piano) |
| ending | "At Rest" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100748) |
| true_ending | "Long Road Ahead" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100588) |
| game_over | "Bittersweet" | Emma_MA | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [link](https://opengameart.org/content/bittersweet) |
| boss | "Obliteration" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700042) |
| boss2 | "(Blood) Stained Glass" | FoxSynergy | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/blood-stained-glass) |
| final_boss | "Final Count" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100657) |
| save_room | "Heart of Nowhere" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400045) |
| shop | "Weird Shop" | migfus20 | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://opengameart.org/content/weird-shop-gypsy-guitar) |
| courtyard | "RPG - The Graveyard" | Hitctrl | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/rpg-the-graveyard) |
| great_hall | "Castle of Athanasius" | spenceryk99 (Spencer Y.K.) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://opengameart.org/content/castle-of-athanasius) |
| crypt | "Crypt" | Machine | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/crypt) |
| library | "Sinfonia Number 5" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100673) |
| clock_tower | "Clocktower / Clockwise / Clockwork / Time Passing / Loop" | KiluaBoy | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [link](https://opengameart.org/content/clocktower-clockwise-clockwork-time-passing-loop) |
| chapel | "Rites" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100722) |
| garden | "Moonlit Lullaby for the Lost" | Tsorthan Grove | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [link](https://opengameart.org/content/moonlit-lullaby-for-the-lost) |
| armory | "Clash Defiant" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600003) |
| laboratory | "the Mad Scientist" | BossLevelVGM | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/the-mad-scientist) |
| mines | "Dark Caves" | clymr | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/dark-caves) |
| gallery | "Gothic Horror Symphonic Waltz" | ISAo | [OGA-BY 3.0](https://opengameart.org/content/oga-by-30-faq) | [link](https://opengameart.org/content/gothic-horror-symphonic-waltz) |
| aqueduct | "Water Temple" | el-corleo | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/water-temple) |
| ice_vault | "The Ice Cavern" | peastman | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/the-ice-cavern) |
| forge | "Burnt Spirit" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700053) |
| belfry | "Echoes of Time" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300029) |
| theater | "Danse Macabre" | Kevin MacLeod (incompetech.com) | [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [link](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100546) |
| catacomb_depths | "Dark Cavern Ambient (002, continuous loop)" | Paul Wortmann | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | [link](https://opengameart.org/content/dark-cavern-ambient) |
| throne | "Land of Misdeeds" | Jonathan Shaw (InspectorJ, www.jshaw.co.uk) | [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) | [link](https://opengameart.org/content/land-of-misdeeds-rpg-orchestral-essentials-evil-music) |

The exact attribution wording each author asks for is in `assets/music/CREDITS.md`.

### Engine and the first game

Moonshadow Castle (the first game): https://github.com/ywchen0711/moonshadow-castle
