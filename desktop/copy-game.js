// Copies the game into desktop/game so Electron can ship it, and swaps the
// three.js CDN links for a local copy so the desktop build works offline.
const fs = require('fs'), path = require('path'), https = require('https');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'game');
const COPY = ['index.html', 'manifest.json', 'css', 'js', 'icons'];

function copy(src, dst){
  const st = fs.statSync(src);
  if(st.isDirectory()){ fs.mkdirSync(dst, {recursive: true}); for(const f of fs.readdirSync(src)) copy(path.join(src, f), path.join(dst, f)); }
  else fs.copyFileSync(src, dst);
}
function get(url){
  return new Promise((ok, bad) => https.get(url, r => {
    if(r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return get(new URL(r.headers.location, url).href).then(ok, bad);
    if(r.statusCode !== 200) return bad(new Error(url + ' → ' + r.statusCode));
    const parts = []; r.on('data', d => parts.push(d)); r.on('end', () => ok(Buffer.concat(parts)));
  }).on('error', bad));
}

(async () => {
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out, {recursive: true});
  for(const f of COPY) if(fs.existsSync(path.join(root, f))) copy(path.join(root, f), path.join(out, f));
  // vendor every https://cdn.jsdelivr.net/... file the page imports
  let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  const urls = [...new Set(html.match(/https:\/\/cdn\.jsdelivr\.net\/[^"'\s)]+/g) || [])];
  for(const u of urls){
    const local = 'vendor/' + u.replace('https://cdn.jsdelivr.net/', '');
    if(u.endsWith('/')){
      // an import-map prefix (e.g. three/addons/): fetch the files the game uses
      const need = ['postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/UnrealBloomPass.js', 'postprocessing/OutputPass.js',
        'postprocessing/Pass.js', 'postprocessing/ShaderPass.js', 'postprocessing/MaskPass.js', 'shaders/CopyShader.js', 'shaders/LuminosityHighPassShader.js', 'shaders/OutputShader.js', 'controls/OrbitControls.js'];
      for(const n of need){
        try{ const buf = await get(u + n); const p = path.join(out, local, n); fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, buf); }catch(e){ /* not every build has every file */ }
      }
    } else {
      const buf = await get(u); const p = path.join(out, local); fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, buf);
    }
    html = html.split(u).join('./' + local);
    console.log('vendored', u);
  }
  // no service worker inside the desktop app
  html = html.replace(/navigator\.serviceWorker\.register\([^)]*\)/g, 'Promise.resolve()');
  fs.writeFileSync(path.join(out, 'index.html'), html);
  console.log('game copied to', out);
})().catch(e => { console.error(e); process.exit(1); });
