// The ferry at the end of the page: it sails in from the left, then to the island you point at (or the one whose page this is)
{
 const foot=document.querySelector('footer'),boat=foot.querySelector('.foot-ferry'),links=[...foot.querySelectorAll('.foot-sea a')]
 for(const a of foot.querySelectorAll('nav a'))if(a.pathname.replace(/\/$/,'/index.html')===location.pathname.replace(/\/$/,'/index.html'))a.setAttribute('aria-current','page')
 const home=links.find(a=>a.hasAttribute('aria-current'))||links[3];let now=-200,goal=home
 const middle=a=>{const b=a.getBoundingClientRect(),w=boat.offsetWidth/2+8;return Math.max(w,Math.min(innerWidth-w,b.left+b.width/2))}
 function sail(x,quick){boat.classList.toggle('back',x<now-2);boat.style.setProperty('--time',quick?'0s':Math.min(2.6,.7+Math.abs(x-now)/innerWidth*2.2)+'s');boat.style.setProperty('--x',x+'px');now=x}
 if(document.documentElement.classList.contains('live')){
  sail(-200,true);let wait
  new IntersectionObserver(([e])=>foot.classList.toggle('near-by',e.isIntersecting)).observe(foot)
  new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();sail(middle(goal));
   for(const a of links){const to=()=>{clearTimeout(wait);goal=a;sail(middle(a))},back=()=>{wait=setTimeout(()=>{goal=home;sail(middle(home))},900)};a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')to()});a.addEventListener('pointerleave',back);a.addEventListener('focus',to);a.addEventListener('blur',back)}
   addEventListener('resize',()=>sail(middle(goal),true))}},{threshold:.6}).observe(foot.querySelector('.foot-sea'))
 }else sail(middle(home),true)
}
