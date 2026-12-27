 const x=packages[trip.route], saved=trip.saved.map(i=>places[i][0])
 const enquiry=['Hello GST Travels, please confirm the current rate, availability, hotel, ferry order, taxes and payment terms for '+(x?x.name:'a custom Andaman trip')+'.','Arrival '+(trip.date||'flexible'),'Travellers '+trip.people,saved.length?'Additional stops to check: '+saved.join(', '):''].join('\n')
 panel.innerHTML=`
 <div class="row"><b>GST Travels</b><a href="tours.html#compare">Compare all packages</a></div>
 <label>Tour package<select id="route"><option value="-1">Custom shortlist</option>${packages.map((v,i)=>'<option value="'+i+'">'+v.days.length+'D · '+v.name+' · '+v.rate+'</option>').join('')}</select></label>
 <div class="row"><label>Arrival date<input type="date" id="date"></label><label>Travellers<select id="people">${Array.from({length:30},(_,j)=>'<option>'+(j+1)+'</option>').join('')}</select></label></div>
 ${x?`<div class="estimate" aria-live="polite"><p class="label">${x.days.length-1} nights · ${x.days.length} days</p><strong>${estimate(x)}</strong>
 <p>${x.price?x.rate+' per person × '+trip.people+' · ':''}${x.hotel} · ${x.meals}</p>
 <details class="terms"><summary>Package details</summary><p>${x.includes} ${x.extra}</p><p>${x.note}</p></details></div>`:'<p>Choose a package above or save places to build your own trip.</p>'}
 <div class="row"><a class="outline" href="mailto:gsttravels25@gmail.com?subject=Andaman%20tour%20enquiry&body=${encodeURIComponent(enquiry)}">Draft email enquiry</a>
 ${x||saved.length?'<button class="pill" onclick="downloadTrip()">Download itinerary</button>':''}</div>
 <small>Saved in this browser. Confirm brochure rates, flights and availability with GST Travels before booking. No reservation is made here.</small>
 <p><a href="tel:+919679553545">+91 96795 53545</a> · <a href="mailto:gsttravels25@gmail.com">gsttravels25@gmail.com</a></p>
 ${x?`<p class="lead"><a href="${itineraries[trip.route]}">${x.name}</a></p>${x.days.map(([pic,title],i)=>{
 const d=new Date(trip.date+'T12:00:00'); d.setDate(d.getDate()+i)
 return '<article><b>Day '+(i+1)+(trip.date?' · '+d.toLocaleDateString('en-IN',{dateStyle:'medium'}):'')+' · '+title+'</b><p>'+tours[trip.route][3][i]+'</p></article>'
 }).join('')}`:''}
 <p><b>Saved places (${saved.length})</b> · Confirm any extra costs</p>
 ${trip.saved.map(i=>'<div class="saved">'+result(i)+'<button onclick="toggle('+i+')">Remove</button></div>').join('')}
 <a class="outline" href="destinations.html">Explore places</a>`
 for(const key of ['date','people','route']){
 const el=$('#'+key);el.value=trip[key]
 el.onchange=()=>{trip[key]=key==='date'?el.value:+el.value;save();renderPlan();$('#'+key).focus({preventScroll:true})}
 }
}
function estimate(x){
 const money=v=>'₹'+(v*trip.people).toLocaleString('en-IN')
 return x.price?'Group estimate · '+money(x.price)+(x.high?' – '+money(x.high):''):'Price on request'
}
