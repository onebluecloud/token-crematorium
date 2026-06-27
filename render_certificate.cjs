#!/usr/bin/env node
/**
 * Token 焚化炉 · 火化证明渲染器
 * 零依赖：读 cert.json → 注入 certificate.html → 系统 Chrome/Edge 无头截图 → PNG
 *
 * 用法:
 *   node render_certificate.cjs --data outputs/<run>/cert.json --out outputs/<run>/火化证明.png
 *   [--template templates/certificate.html] [--width 1080] [--height 1440] [--scale 2]
 *
 * cert.json 里的字段对应 certificate.html 中的 {{占位符}}；数组字段（如 ashes）渲染成 <li>。
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function parseArgs(argv) {
  const a = {
    template: path.join(__dirname, 'templates', 'certificate.html'),
    width: 1080,
    height: 1440,
    scale: 2,
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i], v = argv[i + 1];
    if (k === '--data') { a.data = v; i++; }
    else if (k === '--out') { a.out = v; i++; }
    else if (k === '--template') { a.template = v; i++; }
    else if (k === '--width') { a.width = parseInt(v, 10); i++; }
    else if (k === '--height') { a.height = parseInt(v, 10); i++; }
    else if (k === '--scale') { a.scale = parseFloat(v); i++; }
  }
  return a;
}

// 转义文本，含引号（属性位也安全，防注入 / 破版）
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// {{key}} -> data[key]；数组 -> <li> 列表；缺失 -> 空串
function fillTemplate(tpl, data) {
  return tpl.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (m, key) => {
    const v = data[key];
    if (v === undefined || v === null) return '';
    if (Array.isArray(v)) return v.map(it => `<li>${escapeHtml(it)}</li>`).join('\n');
    return escapeHtml(v);
  });
}

function findChrome() {
  const env = [process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH].filter(Boolean);
  const local = process.env.LOCALAPPDATA;
  const guesses = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    // Edge 也是 Chromium，作兜底
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].filter(Boolean);
  for (const c of [...env, ...guesses]) {
    try { if (fs.existsSync(c)) return c; } catch (e) { /* ignore */ }
  }
  return null;
}

function main() {
  const a = parseArgs(process.argv);
  if (!a.out) {
    console.error('用法: node render_certificate.cjs --data <cert.json> --out <png> [--template <html>] [--width 1080] [--height 1440] [--scale 2]');
    process.exit(2);
  }
  const data = a.data ? JSON.parse(fs.readFileSync(a.data, 'utf8')) : {};
  const tpl = fs.readFileSync(a.template, 'utf8');
  const html = fillTemplate(tpl, data);

  const outAbs = path.resolve(a.out);
  const outDir = path.dirname(outAbs);
  fs.mkdirSync(outDir, { recursive: true });

  // 临时文件名带 pid，避免并发渲染互相覆盖
  const filled = path.join(outDir, `_filled-${process.pid}.html`);
  fs.writeFileSync(filled, html, 'utf8');

  const chrome = findChrome();
  if (!chrome) {
    try { fs.unlinkSync(filled); } catch (e) { /* ignore */ }
    console.error('✗ 找不到 Chrome / Edge。设环境变量 CHROME_PATH 指向 chrome 可执行文件后重试。未生成 PNG。');
    process.exit(3);
  }

  // 先删旧输出：Chrome 失败时不会把上次的旧图误判成成功
  try { fs.rmSync(outAbs, { force: true }); } catch (e) { /* ignore */ }

  const url = 'file:///' + filled.replace(/\\/g, '/');
  const args = [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox',
    `--force-device-scale-factor=${a.scale}`,
    `--screenshot=${outAbs}`,
    `--window-size=${a.width},${a.height}`,
    url,
  ];
  try {
    // 加超时：Chrome 卡死不再永久阻塞
    execFileSync(chrome, args, { stdio: 'ignore', timeout: 120000 });
  } catch (e) {
    // 某些 Chrome 版本 --screenshot 成功也返回非 0 / 超时，下面以文件是否存在为准
  }

  try { fs.unlinkSync(filled); } catch (e) { /* ignore */ }

  if (fs.existsSync(outAbs)) {
    console.log('✓ 火化证明已出:', outAbs);
  } else {
    console.error('✗ 渲染失败，未生成 PNG。');
    process.exit(4);
  }
}

main();
