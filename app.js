const $=id=>document.getElementById(id),modal=$('modal'),track=$('track'),motion=$('pause')
const words=['Alta-costura','Vestidos de noiva','Bordados à mão','Sob medida','Renda francesa','Véus e mantilhas','Casamento civil','Prova exclusiva'].map(t=>'<span>'+t+'</span>').join('')
track.innerHTML='<div>'+words+'</div><div aria-hidden="true">'+words+'</div>'
function pause(s){track.classList.toggle('still',s);motion.textContent=s?'▶':'Ⅱ';motion.setAttribute('aria-label',s?'Reproduzir faixa':'Pausar faixa')}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
motion.onclick=()=>pause(!track.classList.contains('still'))
function menu(s){$('nav').classList.toggle('open',s);$('menu').setAttribute('aria-expanded',s)}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
const dresses=[['Celeste','Romântico','Renda floral','Mangas longas de renda com motivos florais e acabamento delicado nos punhos.'],['Alba','Clássico','Cetim estruturado','Corpo sem alças e saia ampla de cetim com pregas que desenham a cintura.'],['Íris','Leve','Chiffon','Alças finas e camadas leves de chiffon para cerimônias ao ar livre.'],['Cora','Clássico','Crepe de seda','Decote quadrado e uma linha contínua de crepe, com a opção de cauda removível.'],['Flora','Romântico','Tule bordado','Decote ombro a ombro e aplicações florais sobre camadas de tule.'],['Lia','Civil','Curto','Comprimento curto com estrutura leve para o civil ou para a festa.']]
let chosen=new Set(),category='Todos'
try{chosen=new Set(JSON.parse(localStorage.getItem('linelle-fav')||'[]').filter(i=>Number.isInteger(i)&&dresses[i]))}catch{}
function render(c=category){
category=c
$('count').textContent=chosen.size||''
$('filters').innerHTML=['Todos','Romântico','Clássico','Leve','Civil'].map(v=>`<button aria-pressed="${v===c}" onclick="render('${v}')">${v}</button>`).join('')
$('grid').innerHTML=dresses.map(([n,k,f],i)=>c!=='Todos'&&k!==c?'':`<article><button class="view" onclick="detail(${i})"><span class="photo p${i}"></span><h3>${n}</h3><span>${f}</span></button><button class="heart" aria-pressed="${chosen.has(i)}" aria-label="Favoritar ${n}" onclick="toggle(${i})">${chosen.has(i)?'♥':'♡'}</button></article>`).join('')}
render()
function toggle(i){if(chosen.has(i))chosen.delete(i);else chosen.add(i);try{localStorage.setItem('linelle-fav',JSON.stringify([...chosen]))}catch{}render()}
function show(t,h){menu(false);$('body').innerHTML='<h2 id="title">'+t+'</h2>'+h;if(!modal.open)modal.showModal();modal.scrollTop=0}
function detail(i){const [n,k,f,d]=dresses[i];show(n,`<div class="photo p${i}"></div><p>${d}</p><button class="link" onclick="toggle(${i});detail(${i})">${chosen.has(i)?'Remover dos favoritos':'Salvar nos favoritos'}</button><button class="btn" onclick="book(${i})">Experimentar ${n}</button>`)}
function favorites(){show('Meus favoritos',chosen.size?[...chosen].map(i=>`<div class="fav"><button onclick="detail(${i})">${dresses[i][0]}</button><button class="link" onclick="toggle(${i});favorites()">Remover</button></div>`).join('')+'<button class="btn" onclick="book()">Agendar prova</button>':'<p>Toque no coração dos vestidos para guardar sua seleção neste navegador.</p><a href="#colecao" class="btn" onclick="modal.close()">Ver coleção</a>')}
function now(){return new Date(Date.now()-10800000).toISOString().slice(0,16)}
function slots(day,time=now()){let d=new Date(day+'T12:00:00Z').getUTCDay();return (d<2||!day?[]:d===6?['09:00','10:30','12:00']:['09:00','10:30','13:30','15:00','16:30']).filter(t=>day+'T'+t>time)}
function send(t){window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener,noreferrer')}
function book(i){
const names=[...new Set([i,...chosen])].filter(n=>dresses[n]).map(n=>dresses[n][0]).join(', ')
show('Agendar prova',`<form id="form">${names?'<p>Seleção · '+names+'</p>':''}<label>Seu nome<input required id="person" pattern=".*\\S.*" maxlength="80" autocomplete="given-name"></label><label>Interesse<select id="service"><option>Prova da coleção</option><option>Sob medida</option><option>Locação</option><option>Casamento civil</option><option>Véus e acessórios</option></select></label><label>Data da visita<input required type="date" id="date" min="${now().slice(0,10)}"></label><label>Horário<select required id="hour"><option value="">Selecione a data</option></select></label><label>Data do casamento (opcional)<input id="wedding" type="date" min="${now().slice(0,10)}"></label><p>Demonstração. Escolha o contato no WhatsApp e revise a mensagem antes de enviar. A visita depende de confirmação do ateliê.</p><button class="btn">Solicitar pelo WhatsApp</button></form>`)
const refresh=()=>{let day=$('date').value,a=slots(day);$('wedding').min=day;$('hour').innerHTML=a.length?a.map(t=>'<option>'+t+'</option>').join(''):'<option value="">Sem horários. Escolha outra data.</option>'}
$('date').oninput=refresh
$('form').onsubmit=e=>{e.preventDefault();let day=$('date').value,t=$('hour').value,w=$('wedding').value,br=d=>d.split('-').reverse().join('/');if(!slots(day).includes(t))return refresh();send('Olá, Linelle! Sou '+$('person').value.trim()+'. Gostaria de agendar uma visita em '+br(day)+' às '+t+'. Interesse em '+$('service').value+'. '+(names?'Vestidos: '+names+'. ':'')+(w?'Casamento em '+br(w)+'. ':'')+'Há disponibilidade?')}}
