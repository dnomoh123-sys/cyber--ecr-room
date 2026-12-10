import {db,auth} from "./firebase-config.js";
import {signInAnonymously} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {ref,onValue,set,get,onDisconnect,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const $=s=>document.querySelector(s);
let uid,name=null,off=0,G={state:'lobby'},S={},P={},mine=null,qk=null,built=null,unA=null,conn=false;
const show=id=>document.querySelectorAll('.scr').forEach(s=>s.hidden=s.id!==id);
const rank=()=>Object.keys(P).map(u=>({u,n:P[u].name,s:S[u]||0})).sort((a,b)=>b.s-a.s||a.n.localeCompare(b.n));
function rows(el,all){el.innerHTML='';rank().slice(0,all?50:5).forEach((r,i)=>{const d=document.createElement('div');d.className='row'+(i<3?' t'+(i+1):'')+(r.u==uid?' me':'');
const a=document.createElement('span');a.textContent=(i+1)+'. '+r.n;const b=document.createElement('span');b.className='n';b.textContent=r.s;d.append(a,b);el.append(d)})}
function presence(){if(!name||!conn)return;const r=ref(db,`players/${uid}/online`);onDisconnect(r).set(false);set(r,true)}
try{uid=(await signInAnonymously(auth)).user.uid}catch(e){$('#s-load p').textContent='Could not connect. Check firebase-config.js and that Anonymous sign-in is enabled.';throw e}
onValue(ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);
onValue(ref(db,'.info/connected'),s=>{conn=!!s.val();presence()});
const me=await get(ref(db,'players/'+uid));if(me.exists())name=me.val().name;
onValue(ref(db,'game'),s=>{G=s.val()||{state:'lobby'};if(G.qkey!=qk){qk=G.qkey;mine=null;unA&&unA();unA=null;if(qk)unA=onValue(ref(db,`answers/${qk}/${uid}`),a=>{mine=a.exists()?a.val():null;render()})}render()});
onValue(ref(db,'players'),s=>{P=s.val()||{};render()});
onValue(ref(db,'scores'),s=>{S=s.val()||{};render()});
$('#join').onclick=async()=>{const n=$('#nm').value.trim().replace(/\s+/g,' '),e=$('#err');e.textContent='';
if(!n)return e.textContent='Please enter your name.';
const all=(await get(ref(db,'players'))).val()||{};
if(Object.values(all).some(p=>p.name.toLowerCase()==n.toLowerCase()))return e.textContent='That name is already taken. Choose another.';
try{await set(ref(db,'players/'+uid),{name:n,online:true,joinedAt:serverTimestamp()});name=n;presence();render()}catch(x){e.textContent='Could not join. Try again.'}};
function build(){const o=$('#ops');o.innerHTML='';G.current.options.forEach((t,i)=>{const b=document.createElement('button');b.className='opt';const l=document.createElement('b');l.textContent='ABCD'[i];const s=document.createElement('span');s.textContent=t;b.append(l,s);
b.onclick=async()=>{if(mine!=null||left()<=0)return;[...o.children].forEach(x=>x.disabled=true);b.classList.add('sel');
try{await set(ref(db,`answers/${qk}/${uid}`),i)}catch(e){[...o.children].forEach(x=>x.disabled=false);b.classList.remove('sel')}};o.append(b)})}
const left=()=>Math.max(0,Math.ceil(((G.endsAt||0)-(Date.now()+off))/1000));
function render(){if(!name)return show(uid?'s-join':'s-load');
$('#me').textContent=name;const st=G.state;
if(st=='question'&&G.current){if(built!=qk){built=qk;build();$('#qn').textContent=`QUESTION ${G.q+1} OF 6`;$('#qt').textContent=G.current.text}show(mine!=null?'s-sub':'s-q')}
else if(st=='closed'){$('#sc').textContent=S[uid]||0;show('s-closed')}
else if(st=='leaderboard'){rows($('#lb'));show('s-lb')}
else if(st=='final'){const r=rank(),i=r.findIndex(x=>x.u==uid);$('#fr').textContent=`${name}: SCORE ${S[uid]||0} / 6 · Rank ${i+1} of ${r.length}`;rows($('#flb'),1);show('s-final');setTimeout(()=>$('#v').classList.add('open'),300)}
else{$('#v')?.classList.remove('open');show('s-wait')}}
setInterval(()=>{if(G.state!='question')return;const l=left();for(const id of['tq','ts']){const e=$('#'+id);e.textContent=l;e.classList.toggle('low',l<=5)}
$('#bq').style.width=(l/25*100)+'%';if(l<=0)[...$('#ops').children].forEach(x=>x.disabled=true)},200);
