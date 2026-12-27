# Rafsan Rider

A driving game in the browser: a 24 km mountain road from a morning lake to the lighthouse at Tarabati, seven cars and four motorcycles of its own, free drive, road races on four levels, time trials with ghosts, a garage where everything can be painted and modified, photo mode and a private drive with a friend. (The repository keeps its old name, runo-drive, so the links stay the same.)

**Play:** https://001rafsan.github.io/runo-drive/ · **Mirror:** https://runo-drive.uno-no-mercy-3d.workers.dev

![Bhorer Setu](media/bridge.jpg)

| | |
|---|---|
| ![Shalban](media/forest.jpg) | ![Lalpur](media/lalpur.jpg) |
| ![Meghchura](media/pass.jpg) | ![Tarabati](media/coast.jpg) |

## Credit

This game is built on **[Strada](https://github.com/Leonxlnx/Strada)** by Leonxlnx and the Strada contributors (MIT, see [LICENSE-STRADA.txt](LICENSE-STRADA.txt)). The renderer, the vehicle simulation, the scenery and the sound are theirs. What is different here:

- a new road: every bend of the 24 km, with the bridges, villages, tunnels, fort, harbour, observatory and gondola placed along it again, and a new relief map
- six new cars (Toofan V10, Shahin 16, Shahin GT-W, Bajra V12, Nagorik 25, Samrat MK2), modelled for this game with the scripts in [art/forge](art/forge). The shapes, names and plates are invented; no real maker's name or badge is used
- four motorcycles (Kalo Nagin, Nawab Scrambler, Shikari RR, Dhumketu 900) with a rider who leans, tucks in, holds the bar and puts a foot down; a helmet camera and bike races
- a Modify page (spoiler, body kit, bonnet, wheels, ride height, engine, tyres, brakes, weight, gearing) and free paint colours
- road races on four levels, and new menus in the style of the green highway signs of Bangladesh
- keys that can be changed, tilt steering, a Back key, and a phone page that is always wide
- new names for the places, the signs and the shops
- pictures as AVIF and models in gzipped sets, so the first visit downloads about 45 MB instead of 82; a service worker keeps them for the next visit
- the private drive for two runs in a Cloudflare Durable Object with a room for each invitation, so anybody can host

Three.js and the QR code generator keep their own licences ([THREE-LICENSE.txt](THREE-LICENSE.txt), [QR-LICENSE.txt](QR-LICENSE.txt)).

## Controls

`W` drive · `A` `D` steer · `S` brake and reverse · `Space` handbrake · `C` camera · `V` cruise · `P` photo mode · `R` recover · `Esc` menu · `Backspace`, `Alt+E` or `Alt+←` back · `Q` `E` change car in the menu. Every key can be changed under Controls. Gamepads work. On a phone the wheel and pedals are on the screen, or steer by tilting it.

## Run it

```
npm ci
npm run dev        # http://127.0.0.1:5431
npm test
npm run build      # dist/
npm run deploy     # Cloudflare Worker
```
