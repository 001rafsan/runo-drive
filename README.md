# RUNO DRIVE · Meghpahar

A 24 km mountain drive in the browser. Six stages (Nildighi, Shalban, Lalpur, Pathorghata, Meghchura, Shonar Tir) lead from a morning lake to the lighthouse at Tarabati. Three sports cars, free drive, road races against five opponents, time trials with ghosts, photo mode, and a private drive for two.

**Play:** https://001rafsan.github.io/runo-drive/ · **Mirror:** https://runo-drive.uno-no-mercy-3d.workers.dev

![Bhorer Setu](media/bridge.jpg)

| | |
|---|---|
| ![Shalban](media/forest.jpg) | ![Lalpur](media/lalpur.jpg) |
| ![Meghchura](media/pass.jpg) | ![Tarabati](media/coast.jpg) |

## Credit

This game is built on **[Strada](https://github.com/Leonxlnx/Strada)** by Leonxlnx and the Strada contributors (MIT, see [LICENSE-STRADA.txt](LICENSE-STRADA.txt)). The renderer, vehicle simulation, cars, scenery, sound and menus are theirs. What is different here:

- a new road: every bend of the 24 km, with the bridges, villages, tunnels, fort, harbour, observatory and gondola placed along it again, and a new relief map
- new names for the places, the cars, the signs and the shops, and new number plates
- pictures as AVIF and models in gzipped sets, so the first visit downloads about 45 MB instead of 82; a service worker keeps them for the next visit
- the private drive for two runs in a Cloudflare Durable Object with a room for each invitation, so anybody can host

Three.js and the QR code generator keep their own licences ([THREE-LICENSE.txt](THREE-LICENSE.txt), [QR-LICENSE.txt](QR-LICENSE.txt)).

## Controls

`W` drive · `A` `D` steer · `S` brake and reverse · `Space` handbrake · `C` camera · `V` cruise · `P` photo mode · `R` recover · `Esc` menu. Gamepads work. On a phone the wheel and pedals are on the screen, sideways or upright.

## Run it

```
npm ci
npm run dev        # http://127.0.0.1:5431
npm test
npm run build      # dist/
npm run deploy     # Cloudflare Worker
```
