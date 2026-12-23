"use strict";
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const icons={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 play:'<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z" fill="currentColor" stroke="none"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 screen:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
 notes:'<path d="M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h4"/>',
 enlarge:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6"/>',
 tab:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>'
};
function iconize(){for(const item of $$('i[data-icon]:empty'))item.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[item.dataset.icon]}</svg>`}
const ico=name=>`<i data-icon="${name}"></i>`;
const money=v=>v==null?'No estimate':'$'+Math.round(v).toLocaleString('en-US');
const measureNames=['Household income','Home value','Age','Gross rent'];
const thresholds=[[30000,45000,60000,75000,100000],[75000,110000,150000,200000,300000],[28,34,40,46,52],[550,700,850,1000,1350]];
const colors=['#deebf1','#bdd7e4','#90b9d2','#588eb3','#285c88','#0a335a'];
const fmt=(v,i)=>!v?'No estimate':i===2?v.toFixed(1)+' years':money(v);
const scaleLabel=(v,i)=>i===2?v+' yrs':v>=10000?'$'+v/1000+'k':money(v);
function mapInit(){
 const canvas=$('#map'), ctx=canvas.getContext('2d'), index=document.createElement('canvas');
 canvas.width=index.width=1800;canvas.height=index.height=1165;
 const hit=index.getContext('2d',{willReadFrequently:true});
 const size=.063,dx=360-3496*size,dy=233-4429*size;
 for(const c of [ctx,hit])c.setTransform(2.5*size,0,0,2.5*size,dx*2.5,dy*2.5);
 const paths=ohio.blocks.map(row=>new Path2D(row[1]));
 const borders=Object.values(ohio.borders).map(s=>new Path2D(s));
 const shore=new Path2D();
 for(const path of borders)shore.addPath(path);
 for(const c of [ctx,hit])c.clip(shore);
 const cityPins=[['Cleveland',4959,1922,571,61],['Columbus',3000,4877,568,236],['Cincinnati',732,6522,139,398]];
 $('#pins').innerHTML=cityPins.map(([name,x,y,lx,ly])=>{
  const xx=dx+size*x,yy=dy+size*y,dir=lx>xx?1:-1;
  return `<path d="M${xx} ${yy} L${xx+dir*Math.abs(yy-ly)} ${ly} H${lx-9*dir}" stroke="#ffffff" stroke-width="3.5" fill="none"/><path d="M${xx} ${yy} L${xx+dir*Math.abs(yy-ly)} ${ly} H${lx-9*dir}" stroke="#516c83" stroke-width="1.15" fill="none"/><circle cx="${xx}" cy="${yy}" r="5.8" fill="#c22037" stroke="#fff" stroke-width="2.4"/><text text-anchor="${dir===1?'start':'end'}" x="${lx}" y="${ly+6}">${name}</text>`
 }).join('');
 let first=true;
 function draw(){
  const m=$('#measure').selectedIndex,cut=thresholds[m];$('#tip').hidden=true;
  ctx.clearRect(-4000,-4000,16000,16000);
  ctx.lineJoin='round';ctx.lineWidth=5.5;
  paths.forEach((path,i)=>{
   const val=ohio.blocks[i][m+2];
   ctx.fillStyle=ctx.strokeStyle=val==null?'#e0e1dd':colors[cut.filter(t=>val>=t).length];ctx.fill(path);ctx.stroke(path);
   if(first){hit.fillStyle=hit.strokeStyle='#'+(i+1).toString(16).padStart(6,'0');hit.lineWidth=5.5;hit.fill(path);hit.stroke(path)}
  });
  ctx.lineWidth=11;ctx.strokeStyle='rgba(255,255,255,.76)';borders.forEach(p=>ctx.stroke(p));first=false;
  $('#scale').innerHTML=`<div>${colors.map((col,i)=>`<i style="background:${col}" title="${i===0?'Under '+scaleLabel(cut[0],m):scaleLabel(cut[i-1],m)+(i<5?' to under '+scaleLabel(cut[i],m):' and above')}"></i>`).join('')}</div><p><span>&lt;${scaleLabel(cut[0],m)}</span><span>${scaleLabel(cut[4],m)}+</span></p>`;
  canvas.setAttribute('aria-label',`Ohio census block groups shaded by ${$('#measure').selectedOptions[0].text.toLowerCase()}. Gray indicates no estimate.${cityPins.map(([name],i)=>{const c=ohio.counties[['39035','39049','39061'][i]];return ' '+c[0]+' overall, '+fmt(c[m+1],m)+'.'}).join('')}`)
 }
 draw();$('#measure').onchange=draw;
 const tip=$('#tip');
 function inspect(e){
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  const [r,g,b,a]=hit.getImageData(Math.floor(x/rect.width*canvas.width),Math.floor(y/rect.height*canvas.height),1,1).data;
  const row=ohio.blocks[(r*65536+g*256+b)-1];
  if(a<248||!row){tip.hidden=true;return}
  const m=$('#measure').selectedIndex,k=row[0],county=ohio.counties[k.slice(0,5)];
  tip.innerHTML=`${county[0]}<small>Tract ${Number(k.slice(5,11))/100} · Block group ${k.slice(-1)}</small><b>${fmt(row[2+m],m)}</b><small>County median · ${fmt(county[1+m],m)}</small>`;
  tip.hidden=false;
  tip.style.left=Math.max(0,Math.min(x+13,rect.width-tip.offsetWidth))+'px';
  tip.style.top=(y>tip.offsetHeight+10?y-tip.offsetHeight-10:y+12)+'px'
 }
 canvas.onpointermove=inspect;canvas.onclick=inspect;canvas.onpointerleave=()=>tip.hidden=true;
}
const themes=[
 ['work','AI & employment','AI exposure ≠ robotics exposure',
 'Group 12 matched 778 occupations over a decade. Jobs grew faster in the occupations most exposed to AI. The reverse held for industrial robots.',
 'Group 9 found that customer service jobs fell in 46 of 56 metro areas. The decline accelerated after 2022, though the data cannot isolate AI’s role.'],
 ['energy','Data centers','Do data centers raise electricity prices?',
 'Three teams found no consistent link between more data centers and higher electricity prices. Across 50 states, site counts explained just 4.3% of the variation in residential price changes.',
 'In five of six state pairs, electricity use grew more or fell less in the state with more data center activity. A third study tracked rents, home values and electricity costs in 42 counties.'],
 ['rates','Economic rates','When did short rates overtake long rates?',
 'In 2022, two-year Treasury yields climbed above ten-year yields. Three teams built tools that let a reader find periods like this, compare them with earlier cycles and download the underlying series.',
 'Group 3 put rates on a common timeline. Group 7 connected its dashboard to live economic data. Group 10 paired credit and lending trends with recession dates.'],
 ['ohio','Ohio Census','What does a county figure hide?',
 'Group 1 found a poverty rate of 27.7% in the third of Ohio block groups with the lowest incomes. In the highest third, it was 4.8%.',
 'Groups 4 and 13 let readers zoom into neighborhoods and download data for selected places. Group 14 built filters to compare home values in counties with similar incomes.'],
 ['budget','Personal inflation','One inflation rate. Four different budgets.',
 'A commuter spends more on fuel than a retiree in Group 11’s sample budgets. When gasoline prices rose, that difference alone changed how much inflation each household felt.',
 'The team’s Inflation Lab weights price changes by the share of a budget spent in each category. Switch budgets to compare estimates for the same month.']
];
const projects=[
 [1,'ohio','Ohio Census Explorer','Compare local income, poverty and housing patterns, then see how the team interpreted the differences.'],
 [2,'energy','The Local Price Tag of AI Infrastructure','Follow 42 counties around the start of data center construction to see what changed for residents.'],
 [3,'rates','Visualizing Economic Rates','Compare Treasury yields, mortgages and credit conditions across 120 series on a shared timeline.',479],
 [4,'ohio','Ohio Census Dashboard','Compare counties, census tracts and block groups on a map, then export a selection for analysis.',667],
 [5,'energy','Data Centers and Electricity Prices','Explore 1,476 sites across 50 states and compare changes in residential electricity prices.',686],
 [6,'work','AI and the Health Care Workforce','Compare pay and projected employment across 62 occupations, accounting for education and job type.',865],
 [7,'rates','Economic Rates Dashboard','Track credit markets and interest rates, compare maturities and download the series behind the charts.',942],
 [8,'energy','AI Power Map','Compare six pairs of states to see where electricity consumption and prices moved together.',1108],
 [9,'work','Is AI Replacing Customer Service Jobs?','Follow employment in 56 metro areas and compare the pace of decline before and after 2022.',919],
 [10,'rates','Economic Data Dashboard','See how lending, delinquencies and other measures of credit changed across economic cycles.',203],
 [11,'budget','Inflation Lab','Build a budget, change the mix of spending and see which purchases drive a personal inflation estimate.',900],
 [12,'work','AI, Robotics and Job Growth','Compare a decade of employment changes across occupations with different exposure to AI and robots.',835],
 [13,'ohio','Ohio Block Group Atlas','Choose an area, filter neighborhoods by several characteristics and compare them with the rest of Ohio.'],
 [14,'ohio','Ohio Housing Market Observatory','Compare home values and income across Ohio’s 88 counties and track statewide trends over time.']
];
const excerpts={
 work:[9,274,'Did the decline speed up after 2022?'],
 energy:[8,788,'Why demand and prices diverged'],
 rates:[7,611,'How the dashboard retrieves data'],
 ohio:[4,667,'From county totals to neighborhoods'],
 budget:[11,900,'How the team built the calculator']
};
const topic=key=>themes.find(t=>t[0]===key)[1];
const pad=n=>String(n).padStart(2,'0');
const stamp=s=>Math.floor(s/60)+':'+pad(s%60);
const outbound=(url,text,cls='')=>`<a class="${cls}" href="${url.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${text}</a>`;
function launcher(n,text,cls=''){
 const url=links[n].work;
 return url.startsWith('https:')?outbound(url,text,cls):`<button type="button" class="${cls}" data-open="work-${n}">${text}</button>`
}
function play(n,label){
 if(n===13)return outbound(links[n].film,ico('play')+'Teams · UC sign-in');
 if(n===14)return `<button data-open="notes-14">${ico('notes')}Project notes</button>`;
 return `<button data-open="film-${n}">${ico('play')}${label||'Watch · '+links[n].duration}</button>`;
}
function showProjects(){
 const q=$('#query').value.trim().toLowerCase().replace(/^g(?:roup)?\s*0?(\d+)$/,'$1'), cat=$('#filter').value;
 const rows=projects.filter(([n,k,t,d])=>(cat==='all'||k===cat)&&(/^\d+$/.test(q)?n===Number(q):[t,d,topic(k),'group '+n].join(' ').toLowerCase().includes(q)));
 $('#count').textContent=rows.length===14?'All 14 projects':rows.length+' of 14 projects';
 $('#reset').hidden=!q&&cat==='all';
 $('#cards').innerHTML=rows.map(([n,k,title,desc])=>`<article class="card${n===6?' featuredCard':''}">
 ${launcher(n,`<img src="assets/previews/${n}.webp" loading="lazy" alt="Explore ${title}${links[n].work.startsWith('https')?' in a new tab':''}">`,'shot')}
 <div class="cardIn"><div class="meta"><b>Group ${n}</b><span>${n===6?'<a href="#healthcare">Featured project</a>':topic(k)}</span></div>
 <h3>${title}</h3><p>${desc}</p>${n===13?'<span class="version">Final HTML on SharePoint. UC sign-in may be required.</span>':n===7?'<span class="version">The live dashboard may take a moment to start.</span>':''}${n===9?'<span class="version">The presentation shows a later version.</span>':''}
 <div class="links">${launcher(n,ico(n===2?'book':links[n].work.startsWith('https:')?'tab':'screen')+(n===2?'View slides':n===13?'Final project':links[n].work.startsWith('https:')?'Visit site':'Open project'))}${play(n)}</div>
 </div></article>`).join('')||'<p>No projects matched your search. Try another topic or group number.</p>';
 iconize()
}
function pickCategory(key){$('#query').value='';$('#filter').value=key;showProjects()}
$('#filter').insertAdjacentHTML('beforeend',themes.map(([k,label])=>`<option value="${k}">${label}</option>`).join(''));
$('#filter').onchange=$('#query').oninput=showProjects;
$('#reset').onclick=()=>{pickCategory('all');$('#query').focus()};
function buildHighlight(key){
 const [k,name,h,p,q]=themes.find(row=>row[0]===key), subset=projects.filter(row=>row[1]===k);
 const page=document.createElement('section');page.className='scene highlight';page.id=k;
 page.setAttribute('aria-labelledby','title-'+k);
 page.innerHTML=`<div class="narrative"><div class="kicker">${name}</div>
 <h2 id="title-${k}">${h}</h2><p>${p}</p><p>${q}</p>
 <a class="btn secondary collection" href="#projects">${ico('grid')}${subset.length===1?'View the project':'View '+subset.length+' projects'}</a></div>
 <div class="evidence"><figure class="chart"></figure><div class="chapterExtras"></div></div>`;
 $('#scenes').appendChild(page);
 page.querySelector('.collection').onclick=()=>pickCategory(key);
 const frame=page.querySelector('.chart');
 const panel=(title,caption,html,source,num)=>{frame.innerHTML=`<h4>${title}</h4><p class="chartSmall">${caption}</p>${html}<figcaption>${launcher(num,'Group '+num,'textLink')} · ${source}</figcaption>`};
 if(k==='work'){
  panel('Employment growth, 2015–25','U.S. occupations grouped by exposure to each technology',`<div class="legend"><span>Least exposed fifth</span><span>Most exposed fifth</span></div>${bars('Artificial intelligence',6.5,25.2,31,1)}${bars('Industrial robots',24,4,31,1)}`,'Employment estimates from the U.S. Bureau of Labor Statistics. Exposure measures how tasks overlap with a technology. Actual adoption varies.',12)
 }else if(k==='energy'){
  panel('Residential electricity price change','Each point represents one state, 2022–25. The line shows the fitted trend.',`<div id="scatter"></div><div class="readout" id="scatterInfo"></div>`,'Data center counts and U.S. Energy Information Administration prices. Site counts treat small and large facilities equally.',5);scatter()
 }else if(k==='rates'){
  panel('U.S. Treasury yields','Monthly averages of daily yields, through December 2025',`<div class="control" id="range"></div><div class="legend rates"><span>2 years</span><span>10 years</span></div><div id="lines"></div><div class="readout" id="yieldInfo"></div>`,'Federal Reserve Economic Data, DGS2 and DGS10.',3);
  controls('range',['5 years','10 years','26 years'],1,i=>series([60,120,312][i]))
 }else if(k==='ohio'){
  panel('Poverty rates across Ohio','Block groups ranked by income and divided into thirds',`<div class="barGroup"><b>Lowest income third</b><div class="bar"><span style="--value:79%;background:#163f63"></span>27.7%</div></div><div class="barGroup"><b>Highest income third</b><div class="bar"><span style="--value:13.69%"></span>4.8%</div></div>`,'Poverty rates for the two ends of the income distribution, as reported in the team’s Ohio analysis.',1)
 }else{
  panel('Annual inflation by budget','September 2025 to September 2026 · Illustrative household budgets',`<div class="control" id="budgetControls"></div><div id="estimate"></div>`,'Estimates use the team’s example spending and ten price categories from the Bureau of Labor Statistics.',11);
  controls('budgetControls',['Student','Family','Commuter','Retiree'],2,i=>{
   const key=['student','family','commuter','retiree'][i],values=charts.budgets[key],sum=values.reduce((a,b)=>a+b,0),parts=charts.rates.map(([name,v],j)=>[name,v*values[j]/sum]);
   const rate=parts.reduce((s,r)=>s+r[1],0),top=parts.sort((a,b)=>b[1]-a[1])[0];
   $('#estimate').innerHTML=`<div class="legend"><span>National CPI</span><span>Sample budget</span></div>${bars('',3.7,rate,9,2)}<p class="readout">${top[0]} contributed the most, adding ${top[1].toFixed(2)} percentage points to this estimate.</p>`
  })
 }
 const [team,sec,caption]=excerpts[k];
 page.querySelector('.chapterExtras').insertAdjacentHTML('beforeend',`<button class="videoCue excerpt" data-open="film-${team}-${sec}">${ico('play')}<span>${caption}<small>Group ${team} · ${stamp(sec)}</small></span></button>`);
 iconize()
}
function bars(title,a,b,limit,d){
 return `<div class="barGroup">${title?'<b>'+title+'</b>':''}${[a,b].map(v=>`<div class="bar"><span style="--value:${100*v/limit}%"></span>${v.toFixed(d)}%</div>`).join('')}</div>`
}
function controls(id,items,initial,select){
 const box=document.getElementById(id);
 box.innerHTML=items.map(item=>`<button>${item}</button>`).join('');
 const buttons=Array.from(box.children);
 const set=i=>{buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));select(i)};
 buttons.forEach((btn,i)=>btn.onclick=()=>set(i));set(initial)
}


function axis(ticks,y){
 return ticks.map(v=>`<line class="lines" x1="44" y1="${y(v)}" x2="500" y2="${y(v)}"/><text x="36" y="${y(v)+5}" text-anchor="end">${v}%</text>`).join('')
}
function scatter(){
 const pts=charts.states,x=v=>44+v*456/330,y=v=>18+(40-v)*3.72;
 const avg=i=>pts.reduce((s,v)=>s+v[i],0)/pts.length, mx=avg(2),my=avg(3);
 const m=pts.reduce((s,[,,a,b])=>s+(a-mx)*(b-my),0)/pts.reduce((s,[,,a])=>s+(a-mx)**2,0),b=my-m*mx;
 $('#scatter').innerHTML=`<svg class="viz" viewBox="0 0 520 268" role="group" aria-label="A weak positive trend across 50 states">${axis([-10,0,10,20,30,40],y)}
 ${[0,100,200,300].map(t=>`<text x="${x(t)}" y="229" text-anchor="middle">${t}</text>`).join('')}
 <text x="272" y="258" text-anchor="middle">Data center sites per state</text>
 <line x1="44" x2="${x(319)}" y1="${y(b)}" y2="${y(319*m+b)}" stroke="#b81831" stroke-width="2.8"/>
 ${pts.map(([code,name,a,v],i)=>`<circle class="points" cx="${x(a)}" cy="${y(v)}" r="5.6" data-i="${i}" tabindex="${code==='OH'?0:-1}" aria-label="${name}, ${a} sites, ${v.toFixed(1)} percent"><title>${name}</title></circle>`).join('')}</svg>`;
 const show=i=>{const [,name,a,v]=pts[i];$('#scatterInfo').textContent=`${name} · ${a} sites · ${v>0?'+':''}${v.toFixed(1)}% price change`};
 const dots=$$('.points');
 dots.forEach((c,i)=>{
  c.onpointerenter=c.onclick=c.onfocus=()=>show(i);
  c.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();dots[(i+(e.key==='ArrowRight'?1:49))%50].focus()}}
 });
 show(pts.findIndex(d=>d[0]==='OH'))
}
function series(n){
 const rows=charts.yields.slice(-n),x=i=>44+i*456/(n-1),y=v=>15+(7-v)*26;
 const plot=(index,col)=>`<polyline fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" points="${rows.map((row,i)=>x(i)+','+y(row[index])).join(' ')}"/>`;
 const first=Number(rows[0][0].slice(0,4)),length=n/12;
 const marks=n===60?[2021,2022,2023,2024,2025]:n===120?[2016,2018,2020,2022,2024]:[2000,2005,2010,2015,2020,2025];
 $('#lines').innerHTML=`<svg class="viz" viewBox="0 0 520 237" role="slider" tabindex="0" aria-label="Treasury yields by month" aria-valuemin="1" aria-valuemax="${n}">${axis([0,2,4,6],y)}
 ${marks.map(t=>`<text x="${x((t-first)*12)}" y="224" text-anchor="middle">${t}</text>`).join('')}
 ${plot(1,'#10273f')}${plot(2,'#b81831')}<line id="timeMark" y1="15" y2="197" stroke="#506b82" stroke-dasharray="3 3"/></svg>`;
 let pos=n-1;
 const svg=$('#lines svg');
 function read(i){
  pos=Math.max(0,Math.min(n-1,i));const [date,v1,v2]=rows[pos];
  const label=new Date(date+'-02').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'})+' · 2 years '+v2.toFixed(2)+'% · 10 years '+v1.toFixed(2)+'%';
  $('#yieldInfo').textContent=label;svg.setAttribute('aria-valuenow',pos+1);svg.setAttribute('aria-valuetext',label);
  for(const key of ['x1','x2'])$('#timeMark').setAttribute(key,x(pos))
 }
 svg.onpointermove=svg.onclick=e=>{const box=svg.getBoundingClientRect();read(Math.round(((e.clientX-box.left)/box.width*520-44)*(n-1)/456))};
 svg.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();read(pos+(e.key==='ArrowRight'?1:-1))}};
 read(n-1)
}
const assignments=['Find an AI Failure','Logical Reasoning and Hypothesis Testing','Systems Thinking and Dynamic Systems','Learning and the Learning Curve','The Evolution of Learning and Education','AI and the Future of Education','How LLMs Work','Testing a Cobb–Douglas Production Function','Utility Maximization and Convexity','Cryptocurrency, Blockchain and Bitcoin Prices','Strategic Decisions and Game Theory','Wage Analysis Using CPS Data','Candy Allocation and Utility Maximization'];
const course=`<article class="course"><h3>“AI should assist you. You should drive the thought process.”</h3>
<p>In this class, students learned by doing. Each week, teams took an economics problem to an AI assistant. They chose a method, directed the AI to use a specific tool or process, checked its work and shared what they learned for feedback.</p>
<p>One week, students tested a production function against national data. Another week, they built games in which two players had to make decisions without seeing each other’s choices. For the last assignment, they used the class’s own candy preferences to solve an allocation problem.</p>
<p>For their final projects, students defined the scope, found the data and revised their work over several rounds of feedback. Group 9, for instance, expanded its study from seven metro areas to 56. When asked whether jobs were already declining before 2022, the team compared two equal periods. The decline went from 7.6% to 12.3%.</p>
<h4>13 weekly assignments</h4><ul class="assign">${assignments.map((s,i)=>`<li><b>${pad(i)}</b>${s}</li>`).join('')}</ul></article>`;
const notes=`<article class="notes"><h3>How does housing affordability vary across Ohio?</h3>
<p>The student built a dashboard to compare housing costs, income and employment across Ohio’s 88 counties. A reader can map one measure while filtering counties by another, for example, comparing home values in counties with similar household incomes.</p>
<p>AI helped the student program the map and connect it to the county rankings and summary figures. The student tested successive versions and revised how the filters interact.</p>
<p class="source">Adapted from the student’s presentation captions.</p>${launcher(14,'Open project','btn primary')}</article>`;
const viewer=$('#viewer'),content=$('#body'),toolbox=$('#viewTools');
const slideNames=['The Local Price Tag of AI Infrastructure','Meet the team','Data sources','Research question and key findings','Sample construction','Geography','Comparison design','Home values','Asking rents','Utility electricity prices','Related research','How AI supported the research','How AI supported the analysis','Conclusion'];
function deck(){
 content.innerHTML=`<div class="slideStage"><img id="slide" alt=""><div class="slideNav"><button id="prev">Previous</button><span aria-live="polite" id="number"></span><button id="next">Next</button></div></div>`;
 let i=1;
 function go(v){
  i=Math.max(1,Math.min(v,14));$('#slide').src='assets/slides/g02-'+pad(i)+'.jpg';$('#slide').alt=slideNames[i-1];
  $('#number').textContent=i+' / 14 · '+slideNames[i-1];$('#prev').disabled=i===1;$('#next').disabled=i===14
 }
 $('#prev').onclick=()=>go(i-1);$('#next').onclick=()=>go(i+1);
 viewer.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};
 go(1)
}
function openView(id){
 const [kind,num,start]=id.split('-'),n=Number(num),item=projects[n-1],data=links[n],about=kind==='course',summary=kind==='notes',film=kind==='film';
 if(!about&&!item)return;
 if(!about&&kind==='work'&&data.work.startsWith('https:')){window.open(data.work,'_blank','noopener,noreferrer');return}
 if(film&&(!data.film||n===13))return;
 const label=about?'ECON 3001 · Fall 2026':`Group ${n} · ${summary?'Project notes':film?'Presentation':n===2?'Research slides':'Student project'}`;
 const title=about?'Inside the course':item[2];
 $('#vieweyebrow').textContent=label;$('#viewTitle').textContent=title;
 viewer.classList.toggle('compact',summary||about);
 viewer.onkeydown=null;content.replaceChildren();toolbox.replaceChildren();
 if(about||summary){content.innerHTML=about?course:notes}
 else if(film){
  toolbox.innerHTML=launcher(n,ico('screen')+(n===2?'Slides':'Project'),'action');
  if(n===2){
   toolbox.innerHTML+=outbound(data.film,'Open in Drive','action');
   content.innerHTML=`<iframe class="stage" title="Group 2 presentation on Google Drive" allow="fullscreen" allowfullscreen src="${data.film.replace('/view','/preview')}"></iframe>`
  }else if(data.film.startsWith('https://mailuc-my.sharepoint.com/')){
   loadUCVideo(n,item,data.film,start);
  }else{
   const file=(location.protocol==='file:'?'../':'./')+data.film;
   content.innerHTML=`<video controls playsinline preload="metadata" aria-label="Group ${n} presentation" class="stage" src="${file}${start?'#t='+Number(start):''}"></video><div class="filmBar"><button data-seek="0" class="textLink">Start from beginning</button>${item[4]?`<button class="textLink" data-seek="${item[4]}">How we used AI · ${stamp(item[4])}</button>`:''}${n===6?'<button class="textLink" data-seek="531">Wage models · 8:51</button><button class="textLink" data-seek="1047">Revising the work · 17:27</button>':''}${n===12?'<button class="textLink" data-seek="924">Checking the data · 15:24</button>':''}${n===9?'<button class="textLink" data-seek="274">Before and after 2022 · 4:34</button>':''}${outbound(file,'Open video','textLink')}</div>`;
   const v=$('video'); v.play().catch(()=>{});
   for(const button of $$('[data-seek]'))button.onclick=()=>{v.currentTime=Number(button.dataset.seek);v.play().catch(()=>{})}
  }
 }else{
  toolbox.innerHTML=play(n,'Presentation');
  for(const element of toolbox.children)element.classList.add('action');
  if(n===2)deck();
  else{
   toolbox.innerHTML+=outbound(data.work,ico('tab')+'Open in a tab','action');
   content.innerHTML=`${n===9?'<p class="noteBar">The presentation shows a later version of this project.</p>':''}<iframe class="stage" sandbox="allow-scripts allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox allow-modals" title="${title}" src="${data.work}" allow="fullscreen" allowfullscreen></iframe>`
  }
 }
 if(!about&&!summary&&document.fullscreenEnabled)toolbox.insertAdjacentHTML('beforeend',`<button title="Toggle full screen" aria-label="Toggle full screen" id="expand" class="square">${ico('enlarge')}</button>`);
 if($('#expand'))$('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('.theatre').requestFullscreen().catch(()=>viewer.classList.toggle('maximized'));
 iconize();if(!viewer.open)viewer.showModal();content.scrollTop=0;$('#close').focus({preventScroll:true})
}
viewer.onclose=()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});viewer.classList.remove('maximized');content.replaceChildren();toolbox.replaceChildren();viewer.onkeydown=null};
viewer.onclick=e=>{if(e.target===viewer){const b=viewer.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)viewer.close()}};
$('#close').onclick=()=>viewer.close();
document.addEventListener('click',e=>{
 if(!e.target.closest('#maparea'))$('#tip').hidden=true;
 const control=e.target.closest('[data-open]');
 if(control){e.preventDefault();openView(control.dataset.open)}
 if(e.target.closest('a[href="#projects"]:not(.collection)'))pickCategory('all')
});
themes.forEach(([key])=>buildHighlight(key));showProjects();iconize();

// The healthcare team matched 62 occupations. Keep the same horizontal positions in both views.
$('#careActions').innerHTML=launcher(6,ico('tab')+'Explore the study','btn primary')+
 '<button class="btn secondary" data-open="film-6">'+ico('play')+'Watch presentation</button>';
function careScatter(index){
 const pay=index===0, col=pay?2:3;
 const x=score=>56+(score+1.8)*450/3.6;
 const y=v=>pay?218-v*194/400000:218-(v+5)*194/50;
 const ticks=pay?[0,100000,200000,300000,400000]:[0,10,20,30,40];
 const focus=pay?['Anesthesiologists','Registered Nurses']:['Nurse Practitioners','Medical Transcriptionists'];
 const featured=focus.map(name=>healthJobs.find(r=>r[0]===name));
 const value=v=>pay?money(v):(v>0?'+':'')+v.toFixed(1)+'%';
 const label=(r,j)=>{
   const tx=x(r[1])-(j?55:15),ty=y(r[col])+(j?(pay?-34:-12):6);
   return `${j?'<path d="M'+(tx+5)+' '+(ty-5)+' H'+(tx+18)+' L'+(x(r[1])-7)+' '+(y(r[col])-4)+'" fill="none" stroke="#b81831" stroke-width="1.3"/>':''}<text class="careLabel" text-anchor="end" x="${tx}" y="${ty}">${r[0]}</text>`
 };
 const point=(r,i)=>{
   const key=focus.includes(r[0]);
   return `<circle data-job="${i}" class="points${key?' highlighted':''}" cx="${x(r[1])}" cy="${y(r[col])}" r="${key?7:5.7}" tabindex="${r===featured[0]?0:-1}" aria-label="${r[0]}, exposure score ${r[1].toFixed(2)}, ${value(r[col])}"/>`
 };
 $('#careAxis').textContent=pay?'Median annual pay · U.S. Bureau of Labor Statistics, 2025':'Projected job growth · U.S. Bureau of Labor Statistics, 2025–35';
 $('#carePlot').innerHTML=`<svg class="viz" viewBox="0 0 520 263" role="group" aria-label="${pay?'Median pay':'Projected employment change'} by AI exposure. Use left and right arrows to explore occupations.">
 ${ticks.map(t=>`<line class="lines" x1="56" x2="506" y1="${y(t)}" y2="${y(t)}"/><text x="48" y="${y(t)+5}" text-anchor="end">${pay?(t?'$'+(t/1000)+'k':'$0'):t+'%'}</text>`).join('')}
 <text x="56" y="250">Lower AI exposure</text><text x="506" y="250" text-anchor="end">Higher AI exposure</text>
 ${pay?`<line stroke="#b81831" stroke-dasharray="4 4" stroke-width="1.6" x1="${x(featured[0][1])}" y1="${y(featured[0][col])}" x2="${x(featured[1][1])}" y2="${y(featured[1][col])}"/>`:''}
 ${healthJobs.map((r,i)=>focus.includes(r[0])?'':point(r,i)).join('')}
 ${featured.map((r)=>point(r,healthJobs.indexOf(r))).join('')}
 ${featured.map(label).join('')}</svg>`;
 const info=$('#careInfo');
 const base=()=>{info.textContent=pay?'Both AI exposure scores round to 0.23.':'AI exposure had almost no correlation with projected job growth (r = 0.008).'};
 const dots=$$('#carePlot circle').sort((a,b)=>+a.dataset.job-+b.dataset.job);
 function show(i){
  const row=healthJobs[i];
  info.textContent=row[0]+' · '+value(row[col])+' · Exposure '+row[1].toFixed(2);
 }
 dots.forEach((dot,i)=>{
   dot.onfocus=dot.onclick=dot.onpointerenter=()=>show(i);
   dot.onpointerleave=evt=>{if(evt.pointerType==='mouse'&&!dot.matches(':focus-visible'))base()};
   dot.onblur=base;
   dot.onkeydown=e=>{
     if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
     e.preventDefault();
     const next=dots[(i+(e.key==='ArrowRight'?1:dots.length-1))%dots.length];
     dot.setAttribute('tabindex','-1');next.setAttribute('tabindex','0');next.focus({preventScroll:true})
   }
 });
 base()
}
controls('careControls',['Annual pay','Projected job growth'],0,careScatter);
iconize();

// Microsoft 365 embeds preserve OneDrive viewing permissions.
function ucPlayerUrl(link,sec,popOut=false){
 const url=new URL(link);
 const id=url.searchParams.get('UniqueId');
 if(url.hostname!=='mailuc-my.sharepoint.com'||url.protocol!=='https:'||!id)throw new Error('Expected a UC video link');
 url.search='';
 if(popOut){
   url.pathname=url.pathname.replace(/embed\.aspx$/, 'viewer.aspx');
   url.searchParams.set('sourcedoc',id);
 }else url.searchParams.set('UniqueId',id);
 const startTimeInSeconds=Math.max(0,Math.floor(Number(sec)||0));
 if(startTimeInSeconds)url.searchParams.set('nav',JSON.stringify({playbackOptions:{startTimeInSeconds}}));
 if(!popOut)url.searchParams.set('embed',JSON.stringify({af:true,ust:true}));
 url.searchParams.set('referrer',popOut?'DirectEmbedPage.Web':'StreamWebApp');
 url.searchParams.set('referrerScenario',popOut?'PopOut-PreRoll.mis.mis':'EmbedDialog.Create');
 return url.href
}
function loadUCVideo(n,item,link,start){
 const frame=document.createElement('iframe');
 frame.className='stage';
 frame.title='Group '+n+' presentation on UC OneDrive';
 frame.allow='autoplay; fullscreen; picture-in-picture';
 frame.allowFullscreen=true;
 const bar=document.createElement('div');bar.className='filmBar';
 const direct=document.createElement('a');direct.target='_blank';direct.rel='noopener noreferrer';
 direct.className='textLink';direct.textContent='Open video';
 function seek(sec){
   direct.href=ucPlayerUrl(link,sec,true);
   frame.src=ucPlayerUrl(link,sec)
 }
 function cue(sec,text){
   const button=document.createElement('button');
   button.className='textLink';button.textContent=text;button.dataset.seek=sec;
   button.onclick=()=>seek(sec);bar.append(button)
 }
 cue(0,'Start from beginning');
 if(item[4])cue(item[4],'How we used AI · '+stamp(item[4]));
 if(n===6){cue(531,'Wage models · 8:51');cue(1047,'Revising the work · 17:27')}
 if(n===12)cue(924,'Checking the data · 15:24');
 if(n===9)cue(274,'Before and after 2022 · 4:34');
 bar.append(direct);seek(start);content.replaceChildren(frame,bar)
}
