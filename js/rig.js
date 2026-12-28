// ============================================================
//  RIG — smooth shapes and natural movement
//  • Catmull-Clark subdivision: a coarse box "cage" becomes a rounded surface
//  • two-bone inverse kinematics: give a hand or foot a place to be and the
//    elbow or knee works itself out (solved with quaternions)
//  • quaternion turning: people and vans swing round instead of snapping
// ============================================================
const Rig = (function(){
  // ---------- Catmull-Clark subdivision (closed quad meshes) ----------
  function subdivide(V, F){
    const fp = F.map(f => [0, 1, 2].map(k => (V[f[0]][k] + V[f[1]][k] + V[f[2]][k] + V[f[3]][k]) / 4));
    const edges = new Map(), n = V.length, key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a;
    F.forEach((f, i) => f.forEach((a, k) => { const b = f[(k + 1) % 4], id = key(a, b); let e = edges.get(id); if(!e) edges.set(id, e = {a, b, f: []}); e.f.push(i); }));
    const sumF = V.map(() => [0, 0, 0]), sumE = V.map(() => [0, 0, 0]), val = new Array(n).fill(0);
    F.forEach((f, i) => f.forEach(a => { for(let k = 0; k < 3; k++) sumF[a][k] += fp[i][k]; }));
    for(const e of edges.values()){ val[e.a]++; val[e.b]++; for(let k = 0; k < 3; k++){ const m = (V[e.a][k] + V[e.b][k]) / 2; sumE[e.a][k] += m; sumE[e.b][k] += m; } }
    const out = V.map((v, i) => [0, 1, 2].map(k => (sumF[i][k] / val[i] + 2 * sumE[i][k] / val[i] + (val[i] - 3) * v[k]) / val[i]));
    const fi = fp.map(p => out.push(p) - 1);
    for(const e of edges.values()) e.i = out.push([0, 1, 2].map(k => (V[e.a][k] + V[e.b][k] + fp[e.f[0]][k] + fp[e.f[1]][k]) / 4)) - 1;
    const nf = [];
    F.forEach((f, i) => f.forEach((a, k) => nf.push([a, edges.get(key(a, f[(k + 1) % 4])).i, fi[i], edges.get(key(f[(k + 3) % 4], a)).i])));
    return [out, nf];
  }
  // A rounded w×h×d block. xs/ys/zs are the cage rings from -1 to 1 (rings near ±1 keep an edge crisp);
  // shape(p) may bend or taper the cage before it is smoothed.
  function block(T, w, h, d, {xs = [-1, 1], ys = [-1, 1], zs = [-1, 1], levels = 2, shape} = {}){
    const V = [], ids = new Map(), nx = xs.length - 1, ny = ys.length - 1, nz = zs.length - 1;
    const v = (i, j, k) => { const id = i + ',' + j + ',' + k; if(!ids.has(id)){ const p = [xs[i], ys[j], zs[k]]; if(shape) shape(p); ids.set(id, V.push(p) - 1); } return ids.get(id); };
    let F = [];
    for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++){ F.push([v(i, j, nz), v(i + 1, j, nz), v(i + 1, j + 1, nz), v(i, j + 1, nz)], [v(i, j, 0), v(i, j + 1, 0), v(i + 1, j + 1, 0), v(i + 1, j, 0)]); }
    for(let k = 0; k < nz; k++) for(let j = 0; j < ny; j++){ F.push([v(nx, j, k), v(nx, j + 1, k), v(nx, j + 1, k + 1), v(nx, j, k + 1)], [v(0, j, k), v(0, j, k + 1), v(0, j + 1, k + 1), v(0, j + 1, k)]); }
    for(let i = 0; i < nx; i++) for(let k = 0; k < nz; k++){ F.push([v(i, ny, k), v(i, ny, k + 1), v(i + 1, ny, k + 1), v(i + 1, ny, k)], [v(i, 0, k), v(i + 1, 0, k), v(i + 1, 0, k + 1), v(i, 0, k + 1)]); }
    let P = V; for(let l = 0; l < levels; l++) [P, F] = subdivide(P, F);
    // smoothing shrinks the cage: stretch the result back to the size asked for
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], size = [w, h, d];
    for(const p of P) for(let k = 0; k < 3; k++){ lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    const pos = new Float32Array(P.length * 3), idx = [];
    P.forEach((p, i) => { for(let k = 0; k < 3; k++) pos[i * 3 + k] = ((p[k] - lo[k]) / (hi[k] - lo[k]) - .5) * size[k]; });
    for(const f of F) idx.push(f[0], f[1], f[2], f[0], f[2], f[3]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  // ---------- two-bone IK ----------
  let q1, q2, qi, down, dir, axis, up, low, tmp;
  function init(T){ q1 = new T.Quaternion(); q2 = new T.Quaternion(); qi = new T.Quaternion(); down = new T.Vector3(0, -1, 0); dir = new T.Vector3(); axis = new T.Vector3(); up = new T.Vector3(); low = new T.Vector3(); tmp = new T.Vector3(); }
  // limb: {root, joint, end, l1, l2, pole}; (x, y, z) is the target measured from the root joint
  function reach(limb, x, y, z){
    const {root, joint, end, l1, l2, pole} = limb;
    dir.set(x, y, z); let d = dir.length(); if(d < 1e-4) return;
    dir.divideScalar(d); d = Math.min(l1 + l2 - .002, Math.max(Math.abs(l1 - l2) + .02, d));
    axis.crossVectors(dir, pole); if(axis.lengthSq() < 1e-6) axis.set(1, 0, 0); axis.normalize();
    const bend = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));   // law of cosines
    up.copy(dir).applyQuaternion(q1.setFromAxisAngle(axis, bend));                                    // upper bone leans towards the pole
    low.copy(dir).multiplyScalar(d).sub(tmp.copy(up).multiplyScalar(l1)).normalize();
    q1.setFromUnitVectors(down, up); q2.setFromUnitVectors(down, low);
    root.quaternion.copy(q1); joint.quaternion.copy(qi.copy(q1).invert()).multiply(q2);
    if(end) end.quaternion.copy(q2).invert();                                                         // keep the foot level
  }

  // ---------- turning ----------
  let qt, Y;
  function turn(T, obj, angle, k){
    if(!qt){ qt = new T.Quaternion(); Y = new T.Vector3(0, 1, 0); }
    qt.setFromAxisAngle(Y, angle);
    if(!obj.userData.turned){ obj.userData.turned = true; obj.quaternion.copy(qt); } else obj.quaternion.slerp(qt, k);
  }
  return {block, reach, init, turn};
})();
