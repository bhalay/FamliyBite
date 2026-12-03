const CDN='https://cdn.jsdelivr.net/npm/';
export async function extractDocument(file,progress=()=>{}){
 if(file.size>20000000)throw Error('Choose a file under 20 MB.');
 let worker,doc;const pages=[];
 async function recognize(canvas){
  if(!worker){progress('Loading English OCR…');await new Promise((resolve,reject)=>{if(window.Tesseract)return resolve();const script=document.createElement('script');script.src=CDN+'tesseract.js@5.1.1/dist/tesseract.min.js';script.onload=resolve;script.onerror=()=>reject(Error('OCR download failed. Check internet connection.'));document.head.append(script)});worker=await window.Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')progress('Recognizing text: '+Math.round(m.progress*100)+'%')}});}
  return (await worker.recognize(canvas)).data.text;
 }
 try{
 if(/\.pdf$/i.test(file.name)){
  progress('Loading PDF reader…');const pdf=await import(CDN+'pdfjs-dist@4.10.38/build/pdf.mjs');pdf.GlobalWorkerOptions.workerSrc=CDN+'pdfjs-dist@4.10.38/build/pdf.worker.mjs';doc=await pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  if(doc.numPages>20)throw Error('PDF limit is 20 pages. Split the menu first.');
  for(let i=1;i<=doc.numPages;i++){progress('Reading page '+i+' of '+doc.numPages);const page=await doc.getPage(i);const content=await page.getTextContent();const text=content.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('');if(text.trim().length>=40){pages.push(text);continue}const base=page.getViewport({scale:1});const viewport=page.getViewport({scale:Math.min(3,3200/Math.max(base.width,base.height))});const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;pages.push(await recognize(canvas));canvas.width=canvas.height=0;page.cleanup();}
 }else{const bitmap=await createImageBitmap(file);const canvas=document.createElement('canvas');const scale=Math.min(1,3200/Math.max(bitmap.width,bitmap.height));canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();pages.push(await recognize(canvas));}
 return pages.join('\n\n');
 }finally{if(worker)await worker.terminate();if(doc)await doc.destroy();}
}
export function toMenuRows(raw){return raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).flatMap(line=>{const matches=[...line.matchAll(/(?:\$\s*)?\b\d{1,4}\.\d{2}\b/g)];if(!matches.length)return [];const name=line.slice(0,matches[0].index).replace(/[.·…\s]+$/g,'').trim();if(!/[a-z]/i.test(name))return [];const safe=s=>s.replace(/\|/g,'/');return [[safe(name),matches.length===1?matches[0][0].replace(/[$\s]/g,''):'','Menu',safe(line)].join(' | ')];}).join('\n');}
