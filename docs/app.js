/* Shop settings (UPI, WhatsApp, shipping) and every product live in ./data/products.json */
const CFG={ship:150,freeAt:999,upi:'',wa:'',csv:''};
let ITEMS=[],CATS=[];
const STAGES=['Placed','Paid','Packed','Shipped','Delivered'];
const NOTES=['Order placed! We’re waiting for your payment receipt on WhatsApp ♡','Payment confirmed. Thank you! We’re getting your things ready.','Packed with lots of love and a little extra bubble wrap.','On its way to you. Keep an eye on the door!','Delivered! We hope it made you blush ♡'];
const $=s=>document.querySelector(s);
const inr=n=>'<span class="rs">₹</span>'+n.toLocaleString('en-IN');
const inrT=n=>'₹'+n.toLocaleString('en-IN');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cart=store.get('as_cart',{}),filter='all',wish=new Set(store.get('as_wish',[]));

const BTN=left=>`<svg class="ic" aria-hidden="true"><use href="#bk"/></svg>${left<1?'All of them are in your basket ♡':'Pop into my basket'}`;
function sync(){document.querySelectorAll('[data-add]').forEach(b=>{const i=ITEMS.find(x=>x.id==b.dataset.add),left=i.a-(cart[i.id]||0);b.disabled=left<1;b.innerHTML=BTN(left)})}
function shop(){
  $('#grid').innerHTML=ITEMS.filter(i=>filter=='all'||i.c==filter).map(i=>{
    const left=i.a-(cart[i.id]||0);
    return `<article class="card"><div class="art ${i.sh}" style="--t:${i.t}">${i.img?`<img src="${i.img}" alt="${i.n}" loading="lazy" onload="this.parentNode.classList.add('hasimg')" onerror="this.remove()">`:''}<span class="ph">photo spot ♡</span><span class="tag">${i.tag}</span><button class="heart ${wish.has(i.id)?'on':''}" data-w="${i.id}" aria-label="Save ${i.n}" aria-pressed="${wish.has(i.id)}">♥</button></div>
    <h3>${i.n}</h3><p class="mat">${i.m}</p><p>${i.d}</p>
    <div class="meta"><span class="price">${inr(i.p)}${i.off?`<s class="mrp">${inr(i.mrp)}</s><em class="off">-${i.off}%</em>`:''}</span><span class="${i.a<=5?'low':''}">${i.a<=5?'only '+i.a+' left!':i.a+' available'} · ${i.s} sold</span></div>
    <div class="bar" title="${i.a} of ${i.a+i.s} still here"><i style="width:${Math.round(i.a/(i.a+i.s)*100)}%"></i></div>
    <button class="btn" data-add="${i.id}" ${left<1?'disabled':''}>${BTN(left)}</button></article>`}).join('');
}
const lines=()=>Object.keys(cart).map(id=>({i:ITEMS.find(x=>x.id==id),q:cart[id]}));
function totals(){const sub=lines().reduce((s,l)=>s+l.i.p*l.q,0),ship=sub&&sub<CFG.freeAt?CFG.ship:0;return{sub,ship,tot:sub+ship}}
function drawer(){
  const L=lines(),T=totals();
  const n=L.reduce((s,l)=>s+l.q,0);$('#count').textContent=n;$('#bagbtn').dataset.n=Math.min(3,n);
  $('#lines').innerHTML=L.length?L.map(l=>`<li><div><b>${l.i.n}</b><small>${inr(l.i.p)} each</small></div><div class="qty"><button data-q="${l.i.id}" data-d="-1" aria-label="One less">−</button><span>${l.q}</span><button data-q="${l.i.id}" data-d="1" aria-label="One more">+</button></div><b>${inr(l.i.p*l.q)}</b></li>`).join(''):'<li class="empty">Your basket is feeling lonely.<br>Add something pretty ♡</li>';
  const need=CFG.freeAt-T.sub;
  $('#sum').innerHTML=L.length?`<div><span>Treasures</span><span>${inr(T.sub)}</span></div><div><span>Shipping</span><span>${T.ship?inr(T.ship):'Free ♡'}</span></div>${T.ship?`<small>Add ${inr(need)} more for free shipping</small>`:''}<div class="t"><span>Total</span><span>${inr(T.tot)}</span></div>`:'';
  $('#co').hidden=!L.length;
  const bb=$('#bagbtn');bb.classList.toggle('has',n>0);$('.bl').innerHTML=n?inr(T.tot):'Basket';$('.cta').hidden=!n;
  bb.setAttribute('aria-label',n?`Check out: ${n} in basket, ${inrT(T.tot)}`:'Open basket');
  store.set('as_cart',cart);sync();
}
function change(id,d){const it=ITEMS.find(x=>x.id==id),q=(cart[id]||0)+d;
  if(q>it.a){toast('That’s all we have of this one!');return false}
  if(q<=0)delete cart[id];else cart[id]=q;drawer();return true}
function openDr(){$('#dr').classList.add('on');$('#veil').classList.add('on');$('#x').focus()}
function closeDr(){$('#dr').classList.remove('on');$('#veil').classList.remove('on');if(!$('#pay').hidden&&!Object.keys(cart).length){$('#pay').hidden=true;$('#cartview').hidden=false}}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
function burst(x,y){for(let i=0;i<7;i++){const s=document.createElement('span');s.className='sp';s.textContent=i%2?'♡':'✿';s.style.cssText=`left:${x}px;top:${y}px;font-size:${14+Math.random()*10}px;--dx:${(Math.random()-.5)*110}px;--dy:${-30-Math.random()*70}px`;document.body.append(s);setTimeout(()=>s.remove(),850)}}
const CUTE=['Into the basket it goes! ♡','Ooh, great taste ✿','Another cutie joins the basket','Aww, yes please! ♡'];

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]'),w=e.target.closest('[data-w]'),q=e.target.closest('[data-q]'),f=e.target.closest('[data-f]');
  if(a){if(change(a.dataset.add,1)){const r=a.getBoundingClientRect();burst(r.left+r.width/2,r.top);toast(CUTE[Math.random()*CUTE.length|0]);const b=$('#bagbtn');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}}
  if(w){const id=w.dataset.w;wish.has(id)?wish.delete(id):wish.add(id);store.set('as_wish',[...wish]);w.classList.toggle('on');w.setAttribute('aria-pressed',wish.has(id));if(wish.has(id)){const r=w.getBoundingClientRect();burst(r.left+19,r.top+19);toast('Saved to your heart ♡')}}
  if(q)change(q.dataset.q,+q.dataset.d);
  if(f){filter=f.dataset.f;document.querySelectorAll('#chips button').forEach(b=>b.setAttribute('aria-pressed',b==f));shop()}
});
$('#bagbtn').onclick=openDr;$('#x').onclick=closeDr;$('#veil').onclick=closeDr;
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeDr()});

$('#co').addEventListener('submit',e=>{
  e.preventDefault();
  const T=totals(),id='AS-'+Math.random().toString(36).slice(2,7).toUpperCase(),L=lines();
  const o={id,tot:T.tot,ts:Date.now(),items:L.map(l=>`${l.q} x ${l.i.n} (SKU ${l.i.sku})`)};
  const orders=store.get('as_orders',[]);orders.push(o);store.set('as_orders',orders);
  const msg=`Hi Aesthetic.Shop! ✿\nOrder ${id}\n${o.items.join('\n')}\nTotal: ${inrT(T.tot)} (UPI payment done, screenshot attached)\n\nName: ${$('#nm').value}\nPhone: ${$('#ph').value}\nAddress: ${$('#ad').value}, Delhi ${$('#pn').value}`;
  const upi=`upi://pay?pa=${encodeURIComponent(CFG.upi)}&pn=${encodeURIComponent('Aesthetic Shop')}&am=${T.tot}&cu=INR&tn=${id}`;
  $('#pay').innerHTML=`<h3>Yay, almost there! ✿</h3><p>Your order ID is below. Save it to track your parcel.</p>
   <div class="box"><small>Order ${id}</small><b>${inr(T.tot)}</b></div>
   <a class="btn" href="${upi}">Pay ${inr(T.tot)} with UPI</a>
   <button class="btn soft" id="cp" type="button">Copy UPI ID: ${CFG.upi}</button>
   <ol><li>Pay with any UPI app (on a computer, copy the UPI ID and pay from your phone). Add <b>${id}</b> in the note.</li><li>Tap the button below and send us the message with your payment screenshot.</li><li>We confirm, pack with love and ship it to you.</li></ol>
   <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg)}">Send order on WhatsApp</a>`;
  $('#cp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(CFG.upi).then(()=>toast('UPI ID copied ♡'),()=>toast('Please copy it by hand: '+CFG.upi))};
  $('#cartview').hidden=true;$('#pay').hidden=false;$('#tid').value=id;
  cart={};drawer();$('#co').reset();burst(innerWidth-120,140);
});

async function track(){
  const id=$('#tid').value.trim().toUpperCase(),out=$('#tr');let st=-1;
  if(!id){out.textContent='Type your order ID first, like AS-K3F9Z.';return}
  if(store.get('as_orders',[]).some(o=>o.id==id))st=0;
  if(CFG.csv){try{const t=await(await fetch(CFG.csv,{cache:'no-store'})).text();
    t.split(/\r?\n/).forEach(r=>{const[c,s]=r.split(',');if(c&&c.trim().toUpperCase()==id){const k=STAGES.findIndex(x=>x.toLowerCase()==(s||'').trim().toLowerCase());if(k>-1)st=k}})}catch(e){}}
  if(st<0){out.textContent='Hmm, we can’t find that ID here. Message us on WhatsApp with it and we’ll check for you ♡';return}
  out.innerHTML=`<ol class="steps">${STAGES.map((s,i)=>`<li class="${i<=st?'done':''}">${s}</li>`).join('')}</ol><p class="hand">${NOTES[st]}</p>`;
}
$('#tbtn').onclick=track;$('#tid').addEventListener('keydown',e=>{if(e.key=='Enter')track()});

/* ambient: a few slow petals + a sparkle trail for mouse users */
const mm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!mm){
  for(let i=0;i<8;i++){const p=document.createElement('span');p.className='petal';p.textContent='❀';p.style.cssText=`left:${Math.random()*100}vw;font-size:${12+Math.random()*12}px;animation-duration:${16+Math.random()*14}s;animation-delay:-${Math.random()*20}s`;document.body.append(p)}
  if(matchMedia('(pointer:fine)').matches){let last=0;addEventListener('pointermove',e=>{const n=Date.now();if(n-last<70)return;last=n;const s=document.createElement('span');s.className='sp';s.textContent=['✿','✦','♡'][Math.random()*3|0];s.style.cssText=`left:${e.clientX+6}px;top:${e.clientY+6}px`;document.body.append(s);setTimeout(()=>s.remove(),800)})}
}

/* hand-drawn pencil doodles: they draw themselves when scrolled into view */
let k=0;const P=(d,c='',a='',ix)=>`<path class="dr ${c}" pathLength="1" style="--i:${ix??k++}" d="${d}" ${a}/>`;
const SV=(vb,f)=>{k=0;return `<svg viewBox="${vb}" aria-hidden="true" fill="none">${f()}</svg>`};
const D={
 flower:()=>SV('0 0 60 80',()=>P('M30 30C28 46 34 60 30 78')+P('M31 54C42 46 48 50 51 43C44 40 35 43 31 54')+P('M30 64C20 58 14 61 11 54C18 50 27 53 30 64')+[0,72,144,216,288].map(r=>P('M30 24C22 14 24 4 30 4C36 4 38 14 30 24','pt',`transform="rotate(${r} 30 24)"`)).join('')+P('M34 24a4 4 0 1 1-8 0a4 4 0 1 1 8 0')),
 spark:()=>SV('0 0 50 50',()=>P('M25 4C26 18 32 24 46 25C32 26 26 32 25 46C24 32 18 26 4 25C18 24 24 18 25 4Z','pt')+P('M42 4v8M38 8h8')+P('M8 38v6M5 41h6')),
 heart:()=>SV('0 0 50 46',()=>P('M25 42C6 28 4 14 13 8C19 4 24 8 25 13C26 8 31 4 37 8C46 14 44 28 25 42Z','pt')),
 vine:()=>SV('0 0 600 40',()=>P('M5 20C30 2 55 38 80 20S130 2 155 20S205 38 230 20S280 2 305 20S355 38 380 20S430 2 455 20S505 38 530 20S580 2 595 20')+P('M80 20C84 8 96 6 102 6C100 16 92 24 80 20Z','pt')+P('M230 20C234 32 246 34 252 34C250 24 242 16 230 20Z','pt')+P('M380 20C384 8 396 6 402 6C400 16 392 24 380 20Z','pt')+P('M530 20C534 32 546 34 552 34C550 24 542 16 530 20Z','pt')),
 parcel:()=>SV('-14 -14 108 108',()=>`<path class="trail" d="M10 82C-8 60 2 18 40 10C78 2 98 40 72 64C54 80 30 68 36 50C40 38 58 40 60 54"/><g class="bee">`+P('M34 24C32 14 26 10 22 12')+P('M46 24C48 14 54 10 58 12')+`<g class="wing wl">`+P('M14 40C-10 18 -14 50 14 48','pt w')+`</g><g class="wing wr">`+P('M66 40C90 18 94 50 66 48','pt w')+`</g>`+P('M12 34h56v40H12z','pt')+P('M8 24h64v10H8z','pt')+P('M31 46h.1M49 46h.1')+P('M34 54q6 6 12 0')+P('M12 66h56M12 72h56')+`</g>`),
 tulip:()=>SV('0 0 60 80',()=>P('M30 32C29 50 31 64 30 78')+P('M30 70C18 64 14 50 16 40C24 46 30 56 30 70Z','pt g')+P('M31 62C42 58 46 48 45 42C38 46 32 52 31 62Z','pt g')+P('M18 8C18 24 22 32 30 32C38 32 42 24 42 8C37 14 34 10 30 4C26 10 23 14 18 8Z','pt')+P('M26 14C25 22 26 28 30 32')),
 lily:()=>SV('0 0 60 80',()=>{const R=(d,c,rs,ix)=>rs.map(r=>P(d,c,`transform="rotate(${r} 30 30)"`,ix)).join('');const S=[30,90,150,210,270,330];return P('M30 40C32 54 28 66 30 78','','',0)+P('M30 70C20 64 14 66 6 56C18 56 27 60 30 70Z','pt g','',1)+P('M30 66C40 60 46 62 54 52C42 52 33 56 30 66Z','pt g','',1)+R('M30 30C25 23 26 11 30 5C34 11 35 23 30 30Z','pt ol2',[60,180,300],2)+R('M30 30C21 22 22 8 30 2C38 8 39 22 30 30Z','pt ol',[0,120,240],3)+R('M30 27V10M27.5 21h.1M32.5 18h.1M28.5 14h.1','mr',[0,120,240],4)+R('M30 30C30 25 30 22 30 15','st',S,5)+R('M28.6 15a1.4 2.6 0 1 0 2.8 0a1.4 2.6 0 1 0-2.8 0Z','pt an',S,6)+P('M30 30C34 34 37 37 40 41','st','',7)+P('M40 41a1.6 1.6 0 1 0 .1 0','pt an','',7)}),
 sun:()=>SV('0 0 60 80',()=>P('M30 34C28 50 32 64 30 78')+P('M30 68C19 62 14 52 16 44C25 49 30 58 30 68Z','pt g')+P('M31 60C41 56 46 48 45 41C37 45 32 51 31 60Z','pt g')+Array.from({length:12},(_,i)=>P('M30 20C26.5 13 27 6 30 3C33 6 33.5 13 30 20Z','pt',`transform="rotate(${i*30} 30 26)"`)).join('')+P('M37 26a7 7 0 1 1-14 0a7 7 0 1 1 14 0','pt c2')+P('M27 24h.1M33 24h.1M30 28h.1'))
};
const COL=['#ef7ba1','#8fb58a','#b9a3ec','#f2c230','#b83a6e'],FL=['#ffd3df','#cfe3c9','#e0d5f7','#ffefae'];
const SP={0:['tulip','#ffb3c6'],4:['flower','#e0d5f7'],8:['lily','#fff0d6'],11:['sun','#ffd84d']};
$('#mega').innerHTML=[...'Aesthetic.Shop'].map((c,i)=>`<span class="L" style="--c:${COL[i%5]};--i:${i}" aria-hidden="true">${c}${SP[i]?`<i class="dd sway" data-d="${SP[i][0]}" style="--fl:${SP[i][1]}"></i>`:''}</span>`).join('');
document.querySelectorAll('.dd').forEach(el=>el.innerHTML=D[el.dataset.d]());
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.35});
document.querySelectorAll('.dd,#mega').forEach(x=>io.observe(x));
function fit(){const m=$('#mega');m.style.fontSize='100px';m.style.fontSize=(100*(m.parentElement.clientWidth-40)/m.getBoundingClientRect().width)+'px'}
fit();addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);
const GG=['hehe','tee-hee','hihi','giggle!','hee~','hehe ♡'];
$('#mega').addEventListener('pointerover',e=>{const l=e.target.closest('.L');if(!l||l.classList.contains('jig'))return;
  l.classList.add('jig');setTimeout(()=>l.classList.remove('jig'),650);
  const r=l.getBoundingClientRect(),g=document.createElement('span');g.className='gg';g.textContent=GG[Math.random()*GG.length|0];g.style.cssText=`left:${r.left+r.width/2}px;top:${r.top}px;transform:translateX(-50%)`;document.body.append(g);setTimeout(()=>g.remove(),1000)});
/* light / dark theme: follows the system until the visitor picks one */
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)');
function setTheme(t,save){root.dataset.theme=t;const b=$('#theme');b.setAttribute('aria-label',t=='dark'?'Switch to light theme':'Switch to dark theme');b.setAttribute('aria-pressed',t=='dark');if(save)store.set('as_theme',t)}
setTheme(root.dataset.theme||(mq.matches?'dark':'light'));
$('#theme').onclick=()=>setTheme(root.dataset.theme=='dark'?'light':'dark',true);
mq.addEventListener&&mq.addEventListener('change',e=>{if(!store.get('as_theme',null))setTheme(e.matches?'dark':'light')});
/* PRODUCTS comes from data/products.js (loaded before this script), then build the shelf */
function load(){
  if(typeof PRODUCTS==='undefined'){
    $('#grid').innerHTML='<p class="hand">Oh no, the shelf couldn’t load ♡ Please check that <b>data/products.js</b> is included before this script.</p>';
    return;
  }
  try{
    const D=PRODUCTS;
    Object.assign(CFG,D.shop||{});CATS=D.categories||[];
    ITEMS=D.items.map(x=>{const p=x.disc_price&&x.disc_price<x.price?x.disc_price:x.price;
      return{id:String(x.sku),sku:x.sku,n:x.name,c:x.category,tag:x.tag,sh:x.shape,t:x.tint,m:x.material,d:x.desc,mrp:x.price,p,off:p<x.price?Math.round((x.price-p)/x.price*100):0,a:x.qty,s:x.sold,img:x.image_thumbnail||'',album:x.images_album||[]}});
  }catch(e){
    $('#grid').innerHTML='<p class="hand">Oh no, the shelf couldn’t load ♡ The product data looks malformed.</p>';
    return;
  }
  Object.keys(cart).forEach(k=>{if(!ITEMS.some(i=>i.id==k))delete cart[k]});
  $('#chips').innerHTML=CATS.map((c,i)=>`<button data-f="${c.id}" aria-pressed="${i==0}">${c.label}</button>`).join('');
  filter=CATS[0]?CATS[0].id:'all';$('#ncount').textContent=ITEMS.length;shop();drawer();
}

load();

/* fireflies (only shown in dark mode) */
const fe=document.createElement('div');fe.id='flies';fe.setAttribute('aria-hidden','true');
for(let i=0;i<(matchMedia('(max-width:600px)').matches?10:18);i++){const f=document.createElement('i'),r=a=>(Math.random()*2-1)*a;f.className='ff';
  f.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;--t:${9+Math.random()*10}s;--b:${2.5+Math.random()*4}s;animation-delay:-${Math.random()*10}s;--dx1:${r(60)}px;--dy1:${r(50)}px;--dx2:${r(90)}px;--dy2:${r(70)}px;--dx3:${r(110)}px;--dy3:${r(90)}px`;fe.append(f)}
document.body.append(fe);
