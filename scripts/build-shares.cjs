const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const shares = require('../src/projectShares.json');
const canonical = fs.readFileSync('dist/index.html','utf8').match(/rel="canonical" href="([^"]+)"/)[1];
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
async function writeShare([id,{slug,title,description,images}]) {
  const dir = path.join('dist','work',slug);
  fs.mkdirSync(dir,{recursive:true});
  const url = new URL('/work/'+slug+'/',canonical);
  const target = '/#top?work='+encodeURIComponent(id);
  const width=1200,height=630;
  const layers = await Promise.all(images.map(async (file,i)=>{
    const cell=width/images.length;
    const input=await sharp(path.join('dist','assets',file)).resize(cell,height,{fit:'contain',background:'#10201e'}).png().toBuffer();
    return {input,left:i*cell,top:0};
  }));
  await sharp({create:{width,height,channels:3,background:'#10201e'}}).composite(layers).jpeg({quality:91}).toFile(path.join(dir,'cover.jpg'));
  const heading=escape('石宜｜'+title), summary=escape(description);
  const page=`<!doctype html><html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${heading}</title><meta name="description" content="${summary}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:title" content="${heading}"><meta property="og:description" content="${summary}">
<meta property="og:image" content="${url}cover.jpg"><meta property="og:image:alt" content="${heading}">
<meta property="og:image:width" content="${width}"><meta property="og:image:height" content="${height}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${heading}">
<meta name="twitter:description" content="${summary}"><meta name="twitter:image" content="${url}cover.jpg">
<style>body{background:#0d1412;color:#e5e9df;font:16px/1.7 sans-serif;padding:8vw}a{color:inherit}</style>
<script>
const island=new URLSearchParams(location.search).get('island');
location.replace('${target}'+(island && '${slug}'==='shengsi'?'&island='+encodeURIComponent(island):''));
</script></head><body><a href="${target}">${heading}</a><p>${summary}</p></body></html>`;
  fs.writeFileSync(path.join(dir,'index.html'),page);
}
Promise.all(Object.entries(shares).map(writeShare)).catch(error=>{console.error(error);process.exitCode=1;});
