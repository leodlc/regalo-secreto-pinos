// Vuelve a crear el diploma en PDF con los textos actuales: npm run pdf
import {createServer} from 'vite';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {existsSync, mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
if (!chrome) throw new Error('Se necesita Chrome o Edge');
const s = await createServer({server: {port: 5199}, logLevel: 'error'});
await s.listen();
await promisify(execFile)(chrome, ['--headless=new', '--user-data-dir=' + mkdtempSync(join(tmpdir(), 'pdf-')), '--no-pdf-header-footer', '--virtual-time-budget=8000',
  '--print-to-pdf=' + resolve('public/diploma-pinos-souls.pdf'), s.resolvedUrls.local[0] + '?pdf']);
await s.close();
console.log('Listo: public/diploma-pinos-souls.pdf');
process.exit();
