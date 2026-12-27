// The enquiry letter on the planner page: the visitor's trip as an airmail letter that they check, sign and send.
// An email program only takes plain text from a website. text() makes that version. design() makes the version with the
// colours of the site, which the visitor copies and pastes into a new email. Looks: letter.css. suitcase.js opens it.
const letter=(()=>{
const TO='gsttravels25@gmail.com',HELLO='Hello GST Tour & Travels,',ASK=['The current price for our group, with taxes','Free rooms on these dates and the names of the hotels','Ferry times and the order of the islands','How and when to pay'],EXTRA='Any extra cost for the places on our list'
const{node,stamp}=postal,who={name:'',phone:'',note:''}
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const line=s=>s.replace(/\s+/g,' ').trim()
const asks=t=>t.count?[...ASK,EXTRA]:ASK
const subject=t=>['Trip enquiry: '+t.name,t.short,t.people].filter(Boolean).join(', ')
/** The facts of the trip: name and value, the same in every version. */
const facts=t=>[['Trip',t.name+(t.length?' ('+t.length+')':'')],['Dates',t.dates||'Flexible'],['Travellers',t.people.split(' ')[0]],...(t.price?[['Brochure price',t.price]]:[]),...(t.stay?[['Hotel and meals',t.stay]]:[])]
function text(t){
 const note=who.note.trim(),sign=[who.name&&line(who.name),who.phone&&'Phone: '+line(who.phone)].filter(Boolean)
 return[HELLO,'','Please send us a quote for this trip.','','OUR TRIP',...facts(t).map(([a,b])=>a+': '+b),
  ...(t.count?['',`PLACES WE WANT TO SEE (${t.count})`,...t.places.map(([a,l])=>a+': '+l.join(', '))]:[]),
  ...(note?['','OUR MESSAGE',note]:[]),
  '','PLEASE CONFIRM',...asks(t).map((s,n)=>n+1+'. '+s),
  '','Thank you,',...(sign.length?sign:['Name: ','Phone: '])].join('\n')
}
const link=t=>`mailto:${TO}?subject=${encodeURIComponent(subject(t))}&body=${encodeURIComponent(text(t).replace(/\r?\n/g,'\r\n'))}`
/** The email with the design. Email programs know only tables and styles on each element. */
function design(t){
 const F="font-family:'DM Sans',Arial,Helvetica,sans-serif;",ink='#35070f',cell=(s,css)=>`<tr><td style="${F}${css}">${s}</td></tr>`
 const head=s=>cell(safe(s),`padding:26px 32px 8px;font-size:20px;line-height:26px;font-weight:bold;color:#e01f3a`),body='font-size:16px;line-height:25px;color:'+ink+';'
 const stripes=`<tr><td style="padding:0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${Array.from({length:12},(_,n)=>`<td height="10" bgcolor="${['#e01f3a','#fffaf3','#8e1127','#fffaf3'][n%4]}" style="height:10px;line-height:10px;font-size:0;background:${['#e01f3a','#fffaf3','#8e1127','#fffaf3'][n%4]}">&nbsp;</td>`).join('')}</tr></table></td></tr>`
 return`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffe5bf" style="background:#ffe5bf"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellpadding="0" cellspacing="0" bgcolor="#fffaf3" style="width:100%;max-width:600px;background:#fffaf3">${stripes}`+
 cell('GST<br><span style="font-size:12px;line-height:16px;letter-spacing:1px">TOUR &amp; TRAVELS</span>',`padding:26px 32px 0;font-size:40px;line-height:40px;font-weight:900;color:${ink}`)+
 cell(safe(HELLO)+'<br>Please send us a quote for this trip.','padding:22px 32px 20px;'+body)+
 `<tr><td style="padding:0 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#e01f3a" style="background:#e01f3a">`+
 cell(safe(t.name),'padding:22px 24px 4px;font-size:28px;line-height:32px;font-weight:900;color:#fffaf3')+
 cell(facts(t).slice(1).map(([a,b])=>`<b>${safe(a)}:</b> ${safe(b)}`).join('<br>')+(t.length?`<br><b>Length:</b> ${safe(t.length)}`:''),'padding:6px 24px 22px;font-size:16px;line-height:26px;color:#fffaf3')+'</table></td></tr>'+
 (t.count?head(`Places we want to see (${t.count})`)+cell(t.places.map(([a,l])=>`<b>${safe(a)}:</b> ${safe(l.join(', '))}`).join('<br>'),'padding:0 32px;'+body):'')+
 (who.note.trim()?head('Our message')+cell(safe(who.note.trim()).replace(/\n/g,'<br>'),'padding:0 32px;'+body):'')+
 head('Please confirm')+cell(asks(t).map((s,n)=>n+1+'. '+safe(s)).join('<br>'),'padding:0 32px;'+body)+
 cell('Thank you,<br><b>'+safe(line(who.name)||'Name:')+'</b><br>'+(who.phone?'Phone: '+safe(line(who.phone)):'Phone:'),'padding:24px 32px 30px;'+body)+stripes+'</table></td></tr></table>'
}
async function copy(t){
 const html=design(t),plain=text(t)
 try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);return true}catch{}
 // older browsers: put both versions in the copy event by hand
 let done=false;const give=e=>{e.preventDefault();e.stopPropagation();e.clipboardData.setData('text/html',html);e.clipboardData.setData('text/plain',plain);done=true}
 document.addEventListener('copy',give,true);try{document.execCommand('copy')}catch{}document.removeEventListener('copy',give,true);return done
}

// --- The letter on the screen
let box,trip
const q=s=>box.querySelector(s)
function make(){
 box=node('dialog',{className:'letter'});box.setAttribute('aria-labelledby','letter-title')
 box.innerHTML=`<form method="dialog" class="sheet"><button class="shut" aria-label="Close the letter"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>
<div class="top"><div><svg class="logo" viewBox="0 0 261 100" role="img" aria-label="GST Tour &amp; Travels"><use href="#mark"/></svg><dl class="address"><dt>To</dt><dd>${TO}</dd><dt>Subject</dt><dd class="about-it"></dd></dl></div><div class="franked" aria-hidden="true"></div></div>
<h2 id="letter-title" tabindex="-1">Hello GST,</h2><p class="lead">Please send us a quote for this trip.</p>
<div class="voucher"><b class="what"></b><dl></dl></div>
<div class="wish"><h3>Places we want to see</h3><div class="lists"></div></div>
<div class="own"><label>Your name<input name="name" autocomplete="name" maxlength="80"></label><label>Your phone<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label><label class="full">Your message<textarea name="note" rows="3" maxlength="900" placeholder="Children, room wishes, food, diving, flight times…"></textarea></label></div>
<div class="please"><h3>Please confirm</h3><ol></ol></div>
<div class="post"><a class="btn fill" id="post">Open in email</a><button type="button" class="btn line" id="copy">Copy with design</button><p role="status">Nothing is sent yet. You press Send in your own email.</p></div></form>`
 document.body.append(box) // after the other dialog of the site, which must stay the first
 for(const k of Object.keys(who))q(`[name=${k}]`).addEventListener('input',e=>{who[k]=e.target.value;q('#post').href=link(trip)})
 q('.sheet').addEventListener('submit',e=>{if(e.submitter!==q('.shut'))e.preventDefault()})
 q('.sheet').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input'))e.preventDefault()}) // Enter in a field must not close the letter
 box.addEventListener('click',e=>{if(e.target===box)box.close()})
 q('#post').addEventListener('click',()=>say('Your email app opens with the letter. Nothing opened? Copy the letter and send it to '+TO+'.'))
 q('#copy').addEventListener('click',async()=>{
  if(!await copy(trip))return say('Copying did not work. Press it again, or use Open in email.')
  say('Copied. Now ','open an empty email',' and paste the letter in it.')
 })
}
function say(a,go,b){const p=q('.post p');p.textContent=a;if(go)p.append(node('a',{className:'more',href:`mailto:${TO}?subject=${encodeURIComponent(subject(trip))}`,textContent:go}),b)}
function open(t){
 if(!box)make()
 trip=t;q('.about-it').textContent=subject(t);q('.what').textContent=t.name
 q('.voucher dl').replaceChildren(...[...facts(t).slice(1),...(t.length?[['Length',t.length]]:[])].map(([a,b])=>{const d=node('div',{});d.append(node('dt',{textContent:a}),node('dd',{textContent:b}));return d}))
 q('.wish').hidden=!t.count
 q('.lists').replaceChildren(...t.places.map(([a,l])=>{const p=node('p',{});p.append(node('b',{textContent:a}),l.join(', '));return p}))
 q('.please ol').replaceChildren(...asks(t).map(s=>node('li',{textContent:s})))
 const s=stamp(t.picture),f=node('div',{className:'face'});f.innerHTML=s.querySelector('a').innerHTML;s.querySelector('a').replaceWith(f);q('.franked').replaceChildren(s)
 q('#post').href=link(t);say('Nothing is sent yet. You press Send in your own email.')
 box.showModal();box.scrollTop=0;q('#letter-title').focus({preventScroll:true})
}
return{link,open,can:!!window.HTMLDialogElement?.prototype.showModal}
})()
