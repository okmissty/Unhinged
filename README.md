# Unhinged

A monster-hunter dating sim. swipe right, stay alive.

you're a monster hunter, undercover on a dating app called Unhinged. 3 of your 5 matches are monsters. the other 2 are just people (very superstitious people). go on the dates, test them with old superstitions like garlic, salt, silver and mirrors, and figure out who's what before the check comes.

guess wrong and you're dessert. stake a human and you lose your hunter license.

Made solo for JamBurgh 2026 with the theme **superstition**.

## how to play

- pick a match and go on a date
- each course you pick one move:
  - **tests** use a superstition to get a reaction and give you a clue, but make your date more suspicious
  - **charm** calms them down but gives you nothing
- check your notes against the hunter's guide
- hit **make your move** and say what they are (or clear them as human)
- then **prove it**: pick 2 clues from your notes that back up your answer. wrong answer or weak evidence and the date's over
- if suspicion hits 100%, it's over

tip: humans react to superstitions too. they're scared of bad luck, monsters are hurt by it.

## controls

- click / tap for everything
- 1, 2, 3 to pick a move
- space or enter to skip text
- esc to close menus

## credits

Design, writing, code and art made for the jam by Tyeon Ford.
Inspired by party games and monster dating sims, specifically Monster seeking Monster (Jackbox Games). As well as a little bit of Tokyo Ghoul episode one inspired me.

### sound

every sound is free from [OpenGameArt.org](https://opengameart.org) under **CC0** (public domain, no credit required, but they deserve it anyway). some were trimmed or renamed for the game.

| in the game | file | from | by |
| --- | --- | --- | --- |
| menu music | `music/menu.ogg` | [Chill lofi inspired](https://opengameart.org/content/chill-lofi-inspired) | omfgdude |
| date music | `music/date.mp3` | [Bossa Nova](https://opengameart.org/content/bossa-nova) | Joth |
| result screen music | `music/result.mp3` | [Vampire's Piano](https://opengameart.org/content/vampires-piano) | TAD |
| clicks, typing, notes, swipes, matches, suspicion up/down | `sfx/click.ogg`, `blip.ogg`, `note.ogg`, `swipe.ogg`, `match.ogg`, `sus_up.ogg`, `sus_down.ogg` | [Interface Sounds](https://opengameart.org/content/interface-sounds) | Kenney ([kenney.nl](https://kenney.nl)) |
| heartbeat | `sfx/heartbeat.flac` | [Heartbeat (single sound)](https://opengameart.org/content/heartbeat-single-sound) | qubodup |

### fonts

from [Google Fonts](https://fonts.google.com), all under the SIL Open Font License:
[Grenze Gotisch](https://fonts.google.com/specimen/Grenze+Gotisch) (titles),
[Nunito](https://fonts.google.com/specimen/Nunito) (text),
[Caveat](https://fonts.google.com/specimen/Caveat) (handwriting).

## how it was made

plain html, css and javascript. no engine, no libraries, nothing to install. these are the guides that cover how each part works:

**game basics**
- [MDN: Game development](https://developer.mozilla.org/en-US/docs/Games): where to start making browser games
- [javascript.info](https://javascript.info/): the javascript itself, from the basics up

**drawing the dates** (`js/art.js`)
- [MDN: Canvas tutorial](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial): drawing pictures on a canvas
- [MDN: drawImage()](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/drawImage): placing and scaling the portraits
- [MDN: requestAnimationFrame()](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame): the drawing loop that makes the date bob and shake

**dialogue and game flow** (`js/date.js`, `js/move.js`)
- [MDN: Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) and [MDN: async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function): how `await say(...)` waits for you to click before the next line
- [MDN: Introduction to events](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Events): buttons, clicks and keyboard controls

**sound** (`js/audio.js`)
- [MDN: HTMLAudioElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAudioElement): loading and playing sounds
- [MDN: Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay): why browsers wait for your first click before playing anything

**layout and custom art** (`css/style.css`)
- [CSS-Tricks: A Complete Guide to Flexbox](https://css-tricks.com/snippets/css/a-guide-to-flexbox/) and [A Complete Guide to CSS Grid](https://css-tricks.com/snippets/css/complete-guide-grid/): laying out the phone, the date screen and the panels
- [MDN: border-image](https://developer.mozilla.org/en-US/docs/Web/CSS/border-image): the 9-slice trick that stretches the hand-drawn frames and buttons to any size
- [MDN: :has()](https://developer.mozilla.org/en-US/docs/Web/CSS/:has): styling the page based on which screen is open
- [CSS-Tricks: Custom Scrollbars in WebKit](https://css-tricks.com/custom-scrollbars-in-webkit/): the pink scrollbars
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion): turning off the shaking for players who asked for less motion

**putting it online**
- [itch.io: Uploading HTML5 games](https://itch.io/docs/creators/html5)
