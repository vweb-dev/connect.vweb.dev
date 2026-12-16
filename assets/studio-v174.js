'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const image=$('art174'),preview=$('preview174'),ctx=preview.getContext('2d',{willReadFrequently:true});
 const source=document.createElement('canvas');
 let generation=0;
 function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }
 async function copy(text,status){
  try{await navigator.clipboard.writeText(text);status.textContent='Copied '+text}
  catch{status.textContent='Copy manually: '+text}
 }
 function paint(){
  if(preview.hidden)return;
  const w=source.width,h=source.height;
  ctx.clearRect(0,0,w,h);ctx.drawImage(source,0,0);
  const label=$('label174').value.trim();
  if(!label)return;
  const position=$('position174').value,pad=Math.min(w,h)*.045;
  ctx.save();
  ctx.font='bold '+Math.max(1,Math.round(Math.min(w,h)*.065))+'px sans-serif';
  ctx.textBaseline='middle';ctx.textAlign=position==='center'?'center':position;
  ctx.fillStyle=$('ink174').value;ctx.globalAlpha=Number($('opacity174').value)/100;
  ctx.shadowColor='#0009';ctx.shadowBlur=pad/4;
  ctx.fillText(label,position==='center'?w/2:position==='left'?pad:w-pad,position==='center'?h/2:h-pad*2,w-pad*2);
  ctx.restore();
 }
 function palette(){
  const sample=document.createElement('canvas');sample.width=sample.height=100;
  const c=sample.getContext('2d');c.drawImage(source,0,0,100,100);
  const pixels=c.getImageData(0,0,100,100).data,bins=new Map();
  for(let i=0;i<pixels.length;i+=4){
   if(pixels[i+3]<128)continue;
   const key=(pixels[i]>>5)*64+(pixels[i+1]>>5)*8+(pixels[i+2]>>5);
   const bin=bins.get(key)||[0,0,0,0];
   for(let j=0;j<3;j++)bin[j]+=pixels[i+j];
   bin[3]++;bins.set(key,bin);
  }
  const list=$('palette174');list.replaceChildren();
  for(const bin of [...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,6)){
   const hex='#'+bin.slice(0,3).map(n=>Math.round(n/bin[3]).toString(16).padStart(2,'0')).join('').toUpperCase();
   const b=document.createElement('button');b.type='button';b.textContent=hex;b.style.borderTop='18px solid '+hex;
   b.setAttribute('aria-label','Copy '+hex);b.onclick=()=>copy(hex,$('image-status174'));list.append(b);
  }
 }
 image.onchange=async()=>{
  const file=image.files[0],ticket=++generation,status=$('image-status174');
  preview.hidden=true;$('save174').disabled=true;$('palette174').replaceChildren();status.textContent='';
  if(!file)return;
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error();
   const bitmap=await createImageBitmap(file);
   try{
    if(ticket!==generation)return;
    const {width,height}=bitmap;
    if(width*height>16000000||Math.max(width,height)>8192)throw Error();
    source.width=preview.width=width;source.height=preview.height=height;
    source.getContext('2d').drawImage(bitmap,0,0);
    preview.hidden=false;palette();paint();$('save174').disabled=false;
    status.textContent=width+' × '+height+' px · Select a color to copy its HEX code.';
   }finally{bitmap.close()}
  }catch{if(ticket===generation)status.textContent='Choose a readable PNG, JPEG or WebP up to 20 MB and 16 megapixels, with sides up to 8192 px.'}
 };
 for(const id of ['label174','position174','ink174','opacity174'])$(id).oninput=paint;
 $('save174').onclick=()=>preview.toBlob(blob=>{
  if(blob)download(blob,'connect-image.png');else $('image-status174').textContent='Could not export. Try a smaller image.';
 });
 function gradient(){
  const css='linear-gradient('+$('angle174').value+'deg, '+$('start174').value+', '+$('end174').value+')';
  $('gradient174').style.background=css;$('code174').value='background: '+css+';';$('css-status174').textContent='';
 }
 for(const id of ['angle174','start174','end174'])$(id).oninput=gradient;
 gradient();$('copy174').onclick=()=>copy($('code174').value,$('css-status174'));
 function sequence(text,count){
  const result=[];
  for(const token of text.split(',')){
   const match=/^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(token);
   if(!match)throw Error('Enter page numbers or ranges separated by commas.');
   const start=Number(match[1]),end=Number(match[2]||match[1]);
   if(!start||!end||Math.max(start,end)>count)throw Error('Choose pages from 1 to '+count+'.');
   if(result.length+Math.abs(end-start)+1>500)throw Error('Choose up to 500 output pages.');
   for(let i=start;;i+=start<end?1:-1){
    result.push(i-1);
    if(i===end)break;
   }
  }
  return result;
 }
 async function library(){
  for(const url of ['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js']){
   if(window.PDFLib)break;
   await new Promise(resolve=>{
    const script=document.createElement('script');
    script.src=url;script.onload=script.onerror=resolve;document.head.append(script);
   });
  }
  if(!window.PDFLib)throw Error('PDF tools could not load. Check your connection and retry.');
  return window.PDFLib;
 }
 const pdfButton=$('pdf-save174'),status=$('pdf-status174');
 pdfButton.onclick=async()=>{
  const file=$('file174').files[0],text=$('stamp174').value.trim(),order=$('pages174').value.trim();
  const turn=Number($('rotate174').value),opacity=Number($('alpha174').value)/100;
  if(!file||file.size>30*1024*1024){status.textContent='Choose a PDF up to 30 MB.';return}
  if(!order&&!turn&&!text){status.textContent='Enter a page order, choose a rotation or type a watermark.';return}
  pdfButton.disabled=true;status.textContent='Preparing PDF…';
  try{
   const {PDFDocument,StandardFonts,degrees,rgb}=await library();
   const input=await PDFDocument.load(await file.arrayBuffer()).catch(()=>{throw Error('Choose a readable PDF without password protection.')});
   const count=input.getPageCount();
   if(!count||(!order&&count>500))throw Error('Choose a range of 1–500 pages.');
   let doc=input;
   if(order){
    const pages=sequence(order,count);
    doc=await PDFDocument.create();
    for(const page of await doc.copyPages(input,pages))doc.addPage(page);
   }
   const font=text?await doc.embedFont(StandardFonts.HelveticaBold):null;
   let width;
   if(font)try{width=font.widthOfTextAtSize(text,1)}catch{throw Error('Use Latin text for the PDF watermark.')}
   for(const page of doc.getPages()){
    const angle=(page.getRotation().angle+turn+360)%360;
    if(turn)page.setRotation(degrees(angle));
    if(!font)continue;
    const box=page.getCropBox(),w=angle%180?box.height:box.width,h=angle%180?box.width:box.height;
    const size=Math.min(w*.75/width,h*.15),rad=angle*Math.PI/180;
    const dx=size*width/2,dy=size*.35;
    page.drawText(text,{font,size,opacity,color:rgb(.15,.29,.34),rotate:degrees(angle),
     x:box.x+box.width/2-dx*Math.cos(rad)+dy*Math.sin(rad),
     y:box.y+box.height/2-dx*Math.sin(rad)-dy*Math.cos(rad)});
   }
   download(new Blob([await doc.save()],{type:'application/pdf'}),'connect-pages.pdf');
   status.textContent='PDF ready · '+doc.getPageCount()+' pages';
  }catch(error){status.textContent=error.message||'Unable to create this PDF.'}
  finally{pdfButton.disabled=false}
 };
})();
