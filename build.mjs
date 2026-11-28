import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import sharp from 'sharp';
await mkdir('dist/assets',{recursive:true});
for(const name of ['style.css','app.js','robots.txt','sitemap.xml'])await copyFile(name,join('dist',name));
for(const name of ['logo.svg','mark.svg'])await copyFile(join('assets',name),join('dist/assets',name));
await copyFile('node_modules/lenis/dist/lenis.min.js','dist/assets/lenis.min.js');
await copyFile('node_modules/lenis/dist/lenis.css','dist/assets/lenis.css');
const photos=[
  [
    "academy",
    "ANWiy9S-BJH0W9LuWYH8mbi7_aPPDsWm3YQ9VFaJXGTuLC2uc8I8BPWOsiG3bnTFAvXoKXPPp0ZnPTkHr-vhJKdNs7I8BBLeQrJng9BH10tyK0_0jup_1AQb_HkQMOE6dxz4RmeOpZRbzeLspHc"
  ],
  [
    "rooftop",
    "ANWiy9QMEZwZr6pgT4XHrWhRn4uKQKxV5UiL3JK1RJonlvI-HbG7SNT_QCR1A-V_bs2KWCoPUnwQr78ua3lceeW3P8DkXki_Mio3__fy8bpLKFgzyoSWn2X096ajdteec9f4xS3naZq1ree_mJ3n"
  ],
  [
    "flag",
    "ANWiy9TJ1hKNsd0MzSLV9peuQeRfo8LPxtN1sIaAmewUuMuN2PSoSN9ooFyx6VM6SppbQh93Ua_ka1IaC1okHl6QBZo7r-3NiLqOk-cntV3EM8j-i-2LhdlD9unaiFECrXRRHSDD83Qr6toYZe3M"
  ],
  [
    "team",
    "ANWiy9TJffBsnvWHkLNx0H6G3am8bkFSMvkwBFakZJ2yGeAIpaVSoT8mZXx32MT4mru7ul1D7V_7_omCS_yR4VQx8t2YBbWQZ068o1CYhXAWQ0B9bpEvIaYy-35foozC2ScBIU3zI3G1bMSi7F0"
  ],
  [
    "interior",
    "ANWiy9Q8YeuvpVy1JE9ADU4KgRZiBm0CLGcveGyJDvbz1xl8F7eWEnDh9Zpivx5T_sR7b-f7XoCLsvPx9EDjCwkkR6iUOz06McXJB3fEj6p0FgWtaZxa4W5SDFQzEOY1qq1i4ZyQ9emR__X3vsFg"
  ]
];
let html=await readFile('index.html','utf8');
html=html.replaceAll('src="assets/logo.svg"','src="assets/logo.webp" decoding="async"');
html=html.replaceAll('/assets/logo.svg','/assets/social-logo.png');
const logoSvg=await readFile('assets/logo.svg','utf8');
const logoMatch=logoSvg.match(/data:image\/png;base64,([^"]+)/);
if(!logoMatch)throw new Error('Missing logo raster');
const logo=Buffer.from(logoMatch[1],'base64');
await sharp(logo).resize({width:384,withoutEnlargement:true}).webp({quality:86}).toFile('dist/assets/logo.webp');
await sharp(logo).resize(630,630).png({palette:true}).toFile('dist/assets/social-logo.png');
let totalOriginal=logo.length,totalOptimized=(await readFile('dist/assets/logo.webp')).length;
await Promise.all(photos.map(async([name,id])=>{
 const response=await fetch('https://lh3.googleusercontent.com/gps-cs-s/'+id+'=w1600',{signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw new Error('Photo download failed: '+name+' '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length<2000)throw new Error('Invalid photo: '+name);
 const widths=[480,960,1440];
 const outputs=await Promise.all(widths.map(width=>sharp(bytes).rotate().resize({width,withoutEnlargement:true}).webp({quality:78,effort:4}).toBuffer()));
 for(let i=0;i<widths.length;i++)await writeFile('dist/assets/'+name+'-'+widths[i]+'.webp',outputs[i]);
 totalOriginal+=bytes.length;totalOptimized+=outputs[2].length;
 console.log('Optimized academy photo:',name,bytes.length,'->',outputs[2].length);
}));
for(const [name,id] of photos){
 const src='https://lh3.googleusercontent.com/gps-cs-s/'+id+'=w1600';
 const srcset=[480,960,1440].map(w=>'assets/'+name+'-'+w+'.webp '+w+'w').join(', ');
 html=html.replaceAll('src="'+src+'"','src="assets/'+name+'-960.webp" srcset="'+srcset+'" sizes="(max-width: 760px) 100vw, (max-width: 1100px) 55vw, 50vw" decoding="async"');
}
html=html.replace(/(class="hero-photo"[^>]*><img[^>]*sizes=")[^"]+"/,(_match,prefix)=>prefix+'100vw"');
html=html.replace(/(class="statement-bg"[^>]*><img[^>]*sizes=")[^"]+"/,(_match,prefix)=>prefix+'100vw"');
await writeFile('dist/index.html',html);
console.log('Image payload:',totalOriginal,'->',totalOptimized,'bytes at largest sizes');
console.log('Iron Eagle optimized site built successfully.');
