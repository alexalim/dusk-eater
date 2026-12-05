# Dusk Eater Audio Pack v2 — audio provenance and licenses

## Included audio and MIDI
- Third-party soundfonts: **none**. TimGM6mb, FluidR3_GM and GeneralUser GS were not loaded, rendered, or bundled.
- Third-party audio samples, recordings, voices, and loops: **none**.
- Source of every M4A: newly generated waveforms from mathematical acoustic-inspired instrument models, filtered noise, or source-filter formant synthesis. No audio from v1 was reused.
- Sound generator: custom Dusk Eater procedural renderer v2.0 (created for this request). The renderer is not a sampled soundfont. No external sample license applies to its generated waveforms.
- MIDI: new algorithmically composed note sequences and arrangements, with GM program changes; no intentionally copied song or game theme.
- Processing software: Python, NumPy, SciPy, mido, pyloudnorm and FFmpeg used as authoring tools; their code/binaries are not distributed in this archive.

## Commercial use
The files are newly generated for the requester and intended for use, modification, and distribution in Dusk Eater, including commercial distribution, subject to applicable law and OpenAI terms. No third-party sample attribution or sample redistribution condition was identified because no third-party audio sample was used. This is a provenance statement, not a legal guarantee of copyrightability, non-infringement or App Store approval. No claim of exclusive copyright in purely AI-generated material is made.

OpenAI Terms of Use: https://openai.com/policies/terms-of-use/

## Optional future re-rendering (not used here)
FluidR3Mono GM: Debian package information https://packages.debian.org/sid/fluidr3mono-gm-soundfont — MIT license; retain applicable notices when using it. GeneralUser GS: https://schristiancollins.com/generaluser/ — read the exact version's included license; author notes sample provenance limitations. These are references only, not licenses for this package. Verify the exact downloaded version before re-rendering.

## Re-rendered in the Dusk Eater repo with FluidR3_GM (supersedes the "procedural" note above for these files)
All 25 `bgm/*.m4a` and these 15 effects were re-rendered from the v2 MIDI (and short in-code cues) with real
instrument samples from FluidR3_GM: coin, combo, eat_carousel, eat_reindeer, grow, hit, level_up, lose, night,
parade, shard, star, tap, tick, win, and the swallow (gulp_small, gulp_big). Every track
(bgm_*) is a new piece written as notes in `tools/audio/score.mjs` (piano, strings, harp, woodwinds, horn, timpani; no v2 tune). Renderer: spessasynth_core (Apache-2.0); encoder: FFmpeg AAC. Neither is shipped.
Scripts: `tools/audio/render.mjs` (BGM), `tools/audio/sfx.mjs` (effects). Source package: Ubuntu jammy
`fluid-soundfont-gm` 3.1-5.3 (`FluidR3_GM.sf2`). The character's voice (every voice_* file: the seven words in three takes, and voice_blip_a/o for dialogue) is
sung by FluidR3_GM's choir (52) and voice (53) samples. The other effects remain v2 procedural audio.

Seabed village (`bgm_seabed.m4a`, 2026-12-03): a new piece in `tools/audio/score.mjs`, rendered the same way.
Plucked pass (2026-12-02): every `bgm/*.m4a` (the 9 `_pd` tracks too) re-rendered the same way with the score's bowed,
sung and breathy parts on plucked instruments (string pad → nylon guitar, violins → pizzicato, cello and double bass →
acoustic bass, choir → harp, shakuhachi → recorder) and less reverb; level_up and win re-rendered with a guitar and a harp
in place of the warm pad and the strings. Same soundfont (FluidR3_GM, MIT), same renderer.
Healing pass (2026-12-01): all 29 `bgm/*.m4a` re-rendered the same way from the slower, gentler crescendo arrangement in
`tools/audio/score.mjs`, and the 17 effects above re-rendered on harp, piano, nylon guitar, strings, flute and a warm pad
(no bells or mallets). The other effects (eat_balloon … eat_wood, dash, spit, sunlight, yuck, rain, wind) are the v2
procedural audio softened with FFmpeg (high shelf, low-pass, soft start, short echo); no new source audio.
Bubble pass (same day): the eat sounds for things (eat_pop, eat_soft, eat_plant, eat_wood, eat_metal, eat_stone, eat_balloon,
eat_bicycle, eat_car, eat_bus, eat_boat, eat_building, eat_fountain) are new: little clusters of synthesized bubbles
written by `tools/audio/bubbles.py` (plain sine chirps, no source audio), then low-passed, echoed and levelled with FFmpeg.
Later the same way: gulp_small, gulp_big, combo, dash, sunlight, the people and animal eat sounds (eat_person_high/low,
eat_cat, eat_chicken, eat_gull, eat_sheep, eat_camel, eat_cow, eat_zombie) and yuck.
Last bubble pass: tick, hit, shard, spit, grow, night and eat_reindeer are bubbles from the same script too. The voice
files (voice_*) stay in the bundle but are no longer played, nor are rain and wind (sound.js).

Christmas track (`bgm_xmas.m4a`): its two tunes are public-domain carols — "Jingle Bells" (James Lord Pierpont,
published 1857) and "Deck the Halls" (traditional Welsh air "Nos Galan"; English words 1862). Only the melodies
are taken from them, written out as notes in `tools/audio/score.mjs`; the harmony and arrangement are new. No
recording or later arrangement of either carol was used.

Special-stage tracks (`bgm_*_pd.m4a`, levels 3, 6 and 9 of a map): public-domain melodies written out as notes in
`tools/audio/score.mjs`, newly harmonized and arranged — Dvořák "Going Home" (Symphony No. 9, 1893; d. 1904), 아리랑
(Korean folk song), "Drunken Sailor" (sea shanty), Joplin "The Entertainer" (1902; d. 1917), "Old MacDonald Had a Farm"
(folk song), "Twinkle, Twinkle, Little Star" (French folk tune), "Sakura Sakura" (Japanese folk song), "Take Me Out to
the Ball Game" (1908; Norworth d. 1959, Von Tilzer d. 1956), Beethoven "Ode to Joy" (Symphony No. 9, 1824).

FluidR3_GM — Copyright © 2000-2002, 2008 Frank Wen; Copyright © 2008 Toby Smithe. Released under the MIT license:

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Recorded effects (CC0)
These effects are cut from recordings released under CC0 1.0 (public domain); trimmed, levelled and AAC-encoded here.
No attribution is required; sources are listed for provenance.
- Kenney "Impact Sounds" (kenney.nl/assets/impact-sounds, CC0): eat_wood (impactPlank_medium_000), eat_metal
  (impactMetal_light_000), eat_stone (impactMining_000)
- Kenney "RPG Audio" (kenney.nl/assets/rpg-audio, CC0): dash (footstep01), eat_plant (cloth1)
- OpenGameArt "80 CC0 creature SFX" (opengameart.org/content/80-cc0-creature-sfx, CC0): spit (spit_01), yuck (burp_01)
- OpenGameArt "40 CC0 water/splash/slime SFX" (opengameart.org/content/40-cc0-water-splash-slime-sfx, CC0): eat_soft
  (slime_01), eat_fountain (splash_01), rain (loop_rain)
- OpenGameArt "3 pop sounds" (opengameart.org/content/3-pop-sounds, CC0): eat_pop (pop1), eat_balloon (pop2)
- OpenGameArt "Camel groan" (opengameart.org/content/camel-groan, CC0): eat_camel (camel_01)
- OpenGameArt "Undead moans" (opengameart.org/content/undead-moans, CC0): eat_zombie (undead-1)
- OpenGameArt "Female scream 1" (opengameart.org/content/female-scream-1, CC0): eat_person_high (pitched up),
  eat_person_low (pitched down)
- OpenGameArt "Rumble FX" (opengameart.org/content/rumble-fx, CC0) with Kenney impactPlate_heavy_000: eat_building
- BigSoundBank (bigsoundbank.com, each page marked "CC0 (public domain)"): eat_bus (Bus horn #3594), eat_car (Recent car
  horn 1 #0257), eat_boat (Horn of a ship 1 #0261), wind (Wind #0595, a 6 s stretch crossfaded into a loop),
  eat_bicycle (Bell bike 1 #0028), eat_sheep (Sheep 1 #2343), eat_cow (Cow moos #0546), eat_chicken (Hen imitated to the
  mouth 1 #2203), eat_gull (Gulls on the harbor #2573), sunlight (Frying pan 2 #0144), eat_cat (Little meow of a cat #0494)
Every effect file is now a recording or a rendered instrument; nothing in sfx/ is synthesized.

Size pass (2026-12-06): every `bgm/*.m4a` (all 39) decoded and re-encoded with FFmpeg AAC at 96 kbps (was ~130 kbps), 65 MB to
49 MB. No new source audio; durations within 1 ms and loudness within 0.1 LU of the 130 kbps files.
