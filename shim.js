// Standalone backend for Care Connect (replaces the Claude-artifact claude.use('db') / claude.use('sample')).
// Data lives in this browser's localStorage, seeded with the demo people and requests.
(function(){
const KEY='cc.store.v1';
const SEED={
 profiles:{
  e1:{id:'e1',name:'Kamla Devi',role:'elder',verified:true},
  e2:{id:'e2',name:'Ramesh Sharma',role:'elder',verified:true},
  c1:{id:'c1',name:'Priya Sharma',role:'caregiver',verified:true},
  c2:{id:'c2',name:'Anil Kumar',role:'caregiver',verified:true},
  v1:{id:'v1',name:'Arjun Singh',role:'volunteer',verified:true},
  v2:{id:'v2',name:'Neha Verma',role:'volunteer',verified:true},
  v3:{id:'v3',name:'Rohan Gupta',role:'volunteer',verified:false}},
 care_links:{
  l1:{caregiver_id:'c1',elder_id:'e1',approved:true},
  l2:{caregiver_id:'c1',elder_id:'e2',approved:true},
  l3:{caregiver_id:'c2',elder_id:'e1',approved:false}},
 requests:{
  r1:{id:'r1',elder_id:'e2',task_type:'tech_help',area:'Civil Lines',when:'Tomorrow',details:'Help me set up WhatsApp video calls with my grandson',private_address:'House 14, Lane 3, Civil Lines, near Hanuman Mandir',status:'open',created_at:'2026-12-08T10:20:00.000Z'},
  r2:{id:'r2',elder_id:'e1',task_type:'errands',area:'Krishna Nagar',when:'This week',details:'Pay the electricity bill at the counter (bill is ready)',private_address:'B-27 Krishna Nagar, opposite the post office',status:'pending',created_at:'2026-12-08T07:45:00.000Z'},
  r3:{id:'r3',elder_id:'e2',task_type:'companionship',area:'Civil Lines',when:'Today',details:'Evening walk in the park, about 30 minutes',private_address:'House 14, Lane 3, Civil Lines, near Hanuman Mandir',status:'assigned',created_at:'2026-12-07T15:10:00.000Z'},
  r4:{id:'r4',elder_id:'e1',task_type:'groceries',area:'Krishna Nagar',when:'Today',details:'1 litre milk, 2 kg atta, 6 bananas',private_address:'B-27 Krishna Nagar, opposite the post office',status:'done',created_at:'2026-12-05T08:00:00.000Z'}},
 assignments:{
  r2:{request_id:'r2',volunteer_id:'v2',approved_by:null,created_at:'2026-12-08T09:00:00.000Z'},
  r3:{request_id:'r3',volunteer_id:'v1',approved_by:'c1',approved_at:'2026-12-07T17:30:00.000Z',created_at:'2026-12-07T16:00:00.000Z'},
  r4:{request_id:'r4',volunteer_id:'v1',approved_by:'c1',approved_at:'2026-12-05T09:00:00.000Z',created_at:'2026-12-05T08:30:00.000Z'}}};
const clone=o=>JSON.parse(JSON.stringify(o));
let mem=null;
function load(){if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))}catch(e){mem=null}
 if(!mem||typeof mem!=='object'){mem=clone(SEED);persist()}for(const c of Object.keys(SEED))mem[c]??={};return mem}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}}
const subs={};
function emit(c){const docs=Object.entries(load()[c]||{}).map(([id,d])=>({id,data:()=>clone(d)}));(subs[c]||[]).forEach(fn=>{try{fn({docs})}catch(e){console.error(e)}})}
function split(p){const i=p.indexOf('/');return [p.slice(0,i),p.slice(i+1)]}
const db={
 collection(c){return{onSnapshot(fn){(subs[c]??=[]).push(fn);setTimeout(()=>emit(c),0);return()=>{subs[c]=subs[c].filter(f=>f!==fn)}}}},
 doc(path){const [c,id]=split(path);return{
  async get(){const d=load()[c]?.[id];return{id,exists:!!d,data:()=>d?clone(d):undefined}},
  async set(v){load()[c][id]=clone(v);persist();emit(c)},
  async update(v){const s=load();if(!s[c][id])throw new Error('Not found');Object.assign(s[c][id],clone(v));persist();emit(c)},
  async delete(){delete load()[c][id];persist();emit(c)}}}};
// Other tabs of the same browser stay in sync.
window.addEventListener('storage',e=>{if(e.key===KEY){mem=null;Object.keys(SEED).forEach(emit)}});
// Optional real AI: /api/ai works only if ANTHROPIC_API_KEY is set on the server; otherwise the app uses its labelled offline mock.
let aiProbe=null;
const sample={async json(prompt,opts={}){const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({prompt}),signal:opts.signal});
 if(!r.ok)throw new Error('AI unavailable');return (await r.json()).result}};
window.claude={async use(cap){
 if(cap==='db')return db;
 if(cap==='sample'){aiProbe??=fetch('/api/ai').then(r=>r.ok?r.json():{enabled:false}).catch(()=>({enabled:false}));const p=await aiProbe;if(p.enabled)return sample;throw Object.assign(new Error('AI not configured'),{code:'not_granted'})}
 throw new Error('Unknown capability '+cap)}};
window.ccResetDemo=function(){if(!confirm('Reset all demo data to the starting sample?'))return;localStorage.removeItem(KEY);localStorage.removeItem('cc.me');Object.keys(localStorage).filter(k=>k.startsWith('cc.addr.')).forEach(k=>localStorage.removeItem(k));location.hash='';location.reload()};
})();
