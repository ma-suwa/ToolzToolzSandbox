// 各ツールを既定パラメーターで開き、キャンバスを縮小して tools/<id>/thumb.jpg に保存する。
// 使い方: python3 -m http.server 8000 を起動した状態で
//   node scripts/make-thumbnails.mjs            # thumb.jpg が無いツールだけ
//   node scripts/make-thumbnails.mjs --all      # 全ツールを作り直す
//   node scripts/make-thumbnails.mjs 0051_RuledSurface  # 指定したツールだけ
// 要 playwright (npm i -D playwright 等)。BASE_URL で接続先を変更可。
import { chromium } from 'playwright';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.env.BASE_URL ?? 'http://localhost:8000';
const SIZE = 360;

const args = process.argv.slice(2);
const all = args.includes('--all');
const named = args.filter((a) => !a.startsWith('--'));
const ids = readdirSync(join(root, 'tools'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, 'tools', d.name, 'sketch.js')))
    .map((d) => d.name)
    .filter((id) => (named.length ? named.includes(id) : all || !existsSync(join(root, 'tools', id, 'thumb.jpg'))));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
for (const id of ids) {
    await page.goto(`${baseUrl}/tools/${id}/index.html`);
    await page.waitForSelector('#canvas-container canvas');
    await page.waitForTimeout(1500);
    const dataUrl = await page.evaluate((size) => {
        const src = document.querySelector('#canvas-container canvas');
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        const s = Math.min(src.width, src.height);
        ctx.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, 0, 0, size, size);
        return c.toDataURL('image/jpeg', 0.85);
    }, SIZE);
    writeFileSync(join(root, 'tools', id, 'thumb.jpg'), Buffer.from(dataUrl.split(',')[1], 'base64'));
    console.log('saved', id);
}
await browser.close();
