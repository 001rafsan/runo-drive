# RUNO Drive (ড্রাইভ)

A drive over one alpine road: 7.8 km from a lake, through a forest and a rocky pass, down to a village with red roofs.
It opens straight from the menu.

**Three kinds of light**

- **Rain Pass**: wet morning, puddles that mirror the sky, sun shafts between the trees.
- **Golden Pass**: dry road and a low sun.
- **Blue Hour Pass**: the last light, headlamps and lit windows.

**How it plays**

- *Drive*: alone, with everyday traffic both ways. *Race*: three rivals, a countdown and your best time (kept on your device).
- W / up gas, S / down brake and reverse, A D / left right steer, Space hand brake, C camera (four views), R repair, H horn, P or Esc pause.
  A gamepad works too. On a phone: drag on the left to steer, pedals on the right.
- Four cars with their own grip, speed and corners. Knocks dent the car and slow it down; R repairs it and puts it back on the road.

**How it is made**: three.js, no game engine. `src/vroad.js` is the route, `tools/bake.mjs` shapes the land around it
(`src/photo/pass.bin`), `src/vland.js` land, road, lake and sky, `src/vplants.js` trees and grass, `src/vset.js` rails, signs, village,
cable car and boats, `src/vbody.js` and `src/vcar.js` the cars, `src/vgfx.js` the picture (reflections on the wet road, light
shafts, motion blur, bloom), `src/vsound.js` the sounds, `src/vdrive.js` the driving, `src/vhud.js` the display.

There is also a small board game on the RUNO table for the server's rooms (`src/engine.js`): lanes, die rolls and a monster behind.

Play: https://001rafsan.github.io/runo-drive/

```
npm install
npm run dev
npm test
npm run deploy
```

**Credits**: surfaces, rocks and skies from Poly Haven (CC0). The car body starts from [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) (© Darmstadt Graphics Group GmbH, by Eric Chadwick, based on a CC0 model by Unity Fan; Khronos glTF Sample
Assets), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: logos removed, geometry reduced and reshaped, new paint, lights and wheels.
Title font Michroma (SIL Open Font License,
`public/fonts/title-LICENSE.txt`). Names, cars' looks, places and code are RUNO's own.
