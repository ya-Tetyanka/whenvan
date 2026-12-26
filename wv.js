// WhenVan: one place for where orders go and what is counted.
// Paste the Google Apps Script web app address (ends in /exec) between the quotes. Until then requests go to WhatsApp only.
const WV=(()=>{
  const API='';
  const page=document.documentElement.dataset.page||'other',device=innerWidth<760?'phone':'computer';
  let src='';
  try{
    src=(new URLSearchParams(location.search).get('s')||new URLSearchParams(location.search).get('utm_source')||sessionStorage.getItem('src')||'').toLowerCase().replace(/[^\w-]/g,'').slice(0,40);
    if(!src){const r=document.referrer?new URL(document.referrer).hostname:'';src=!r||r===location.hostname?'direct':/google|bing|duckduckgo/.test(r)?'search':/facebook|fb\./.test(r)?'facebook':'other-site'}
    sessionStorage.setItem('src',src)}catch{src=src||'direct'}
  const done=new Set();
  // Anonymous counts: page, source, phone or computer, step. No name, no ID. Links with ?s=me are not counted
  const ev=step=>{if(!API||src==='me'||navigator.globalPrivacyControl||done.has(step))return;done.add(step);try{navigator.sendBeacon(API,JSON.stringify({t:'event',page,src,device,step}))}catch{}};
  const send=async data=>{if(!API)return false;try{const r=await fetch(API,{method:'POST',body:JSON.stringify({...data,page,src,device})});const j=await r.json();return j.ok?j:false}catch{return false}};
  ev('view');addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(a&&a.href.startsWith('https://wa.me'))ev('whatsapp')});
  return{ev,send,src};
})();
