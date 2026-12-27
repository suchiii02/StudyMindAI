const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let notes=load('sm_notes',[]),cards=load('sm_cards',[]),sess=load('sm_sess',0);
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',1800)}
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab,#nav button').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.t).classList.add('on');if(b.dataset.t=='quiz')newQ();rHome()});
function rHome(){$('#stats').innerHTML=[['Notes',notes.length],['Flashcards',cards.length],['Focus sessions',sess]].map(x=>`<div class="stat"><b>${x[1]}</b>${x[0]}</div>`).join('')}
// Notes (summary is a simple local keyword-based extract, not a real AI model)
function summarize(t){const s=t.match(/[^.!?\n]+[.!?]?/g)||[t];if(s.length<=3)return t;const f={};t.toLowerCase().match(/\w{4,}/g).forEach(w=>f[w]=(f[w]||0)+1);return s.map((x,i)=>[i,(x.toLowerCase().match(/\w{4,}/g)||[]).reduce((a,w)=>a+f[w],0)/Math.sqrt(x.length)]).sort((a,b)=>b[1]-a[1]).slice(0,3).sort((a,b)=>a[0]-b[0]).map(p=>s[p[0]].trim()).join(' ')}
function rNotes(){$('#nl').innerHTML=notes.length?notes.map((n,i)=>`<div class="card"><b>${esc(n.t)}</b><p>${esc(n.b)}</p>${n.s?`<p class="mu">Summary: ${esc(n.s)}</p>`:''}<button class="b o" data-s="${i}">Summarize</button><button class="b o" data-d="${i}">Delete</button></div>`).join(''):'<p class="mu">No notes yet.</p>'}
$('#nf').onsubmit=e=>{e.preventDefault();notes.unshift({t:$('#nt').value,b:$('#nb').value});save('sm_notes',notes);e.target.reset();rNotes();toast('Note saved')};
$('#nl').onclick=e=>{const d=e.target.dataset;if(d.s!=null){notes[d.s].s=summarize(notes[d.s].b)}else if(d.d!=null){notes.splice(d.d,1)}else return;save('sm_notes',notes);rNotes()};
// Flashcards
let ci=0,flip=false;
function rCards(){const v=$('#cv');if(!cards.length){v.innerHTML='<p class="mu">Add your first card above.</p>';return}ci%=cards.length;const c=cards[ci];v.innerHTML=`<div class="card fc" id="fc" tabindex="0" role="button" aria-label="Flip card">${esc(flip?c.a:c.q)}</div><p class="mu center">Card ${ci+1} of ${cards.length} · click to flip</p><div class="center"><button class="b o" id="pv">◀ Prev</button><button class="b" id="nx">Next ▶</button><button class="b o" id="dl">Delete card</button></div>`;
$('#fc').onclick=()=>{flip=!flip;rCards()};$('#fc').onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();flip=!flip;rCards()}};$('#nx').onclick=()=>{ci++;flip=false;rCards()};$('#pv').onclick=()=>{ci=(ci-1+cards.length)%cards.length;flip=false;rCards()};$('#dl').onclick=()=>{cards.splice(ci,1);save('sm_cards',cards);flip=false;rCards();rHome()}}
$('#cf').onsubmit=e=>{e.preventDefault();cards.push({q:$('#cq').value,a:$('#ca').value});save('sm_cards',cards);e.target.reset();rCards();toast('Card added')};
// Quiz (multiple choice built from your own flashcards)
let score=0,asked=0;
function newQ(){const v=$('#qv');if(cards.length<4){v.innerHTML='<div class="card">Add at least 4 flashcards to start a quiz.</div>';return}const c=cards[Math.floor(Math.random()*cards.length)];const o=[c.a,...cards.filter(x=>x.a!=c.a).map(x=>x.a).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
v.innerHTML=`<p class="mu">Score: ${score}/${asked}</p><div class="card"><b>${esc(c.q)}</b></div>`+o.map(x=>`<button class="opt">${esc(x)}</button>`).join('')+'<div id="qn"></div>';
v.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{asked++;const ok=b.textContent==c.a;if(ok)score++;v.querySelectorAll('.opt').forEach(x=>{x.disabled=true;x.classList.add(x.textContent==c.a?'ok':'no')});b.classList.toggle('no',!ok);$('#qn').innerHTML='<button class="b">Next question</button>';$('#qn button').onclick=newQ})}
// Focus timer
let left=1500,iv=null,brk=false;
function drawT(){$('#tm').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');$('#tl').textContent=brk?'Break time':'Focus session';$('#ts').textContent=iv?'Pause':'Start'}
$('#ts').onclick=()=>{if(iv){clearInterval(iv);iv=null}else iv=setInterval(()=>{if(--left<=0){if(!brk){sess++;save('sm_sess',sess);toast('Session complete!')}brk=!brk;left=brk?300:1500;rHome()}drawT()},1000);drawT()};
$('#tr').onclick=()=>{clearInterval(iv);iv=null;brk=false;left=1500;drawT()};
rHome();rNotes();rCards();drawT();
