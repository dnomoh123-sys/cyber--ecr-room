import {db,auth} from "./firebase-config.js";
import {signInWithEmailAndPassword,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {ref,onValue,set,get,update,remove} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const $=s=>document.querySelector(s),TOTAL=6,SECS=25;
let G={state:'lobby'},P={},S={},B=null,off=0,AN={},unA=null,qk=null,busy=false,started=false;
$('#li').onclick=()=>signInWithEmailAndPassword(auth,$('#em').value.trim(),$('#pw').value).catch(()=>$('#err').textContent='Sign-in failed.');
onAuthStateChanged(auth,u=>{if(u&&u.email&&!started){started=true;$('#login').hidden=true;$('#dash').hidden=false;init()}});
async function init(){
onValue(ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);
try{B=(await get(ref(db,'bank'))).val()}catch(e){}
if(!B)$('#msg').textContent='Question bank missing: import questions.json into the /bank node (see README).';
onValue(ref(db,'game'),s=>{G=s.val()||{state:'lobby'};if(G.qkey!=qk){qk=G.qkey;unA&&unA();AN={};if(qk)unA=onValue(ref(db,'answers/'+qk),a=>{AN=a.val()||{};draw()})}draw()});
onValue(ref(db,'players'),s=>{P=s.val()||{};draw()});onValue(ref(db,'scores'),s=>{S=s.val()||{};draw()});
setInterval(tick,250)}
const now=()=>Date.now()+off,left=()=>Math.max(0,Math.ceil(((G.endsAt||0)-now())/1000));
const rank=()=>Object.keys(P).map(u=>({n:P[u].name,s:S[u]||0})).sort((a,b)=>b.s-a.s||a.n.localeCompare(b.n));
function tick(){if(G.state=='question'){const l=left();$('#tm').textContent=l;$('#tm').classList.toggle('low',l<=5);if(l<=0)closeQ()}}
function draw(){const ids=Object.keys(P),on=ids.filter(u=>P[u].online).length,pl=$('#pl');pl.innerHTML='';
ids.sort((a,b)=>P[a].name.localeCompare(P[b].name)).forEach(u=>{const d=document.createElement('div');d.className='row';const o=document.createElement('span');o.className='dot'+(P[u].online?' on':'');const t=document.createElement('span');t.textContent=P[u].name;d.append(o,t);pl.append(d)});
$('#cnt').textContent=`${ids.length} joined · ${on} online`;
const st=G.state;$('#stt').textContent=st=='question'||st=='closed'?`${st.toUpperCase()} · QUESTION ${G.q+1} OF ${TOTAL}`:st.toUpperCase();
$('#sub').textContent=st=='question'||st=='closed'?`Submitted: ${Object.keys(AN).length} / ${ids.length}`:'';
if(st!='question')$('#tm').textContent=st=='closed'?'0':'--';
const lb=$('#lb');lb.innerHTML='';rank().forEach((r,i)=>{const d=document.createElement('div');d.className='row'+(i<3&&r.s>0?' t'+(i+1):'');const a=document.createElement('span');a.textContent=(i+1)+'. '+r.n;const b=document.createElement('span');b.className='n';b.textContent=r.s;d.append(a,b);lb.append(d)});
$('#vw').hidden=st!='final';if(st=='final')setTimeout(()=>$('#v').classList.add('open'),300);else $('#v').classList.remove('open');
const q=G.q??-1;$('#bs').disabled=!(st=='lobby'&&ids.length&&B);$('#bn').disabled=!((st=='closed'||st=='leaderboard')&&q<TOTAL-1);
$('#bl').disabled=!(st=='closed'||st=='leaderboard');$('#be').disabled=st=='lobby'||st=='final'}
async function ask(i){const k='q'+(i+1),b=B[k];await update(ref(db,'game'),{state:'question',q:i,qkey:k,endsAt:now()+SECS*1000,current:{text:b.text,options:b.options}})}
async function closeQ(){if(busy||G.state!='question')return;busy=true;try{await update(ref(db,'game'),{state:'closed'});
const sc={};Object.keys(P).forEach(u=>sc[u]=0);
for(let i=0;i<=G.q;i++){const k='q'+(i+1),a=(await get(ref(db,'answers/'+k))).val()||{};for(const u in a)if(a[u]===B[k].answer)sc[u]=(sc[u]||0)+1}
await set(ref(db,'scores'),sc)}catch(e){$('#msg').textContent='Error closing question: '+e.message}finally{busy=false}}
const go=(f)=>()=>{$('#msg').textContent='';f().catch(e=>$('#msg').textContent=e.message)};
$('#bs').onclick=go(()=>ask(0));
$('#bn').onclick=go(()=>ask(G.q+1));
$('#bl').onclick=go(()=>update(ref(db,'game'),{state:'leaderboard'}));
$('#be').onclick=go(async()=>{if(G.state=='question')await closeQ();await update(ref(db,'game'),{state:'final'})});
$('#br').onclick=go(async()=>{if(!confirm('Restart the game? Scores and answers are cleared; players stay.'))return;await remove(ref(db,'answers'));await set(ref(db,'scores'),null);await set(ref(db,'game'),{state:'lobby'})});
