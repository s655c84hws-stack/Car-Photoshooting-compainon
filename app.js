{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const safe=u=>/^https:\/\/[^\s"'<>]+$/i.test(u||'')?u:'';
const blobUrl=id=>id?Store.url(id):'';
const RAD=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=v=>Math.round(v*10)/10;
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'],MO=['Jan','Feb','März','Apr','Mai','Juni','Juli','Aug','Sep','Okt','Nov','Dez'];
const pd=s=>{if(!s||!/^\d{4}-\d\d-\d\d$/.test(s))return null;const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const p2=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const fDate=s=>{const d=pd(s);return d?`${WD[d.getDay()]}, ${d.getDate()}. ${MO[d.getMonth()]}`:'Kein Datum'};
const rel=s=>{const d=pd(s);if(!d)return 'Ohne Datum';const n=Math.round((d-pd(today()))/864e5);return n===0?'Heute':n===1?'Morgen':n===-1?'Gestern':n>1?`In ${n} Tagen`:`Vor ${-n} Tagen`};
const mm=m=>p2(Math.floor(m/60)%24)+':'+p2(Math.round(m%60));
const nf=(x,k=1)=>Number(x).toLocaleString('de-DE',{maximumFractionDigits:k});
const dom=u=>{try{return new URL(u).hostname.replace(/^www\.|^vm\.|^m\./,'')}catch{return ''}};
const I=(d,extra='')=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${extra}><path d="${d}"/></svg>`;
const IC={plus:'M12 5v14M5 12h14',back:'M15 18l-6-6 6-6',check:'M5 12.5l4.5 4.5L19 7',trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',ext:'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',img:'M3 6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM21 15l-5-5-9 9M8.5 10.5h.01',pen:'M4 20h4L19 9l-4-4L4 16z',x:'M6 6l12 12M18 6L6 18',fit:'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3',minus:'M5 12h14',copy:'M8 8h11v11H8zM5 16V5h11',rot:'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',rotl:'M4 11a8 8 0 1 1 2.3 5.7M4 4v7h7'};

/* ---------- domain constants ---------- */
const CAMS={
  p3:{n:'Osmo Pocket 3',s:'Pocket 3',fps:[24,25,30,48,50,60,100,120,240],z:[[20,'1×'],[30,'1,5×'],[40,'2×'],[80,'4×']],hint:'4K bis 120 fps · 240 fps und 4× Zoom nur in 1080p'},
  em10:{n:'OM-D E-M10 III',s:'E-M10 III',fps:[24,25,30,50,60,120],lenses:{p25:{n:'25 mm f/1.8',min:25,max:25,pre:[25]},kit:{n:'14–42 Kit',min:14,max:42,pre:[14,18,25,35,42]}},hint:'4K bis 30 fps · 50/60 fps in 1080p · 120 fps nur als 720p High-Speed'}
};
const ANG=['Bodennah','Tief','Augenhöhe','Hoch','Vogel'];
const SIZE=['Weit','Totale','Halbnah','Nah','Detail'];
const MOVE=['Statisch','Schwenk','Tracking','Orbit','Push-in','Pull-out','Rolling','Gimbal-Walk','Reveal'];
const BEATS=[1,2,4,8,16];
const COLORS=[['#151515','Schwarz'],['#e8e8e4','Weiß'],['#a9adb2','Silber'],['#5b5f65','Grau'],['#c4231c','Rot'],['#2050b0','Blau'],['#2f5d40','Grün'],['#e0b322','Gelb'],['#e0671f','Orange']];
const SIZES={S:[4.1,1.78,'Kompakt'],M:[4.6,1.85,'Mittel'],L:[5.0,1.97,'Groß']};
const TPL=[
  {n:'Rolling',t:'Rolling Shot',cam:'p3',feq:20,fps:60,angle:'Augenhöhe',size:'Totale',move:'Rolling',beats:4,light:'gold'},
  {n:'Vorbeifahrt',t:'Vorbeifahrt',cam:'p3',feq:20,fps:120,angle:'Bodennah',size:'Halbnah',move:'Schwenk',beats:2,light:'gold'},
  {n:'Orbit',t:'Orbit ums Auto',cam:'p3',feq:20,fps:60,angle:'Tief',size:'Halbnah',move:'Orbit',beats:4,light:'gold'},
  {n:'Low Angle Walk',t:'Low Angle Walk',cam:'p3',feq:20,fps:60,angle:'Bodennah',size:'Totale',move:'Gimbal-Walk',beats:4,light:'gold'},
  {n:'Detail',t:'Detail',cam:'em10',lens:'p25',feq:50,fps:60,angle:'Augenhöhe',size:'Detail',move:'Push-in',beats:2,light:'day'},
  {n:'Interior',t:'Interior',cam:'p3',feq:20,fps:30,angle:'Augenhöhe',size:'Nah',move:'Schwenk',beats:2,light:'day'},
  {n:'Reveal',t:'Reveal',cam:'p3',feq:20,fps:60,angle:'Tief',size:'Totale',move:'Reveal',beats:8,light:'blue'}];
const FTPL=[
  {n:'Front ¾',t:'Front Dreiviertel',cam:'em10',lens:'p25',feq:50,ap:'4',ss:'',fmt:'4:5',angle:'Tief',size:'Totale',light:'gold'},
  {n:'Heck ¾',t:'Heck Dreiviertel',cam:'em10',lens:'p25',feq:50,ap:'4',ss:'',fmt:'4:5',angle:'Tief',size:'Totale',light:'gold'},
  {n:'Seite',t:'Seitenprofil',cam:'em10',lens:'kit',feq:84,ap:'8',ss:'',fmt:'3:2',angle:'Augenhöhe',size:'Totale',light:'gold'},
  {n:'Mitzieher',t:'Mitzieher',cam:'em10',lens:'kit',feq:84,ap:'8',ss:'1/60',fmt:'3:2',angle:'Augenhöhe',size:'Totale',light:'gold'},
  {n:'Detail',t:'Detail',cam:'em10',lens:'p25',feq:50,ap:'1.8',ss:'',fmt:'4:5',angle:'Augenhöhe',size:'Detail',light:'day'},
  {n:'Interior',t:'Interior',cam:'em10',lens:'kit',feq:28,ap:'5.6',ss:'',fmt:'3:2',angle:'Augenhöhe',size:'Weit',light:'day'},
  {n:'Lichtspuren',t:'Lichtspuren',cam:'em10',lens:'kit',feq:28,ap:'8',ss:'8 s',fmt:'2:3',angle:'Tief',size:'Totale',light:'night'}];
const isF=x=>x?.kind==='foto';
const FFMT=[['4:5','4:5 hoch'],['2:3','2:3 hoch'],['9:16','9:16 hoch'],['1:1','1:1'],['3:2','3:2 quer'],['16:9','16:9 quer']];
const VFMT=[['9:16','9:16 hochkant'],['16:9','16:9 quer']];
const APS={p25:[['1.8','f/1.8'],['2.8','f/2.8'],['4','f/4'],['5.6','f/5.6'],['8','f/8']],kit:[['offen','Offen'],['5.6','f/5.6'],['8','f/8'],['11','f/11']]};
const SSP=['8 s','2 s','1/30','1/60','1/125','1/250','1/1000'];
const apTxt=x=>(x.cam||'p3')==='p3'?'f/2.0':x.ap==='offen'?'offene Blende':x.ap?'f/'+x.ap:'';
// Ein Shot darf nur Werte tragen, die Kamera, Objektiv und Art auch können.
function fit(x){
  const cam=x.cam||'p3';
  if(isF(x)){
    if(!FFMT.some(f=>f[0]===x.fmt))x.fmt='4:5';if(cam==='p3'&&+x.feq>40)x.feq=40;
    if(cam==='p3'||!APS[lensOf(x)].some(o=>o[0]===x.ap))x.ap='';if(cam==='p3'&&/^[28] s$/.test(x.ss||''))x.ss='';
    x.beats=0;x.move='';
  }else{if(!VFMT.some(f=>f[0]===x.fmt))x.fmt='9:16';if(!CAMS[cam].fps.includes(+x.fps))x.fps=30}
  return x;
}
const media=(x,m)=>x.vid?(m==='full'?`<video src="${blobUrl(x.vid)}" controls playsinline loop preload="metadata"></video>`:`<video src="${blobUrl(x.vid)}#t=0.1" muted playsinline preload="metadata"></video>${m==='card'?'<span class="pb"><svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>':''}`):x.img?`<img src="${blobUrl(x.img)}" alt=""${m==='card'?' loading="lazy"':''}>`:'';
const TAGS=['Rolling','Detail','Interior','Orbit','Low Angle','Transition','Nacht','Speed Ramp','Reveal','Reflexion'];
const STAT=[['geplant','Geplant'],['gedreht','Gedreht'],['gepostet','Gepostet']];
// Bildbreite in Kleinbild-mm. Fotos nutzen den ganzen Sensor: E-M10 4:3, Pocket 3 16:9 oder 1:1.
const FW={em10:{'4:5':26,'2:3':23.1,'9:16':19.5,'1:1':26,'3:2':34.6,'16:9':34.6},p3:{'4:5':23,'2:3':20.25,'9:16':20.25,'1:1':28.8,'3:2':30.4,'16:9':36}};
const fov=sp=>2*Math.atan(((sp.foto&&FW[sp.cam]?.[sp.fmt])||(sp.fmt==='16:9'?36:20.25))/(2*(sp.feq||20)))/RAD;
const focalTxt=(c,feq)=>{feq=+feq||20;if(c==='em10')return `${nf(feq/2)} mm${feq===50?' f/1.8':''} · KB ${nf(feq)} mm`;const z=CAMS.p3.z.find(z=>z[0]===feq);return `${feq} mm${z?' · '+z[1]:''}`};
const slow=f=>f>=48?` · ${nf(f/(f%25===0?25:f===48?24:30),1)}× Slow-Mo`:'';

/* ---------- sun ---------- */
function sunPos(date,lat,lng){
  const d=date.valueOf()/864e5-0.5+2440588-2451545,lw=RAD*-lng,phi=RAD*lat,M=RAD*(357.5291+0.98560028*d);
  const C=RAD*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M)),L=M+C+RAD*102.9372+Math.PI,e=RAD*23.4397;
  const dec=Math.asin(Math.sin(e)*Math.sin(L)),ra=Math.atan2(Math.sin(L)*Math.cos(e),Math.cos(L)),H=RAD*(280.16+360.9856235*d)-lw-ra;
  return{alt:Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(H))/RAD,az:((Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi))/RAD+180)%360+360)%360};
}
const sunCache={};
function sunDay(s){
  if(s.lat==null||s.lng==null||!pd(s.date))return null;
  const key=s.date+s.lat+','+s.lng;if(sunCache[key])return sunCache[key];
  const b=pd(s.date),cls=a=>a<-8?'night':a<-4?'blue':a<6?'gold':'day';
  const runs=[];let rise=null,set=null,prev=null;
  for(let m=0;m<=1440;m+=2){
    const a=sunPos(new Date(b.getFullYear(),b.getMonth(),b.getDate(),0,m),s.lat,s.lng).alt,k=cls(a);
    if(prev!=null){if(prev<-0.833&&a>=-0.833&&rise==null)rise=m;if(prev>=-0.833&&a<-0.833)set=m}
    const last=runs[runs.length-1];if(last&&last.k===k)last.b=m;else runs.push({k,a:m,b:m});prev=a;
  }
  return sunCache[key]={runs,rise,set,gold:runs.filter(r=>r.k==='gold'&&r.a>0&&r.b<1440),blue:runs.filter(r=>r.k==='blue'&&r.a>0&&r.b<1440)};
}
const eveGold=sd=>sd&&(sd.gold.filter(r=>r.a>=720).pop()||sd.gold[sd.gold.length-1]);
function sunAt(s,mins){const b=pd(s.date);if(!b||s.lat==null)return null;return sunPos(new Date(b.getFullYear(),b.getMonth(),b.getDate(),0,mins),s.lat,s.lng)}
const tmin=t=>/^\d\d:\d\d$/.test(t||'')?(+t.slice(0,2))*60+(+t.slice(3)):null;
const phaseAt=(sd,m)=>sd&&m!=null?(sd.runs.find(r=>m>=r.a&&m<=r.b)||{}).k:null;
const statL=st=>(STAT.find(x=>x[0]===st)||STAT[0])[1];
const whenTxt=s=>pd(s.date)?`${rel(s.date)} · ${fDate(s.date)}${s.time?' · '+esc(s.time):''}`:'Ohne Datum';
const PH={night:['Dunkel','var(--night)'],blue:['Blaue Stunde','var(--blue)'],gold:['Golden Hour','var(--gold)'],day:['Tag','var(--day)']};

/* ---------- Wetter (Open-Meteo) ---------- */
// Es gehen nur auf zwei Stellen gerundete Koordinaten raus (rund 1 km), sonst nichts.
const WXK='shoot-planer-wetter',wxTry={};let WX={};try{WX=JSON.parse(localStorage.getItem(WXK))||{}}catch{}
const wxDays=s=>{const d=pd(s.date);return d?Math.round((d-pd(today()))/864e5):null};
async function wxLoad(k){
  const[la,ln]=k.split(','),c=new AbortController(),t=setTimeout(()=>c.abort(),12000);
  try{
    const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'auto';
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${ln}&hourly=cloud_cover,cloud_cover_low,precipitation_probability,temperature_2m&forecast_days=16&timezone=${encodeURIComponent(tz)}`,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)throw 0;const h=(await r.json()).hourly;if(!Array.isArray(h?.time))throw 0;const d={};
    h.time.forEach((x,i)=>{if(h.cloud_cover?.[i]==null)return;(d[x.slice(0,10)]??=[])[+x.slice(11,13)]=[h.cloud_cover[i],h.cloud_cover_low?.[i]??null,h.precipitation_probability?.[i]??null,h.temperature_2m?.[i]??null]});
    WX[k]={at:Date.now(),d};for(const o of Object.keys(WX))if(Date.now()-WX[o].at>3*864e5)delete WX[o];
    try{localStorage.setItem(WXK,JSON.stringify(WX))}catch{}
  }catch{wxTry[k].bad=true}finally{clearTimeout(t);wxTry[k].run=false}
  if(!S.sheet&&!S.run&&!S.cmp&&!document.activeElement?.matches('input,select,textarea'))render();else S.late=1;
}
function wx(s){
  const n=wxDays(s);if(s.lat==null||n==null||n<0||n>15)return null;
  const k=(+s.lat).toFixed(2)+','+(+s.lng).toFixed(2),c=WX[k],y=wxTry[k];
  if((!c||Date.now()-c.at>36e5)&&navigator.onLine&&!y?.run&&!(y&&Date.now()-y.at<3e5)){wxTry[k]={at:Date.now(),run:true};setTimeout(()=>wxLoad(k),0)}
  return{h:c?.d[s.date]||null,at:c?.at,run:!!wxTry[k]?.run};
}
const wxGold=(s,sd)=>{const st=tmin(s.time);return st!=null&&st<720?sd?.gold.find(r=>r.a<720)||eveGold(sd):eveGold(sd)};
const avg=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:null;
// Fasst die Golden Hour zusammen, ohne Golden Hour die drei Stunden ab Start.
function wxSum(s,sd){
  const w=wx(s);if(!w?.h)return null;const st=tmin(s.time),g=wxGold(s,sd),a=g?g.a:st??720,b=g?g.b:a+180;
  const hr=(x,y)=>{const l=[];for(let i=Math.floor(x/60);i<=Math.min(23,Math.floor(y/60));i++)if(w.h[i])l.push([i,...w.h[i]]);return l};
  const l=hr(a,b);if(!l.length)return null;const vals=(r,i)=>r.map(x=>x[i]).filter(v=>v!=null);
  const c=Math.round(avg(vals(l,1))),low=avg(vals(l,2))??c,t=avg(vals(l,4)),all=hr(Math.min(st??a,a),b),wet=all.filter(x=>x[3]!=null).sort((x,y)=>y[3]-x[3])[0];
  const name=g?'Golden Hour':'Ab '+mm(a);let v,good=1;
  if(c<=25)v=g?'Klarer Himmel, die Golden Hour sollte kommen.':'Klarer Himmel.';
  else if(low<35&&c>25)v=g?'Kaum tiefe Wolken, dafür welche weiter oben. Das kann richtig gut leuchten.':'Hohe Wolken, unten weitgehend frei.';
  else if(c<70)v=g?'Wechselhaft. Goldenes Licht ist möglich, aber nicht sicher.':'Wechselnd bewölkt.';
  else{good=0;v=g?'Eher grau, mit goldenem Licht würde ich nicht rechnen. Dafür weiches Licht und wenig harte Reflexe im Lack.':'Stark bewölkt, weiches Licht ohne harte Reflexe.'}
  return{name,c,t:t==null?null:Math.round(t),rain:wet?wet[3]:null,rainAt:wet?wet[0]:null,v,good,at:w.at};
}
const wxShort=z=>`${z.c} % Wolken${z.rain>=30?` · ${z.rain} % Regen`:''}${z.t!=null?` · ${z.t}°`:''}`;
function wxDay(s,sd){
  const n=wxDays(s);if(n==null||n<0||s.lat==null)return '';
  if(n>15){const d=pd(s.date);d.setDate(d.getDate()-15);return `<p class="hint">Eine Wettervorhersage gibt es ab ${d.getDate()}. ${MO[d.getMonth()]}, also gut zwei Wochen vorher.</p>`}
  const w=wx(s);if(!w.h)return `<p class="hint">${w.run?'Wetter lädt…':!navigator.onLine?'Für das Wetter brauchst du einmal Internet.':w.at?'Für diesen Tag gibt es noch keine Vorhersage.':'Das Wetter ist gerade nicht erreichbar.'}</p>`;
  const z=wxSum(s,sd),old=Date.now()-w.at>3*36e5;
  return `<div class="wx"><div class="edit-h" style="margin:0"><span>Wolken und Regen</span><b>${z?`${z.name} ${wxShort(z)}`:''}</b></div>
  <div class="wxb" role="img" aria-label="Wolken und Regen über den Tag">${Array.from({length:24},(_,i)=>{const h=w.h[i];return `<div>${h?`<i style="height:${h[0]}%"></i>${h[2]>=30?`<u style="height:${h[2]}%"></u>`:''}`:''}</div>`}).join('')}</div>
  <div class="lgd"><span><i style="background:#7d838b"></i>Wolken</span><span><i style="background:#5bb0ff"></i>Regen ab 30 %</span></div>
  ${z?`<p class="dmsg ${z.good?'':'w'}" style="margin:0"><b>${z.v}</b>${z.rain>=30?` Regenrisiko ${z.rain} % gegen ${z.rainAt} Uhr.`:''}</p>`:''}
  <p class="hint" style="font-size:13px">${n>5?'So weit im Voraus ist das nur eine grobe Richtung. ':''}${old?`Stand ${new Date(w.at).toLocaleString('de-DE',{weekday:'short',hour:'2-digit',minute:'2-digit'})}. `:''}Wetter: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></p></div>`;
}

function parseLL(s){
  if(!s)return null;try{s=decodeURIComponent(s)}catch{}
  const dms=s.match(/(\d+)°\s*(\d+)['′]\s*([\d.]+)["″]?\s*([NS])[,\s]+(\d+)°\s*(\d+)['′]\s*([\d.]+)["″]?\s*([EOW])/i);
  if(dms){const a=(+dms[1]+dms[2]/60+dms[3]/3600)*(/s/i.test(dms[4])?-1:1),b=(+dms[5]+dms[6]/60+dms[7]/3600)*(/w/i.test(dms[8])?-1:1);return[a,b]}
  const m=s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||s.match(/[?&](?:q|ll|query|destination|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/)||s.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if(!m)return null;const a=+m[1],b=+m[2];if(Math.abs(a)>90||Math.abs(b)>180)return null;return[a,b];
}
const mapsUrl=s=>s.lat!=null?`https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`:(s.place?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.place):'');

/* ---------- state ---------- */
const S={shoots:{},shots:{},ideas:{},spots:{},got:{},db:null,assets:null,dbs:'wait',pending:0,route:{v:'home'},tab:'shots',sel:null,pv:null,pw:{},drag:null,dirty:0,sheet:null,ifl:'all',itag:null};
const q={};
const shotsOf=id=>Object.values(S.shots).filter(x=>x.shootId===id).sort((a,b)=>(a.o??0)-(b.o??0)||(a.created||0)-(b.created||0));
const ideasOf=id=>Object.values(S.ideas).filter(x=>x.shootId===id).sort((a,b)=>(b.created||0)-(a.created||0));
const loaded=()=>S.dbs==='none'||S.dbs==='err'||(S.got.shoots&&S.got.shots&&S.got.ideas&&S.got.spots);

/* ---------- db ---------- */
const hasData=()=>Object.keys(S.shoots).length+Object.keys(S.ideas).length+Object.keys(S.spots).length>0;
const backupDue=()=>hasData()&&Date.now()-Store.lastBackup>14*864e5;
function syncUI(){
  const el=$('#sync'),err=S.dbs==='err'||S.werr;
  el.className='sync '+(err?'off':S.dbs==='ok'&&backupDue()?'busy':'');el.lastElementChild.textContent=err?'Speicherfehler':'Backup';
}
function write(col,id,fn){
  const k=col+'/'+id;S.pending++;syncUI();
  const run=()=>S.db?fn(S.db.collection(col).doc(id)).then(()=>{S.werr=0},e=>{S.werr=1;toast('Nicht gespeichert: '+(e?.name==='QuotaExceededError'?'Der Speicher auf dem Handy ist voll.':e?.message||'Fehler'))}):Promise.resolve();
  return q[k]=(q[k]||Promise.resolve()).then(run).finally(()=>{S.pending--;syncUI()});
}
const clean=o=>JSON.parse(JSON.stringify(o));
function put(col,obj){const id=obj.id,data=clean({...obj});delete data.id;S[col][id]={...data,id};render();return write(col,id,r=>r.set(data))}
function patch(col,id,p){const cur=S[col][id];if(!cur)return;S[col][id]={...cur,...clean(p)};render();return write(col,id,r=>r.update(clean(p)))}
function del(col,id){delete S[col][id];render();return write(col,id,r=>r.delete())}

function initDb(keep){
  const timer=setTimeout(()=>{if(S.dbs==='wait'){S.dbs='slow';render()}},10000);
  Store.init(keep).then(()=>{
    S.db=Store.db;S.assets=Store.assets;
    for(const c of['shoots','shots','ideas','spots'])S.db.collection(c).onSnapshot(snap=>{
      const m={};snap.docs.forEach(d=>{m[d.id]={...d.data(),id:d.id}});S[c]=m;S.got[c]=1;
      if(loaded()){clearTimeout(timer);S.dbs='ok'}syncUI();render();
    });
  }).catch(()=>{clearTimeout(timer);S.dbs='err';syncUI();render()});
}

/* ---------- toast & undo ---------- */
let tT;
function toast(t,undo,label){
  const el=$('#toast');$('#toastT').textContent=t;const b=$('#toastB');b.style.display=undo?'':'none';b.textContent=label||'Rückgängig';
  b.onclick=()=>{el.classList.remove('on');undo&&undo()};el.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>el.classList.remove('on'),label?20000:undo?6000:4000);
}

/* ---------- routing ---------- */
function readRoute(){
  const h=location.hash.slice(1);let m;
  if(h==='ideen')S.route={v:'ideas'};
  else if(h==='spots')S.route={v:'spots'};
  else if(m=h.match(/^s-([a-z0-9]+)(?:-(shots|set|ablauf|refs))?$/)){if(S.route.id!==m[1]){S.sel=null;S.info=false;if(S.route.id)S.tab='shots'}S.route={v:'shoot',id:m[1]};if(m[2])S.tab=m[2]}
  else S.route={v:'home'};
}
const go=h=>{if(location.hash==='#'+h){readRoute();render()}else location.hash=h};

/* ---------- plan model ---------- */
const defCar=()=>({id:'car',t:'car',x:0,y:0,r:-90,L:4.6,W:1.85});
const planOf=s=>S.pw[s.id]||s.plan||{north:0,items:[defCar()]};
const northOf=s=>S.cmp?.sid===s.id?S.cmp.n:planOf(s).north||0;
const sunMin=s=>S.sunT?.sid===s.id?S.sunT.m:tmin(s.time)??720;
function workPlan(s){if(!S.pw[s.id])S.pw[s.id]=structuredClone(planOf(s));return S.pw[s.id]}
async function savePlan(s){const p=S.pw[s.id];if(!p)return;const cur=S.shoots[s.id];if(!cur)return;S.shoots[s.id]={...cur,plan:clean(p)};await write('shoots',s.id,r=>r.update({plan:clean(p)}));if(S.pw[s.id]===p&&!S.drag)delete S.pw[s.id]}
const carOf=p=>p.items.find(i=>i.t==='car')||defCar();
function spec(it){const sh=it.shotId&&S.shots[it.shotId],x=sh||it;return{cam:x.cam||'p3',feq:x.feq||20,fmt:x.fmt||'9:16',lens:lensOf(x),foto:isF(x),shot:sh||null}}
function corners(c){const L=c.L||4.6,W=c.W||1.85,co=Math.cos(c.r*RAD),si=Math.sin(c.r*RAD);return[[L/2,W/2],[L/2,-W/2],[-L/2,-W/2],[-L/2,W/2]].map(([x,y])=>[c.x+x*co-y*si,c.y+x*si+y*co])}
function frame(cam,car,sp){
  const f=fov(sp)*RAD;let mn=1e9,mx=-1e9,behind=false;
  for(const[x,y]of corners(car)){let a=Math.atan2(y-cam.y,x-cam.x)-cam.r*RAD;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>Math.PI/2)behind=true;mn=Math.min(mn,a);mx=Math.max(mx,a)}
  return{d:Math.hypot(car.x-cam.x,car.y-cam.y),fill:(mx-mn)/f,inside:!behind&&mn>=-f/2&&mx<=f/2,vis:!behind&&mx>-f/2&&mn<f/2,f,width:2*Math.hypot(car.x-cam.x,car.y-cam.y)*Math.tan(f/2)};
}
function camLabel(s,it,p){if(it.shotId){const i=shotsOf(s.id).findIndex(x=>x.id===it.shotId);if(i>=0)return String(i+1)}const cams=p.items.filter(x=>x.t==='cam');return 'K'+(cams.indexOf(it)+1)}

/* ---------- plan drawing ---------- */
function carSVG(c,color,sel,u){
  const L=c.L||4.6,W=c.W||1.85,gl='#1b252c',light=['#e8e8e4','#e0b322','#a9adb2'].includes(color);
  let w='';for(const sx of[-1,1])for(const sy of[-1,1])w+=`<rect x="${sx*(L/2-0.8)-0.34}" y="${sy>0?W/2-0.2:-W/2-0.05}" width=".68" height=".25" rx=".06" fill="#090909"/>`;
  const tr=(x1,h1,x2,h2)=>`M${x1} ${-W*h1}L${x2} ${-W*h2}L${x2} ${W*h2}L${x1} ${W*h1}Z`;
  return `<g transform="translate(${c.x} ${c.y}) rotate(${c.r})" data-k="item:${c.id}">
  <rect x="${-L/2+0.14}" y="${-W/2+0.22}" width="${L}" height="${W}" rx=".55" fill="#000" opacity=".45"/>${w}
  <rect x="${-L/2}" y="${-W/2}" width="${L}" height="${W}" rx=".5" fill="${color}" stroke="${light?'#00000055':'#ffffff40'}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
  <rect x="${-L/2+0.35}" y="${-W/2+0.07}" width="${L-0.7}" height=".1" rx=".05" fill="#fff" opacity="${light?.5:.22}"/>
  <path d="${tr(L*0.06,0.38,L*0.22,0.43)}" fill="${gl}"/>
  <rect x="${-L*0.22}" y="${-W*0.38}" width="${L*0.28}" height="${W*0.76}" rx=".12" fill="#000" opacity=".16"/>
  <path d="${tr(-L*0.22,0.38,-L*0.33,0.35)}" fill="${gl}"/>
  <ellipse cx="${L*0.17}" cy="${-W/2-0.1}" rx=".1" ry=".14" fill="${color}"/><ellipse cx="${L*0.17}" cy="${W/2+0.1}" rx=".1" ry=".14" fill="${color}"/>
  <rect x="${L/2-0.16}" y="${-W/2+0.16}" width=".1" height=".36" rx=".04" fill="#f6f3e6"/><rect x="${L/2-0.16}" y="${W/2-0.52}" width=".1" height=".36" rx=".04" fill="#f6f3e6"/>
  <rect x="${-L/2+0.04}" y="${-W/2+0.14}" width=".1" height=".42" rx=".04" fill="#ff3d2e"/><rect x="${-L/2+0.04}" y="${W/2-0.56}" width=".1" height=".42" rx=".04" fill="#ff3d2e"/>
  ${sel?`<rect x="${-L/2-0.18}" y="${-W/2-0.18}" width="${L+0.36}" height="${W+0.36}" rx=".6" fill="none" stroke="#ff3d2e" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/>`:''}
  </g>`;
}
function arrowHead(x,y,a,u,col){return `<path transform="translate(${x} ${y}) rotate(${a/RAD}) scale(${u})" d="M0 0L-11 -6L-11 6Z" fill="${col}"/>`}
// Rückt die Sonne auf ihrer Linie näher ans Auto, wenn sie sonst aus dem Bild fiele. Die Richtung bleibt.
function sunR(o,c,dx,dy,R){const[x,y,w,h]=o.vb,m=44*o.u,t=[dx>0?(x+w-m-c.x)/dx:dx<0?(x+m-c.x)/dx:R,dy>0?(y+h-m-c.y)/dy:dy<0?(y+m-c.y)/dy:R],k=Math.min(R,...t);return k>3?k:R}
function planSVG(s,o){
  const p=planOf(s),car=carOf(p),u=o.u,col=s.color||'#a9adb2';let defs='',g='',cones='',paths='',cams='',marks='',hd='';
  if(o.grid){const[x0,y0,w,h]=o.vb;for(let x=Math.floor(x0);x<=x0+w;x++)g+=`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0+h}" stroke="#fff" stroke-opacity="${x%5?0.045:0.1}" vector-effect="non-scaling-stroke"/>`;for(let y=Math.floor(y0);y<=y0+h;y++)g+=`<line x1="${x0}" y1="${y}" x2="${x0+w}" y2="${y}" stroke="#fff" stroke-opacity="${y%5?0.045:0.1}" vector-effect="non-scaling-stroke"/>`}
  // sun
  const sm=o.live?sunMin(s):tmin(s.time)??720,sun=sunAt(s,sm);
  if(sun){const a=((o.live?northOf(s):p.north||0)+sun.az)*RAD,R=o.vb?sunR(o,car,Math.sin(a),-Math.cos(a),Math.min(o.vb[2],o.vb[3])*(o.grid&&!o.fit?0.42:0.36)):9,sx=car.x+Math.sin(a)*R,sy=car.y-Math.cos(a)*R,up=sun.alt>0;
    g+=`<line x1="${sx}" y1="${sy}" x2="${car.x}" y2="${car.y}" stroke="#e9a83b" stroke-opacity="${up?.5:.2}" stroke-dasharray="4 6" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    <g transform="translate(${sx} ${sy}) scale(${u})" opacity="${up?1:.45}"><circle r="11" fill="#e9a83b"/>${[0,45,90,135,180,225,270,315].map(d=>`<line x1="${Math.cos(d*RAD)*15}" y1="${Math.sin(d*RAD)*15}" x2="${Math.cos(d*RAD)*20}" y2="${Math.sin(d*RAD)*20}" stroke="#e9a83b" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
    <text y="38" text-anchor="middle" fill="#e9a83b" font-size="13" font-weight="700">${mm(sm)} · ${nf(sun.alt,0)}°</text></g>`}
  for(const it of p.items){
    const sel=o.sel===it.id;
    if(it.t==='cam'){
      const sp=spec(it),f=fov(sp)*RAD,fr=frame(it,car,sp),D=clamp(fr.d+3,5,45),r=it.r*RAD,x1=it.x+Math.cos(r-f/2)*D,y1=it.y+Math.sin(r-f/2)*D,x2=it.x+Math.cos(r+f/2)*D,y2=it.y+Math.sin(r+f/2)*D;
      const gid='g'+it.id;defs+=`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${it.x}" cy="${it.y}" r="${D}"><stop offset="0" stop-color="#ff3d2e" stop-opacity="${sel?.45:.3}"/><stop offset="1" stop-color="#ff3d2e" stop-opacity="0"/></radialGradient>`;
      cones+=`<path d="M${it.x} ${it.y}L${x1} ${y1}A${D} ${D} 0 0 1 ${x2} ${y2}Z" fill="url(#${gid})"/><path d="M${x1} ${y1}L${it.x} ${it.y}L${x2} ${y2}" fill="none" stroke="#ff3d2e" stroke-opacity="${sel?.8:.4}" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
      if(it.path==='line'&&it.ex!=null){const a=Math.atan2(it.ey-it.y,it.ex-it.x);paths+=`<line x1="${it.x}" y1="${it.y}" x2="${it.ex}" y2="${it.ey}" stroke="#efeee9" stroke-width="2" stroke-dasharray="7 6" vector-effect="non-scaling-stroke"/>${arrowHead(it.ex,it.ey,a,u,'#efeee9')}`;if(sel)hd+=`<g data-k="end:${it.id}"><circle cx="${it.ex}" cy="${it.ey}" r="${24*u}" fill="transparent"/><circle cx="${it.ex}" cy="${it.ey}" r="${9*u}" fill="#0f1011" stroke="#efeee9" stroke-width="2" vector-effect="non-scaling-stroke"/></g>`}
      if(it.path==='orbit'){const R=Math.max(fr.d,.5),a0=Math.atan2(it.y-car.y,it.x-car.x),sw=(it.sweep??90)*RAD,a1=a0+sw,ex=car.x+Math.cos(a1)*R,ey=car.y+Math.sin(a1)*R;paths+=`<path d="M${it.x} ${it.y}A${R} ${R} 0 ${Math.abs(sw)>Math.PI?1:0} ${sw>0?1:0} ${ex} ${ey}" fill="none" stroke="#efeee9" stroke-width="2" stroke-dasharray="7 6" vector-effect="non-scaling-stroke"/>${arrowHead(ex,ey,a1+(sw>0?Math.PI/2:-Math.PI/2),u,'#efeee9')}`}
      const lb=camLabel(s,it,p);
      cams+=`<g data-k="item:${it.id}"><circle cx="${it.x}" cy="${it.y}" r="${26*u}" fill="transparent"/><g transform="translate(${it.x} ${it.y}) rotate(${it.r}) scale(${u})"><rect x="-10" y="-8" width="15" height="16" rx="3" fill="${sel?'#ff3d2e':'#efeee9'}"/><path d="M5 -5L12 -8V8L5 5Z" fill="${sel?'#ff3d2e':'#efeee9'}"/></g>
      <g transform="translate(${it.x-Math.cos(r)*24*u} ${it.y-Math.sin(r)*24*u}) scale(${u})"><circle r="11" fill="${sel?'#efeee9':'#ff3d2e'}"/><text y="4.5" text-anchor="middle" font-size="${lb.length>1?11:13}" font-weight="800" fill="${sel?'#111':'#fff'}">${esc(lb)}</text></g></g>`;
      if(sel)hd+=rotHandle(it,48*u,u);
    }else if(it.t==='mark'){
      const k=it.kind||'person';const shape=k==='cone'?'<path d="M0 -9L8 7H-8Z" fill="#ff8a3d"/>':k==='pin'?'<circle r="6" fill="#efeee9"/>':'<circle r="8" fill="#5bb0ff"/><circle r="3.5" fill="#0f1011" opacity=".5"/>';
      marks+=`<g data-k="item:${it.id}"><circle cx="${it.x}" cy="${it.y}" r="${24*u}" fill="transparent"/><g transform="translate(${it.x} ${it.y}) scale(${u})">${sel?'<circle r="14" fill="none" stroke="#ff3d2e" stroke-width="2"/>':''}${shape}<text x="14" y="5" font-size="13" font-weight="650" fill="#efeee9" paint-order="stroke" stroke="#0f1011" stroke-width="4">${esc(it.label||'')}</text></g></g>`;
    }
  }
  const carSel=o.sel===car.id;if(carSel)hd+=rotHandle(car,(car.L||4.6)/2+40*u,u);
  return `<defs>${defs}</defs>${g}${cones}${carSVG(car,col,carSel,u)}${paths}${marks}${cams}${hd}`;
}
function rotHandle(it,d,u){const r=it.r*RAD,x=it.x+Math.cos(r)*d,y=it.y+Math.sin(r)*d;return `<line x1="${it.x}" y1="${it.y}" x2="${x}" y2="${y}" stroke="#ff3d2e" stroke-width="1.5" vector-effect="non-scaling-stroke"/><g data-k="rot:${it.id}"><circle cx="${x}" cy="${y}" r="${24*u}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${10*u}" fill="#ff3d2e" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/><path transform="translate(${x} ${y}) scale(${u})" d="M-4 -2A4.5 4.5 0 1 1 -2 4" fill="none" stroke="#fff" stroke-width="1.8"/></g>`}
function bbox(s){const p=planOf(s);let pts=[];for(const it of p.items){if(it.t==='car')pts.push(...corners(it));else{pts.push([it.x,it.y]);if(it.path==='line'&&it.ex!=null)pts.push([it.ex,it.ey])}}const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
function staticPlan(s,W=360,H=300){const[a,b,c,d]=bbox(s),m=3;let w=Math.max(c-a+2*m,10),h=Math.max(d-b+2*m,8);if(w/h<W/H)w=h*W/H;else h=w*H/W;const cx=(a+c)/2,cy=(b+d)/2,vb=[cx-w/2,cy-h/2,w,h];return `<svg viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet" aria-label="Set-Plan">${planSVG(s,{u:w/W,vb,grid:true,fit:true})}</svg>`}

/* ---------- views ---------- */
const LIGHT=[['','Egal'],['day','Tageslicht'],['gold','Golden Hour'],['blue','Blaue Stunde'],['night','Nacht']];
const lightL=k=>(LIGHT.find(x=>x[0]===k)||LIGHT[0])[1];
const secOf=t=>{const m=String(t??'').trim().match(/^(?:(\d+):)?(\d+(?:[.,]\d+)?)$/);return m?(+(m[1]||0))*60+parseFloat(m[2].replace(',','.')):null};
const punchy=x=>['Rolling','Tracking','Orbit','Reveal','Pull-out','Gimbal-Walk'].includes(x.move)||(+x.fps||0)>=100;
function dropInfo(s,l){
  const bpm=+s.bpm,d=secOf(s.drop);if(!bpm||d==null)return null;
  const beat=(d-(secOf(s.start)||0))*bpm/60;if(beat<0)return{before:true};
  let acc=0;for(const x of l){const b=+x.beats||0;if(!b)continue;if(beat<acc+b-1e-6)return{shot:x,beat,off:beat-acc,len:b,dist:Math.min(beat-acc,acc+b-beat)};acc+=b}
  return{after:true,beat,total:acc};
}
const sunTxt=sd=>sd?(sd.rise!=null||sd.set!=null?[sd.rise!=null?'Aufgang '+mm(sd.rise):'',sd.set!=null?'Untergang '+mm(sd.set):''].filter(Boolean).join(' · '):'Sonne geht nicht auf'):'';
function drehplan(s){
  const l=shotsOf(s.id);if(!l.some(x=>x.light))return null;
  const st=tmin(s.time),mo=st!=null&&st<720,order=mo?['night','blue','gold','day']:['day','gold','blue','night'],sd=sunDay(s);
  const win={};
  if(sd){
    const runs=sd.runs.filter(r=>mo?r.a<720:r.b>720),pick=k=>mo?runs.find(r=>r.k===k):runs.filter(r=>r.k===k).pop();
    const g=pick('gold'),b=pick('blue');if(g)win.gold=[g.a,g.b];if(b)win.blue=[b.a,b.b];
    if(mo){if(b)win.night=[null,b.a];const a=g?g.b:sd.rise;if(a!=null)win.day=[a,a+60]}
    else{if(b)win.night=[b.b,null];const e=g?g.a:sd.set;if(e!=null)win.day=[st!=null&&st<e?st:Math.max(e-60,0),e]}
  }
  return order.map(k=>({k,w:win[k],shots:l.filter(x=>(x.light||'day')===k)})).filter(g=>g.shots.length);
}
const winTxt=w=>!w?'':w[0]==null?'bis '+mm(w[1]):w[1]==null?'ab '+mm(w[0]):mm(w[0])+'–'+mm(w[1]);
function runList(sid){const s=S.shoots[sid],dp=s&&drehplan(s);return dp?dp.flatMap(g=>g.shots):shotsOf(sid)}
const camTxt=x=>isF(x)&&x.cam==='em10'?`${nf((+x.feq||50)/2)} mm · KB ${nf(+x.feq||50)} mm`:focalTxt(x.cam||'p3',x.feq||20);
const shotMeta=x=>isF(x)?['Foto',CAMS[x.cam||'p3'].s,camTxt(x),x.fmt||'4:5',apTxt(x),x.ss,x.angle,x.size,x.light?lightL(x.light):''].filter(Boolean):[CAMS[x.cam||'p3'].s,focalTxt(x.cam||'p3',x.feq||20),x.fmt||'9:16',(x.fps||30)+' fps'+slow(x.fps||30),x.angle,x.size,x.move,x.beats?x.beats+(x.beats==1?' Beat':' Beats'):'',x.light?lightL(x.light):''].filter(Boolean);
function progress(s){const l=shotsOf(s.id);return[l.filter(x=>x.done).length,l.length]}
function bannerH(){
  if(S.dbs==='none')return '';
  if(S.dbs==='err')return `<div class="banner">Der Speicher auf diesem Gerät lässt sich nicht öffnen. Schließ die App ganz und starte sie neu, bevor du weiter planst. Im privaten Modus von Safari geht Speichern nicht.</div>`;
  if(S.dbs==='slow')return `<div class="banner">Das Laden dauert ungewöhnlich lange. Schließ die App und starte sie neu, falls gleich nichts kommt.</div>`;
  return '';
}
const isNow=s=>{if((s.status||'geplant')!=='geplant')return false;if(s.date===today())return true;const y=new Date();if(y.getHours()>=5||(tmin(s.time)??0)<1080)return false;y.setDate(y.getDate()-1);return s.date===y.getFullYear()+'-'+p2(y.getMonth()+1)+'-'+p2(y.getDate())};
const setBtn=s=>{const o=shotsOf(s.id).filter(x=>!x.done).length;return `<button class="btn pri wide go-set" data-a="startRun" data-id="${esc(s.id)}">${I('M8 5v14l11-7z')}Am Set · ${o?o+' offen':'alles im Kasten'}</button>`};
function vHome(){
  const all=Object.values(S.shoots),t=today();
  if(!all.length)return `<section class="empty">${emptyCar()}<h2>Leg dein erstes Shooting an</h2><p>Auto, Spot, Song, fertig. Shots, Set-Plan und Ablauf kommen danach.</p><button class="btn pri" data-a="newShoot">${I(IC.plus)}Neues Shooting</button></section>`;
  const up=all.filter(s=>(s.date||'9999')>=t&&s.status!=='gepostet').sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  const hero=all.filter(isNow).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))[0]||up[0]||all.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
  const rest=all.filter(s=>s!==hero).sort((a,b)=>{const fa=(a.date||'9999')>=t,fb=(b.date||'9999')>=t;return fa!==fb?(fa?-1:1):fa?(a.date||'9999').localeCompare(b.date||'9999'):(b.date||'').localeCompare(a.date||'')});
  const sd=sunDay(hero),g=eveGold(sd),wz=wxSum(hero,sd),[dn,tot]=progress(hero);
  return `${isNow(hero)&&tot?setBtn(hero):''}<a class="hero" href="#s-${esc(hero.id)}"><div class="pl">${staticPlan(hero,420,320)}</div><div class="tx"><p class="when">${whenTxt(hero)}</p><h1>${esc(hero.title||'Ohne Titel')}</h1>${hero.place?`<p class="where">${esc(hero.place)}</p>`:''}
  <div class="facts"><span class="fact">${tot?`${dn}/${tot} Shots im Kasten`:'Noch keine Shots'}</span>${sd?`<span class="fact">${sunTxt(sd)}</span>`:''}${g?`<span class="fact"><i class="d" style="background:var(--gold)"></i>Golden Hour ${mm(g.a)}–${mm(g.b)}</span>`:''}${wz?`<span class="fact">${wxShort(wz)}</span>`:''}${hero.song?`<span class="fact">${esc(hero.song)}${hero.bpm?' · '+esc(hero.bpm)+' BPM':''}</span>`:''}</div></div></a>
  <div class="sec"><h2>Alle Shootings</h2><button class="btn" data-a="newShoot">${I(IC.plus)}Neu</button></div>
  <div class="list">${rest.length?rest.map(s=>{const d=pd(s.date),[a,b]=progress(s),st=s.status||'geplant';return `<a class="srow" href="#s-${esc(s.id)}"><div class="date">${d?`<b>${d.getDate()}</b><span>${MO[d.getMonth()]} ${String(d.getFullYear()).slice(2)}</span>`:'<b>–</b><span>offen</span>'}</div><div><h3>${esc(s.title||'Ohne Titel')}</h3><p>${esc(s.place||'Kein Ort')} · ${b?a+'/'+b+' Shots':'keine Shots'}${(()=>{const z=sunDay(s);return z&&z.set!=null?' · Untergang '+mm(z.set):''})()}</p></div><span class="st ${st}">${statL(st)}</span></a>`}).join(''):'<p class="hint">Sonst nichts geplant.</p>'}</div>`;
}
function emptyCar(){const s={id:'x',color:'#c4231c',plan:{north:0,items:[{id:'car',t:'car',x:0,y:0,r:-20,L:4.6,W:1.85},{id:'c1',t:'cam',x:-4.2,y:3.4,r:-35,cam:'p3',feq:20,fmt:'9:16',path:'orbit',sweep:70},{id:'c2',t:'cam',x:4.6,y:-1.2,r:175,cam:'em10',feq:50,fmt:'9:16'}]}};const[a,b,c,d]=bbox(s),w=c-a+6,h=w*0.62;return `<svg class="big" viewBox="${(a+c)/2-w/2} ${(b+d)/2-h/2} ${w} ${h}" aria-hidden="true">${planSVG(s,{u:w/320})}</svg>`}

function vShoot(s){
  const st=s.status||'geplant',sd=sunDay(s),g=eveGold(sd),wz=wxSum(s,sd),mu=mapsUrl(s);
  const tabs=[['shots','Shots'],['set','Set'],['ablauf','Ablauf'],['refs','Moodboard']];
  let body='';
  if(S.tab==='set')body=vSet(s);else if(S.tab==='ablauf')body=vAblauf(s,sd);else if(S.tab==='refs')body=vRefs(s);else body=vShots(s);
  const sum=[g?`Golden Hour ${mm(g.a)}–${mm(g.b)}`:s.lat==null?'Ort fehlt':'',wz?`${wz.c} % Wolken${wz.rain>=30?', '+wz.rain+' % Regen':''}`:''].filter(Boolean);
  return `<div class="sh-top"><button class="back" data-go="shoots">${I(IC.back)}Shootings</button><label class="stsel ${st}"><select id="p-status" aria-label="Status">${STAT.map(([v,l])=>`<option value="${v}" ${v===st?'selected':''}>${l}</option>`).join('')}</select>${I(IC.down)}</label><button class="btn ic ghost" data-a="editShoot" aria-label="Shooting bearbeiten">${I(IC.pen)}</button></div>
  <h1 class="sh-t">${esc(s.title||'Ohne Titel')}</h1>
  <button class="sumr" data-a="info" aria-expanded="${!!S.info}"><span><b>${whenTxt(s)}</b>${sum.length?`<em>${sum.join(' · ')}</em>`:''}</span><i>${S.info?'Weniger':'Mehr'}${I(S.info?IC.up:IC.down)}</i></button>
  ${S.info?`  <div class="strip">
   ${safe(mu)?`<a class="cell" href="${esc(mu)}" target="_blank" rel="noopener"><small>Ort</small><b>${esc(s.place||(s.lat!=null?nf(s.lat,4)+', '+nf(s.lng,4):'Karte'))}</b></a>`:`<button class="cell" data-a="editShoot"><small>Ort</small><b>Kein Ort</b></button>`}
   ${s.song?(safe(s.songLink)?`<a class="cell" href="${esc(s.songLink)}" target="_blank" rel="noopener"><small>Song${s.bpm?' · '+esc(s.bpm)+' BPM':''}</small><b>${esc(s.song)}${s.artist?' – '+esc(s.artist):''}</b></a>`:`<div class="cell"><small>Song${s.bpm?' · '+esc(s.bpm)+' BPM':''}</small><b>${esc(s.song)}${s.artist?' – '+esc(s.artist):''}</b></div>`):`<button class="cell" data-a="editShoot"><small>Song</small><b>Noch kein Song</b></button>`}
   ${sd?`<div class="cell"><small>Sonne</small><b>${sunTxt(sd)}</b></div>`:`<button class="cell" data-a="editShoot"><small>Sonne</small><b>${s.lat==null?'Koordinaten eintragen':'Datum eintragen'}</b></button>`}
   ${g?`<div class="cell"><small>Golden Hour</small><b>${mm(g.a)}–${mm(g.b)}</b></div>`:''}
   ${wz?`<button class="cell" style="grid-column:1/-1" data-a="tab" data-v="ablauf"><small>Wetter ${wz.name==='Golden Hour'?'zur Golden Hour':wz.name.toLowerCase()}</small><b>${wxShort(wz)}</b></button>`:''}
  </div>
  ${s.notes?`<p class="note" style="margin:-4px 0 14px;white-space:pre-wrap">${esc(s.notes)}</p>`:''}
  <div class="row" style="margin-bottom:14px"><button class="btn" data-a="editShoot">${I(IC.pen)}Bearbeiten</button><button class="btn" data-a="dupShoot">${I(IC.copy)}Duplizieren</button></div>`:''}
  <div class="tabs" role="group">${tabs.map(([k,l])=>`<button data-a="tab" data-v="${k}" aria-pressed="${S.tab===k}">${l}</button>`).join('')}</div>
  ${body}`;
}
function vShots(s){
  const l=shotsOf(s.id),bpm=+s.bpm||0,tb=l.reduce((a,x)=>a+(+x.beats||0),0);
  let ed='';
  const di=l.length&&tb?dropInfo(s,l):null;
  if(l.length&&tb){const sec=bpm?tb*60/bpm:0;
    let mk='',msg='';
    if(di&&!di.before&&!di.after){const pc=di.beat/tb*100,n=l.indexOf(di.shot)+1;mk=`<i class="drop ${pc>75?'r':''}" style="left:${pc}%"><b>Drop</b></i>`;
      const cut=di.dist<0.25?'Schnitt sitzt auf dem Drop.':`Drop liegt mitten in Shot ${n}, der nächste Schnitt ist ${nf(di.dist)} ${di.dist===1?'Beat':'Beats'} daneben.`;
      msg=`<p class="dmsg ${punchy(di.shot)&&di.dist<0.25?'':'w'}"><b>Drop auf Shot ${n}: ${esc(di.shot.title||'Shot')}.</b> ${cut}${punchy(di.shot)?'':' Der Shot ist eher ruhig. Auf den Drop gehört was mit Wumms: Rolling, Vorbeifahrt, Reveal oder Slow-Mo.'}</p>`}
    else if(di&&di.after)msg=`<p class="dmsg w"><b>Der Drop kommt erst nach deinem Edit.</b> Dein Edit ist ${nf(tb*60/bpm)} s lang, der Drop liegt ${nf(di.beat*60/bpm)} s nach dem Start. Mehr Beats einplanen oder später im Song starten.</p>`;
    else if(di&&di.before)msg=`<p class="dmsg w"><b>Der Drop liegt vor dem Start deines Edits.</b> Prüf „Edit startet bei“ im Shooting.</p>`;
    else if(bpm&&!s.drop)msg='<p class="dmsg">Trag beim Shooting ein, wann der Drop kommt. Dann siehst du, welcher Shot drauf landet.</p>';
    ed=`<div class="edit"><div class="edit-h"><span>Edit-Struktur</span><b>${tb} Beats${bpm?` · ${nf(sec)} s bei ${esc(bpm)} BPM`:''}</b></div><div class="barw"><div class="bar">${l.filter(x=>+x.beats).map(x=>`<div class="${x.done?'dn':''}" style="flex:${+x.beats}" title="${esc(x.title)}">${l.indexOf(x)+1}</div>`).join('')}</div>${mk}</div>${msg}${!bpm?'<p class="hint" style="margin-top:8px">Trag beim Shooting die BPM vom Song ein, dann siehst du die Länge in Sekunden.</p>':''}</div>`}
  if(l.length)ed=setBtn(s)+ed;
  const items=l.map((x,i)=>{const idea=x.ideaId&&S.ideas[x.ideaId];return `<article class="shot ${x.done?'done':''}"><button class="chk" data-a="toggleShot" data-id="${esc(x.id)}" aria-label="Erledigt" aria-pressed="${!!x.done}">${I(IC.check)}</button>
  <button class="shb" data-a="editShot" data-id="${esc(x.id)}"><span class="t"><span class="num">${i+1}</span><h3>${esc(x.title||'Shot ohne Titel')}</h3></span><span class="tags">${di&&di.shot===x?'<span class="tag dr">Drop</span>':''}${shotMeta(x).map((t,j)=>`<span class="tag ${j<2?'k':''}">${esc(t)}</span>`).join('')}</span>${x.note?`<span class="note">${esc(x.note)}</span>`:''}</button>
  ${idea?`<button class="thumb" data-a="editIdea" data-id="${esc(idea.id)}" aria-label="Referenz">${media(idea,'thumb')||I(IC.ext)}</button>`:'<span></span>'}
  <button class="inpl" data-a="inPlan" data-id="${esc(x.id)}">${I('M12 3v4M12 17v4M3 12h4M17 12h4M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z')}${camFor(x)?'Im Plan zeigen':'Im Plan platzieren'}</button>
  </article>`}).join('');
  return `${ed}<div class="list">${items||'<p class="hint">Noch keine Shots. Leg los oder übernimm eine Idee aus deinem Moodboard.</p>'}</div><div style="margin-top:12px" class="row"><button class="btn pri" data-a="newShot">${I(IC.plus)}Shot hinzufügen</button></div>`;
}
function sunLbl(s,m){const sun=sunAt(s,m),k=phaseAt(sunDay(s),m),[n,c]=PH[k]||['',''];return `<b>${mm(m)}</b><span>${sun.alt>-0.8?`Sonne ${nf(Math.max(0,sun.alt),0)}° hoch`:'Sonne ist weg'}</span><em style="color:${k==='night'?'var(--mut)':c}">${n}</em>`}
function sunCtl(s){
  const sd=sunDay(s);if(!sd)return '';const st=tmin(s.time),m=sunMin(s),ex=st==null?[]:[st];
  const lo=Math.floor(Math.max(0,Math.min(sd.rise==null?0:sd.rise-60,...ex))/5)*5,hi=Math.ceil(Math.min(1435,Math.max(sd.set==null?1435:sd.set+60,...ex))/5)*5;
  const bar=sd.runs.map((r,i)=>[Math.max(r.a,lo),Math.min(sd.runs[i+1]?.a??1440,hi),r.k]).filter(r=>r[1]>r[0]);
  return `<div class="sunc"><div class="sunl" id="sunl">${sunLbl(s,m)}</div><input type="range" id="p-sun" data-r="sun" min="${lo}" max="${hi}" step="5" value="${m}" aria-label="Uhrzeit für den Sonnenstand"><div class="sunb">${bar.map(([a,b,k])=>`<i style="flex:${b-a};background:${PH[k][1]}"></i>`).join('')}</div></div>`;
}
function vSet(s){
  const cm=S.cmp?.sid===s.id;
  return `<div class="plan${cm?' cm':''}"><svg id="plan" aria-label="Set-Grundriss, von oben"></svg>
  <div class="ov compass" aria-label="Norden"><svg viewBox="-15 -15 30 30" style="transform:rotate(${northOf(s)}deg)"><path d="M0 -12L5 3H-5Z" fill="#ff3d2e"/><path d="M0 12L5 3H-5Z" fill="#70747a"/></svg></div>
  <div class="ov z"><button data-a="zoom" data-v="in" aria-label="Vergrößern">${I(IC.plus)}</button><button data-a="zoom" data-v="out" aria-label="Verkleinern">${I(IC.minus)}</button><button data-a="zoom" data-v="fit" aria-label="Alles zeigen">${I(IC.fit)}</button></div>
  <div class="ov scale" id="scale"></div></div>
  ${cm?'':sunCtl(s)}
  <div class="ptools"${cm?' hidden':''}><button class="btn" data-a="addCam">${I(IC.plus)}Kamera</button><button class="btn" data-a="addMark">${I(IC.plus)}Marker</button></div>
  <div id="panel">${panelH(s)}</div>`;
}
function chips(f,opts,cur,attr='pset'){return `<div class="chips">${opts.map(([v,l])=>`<button class="chip" data-a="${attr}" data-f="${f}" data-v="${esc(v)}" aria-pressed="${String(cur)===String(v)}">${esc(l)}</button>`).join('')}</div>`}
const lensOf=x=>x.lens||((+x.feq||50)===50?'p25':'kit');
function focalCtl(cam,feq,attr,rid,lens,foto){
  if(cam==='p3')return chips('feq',CAMS.p3.z.filter(z=>!foto||z[0]<=40).map(([v,l])=>[v,`${l} · ${v} mm`]),feq,attr);
  const L=CAMS.em10.lenses[lens]||CAMS.em10.lenses.p25,lc=chips('lens',Object.entries(CAMS.em10.lenses).map(([k,v])=>[k,v.n]),lens,attr);
  if(L.min===L.max)return lc+'<small>Festbrennweite, ≙ 50 mm KB. Enger geht nur durch näher ran. Dafür viel Unschärfe im Hintergrund bei f/1.8.</small>';
  return lc+`<input type="range" id="${rid}" data-r="freal" min="${L.min}" max="${L.max}" step="1" value="${clamp(Math.round(feq/2),L.min,L.max)}" aria-label="Brennweite">${chips('feq',L.pre.map(v=>[v*2,v+' mm']),feq,attr)}`;
}
function panelH(s){
  const p=planOf(s),it=p.items.find(i=>i.id===S.sel);
  if(S.cmp?.sid===s.id)return `<div class="panel"><h3>Kompass läuft</h3><p class="hint">Halt das Handy flach und dreh dich, bis das Auto im Plan so steht wie in echt. Geh dafür ein paar Meter vom Auto weg, das Blech lenkt den Kompass ab.</p><div class="ro">Norden im Plan bei <b id="cmpv">${Math.round(northOf(s))}°</b><small id="cmpa">${cmpAcc()}</small></div><div class="row"><button class="btn" data-a="cmpNo">Abbrechen</button><button class="btn pri" data-a="cmpOk" ${S.cmp.got?'':'disabled'} style="flex:1">Passt so</button></div></div>`;
  if(!it){
    return `<div class="panel"><h3>Set</h3><p class="hint">Ziehen verschiebt, der rote Punkt dreht. Ein Kästchen sind 1 m. Tipp aufs Auto oder eine Kamera, um sie einzustellen.</p>
    <button class="btn" data-a="cmpOn">${I('M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z')}Mit Kompass ausrichten</button>
    <label class="fld"><span>Norden ausrichten · ${nf(p.north||0,0)}°</span><input type="range" id="p-north" data-r="north" min="0" max="355" step="5" value="${p.north||0}"><small>${sunDay(s)?'Am Spot stellt der Kompass den Plan ein. Zu Hause geht es von Hand: Der rote Pfeil oben links muss nach Norden zeigen, dann stimmt die Sonne.':'Mit Koordinaten und Datum beim Shooting zeigt der Plan, aus welcher Richtung die Sonne kommt.'}</small></label></div>`;
  }
  if(it.t==='car'){
    const cur=Object.keys(SIZES).find(k=>SIZES[k][0]===it.L)||'';
    return `<div class="panel"><h3>Auto</h3>${chips('size',Object.entries(SIZES).map(([k,v])=>[k,`${v[2]} · ${nf(v[0])} m`]),cur)}
    <div class="row"><button class="btn" data-a="prot" data-v="-15">${I(IC.rotl)}15°</button><button class="btn" data-a="prot" data-v="15">${I(IC.rot)}15°</button><button class="btn" data-a="prot" data-v="90">90°</button></div>
    <p class="hint">Die Farbe stellst du beim Shooting unter Bearbeiten ein.</p></div>`;
  }
  if(it.t==='mark')return `<div class="panel"><h3>Marker</h3>${chips('kind',[['person','Person'],['cone','Pylone'],['pin','Punkt']],it.kind||'person')}
    <label class="fld"><span>Beschriftung</span><input type="text" id="p-label" data-r="label" value="${esc(it.label||'')}" placeholder="z. B. Laterne, Wand, Start"></label>
    <div class="row"><button class="btn" data-a="pdup">${I(IC.copy)}Duplizieren</button><button class="btn del" data-a="pdel">${I(IC.trash)}Löschen</button></div></div>`;
  const sp=spec(it),l=shotsOf(s.id),car=carOf(p),fr=frame(it,car,sp);
  return `<div class="panel"><h3>Kamera ${esc(camLabel(s,it,p))}${sp.shot?' · '+esc(sp.shot.title||''):''}</h3>
  <div class="ro" id="ro">${roH(fr)}</div>
  <label class="fld"><span>Gehört zu Shot</span><select id="p-shot" data-r="shotId"><option value="">Keinem Shot</option>${l.map((x,i)=>`<option value="${esc(x.id)}" ${x.id===it.shotId?'selected':''}>${i+1}. ${esc(x.title||'Shot')}</option>`).join('')}</select>${sp.shot?'<small>Kamera, Brennweite und Format kommen jetzt vom Shot. Was du hier änderst, ändert den Shot.</small>':''}</label>
  <div class="fld"><span>Kamera</span>${chips('cam',[['p3','Osmo Pocket 3'],['em10','E-M10 III']],sp.cam)}</div>
  <div class="fld"><span>Brennweite · <b id="fl">${focalTxt(sp.cam,sp.feq)}</b></span>${focalCtl(sp.cam,sp.feq,'pset','p-focal',sp.lens,sp.foto)}</div>
  <div class="fld"><span>Format</span>${chips('fmt',sp.foto?FFMT:VFMT,sp.fmt)}</div>
  <div class="fld"><span>Bewegung im Plan</span>${chips('path',[['','Keine'],['line','Fahrt'],['orbit','Orbit']],it.path||'')}</div>
  ${it.path==='orbit'?`<label class="fld"><span>Orbit-Winkel · <b id="swl">${it.sweep??90}°</b></span><input type="range" id="p-sweep" data-r="sweep" min="-270" max="270" step="15" value="${it.sweep??90}"></label>`:''}
  ${it.path==='line'?'<p class="hint">Zieh den weißen Endpunkt dahin, wo die Fahrt aufhört.</p>':''}
  <div class="row"><button class="btn" data-a="pdup">${I(IC.copy)}Duplizieren</button><button class="btn del" data-a="pdel">${I(IC.trash)}Löschen</button></div></div>`;
}
function roH(fr){return `${nf(fr.d)} m zum Auto · Bildbreite dort ${nf(fr.width)} m<small>${!fr.vis?'Auto ist nicht im Bild':fr.inside?`Auto ganz drin, füllt ${Math.round(fr.fill*100)} % der Bildbreite`:'Auto angeschnitten, geht übers Bild hinaus'} · Blickwinkel ${Math.round(fr.f/RAD)}°</small>`}

function vAblauf(s,sd){
  const tl=(s.timeline||[]).slice().sort((a,b)=>(a.t||'').localeCompare(b.t||''));
  let day='';
  if(sd){
    const mk=[...tl.map(x=>tmin(x.t)).filter(v=>v!=null).map(m=>`<i class="mk" style="left:${m/14.4}%"></i>`)];const st=tmin(s.time);if(st!=null)mk.push(`<i class="mk s" style="left:${st/14.4}%"></i>`);
    const ev=[];if(sd.rise!=null)ev.push(`Aufgang ${mm(sd.rise)}`);if(sd.set!=null)ev.push(`Untergang ${mm(sd.set)}`);
    const L=(k,t)=>`<span><i style="background:${PH[k][1]}"></i>${PH[k][0]} ${t}</span>`;
    day=`<div class="day"><div class="edit-h" style="margin:0"><span>Licht am ${fDate(s.date)}</span><b>${ev.join(' · ')||'Sonne geht nicht auf'}</b></div>
    <div class="dbar">${sd.runs.map((r,i)=>`<div style="width:${((sd.runs[i+1]?.a??1440)-r.a)/14.4}%;background:${PH[r.k][1]}"></div>`).join('')}${mk.join('')}</div>
    <div class="dax"><span>0</span><span>6</span><span>12</span><span>18</span><span>24 Uhr</span></div>
    <div class="lgd">${sd.gold.map(r=>L('gold',mm(r.a)+'–'+mm(r.b))).join('')}${sd.blue.map(r=>L('blue',mm(r.a)+'–'+mm(r.b))).join('')}<span><i style="background:var(--red)"></i>Start${s.time?' '+esc(s.time):''}</span></div>${wxDay(s,sd)}</div>`;
  }else day=`<div class="day"><p class="hint">Trag beim Shooting Datum und Koordinaten ein (Google-Maps-Link reicht), dann siehst du hier Golden Hour, blaue Stunde und Sonnenuntergang.</p><button class="btn" data-a="editShoot">${I(IC.pen)}Ort eintragen</button></div>`;
  const dp=drehplan(s);let plan;
  if(dp){plan=`<div class="sec"><h2 style="font-size:20px">Drehplan</h2><button class="btn" data-a="planToTl">In Ablauf übernehmen</button></div><div class="plan2">${dp.map(g=>{const len=g.w&&g.w[0]!=null&&g.w[1]!=null?g.w[1]-g.w[0]:null;return `<div class="ph"><i style="background:${g.k==='day'?'var(--day)':PH[g.k][1]}"></i><div><h3>${lightL(g.k)}${g.shots.some(x=>!x.light)?' & Egal':''}<small>${winTxt(g.w)||(sd?'':'Zeit fehlt')}${len&&g.k!=='day'?` · ${len} min, ca. ${Math.max(1,Math.round(len/g.shots.length))} min pro Shot`:''}</small></h3><p>${g.shots.map(x=>`<b>${shotsOf(s.id).indexOf(x)+1}</b> ${esc(x.title||'Shot')}${x.done?' (im Kasten)':''}`).join(' · ')}</p></div></div>`}).join('')}</div><p class="hint" style="margin:8px 0 16px">Der Set-Modus geht die Shots in dieser Reihenfolge durch. Die Reihenfolge im Edit bleibt, wie sie ist.</p>`}
  else plan=`<p class="hint" style="margin-bottom:14px">Gib deinen Shots ein Licht (Tageslicht, Golden Hour, blaue Stunde, Nacht), dann plant die App die Drehreihenfolge, damit die Golden Hour nicht für Detailshots draufgeht.</p>`;
  return `${day}${plan}<h2 style="font-size:20px;margin:6px 0 10px">Ablauf</h2><div class="tl">${tl.map(x=>{const ph=phaseAt(sd,tmin(x.t));return `<div class="tli"><b>${esc(x.t||'–')}</b><span>${esc(x.x)}${ph&&ph!=='day'?`<em style="color:${PH[ph][1]}">${PH[ph][0]}</em>`:''}</span><button class="btn ic ghost" data-a="delTl" data-id="${esc(x.id)}" aria-label="Löschen">${I(IC.x)}</button></div>`}).join('')||'<p class="hint">Noch kein Ablauf. Zum Beispiel: 15:30 Ankommen und Auto abledern, 15:50 Detailshots, 16:10 Rolling Shots in der Golden Hour.</p>'}</div>
  <form class="tladd" id="tlf"><input type="time" id="tl-t" aria-label="Uhrzeit" value="${esc(S.tlT||'')}"><input type="text" id="tl-x" placeholder="Was passiert?" aria-label="Was passiert"><button class="btn pri ic" style="width:48px" aria-label="Hinzufügen">${I(IC.plus)}</button></form>`;
}
function ideaCard(x){
  const sh=x.shootId&&S.shoots[x.shootId],ln=safe(x.link);
  return `<article class="card"><div class="im ${x.img||x.vid?'':'ln'}" data-a="editIdea" data-id="${esc(x.id)}" role="button" tabindex="0">${media(x,'card')||`<span class="dom">${esc(dom(ln)||'Notiz')}</span>`}${ln?`<a class="open" href="${esc(ln)}" target="_blank" rel="noopener" aria-label="Link öffnen">${I(IC.ext)}</a>`:''}</div>
  <div class="bd" data-a="editIdea" data-id="${esc(x.id)}">${x.note?`<p>${esc(x.note)}</p>`:''}${(x.tags||[]).length?`<span class="tags">${x.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</span>`:''}${sh&&S.route.v!=='shoot'?`<span class="sl">${esc(sh.title||'Shooting')}</span>`:''}</div></article>`;
}
function vRefs(s){
  const l=ideasOf(s.id),free=Object.values(S.ideas).filter(x=>!x.shootId||!S.shoots[x.shootId]).length;
  return `<div class="row" style="margin-bottom:12px"><button class="btn pri" data-a="newIdea">${I(IC.plus)}Referenz</button>${S.assets?`<button class="btn" data-a="pickImgs">${I(IC.img)}Videos & Bilder</button>`:''}${free?`<button class="btn" data-a="assign">Aus Ideen (${free})</button>`:''}</div>
  ${l.length?`<div class="grid">${l.map(ideaCard).join('')}</div>`:'<p class="hint">Moodboard für dieses Shooting: TikToks, Screenshots, Notizen. Aus jeder Referenz kannst du direkt einen Shot machen.</p>'}`;
}
function vSpots(){
  const l=Object.values(S.spots).sort((a,b)=>(a.name||'').localeCompare(b.name||'')),t=today();
  return `<div class="sec" style="margin-top:4px"><h2 style="font-size:clamp(30px,8vw,44px)">Spots</h2><button class="btn pri" data-a="newSpot">${I(IC.plus)}Spot</button></div>
  <p class="hint" style="margin-bottom:12px">Deine Orte mit Notizen. Sonnenzeiten gelten für heute.</p>
  ${l.length?`<div class="list">${l.map(x=>{const sd=x.lat!=null?sunDay({date:t,lat:x.lat,lng:x.lng}):null,g=eveGold(sd),n=Object.values(S.shoots).filter(y=>y.spotId===x.id).length,mu=mapsUrl({lat:x.lat,lng:x.lng,place:x.name});
  return `<div class="spot"><button class="thumb" data-a="editSpot" data-id="${esc(x.id)}" aria-label="Bearbeiten">${x.img?media(x,'thumb'):`<svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/></svg>`}</button>
  <div style="display:grid;gap:6px"><h3 data-a="editSpot" data-id="${esc(x.id)}" role="button" tabindex="0">${esc(x.name||'Spot')}</h3>${sd?`<p class="sun">${sunTxt(sd)}${g?` · <b>Golden Hour ${mm(g.a)}–${mm(g.b)}</b>`:''}</p>`:'<p class="sun">Keine Koordinaten</p>'}${x.notes?`<p class="note" style="white-space:pre-wrap">${esc(x.notes)}</p>`:''}
  <div class="row"><button class="btn" data-a="shootAt" data-id="${esc(x.id)}">${I(IC.plus)}Shooting hier</button>${safe(mu)?`<a class="btn ghost" href="${esc(mu)}" target="_blank" rel="noopener">Karte</a>`:''}${n?`<span class="hint">${n} ${n===1?'Shooting':'Shootings'}</span>`:''}</div></div></div>`}).join('')}</div>`
  :`<section class="empty"><h2>Noch keine Spots</h2><p>Parkhaus-Dach, Hafen, die leere Straße am Industriegebiet: einmal anlegen, bei jedem Shooting wieder auswählen.</p></section>`}`;
}
function vIdeas(){
  let l=Object.values(S.ideas).sort((a,b)=>(b.created||0)-(a.created||0));
  const tags=[...new Set(l.flatMap(x=>x.tags||[]))];
  const used=x=>x.shootId&&S.shoots[x.shootId];
  if(S.ifl==='open')l=l.filter(x=>!used(x));if(S.ifl==='used')l=l.filter(used);if(S.itag)l=l.filter(x=>(x.tags||[]).includes(S.itag));
  const f=[['all','Alle'],['open','Offen'],['used','Zugeordnet']];
  return `<div class="sec" style="margin-top:4px"><h2 style="font-size:clamp(30px,8vw,44px)">Ideen</h2><button class="btn pri" data-a="newIdea">${I(IC.plus)}Idee</button></div>
  <p class="hint" style="margin-bottom:12px">Bei TikTok auf Teilen, Link kopieren, hier einfügen. Oder einen Screenshot dazu.</p>
  <div class="filters">${f.map(([k,t])=>`<button class="chip" data-a="ifl" data-v="${k}" aria-pressed="${S.ifl===k}">${t}</button>`).join('')}${tags.map(t=>`<button class="chip" data-a="itag" data-v="${esc(t)}" aria-pressed="${S.itag===t}">${esc(t)}</button>`).join('')}</div>
  ${l.length?`<div class="grid" id="ilist">${l.map(ideaCard).join('')}</div>`:`<section class="empty"><h2>${Object.keys(S.ideas).length?'Nichts in diesem Filter':'Noch keine Ideen'}</h2><p>Alles, was du nachdrehen willst, landet hier. Am Spot hast du es dann griffbereit.</p></section>`}`;
}

/* ---------- Plus-Knopf: legt an, was zur Ansicht passt ---------- */
const FAB={home:['Shooting','newShoot'],spots:['Spot','newSpot'],ideas:['Idee','newIdea'],shots:['Shot','newShot'],set:['Kamera','addCam'],ablauf:['Eintrag','focusTl'],refs:['Referenz','newIdea']};
const fabOf=()=>FAB[S.route.v==='shoot'?(S.shoots[S.route.id]?S.tab:'home'):S.route.v]||FAB.home;

/* ---------- render ---------- */
function render(){
  if(S.drag){S.dirty=1;return}
  S.dirty=0;S.late=0;
  if(S.cmp&&!(S.route.v==='shoot'&&S.route.id===S.cmp.sid&&S.tab==='set'))cmpStop();
  const a=$('#app'),ae=document.activeElement,keep=ae&&ae.id&&a.contains(ae)?{id:ae.id,v:ae.value,s:ae.selectionStart,e:ae.selectionEnd}:null;
  let h;const r=S.route;
  if(!loaded()&&S.dbs!=='slow')h='<p class="load">Lädt deine Shootings…</p>';
  else if(r.v==='ideas')h=vIdeas();
  else if(r.v==='spots')h=vSpots();
  else if(r.v==='shoot'){const s=S.shoots[r.id];h=s?vShoot(s):`<button class="back" data-go="shoots">${I(IC.back)}Alle Shootings</button><p class="load">Dieses Shooting gibt es nicht mehr.</p>`}
  else h=vHome();
  a.innerHTML=bannerH()+h;
  if(keep){const el=document.getElementById(keep.id);if(el){if('value' in el&&el.type!=='range')el.value=keep.v;el.focus({preventScroll:true});try{el.setSelectionRange(keep.s,keep.e)}catch{}}}
  const fb=$('.fab'),[fl]=fabOf();fb.lastElementChild.textContent=fl;fb.setAttribute('aria-label',fl+' anlegen');fb.disabled=!loaded();
  $('#nv-shoots').setAttribute('aria-current',r.v==='home'||r.v==='shoot'?'page':'false');$('#nv-ideen').setAttribute('aria-current',r.v==='ideas'?'page':'false');$('#nv-spots').setAttribute('aria-current',r.v==='spots'?'page':'false');
  if(r.v==='shoot'&&S.tab==='set'&&S.shoots[r.id])mountPlan(S.shoots[r.id]);
  if(S.runPend&&loaded()){S.run=S.runPend;S.runPend=null;if(S.shoots[S.run.sid])openRun();else S.run=null}
}

/* ---------- plan interaction ---------- */
const P={};
function fitPlan(s,svg){const[a,b,c,d]=bbox(s),cw=svg?.clientWidth||360,ch=svg?.clientHeight||400;let w=Math.max(c-a+6,10),h=Math.max(d-b+6,10);if(w/h<cw/ch)w=h*cw/ch;S.pv={sid:s.id,cx:(a+c)/2,cy:(b+d)/2,w}}
function drawPlan(){
  const svg=$('#plan'),s=S.shoots[S.route.id];if(!svg||!s)return;
  const cw=svg.clientWidth||360,ch=svg.clientHeight||400;if(!S.pv||S.pv.sid!==s.id)fitPlan(s,svg);
  const w=S.pv.w,h=w*ch/cw,vb=[S.pv.cx-w/2,S.pv.cy-h/2,w,h];
  svg.setAttribute('viewBox',vb.join(' '));svg.innerHTML=planSVG(s,{u:w/cw,vb,grid:true,sel:S.sel,live:true});
  const steps=[1,2,5,10,20],m=steps.find(x=>x/w*cw>=60)||20;$('#scale').innerHTML=`<span>${m} m</span><i style="width:${m/w*cw}px"></i>`;
}
function toW(svg,e){const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}
function mountPlan(s){
  const svg=$('#plan');if(!svg)return;drawPlan();
  svg.addEventListener('pointerdown',e=>{
    const s=S.shoots[S.route.id];if(!s)return;svg.setPointerCapture(e.pointerId);P[e.pointerId]={x:e.clientX,y:e.clientY};
    const ids=Object.keys(P);
    if(ids.length===2){const[a,b]=ids.map(i=>P[i]);S.drag={m:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y)||1,w0:S.pv.w};return}
    if(ids.length>2)return;
    const k=e.target.closest?.('[data-k]')?.dataset.k;
    if(k){const[m,id]=k.split(':'),fresh=!S.pw[s.id],p=workPlan(s),it=p.items.find(i=>i.id===id);if(!it)return;S.drag={m,id,sx:e.clientX,sy:e.clientY,w0:toW(svg,e),o:{...it},fresh,moved:false}}
    else S.drag={m:'pan',sx:e.clientX,sy:e.clientY,cx:S.pv.cx,cy:S.pv.cy,moved:false};
  });
  svg.addEventListener('pointermove',e=>{
    if(!P[e.pointerId])return;P[e.pointerId]={x:e.clientX,y:e.clientY};const D=S.drag;if(!D||D.m==='none')return;
    if(D.m==='pinch'){const v=Object.values(P);if(v.length<2)return;S.pv.w=clamp(D.w0*D.d0/(Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)||1),4,90);drawPlan();return}
    const dx=e.clientX-D.sx,dy=e.clientY-D.sy;if(!D.moved&&Math.hypot(dx,dy)<6)return;D.moved=true;
    const s=S.shoots[S.route.id];const u=S.pv.w/svg.clientWidth;
    if(D.m==='pan'){S.pv.cx=D.cx-dx*u;S.pv.cy=D.cy-dy*u}
    else{const it=S.pw[s.id]?.items.find(i=>i.id===D.id);if(!it)return;const w=toW(svg,e);
      if(D.m==='item'){it.x=r1(D.o.x+w.x-D.w0.x);it.y=r1(D.o.y+w.y-D.w0.y);if(it.ex!=null){it.ex=r1(D.o.ex+it.x-D.o.x);it.ey=r1(D.o.ey+it.y-D.o.y)}S.sel=D.id}
      else if(D.m==='rot')it.r=Math.round(Math.atan2(w.y-it.y,w.x-it.x)/RAD/5)*5;
      else if(D.m==='end'){it.ex=r1(w.x);it.ey=r1(w.y)}
      const ro=$('#ro');if(ro&&it.t==='cam'&&S.sel===it.id)ro.innerHTML=roH(frame(it,carOf(S.pw[s.id]),spec(it)));
    }
    drawPlan();
  });
  const up=e=>{
    if(!P[e.pointerId])return;delete P[e.pointerId];const D=S.drag;if(!D)return;const s=S.shoots[S.route.id];
    if(D.m==='pinch'||D.m==='none'){S.drag=Object.keys(P).length?{m:'none'}:null;if(!S.drag&&S.dirty)render();return}
    S.drag=null;
    if(D.m==='pan'){if(!D.moved){S.sel=null;$('#panel').innerHTML=panelH(s);drawPlan()}}
    else if(D.moved){savePlan(s);$('#panel').innerHTML=panelH(s)}
    else{if(D.fresh)delete S.pw[s.id];if(D.m==='item'){S.sel=D.id;$('#panel').innerHTML=panelH(s);drawPlan()}}
    if(S.dirty)render();
  };
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);svg.addEventListener('lostpointercapture',up);
  svg.addEventListener('wheel',e=>{e.preventDefault();S.pv.w=clamp(S.pv.w*(e.deltaY>0?1.12:0.89),4,90);drawPlan()},{passive:false});
}
/* ---------- Kompass ---------- */
const cmpAcc=()=>{const c=S.cmp;return !c?.got?'Warte auf den Kompass…':c.acc<0||c.acc>25?'Ungenau. Beweg das Handy in einer liegenden Acht.':c.acc?`Auf etwa ${Math.round(c.acc)}° genau`:''};
function onHead(e){
  const c=S.cmp,h=e.webkitCompassHeading;if(!c||h==null||h<0||Number.isNaN(h))return;
  // Kurs = wohin die Oberkante zeigt. Im Querformat kommt die Drehung des Bildschirms dazu.
  const n=((-(h+(screen.orientation?.angle??window.orientation??0)))%360+360)%360,first=!c.got;
  if(first)c.n=n;else{const d=((n-c.n+540)%360)-180;c.n=(c.n+d*0.2+360)%360}
  c.got=true;c.acc=e.webkitCompassAccuracy??0;if(first)$('#panel').innerHTML=panelH(S.shoots[c.sid]);
  if(!c.raf)c.raf=requestAnimationFrame(()=>{c.raf=0;if(S.cmp!==c)return;const i=$('.compass svg'),v=$('#cmpv'),t=$('#cmpa');if(i)i.style.transform=`rotate(${c.n}deg)`;if(v)v.textContent=Math.round(c.n)%360+'°';if(t)t.textContent=cmpAcc();drawPlan()});
}
function cmpStop(){if(!S.cmp)return;removeEventListener('deviceorientation',onHead);clearTimeout(S.cmp.t);S.cmp=null}
/* ---------- Shot im Plan platzieren ---------- */
const camFor=x=>planOf(S.shoots[x.shootId]||{}).items.find(i=>i.t==='cam'&&i.shotId===x.id);
// Richtung aus dem Titel, Abstand aus Brennweite und Einstellung. Weicht aus, wo schon was steht.
function placeCam(p,x){
  const c=carOf(p),t=x.title||'',id=uid(),fill={Weit:.4,Totale:.75,Halbnah:1.2,Nah:2,Detail:3}[x.size]||.75;
  const base=/heck|hinten/i.test(t)?145:/front|vorne/i.test(t)?35:/seite|mitzieher|vorbeifahrt|rolling/i.test(t)?90:40;
  const it={id,t:'cam',shotId:x.id,cam:x.cam||'p3',feq:x.feq||20,fmt:x.fmt||'9:16',path:x.move==='Orbit'?'orbit':'',sweep:90};
  const sp={feq:+x.feq||20,fmt:x.fmt||'9:16',cam:x.cam||'p3',foto:isF(x)};
  const at=deg=>{const a=(c.r+deg)*RAD;let best=null;for(let d=3.2;d<=30;d+=.2){const q={x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d,r:a/RAD+180},f=frame(q,c,sp),e=Math.abs(Math.log(f.fill/fill));if(!best||e<best.e)best={...q,e}}return best};
  const free=q=>!p.items.some(i=>i.t!=='car'&&Math.hypot(i.x-q.x,i.y-q.y)<1.6);
  let q=null;for(const o of[0,-2*base,25,-2*base-25,-25,25-2*base,50,-50,75,-75,110,-110,150]){const k=at(base+o);q??=k;if(free(k)){q=k;break}}
  const cx=r1(q.x),cy=r1(q.y);return Object.assign(it,{x:cx,y:cy,r:((Math.round(Math.atan2(c.y-cy,c.x-cx)/RAD)%360)+360)%360});
}
function toPlan(){const pl=$('.plan'),tb=$('.tabs');if(pl&&tb)window.scrollTo(0,pl.getBoundingClientRect().top+scrollY-tb.offsetHeight-parseFloat(getComputedStyle(tb).top)-14)}
function curItem(){const s=S.shoots[S.route.id];if(!s)return[];const p=workPlan(s);return[s,p,p.items.find(i=>i.id===S.sel)]}
function setSpec(f,v,commit){
  const[s,p,it]=curItem();if(!it)return;const sh=it.shotId&&S.shots[it.shotId];
  const fix=n=>{if(f==='cam'){n.feq=v==='p3'?20:50;n.lens=v==='p3'?'':'p25'}if(f==='lens')n.feq=v==='p25'?50:28;return isF(n)?fit(n):n};
  if(sh&&['cam','feq','fmt','lens'].includes(f)){const n=fix({...sh,[f]:v});if(commit)put('shots',n);else S.shots[sh.id]=n;return}
  it[f]=v;fix(it);if(commit)savePlan(s);
}

/* ---------- sheets ---------- */
const fT=(l,f,d,ph='',type='text',hint='')=>`<label class="fld"><span>${l}</span><input type="${type}" id="f-${f}" data-f="${f}" value="${esc(d[f]??'')}" placeholder="${esc(ph)}"${type==='number'?' inputmode="decimal"':''}>${hint?`<small id="h-${f}">${hint}</small>`:''}</label>`;
const fA=(l,f,d,ph='')=>`<label class="fld"><span>${l}</span><textarea id="f-${f}" data-f="${f}" placeholder="${esc(ph)}">${esc(d[f]??'')}</textarea></label>`;
const fC=(l,f,opts,cur,multi)=>`<div class="fld"><span>${l}</span><div class="chips">${opts.map(o=>{const[v,t]=Array.isArray(o)?o:[o,o];const on=multi?(cur||[]).includes(v):String(cur??'')===String(v);return `<button class="chip" data-a="chip" data-f="${f}" data-v="${esc(v)}"${typeof v==='number'?' data-n="1"':''}${multi?' data-m="1"':''} aria-pressed="${on}">${esc(t)}</button>`}).join('')}</div></div>`;
const linkHint=ln=>ln?`<a href="${esc(ln)}" target="_blank" rel="noopener" class="ok">Öffnen auf ${esc(dom(ln))} ↗</a>`:'<span>Bei TikTok: Teilen, Link kopieren. Der ganze Teilen-Text geht auch.</span>';
function llHint(v){const ll=parseLL(v);return !v?'Google-Maps-Link oder Koordinaten einfügen. In Maps: Pin setzen, Koordinaten kopieren.':ll?`<span class="ok">Erkannt: ${nf(ll[0],5)}, ${nf(ll[1],5)}</span>`:'<span class="bad">Keine Koordinaten gefunden. Kurzlinks (maps.app.goo.gl) gehen nicht: öffne den Link und kopier die Koordinaten aus dem Pin.</span>'}
function sheetH(){
  const{k,id,d}=S.sheet;let h='',t='',f='';
  if(k==='shoot'){
    t=id?'Shooting bearbeiten':'Neues Shooting';
    h=fT('Auto / Titel','title',d,'z. B. E46 M3 – Hafen bei Nacht')+
    `<div class="fld"><span>Lackfarbe im Plan</span><div class="chips">${COLORS.map(([c,n])=>`<button class="chip sw" data-a="chip" data-f="color" data-v="${c}" aria-pressed="${d.color===c}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('')}</div></div>`+
    `<div class="two">${fT('Datum','date',d,'','date')}${fT('Start','time',d,'','time')}</div>`+
    (Object.keys(S.spots).length?`<label class="fld"><span>Spot</span><select id="f-spotId" data-f="spotId"><option value="">Eigener Ort</option>${Object.values(S.spots).sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(x=>`<option value="${esc(x.id)}" ${x.id===d.spotId?'selected':''}>${esc(x.name||'Spot')}</option>`).join('')}</select></label>`:'')+
    fT('Ort','place',d,'z. B. Parkhaus Dach, Ebene 6')+fT('Koordinaten','ll',d,'53.5413, 9.9842 oder Maps-Link','text',llHint(d.ll))+`<button class="btn" data-a="gps">${I('M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z')}Ich bin gerade hier</button>`+
    (!d.spotId&&d.place&&parseLL(d.ll)?`<button class="btn" data-a="saveAsSpot">${I(IC.plus)}Als Spot merken</button>`:'')+
    `<div class="two">${fT('Song','song',d,'Titel')}${fT('Artist','artist',d,'')}</div>`+fT('Link zum Sound','songLink',d,'https://…','url')+
    `<div class="two"><label class="fld"><span>BPM</span><input type="number" id="f-bpm" data-f="bpm" inputmode="decimal" value="${esc(d.bpm??'')}" placeholder="z. B. 128"></label><div class="fld"><span>Im Takt tippen</span><button class="btn" data-a="tap" id="tapb" style="min-height:48px">Tap</button></div></div>`+
    `<div class="two">${fT('Drop bei','drop',d,'z. B. 0:42')}${fT('Edit startet bei','start',d,'0:00 = Anfang')}</div>`+fA('Notizen','notes',d,'Genehmigung, Parken, Wetter …')+
    (id?fC('Status','status',STAT,d.status||'geplant'):'');
    f=`${id?`<button class="btn del ic" data-a="delShoot" aria-label="Löschen">${I(IC.trash)}</button>`:''}<button class="btn" data-a="close">Abbrechen</button><button class="btn pri" data-a="saveShoot">Speichern</button>`;
  }else if(k==='shot'){
    t=id?'Shot bearbeiten':'Neuer Shot';const cam=d.cam||'p3';
    const ideas=Object.values(S.ideas).filter(x=>x.shootId===d.shootId||x.id===d.ideaId||!x.shootId);
    const ref=`<label class="fld"><span>Referenz</span><select id="f-ideaId" data-f="ideaId"><option value="">Keine</option>${ideas.map(x=>`<option value="${esc(x.id)}" ${x.id===d.ideaId?'selected':''}>${x.vid?'Video · ':x.img?'Bild · ':''}${esc((x.note||dom(x.link)||'Idee').slice(0,60))}</option>`).join('')}</select></label>`;
    const meta=shotMeta({...d,beats:0});
    const fo=isF(d),T=fo?FTPL:TPL;
    h=fC('Art','kind',[['video','Video'],['foto','Foto']],fo?'foto':'video')+(id?'':`<div class="fld"><span>Vorlage</span><div class="chips">${T.map((x,i)=>`<button class="chip" data-a="tpl" data-v="${i}" aria-pressed="${d._tpl===i}">${x.n}</button>`).join('')}</div></div>`)+
    fT(fo?'Was ist drauf?':'Was passiert?','title',d,fo?'z. B. Front Dreiviertel, Räder eingeschlagen':'z. B. Rolling von hinten links, Licht an')+
    (fo?'':fC('Länge im Edit (Beats)','beats',BEATS.map(b=>[b,String(b)]),+d.beats))+fC('Licht','light',LIGHT,d.light||'')+ref+
    (!d._more?`<button class="sum" data-a="more"><span class="tags">${meta.map((t,j)=>`<span class="tag ${j<2?'k':''}">${esc(t)}</span>`).join('')}</span>${d.note?`<span class="note">${esc(d.note)}</span>`:''}<b>Kamera, Look und Notiz ändern</b></button>`:
    fC('Kamera','cam',[['p3','Osmo Pocket 3'],['em10','E-M10 III']],cam)+
    `<div class="fld"><span>Brennweite · <b id="sfl">${camTxt(d)}</b></span>${focalCtl(cam,d.feq||20,'chip','f-freal',lensOf(d),fo)}</div>`+
    fC('Format','fmt',fo?FFMT:VFMT,d.fmt||'9:16')+(fo?
    (cam==='p3'?'<p class="hint">Blende ist fest bei f/2.0. Für Fotos ist die E-M10 fast immer die bessere Wahl.</p>':fC('Blende','ap',APS[lensOf(d)],d.ap)+(lensOf(d)==='kit'?'<p class="hint" style="margin-top:-8px">Offen heißt beim Kit f/3.5 bei 14 mm und f/5.6 bei 42 mm.</p>':''))+
    fC('Verschlusszeit','ss',SSP.filter(v=>cam!=='p3'||!/^[28] s$/.test(v)),d.ss)+'<p class="hint" style="margin-top:-8px">1/30 bis 1/60 zieht beim Mitzieher den Hintergrund. 2 s und länger nur mit Stativ.</p>':
    `<div class="fld"><span>Bildrate</span><div class="chips">${CAMS[cam].fps.map(v=>`<button class="chip" data-a="chip" data-f="fps" data-n="1" data-v="${v}" aria-pressed="${+d.fps===v}">${v}</button>`).join('')}</div><small>${CAMS[cam].hint}</small></div>`)+
    fC('Perspektive','angle',ANG,d.angle)+fC('Einstellung','size',SIZE,d.size)+(fo?'':fC('Bewegung','move',MOVE,d.move))+
    fA('Notiz','note',d,fo?'Räder eingeschlagen, Fokus auf den Scheinwerfer …':'Speed Ramp am Drop, Felge in Fokus …'));
    f=`${id?`<button class="btn del ic" data-a="delShot" aria-label="Löschen">${I(IC.trash)}</button><button class="btn ic" data-a="mvShot" data-v="-1" aria-label="Nach oben">${I(IC.up)}</button><button class="btn ic" data-a="mvShot" data-v="1" aria-label="Nach unten">${I(IC.down)}</button>`:''}<button class="btn pri" data-a="saveShot">Speichern</button>`;
  }else if(k==='idea'){
    t=id?'Idee':'Neue Idee';const ln=safe(d.link);
    const tags=[...new Set([...TAGS,...Object.values(S.ideas).flatMap(x=>x.tags||[]),...(d.tags||[])])];
    h=fT('Link','link',d,'TikTok-Link einfügen','url',linkHint(ln))+
    `<button class="btn" data-a="pasteLink">Aus Zwischenablage einfügen</button>`+
    (ln&&!d.vid&&isTT(ln)?`<div class="tt">${ttBox({...d,id})}</div>`:'')+
    fA('Was gefällt dir daran?','note',d,'z. B. Low Angle durchs Gras, Schnitt auf den Bass')+
    `<div class="fld"><span>Video oder Bild</span>${d.img||d.vid?`<div class="prev">${media(d,'full')}</div><div class="row"><button class="btn" data-a="pickImg">${I(IC.img)}Ersetzen</button><button class="btn del" data-a="rmImg">Entfernen</button></div>`:S.assets?`<button class="btn" data-a="pickImg" id="upb">${I(IC.img)}Video oder Screenshot hinzufügen</button><small>Für Video mit Ton: in TikTok auf Teilen, dann Video speichern und hier hinzufügen. So läuft es auch ohne Netz. Ist Speichern gesperrt, nimm den Bildschirm auf.</small>`:''}</div>`+
    fC('Tags','tags',tags,d.tags,true)+
    `<div class="two" style="grid-template-columns:minmax(0,1fr) auto"><input type="text" id="f-newtag" placeholder="Eigener Tag" aria-label="Eigener Tag"><button class="btn" data-a="addTag">Hinzufügen</button></div>`+
    `<label class="fld"><span>Shooting</span><select id="f-shootId" data-f="shootId"><option value="">Noch keinem</option>${Object.values(S.shoots).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(s=>`<option value="${esc(s.id)}" ${s.id===d.shootId?'selected':''}>${esc(s.title||'Ohne Titel')}${s.date?' · '+fDate(s.date):''}</option>`).join('')}</select></label>`;
    f=`${id?`<button class="btn del ic" data-a="delIdea" aria-label="Löschen">${I(IC.trash)}</button>`:''}${d.shootId?`<button class="btn" data-a="ideaToShot">Als Shot</button>`:''}<button class="btn pri" data-a="saveIdea">Speichern</button>`;
  }else if(k==='spot'){
    t=id?'Spot bearbeiten':'Neuer Spot';
    h=fT('Name','name',d,'z. B. Parkhaus Dach Ebene 6')+fT('Koordinaten','ll',d,'53.5413, 9.9842 oder Maps-Link','text',llHint(d.ll))+`<button class="btn" data-a="gps">${I('M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z')}Ich bin gerade hier</button>`+
    fA('Notizen','notes',d,'Security ab 22 Uhr, sonntags leer, Einfahrt 2,10 m …')+
    `<div class="fld"><span>Foto</span>${d.img?`<div class="prev">${media(d,'full')}</div><div class="row"><button class="btn" data-a="pickImg">${I(IC.img)}Ersetzen</button><button class="btn del" data-a="rmImg">Entfernen</button></div>`:S.assets?`<button class="btn" data-a="pickImg" id="upb">${I(IC.img)}Foto hinzufügen</button>`:''}</div>`;
    f=`${id?`<button class="btn del ic" data-a="delSpot" aria-label="Löschen">${I(IC.trash)}</button>`:''}<button class="btn" data-a="close">Abbrechen</button><button class="btn pri" data-a="saveSpot">Speichern</button>`;
  }else if(k==='backup'){
    t='Backup';const sz=Store.mediaSize();
    h=bk?`<div class="fld"><b>Backup vom ${esc(new Date(bk.at).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'}))}</b><p class="hint">${bk.shoots} ${bk.shoots===1?'Shooting':'Shootings'}, ${bk.docs.length} Einträge, ${bk.media.length} Fotos und Videos.</p><p class="hint">Einträge, die auch im Backup stehen, werden auf den Stand von damals zurückgesetzt. Alles, was nur in der App steht, bleibt.</p></div>`:
    `<p class="hint">Deine Daten liegen nur auf diesem Handy. Löschst du die App, sind sie weg. Sichere nach jedem Shooting einmal, am besten in „Dateien“ auf iCloud Drive.</p>
    <div class="stat"><div class="cell"><small>Letztes Backup</small><b>${ago(Store.lastBackup)}</b></div><div class="cell"><small>Fotos und Videos</small><b>${sz?mb(sz):'Keine'}</b></div><div class="cell"><small>Offline-Start</small><b>${S.offline?'Bereit':'Noch nicht bereit'}</b></div></div>
    <button class="btn pri" data-a="bkAll">Backup sichern</button>${sz?'<button class="btn" data-a="bkLite">Ohne Fotos und Videos sichern</button>':''}<button class="btn" data-a="bkPick">Backup laden</button>`;
    f=bk?'<button class="btn" data-a="bkNo">Abbrechen</button><button class="btn pri" data-a="bkGo">Backup laden</button>':'<button class="btn wide" data-a="close">Fertig</button>';
  }else if(k==='assign'){
    t='Ideen zuordnen';const l=Object.values(S.ideas).filter(x=>!x.shootId||!S.shoots[x.shootId]).sort((a,b)=>(b.created||0)-(a.created||0));
    h=l.length?`<div class="pick">${l.map(x=>`<button data-a="doAssign" data-id="${esc(x.id)}"><span class="thumb">${media(x,'thumb')||I(IC.ext)}</span><span><b>${esc((x.note||dom(x.link)||'Idee').slice(0,80))}</b><br><small class="hint">${esc((x.tags||[]).join(' · '))}</small></span></button>`).join('')}</div>`:'<p class="hint">Alle Ideen sind schon zugeordnet.</p>';
    f=`<button class="btn wide" data-a="close">Fertig</button>`;
  }
  return `<div class="sph"><h2>${t}</h2><button class="btn ic ghost" data-a="close" aria-label="Schließen">${I(IC.x)}</button></div><div class="spb" id="spb">${h}</div><div class="spf">${f}</div>`;
}
function openSheet(k,id,d){S.sheet={k,id,d};const sp=$('#sp');sp.innerHTML=sheetH();$('#sheet').classList.add('on');document.body.style.overflow='hidden';const fi=sp.querySelector('input[type=text],input[type=url]');if(fi&&!id&&k!=='assign'&&matchMedia('(hover:hover)').matches)fi.focus()}
function reSheet(){const b=$('#spb'),y=b?b.scrollTop:0;$('#sp').innerHTML=sheetH();const nb=$('#spb');if(nb)nb.scrollTop=y}
function closeSheet(){S.sheet=null;$('#sheet').classList.remove('on');document.body.style.overflow='';if(S.late)render()}
const sh=()=>S.sheet&&S.sheet.d;
const id0=()=>S.sheet&&S.sheet.id;

/* ---------- TikTok-Player ---------- */
const isTT=u=>/^https:\/\/([a-z]+\.)?tiktok\.com\//i.test(u||'');
const ttId=x=>(/^\d{8,25}$/.test(x.tt||'')?x.tt:'')||((x.link||'').match(/tiktok\.com\/.*\/video\/(\d{8,25})/)||[])[1]||'';
const ttBox=x=>isTT(x.link)?`<div class="ttp"><button class="btn" data-a="ttPlay" data-link="${esc(x.link)}" data-tt="${esc(ttId(x))}" data-id="${esc(x.id||'')}">${I('M8 5v14l11-7z')}TikTok hier abspielen</button><small class="hint">Braucht Internet.</small></div>`:'';
// Kurzlinks (vm.tiktok.com) enthalten keine Video-Nummer. TikToks offizielle oEmbed-Schnittstelle nennt sie.
async function ttResolve(link){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
  try{const j=await(await fetch('https://www.tiktok.com/oembed?url='+encodeURIComponent(link),{signal:c.signal,credentials:'omit'})).json();
    const id=String(j.embed_product_id||(String(j.html||'').match(/data-video-id="(\d+)"/)||[])[1]||'');return /^\d{8,25}$/.test(id)?id:''}
  catch{return ''}finally{clearTimeout(t)}
}

/* ---------- Backup ---------- */
let bk=null;
const mb=n=>n>=1e9?nf(n/1e9)+' GB':n>=1e6?nf(n/1e6)+' MB':Math.max(1,Math.round(n/1e3))+' KB';
const ago=t=>{if(!t)return 'Noch nie';const n=Math.round((pd(today())-new Date(new Date(t).getFullYear(),new Date(t).getMonth(),new Date(t).getDate()))/864e5);return n<=0?'Heute':n===1?'Gestern':`Vor ${n} Tagen`};
async function saveBackup(withMedia){
  const b=Store.backup(withMedia),name=`shoot-planer-${today()}${withMedia?'':'-ohne-medien'}.shootplaner`,file=new File([b.blob],name,{type:'application/octet-stream'});
  const done=()=>{Store.markBackup().catch(()=>{});syncUI();if(S.sheet?.k==='backup')reSheet();toast('Backup erstellt')};
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});done();return}catch(e){if(e?.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);done();
}
$('#bfile').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{bk=await Store.readBackup(f)}catch(err){bk=null;toast(err?.message||'Datei nicht lesbar')}
  if(S.sheet?.k==='backup')reSheet();
});

/* ---------- uploads ---------- */
async function shrink(file){
  try{const bmp=await createImageBitmap(file),k=Math.min(1,1600/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.85));return b||file}catch{return file}
}
async function upload(file){
  if(!S.assets)throw new Error('Hochladen nicht verfügbar');
  const v=/^video\//.test(file.type)||/\.(mp4|mov|m4v|webm)$/i.test(file.name||'');
  if(v&&file.size>300*1048576)throw new Error('Video zu groß (max. 300 MB). Schneid es kürzer.');
  const r=await S.assets.upload(v?file:await shrink(file));return{id:r.id,v};
}
$('#file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!S.sheet)return;const b=$('#upb');if(b){b.textContent=/^video/.test(f.type)?'Video wird gespeichert…':'Wird gespeichert…';b.disabled=true}else toast('Wird gespeichert…');
  try{const r=await upload(f);if(S.sheet&&S.sheet.k==='idea'){S.sheet.d.vid=r.v?r.id:'';S.sheet.d.img=r.v?'':r.id;reSheet()}else if(S.sheet&&S.sheet.k==='spot'){if(r.v)toast('Für Spots nur Fotos');else S.sheet.d.img=r.id;reSheet()}}catch(err){toast(err?.message||'Hat nicht geklappt');reSheet()}
});
$('#files').addEventListener('change',async e=>{
  const fs=[...e.target.files];e.target.value='';const sid=S.route.id;if(!fs.length||!sid)return;let n=0;
  for(const f of fs){toast(`Lädt ${++n}/${fs.length}…`);try{const r=await upload(f);put('ideas',{id:uid(),img:r.v?'':r.id,vid:r.v?r.id:'',note:'',tags:[],shootId:sid,created:Date.now()})}catch(err){toast(err?.message||'Hat nicht geklappt');break}}
  toast(n===fs.length?`${n} ${n===1?'Datei':'Dateien'} hinzugefügt`:'Abgebrochen');
});

/* ---------- am Set ---------- */
const dur=m=>m>=60?`${Math.floor(m/60)} h ${Math.round(m%60)} min`:`${Math.max(1,Math.round(m))} min`;
function lightNow(s){
  const sd=sunDay(s);if(!sd)return '';if(s.date!==today())return sunTxt(sd);
  const t=lightNow2(s,sd),u=sd.set!=null?'Untergang '+mm(sd.set):'';return t?t+(u?'<br><small style="color:var(--mut);font-weight:600">'+u+'</small>':''):u;
}
function lightNow2(s,sd){const n=new Date(),m=n.getHours()*60+n.getMinutes(),cur=sd.runs.find(r=>m>=r.a&&m<=r.b);if(!cur)return '';
  if(cur.k==='gold'||cur.k==='blue')return `<span style="color:${PH[cur.k][1]}">${PH[cur.k][0]} noch ${dur(cur.b-m)}</span>`;
  const g=sd.runs.find(r=>r.k==='gold'&&r.a>m);return g?`Golden Hour in ${dur(g.a-m)}`:'';
}
let runT;
let wake=null;
async function stayAwake(){try{if(S.run&&!document.hidden&&(!wake||wake.released))wake=await navigator.wakeLock.request('screen');if(!S.run)wake?.release()}catch{}}
function openRun(){stayAwake();document.body.classList.add('running');renderRun();$('#run').classList.add('on');document.body.style.overflow='hidden';clearInterval(runT);runT=setInterval(()=>{const el=$('#rlight'),s=S.run&&S.shoots[S.run.sid];if(el&&s){el.innerHTML=lightNow(s);el.style.display=el.innerHTML?'':'none'}},30000)}
function closeRun(){document.body.classList.remove('running');S.run=null;stayAwake();wake?.release?.().catch(()=>{});clearInterval(runT);$('#run').classList.remove('on');$('#run').innerHTML='';document.body.style.overflow='';if(S.late)render()}
function runGo(dir){const l=runList(S.run.sid);S.run.fin=false;S.run.i=clamp(S.run.i+dir,0,l.length-1);renderRun()}
function renderRun(){
  const R=S.run,s=R&&S.shoots[R.sid],el=$('#run');if(!s){closeRun();return}
  const l=runList(s.id),eo=shotsOf(s.id);if(!l.length){closeRun();return}R.i=clamp(R.i,0,l.length-1);
  const x=l[R.i],di=dropInfo(s,eo),en=eo.indexOf(x)+1,idea=x.ideaId&&S.ideas[x.ideaId],ln=idea&&safe(idea.link),lt=lightNow(s),dn=l.filter(y=>y.done).length;
  const top=`<div class="rtop"><button class="btn ic ghost" data-a="closeRun" aria-label="Schließen">${I(IC.x)}</button><b>${R.fin?'Fertig':`${R.i+1} von ${l.length}`}</b><span class="rlight" id="rlight" ${lt?'':'style="display:none"'}>${lt}</span></div>
  <div class="dots">${l.map((y,j)=>`<i class="${y.done?'d':''} ${j===R.i&&!R.fin?'c':''}"></i>`).join('')}</div>`;
  if(R.fin){el.innerHTML=top+`<div class="fin"><h2>Alles im Kasten</h2><p class="hint">${dn} von ${l.length} Shots gedreht. Sauber.</p>${(s.status||'geplant')==='geplant'?`<button class="btn pri" data-a="runShot">Shooting als gedreht markieren</button>`:''}<button class="btn" data-a="runBack">Zurück zu den Shots</button><button class="btn ghost" data-a="closeRun">Schließen</button></div>`;return}
  const sp=[['Kamera',`${CAMS[x.cam||'p3'].s} · ${camTxt(x)}`],...(isF(x)?[['Format',x.fmt||'4:5'],['Look',[x.angle,x.size].filter(Boolean).join(' · ')||'–'],['Belichtung',[apTxt(x),x.ss].filter(Boolean).join(' · ')||'–']]:[['Format',`${x.fmt||'9:16'} · ${x.fps||30} fps${slow(x.fps||30)}`],['Look',[x.angle,x.size].filter(Boolean).join(' · ')||'–'],['Bewegung',[x.move,x.beats?x.beats+(x.beats==1?' Beat':' Beats'):''].filter(Boolean).join(' · ')||'–']])];
  const med=idea&&(idea.vid||idea.img)?media(idea,'full'):idea&&ttBox(idea)?ttBox(idea):`<span class="big">${en}</span>`;
  el.innerHTML=top+`<div class="rmed" id="rmed">${med}${ln&&!(idea.vid||idea.img)&&!isTT(ln)?`<a class="btn" href="${esc(ln)}" target="_blank" rel="noopener">${I(IC.ext)}Referenz auf ${esc(dom(ln))} öffnen</a>`:''}</div>
  <div class="rinfo" id="rinfo"><h2><span>${en}</span> ${esc(x.title||'Shot ohne Titel')}</h2>${di&&di.shot===x||x.light||isF(x)?`<div class="tags">${isF(x)?'<span class="tag k">Foto</span>':''}${di&&di.shot===x?'<span class="tag dr">Drop-Shot</span>':''}${x.light?`<span class="tag l">${lightL(x.light)}</span>`:''}</div>`:''}<div class="spec">${sp.map(([k,v])=>`<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>${x.note?`<p class="rnote">${esc(x.note)}</p>`:''}</div>
  <div class="rbot"><button class="btn" data-a="runNav" data-v="-1" aria-label="Vorheriger Shot" ${R.i?'':'disabled'}>${I(IC.back)}</button><button class="btn ${x.done?'':'pri'}" data-a="runDone">${x.done?'Doch nochmal drehen':I(IC.check)+'Im Kasten'}</button><button class="btn" data-a="runNav" data-v="1" aria-label="Nächster Shot" ${R.i<l.length-1?'':'disabled'}>${I('M9 18l6-6-6-6')}</button></div>`;
}
let sw=null;
$('#run').addEventListener('pointerdown',e=>{sw=e.target.closest('video,a,button')?null:{x:e.clientX,y:e.clientY}});
$('#run').addEventListener('pointerup',e=>{if(!sw||!S.run||S.run.fin)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)runGo(dx<0?1:-1)});

/* ---------- actions ---------- */
let taps=[];
const SF=['title','color','date','time','spotId','place','ll','song','artist','songLink','bpm','drop','start','notes','status'];
const A={
  fab(){if(S.cmp){cmpStop();render()}A[fabOf()[1]]()},
  focusTl(){const el=$('#tl-x');if(!el)return;el.scrollIntoView({block:'center'});el.focus({preventScroll:true})},
  close:closeSheet,
  backup(){bk=null;openSheet('backup',null,{})},
  bkAll(){saveBackup(true)},bkLite(){saveBackup(false)},
  bkPick(){$('#bfile').click()},bkNo(){bk=null;reSheet()},
  async bkGo(el){if(!bk||el.disabled)return;el.disabled=true;el.textContent='Lädt…';try{await Store.restore(bk);S.pw={};bk=null;closeSheet();toast('Backup geladen')}catch(e){toast('Laden fehlgeschlagen: '+(e?.message||'Fehler'));el.disabled=false;el.textContent='Backup laden'}},
  gps(el){
    if(!navigator.geolocation){toast('Standort geht auf diesem Gerät nicht');return}
    const d=sh();el.disabled=true;el.textContent='Suche Standort…';
    navigator.geolocation.getCurrentPosition(p=>{if(sh()!==d)return;d.ll=p.coords.latitude.toFixed(5)+', '+p.coords.longitude.toFixed(5);if(S.sheet.k==='shoot')d.spotId='';reSheet()},
      e=>{if(sh()===d)reSheet();toast(e.code===1?'Standort ist gesperrt. Erlaub ihn in den iPhone-Einstellungen unter Datenschutz, Ortungsdienste.':'Kein Standort gefunden. Im Parkhaus hilft oft ein Platz am Rand.')},{enableHighAccuracy:true,timeout:20000,maximumAge:60000});
  },
  async pasteLink(){
    const d=sh();let t='';try{t=await navigator.clipboard.readText()}catch{toast('Kein Zugriff. Halt das Link-Feld gedrückt und tippe auf Einsetzen.');return}
    const m=t.match(/https?:\/\/\S+/);if(!m){toast('In der Zwischenablage ist kein Link');return}if(sh()!==d)return;d.link=m[0];d.tt='';reSheet();
  },
  async ttPlay(el){
    const box=el.closest('.tt,.rmed'),{link,id}=el.dataset;let v=el.dataset.tt;if(!navigator.onLine){toast('Kein Internet. Gespeicherte Videos laufen auch offline.');return}
    if(!v){el.disabled=true;el.lastChild.textContent='Lädt…';v=await ttResolve(link);if(!box.isConnected||!el.isConnected)return;
      if(!v){el.closest('.ttp').innerHTML=`<p class="hint">Diesen Link kann die App nicht selbst abspielen. Speicher das Video in TikTok und füg es hier hinzu.</p><a class="btn" href="${esc(safe(link))}" target="_blank" rel="noopener">${I(IC.ext)}In TikTok öffnen</a>`;return}
      if(id&&S.ideas[id]?.link===link)patch('ideas',id,{tt:v});if(sh()&&S.sheet.k==='idea'&&sh().link===link)sh().tt=v}
    box.innerHTML=`<iframe src="https://www.tiktok.com/player/v1/${v}?autoplay=1&loop=1&rel=0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen title="TikTok-Video"></iframe>`;box.classList.add('on');
  },
  newShoot(){openSheet('shoot',null,{title:'',color:'#a9adb2',date:'',time:'',spotId:'',place:'',ll:'',song:'',artist:'',songLink:'',bpm:'',drop:'',start:'',notes:''})},
  editShoot(){const s=S.shoots[S.route.id];if(!s)return;const d={};SF.forEach(f=>d[f]=s[f]??'');d.ll=s.ll||(s.lat!=null?s.lat+', '+s.lng:'');openSheet('shoot',s.id,d)},
  saveShoot(){
    const{id,d}=S.sheet,cur=id?S.shoots[id]:null,ll=parseLL(d.ll),n={...(cur||{}),id:id||uid()};SF.forEach(f=>{if(d[f]!==undefined)n[f]=d[f]});
    n.lat=ll?ll[0]:null;n.lng=ll?ll[1]:null;n.ll=d.ll||'';if(!cur){n.status='geplant';n.created=Date.now();n.plan={north:0,items:[defCar()]};n.timeline=[]}
    if(S.pw[n.id])n.plan=S.pw[n.id];
    S.sunT=null;put('shoots',n);closeSheet();if(!cur){S.tab='shots';go('s-'+n.id)}
  },
  dupShoot(){
    const s=S.shoots[S.route.id];if(!s)return;const nid=uid(),map={};const l=shotsOf(s.id);l.forEach(x=>map[x.id]=uid());
    const plan=clean(planOf(s));plan.items.forEach(it=>{if(it.shotId)it.shotId=map[it.shotId]||''});
    put('shoots',{...clean(s),id:nid,title:(s.title||'Shooting')+' (Kopie)',date:'',time:'',status:'geplant',timeline:[],plan,created:Date.now()});
    l.forEach(x=>put('shots',{...clean(x),id:map[x.id],shootId:nid,done:false,created:Date.now()}));
    S.tab='shots';go('s-'+nid);setTimeout(()=>{S.route={v:'shoot',id:nid};A.editShoot();toast('Kopie angelegt. Auto und Datum anpassen.')},50);
  },
  planToTl(){
    const s=S.shoots[S.route.id],dp=drehplan(s);if(!dp)return;const eo=shotsOf(s.id),old=s.timeline||[];
    const add=dp.map(g=>({id:uid(),auto:1,t:g.w&&g.w[0]!=null?mm(g.w[0]):'',x:`${lightL(g.k)}: `+g.shots.map(x=>`Shot ${eo.indexOf(x)+1} ${x.title||''}`.trim()).join(', ')}));
    patch('shoots',s.id,{timeline:[...old.filter(x=>!x.auto),...add]});toast('Drehplan im Ablauf',()=>patch('shoots',s.id,{timeline:old}));
  },
  newSpot(){openSheet('spot',null,{name:'',ll:'',notes:'',img:''})},
  editSpot(el){const x=S.spots[el.dataset.id];if(x)openSheet('spot',x.id,{name:x.name||'',ll:x.ll||(x.lat!=null?x.lat+', '+x.lng:''),notes:x.notes||'',img:x.img||''})},
  saveSpot(){const{id,d}=S.sheet;if(!d.name.trim()){toast('Gib dem Spot einen Namen');return}const ll=parseLL(d.ll);put('spots',{...(id?S.spots[id]:{created:Date.now()}),name:d.name.trim(),ll:d.ll||'',lat:ll?ll[0]:null,lng:ll?ll[1]:null,notes:d.notes||'',img:d.img||'',id:id||uid()});closeSheet()},
  delSpot(){const x=S.spots[S.sheet.id];closeSheet();del('spots',x.id);toast('Spot gelöscht',()=>put('spots',x))},
  shootAt(el){const x=S.spots[el.dataset.id];if(!x)return;A.newShoot();const d=sh();d.spotId=x.id;d.place=x.name||'';d.ll=x.ll||(x.lat!=null?x.lat+', '+x.lng:'');reSheet()},
  saveAsSpot(){const d=sh(),ll=parseLL(d.ll);if(!ll)return;const id=uid();put('spots',{id,name:d.place,ll:d.ll,lat:ll[0],lng:ll[1],notes:'',img:'',created:Date.now()});d.spotId=id;reSheet();toast('Spot gespeichert')},
  delShoot(){const id=S.sheet.id,s=S.shoots[id],l=shotsOf(id);closeSheet();del('shoots',id);l.forEach(x=>del('shots',x.id));go('shoots');toast('Shooting gelöscht',()=>{put('shoots',s);l.forEach(x=>put('shots',x))})},
  info(){S.info=!S.info;render()},
  tab(el){S.tab=el.dataset.v;S.sel=null;S.info=false;history.replaceState(null,'','#s-'+S.route.id+'-'+S.tab);render();window.scrollTo({top:0})},
  newShot(){const l=shotsOf(S.route.id),last=l[l.length-1];openSheet('shot',null,{shootId:S.route.id,title:'',...(isF(last)?{kind:'foto',lens:last.lens||'',ap:last.ap||'',ss:last.ss||''}:{lens:last?.lens||''}),cam:last?.cam||'p3',feq:last?.feq||20,fmt:last?.fmt||'9:16',fps:last?.fps||30,beats:isF(last)?0:4,angle:'',size:'',move:'',note:'',ideaId:''})},
  editShot(el){const x=S.shots[el.dataset.id];if(x)openSheet('shot',x.id,{...x})},
  saveShot(){const{id,d}=S.sheet,l=shotsOf(d.shootId);const n={...(id?S.shots[id]:{}),...d,id:id||uid()};delete n._more;delete n._tpl;delete n._tt;delete n._b;delete n._m;fit(n);if(!id){n.o=(l.length?Math.max(...l.map(x=>x.o??0)):0)+1;n.created=Date.now();n.done=false}put('shots',n);closeSheet()},
  delShot(){const x=S.shots[S.sheet.id];closeSheet();del('shots',x.id);toast('Shot gelöscht',()=>put('shots',x))},
  mvShot(el){const x=S.shots[S.sheet.id],l=shotsOf(x.shootId),i=l.findIndex(y=>y.id===x.id),j=i+(+el.dataset.v);if(j<0||j>=l.length)return;const a=l.map((y,k)=>({...y,o:k}));[a[i].o,a[j].o]=[j,i];a.forEach((y,k)=>{if(y.o!==(l[k].o??-1))put('shots',y)});S.sheet.d.o=a[i].o;toast(`Jetzt Shot ${j+1}`)},
  toggleShot(el){const x=S.shots[el.dataset.id];if(x)put('shots',{...x,done:!x.done})},
  newIdea(){openSheet('idea',null,{link:'',note:'',tags:[],img:'',shootId:S.route.v==='shoot'?S.route.id:''})},
  editIdea(el){const x=S.ideas[el.dataset.id];if(x)openSheet('idea',x.id,{...x,tags:[...(x.tags||[])]})},
  saveIdea(){const{id,d}=S.sheet;if(!d.link&&!d.note&&!d.img&&!d.vid){toast('Leer. Link, Notiz oder Bild rein.');return}const n={...(id?S.ideas[id]:{}),...d,id:id||uid()};if(!id)n.created=Date.now();put('ideas',n);closeSheet();toast('Idee gespeichert')},
  delIdea(){const x=S.ideas[S.sheet.id];closeSheet();del('ideas',x.id);toast('Idee gelöscht',()=>put('ideas',x))},
  ideaToShot(){const{id,d}=S.sheet;const iid=id||uid();put('ideas',{...(id?S.ideas[id]:{created:Date.now()}),...d,id:iid});const l=shotsOf(d.shootId);openSheet('shot',null,{shootId:d.shootId,title:(d.note||'').split('\n')[0].slice(0,80),cam:'p3',feq:20,fmt:'9:16',fps:30,beats:4,angle:'',size:'',move:'',note:'',ideaId:iid});if(S.route.v!=='shoot'||S.route.id!==d.shootId){S.tab='shots';go('s-'+d.shootId)}},
  pickImg(){$('#file').click()},pickImgs(){$('#files').click()},
  rmImg(){S.sheet.d.img='';if(S.sheet.k==='idea')S.sheet.d.vid='';reSheet()},
  more(){sh()._more=1;reSheet()},
  tpl(el){const d=sh(),fo=isF(d),x=(fo?FTPL:TPL)[+el.dataset.v];if(!d.title||d.title===d._tt)d.title=x.t;Object.assign(d,{light:x.light||'',cam:x.cam,lens:x.lens||'',feq:x.feq,fmt:x.fmt||'9:16',angle:x.angle,size:x.size},fo?{ap:x.ap,ss:x.ss}:{fps:x.fps,move:x.move,beats:x.beats},{_tpl:+el.dataset.v,_tt:x.t});reSheet()},
  startRun(el){const sid=el.dataset.id,l=runList(sid);if(!l.length)return;const i=l.findIndex(x=>!x.done);S.run={sid,i:i<0?0:i,fin:i<0};openRun()},
  runNav(el){runGo(+el.dataset.v)},
  runDone(){const l=runList(S.run.sid),x=l[S.run.i];if(!x)return;const was=!!x.done;put('shots',{...x,done:!was});
    if(was){renderRun();return}
    const n=l.length;for(let k=1;k<=n;k++){const j=(S.run.i+k)%n;if(!l[j].done&&j!==S.run.i){S.run.i=j;renderRun();return}}S.run.fin=true;renderRun()},
  runBack(){S.run.fin=false;renderRun()},
  runShot(){const s=S.shoots[S.run.sid];if(s)patch('shoots',s.id,{status:'gedreht'});closeRun();toast('Als gedreht markiert')},
  closeRun(){closeRun()},
  addTag(){const el=$('#f-newtag'),v=el.value.trim();if(!v)return;const d=sh();d.tags=[...new Set([...(d.tags||[]),v])];reSheet()},
  assign(){openSheet('assign',null,{})},
  doAssign(el){const x=S.ideas[el.dataset.id];if(x)put('ideas',{...x,shootId:S.route.id});reSheet()},
  ifl(el){S.ifl=el.dataset.v;render()},itag(el){S.itag=S.itag===el.dataset.v?null:el.dataset.v;render()},
  chip(el){
    const d=sh();if(!d)return;const f=el.dataset.f;let v=el.dataset.n||f==='feq'?+el.dataset.v:el.dataset.v;
    if(f==='kind'&&isF(d)===(v==='foto'))return;
    if(el.dataset.m){const a=new Set(d[f]||[]);a.has(v)?a.delete(v):a.add(v);d[f]=[...a]}
    else{d[f]=(String(d[f])===String(v)&&['angle','size','move','ap','ss'].includes(f))?'':v;if(f==='kind'){if(isF(d)){d._b=d.beats;d._m=d.move;if(!id0()&&d._tpl==null){d.cam='em10';d.lens='p25';d.feq=50;d.fmt='4:5'}}else{d.beats=d._b||4;d.move=d._m||''}delete d._tpl;fit(d)}if(f==='cam'){d.feq=v==='p3'?20:50;d.lens=v==='p3'?'':'p25';if(!CAMS[v].fps.includes(+d.fps))d.fps=30}if(f==='lens')d.feq=v==='p25'?50:28;if(isF(d))fit(d)}
    reSheet();
  },
  tap(){const n=performance.now();if(taps.length&&n-taps[taps.length-1]>2000)taps=[];taps.push(n);if(taps.length>9)taps.shift();const b=$('#tapb');if(taps.length<3){b.textContent='Weiter tippen…';return}const avg=(taps[taps.length-1]-taps[0])/(taps.length-1),bpm=Math.round(60000/avg);sh().bpm=bpm;$('#f-bpm').value=bpm;b.textContent=bpm+' BPM'},
  delTl(el){const s=S.shoots[S.route.id],old=s.timeline||[];patch('shoots',s.id,{timeline:old.filter(x=>x.id!==el.dataset.id)});toast('Eintrag gelöscht',()=>patch('shoots',s.id,{timeline:old}))},
  async cmpOn(){
    const sid=S.route.id,D=window.DeviceOrientationEvent;if(!D){toast('Dieses Gerät hat keinen Kompass');return}
    if(D.requestPermission){let ok='';try{ok=await D.requestPermission()}catch{}if(ok!=='granted'){toast('Kompass ist gesperrt. Schließ die App ganz, starte sie neu und tippe dann auf Erlauben.');return}}
    const s=S.shoots[sid];if(!s||S.route.id!==sid||S.tab!=='set')return;
    cmpStop();S.sel=null;S.cmp={sid,n:planOf(s).north||0,got:false,acc:0,t:setTimeout(()=>{if(S.cmp&&!S.cmp.got){cmpStop();render();toast('Kein Kompass gefunden. Stell den Norden von Hand ein.')}},5000)};
    addEventListener('deviceorientation',onHead);render();toPlan();
  },
  cmpNo(){cmpStop();render()},
  cmpOk(){const c=S.cmp,s=c&&S.shoots[c.sid];if(!s||!c.got)return;const n=Math.round(c.n)%360;cmpStop();workPlan(s).north=n;savePlan(s);render();toast('Plan ist ausgerichtet')},
  zoom(el){const v=el.dataset.v,s=S.shoots[S.route.id];if(v==='fit')fitPlan(s,$('#plan'));else S.pv.w=clamp(S.pv.w*(v==='in'?0.75:1.33),4,90);drawPlan()},
  inPlan(el){
    const x=S.shots[el.dataset.id],s=x&&S.shoots[x.shootId];if(!s)return;let it=camFor(x);const neu=!it;
    if(neu){const p=workPlan(s);it=placeCam(p,x);p.items.push(it);savePlan(s)}
    S.tab='set';S.info=false;S.sel=it.id;S.pv=null;history.replaceState(null,'','#s-'+s.id+'-set');render();toPlan();
    if(neu)toast('Kamera steht. Zieh sie, wohin du willst.',()=>{const p=workPlan(s);p.items=p.items.filter(i=>i.id!==it.id);S.sel=null;savePlan(s);render()});
  },
  addCam(){const[s,p]=curItem();if(!s)return;const c=carOf(p),n=p.items.filter(i=>i.t==='cam').length,a=(-90+n*55)*RAD,x=r1(c.x+Math.cos(a)*5),y=r1(c.y+Math.sin(a)*5);const it={id:uid(),t:'cam',x,y,r:Math.round(Math.atan2(c.y-y,c.x-x)/RAD),cam:'p3',feq:20,fmt:'9:16',path:'',sweep:90};const l=shotsOf(s.id).filter(x=>!p.items.some(i=>i.shotId===x.id));if(l[0])it.shotId=l[0].id;p.items.push(it);S.sel=it.id;savePlan(s);render()},
  addMark(){const[s,p]=curItem();if(!s)return;const it={id:uid(),t:'mark',kind:'person',label:'',x:r1(S.pv.cx+1.5),y:r1(S.pv.cy+1.5)};p.items.push(it);S.sel=it.id;savePlan(s);render()},
  pdel(){const[s,p,it]=curItem();if(!it||it.t==='car')return;p.items=p.items.filter(i=>i!==it);S.sel=null;savePlan(s);render();toast('Gelöscht',()=>{const q=workPlan(s);q.items.push(it);savePlan(s);render()})},
  pdup(){const[s,p,it]=curItem();if(!it)return;const n={...structuredClone(it),id:uid(),x:r1(it.x+1),y:r1(it.y+1),shotId:''};if(n.ex!=null){n.ex+=1;n.ey+=1}p.items.push(n);S.sel=n.id;savePlan(s);render()},
  prot(el){const[s,p,it]=curItem();if(!it)return;it.r=((it.r+(+el.dataset.v))%360+360)%360;savePlan(s);drawPlan()},
  pset(el){
    const[s,p,it]=curItem();if(!it)return;const f=el.dataset.f;let v=el.dataset.v;
    if(f==='size'){const z=SIZES[v];it.L=z[0];it.W=z[1];savePlan(s)}
    else if(f==='kind'){it.kind=v;savePlan(s)}
    else if(f==='path'){it.path=v;if(v==='line'&&it.ex==null){it.ex=r1(it.x+Math.cos((it.r+90)*RAD)*4);it.ey=r1(it.y+Math.sin((it.r+90)*RAD)*4)}savePlan(s)}
    else setSpec(f,f==='feq'?+v:v,true);
    $('#panel').innerHTML=panelH(s);drawPlan();
  }
};

document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();const h=g.dataset.go;if(h.startsWith('s-'))S.tab=S.tab||'shots';go(h);window.scrollTo({top:0});return}
  const el=e.target.closest('[data-a]');if(!el||e.target.closest('a[href]'))return;const f=A[el.dataset.a];if(f){e.preventDefault();f(el)}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(S.sheet)closeSheet();else if(S.run)closeRun()}
  if(S.run&&!S.sheet&&!S.run.fin&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))runGo(e.key==='ArrowRight'?1:-1);
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.click()}
  if(e.key==='Enter'&&e.target.id==='f-newtag'){e.preventDefault();A.addTag()}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='tlf')return;e.preventDefault();const s=S.shoots[S.route.id],t=$('#tl-t').value,x=$('#tl-x').value.trim();if(!x||!s)return;
  S.tlT='';const n=tmin(t);if(n!=null)S.tlT=mm(n+15);
  patch('shoots',s.id,{timeline:[...(s.timeline||[]),{id:uid(),t,x}]});const el=$('#tl-x');if(el){el.value='';el.focus()}const te=$('#tl-t');if(te)te.value=S.tlT;
});
// sheet inputs
$('#sp').addEventListener('input',e=>{
  const el=e.target,d=sh();if(!d)return;
  if(el.dataset.r==='freal'){d.feq=+el.value*2;const l=$('#sfl');if(l)l.textContent=camTxt(d);return}
  const f=el.dataset.f;if(!f)return;
  if(f==='link'){const m=el.value.match(/https?:\/\/\S+/);if(m&&m[0]!==el.value.trim()){el.value=m[0]}}
  d[f]=el.value;
  if(f==='ll'){const h=$('#h-ll');if(h)h.innerHTML=llHint(el.value);if(S.sheet.k==='shoot'&&!d.spotId&&!!parseLL(el.value)!==!!$('[data-a=saveAsSpot]')&&d.place){reSheet();const n=$('#f-ll');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}}}
  if(f==='spotId'){const sp=S.spots[el.value];if(sp){d.place=sp.name||'';d.ll=sp.ll||(sp.lat!=null?sp.lat+', '+sp.lng:'')}reSheet()}
  if(f==='link'){d.tt='';const h=$('#h-link');if(h)h.innerHTML=linkHint(safe(el.value.trim()))}
});
$('#sp').addEventListener('change',e=>{if(e.target.dataset.r==='freal')reSheet()});
// panel inputs (in #app)
$('#app').addEventListener('input',e=>{
  const el=e.target,r=el.dataset.r;if(!r||S.route.v!=='shoot')return;
  if(r==='sun'){const s=S.shoots[S.route.id];if(!s)return;S.sunT={sid:s.id,m:+el.value};$('#sunl').innerHTML=sunLbl(s,S.sunT.m);drawPlan();return}
  const[s,p,it]=curItem();if(!s)return;
  if(r==='north'){p.north=+el.value;const c=document.querySelector('.compass svg');if(c)c.style.transform=`rotate(${p.north}deg)`;el.previousElementSibling.textContent=`Norden ausrichten · ${p.north}°`;drawPlan();return}
  if(!it)return;
  if(r==='freal'){setSpec('feq',+el.value*2,false);const l=$('#fl');if(l)l.textContent=focalTxt('em10',+el.value*2)}
  else if(r==='sweep'){it.sweep=+el.value;const l=$('#swl');if(l)l.textContent=el.value+'°'}
  else if(r==='label')it.label=el.value;
  const ro=$('#ro');if(ro&&it.t==='cam')ro.innerHTML=roH(frame(it,carOf(p),spec(it)));
  drawPlan();
});
$('#app').addEventListener('change',e=>{
  if(e.target.id==='p-status'){const s=S.shoots[S.route.id],old=s?.status||'geplant',v=e.target.value;e.target.blur();if(s){patch('shoots',s.id,{status:v});toast('Status: '+statL(v),()=>patch('shoots',s.id,{status:old}))}return}
  const el=e.target,r=el.dataset.r;if(!r||r==='sun'||S.route.v!=='shoot')return;const[s,p,it]=curItem();if(!s)return;
  if(r==='north'||r==='sweep'||r==='label'){savePlan(s);return}
  if(!it)return;
  if(r==='freal'){setSpec('feq',+el.value*2,true);$('#panel').innerHTML=panelH(s)}
  else if(r==='shotId'){it.shotId=el.value;savePlan(s);$('#panel').innerHTML=panelH(s);drawPlan()}
});
let rT;addEventListener('resize',()=>{clearTimeout(rT);rT=setTimeout(()=>{if($('#plan'))drawPlan()},120)});
addEventListener('hashchange',()=>{const o=S.route.v+S.route.id;readRoute();render();if(o!==S.route.v+S.route.id)window.scrollTo(0,0)});

/* ---------- boot ---------- */
// iOS beendet Apps im Hintergrund. Offene Formulare und der Set-Modus werden deshalb gemerkt.
const KEY='shoot-planer-stand';
function remember(){try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),hash:location.hash,tab:S.tab,ifl:S.ifl,run:S.run,sheet:S.sheet&&!['backup','assign'].includes(S.sheet.k)?{k:S.sheet.k,id:S.sheet.id,d:S.sheet.d}:null}))}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cmpStop();remember()}else{stayAwake();if(!S.sheet&&!S.run&&!S.drag)render()}});
addEventListener('pagehide',remember);
addEventListener('online',()=>{for(const k in wxTry)if(!wxTry[k].run)delete wxTry[k];if(!S.sheet&&!S.run&&!S.cmp)render()});
let last={};try{last=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
if(Date.now()-(last.at||0)>12*36e5)last={};
if(last.hash&&!location.hash)history.replaceState(null,'',last.hash);
if(last.tab)S.tab=last.tab;if(last.ifl)S.ifl=last.ifl;if(last.run)S.runPend=last.run;
readRoute();render();initDb([last.sheet?.d?.img,last.sheet?.d?.vid]);
if(last.sheet)Store.init().then(()=>{const{k,id,d}=last.sheet,col={shoot:'shoots',shot:'shots',idea:'ideas',spot:'spots'}[k];if(!S.sheet&&col&&(!id||S[col][id]))openSheet(k,id,d)}).catch(()=>{});

const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const alone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
if(ios&&!alone)$('#inst').hidden=false;
$('#instX').onclick=()=>{$('#inst').hidden=true};

if('serviceWorker'in navigator){
  navigator.serviceWorker.ready.then(()=>{S.offline=true;if(S.sheet?.k==='backup'&&!bk)reSheet()});
  const had=!!navigator.serviceWorker.controller;let re=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!re){re=true;remember();location.reload()}});
  navigator.serviceWorker.register('sw.js').then(reg=>{
    const ask=w=>toast('Neue Version ist da',()=>w.postMessage('update'),'Laden');
    if(reg.waiting&&had)ask(reg.waiting);
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ask(w)})});
  }).catch(()=>{});
}
}
