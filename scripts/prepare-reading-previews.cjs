const fs = require('node:fs');
const sharp = require('sharp');
const { createHash } = require('node:crypto');

async function generate() {
  const source = fs.readFileSync('src/archiveContent.js','utf8');
  const projects = JSON.parse(source.slice(source.indexOf('['),source.lastIndexOf('];')+1));
  const project = id => projects.find(p => p.id === 'archive-'+id);
  const vcg = project('vcg');
  const output = 'assets/reading-previews';
  fs.mkdirSync('public/'+output,{recursive:true});
  const files = {};
  async function preview(src,width,quality) {
    const data = await sharp('public/'+src).resize({ width, withoutEnlargement:true }).webp({ quality }).toBuffer();
    const hash = createHash('sha256').update(data).digest('hex').slice(0,16);
    files[src] = output+'/'+hash+'.webp';
    fs.writeFileSync('public/'+files[src],data);
  }
  for (const src of [project('shengsi').preview,project('nutrition').preview,'assets/posters/watchfaces/collection-featured-thumb.webp']) await preview(src,360,84);
  for (const label of ['圆窗茶影','雪山云光','鲸跃云海']) await preview(vcg.items.find(item=>item.label===label).thumb,128,82);
  for (const pair of vcg.brief.comparisons) {
    await preview(pair.before,640,88);
    await preview(pair.after,640,88);
  }
  fs.writeFileSync('src/readingPreviews.json', JSON.stringify(files,null,2)+'\n');
}
generate().catch(error=>{console.error(error);process.exitCode=1});
