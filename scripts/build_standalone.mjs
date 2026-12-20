import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'standalone');
const outFile = path.join(outDir, 'index.html');

const indexHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexHtmlPath)) {
  console.error('❌ dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

let html = fs.readFileSync(indexHtmlPath, 'utf8');

// Remove external manifest/icon references that cannot resolve inside Streamlit srcdoc iframe
html = html.replace(/<link[^>]*rel=["']manifest["'][^>]*>\s*/gi, '');
html = html.replace(/<link[^>]*rel=["']apple-touch-icon["'][^>]*>\s*/gi, '');
html = html.replace(
  /<link[^>]*rel=["']icon["'][^>]*href=["']\.\/icon\.svg["'][^>]*>\s*/gi,
  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23102a43'/%3E%3Ctext x='32' y='43' font-size='32' text-anchor='middle' fill='%23fbbf24' font-family='sans-serif' font-weight='bold'%3E%C2%A5%3C/text%3E%3C/svg%3E" />\n    `
);

// Inline stylesheet(s) referenced in dist/index.html
html = html.replace(
  /<link[^>]*rel=["']stylesheet["'][^>]*href=["'](\.\/assets\/[^"']+\.css)["'][^>]*>/gi,
  (_match, relHref) => {
    const cssPath = path.join(distDir, relHref.replace(/^\.\//, ''));
    const css = fs.readFileSync(cssPath, 'utf8');
    return `<style>\n${css}\n</style>`;
  }
);

// Extract & inline module script(s) right before </body> so #root exists first
const inlinedScripts = [];
html = html.replace(
  /<script[^>]*src=["'](\.\/assets\/[^"']+\.js)["'][^>]*><\/script>\s*/gi,
  (_match, relSrc) => {
    const jsPath = path.join(distDir, relSrc.replace(/^\.\//, ''));
    const js = fs.readFileSync(jsPath, 'utf8').replace(/<\/script>/gi, '<\\/script>');
    inlinedScripts.push(`<script type="module">\n${js}\n</script>`);
    return '';
  }
);

if (inlinedScripts.length === 0) {
  console.error('❌ No JS bundle script tags found in dist/index.html');
  process.exit(1);
}

html = html.replace('</body>', `${inlinedScripts.join('\n')}\n  </body>`);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, html, 'utf8');

const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`✅ Standalone bundle generated: standalone/index.html (${sizeKb} KB)`);
