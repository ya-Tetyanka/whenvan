// WhenVan: every key in one place. Leave a value empty to switch it off.
const WV=(()=>{
  const API='';    // orders table: Google Apps Script web app address, ends in /exec. Empty = requests go to WhatsApp only
  const GA='';     // Google Analytics 4 measurement ID, G-XXXXXXXXXX
  const PIXEL='';  // Meta (Facebook) Pixel ID, for ads
  const page=document.documentElement.dataset.page||'other',device=innerWidth<760?'phone':'computer';
  let src='';
  try{
    const q=new URLSearchParams(location.search);
    src=(q.get('s')||q.get('utm_source')||sessionStorage.getItem('src')||'').toLowerCase().replace(/[^\w-]/g,'').slice(0,40);
    if(!src){const r=document.referrer?new URL(document.referrer).hostname:'';src=!r||r===location.hostname?'direct':/google|bing|duckduckgo/.test(r)?'search':/facebook|fb\./.test(r)?'facebook':'other-site'}
    sessionStorage.setItem('src',src)}catch{src=src||'direct'}
  // Google Analytics and Meta Pixel load only after a yes
  const ga=(...a)=>{if(window.gtag)gtag(...a)},fb=(...a)=>{if(window.fbq)fbq(...a)};
  const load=()=>{
    if(GA){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',GA,{campaign_source:src});gtag('set','user_properties',{page_version:page});
      document.head.append(Object.assign(document.createElement('script'),{async:true,src:'https://www.googletagmanager.com/gtag/js?id='+GA}))}
    if(PIXEL){const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq=n;n.push=n;n.loaded=true;n.version='2.0';n.queue=[];
      document.head.append(Object.assign(document.createElement('script'),{async:true,src:'https://connect.facebook.net/en_US/fbevents.js'}));fbq('init',PIXEL);fbq('track','PageView')}};
  // The visitor's choice: 'yes', 'no' or not asked. 'no' stops Google, Meta and our own counts
  let choice=null;try{choice=localStorage.getItem('wv-ok')}catch{}
  const keep=v=>{const was=choice;choice=v;try{localStorage.setItem('wv-ok',v);if(v==='no')sessionStorage.removeItem('src')}catch{}
    if(v==='yes'&&was!=='yes')load();if(v==='no'&&was==='yes'){for(const c of document.cookie.split(';')){const n=c.split('=')[0].trim();if(/^(_ga|_fb)/.test(n))for(const d of['','; domain=.'+location.hostname.replace(/^www\./,'')])document.cookie=n+'=; Max-Age=0; path=/'+d}location.reload()}};
  const ask=()=>{let b=document.getElementById('ck');if(b)return;b=document.createElement('div');b.id='ck';b.setAttribute('role','region');b.setAttribute('aria-label','Cookies');
    b.style.cssText='position:fixed;z-index:20;left:12px;right:12px;bottom:12px;max-width:460px;background:#fff;color:#16205f;border:3px solid #16205f;border-radius:4px;padding:16px 18px;font-size:16px;line-height:1.4';
    b.innerHTML=(GA||PIXEL?'Can we use '+[GA&&'Google Analytics',PIXEL&&'Meta'].filter(Boolean).join(' and ')+' cookies to see what works on this site?':'We count visits to see what works on this site, with no names and no tracking cookies. Is that OK?')+' <a href="/privacy" style="color:inherit">Privacy and cookies</a><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button type="button" class="btn" style="min-height:48px;background:#16205f;color:#fff">No</button><button type="button" class="btn" style="min-height:48px;background:#16205f;color:#fff">Yes</button></div>';
    const [no,yes]=b.querySelectorAll('button');no.onclick=()=>{b.remove();keep('no')};yes.onclick=()=>{b.remove();keep('yes')};document.body.append(b)};
  if((GA||PIXEL)&&src!=='me'&&choice==='yes')load();
  addEventListener('DOMContentLoaded',()=>{
    if((GA||PIXEL)&&src!=='me'&&!choice&&!navigator.globalPrivacyControl)ask();
    const p=document.querySelector('footer a[href="/privacy"]');if(p){const a=p.cloneNode();a.href='#cookies';a.textContent='Cookie settings';a.onclick=e=>{e.preventDefault();ask()};p.after(a)}});
  const done=new Set();
  // Anonymous counts for the table: page, source, phone or computer, step. No name, no ID. Links with ?s=me are not counted
  const ev=step=>{if(done.has(step))return;done.add(step);
    if(step!=='view'){ga('event',{price:'select_item',form:'begin_checkout',whatsapp:'contact'}[step]||step,{page_version:page,source_link:src});if(step==='form')fb('track','InitiateCheckout');if(step==='whatsapp')fb('track','Contact')}
    if(!API||src==='me'||choice==='no'||navigator.globalPrivacyControl)return;try{navigator.sendBeacon(API,JSON.stringify({t:'event',page,src,device,step}))}catch{}};
  const send=async data=>{let j=false;if(API)try{const r=await fetch(API,{method:'POST',body:JSON.stringify({...data,page,src,device})}),x=await r.json();j=x.ok?x:false}catch{}
    if(src!=='me'){ga('event','generate_lead',{currency:'GBP',value:data.price||0,page_version:page,source_link:src,lead_type:data.t});fb('track','Lead',{currency:'GBP',value:data.price||0})}
    return j};
  ev('view');addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(a&&a.href.startsWith('https://wa.me'))ev('whatsapp')});
  return{ev,send,src};
})();
