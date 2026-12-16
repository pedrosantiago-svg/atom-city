// @ts-nocheck
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const $ = id => document.getElementById(id), seed = new URLSearchParams(location.search).get('seed') || '1959';
$('seed').value = seed;
let n = 1;
for (const c of seed)
    n = Math.imul(n ^ c.charCodeAt(0), 16777619);
const rnd = () => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(75, innerWidth / innerHeight, .1, 1800);
cam.position.set(0, 1.7, 8);
cam.rotation.order = 'YXZ';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.setSize(innerWidth, innerHeight);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
r.toneMapping = T.ACESFilmicToneMapping;
document.body.prepend(r.domElement);
scene.environment = new T.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
scene.fog = new T.FogExp2(0xd9ad89, .002);
const sun = new T.DirectionalLight(0xffcc99, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 250 });
scene.add(sun, sun.target, new T.HemisphereLight(0xbdeaff, 0xa98a65, 1.5));
const sky = new T.Mesh(new T.SphereGeometry(1400, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { h: { value: .2 } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform float h;void main(){gl_FragColor=vec4(mix(mix(vec3(1.,.65,.38),vec3(.2,.3,.5),h),mix(vec3(.15,.55,.8),vec3(.02,.08,.2),h),max(normalize(p).y,0.)),1.);}' }));
scene.add(sky);
const mat = (color, metalness = 0, roughness = .5, emissive = 0) => new T.MeshStandardMaterial({ color, metalness, roughness, emissive, emissiveIntensity: 2 });
const chrome = mat(0xbad9df, .95, .2), cyan = mat(0x55eeff, .2, .3, 0x00aaff), orange = mat(0xffaa55, .2, .3, 0xff6600), road = mat(0x39434a, .4, .28), cream = mat(0xe0c8a1), glass = mat(0x345a70, .7, .2), lit = mat(0xffcc88, .2, .4, 0xc97b35), walls = [cream, mat(0x8fb5b4), mat(0xc68d76)];
// Deterministic city and instanced facade geometry.
const batches = new Map(), dummy = new T.Object3D(), cube = new T.BoxGeometry(), blocks = [];
function box(x, y, z, w, h, d, m) { if (!batches.has(m))
    batches.set(m, []); dummy.position.set(x, y, z); dummy.scale.set(w, h, d); dummy.updateMatrix(); batches.get(m).push(dummy.matrix.clone()); }
function mesh(g, m, x, y, z) { const o = new T.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; }
box(0, -.15, 0, 1440, .3, 1440, road);
for (let i = -8; i <= 8; i++)
    for (let j = -8; j <= 8; j++) {
        let x = i * 80 + 40, z = j * 80 + 40;
        box(x, .12, z, 62, .24, 62, cream);
        if ((i + j) % 7 === 0) {
            mesh(new T.TorusGeometry(7, .4, 8, 32), cyan, x, 7, z);
            mesh(new T.SphereGeometry(2, 16, 12), chrome, x, 7, z);
            box(x, 3, z, 1, 6, 1, chrome);
            continue;
        }
        let w = 25 + rnd() * 25, d = 25 + rnd() * 25, h = 10 + rnd() * 55;
        box(x, h / 2 + .25, z, w, h, d, walls[Math.floor(rnd() * 3)]);
        blocks.push([x - w / 2 - .4, x + w / 2 + .4, z - d / 2 - .4, z + d / 2 + .4]);
        box(x, h + .5, z, w + 1, 1, d + 1, chrome);
        box(x, 4, z + d / 2 + .3, w * .8, .4, .6, cyan);
        for (let y = 3; y < h - 1; y += 4) {
            for (let a = -w / 2 + 2; a < w / 2 - 1; a += 4) {
                box(x + a, y, z + d / 2 + .06, 2.5, 2, .15, rnd() > .6 ? lit : glass);
                box(x + a, y, z - d / 2 - .06, 2.5, 2, .15, glass);
            }
            for (let a = -d / 2 + 2; a < d / 2 - 1; a += 4) {
                box(x + w / 2 + .06, y, z + a, .15, 2, 2.5, glass);
                box(x - w / 2 - .06, y, z + a, .15, 2, 2.5, glass);
            }
        }
    }
for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
        let x = i * 80 + 8, z = j * 80 + 8;
        box(x, 2.5, z, .18, 5, .18, chrome);
        mesh(new T.TorusGeometry(.7, .08, 6, 20), cyan, x, 5, z);
        box(x, 5, z, 1.5, .12, .12, orange);
        for (let k = 0; k < 4; k++)
            box(x + k * 20, .02, z - 8, 4, .04, .15, cream);
        if ((i + j) % 3 === 0) {
            mesh(new T.SphereGeometry(1, 20, 12), chrome, x + 5, .7, z + 10).scale.set(1.1, .65, 2.5);
            mesh(new T.SphereGeometry(1, 16, 10), glass, x + 5, 1.25, z + 10).scale.set(.8, .5, 1.1);
        }
    }
for (let i = -4; i <= 4; i++)
    mesh(new T.TorusGeometry(10, .35, 8, 48, Math.PI), chrome, i * 80 + 40, .3, 0);
for (const [m, a] of batches) {
    let o = new T.InstancedMesh(cube, m, a.length);
    a.forEach((v, i) => o.setMatrixAt(i, v));
    o.castShadow = m !== glass && m !== lit;
    o.receiveShadow = true;
    scene.add(o);
}
// Frame graph: scene HDR, bloom, ACES output.
const composer = new EffectComposer(r);
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), .35, .4, .9));
composer.addPass(new OutputPass());
const keys = {};
let yaw = 0, pitch = 0;
const active = () => document.pointerLockElement === r.domElement;
$('play').onclick = () => r.domElement.requestPointerLock();
document.addEventListener('pointerlockchange', () => { $('menu').style.display = active() ? 'none' : 'block'; for (const k in keys)
    keys[k] = false; });
document.addEventListener('mousemove', e => { if (active()) {
    yaw -= e.movementX * .002;
    pitch = T.MathUtils.clamp(pitch - e.movementY * .002, -1.5, 1.5);
} });
window.onkeydown = e => { keys[e.key.toLowerCase()] = true; if (e.key === 'p' && active()) {
    composer.render();
    let a = document.createElement('a');
    a.download = 'atom-city.png';
    a.href = r.domElement.toDataURL();
    a.click();
} };
window.onkeyup = e => keys[e.key.toLowerCase()] = false;
$('regen').onclick = () => location.search = '?seed=' + encodeURIComponent($('seed').value);
let q = 1;
function resize() { r.setPixelRatio(q); r.setSize(innerWidth, innerHeight); composer.setPixelRatio(q); composer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
window.onresize = resize;
$('quality').onclick = () => { q = q === 1 ? .6 : 1; resize(); };
function blocked(x, z) { return Math.abs(x) > 675 || Math.abs(z) > 675 || blocks.some(b => x > b[0] && x < b[1] && z > b[2] && z < b[3]); }
let prev = performance.now(), walk = 0;
function frame(now) { requestAnimationFrame(frame); let dt = Math.min(.05, (now - prev) / 1000); prev = now; let f = +!!keys.w - +!!keys.s, s = +!!keys.d - +!!keys.a; if (active() && (f || s)) {
    let v = (keys.shift ? 9 : 4) * dt / Math.hypot(f, s), dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v, dz = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v;
    if (!blocked(cam.position.x + dx, cam.position.z))
        cam.position.x += dx;
    if (!blocked(cam.position.x, cam.position.z + dz))
        cam.position.z += dz;
    walk += dt * 9;
} cam.position.y = 1.7 + (active() && (f || s) ? Math.sin(walk) * .025 : 0); cam.rotation.set(pitch, yaw, 0); let h = +$('hour').value; sky.position.copy(cam.position); sky.material.uniforms.h.value = h; scene.fog.color.setRGB(.8 - h * .5, .6 - h * .25, .45 + h * .15); sun.position.set(cam.position.x - 55, 60 - h * 40, cam.position.z - 35); sun.target.position.set(cam.position.x, 0, cam.position.z); sun.intensity = 3 - h * 2.5; r.toneMappingExposure = +$('exposure').value; cam.fov = +$('fov').value; cam.updateProjectionMatrix(); composer.render(); }
requestAnimationFrame(frame);