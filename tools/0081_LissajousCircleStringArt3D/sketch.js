import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { getFormattedDateTime } from "../../shared/datetime.js";

// 0080_LissajousCircleStringArt の3D版。
// 円とリサージュ曲線を高さの違う位置に置き、対応する点どうしを糸(直線)で結ぶ。
// 2本の空間曲線を直線で結んだ集まりは線織面(ruled surface)になり、
// Three.js(WebGL)の3D空間でマウスを使って回しながら眺められる。

const CANVAS_SIZE = 600;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

export const defaultParams = {
    Units:        { value: 4,    type: "number", min: 1,    max: 12,   step: 1,    label: "Units/回転の数",            category: "Layout/配置" },
    Strings:      { value: 200,  type: "number", min: 10,   max: 1000, step: 1,    label: "Strings/糸の本数(1ユニット)", category: "Layout/配置" },
    Coverage:     { value: 0.5,  type: "number", min: 0.05, max: 1,    step: 0.05, label: "Coverage/糸を張る範囲",       category: "Layout/配置" },

    CircleRadius: { value: 0.2,  type: "number", min: 0.02, max: 0.5,  step: 0.01, label: "CircleRadius/円の半径",       category: "Circle/円" },
    CircleOffset: { value: 0.24, type: "number", min: 0,    max: 0.5,  step: 0.01, label: "CircleOffset/円の中心距離",   category: "Circle/円" },
    CircleAngle:  { value: 45,   type: "number", min: 0,    max: 360,  step: 5,    label: "CircleAngle/円の配置角度",    category: "Circle/円" },
    CircleStart:  { value: 0,    type: "number", min: 0,    max: 360,  step: 5,    label: "CircleStart/円の開始角度",    category: "Circle/円" },
    CircleTilt:   { value: 0,    type: "number", min: -90,  max: 90,   step: 5,    label: "CircleTilt/円の傾き",         category: "Circle/円" },
    Reverse:      { value: false, type: "boolean", label: "Reverse/円を逆回り",                                          category: "Circle/円" },

    FreqX:        { value: 1,    type: "number", min: 1,    max: 8,    step: 1,    label: "FreqX/リサージュ周波数X",     category: "Lissajous/リサージュ" },
    FreqY:        { value: 2,    type: "number", min: 1,    max: 8,    step: 1,    label: "FreqY/リサージュ周波数Y",     category: "Lissajous/リサージュ" },
    PhaseX:       { value: 90,   type: "number", min: 0,    max: 360,  step: 5,    label: "Phase/位相差",                category: "Lissajous/リサージュ" },
    AmpX:         { value: 0.46, type: "number", min: 0.05, max: 0.5,  step: 0.01, label: "AmpX/振幅X",                  category: "Lissajous/リサージュ" },
    AmpY:         { value: 0.46, type: "number", min: 0.05, max: 0.5,  step: 0.01, label: "AmpY/振幅Y",                  category: "Lissajous/リサージュ" },
    Shift:        { value: 0.25, type: "number", min: 0,    max: 1,    step: 0.01, label: "Shift/対応点のずらし",        category: "Lissajous/リサージュ" },

    Depth:        { value: 0.35, type: "number", min: 0,    max: 1,    step: 0.01, label: "Depth/円と曲線の間隔",        category: "3D/奥行き" },
    FreqZ:        { value: 3,    type: "number", min: 0,    max: 8,    step: 1,    label: "FreqZ/曲線のうねり周波数",    category: "3D/奥行き" },
    AmpZ:         { value: 0.08, type: "number", min: 0,    max: 0.5,  step: 0.01, label: "AmpZ/曲線のうねりの大きさ",   category: "3D/奥行き" },
    PhaseZ:       { value: 0,    type: "number", min: 0,    max: 360,  step: 5,    label: "PhaseZ/うねりの位相",         category: "3D/奥行き" },
    UnitStep:     { value: 0,    type: "number", min: -0.2, max: 0.2,  step: 0.01, label: "UnitStep/ユニットごとの段差", category: "3D/奥行き" },

    AutoRotate:   { value: false, type: "boolean", label: "AutoRotate/自動回転",                                           category: "View/視点" },
    RotateSpeed:  { value: 1,    type: "number", min: -10,  max: 10,   step: 0.5,  label: "RotateSpeed/回転速度",        category: "View/視点" },
    ViewTilt:     { value: 50,   type: "number", min: 0,    max: 180,  step: 5,    label: "ViewTilt/初期視点の傾き",     category: "View/視点" },
    FOV:          { value: 35,   type: "number", min: 5,    max: 90,   step: 1,    label: "FOV/遠近感(画角)",            category: "View/視点" },
    Fog:          { value: 0.4,  type: "number", min: 0,    max: 1,    step: 0.05, label: "Fog/奥のフェード",            category: "View/視点" },

    LineWeight:   { value: 1,    type: "number", min: 0.5,  max: 6,    step: 0.1,  label: "LineWeight/糸の太さ(px)",     category: "Style/スタイル" },
    Opacity:      { value: 0.7,  type: "number", min: 0.05, max: 1,    step: 0.05, label: "Opacity/糸の不透明度",        category: "Style/スタイル" },
    ShowPins:     { value: true, type: "boolean", label: "ShowPins/釘を表示",                                            category: "Style/スタイル" },
    ShowCurves:   { value: false, type: "boolean", label: "ShowCurves/元の曲線を表示",                                   category: "Style/スタイル" },

    LineColor:    { value: "#e6e6ea", type: "color", label: "LineColor/糸の色",       category: "Color/色" },
    AccentColor:  { value: "#e8743b", type: "color", label: "AccentColor/差し色",     category: "Color/色" },
    AccentEvery:  { value: 2,    type: "number", min: 0, max: 12, step: 1, label: "AccentEvery/差し色の間隔(0=なし)", category: "Color/色" },
    PinColor:     { value: "#0a0a0a", type: "color", label: "PinColor/釘の色",        category: "Color/色" },
    Background:   { value: "#2a2a2c", type: "color", label: "Background/背景",        category: "Color/色" },
};

const num = (v, fallback, min, max) => {
    const n = Number(v);
    const x = Number.isFinite(n) ? n : fallback;
    return Math.max(min, Math.min(max, x));
};

const hexOr = (v, fallback) => (typeof v === "string" && /^#?[0-9a-f]{3,8}$/i.test(v) ? (v.startsWith("#") ? v : `#${v}`).slice(0, 7) : fallback);

// パラメーターから糸(線分)・釘・元曲線の座標を計算する。
// 座標系: 2D版の平面(x, y)を世界座標の x / -z に、高さを y にとる(真上から見ると2D版と同じ絵になる)。
const buildModel = (cp) => {
    const units     = Math.round(num(cp.Units, 4, 1, 12));
    const strings   = Math.round(num(cp.Strings, 200, 10, 1000));
    const coverage  = num(cp.Coverage, 0.5, 0.05, 1);
    const cr        = num(cp.CircleRadius, 0.2, 0.02, 0.5);
    const cOff      = num(cp.CircleOffset, 0.24, 0, 0.5);
    const cAngle    = num(cp.CircleAngle, 45, 0, 360) * DEG;
    const cStart    = num(cp.CircleStart, 0, 0, 360) * DEG;
    const cTilt     = num(cp.CircleTilt, 0, -90, 90) * DEG;
    const dir       = cp.Reverse === true ? -1 : 1;
    const fx        = Math.round(num(cp.FreqX, 1, 1, 8));
    const fy        = Math.round(num(cp.FreqY, 2, 1, 8));
    const phase     = num(cp.PhaseX, 90, 0, 360) * DEG;
    const ax        = num(cp.AmpX, 0.46, 0.05, 0.5);
    const ay        = num(cp.AmpY, 0.46, 0.05, 0.5);
    const shift     = num(cp.Shift, 0.25, 0, 1);
    const depth     = num(cp.Depth, 0.35, 0, 1);
    const fz        = Math.round(num(cp.FreqZ, 3, 0, 8));
    const az        = num(cp.AmpZ, 0.08, 0, 0.5);
    const phaseZ    = num(cp.PhaseZ, 0, 0, 360) * DEG;
    const unitStep  = num(cp.UnitStep, 0, -0.2, 0.2);
    const accentEvery = Math.round(num(cp.AccentEvery, 2, 0, 12));

    // ユニットのローカル座標 [x, y, h](h = 高さ)
    const circlePt = (t) => {
        const a = cStart + dir * TAU * t;
        const lx = cr * Math.cos(a), ly = cr * Math.sin(a);
        // 円を「中心から外へ向かう軸」まわりに傾ける
        const ux = Math.cos(cAngle), uy = Math.sin(cAngle);   // 外向き
        const vx = -uy, vy = ux;                               // 接線方向
        const along = lx * ux + ly * uy;
        const across = lx * vx + ly * vy;
        const h = -depth / 2 + across * Math.sin(cTilt);
        const acrossFlat = across * Math.cos(cTilt);
        return [ux * cOff + along * ux + acrossFlat * vx, uy * cOff + along * uy + acrossFlat * vy, h];
    };
    const lissPt = (t) => {
        const u = TAU * (t + shift);
        return [ax * Math.sin(fx * u + phase), ay * Math.sin(fy * u), depth / 2 + az * Math.sin(fz * u + phaseZ)];
    };

    const n = Math.max(2, Math.round(strings * coverage));
    const denom = coverage >= 1 ? n : n - 1; // 一周するときは始点と終点が重ならないように
    const ts = Array.from({ length: n }, (_, i) => (i / denom) * coverage);
    const isAccent = (k) => accentEvery > 0 && (k % accentEvery) === accentEvery - 1;

    const centerH = (unitStep * (units - 1)) / 2;
    const unitsOut = [];
    for (let k = 0; k < units; k++) {
        const rot = (TAU * k) / units;
        const cs = Math.cos(rot), sn = Math.sin(rot);
        const lift = unitStep * k - centerH;
        const W = ([x, y, h]) => [x * cs - y * sn, h + lift, -(x * sn + y * cs)];
        const segments = ts.map((t) => [W(circlePt(t)), W(lissPt(t))]);
        const curves = [circlePt, lissPt].map((fn) => Array.from({ length: 241 }, (_, i) => W(fn(i / 240))));
        unitsOut.push({ accent: isAccent(k), segments, curves });
    }
    return unitsOut;
};

export const setupP5 = (p, params, container) => {
    let renderer, scene, camera, controls, root;
    let lineMaterials = [];
    let needsRender = true;
    let lastFOV = null, lastTilt = null;

    const disposeRoot = () => {
        if (!root) return;
        root.traverse((o) => {
            o.geometry?.dispose?.();
            o.material?.dispose?.();
        });
        scene.remove(root);
        root = null;
        lineMaterials = [];
    };

    const cameraDistance = (fov) => 0.75 / Math.tan((fov * DEG) / 2);

    const placeCamera = (fov, tilt) => {
        const d = cameraDistance(fov);
        const polar = Math.max(0.001, Math.min(Math.PI - 0.001, tilt * DEG));
        camera.position.set(0, d * Math.cos(polar), d * Math.sin(polar));
        camera.lookAt(0, 0, 0);
        controls.target.set(0, 0, 0);
        controls.update();
    };

    const applyView = (cp) => {
        const fov = num(cp.FOV, 35, 5, 90);
        const tilt = num(cp.ViewTilt, 50, 0, 180);
        if (fov !== lastFOV) {
            // 画角を変えても見かけの大きさが変わらないよう、視点からの距離を合わせる
            const dirV = camera.position.clone().sub(controls.target);
            const len = dirV.length() || 1;
            const scale = lastFOV === null ? 1 : len / cameraDistance(lastFOV);
            camera.fov = fov;
            camera.position.copy(controls.target).add(dirV.setLength(cameraDistance(fov) * scale));
            camera.updateProjectionMatrix();
            lastFOV = fov;
        }
        if (tilt !== lastTilt) {
            if (lastTilt !== null) placeCamera(fov, tilt);
            lastTilt = tilt;
        }
        controls.autoRotate = cp.AutoRotate === true;
        controls.autoRotateSpeed = num(cp.RotateSpeed, 1, -10, 10);

        const bg = new THREE.Color(hexOr(cp.Background, "#2a2a2c"));
        scene.background = bg;
        updateFog(cp);
    };

    // 視点からの距離に合わせて霧の範囲を決める(ズームしても見え方が変わらないように)
    const updateFog = (cp) => {
        const fog = num(cp.Fog, 0.4, 0, 1);
        if (fog <= 0) { scene.fog = null; return; }
        const d = camera.position.distanceTo(controls.target);
        const near = d - 0.5;
        const far = near + 1 / fog;
        if (scene.fog) { scene.fog.color.copy(scene.background); scene.fog.near = near; scene.fog.far = far; }
        else scene.fog = new THREE.Fog(scene.background.clone(), near, far);
    };

    const rebuild = (cp) => {
        disposeRoot();
        root = new THREE.Group();
        const model = buildModel(cp);
        const weight = num(cp.LineWeight, 1, 0.5, 6);
        const opacity = num(cp.Opacity, 0.7, 0.05, 1);
        const lineColor = hexOr(cp.LineColor, "#e6e6ea");
        const accentColor = hexOr(cp.AccentColor, "#e8743b");
        const pinColor = hexOr(cp.PinColor, "#0a0a0a");
        const showPins = cp.ShowPins !== false;
        const showCurves = cp.ShowCurves === true;

        const makeLines = (positions, color, width) => {
            const geo = new LineSegmentsGeometry();
            geo.setPositions(positions);
            const mat = new LineMaterial({
                color: new THREE.Color(color),
                linewidth: width,
                transparent: opacity < 1,
                opacity,
                depthWrite: opacity >= 1,
                fog: true,
            });
            mat.resolution.set(CANVAS_SIZE, CANVAS_SIZE);
            lineMaterials.push(mat);
            return new LineSegments2(geo, mat);
        };

        // 同じ色の糸は1つのジオメトリにまとめる(描画呼び出しを2回程度に抑える)
        for (const accent of [false, true]) {
            const us = model.filter((u) => u.accent === accent);
            if (!us.length) continue;
            const pos = [];
            for (const u of us) for (const [a, b] of u.segments) pos.push(...a, ...b);
            root.add(makeLines(pos, accent ? accentColor : lineColor, weight));

            if (showCurves) {
                const cpos = [];
                for (const u of us) for (const c of u.curves) for (let i = 0; i < c.length - 1; i++) cpos.push(...c[i], ...c[i + 1]);
                root.add(makeLines(cpos, accent ? accentColor : lineColor, weight * 1.5));
            }
        }

        if (showPins) {
            const pins = [];
            for (const u of model) for (const [a, b] of u.segments) pins.push(a, b);
            const r = pinRadius(weight);
            const geo = new THREE.SphereGeometry(1, 10, 8);
            const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(pinColor) });
            const mesh = new THREE.InstancedMesh(geo, mat, pins.length);
            const m = new THREE.Matrix4();
            pins.forEach(([x, y, z], i) => {
                m.makeScale(r, r, r).setPosition(x, y, z);
                mesh.setMatrixAt(i, m);
            });
            root.add(mesh);
        }
        scene.add(root);
        needsRender = true;
    };

    const pinRadius = (weight) => Math.max(0.0012, weight * 0.0011);

    const tick = () => {
        requestAnimationFrame(tick);
        const moved = controls.update();
        if (moved || needsRender) {
            if (moved) updateFog(params);
            renderer.render(scene, camera);
            needsRender = false;
        }
    };

    p.setup = function () {
        p.noCanvas();
        renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(CANVAS_SIZE, CANVAS_SIZE, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "auto";
        (container || document.body).appendChild(renderer.domElement);

        const hint = document.createElement("p");
        hint.id = "view-hint";
        hint.textContent = "ドラッグで回転 / ホイール・ピンチで拡大縮小 / 右ドラッグで移動 / ダブルクリックで視点リセット";
        (container || document.body).appendChild(hint);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(num(params.FOV, 35, 5, 90), 1, 0.01, 50);
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.08;
        controls.addEventListener("change", () => { needsRender = true; });

        lastFOV = num(params.FOV, 35, 5, 90);
        lastTilt = num(params.ViewTilt, 50, 0, 180);
        camera.fov = lastFOV;
        camera.updateProjectionMatrix();
        placeCamera(lastFOV, lastTilt);

        renderer.domElement.addEventListener("dblclick", () => {
            placeCamera(num(params.FOV, 35, 5, 90), num(params.ViewTilt, 50, 0, 180));
            needsRender = true;
        });

        applyView(params);
        rebuild(params);
        tick();
    };

    p.updateParams = (newParams) => {
        Object.assign(params, newParams);
        if (!renderer) return;
        applyView(params);
        rebuild(params);
    };

    p.exportPNG = () => {
        // 2倍の解像度で描き直して保存する
        const prev = renderer.getPixelRatio();
        renderer.setPixelRatio(2);
        renderer.setSize(CANVAS_SIZE, CANVAS_SIZE, false);
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL("image/png");
        renderer.setPixelRatio(prev);
        renderer.setSize(CANVAS_SIZE, CANVAS_SIZE, false);
        needsRender = true;
        const a = document.createElement("a");
        a.href = url;
        a.download = `${getFormattedDateTime()}.png`;
        a.click();
    };

    // 今見ている角度で平面に投影したSVGを書き出す(奥の糸から順に描くことで重なりを再現)
    p.exportSVG = () => {
        const cp = params;
        const S = CANVAS_SIZE;
        const model = buildModel(cp);
        const weight = num(cp.LineWeight, 1, 0.5, 6);
        const opacity = num(cp.Opacity, 0.7, 0.05, 1);
        const bgHex = hexOr(cp.Background, "#2a2a2c");
        const colors = { false: hexOr(cp.LineColor, "#e6e6ea"), true: hexOr(cp.AccentColor, "#e8743b") };
        const pinHex = hexOr(cp.PinColor, "#0a0a0a");
        const bg = new THREE.Color(bgHex);
        const fog = scene.fog;

        camera.updateMatrixWorld();
        const view = camera.matrixWorldInverse;
        const proj = camera.projectionMatrix;
        const tanHalf = Math.tan((camera.fov * DEG) / 2);
        const v = new THREE.Vector3();
        const project = ([x, y, z]) => {
            v.set(x, y, z).applyMatrix4(view);
            const depth = -v.z;
            v.applyMatrix4(proj);
            return { x: (v.x + 1) * S / 2, y: (1 - v.y) * S / 2, depth };
        };
        const fogged = (hex, depth) => {
            const c = new THREE.Color(hex);
            if (!fog) return `#${c.getHexString()}`;
            const f = THREE.MathUtils.clamp((depth - fog.near) / (fog.far - fog.near), 0, 1);
            return `#${c.lerp(bg, f).getHexString()}`;
        };
        const f = (n) => n.toFixed(2);

        const items = [];
        for (const u of model) {
            const col = colors[u.accent];
            for (const [a, b] of u.segments) {
                const pa = project(a), pb = project(b);
                if (pa.depth <= 0 || pb.depth <= 0) continue;
                const d = (pa.depth + pb.depth) / 2;
                items.push({ d, svg: `<line x1="${f(pa.x)}" y1="${f(pa.y)}" x2="${f(pb.x)}" y2="${f(pb.y)}" stroke="${fogged(col, d)}"/>` });
            }
            if (cp.ShowCurves === true) {
                for (const c of u.curves) {
                    const pts = c.map(project);
                    const d = pts.reduce((s, q) => s + q.depth, 0) / pts.length;
                    items.push({ d, svg: `<polyline points="${pts.map((q) => `${f(q.x)},${f(q.y)}`).join(" ")}" stroke="${fogged(col, d)}" stroke-width="${f(weight * 1.5)}"/>` });
                }
            }
        }
        if (cp.ShowPins !== false) {
            const r = pinRadius(weight);
            for (const u of model) for (const seg of u.segments) for (const pt of seg) {
                const q = project(pt);
                if (q.depth <= 0) continue;
                const rp = (r * S) / (2 * tanHalf * q.depth);
                items.push({ d: q.depth - 1e-4, svg: `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${f(rp)}" fill="${fogged(pinHex, q.depth)}" stroke="none" fill-opacity="1"/>` });
            }
        }
        items.sort((a, b) => b.d - a.d);

        const svg = [
            `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">`,
            `<rect width="${S}" height="${S}" fill="${bgHex}"/>`,
            `<g fill="none" stroke-width="${weight}" stroke-opacity="${opacity}" stroke-linecap="round">`,
            ...items.map((it) => it.svg),
            `</g>`,
            `</svg>`,
        ].join("\n");
        const blob = new Blob([svg], { type: "image/svg+xml" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${getFormattedDateTime()}.svg`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
};
