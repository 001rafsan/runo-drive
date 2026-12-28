# Rafsan Rider

A driving game in the browser: seven roads of 24 km each, seven cars and four motorcycles of its own, free drive, road races on four levels, time trials with ghosts, rooms for five friends, a garage where everything can be painted and modified, and a photo mode. (The repository keeps its old name, runo-drive, so the links stay the same.)

**Play:** https://001rafsan.github.io/runo-drive/ · **Mirror:** https://runo-drive.uno-no-mercy-3d.workers.dev

![Bhorer Setu](media/bridge.jpg)

| | |
|---|---|
| ![Shalban](media/forest.jpg) | ![Lalpur](media/lalpur.jpg) |
| ![Meghchura](media/pass.jpg) | ![Tarabati](media/coast.jpg) |

## Seven roads

| | |
|---|---|
| ![](public/cards/map-meghpahar.webp)<br>**Meghpahar** · lake, mountain pass, lighthouse | ![](public/cards/map-mawa.webp)<br>**Mawa Expressway** · toll plaza, Padma Bridge, the interchange at Bhanga |
| ![](public/cards/map-dhaka.webp)<br>**Dhaka** · airport road, metro line, old town, river | ![](public/cards/map-chattogram.webp)<br>**Chattogram** · port, river tunnel, beach road, hills |
| ![](public/cards/map-sylhet.webp)<br>**Sylhet** · tea gardens, wetland, border hills | ![](public/cards/map-sundarbans.webp)<br>**Khulna and the Sundarbans** · tidal rivers and mangrove |
| ![](public/cards/map-japan.webp)<br>**Japan** · neon city, old capital, cherry trees and a volcano | |

The roads are drawn after the real places, not measured from them: distances are shorter and the buildings are simplified.

## Drive with friends

![Five friends on one road](media/friends.jpg)

One player opens a room, the others type its six digit code, scan the QR picture or open the link. Up to five drive the same road at the same moment, as a race or just for the ride, without computer drivers. Phones on the same Wi-Fi or hotspot talk to each other directly; a small server keeps the room, so everybody needs an internet connection.

## Slow phones

The game lowers the size of the picture by itself. If that is not enough it changes to a light mode (Settings, Graphics) with a nearer horizon, smaller shadows and fewer plants. Phones also fetch smaller surface pictures, and the inside of the car is only fetched when somebody looks at it.

## Credit

This game is built on **[Strada](https://github.com/Leonxlnx/Strada)** by Leonxlnx and the Strada contributors (MIT, see [LICENSE-STRADA.txt](LICENSE-STRADA.txt)). The renderer, the vehicle simulation, the scenery and the sound are theirs. What is different here:

- a new mountain road: every bend of the 24 km, with the bridges, villages, tunnels, fort, harbour, observatory and gondola placed along it again, and a new relief map
- six more roads with their own land, plants, towns and bridges ([src/lands](src/lands), [art/lands](art/lands))
- six new cars (Toofan V10, Shahin 16, Shahin GT-W, Bajra V12, Nagorik 25, Samrat MK2), modelled for this game with the scripts in [art/forge](art/forge). The shapes, names and plates are invented; no real maker's name or badge is used
- four motorcycles (Kalo Nagin, Nawab Scrambler, Shikari RR, Dhumketu 900) with a rider who leans, tucks in, holds the bar and puts a foot down; a helmet camera and bike races
- a Modify page (spoiler, body kit, bonnet, wheels, ride height, engine, tyres, brakes, weight, gearing) and free paint colours
- road races on four levels, and new menus in the style of the green highway signs of Bangladesh
- keys that can be changed, tilt steering, a Back key, and a phone page that is always wide
- new names for the places, the signs and the shops
- pictures as AVIF and models in gzipped sets, so a first visit downloads about 18 to 20 MB on the flat roads and 34 to 40 MB on the mountain, instead of 82; a service worker keeps them for the next visit
- rooms for five with a Cloudflare Durable Object each and direct connections between the players ([server/crew-room.js](server/crew-room.js), [src/crew.js](src/crew.js))
- a light mode for slow phones

Three.js and the QR code generator keep their own licences ([THREE-LICENSE.txt](THREE-LICENSE.txt), [QR-LICENSE.txt](QR-LICENSE.txt)).

## Controls

`W` drive · `A` `D` steer · `S` brake and reverse · `Space` handbrake · `C` camera · `V` cruise · `P` photo mode · `R` recover · `Esc` menu · `Backspace`, `Alt+E` or `Alt+←` back · `Q` `E` change car in the menu. Every key can be changed under Controls. Gamepads work. On a phone the wheel and pedals are on the screen, or steer by tilting it.

In photo mode `H` (or the size button) chooses 8K, 4K or QHD; a device that cannot hold the size saves the next smaller one. The start and pause pages have a switch for Ultra graphics; the usual picture is unchanged.

## Run it

```
npm ci
npm run dev        # http://127.0.0.1:5431
npm test
npm run build      # dist/
npm run deploy     # Cloudflare Worker
```
