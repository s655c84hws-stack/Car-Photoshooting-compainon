/* Lokaler Speicher: alles liegt in IndexedDB auf diesem Gerät.
   Stellt dieselbe Schnittstelle bereit, die app.js erwartet (collection/doc/onSnapshot + upload). */
const Store=(()=>{
  const COLS=['shoots','shots','ideas','spots'],MAGIC='SHOOTPLANER1\n',OKID=/^[A-Za-z0-9]{1,64}$/;
  const mem={};COLS.forEach(c=>mem[c]={});
  const subs={},urls={},blobs={};let conn=null,ready=null,lastBackup=0;
  const open=()=>conn||(conn=new Promise((res,rej)=>{
    const r=indexedDB.open('shoot-planer',1);
    r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('docs');d.createObjectStore('blobs');d.createObjectStore('meta')};
    r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();conn=null};d.onclose=()=>{conn=null};res(d)};
    r.onerror=()=>{conn=null;rej(r.error)};
  }));
  // fn bekommt die Transaktion; aufgelöst wird erst, wenn wirklich geschrieben ist.
  async function tx(names,mode,fn,retry=true){
    try{
      const d=await open();
      return await new Promise((res,rej)=>{const t=d.transaction(names,mode);let out;t.oncomplete=()=>res(typeof out==='function'?out():out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('Abgebrochen'));out=fn(t)});
    }catch(e){
      // iOS kappt die Verbindung manchmal im Hintergrund: einmal neu verbinden.
      if(retry&&e?.name!=='QuotaExceededError'&&e?.name!=='DataCloneError'){try{(await conn)?.close()}catch{}conn=null;return tx(names,mode,fn,false)}
      throw e;
    }
  }
  const toBlob=v=>v.blob||new Blob([v.buf],{type:v.type});
  function hold(id,b){if(urls[id])URL.revokeObjectURL(urls[id]);blobs[id]=b;urls[id]=URL.createObjectURL(b)}
  const refs=()=>{const s=new Set();for(const c of['ideas','spots'])for(const x of Object.values(mem[c])){if(x.img)s.add(x.img);if(x.vid)s.add(x.vid)}return s};
  function init(keep=[]){
    return ready||(ready=(async()=>{
      const got=await tx(['docs','blobs','meta'],'readonly',t=>{
        const o={docs:[],blobs:[]};
        t.objectStore('docs').openCursor().onsuccess=e=>{const c=e.target.result;if(c){o.docs.push([c.key,c.value]);c.continue()}};
        t.objectStore('blobs').openCursor().onsuccess=e=>{const c=e.target.result;if(c){o.blobs.push([c.key,c.value]);c.continue()}};
        t.objectStore('meta').get('lastBackup').onsuccess=e=>{o.lb=e.target.result||0};
        return ()=>o;
      });
      lastBackup=got.lb;
      for(const[k,v]of got.docs){const i=k.indexOf('/'),c=k.slice(0,i);if(mem[c])mem[c][k.slice(i+1)]=v}
      const used=refs();keep.forEach(k=>k&&used.add(k));const dead=[];
      for(const[k,v]of got.blobs)used.has(k)?hold(k,toBlob(v)):dead.push(k);
      if(dead.length)tx(['blobs'],'readwrite',t=>{dead.forEach(k=>t.objectStore('blobs').delete(k))}).catch(()=>{});
    })().catch(e=>{ready=null;throw e}));
  }
  const snap=c=>({docs:Object.entries(mem[c]).map(([id,d])=>({id,exists:true,data:()=>structuredClone(d)})),metadata:{fromCache:false}});
  const emit=c=>(subs[c]||[]).forEach(f=>f(snap(c)));
  let asked=false;
  const persist=()=>{if(asked)return;asked=true;navigator.storage?.persist?.().catch(()=>{})};
  const db={collection:c=>({
    onSnapshot(next,err){(subs[c]=subs[c]||[]).push(next);init().then(()=>next(snap(c)),e=>err&&err(e));return()=>{subs[c]=subs[c].filter(f=>f!==next)}},
    doc:id=>{const k=c+'/'+id,save=async d=>{persist();await tx(['docs'],'readwrite',t=>{t.objectStore('docs').put(d,k)});mem[c][id]=d};
      return{set:d=>save(structuredClone(d)),update:d=>save({...mem[c][id],...structuredClone(d)}),delete:async()=>{await tx(['docs'],'readwrite',t=>{t.objectStore('docs').delete(k)});delete mem[c][id]}}}
  })};
  async function putBlob(id,b){
    const type=b.type||'application/octet-stream';
    try{await tx(['blobs'],'readwrite',t=>{t.objectStore('blobs').put({type,blob:b},id)})}
    catch(e){if(e?.name==='QuotaExceededError')throw new Error('Der Speicher auf dem Handy ist voll.');const buf=await b.arrayBuffer();await tx(['blobs'],'readwrite',t=>{t.objectStore('blobs').put({type,buf},id)})}
    hold(id,b);
  }
  const assets={async upload(b){persist();const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await putBlob(id,b);return{id}}};

  /* Backup = Kennung + Länge + JSON + Mediendaten am Stück. So muss nichts in den Arbeitsspeicher. */
  function backup(withMedia){
    const used=[...refs()].filter(id=>blobs[id]),media=withMedia?used:[];
    const head=new TextEncoder().encode(JSON.stringify({v:1,at:Date.now(),docs:mem,media:media.map(id=>({id,type:blobs[id].type,size:blobs[id].size}))}));
    return{blob:new Blob([MAGIC,String(head.length).padStart(12,'0')+'\n',head,...media.map(id=>blobs[id])],{type:'application/octet-stream'}),count:media.length};
  }
  async function readBackup(file){
    const bad=new Error('Das ist keine Backup-Datei vom Shoot-Planer.'),pre=MAGIC.length+13;
    const h=await file.slice(0,pre).text();if(!h.startsWith(MAGIC))throw bad;
    const n=parseInt(h.slice(MAGIC.length),10);if(!(n>0))throw bad;
    let j;try{j=JSON.parse(await file.slice(pre,pre+n).text())}catch{throw new Error('Die Backup-Datei ist beschädigt.')}
    if(j.v!==1||!j.docs||!Array.isArray(j.media))throw bad;
    let off=pre+n;const media=[];
    for(const m of j.media){if(!OKID.test(m.id)||!(m.size>=0))throw bad;if(off+m.size>file.size)throw new Error('Die Backup-Datei ist unvollständig.');media.push([m.id,file.slice(off,off+m.size,/^(image|video)\//.test(m.type)?m.type:'application/octet-stream')]);off+=m.size}
    const docs=[];for(const c of COLS)for(const[id,d]of Object.entries(j.docs[c]||{}))if(OKID.test(id)&&d&&typeof d==='object'&&!Array.isArray(d))docs.push([c,id,d]);
    return{at:j.at,docs,media,shoots:docs.filter(x=>x[0]==='shoots').length};
  }
  async function restore(b){
    // Erst Medien, dann alle Einträge in einem Rutsch: bricht etwas ab, bleibt der alte Stand.
    for(const[id,m]of b.media)await putBlob(id,new Blob([await m.arrayBuffer()],{type:m.type}));
    await tx(['docs'],'readwrite',t=>{const s=t.objectStore('docs');b.docs.forEach(([c,id,d])=>s.put(d,c+'/'+id))});
    b.docs.forEach(([c,id,d])=>{mem[c][id]=d});COLS.forEach(emit);
  }
  const markBackup=()=>{lastBackup=Date.now();return tx(['meta'],'readwrite',t=>{t.objectStore('meta').put(lastBackup,'lastBackup')})};
  return{init,db,assets,url:id=>urls[id]||'',backup,readBackup,restore,markBackup,get lastBackup(){return lastBackup},mediaSize:()=>[...refs()].reduce((a,id)=>a+(blobs[id]?.size||0),0)};
})();
