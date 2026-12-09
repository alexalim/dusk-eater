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

Christmas track (`bgm_xmas.m4a`): until 2026-12-09 this was an arrangement of the public-domain carols "Jingle
Bells" and "Deck the Halls" written out in `tools/audio/score.mjs`; it is now the Gemini track listed below.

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

Gemini tracks (2026-12-09): `bgm_city.m4a` is "Golden Hour Commute", generated by the project owner with Google Gemini's
music generation from the city-pop prompt in `docs/music-prompts.md`. The 2:56 file was cut to the 64 bars from its
full-band entry (17.845 s, 105 BPM) so it loops: the intro and the fade-out are dropped, the last 40 ms is blended into
the audio just before the loop start, then -3.9 dB to -16 LUFS and AAC 96 kbps (details in `manifest.json`).
`bgm_town.m4a` is "Afternoon in Bloom", made the same way from the acoustic-folk town prompt: the 2:58 file cut to the
64 bars from its full-band entry (16.020 s, 115 BPM), -4.4 dB to -16 LUFS. The town track also plays on the seasonal maps.
`bgm_hanok.m4a` is "은행나무 뜰" (Ginkgo Courtyard), from the gugak-fusion hanok prompt: the 2:58 file cut to the 72 bars
from the first downbeat after its opening pause (10.770 s, 112.5 BPM) to the start of the outro, -4.1 dB to -16 LUFS.
`bgm_market.m4a` is "Sunlight on the Stall", for the traditional market: the 2:31 file cut to the 56 bars from its
ninth bar (18.700 s, 105 BPM) to the bar before the last two, -3.8 dB to -16 LUFS.
`bgm_beach.m4a` is "Sand Between Toes", from the bossa-nova beach prompt: the 2:38 file cut to the 64 bars from its
full-band entry (4.620 s, 109 BPM), -4.0 dB to -16 LUFS.
`bgm_snow.m4a` is "Mittens on the Sill", from the winter music-box snow prompt: the 2:58 file cut to the 67 bars from
the downbeat after its first pause (24.230 s, 113.3 BPM) to the start of the outro, -4.9 dB to -16 LUFS.
`bgm_nightmarket.m4a` is "Night Market Shuffle", from the night-market prompt: the 2:30 file cut to the 56 bars from
its sixth bar (11.554 s, 105 BPM) to three bars before the end, -3.7 dB to -16 LUFS.
`bgm_onsen.m4a` is "Where Steam Meets Stone", from the onsen prompt: the 1:58 file cut to the 48 bars from its first
downbeat (0.425 s, 106.7 BPM) to the start of the outro, -4.6 dB to -16 LUFS.
`bgm_space.m4a` is "Orbiting the Glass Moon", for the space station: the 3:00 file cut from its full-band entry
(19.960 s, 104.6 BPM) through the breakdown to just before the big return (143.920 s), -4.0 dB to -16 LUFS.
`bgm_stadium.m4a` is "Confetti Parade", from the brass-marching stadium prompt: the 3:00 file cut from the hit after
its first short break (8.105 s, 105 BPM) to just before the matching hit after the second break, -3.8 dB to -16 LUFS.
`bgm_night.m4a` (the dark stretch on every map) is "Sleepy Village Lane": the 2:26 file cut to the 52 bars from the bar
where the band comes in (13.262 s, 110.9 BPM) to the start of the soft outro, -4.8 dB to -16 LUFS.
`bgm_seabed.m4a` is "Sunlight on the Reef", from the underwater-ambient seabed prompt: the 3:00 file cut to the 53 bars
from the section after its opening dip (12.040 s, 106.7 BPM) to the end of the second loud section, -4.7 dB to -16 LUFS.
`bgm_oasis.m4a` is "Sunlight and Small Birds": the 2:38 file cut to the 60 bars from its first full-band downbeat
(12.120 s, 108.8 BPM) to the matching downbeat late in the track, -3.6 dB to -16 LUFS.
`bgm_campus.m4a` is "Sunbeams On The Quad", from the indie-pop campus prompt: the 2:36 file cut to the 61 bars from its
full-band entry (6.940 s, 105 BPM) to just before the big return after the last break, -4.0 dB to -16 LUFS.
`bgm_antarctic.m4a` is "Waddling Across the Drift", from the chiptune antarctic prompt: the 2:30 file cut to the 41 bars
from its full-band entry (18.375 s, 105 BPM) to just before the big return after the second quiet section, -4.0 dB to -16 LUFS.
`bgm_crossing.m4a` is "The PM Crosswalk", from the jazz-hip-hop crossing prompt: the 2:37 file cut to the 49 bars from its
full-band entry (9.745 s, 111.6 BPM) to just before the big return after the breakdown, -3.3 dB to -16 LUFS.
`bgm_harbor.m4a` is "Lanterns by the Quay", from the sea-folk harbor prompt: the 2:27 file cut to the 48 bars from its
full-band entry (12.080 s, 100 BPM) to just before the matching hit late in the track, -4.1 dB to -16 LUFS.
`bgm_construction.m4a` is "Tools at Play", from the funk construction prompt: the 2:32 file cut to the 60 bars from the
band's first bar line (8.074 s, 105 BPM) through the closing break, -3.5 dB to -16 LUFS.
`bgm_park.m4a` is "Cotton Candy Afternoon" (made for the playground, moved to the amusement park): the 2:36 file cut to the 46 bars
from the bar where the full band comes in (4.685 s, 105 BPM) to the bar where it returns after the breakdown, -4.0 dB to -16 LUFS.
`bgm_savanna.m4a` is "Under the Acacia", from the African-acoustic savanna prompt: the 3:01 file cut to the 58 bars from
its full-band entry (19.930 s, 113.5 BPM) through the long quiet section to the bar where the band returns, -3.7 dB to -16 LUFS.
`bgm_farm.m4a` is "Morning on the Porch Swing", from the bluegrass farm prompt: the 2:18 file cut to the 48 bars from its
opening downbeat (0.100 s, 105 BPM) to just before the hit after the short break, -3.7 dB to -16 LUFS.
`bgm_playground.m4a` is "Three O'Clock Swings", from the toy-pop playground prompt: the 2:19 file cut to the 43 bars from
the bar where the full band comes in (9.228 s, 105 BPM) to the bar where it returns after the break, -3.8 dB to -16 LUFS.
`bgm_airport.m4a` is "Morning at the Tarmac", from the lounge-jazz airport prompt: the 2:32 file cut to the 41 bars from the
bar where the band comes in (8.888 s, 111.6 BPM) to the matching bar after the second break, -3.7 dB to -16 LUFS.
`bgm_lunar.m4a` is "Lunar Puddle Jumper", for the moon: the 2:28 file cut to the 52 bars from its first verse bar after the
intro (7.726 s, 100 BPM) to the start of the outro, -4.4 dB to -16 LUFS.
`bgm_boss.m4a` is "The Clumsy Giant's Pursuit", from the boss prompt: the 2:19 file cut to the 29 bars from its first break
(48.006 s, 110 BPM) to the matching break after the second loud section, -3.7 dB to -16 LUFS.
`bgm_xmas.m4a` is "Beneath the Wreath", from the Christmas prompt: the 2:27 file cut to the 60 bars from its fifth bar
(8.535 s, 114 BPM) to the bar before the outro, -4.5 dB to -16 LUFS.
`bgm_arctic.m4a` is "Hearth and Snowfall", for the arctic: the 2:32 file cut to the 52 bars from its eleventh bar
(23.603 s, 102.8 BPM) to the start of the soft outro, -4.8 dB to -16 LUFS.
`bgm_aquarium.m4a` is "Light Through The Glass", for the aquarium: the 2:40 file cut to the 64 bars from its third bar
(4.690 s, 112.1 BPM) to just before the dip near the end, -4.6 dB to -16 LUFS.
`bgm_title.m4a` (menus) is "Midnight Carousel", made from the carousel amusement-park prompt: the 2:30 file cut to the 53 bars from
the downbeat after its opening silence (12.030 s, 106.7 BPM) to the end of the second loud section, -5.3 dB to -16 LUFS.
`bgm_desert.m4a` is "Lanterns On The Cobblestone", made from the night-market prompt: the 2:58 file cut to the 64 bars
from its full-band entry (4.275 s, 105 BPM), -3.9 dB to -16 LUFS.
Use in the paid app is subject to Google's terms for generated music: to be confirmed before release.
