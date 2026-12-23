// Standalone cover layouts. Use existing extracted art and the embedded PNGs
// from the original nutrition proposal. Requires pypdf only when regenerating.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.join(__dirname, '../public/assets');
const dest = path.join(root, 'brand-covers');
const art = new Map();

async function sources() {
  for (const key of ['sanfu-fufu','sanfu-poster-travel','sanfu-poster-forest',
    'yunnan-character-blue','yunnan-character-pink','yunnan-character-green']) {
    const file = path.join(root, 'selected-visuals', key+'.webp');
    art.set(key, (await sharp(file).resize({height:1000,withoutEnlargement:true}).png().toBuffer()).toString('base64'));
  }
  const pdf = path.join(root, 'documents/nutrition-brand-plan.pdf');
  const embedded = execFileSync(process.env.PORTFOLIO_PYTHON || 'python', ['-c', `
import sys,base64,json
from pypdf import PdfReader
pdf=PdfReader(sys.argv[1])
assert len(pdf.pages)==29
print(json.dumps({name:base64.b64encode(pdf.pages[page-1].images[idx].data).decode()
 for name,page,idx in [('quick',12,7),('shanghai',24,4),('changsha',24,13)]}))
`,pdf],{maxBuffer:16*1024*1024});
  for(const [key,data] of Object.entries(JSON.parse(embedded))) art.set(key,data);
}

function place(key,x,y,w,h,angle=0,frame=false) {
  const border=frame?`<rect x="${-w/2-8}" y="${-h/2-8}" width="${w+16}" height="${h+16}" fill="#fffbee"/>`:'';
  return `<g transform="translate(${x} ${y}) rotate(${angle})" filter="url(#shadow)">${border}
    <image x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" xlink:href="data:image/png;base64,${art.get(key)}"/></g>`;
}

async function layout(id,wide,colors,scene) {
  const width=wide?1440:id==='nutrition'?990:960;
  const height=wide?756:id==='nutrition'?700:720;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}">
    <defs>
      <linearGradient id="sky" x2=".35" y2="1">
        <stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/>
      </linearGradient>
      <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="13"/><feOffset dx="4" dy="17"/>
        <feColorMatrix values="0 0 0 0 .07 0 0 0 0 .19 0 0 0 0 .24 0 0 0 .26 0"/>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="url(#sky)"/>
    <g transform="translate(${wide?595:width/2} ${height/2}) scale(${wide?1:.87})">
      <circle cy="-30" r="303" fill="${colors[2]}"/>
      ${scene}
    </g></svg>`;
  await sharp(Buffer.from(svg)).resize({width:wide?1440:720}).webp({quality:89})
    .toFile(path.join(dest,id+(wide?'-wide':'-card')+'.webp'));
}

(async()=>{
  fs.mkdirSync(dest,{recursive:true});
  await sources();
  for(const wide of [false,true]) {
    const gap=wide?346:296;
    await layout('sanfu',wide,['#a0deeb','#e8f9d6','#fff6bc'],
      place('sanfu-poster-travel',-gap,-18,310,438,-12,true)+
      place('sanfu-poster-forest',gap,-18,310,438,12,true)+
      place('sanfu-fufu',0,14,620,595));
    await layout('yunnan',wide,['#a0cdfa','#beefe5','#f7f6ed'],
      place('yunnan-character-blue',-gap+25,0,315,492,-9)+
      place('yunnan-character-green',gap-25,0,315,492,9)+
      place('yunnan-character-pink',0,-12,380,582));
    await layout('nutrition',wide,['#ffcd66','#ff8949','#ffedb6'],
      place('shanghai',-gap,-15,326,435,-11,true)+
      place('changsha',gap,-15,326,435,11,true)+
      place('quick',-48,0,564,654));
  }
})();
