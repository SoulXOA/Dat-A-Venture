# 3D characters for the intro

| File | Who | Mixamo character |
| --- | --- | --- |
| `player-woman.glb` | The player (Woman) | Ch07 |
| `player-man.glb` | The player (Man) | Ch23 |
| `hr.glb` | Priya Nair, HR (also a colleague at the desks) | Ch27 |
| `sarah.glb` | Sarah Mitchell, the player's manager | Ch41 |
| `moves.glb` | Moves shared by everyone: idle, walk, wave, sit, standToSit, handshake | Breathing Idle, Walking, Waving, Sitting Idle, Stand To Sit, Shaking Hands 2 |

**Source and licence:** the characters and moves come from [Adobe Mixamo](https://www.mixamo.com), downloaded by Soul on 20 Dec 2026. Mixamo's terms allow them to be used in games and apps, including commercial ones, but not to be shared as stand-alone 3D files. Keep them inside the app, and don't offer them for download. Check the terms again before a store release.

**How they were made smaller** (211 MB of FBX down to 2.1 MB): `scripts/mixamo/` loads each FBX in a browser with three.js, keeps only the colour texture (shrunk to 1024 px JPEG), removes Mixamo's numbered bone prefix so every move fits every character, and exports a GLB. Then [gltfpack](https://github.com/zeux/meshoptimizer) halves the triangles and compresses the geometry:

```
npx gltfpack -i Ch07.glb -o player-woman.glb -cc -si 0.5 -kn
npx gltfpack -i moves.glb -o moves.glb -cc -kn -ac
```

The app decodes them with three.js's Meshopt decoder. They load only on `/intro`.
