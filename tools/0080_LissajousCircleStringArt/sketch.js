import { getFormattedDateTime } from "../../shared/datetime.js";

const CANVAS_SIZE = 600;
const TAU = Math.PI * 2;

export const defaultParams = {
    Units:        { value: 4,    type: "number", min: 1,    max: 12,   step: 1,    label: "Units/回転の数",            category: "Layout/配置" },
    Strings:      { value: 200,  type: "number", min: 10,   max: 1000, step: 1,    label: "Strings/糸の本数(1ユニット)", category: "Layout/配置" },
    Coverage:     { value: 0.5,   type: "number", min: 0.05, max: 1,    step: 0.05, label: "Coverage/糸を張る範囲",       category: "Layout/配置" },

    CircleRadius: { value: 0.2,  type: "number", min: 0.02, max: 0.5,  step: 0.01, label: "CircleRadius/円の半径",       category: "Circle/円" },
    CircleOffset: { value: 0.24, type: "number", min: 0,    max: 0.5,  step: 0.01, label: "CircleOffset/円の中心距離",   category: "Circle/円" },
    CircleAngle:  { value: 45,   type: "number", min: 0,    max: 360,  step: 5,    label: "CircleAngle/円の配置角度",    category: "Circle/円" },
    CircleStart:  { value: 0,    type: "number", min: 0,    max: 360,  step: 5,    label: "CircleStart/円の開始角度",    category: "Circle/円" },
    Reverse:      { value: false, type: "boolean", label: "Reverse/円を逆回り",                                          category: "Circle/円" },

    FreqX:        { value: 1,    type: "number", min: 1,    max: 8,    step: 1,    label: "FreqX/リサージュ周波数X",     category: "Lissajous/リサージュ" },
    FreqY:        { value: 2,    type: "number", min: 1,    max: 8,    step: 1,    label: "FreqY/リサージュ周波数Y",     category: "Lissajous/リサージュ" },
    PhaseX:       { value: 90,   type: "number", min: 0,    max: 360,  step: 5,    label: "Phase/位相差",                category: "Lissajous/リサージュ" },
    AmpX:         { value: 0.46, type: "number", min: 0.05, max: 0.5,  step: 0.01, label: "AmpX/振幅X",                  category: "Lissajous/リサージュ" },
    AmpY:         { value: 0.46, type: "number", min: 0.05, max: 0.5,  step: 0.01, label: "AmpY/振幅Y",                  category: "Lissajous/リサージュ" },
    Shift:        { value: 0.25, type: "number", min: 0,    max: 1,    step: 0.01, label: "Shift/対応点のずらし",        category: "Lissajous/リサージュ" },

    LineWeight:   { value: 0.6,  type: "number", min: 0.1,  max: 4,    step: 0.1,  label: "LineWeight/糸の太さ",         category: "Style/スタイル" },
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

// 円とリサージュ曲線の上の点を順番に直線(糸)で結ぶ。
// 2本の曲線を直線で結んだ集まりは線織面(ruled surface)になり、
// 直線の包絡線として柔らかな曲面が浮かび上がる(ストリングアートの原理)。
export const setupP5 = (p, params, container) => {
    p.setup = function () {
        const canvas = p.createCanvas(CANVAS_SIZE, CANVAS_SIZE);
        if (container) canvas.parent(container);
        canvas.elt.style.width = '100%';
        canvas.elt.style.height = 'auto';
        p.noLoop();
        setTimeout(() => p.redraw(), 0);
    };

    const drawArt = (g, cp) => {
        const S = CANVAS_SIZE;
        const units     = Math.round(num(cp.Units, 4, 1, 12));
        const strings   = Math.round(num(cp.Strings, 200, 10, 1000));
        const coverage  = num(cp.Coverage, 0.5, 0.05, 1);
        const cr        = num(cp.CircleRadius, 0.2, 0.02, 0.5) * S;
        const cOff      = num(cp.CircleOffset, 0.24, 0, 0.5) * S;
        const cAngle    = num(cp.CircleAngle, 45, 0, 360) * Math.PI / 180;
        const cStart    = num(cp.CircleStart, 0, 0, 360) * Math.PI / 180;
        const dir       = cp.Reverse === true ? -1 : 1;
        const fx        = Math.round(num(cp.FreqX, 1, 1, 8));
        const fy        = Math.round(num(cp.FreqY, 2, 1, 8));
        const phase     = num(cp.PhaseX, 90, 0, 360) * Math.PI / 180;
        const ax        = num(cp.AmpX, 0.46, 0.05, 0.5) * S;
        const ay        = num(cp.AmpY, 0.46, 0.05, 0.5) * S;
        const shift     = num(cp.Shift, 0.25, 0, 1);
        const weight    = num(cp.LineWeight, 0.6, 0.1, 4);
        const opacity   = num(cp.Opacity, 0.7, 0.05, 1);
        const accentEvery = Math.round(num(cp.AccentEvery, 2, 0, 12));
        const showPins  = cp.ShowPins !== false;
        const showCurves = cp.ShowCurves === true;

        const lineColor   = cp.LineColor || '#e6e6ea';
        const accentColor = cp.AccentColor || '#e8743b';
        const pinColor    = cp.PinColor || '#0a0a0a';

        g.background(cp.Background || '#2a2a2c');

        // ユニットのローカル座標(キャンバス中心が原点)での2曲線
        const circlePt = (t) => {
            const a = cStart + dir * TAU * t;
            return [Math.cos(cAngle) * cOff + cr * Math.cos(a), Math.sin(cAngle) * cOff + cr * Math.sin(a)];
        };
        const lissPt = (t) => {
            const u = TAU * (t + shift);
            return [ax * Math.sin(fx * u + phase), ay * Math.sin(fy * u)];
        };

        const n = Math.max(2, Math.round(strings * coverage));
        const denom = coverage >= 1 ? n : n - 1; // 一周するときは始点と終点が重ならないように
        const ts = Array.from({ length: n }, (_, i) => (i / denom) * coverage);

        const withAlpha = (hex) => {
            const c = g.color(hex);
            c.setAlpha(255 * opacity);
            return c;
        };

        g.push();
        g.translate(S / 2, S / 2);
        g.noFill();
        g.strokeWeight(weight);

        const isAccent = (k) => accentEvery > 0 && (k % accentEvery) === accentEvery - 1;

        // 差し色のユニットを最後に描いて手前に見せる
        const order = [...Array(units).keys()].sort((a, b) => Number(isAccent(a)) - Number(isAccent(b)));

        for (const k of order) {
            const rot = (TAU * k) / units;
            const cs = Math.cos(rot), sn = Math.sin(rot);
            const R = ([x, y]) => [x * cs - y * sn, x * sn + y * cs];

            g.stroke(withAlpha(isAccent(k) ? accentColor : lineColor));
            for (const t of ts) {
                const [x1, y1] = R(circlePt(t));
                const [x2, y2] = R(lissPt(t));
                g.line(x1, y1, x2, y2);
            }

            if (showCurves) {
                g.stroke(withAlpha(isAccent(k) ? accentColor : lineColor));
                g.strokeWeight(weight * 1.5);
                for (const fn of [circlePt, lissPt]) {
                    g.beginShape();
                    for (let i = 0; i <= 240; i++) {
                        const [x, y] = R(fn(i / 240));
                        g.vertex(x, y);
                    }
                    g.endShape();
                }
                g.strokeWeight(weight);
            }
        }

        if (showPins) {
            g.noStroke();
            g.fill(pinColor);
            const pr = Math.max(1.2, weight * 1.6);
            for (let k = 0; k < units; k++) {
                const rot = (TAU * k) / units;
                const cs = Math.cos(rot), sn = Math.sin(rot);
                for (const t of ts) {
                    for (const [x, y] of [circlePt(t), lissPt(t)]) {
                        g.circle(x * cs - y * sn, x * sn + y * cs, pr);
                    }
                }
            }
        }
        g.pop();
    };

    p.draw = function () {
        drawArt(p, params);
    };

    p.updateParams = (newParams) => {
        Object.assign(params, newParams);
        p.redraw();
    };

    p.exportSVG = () => {
        const svgGraphics = p.createGraphics(CANVAS_SIZE, CANVAS_SIZE, p.SVG);
        drawArt(svgGraphics, params);
        svgGraphics.save(`${getFormattedDateTime()}.svg`);
        try { svgGraphics.remove(); } catch (e) { /* p5-svgの既知の後始末例外を無視 */ }
    };

    p.exportPNG = () => {
        const image = p.get();
        image.save(getFormattedDateTime(), 'png');
    };

    p.windowResized = () => {
        if (p.canvas?.elt?.style) {
            p.canvas.elt.style.width = '100%';
            p.canvas.elt.style.height = 'auto';
        }
    };
};
