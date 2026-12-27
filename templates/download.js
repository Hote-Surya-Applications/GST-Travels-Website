// The itinerary as a PDF. The parts that make it (fonts, drawings) are loaded only when somebody presses the button.
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src))};document.head.append(s)})
let pdfParts
async function savePDF(button,route,own){
 if(button.getAttribute('aria-busy')==='true')return
 const label=button.textContent,say=t=>button.textContent=t
 button.setAttribute('aria-busy','true');say('Making your PDF…')
 try{
  pdfParts??=loadScript('brochure-data.js').then(()=>loadScript('brochure.js'));await pdfParts
  const{file,blob}=await itineraryPDF(route,own),a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  say('PDF saved');setTimeout(()=>say(label),2500)
 }catch(e){
  pdfParts=undefined;console.error(e);say(label)
  if(own)downloadTrip() // at least the plain text
 }
 button.removeAttribute('aria-busy')
}
