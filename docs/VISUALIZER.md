# Watch with visuals (the Project M kiosk)

The Songs page (`/show/songs`) links to the Project M kiosk, a page of `ford442/project-m` that plays Weeks on Fire
songs full screen with Milkdrop visuals, each song on presets made for it.

| Link | Where | Opens |
| --- | --- | --- |
| Watch with visuals | Each song with audio: its list row and its detail panel | `https://projectm.1ink.us/weeks-on-fire-kiosk.html?song=<song id>` |
| Watch a random song with visuals | Songs page, above the list | `https://projectm.1ink.us/weeks-on-fire-kiosk.html` |

The address is in one place, `src/lib/visualizer.ts`. Following a link pauses whatever is playing here. Browsers
usually want one tap in the kiosk before they allow sound, and always before full screen.

## How the kiosk finds the songs

`npm run codegen` writes `public/audio/index.json`: the id, title and file of every song with an `audioFile`. The build
puts the mp3s beside it. The kiosk reads it from `https://ford442.github.io/weeks_on_fire/audio/index.json`, so **a song
with a new take is in the kiosk once `main` has deployed to Pages**; nothing is copied to the kiosk's site. Changing a
song's `id`, moving `audio/`, or changing the format of the file breaks links or the kiosk.

The kiosk always reads GitHub Pages, also when the link was followed on `weeks-on-fire.1ink.us`: Pages sends
`Access-Control-Allow-Origin: *`, which the kiosk needs, and that host does not.

Which presets go with which song is decided in `ford442/project-m` (`SONG_PRESETS` in `html/projectm-weeks-kiosk.js`).
A song that is not listed there gets a random Weeks on Fire preset.

## Why a link and not an iframe

The kiosk uses shared memory, which browsers allow in a frame only when every page around it sends
`Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. GitHub Pages cannot send
custom headers, and with them every image, clip and font from another site would need CORS or CORP headers too. A new tab
needs nothing from this site.

This is not the Pixelocity kiosk of [`WOF_KIOSK.md`](WOF_KIOSK.md), which reads `public/wof/`.
The other half of this page is `docs/WEEKS_KIOSK.md` in `ford442/project-m`.
