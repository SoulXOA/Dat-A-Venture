# Converting Mixamo downloads

1. Put the character FBX files (`ChNN_nonPBR.fbx`) and the move FBX files (named `anim_<Move>.fbx`) in `scripts/mixamo/in/`. They're large, so don't commit them.
2. Serve this folder with three.js beside it: `ln -s ../../node_modules/three three && python3 -m http.server 8765`.
3. In another terminal: `node export.cjs`. It writes `out/ChNN.glb` and `out/moves.glb`.
4. Compress them with gltfpack (see `public/models/README.md`) and copy them into `public/models/`.
