const $ = id => document.getElementById(id);
const input = $('commentsInput'), fileInput = $('fileInput');
let winners = [], history = [], toastTimer;
function splitLines(text){ return text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean); }
function parseEntry(line){
  // Aceita formatos @usuario — comentário, usuario,comentário e linhas simples.
  const csv = line.match(/^"?([^",;]+)"?\s*[,;]\s*"?(.+?)"?$/);
  if(csv) return {user:cleanUser(csv[1]), comment:csv[2].trim()};
  const separated = line.match(/^(@?[\w.\-]{2,30})\s*(?:[-–—:|]\s*)(.+)$/);
  if(separated) return {user:cleanUser(separated[1]), comment:separated[2].trim()};
  const user = line.match(/@[\w.]+/);
  return {user:user ? user[0] : `Participante ${''}`, comment:line};
}
function cleanUser(v){return v.trim().replace(/^@/,'').replace(/^"|"$/g,'').trim();}
function getEntries(){
  const lines=splitLines(input.value);
  let entries=lines.map(parseEntry);
  // Ignora cabeçalhos comuns de CSV.
  entries=entries.filter((e,i)=>!(i===0 && /^(usuario|usuário|username|user|nome)$/i.test(e.user)));
  if($('uniqueUsers').checked){
    const seen=new Set();
    entries=entries.filter(e=>{const key=e.user.toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
  }
  return entries;
}
function update(){
  const lines=splitLines(input.value), entries=getEntries();
  $('lineCount').textContent=`${lines.length} ${lines.length===1?'linha identificada':'linhas identificadas'}`;
  $('validCount').textContent=entries.length.toLocaleString('pt-BR');
  $('drawBtn').disabled=entries.length===0;
  $('winnerCount').max=Math.max(1,entries.length);
  if(Number($('winnerCount').value)>entries.length)$('winnerCount').value=Math.max(1,entries.length);
  $('dataStatus').innerHTML=entries.length
    ? `<span class="status-icon">✓</span><span><b style="color:#c7f36b">${entries.length.toLocaleString('pt-BR')} participações válidas</b> prontas para o sorteio.</span>`
    : '<span class="status-icon">i</span><span>Adicione os comentários para preparar o sorteio.</span>';
}
function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2300);}
function randomIndex(max){
  if(window.crypto?.getRandomValues){const a=new Uint32Array(1);const limit=Math.floor(0x100000000/max)*max;let n;do{crypto.getRandomValues(a);n=a[0]}while(n>=limit);return n%max;}
  return Math.floor(Math.random()*max);
}
function renderWinners(){
  $('emptyResult').hidden=winners.length>0;
  $('winnerList').innerHTML=winners.map((w,i)=>`<article class="winner-card" style="animation-delay:${i*.12}s"><div class="winner-top"><span class="winner-number">GANHADOR ${String(i+1).padStart(2,'0')}</span><span class="winner-crown">✦</span></div><div class="winner-user">@${escapeHtml(w.user)}</div><div class="winner-comment">${escapeHtml(w.comment)}</div></article>`).join('');
  $('copyBtn').disabled=!winners.length;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function draw(){
  let pool=getEntries();if(!pool.length)return;
  const amount=Math.min(Math.max(1,Number($('winnerCount').value)||1),pool.length);
  $('drawBtn').disabled=true;$('drawLabel').textContent='Sorteando...';
  $('resultsPanel').scrollIntoView({behavior:'smooth',block:'nearest'});
  $('winnerList').innerHTML='';$('emptyResult').hidden=false;$('emptyResult').innerHTML='<div class="trophy">✧</div><strong>Boa sorte aos participantes...</strong><span>Selecionando os ganhadores aleatoriamente.</span>';
  setTimeout(()=>{
    winners=[];
    for(let i=0;i<amount;i++){const idx=randomIndex(pool.length);winners.push(pool.splice(idx,1)[0]);}
    $('emptyResult').hidden=true;renderWinners();
    history.unshift({date:new Date().toLocaleString('pt-BR'),winners:[...winners]});
    renderHistory();$('drawBtn').disabled=false;$('drawLabel').textContent='Sortear novamente';$('copyBtn').disabled=false;
  },1250);
}
function renderHistory(){
  $('historyWrap').hidden=!history.length;
  $('historyList').innerHTML=history.map((h,i)=>`<div class="history-item"><span>${h.date}</span>${h.winners.map(w=>'@'+escapeHtml(w.user)).join(', ')}</div>`).join('');
}
input.addEventListener('input',update);$('uniqueUsers').addEventListener('change',update);
$('clearBtn').addEventListener('click',()=>{input.value='';winners=[];renderWinners();update();$('drawLabel').textContent='Sortear ganhador';});
$('drawBtn').addEventListener('click',draw);
$('minusBtn').addEventListener('click',()=>{$('winnerCount').value=Math.max(1,(Number($('winnerCount').value)||1)-1);});
$('plusBtn').addEventListener('click',()=>{$('winnerCount').value=Math.min(Number($('winnerCount').max)||700,(Number($('winnerCount').value)||1)+1);});
$('winnerCount').addEventListener('change',()=>{$('winnerCount').value=Math.max(1,Math.min(Number($('winnerCount').max)||700,Number($('winnerCount').value)||1));});
$('copyBtn').addEventListener('click',async()=>{const text='RESULTADO DO SORTEIO\\n'+winners.map((w,i)=>`${i+1}. @${w.user} — ${w.comment}`).join('\\n');try{await navigator.clipboard.writeText(text);showToast('Resultado copiado!')}catch(e){showToast('Não foi possível copiar automaticamente.')}});
$('clearHistory').addEventListener('click',()=>{history=[];renderHistory();});
fileInput.addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;input.value=await file.text();update();showToast(`${file.name} importado com sucesso`);fileInput.value='';});
const dz=$('dropzone');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('dragover')}));
['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('dragover')}));
dz.addEventListener('drop',async e=>{const file=e.dataTransfer.files[0];if(!file)return;if(!/\.(txt|csv)$/i.test(file.name)){showToast('Use um arquivo TXT ou CSV.');return;}input.value=await file.text();update();showToast(`${file.name} importado com sucesso`);});
update();renderWinners();