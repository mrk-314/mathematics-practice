/* Paste the deployed Apps Script /exec URL between the quotes below. */
const MP_STATS_URL = 'https://script.google.com/macros/s/AKfycbxvup7ag5yPUwp_xohdLJwkZFKXs5xqBOBBbKrOx6SRV-zGxtLkPVOFvoiYievQolNYVQ/exec';
const MPStats = (() => {
  const key='mp-completion-queue-v1'; let queue=[],busy=false;
  try { queue=JSON.parse(localStorage.getItem(key)||'[]'); if(!Array.isArray(queue))queue=[]; } catch {queue=[];}
  const configured=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(MP_STATS_URL);
  function save(){try{localStorage.setItem(key,JSON.stringify(queue))}catch{}}
  function id(){return crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')}
  async function flush(){if(!configured||busy||!queue.length)return;busy=true;try{while(queue.length){const event=queue[0];const res=await fetch(MP_STATS_URL,{method:'POST',body:JSON.stringify(event),keepalive:true,redirect:'follow'});const data=await res.json();if(!data.ok)throw Error('Not confirmed');queue=queue.filter(x=>x.id!==event.id);save();}}catch{}finally{busy=false}}
  function count(skill,eventId){if(!configured)return;if(!queue.some(x=>x.id===eventId)){queue.push({skill,id:eventId});save();}flush();}
  async function stats(){const res=await fetch(MP_STATS_URL+'?action=stats&_='+Date.now(),{cache:'no-store'});const data=await res.json();if(!data.ok)throw Error('Unavailable');return data;}
  if(configured){window.addEventListener('online',flush);setInterval(flush,30000);flush();}
  return {configured,id,count,stats};
})();
