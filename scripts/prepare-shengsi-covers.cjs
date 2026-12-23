const path=require('node:path'),sharp=require('sharp')
const root=path.join(__dirname,'../public/assets/shengsi')
const assets=new Map()
async function render(w,h,name){
 const k=w/h,portrait=k<1,card=k<1.6
 const scale=portrait?1:card?1.02:1
 const pic=(file,x,y,width,height,fit='slice')=>`<image x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid ${fit}" xlink:href="${assets.get(file)}"/>`
 const print=(file,x,y,width,height,angle,frame=13)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
 <rect x="${-width/2-14}" y="${-height/2+18}" width="${width}" height="${height}" fill="#182a37" opacity=".42" filter="url(#blur)"/>
 <rect x="${-width/2-3}" y="${-height/2+6}" width="${width}" height="${height}" fill="#19212a" opacity=".4" filter="url(#edge)"/>
 ${frame?`<rect x="${-width/2}" y="${-height/2}" width="${width}" height="${height}" fill="#fffcf1"/>`:''}
 ${pic(file,-width/2+frame,-height/2+frame,width-2*frame,height-2*frame,frame?'slice':'meet')}</g>`
 const layout=portrait?
   print('postcards',-220,-440,700,690,-12)+
   print('fish',200,466,760,680,12)+
   print('box',0,-16,1090,910,-4,24):
   print('postcards',card?-423:-460,6,370,478,-13)+
   print('fish',card?423:218,6,440,478,12)+
   print('box',card?0:-189,-12,552,484,-4)
 const svg=`<svg width="1440" height="${1440/k}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs>
 <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
 <filter id="edge"><feGaussianBlur stdDeviation="4"/></filter></defs>
 ${pic('sea',0,0,1440,1440/k)}
 <g transform="translate(720 ${720/k}) scale(${scale})">${layout}</g></svg>`
 return sharp(Buffer.from(svg)).resize(w,h).webp({quality:88}).toFile(path.join(root,'cards',name+'.webp'))
}
async function run(){
  const sources = {
    sea:'media/6d6aa2639a69694bfb71', box:'media/872a11c9e0b027d9ebbd-hq',
    postcards:'cards/postcards', fish:'cards/quick/moyu-sun'
  }
  for(const [id,file] of Object.entries(sources)){
    const data=await sharp(path.join(root,file+'.webp')).png().toBuffer()
    assets.set(id,'data:image/png;base64,'+data.toString('base64'))
  }
  await render(1440,756,'collection-wide')
  await render(850,600,'collection-card')
  await render(800,1500,'collection-portrait')
}
run()
