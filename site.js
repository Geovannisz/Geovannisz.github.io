const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
all('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
const github = 'https://github.com/Geovannisz';
const networks = [
 ['GitHub',github],['LinkedIn','https://www.linkedin.com/in/umgeovanni/'],
 ['Instagram','https://www.instagram.com/geoo_garciaa/'],['YouTube','https://www.youtube.com/@doisfisicos'],
 ['ORCID','https://orcid.org/0009-0009-6458-5486'],['Lattes','https://lattes.cnpq.br/5771130741859448','graduation-cap'],
 ['IF-USP','https://web.if.usp.br/cg/pt-br/users/geovanni','landmark'],
 ['BINGO','https://bingotelescope.org/team/geovanni-fernandes-garcia/','radio-tower'],
 ['Facebook','https://www.facebook.com/Geovanni.2001'],['Twitch','https://twitch.tv/geovannisz'],
 ['Reddit','https://www.reddit.com/user/geovannisz'],['Spotify','https://open.spotify.com/user/21sojnooi5oiwo2ryumuehm3q'],
 ['Telegram','https://t.me/geovannisz'],['WhatsApp','https://wa.me/5512992615141'],
 ['Medium','https://medium.com/@umgeovanni','book-open'],['geovanni.bio','https://geovanni.bio','globe']
];
networks.forEach(([name,url,id],i)=>{
 const start = '<a href="'+url+'" title="'+name+'" aria-label="'+name+'">'+icon(id||name.toLowerCase());
 if(i<4) $('.quick').insertAdjacentHTML('beforeend',start+'</a>');
 $('.social').insertAdjacentHTML('beforeend',start+name+' ↗</a>');
});
const pages = 'https://geovanni.dev/';
const projects = [
 ['Layout Generator','LayoutGeneratorBINGO','science web','antenna','Python · JavaScript · OSKAR','Uma bancada virtual para distribuir antenas, comparar padrões de feixe e exportar configurações para o OSKAR.','A virtual workbench for placing antennas, comparing beam patterns and exporting OSKAR configurations.','https://layout.bingotelescope.org/'],
 ['Leonida Exchange','leonida-exchange','games','chart-candlestick','GTA VI · Story Mode','Criei um mercado de ações e criptoativos no celular do jogo. Notícias locais, ordens e dividendos fazem parte da experiência.','I built a stock and crypto market inside the in-game phone, complete with local news, trading orders and dividends.',github+'/leonida-exchange/releases'],
 ['SN Ia','SN_Ia','science','orbit','Cosmology · MCMC','Usei dados de supernovas do tipo Ia e cadeias de Markov para estimar parâmetros cosmológicos e medir suas incertezas.','I used Type Ia supernova data and Markov chains to estimate cosmological parameters and quantify their uncertainties.'],
 ['Spotify Radio Bridge','Spotify-Radio-Bridge','games','audio-lines','GTA VI · Windows · Spotify · Plex','Integrei Spotify, arquivos locais e playlists importadas à rádio do GTA VI, do painel do carro aos receptores portáteis.','I integrated Spotify, local audio and imported playlists into the GTA VI radio, from the car dashboard to handheld receivers.'],
 ['BINGO Telescope','BINGO-Telescope-site','science web','radio-tower','Astro · TypeScript · Tailwind','Projetei e publiquei o site oficial do radiotelescópio para apresentar a ciência, a equipe e as etapas do projeto.','I designed and launched the official radio telescope website to introduce its science, team and project stages.','https://bingotelescope.org/'],
 ['Curso Online de Física','COF','web science','book-open','COF · Web','Criei e ministrei um curso de preparação para a graduação em Física, com aulas de cálculo, álgebra linear e geometria analítica.','I designed and taught a preparatory course for physics undergraduates covering calculus, linear algebra and analytic geometry.',github+'/COF/blob/main/AulasGravadas.md'],
 ['BRICS-AGAC 2025','BRICS-AGAC-2025','web','calendar-days','João Pessoa · BRICS','Desenvolvi o site do simpósio e cuidei do fluxo de inscrições como integrante da organização local.','I built the symposium website and managed registration as part of the local organizing committee.',pages+'BRICS-AGAC-2025/'],
 ['Spiral Arrays','spiral-arrangement-of-tiles','science web','radar','Vivaldi · Web','Construí uma interface para gerar arranjos espirais de conjuntos de antenas Vivaldi.','I built an interface to generate spiral layouts of Vivaldi antenna tiles.',pages+'spiral-arrangement-of-tiles/'],
 ['Simulador de Mercado','SimuladorDeMercado','science','activity','Python · Monte Carlo','Explorei como caminhadas aleatórias e modelos da física podem reproduzir flutuações de preços.','I explored how random walks and physics models can reproduce price fluctuations.']
];
let en = false, filter = 'all';
function badges(categories){
 const labels=en?{science:'Science',games:'Games',web:'Web'}:{science:'Ciência',games:'Jogos',web:'Web'};
 return '<span class="badges">'+categories.split(' ').map(key=>'<button class="'+key+'" data-category="'+key+'">'+labels[key]+'</button>').join('')+'</span>';
}
function spark(repo){
 const days=stats?.repos[repo]?.days;
 if(!days)return '';
 const counts=Object.keys(days).sort().slice(-14).map(d=>days[d]);
 const max=Math.max(1,...counts);
 const title=(en?'Recent views per day':'Visitas recentes por dia')+' · '+counts.join(' / ');
 const bars=counts.map((v,i)=>'<rect x="'+i*7+'" y="'+(30-26*v/max)+'" width="4" height="'+(2+26*v/max)+'" rx="2"/>').join('');
 return '<svg class="spark" viewBox="0 0 98 34" role="img" aria-label="'+title+'"><title>'+title+'</title>'+bars+'</svg>';
}
function render(){
 renderActivity(en);
 $('.projects').innerHTML = projects.filter(p=>filter==='all'||p[2].includes(filter)).map(([name,repo,categories,sym,tags,pt,eng,url])=>
  '<article class="card">'+icon(sym)+spark(repo)+'<h3>'+name+'</h3><p>'+(en?eng:pt)+'</p><div class="tags">'+tags+'</div>'+repoStats(repo,en)+'<div><a href="'+github+'/'+repo+'">GitHub ↗</a>'+(url?'<a href="'+url+'">'+(en?'Visit':'Acessar')+' ↗</a>':'')+badges(categories)+'</div></article>'
 ).join('');
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));
}
render();
all('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter; render()});
$('.projects').onclick=e=>{
 const b=e.target.closest('[data-category]');
 if(!b)return;
 const control=$('[data-filter="'+b.dataset.category+'"]');
 control.click();control.focus({preventScroll:true});
 $('.filters').scrollIntoView({block:'start'});
};
$('.projects').onpointermove = e=>{
 const el=e.target.closest('.card');
 if(!el)return;
 const box=el.getBoundingClientRect();
 el.style.setProperty('--x',e.clientX-box.left+'px');
 el.style.setProperty('--y',e.clientY-box.top+'px');
};
$('#lang').onclick = ()=>{
 en=!en;
 root.lang=en?'en':'pt-BR';
 $('#lang span').textContent=en?'EN':'PT';
 $('#lang').ariaLabel=en?'Mudar para português':'Switch to English';
 all('[data-en]').forEach(el=>{
  el.dataset.pt??=el.textContent;
  el.textContent=en?el.dataset.en:el.dataset.pt;
 });
 render(); motionLabel(); updateBeam(); plotSupernovae();
};
function menu(open){
 $('nav').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
 $('#menu').innerHTML=icon(open?'x':'menu');
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.composedPath().includes(document.getElementById('menu'))&&$('nav').classList.contains('open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('#object').onclick=()=>$('dialog').showModal();
$('dialog button').onclick=()=>$('dialog').close();
const links=all('nav a');
function scrollState(){
 $('#progress').style.transform='scaleX('+scrollY/Math.max(1,root.scrollHeight-innerHeight)+')';
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.35).pop();
 links.forEach(a=>a.classList.toggle('active',a===(innerHeight+scrollY>=root.scrollHeight-3?links.at(-1):current)));
}
addEventListener('scroll',scrollState,{passive:true});
scrollState();
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',timeStyle:'medium'});
function tick(){$('time').textContent=clock.format(new Date())+' UTC'}
tick(); setInterval(tick,1000);
initBeam();
const sky=$('#stars'),ctx=sky.getContext('2d'),wave=$('#wave').getContext('2d');
let stars=[],paused=false,frame,last=0,dx=0,dy=0;
function size(){
 sky.width=sky.clientWidth;sky.height=sky.clientHeight;
 stars=Array.from({length:Math.min(1100,sky.width*sky.height/1700)},()=>[Math.random()*sky.width,Math.random()*sky.height,Math.random(),Math.random()*6.28]);
 paint(performance.now());
}
function paint(t){
 ctx.clearRect(0,0,sky.width,sky.height);
 const mx=sky.width*(sky.width <= 740 ? .53 : .73),my=sky.width<=740?58+Math.min(.35*sky.width,180):sky.height*.48;
 const radius=sky.width<=740?Math.min(sky.width*.245,127):Math.min(sky.width*.16,innerHeight*.27);
 for(const [x,y,z,a] of stars){
  const u=x+z*dx+Math.sin(a+t*.00015)*6,v=y+z*dy+Math.cos(a+t*.00012)*7;
  if((u-mx)**2+(v-my)**2<radius**2)continue;
  ctx.fillStyle=z>.7?'#ffbf84':'#fff';
  ctx.globalAlpha=(.47+.31*Math.cos(t*.001+a))*z;
  ctx.beginPath();ctx.arc(u,v,.32+z*.82,0,7);ctx.fill();
 }
 wave.clearRect(0,0,180,56);wave.fillStyle='#ffab61';
 for(let i=0;i<45;i++){
  const h=2+Math.abs(Math.sin(i*5+t*.003)*Math.cos(i*.32+t*.001))*44*Math.sin(i/45*Math.PI);
  wave.fillRect(i*4,28-h/2,2,h);
 }
}
function loop(t){
 if(t-last>32){paint(t);last=t}
 if(!paused&&scrollY<sky.height)frame=requestAnimationFrame(loop);
 else frame=null;
}
function start(){if(!frame&&!paused&&scrollY<sky.height)frame=requestAnimationFrame(loop)}
function motionLabel(){
 root.classList.toggle('paused',paused);
 $('#motion').ariaLabel=paused?(en?'Play animations':'Ativar animações'):(en?'Pause animations':'Pausar animações');
 $('#motion svg').outerHTML=icon(paused?'play':'pause');
}
$('#motion').onclick=()=>{paused=!paused;motionLabel();start()};
sky.onpointermove=e=>{dx=(e.clientX/innerWidth-.5)*18;dy=(e.clientY/innerHeight-.5)*18};
addEventListener('resize',size);
addEventListener('scroll',start,{passive:true});
size();motionLabel();start();

const reveal=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add('reveal');
  reveal.unobserve(entry.target);
 }
});
all('main>.wrap h2,figure,.lab,.reach,.social,.library a').forEach(el=>reveal.observe(el));
