"use strict";
const scenes=$$('#scenes .scene');
const rail=$('#steps');
const minimal=window.matchMedia('(prefers-reduced-motion: reduce)');
const chapters=['Overview','Health care','Behind the work','AI & jobs','Data centers','Rates','Ohio','Inflation'];
const story=$('#story'),frame=$('#focusFrame'),header=$('.masthead');
const outline={
 pulse:'<path d="M3 32h13l6-12 9 28 8-36 7 20h15"/>',
 group:'<circle cx="32" cy="21" r="8"/><path d="M16 51v-6a16 13 0 0 1 32 0v6M8 47v-6q0-8 10-9M56 47v-6q0-8-10-9M19 14a7 7 0 0 0-3 14M45 14a7 7 0 0 1 3 14"/>',
 school:'<path d="M4 23 32 10l28 13-28 13zM15 29v14q17 13 34 0V29M56 25v18m-2 3h4"/>',
 spark:'<path d="M36 4 11 37h18l-3 23 27-35H34z"/>',
 basket:'<path d="M6 11h8l7 31h29l6-22H17M25 27h21m-19 7h17"/><circle cx="25" cy="51" r="3"/><circle cx="46" cy="51" r="3"/>',
 book:'<path d="M32 18Q22 9 6 12v36q16-3 26 5 10-8 26-5V12q-16-3-26 6v35M12 21q7-1 13 2m-13 6q7-1 13 2m14-8q5-3 13-2m-13 10q5-3 13-2"/>',
 play:'<circle cx="32" cy="32" r="24"/><path d="M27 21 44 32 27 43z" fill="currentColor" stroke="none"/>',
 bars:'<path d="M9 53H56M12 42V31h7v11zM28 42V18h7v24zM44 42V9h7v33z"/>',
 lens:'<circle cx="27" cy="27" r="17"/><path d="m39 39 16 16M19 27l6 6 11-12"/>',
 code:'<path d="M19 18 5 32l14 14m26-28 14 14-14 14M37 9 26 55"/>',
 list:'<rect x="9" y="10" width="46" height="44" rx="2"/><path d="M9 22h46M9 33h46M9 44h46M25 10v44"/>',
 grid:'<path d="M10 10h17v17H10zm27 0h17v17H37zM10 37h17v17H10zm27 0h17v17H37z"/>',
 map:'<path d="m6 14 17-6 18 6 17-6v42l-17 6-18-6-17 6zM23 8v42m18-36v42"/>'
};
const flatIcon=k=>`<svg class="tileGlyph" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${outline[k]}</svg>`;
const stat=(v,t)=>`<span class="metric"><b>${v}</b>${t}</span>`;
const photo=(n,pos='50% 50%',scale=1)=>`<img style="object-position:${pos};transform:scale(${scale})" src="assets/previews/${n}.webp" alt="">`;
const graph=(type)=>{
 const cloud=charts.states.map(([c,name,n,p])=>`<circle cx="${12+Math.sqrt(n)*4.1}" cy="${85-(p+5.7)*1.67}" r="1.65" fill="currentColor"/>`).join('');
 const curve=(i,color)=>`<polyline fill="none" stroke="${color}" stroke-width="1.65" points="${charts.yields.slice(-170).map((v,j)=>[j*.61,86-12.5*v[i]].join(',')).join(' ')}"/>`;
 return `<svg aria-hidden="true" viewBox="0 0 100 100" class="tileGraph"><path d="M0 20H100M0 40H100M0 60H100M0 80H100M20 0V100M40 0V100M60 0V100M80 0V100" fill="none" stroke="currentColor" opacity=".12" stroke-width=".7"/>${type==='yield'?curve(2,'#a1cddd')+curve(1,'#fff'):cloud}</svg>`
};
function pixel(index,front,fill,reveal,action,backColor='ink',label='',more=''){
 const tag=action.startsWith('#')?'a':'button';
 return `<${tag} ${tag==='a'?'href="'+action+'"':'data-open="'+action+'"'} class="pixel ${more}" aria-label="${label||reveal}" style="--seq:${index%4+Math.floor(index/4)};--delay:${(index%4+Math.floor(index/4))*42}ms"><span class="rotor"><span class="side front ${fill}">${front}</span><span class="side reverse ${backColor}">${reveal}</span></span></${tag}>`
}
function board(node,tiles){
 node.innerHTML=tiles.map((spec,i)=>pixel(i,...spec)).join('')
}
const atlas=$('#atlasSource').content.cloneNode(true);
const ohioEvidence=$('#ohio .evidence'),rateChart=ohioEvidence.querySelector('.chart');
const alternate=document.createElement('div');
alternate.className='mapFrame';alternate.append(atlas);rateChart.before(alternate);
const toggle=document.createElement('div');
toggle.className='chartSwitch control';toggle.innerHTML='<button aria-pressed="true">Ohio map</button><button aria-pressed="false">Poverty comparison</button>';
ohioEvidence.prepend(toggle);
function selectOhio(isMap){
 alternate.hidden=!isMap;rateChart.hidden=isMap;
 Array.from(toggle.children).forEach((b,j)=>b.setAttribute('aria-pressed',String((j===0)===isMap)))
}
toggle.firstChild.onclick=()=>selectOhio(true);toggle.lastChild.onclick=()=>selectOhio(false);
selectOhio(true);mapInit();
const quad=(n,src)=>`<span class="quad q${n}"><img alt="" src="${src}"></span>`;
const miniMap=document.createElement('canvas');miniMap.width=miniMap.height=690;
miniMap.getContext('2d').drawImage($('#map'),326,0,1165,1165,0,0,690,690);
const mapImage=miniMap.toDataURL('image/png');
const mapTile=i=>[quad(i,mapImage),'sky',['Ohio Census','88 counties','Block groups','Explore map'][i],'#ohio','ink','Explore the Ohio Census map','mapPixel'];
board($('#mosaic'),[
 [stat('36','Students'),'red','Inside the course','course','ink'],
 [graph('yield'),'ink','Treasury yields','#rates','red'],
 [flatIcon('school'),'mist','How they learned','course','mid'],
 [stat('14','Teams'),'navy','Browse the teams','#projects','red'],
 [flatIcon('spark'),'ice','Data centers','#energy','ink'],
 mapTile(0),mapTile(1),
 ['<img src="assets/exposure.svg" alt="">','grey','AI & jobs','#work','red'],
 [graph('points'),'pink','State comparisons','#energy','red'],
 mapTile(2),mapTile(3),
 [flatIcon('basket'),'red','Personal inflation','#budget','navy'],
 [stat('13','Weekly assignments per team'),'navy','View assignments','course','red'],
 [flatIcon('play'),'mid','Watch Group 6','film-6','red'],
 ['<span class="careTile">'+flatIcon('pulse')+'Health care</span>','mist','Featured project','#healthcare','red','Group 6 featured project, AI and health care'],
 [stat('14','Final projects'),'red','Project gallery','#projects','ink']
]);
const employmentTile=i=>[quad(i,'assets/exposure.svg'),'mist',['Exposure scores','726 paired scores','AI and robotics','Open project'][i],'work-12','red','Explore Group 12’s project','researchTile'];
board($('#secondBoard'),[
 [flatIcon('list'),'mid','See the data','work-12','ink'],
 [stat('2015','First year'),'ink','Employment','#work','red'],
 [stat('2025','Last year'),'mist','Compare years','#work','ink'],
 [flatIcon('code'),'red','How AI helped','film-12-835','ink'],
 [stat('778','Occupations'),'ice','View the analysis','work-12','navy'],
 employmentTile(0),employmentTile(1),[flatIcon('lens'),'navy','Checking results','film-12-924','red'],
 [flatIcon('group'),'pink','Employment','#work','ink'],
 employmentTile(2),employmentTile(3),['<span class="metric">Group<b>12</b></span>','ink','See their work','work-12','red'],
 [photo(6,'29% 85%',2.1),'mist','Health care','film-6-531','navy'],
 [flatIcon('play'),'red','Watch the clip','film-12-924','ink'],
 [photo(9,'19% 70%',1.75),'ice','Customer service','film-9-274','navy'],
 [flatIcon('bars'),'mid','Compare growth','#work','ink']
]);
const thumbs={
 healthcare:[['list','Data','film-6-116'],[6,'AI use','film-6-865'],['lens','Feedback','film-6-1047']],
 work:[['group','Health care','film-6-531'],[9,'Service jobs','film-9-274'],['bars','Growth','work-12']],
 energy:[['spark','Power use','film-8-788'],[2,'Counties','work-2'],['bars','Prices','work-5']],
 rates:[['bars','Rates','work-3'],[7,'Live data','film-7-611'],['list','Credit','work-10']],
 ohio:[['map','Ohio','work-4'],[1,'Poverty','film-1-695'],['grid','Housing','work-14']],
 budget:[['basket','Budget','work-11'],[11,'Demo','film-11-175'],['play','AI use','film-11-900']]
};
for(const [key,items] of Object.entries(thumbs)){
 const row=document.createElement('div');row.className='miniBoard';
 row.innerHTML=items.map(([f,label,action],i)=>pixel(i,typeof f==='number'?photo(f,'center',1.25):flatIcon(f),['ice','mist','navy'][i],label,action,'red',label+(action.startsWith('film')?', watch presentation':', open project'))).join('');
 $('#'+key+' .chapterExtras').append(row)
}
rail.innerHTML=scenes.map((s,i)=>`<a href="#${s.id}" data-slide="${i}"><span>${chapters[i]}</span></a>`).join('')+'<a href="#projects"><span>Projects</span></a>';
const controlsSC=Array.from(rail.children);
const advance=$('#nextChapter');
let pinned=false,current=-1,step=0,scrollFrame=0,inGallery=false,settleTimer;
const handleNav=(idx,projects)=>{
 controlsSC.forEach((a,i)=>{
  if(i===(projects?scenes.length:idx))a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')
 });
 $$('nav a').forEach((el,i)=>i===(projects?2:idx?1:0)?el.setAttribute('aria-current','location'):el.removeAttribute('aria-current'));
 $('#advanceLabel').textContent=idx===scenes.length-1?'See all projects':idx?'Continue':'Scroll to explore';
};
function activate(idx,projects){
 if(current===idx&&inGallery===projects)return;
 const old=current;current=idx;inGallery=projects;
 if(pinned&&old>=0&&scenes[old].contains(document.activeElement)&&old!==idx){
  controlsSC[idx].focus({preventScroll:true})
 }
 if(old!==idx&&old>=0&&pinned){
  const exited=scenes[old];
  for(const cell of exited.querySelectorAll('.pixel')){cell.style.removeProperty('--turn');cell.classList.remove('pointed','trail','touched')}
 }
 story.classList.toggle('returning',old>idx);
 for(const [i,el] of scenes.entries()){
  const on=i===idx;
  el.classList.toggle('current',on);
  el.classList.toggle('done',i<idx);
  el.inert=pinned&&!on;
  if(!pinned&&on)el.classList.add('revealed')
 }
 handleNav(idx,projects)
}
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
function tick(){
 scrollFrame=0;
 const relative=header.offsetHeight-story.getBoundingClientRect().top;
 const inProjects=$('#projects').getBoundingClientRect().top<header.offsetHeight+innerHeight*.34;
 const decimal=clamp(relative/step,0,scenes.length-1);
 let idx=Math.round(decimal);
 if(!pinned){
  idx=0;
  for(const [i,el]of scenes.entries())if(el.getBoundingClientRect().top<=innerHeight*.53)idx=i
 }
 activate(idx,inProjects);
 if(pinned&&scenes[idx].querySelector('.board')&&!minimal.matches){
  const turnKey=Math.floor((decimal-idx)*8);
  if(turnKey!==lastStep&&turnKey>0&&turnKey<4){
   pulse(scenes[idx].querySelectorAll('.pixel')[[0,1,4,11][turnKey]])
  }
  lastStep=turnKey
 }
 const p=clamp((relative+2)/Math.max(1,story.offsetHeight-5));
 $('#trackProgress').style.transform='scaleX('+ (inProjects?1:p) +')';
 if(pinned&&!minimal.matches){
  const progress=clamp(decimal-idx,-.5,.5);
  frame.style.setProperty('--shift',(-progress*25).toFixed(2)+'px');
  for(const el of scenes[idx].querySelectorAll('.pixel')){
   const n=Number(el.style.getPropertyValue('--seq'));
   const phase=clamp((Math.abs(progress)-(.035+n*.026))/.30);
   el.style.setProperty('--turn',(phase*(progress<0?-1:1)*((n%2===0)?31:13)).toFixed(2)+'deg');
  }
 }
}
function settle(){
 frame.style.setProperty('--shift','0px');
 const active=scenes[current];
 if(active)for(const cell of active.querySelectorAll('.pixel'))cell.style.removeProperty('--turn')
}
function schedule(){
 if(!scrollFrame)scrollFrame=requestAnimationFrame(tick);
 clearTimeout(settleTimer);settleTimer=setTimeout(settle,170);
}
function layout(){
 const old=pinned,oldCurrent=current;
 document.documentElement.style.setProperty('--headerHeight',header.offsetHeight+'px');
 pinned=innerWidth>=750&&innerHeight>=645;
 story.classList.toggle('pinned',pinned);
 if(pinned){
  const room=frame.clientHeight-$('.guide').offsetHeight;
  if(scenes.some(page=>Math.max(...Array.from(page.children).map(el=>el.offsetHeight))>room-12))pinned=false
 }
 story.classList.toggle('pinned',pinned);
 step=Math.round(innerHeight);
 story.style.setProperty('--trackHeight',step*(scenes.length-1)+'px');
 if(old!==pinned&&oldCurrent>0&&!inGallery){
  const target=pinned?oldCurrent*step:scenes[oldCurrent].getBoundingClientRect().top+scrollY-header.offsetHeight;
  window.scrollTo({top:target,behavior:'instant'})
 }
 current=-1;tick();settle()
}
function jump(hash,push=true,instant=false){
 const target=document.getElementById(hash.slice(1));if(!target)return;
 const i=scenes.indexOf(target);
 const y=hash==='#top'||hash==='#overview'?0:i>=0&&pinned?story.getBoundingClientRect().top+scrollY-header.offsetHeight+i*step:target.getBoundingClientRect().top+scrollY-header.offsetHeight;
 if(push&&location.hash!==hash)history.pushState(null,'',hash);
 const long=pinned&&Math.abs(y-scrollY)>step*1.6;
 window.scrollTo({top:Math.max(0,y),behavior:instant||minimal.matches||long?'instant':'smooth'});
 if(instant||long||minimal.matches)tick()
}
advance.onclick=()=>jump(current===scenes.length-1?'#projects':'#'+scenes[current+1].id);
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');if(!link||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
 const url=link.getAttribute('href');
 if(!document.getElementById(url.slice(1)))return;
 event.preventDefault();
 if(url==='#ohio'&&link.closest('.board'))selectOhio(true);
 jump(url)
});
window.addEventListener('popstate',()=>jump(location.hash||'#top',false));
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',layout);
document.addEventListener('keydown',e=>{
 if(viewer.open||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea,[role=slider],.points')||!pinned||inGallery)return;
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 e.preventDefault();const i=clamp(current+(e.key==='ArrowRight'?1:-1),0,scenes.length);
 jump(i===scenes.length?'#projects':'#'+scenes[i].id);
 if(e.target.closest('#steps'))controlsSC[i].focus({preventScroll:true})
});
const progress=document.createElement('div');progress.id='trackProgress';header.appendChild(progress);
let lastStep=0,lastFlip=0;
function pulse(item){
 if(!item||minimal.matches||item.matches(':hover')||item.classList.contains('touched'))return;
 item.classList.add('touched');setTimeout(()=>item.classList.remove('touched'),580)
}
for(const area of $$('.board,.miniBoard')){
 area.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||performance.now()-lastFlip<55)return;
  const square=e.target.closest('.pixel');if(!square||square.contains(e.relatedTarget))return;
  lastFlip=performance.now();
  square.classList.add('pointed');
  const i=Array.from(area.children).indexOf(square);
  if(area.classList.contains('board')&&i>=0){
   const neighbor=i%4<3?i+1:i-1;
   if(!area.children[neighbor].querySelector('.metric'))area.children[neighbor].animate([{transform:'translateY(0)'},{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:minimal.matches?0:380})
  }
 });
 area.addEventListener('pointerout',e=>{
  const t=e.target.closest('.pixel');
  if(e.pointerType==='mouse'&&t&&!t.contains(e.relatedTarget)&&!minimal.matches){t.classList.remove('pointed');t.classList.add('trail');setTimeout(()=>t.classList.remove('trail'),160)}
 })
}
const appear=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
 if(!isIntersecting)return;
 target.classList.add('revealed');
 if(target.classList.contains('card'))appear.unobserve(target)
}),{threshold:.12});
scenes.forEach(s=>appear.observe(s));
const observeCards=()=>$$('.card').forEach(c=>appear.observe(c));
new MutationObserver(observeCards).observe($('#cards'),{childList:true});observeCards();
iconize();layout();
// A chapter in the pinned layout has its own scroll position, even though
// the chapter elements share a frame. Restore that position on direct entry.
const entryHash=location.hash;
document.fonts.ready.then(()=>{
 layout();
 if(entryHash&&location.hash===entryHash)jump(entryHash,false,true)
});

