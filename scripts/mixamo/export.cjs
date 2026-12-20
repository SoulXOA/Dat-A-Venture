const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('CERR', m.text()));
  await p.goto('http://localhost:8765/export.html?max=' + (process.env.MAX || 1024)); await p.waitForFunction(() => window.READY);
  const a = await p.evaluate(() => window.exportAnims([['anim_Breathing_Idle.fbx', 'idle'], ['anim_Walking.fbx', 'walk'], ['anim_Waving.fbx', 'wave'], ['anim_Sitting_Idle.fbx', 'sit'], ['anim_Stand_To_Sit.fbx', 'standToSit'], ['anim_Shaking_Hands_2.fbx', 'handshake']]));
  fs.writeFileSync('out/moves.glb', Buffer.from(a.b64, 'base64')); console.log('moves', a.info.join(' | '));
  for (const n of ['Ch07', 'Ch23', 'Ch27', 'Ch41']) {
    const r = await p.evaluate((n) => window.exportChar(n), n);
    fs.writeFileSync('out/' + n + '.glb', Buffer.from(r.b64, 'base64')); console.log(n, r.info.join(', '));
  }
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
