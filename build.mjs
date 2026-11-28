import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
await mkdir('dist/assets',{recursive:true});
for (const name of ['index.html','style.css','app.js','robots.txt','sitemap.xml']) await copyFile(name,join('dist',name));
for (const name of ['logo.svg','mark.svg']) await copyFile(join('assets',name),join('dist/assets',name));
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
    "ANWiy9Q8YeuvpVy1JE9ADU4KgRZiBm0CLGcveGyJDvbz1xl8F7eWEnDh9Zpivx5T_sR7b-f7XoCLsvPx9EDjCwkkR6iUOz06McXJB3fEj6p0FgWtaZxa4W5SDFQzEOY1qq1i4ZyQ9emR__X3vsFg"
  ],
  [
    "team",
    "ANWiy9TJ1hKNsd0MzSLV9peuQeRfo8LPxtN1sIaAmewUuMuN2PSoSN9ooFyx6VM6SppbQh93Ua_ka1IaC1okHl6QBZo7r-3NiLqOk-cntV3EM8j-i-2LhdlD9unaiFECrXRRHSDD83Qr6toYZe3M"
  ],
  [
    "interior",
    "ANWiy9TJffBsnvWHkLNx0H6G3am8bkFSMvkwBFakZJ2yGeAIpaVSoT8mZXx32MT4mru7ul1D7V_7_omCS_yR4VQx8t2YBbWQZ068o1CYhXAWQ0B9bpEvIaYy-35foozC2ScBIU3zI3G1bMSi7F0"
  ]
];
let html=await readFile('dist/index.html','utf8');
for(const [name,id] of photos)html=html.replaceAll('https://lh3.googleusercontent.com/gps-cs-s/'+id+'=w1600','assets/'+name+'.jpg');
await writeFile('dist/index.html',html);
await Promise.all(photos.map(async([name,id])=>{
 const response=await fetch('https://lh3.googleusercontent.com/gps-cs-s/'+id+'=w1600',{signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw new Error('Photo download failed: '+name+' '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length<2000)throw new Error('Invalid photo: '+name);
 await writeFile('dist/assets/'+name+'.jpg',bytes);
 console.log('Bundled academy photo:',name,bytes.length);
}));
console.log('Iron Eagle static site built successfully.');
