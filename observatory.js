// The snapshot is local so viewing the portfolio never needs a GitHub credential.
const stats = window.portfolioMetrics;
function formatNumber(value, english) {
  return value.toLocaleString(english ? 'en-US' : 'pt-BR');
}
function shortDate(iso, english) {
  return new Date(iso+'T00:00:00Z').toLocaleDateString(english?'en-GB':'pt-BR',
    {day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'});
}
function repoStats(repo, english) {
  const r = stats?.repos[repo];
  if (!r) return '';
  const days = Object.keys(r.days || {}).sort();
  const views = days.reduce((total,day)=>total+r.days[day],0);
  const metric = (sym,n,name) => '<span>'+icon(sym)+'<b>'+formatNumber(n,english)+'</b> '+name+'</span>';
  let range = '';
  if (days.length) {
    const first = days[0], last = days.at(-1);
    const gaps = (Date.parse(last)-Date.parse(first))/86400000 + 1 - days.length;
    const label = first===r.created && !gaps ? (english?'Since launch':'Desde o lançamento') :
      shortDate(first,english);
    range = label+' → '+shortDate(last,english);
    if (gaps) range += ' · '+gaps+(english?' missing days':' dias sem dados');
  }
  return '<div class="repo-stats">'+metric('star',r.stars,english?'Stars':'Estrelas')+
    metric('git-fork',r.forks,'Forks')+
    (days.length?metric('eye',views,english?'Views':'Visitas'):'')+
    '</div><div class="range">'+(days.length?range:(english?'Traffic unavailable':'Tráfego indisponível'))+
    '</div>'+(r.downloads!=null?'<div class="downloads">'+icon('download')+formatNumber(r.downloads,english)+' downloads</div>':'');
}
function renderActivity(english) {
  if (!stats) { $('.activity').hidden=true; return; }
  const n = value=>formatNumber(value,english);
  const d = iso=>shortDate(iso,english);
  const picker=$('#year');
  const year=picker.value || 'recent';
  picker.innerHTML='<option value="recent">'+(english?'Past year':'Último ano')+'</option>'+
    Object.keys(stats.years||{}).reverse().map(y=>'<option>'+y+'</option>').join('');
  picker.value=year;
  picker.onchange=()=>renderActivity(english);
  const activity=stats.years?.[year]||stats;
  $('#public-repos').textContent=n(stats.publicRepos)+(english?' public repositories':' repositórios públicos');
  const days = Object.keys(activity.calendar).sort();
  const values = days.map(day=>activity.calendar[day]);
  const grid = $('#calendar');
  const offset = new Date(days[0]+'T00:00Z').getUTCDay();
  const columns = Math.ceil((days.length+offset)/7);
  const top = Math.max(1,...values);
  $('#stamp').textContent=(english?'Updated ':'Atualizado em ')+d(stats.updated.slice(0,10))+' · '+stats.updated.slice(11,16)+' UTC';
  $('.numbers').innerHTML=[
    ['git-commit-horizontal',activity.commits,'Commits'],
    ['git-pull-request',activity.prs,'Pull requests'],
    ['message-square-code',activity.reviews,'Reviews'],
    ['calendar-days',values.filter(v=>v>0).length,english?'Active days':'Dias ativos']
  ].map(([sym,value,label])=>'<div>'+icon(sym)+'<strong>'+n(value)+'</strong><span>'+label+'</span></div>').join('');
  $('#annual').textContent=n(activity.total)+(english?' contributions':' contribuições');
  $('#period').textContent=d(days[0])+' — '+d(days.at(-1));
  grid.style.setProperty('--cols',columns);
  grid.setAttribute('aria-valuemax',days.length-1);
  grid.innerHTML=values.map((value,i)=>{
    const level = value ? Math.ceil(4*Math.log1p(value)/Math.log1p(top)) : 0;
    return '<b class="l'+level+'" style="grid-row:'+((i+offset)%7+1)+';grid-column:'+(Math.floor((i+offset)/7)+1)+'"></b>';
  }).join('');
  let selected;
  function show(index) {
    const i = Math.min(days.length-1,Math.max(0,index));
    if (selected===i) return;
    grid.children[selected]?.classList.remove('chosen');
    selected=i;
    grid.children[i].classList.add('chosen');
    const text=d(days[i])+' · '+n(values[i]);
    $('#selected-day').textContent=text;
    grid.setAttribute('aria-valuenow',i);
    grid.setAttribute('aria-valuetext',text);
  }
  function point(e) {
    const rect=grid.getBoundingClientRect();
    const col=Math.floor((e.clientX-rect.left)*columns/rect.width);
    const row=Math.floor((e.clientY-rect.top)*7/rect.height);
    show(col*7+row-offset);
  }
  grid.onpointermove=grid.onpointerdown=point;
  grid.onkeydown=e=>{
    const change={ArrowLeft:-1,ArrowRight:1,ArrowUp:7,ArrowDown:-7,Home:-days.length,End:days.length}[e.key];
    if(change){e.preventDefault();show(selected+change)}
  };
  show(Math.max(0,values.indexOf(top)));
}

// Adapted from LayoutGeneratorBINGO: bingo_layouts.js, generator.js and beam_worker.js.
// Isotropic elements in the XY plane. Distances in wavelengths, steering to zenith.
function coordinates(grid,radius) {
  return Array.from({length:36},(_,i)=>{
    if(grid){
      const step=radius/(2.5*Math.SQRT2);
      return [(i%6-2.5)*step,(Math.floor(i/6)-2.5)*step];
    }
    const j=i%12;
    const a=Math.floor(i/12)*2*Math.PI/3+j*Math.PI/9;
    const r=radius*(.7+.3*j)/4;
    return [r*Math.cos(a),r*Math.sin(a)];
  });
}
function halfPowerWidth(points) {
  // First half-power crossing on the positive X cut. The opposite cut is symmetric.
  let low=0,high=0;
  function power(u){
    let re=0,im=0;
    for(const [x] of points){
      re+=Math.cos(2*Math.PI*u*x);
      im+=Math.sin(2*Math.PI*u*x);
    }
    return (re*re+im*im)/points.length**2;
  }
  while(high<1 && power(high)>.5){low=high; high+=1/1024}
  if(power(high)>.5)return null;
  for(let k=0;k<18;k++){
    const mid=(low+high)/2;
    if(power(mid)>.5)low=mid;else high=mid;
  }
  return 2*Math.asin(high)*180/Math.PI;
}
function skyMap(canvas,points) {
  const size=canvas.width, center=(size-1)/2;
  const context=canvas.getContext('2d');
  const image=context.createImageData(size,size);
  const count=points.length;
  // Separate phase tables keep trigonometry out of the pixel loop.
  const table=axis=>Float32Array.from({length:size*count*2},(_,i)=>{
    const phase=(Math.floor(i/(2*count))/center-1)*2*Math.PI*points[(i>>1)%count][axis];
    return i%2?Math.sin(phase):Math.cos(phase);
  });
  const x=table(0),y=table(1);
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    if((i-center)**2+(j-center)**2>center**2)continue;
    let re=0,im=0;
    for(let a=i*count*2,b=j*count*2,end=a+count*2;a<end;a+=2,b+=2){
      re+=x[a]*y[b]-x[a+1]*y[b+1];
      im+=x[a]*y[b+1]+x[a+1]*y[b];
    }
    const db=10*Math.log10((re*re+im*im)/(count*count));
    const t=Math.max(0,1+db/30);
    const k=4*((size-j-1)*size+i);
    image.data[k]=13+345*t**1.5;
    image.data[k+1]=11+230*t**2.6;
    image.data[k+2]=17+186*t**4;
    image.data[k+3]=255;
  }
  context.putImageData(image,0,0);
}
function updateBeam(){
  const grid=$('.modes button:last-child').getAttribute('aria-pressed')==='true';
  const radius=Number($('#aperture').value);
  const points=coordinates(grid,radius);
  const ctx=$('#array').getContext('2d');
  ctx.clearRect(0,0,404,404);
  ctx.strokeStyle='#ffd19b40';ctx.lineWidth=2;
  for(let r=48;r<=192;r+=48){
    ctx.beginPath();ctx.arc(202,202,r,0,Math.PI*2);ctx.stroke();
  }
  for(const [x,y] of points){
    ctx.fillStyle='#ffb273';ctx.beginPath();ctx.arc(202+27*x,202-27*y,Math.min(6,1.6*radius),0,7);ctx.fill();
  }
  skyMap($('#beam'),points);
  const fmt=v=>v.toLocaleString(root.lang,{minimumFractionDigits:1,maximumFractionDigits:1});
  $('output').value=fmt(radius)+' λ';
  $('#width').textContent=fmt(halfPowerWidth(points))+'°';
}
function initBeam(){
  const modes=all('.modes button');
  modes.forEach(btn=>btn.onclick=()=>{
    modes.forEach(item=>item.setAttribute('aria-pressed',item===btn));
    updateBeam();
  });
  let pending;
  $('#aperture').oninput=()=>{
    cancelAnimationFrame(pending);pending=requestAnimationFrame(updateBeam);
  };
  updateBeam();
}
