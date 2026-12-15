import './preparer-medias.mjs';
import { readdir, readFile, writeFile, cp, mkdir, mkdtemp, rm, rename } from 'node:fs/promises';
import { dirname, relative, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const output = join(root, 'dist');
const temp = await mkdtemp(join(root, '.grenier-build-'));
const production = process.env.VERCEL_ENV === 'production';
const origin = 'https://www.legrenierdelwood.com';
const urls = [];
const publicFolders = new Set(['audio', 'images', 'concerts', 'blog', 'albums']);
async function copyPages(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const source = join(dir, entry.name);
    const path = relative(root, source).split(sep).join('/');
    const dest = join(temp, path);
    if (entry.isDirectory()) {
      if (dir === root && !publicFolders.has(entry.name)) continue;
      await mkdir(dest, { recursive: true });
      await copyPages(source);
      continue;
    }
    if (!entry.isFile()) continue;
    if (!entry.name.endsWith('.html')) {
      if (dir !== root || ['style.css','medias.js','lecteurs.js','favicon.ico'].includes(entry.name)) await cp(source, dest);
      continue;
    }
    const url = origin + '/' + (path === 'index.html' ? '' : path.slice(0,-5));
    const legal = '../'.repeat(path.split('/').length - 1) + 'mentions-legales.html';
    const original = await readFile(source,'utf8');
    let html = original.replace(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/gi,'')
      .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi,'');
    const seo = production ? '<link rel="canonical" href="' + url + '">' : '<meta name="robots" content="noindex,follow">';
    html = html.replace(/<\/head>/i, seo + '</head>');
    if (path !== 'mentions-legales.html' && !/href=["'][^"']*mentions-legales(?:\.html)?["']/i.test(html)) {
      html = html.replace(/<\/footer>/i, '<a href="' + legal + '">Mentions légales</a></footer>');
    }
    if (production) html = html.replace(/href="((?:\.\.\/)?[a-z0-9\/-]+)\.html(#[^"]*)?"/g, (_,path,hash='')=>'href="'+new URL(path.replace(/(?:^|\/)index$/, '/'),url).pathname+hash+'"');
    await writeFile(dest,html);
    urls.push({url,images:[...new Set(Array.from(html.matchAll(/<img[^>]+src="(?:\.\.\/)?(images\/[^"]+)"/g), m=>m[1]))]});
  }
}
try {
  await copyPages(root);
  if (production) {
    const entries = urls.sort((a,b)=>a.url.localeCompare(b.url)).map(({url,images}) => '<url><loc>'+url+'</loc>'+images.map(img=>'<image:image><image:loc>'+origin+'/'+img+'</image:loc></image:image>').join('')+'</url>');
    await writeFile(join(temp,'sitemap.xml'), ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...entries,'</urlset>'].join('\n'));
  }
  await writeFile(join(temp,'robots.txt'), 'User-agent: *\nAllow: /\n' + (production ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
  await rm(output,{recursive:true,force:true});
  await rename(temp,output);
} finally {
  await rm(temp,{recursive:true,force:true});
}
