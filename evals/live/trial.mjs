// Serve one fresh, editable page. The chat and Live routes use the same launcher.
import fs from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { checkout, pages, fixture } from './trial-pages.mjs';

const [kind, variant = 'A', ...extra] = process.argv.slice(2);
const scene = ['pricing','plans','order'].indexOf(kind);
if ((scene < 0 && kind !== 'checkout') || !['A','B'].includes(variant) || extra.length)
  throw Error('Use node evals/live/trial.mjs checkout|pricing|plans|order [A|B]');

const source = scene < 0 ? checkout : fixture(pages[scene]);
const html = variant === 'A' ? source : source.replace('Checkuot','Chekcout')
  .replace('Package A','Parcel C').replace('Package B','Parcel D')
  .replace('Team membership','Group membership').replace('Compare plans','Choose a plan')
  .replace('Review order','Review purchase').replaceAll('Team ·','Group ·');
const dir = fs.mkdtempSync(path.join(os.tmpdir(),'pu-trial-'));
const file = path.join(dir,'index.html');
fs.writeFileSync(file,html,{flag:'wx',mode:0o600});
const server = createServer((req,res)=>{
  if (req.method !== 'GET' || req.url !== '/') return res.writeHead(404).end();
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > 65536) return res.writeHead(409).end();
    const body = fs.readFileSync(file);
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(body);
  } catch {
    res.writeHead(503).end();
  }
});
server.listen(0,'127.0.0.1',()=>{
  console.log('http://127.0.0.1:'+server.address().port+'/');
  console.log('Trial file',file);
  console.log('Reload after editing. Ctrl+C stops the server and keeps the file for review.');
});
