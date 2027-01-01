const $ = s => document.querySelector(s);
const tools = {m:'3ds Max',z:'ZBrush',h:'Photoshop',p:'Substance Painter',t:'Marmoset',4:'Marmoset 4',u:'Unreal Engine 5',r:'RizomUV',k:'Knald',d:'Substance Designer'};
const detailsByFolder = {
  "Personal/202601_Chair": {
    "title": "Chair",
    "software": "mzptu",
    "source": "Saloon Interior / Old Chair Full Creation Process",
    "date": "2026.01"
  },
  "Personal/202512_Knife": {
    "title": "Knife",
    "software": "mzpth",
    "source": "Post Apocalyptic Knife by Florian Neumann",
    "date": "2025.12"
  },
  "Personal/202509_Carriage": {
    "title": "Carriage",
    "software": "mzhpu",
    "source": "Old Western Learning",
    "date": "2025.09"
  },
  "Personal/202506_Lantern": {
    "title": "Lantern",
    "software": "mzpth",
    "date": "2025.06"
  },
  "Personal/202503_Sci-fiCorridor": {
    "title": "Sci-Fi Corridor",
    "software": "mtphu",
    "date": "2025.03"
  },
  "Personal/202412_EhrhardtM17": {
    "title": "Ehrhardt M17",
    "software": "mkhp4u",
    "source": "[SCANS] Abandoned Factory Buildings – Day/Night Scene",
    "date": "2025.01"
  },
  "Personal/202309_Fireplace": {
    "title": "Fireplace",
    "software": "mzhp4",
    "date": "2023.09"
  },
  "ZBrush/stone-c": {
    "title": "Stone",
    "software": "zrp4",
    "date": "2025.01 – 04"
  },
  "ZBrush/rock-modular": {
    "title": "Rock Modular",
    "software": "zrkp4",
    "date": ""
  },
  "ZBrush/rock-arch": {
    "title": "Rock Arch",
    "software": "zkp4",
    "date": ""
  },
  "ZBrush/zbrush-assets": {
    "title": "ZBrush Assets",
    "software": "mzkp4",
    "date": ""
  },
  "ZBrush/tile": {
    "title": "ZBrush Tile",
    "software": "zkp4",
    "date": ""
  },
  "Designer/tiles": {
    "title": "Substance Tile",
    "software": "d4",
    "date": ""
  },
  "Designer/object-texture": {
    "title": "Object Texture",
    "software": "d4",
    "date": ""
  },
  "Professional/gangneung-dt": {
    "title": "Gangneung DT",
    "software": "u",
    "company": "cloud",
    "role": "Contents Cloud · Modular modeling, UVs, texturing and object placement",
    "date": "2024.09 – 2025.01"
  },
  "Professional/lexus-lm": {
    "title": "Lexus Project LM",
    "software": "u",
    "company": "cloud",
    "role": "Contents Cloud · Mesh simplification and material instances for a vehicle kiosk",
    "date": "2024.06 – 08"
  },
  "Professional/agriculture-bot": {
    "title": "Agriculture Bot",
    "software": "",
    "company": "dream",
    "role": "Dreamscape Immersive · ASU Online Dreamscape Learn",
    "date": "2022.09 – 2023.04"
  }
};

const projects=window.portfolioCatalog.map(p=>({...p,...detailsByFolder[p.group+'/'+p.folder]}));
const frames=projects.flatMap(p=>p.images.map((url,i)=>({p,url,i,thumb:p.thumbs[i]})));
const selected=['202509_Carriage','202503_Sci-fiCorridor','202601_Chair','202412_EhrhardtM17','202506_Lantern','202309_Fireplace']
  .map(folder=>projects.find(p=>p.group==='Personal'&&p.folder===folder)).filter(Boolean);
if(!selected.length)selected.push(...projects.slice(0,6));
const pad=n=>String(n).padStart(2,'0');
let slide=0;
function feature(delta){
  slide=(slide+delta+selected.length)%selected.length;
  const p=selected[slide];
  $('#cover').src=p.preview;
  $('#meter').innerHTML='<b>'+pad(slide+1)+'</b><i></i>'+pad(selected.length);
  $('#meter').style.setProperty('--progress',(slide+1)*100/selected.length+'%');
  $('#featured').textContent=p.title+' ↗';
  $('#featured').onclick=()=>openWork(p);
}
$('#hero .prev').onclick=()=>feature(-1);
$('#hero .next').onclick=()=>feature(1);
if(selected.length)feature(0);else $('.controls').hidden=true;
function swipe(element,move){
  let start;
  element.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=start.clientX-end.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(start.clientY-end.clientY)*1.5)move(Math.sign(dx));
    start=null;
  });
}
swipe($('#hero'),feature);
function card(p){
  const el=document.createElement('button');
  el.className='card';
  const image=new Image();
  image.loading='lazy';
  image.alt='';
  image.src=p.preview;
  image.onerror=()=>{image.onerror=null;image.src=p.cover||p.preview};
  el.append(image);
  const caption=document.createElement('span');
  caption.className='caption';
  const studio=p.company==='cloud'?'Contents Cloud':p.company==='dream'?'Dreamscape Immersive':'';
  const date=document.createElement('small');
  date.textContent=p.date;
  caption.append(date,p.title);
  if(studio){
    const label=document.createElement('span');
    label.className='studio';
    label.textContent=studio;
    caption.append(label);
  }
  el.append(caption);
  el.onclick=()=>openWork(p);
  return el;
}
$('#selection').append(...selected.slice(0,3).map(p=>card(p)));
const dialog=$('dialog'),thumbs=$('#thumbs'),stage=$('#stage');
let list=[],index=0,works=[],workIndex=0;
function openWork(p,company){
  works=projects.filter(item=>company?item.company===company:item.group===p.group);
  workIndex=works.indexOf(p);
  dialog.showModal();
  changeWork(0);
}
function changeWork(step){
  workIndex=(workIndex+step+works.length)%works.length;
  list=frames.filter(f=>f.p===works[workIndex]);
  lastWheel=-Infinity;
  stage.querySelectorAll('button').forEach(b=>b.hidden=works.length===1);
  thumbs.scrollTop=0;
  $('aside').scrollTop=0;
  thumbs.replaceChildren(...list.map((f,n)=>{
    const el=document.createElement('button'),img=new Image();
    img.alt=f.p.title+' '+(f.i+1);
    img.loading='lazy';
    img.src=f.thumb||f.url;
    el.append(img);
    el.onclick=()=>show(n);
    return el;
  }));
  show(0);
}
function show(n){
  index=(n+list.length)%list.length;
  const {p,url,i}=list[index];
  const art=$('#art');
  art.alt=p.title+' · '+(i+1);
  art.src=url;
  $('#counter').textContent=pad(index+1)+' / '+pad(list.length);
  $('#title').textContent=p.title;
  $('#details').innerHTML=[p.date,p.role,p.software&&'<small>Software</small>'+[...p.software].map(c=>tools[c]).join(' · '),p.source&&'<small>Source</small>'+p.source].filter(Boolean).join('<br>');
  thumbs.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const active=thumbs.children[index];
  active.setAttribute('aria-current','true');
  if(innerWidth<=760){
    thumbs.scrollLeft=active.offsetLeft-thumbs.clientWidth/2;
  }else if(active.offsetTop+active.offsetHeight>thumbs.scrollTop+thumbs.clientHeight || active.offsetTop<thumbs.scrollTop){
    thumbs.scrollTop=active.offsetTop-4;
  }
}
function move(delta){if(list.length>1)show(index+delta)}
const image=$('#art');
const detail=$('#detail'),view=$('#detailView'),artwork=$('#detailArt');
let scale=1,panX=0,panY=0,drag=null;
function clampOffset(offset,extent){
  const limit=Math.max(0,extent/2);
  return Math.max(-limit,Math.min(limit,offset));
}
function drawDetail(){
  const w=view.clientWidth,h=view.clientHeight;
  if(!w||!h||!artwork.naturalWidth)return;
  const fit=Math.min(w/artwork.naturalWidth,h/artwork.naturalHeight);
  panX=clampOffset(panX,artwork.naturalWidth*fit*scale-w);
  panY=clampOffset(panY,artwork.naturalHeight*fit*scale-h);
  artwork.style.transform='translate('+panX+'px,'+panY+'px) scale('+scale+')';
  view.classList.toggle('magnified',scale>1);
  $('#fit').textContent=Math.round(scale*100)+'%';
  $('#less').disabled=scale===1;
  $('#plus').disabled=scale===5;
}
function magnify(value,event){
  const rect=view.getBoundingClientRect();
  const x=event?event.clientX-rect.left-rect.width/2:0;
  const y=event?event.clientY-rect.top-rect.height/2:0;
  const next=Math.max(1,Math.min(5,value));
  panX=x-(x-panX)*next/scale;
  panY=y-(y-panY)*next/scale;
  scale=next;
  drawDetail();
}
function openDetail(){
  if(!image.naturalWidth||detail.open)return;
  scale=1;
  panX=panY=0;
  artwork.style.transform='none';
  artwork.alt=$('#detailName').textContent=image.alt;
  artwork.src=image.src;
  detail.showModal();
  drawDetail();
}
artwork.onload=drawDetail;
new ResizeObserver(drawDetail).observe(view);
$('#dismiss').onclick=()=>detail.close();
detail.onclose=()=>{drag=null};
detail.onclick=e=>{if(e.target===detail)detail.close()};
$('#less').onclick=()=>magnify(scale-.5);
$('#plus').onclick=()=>magnify(scale+.5);
$('#fit').onclick=()=>magnify(1);
view.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  magnify(scale-Math.sign(e.deltaY)*.25,e);
},{passive:false});
view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  view.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:panX,top:panY,moved:false};
};
view.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5)drag.moved=true;
  if(!drag.moved)return;
  panX=drag.left+dx;
  panY=drag.top+dy;
  drawDetail();
};
view.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved)magnify(scale===1?2:1,e);
  drag=null;
};
view.onlostpointercapture=()=>{drag=null};
image.onclick=openDetail;
image.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(e)}
};
swipe(stage,move);
$('#stage .prev').onclick=()=>changeWork(-1);
$('#stage .next').onclick=()=>changeWork(1);
$('#close').onclick=()=>dialog.close();
dialog.onkeydown=e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeWork(e.key==='ArrowLeft'?-1:1)}
};
let lastWheel=-Infinity;
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  if(performance.now()-lastWheel<320)return;
  lastWheel=performance.now();
  move(Math.sign(e.deltaY));
},{passive:false});
document.querySelectorAll('[data-company]').forEach(b=>b.onclick=()=>{
  const company=b.dataset.company;
  const first=projects.find(p=>p.company===company);
  if(first)openWork(first,company);
});
const cards=$('#cards'),filters=$('#filters');
function groupCards(group){
  return projects.filter(p=>p.group===group).map(p=>card(p));
}
function route(){
  if(detail.open)detail.close();
  if(dialog.open)dialog.close();
  const hash=location.hash.slice(1);
  const page=['professional','personal','all'].includes(hash)?hash:'about';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+page)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('#about').hidden=page!=='about';
  $('#gallery').hidden=page==='about';
  cards.replaceChildren();
  filters.replaceChildren();
  $('#gallery h1').textContent=page==='all'?'Works':$('nav [aria-current]').textContent;
  if(page==='all'){
    filters.hidden=true;
    for(const group of new Set(projects.map(p=>p.group))){
      const heading=document.createElement('h2');
      heading.textContent=group;
      cards.append(heading,...groupCards(group));
    }
  }else if(page==='professional'||page==='personal'){
    const groups=page==='personal'?['Personal','ZBrush','Designer']:['Professional'];
    for(const group of groups){
      const button=document.createElement('button');
      button.textContent=group;
      button.onclick=()=>{
        if(page==='personal'&&new URLSearchParams(location.search).has('watch'))sessionStorage.setItem('currentGroup',group);
        for(const b of filters.children)b.setAttribute('aria-pressed',String(b===button));
        cards.replaceChildren(...groupCards(group));
      };
      filters.append(button);
    }
    const saved=new URLSearchParams(location.search).has('watch')&&page==='personal' ? sessionStorage.getItem('currentGroup'):null;
    ([...filters.children].find(b=>b.textContent===saved)||filters.firstChild).click();
    filters.hidden=groups.length===1;
  }
  if(hash==='resume')$('#resume').scrollIntoView();
  else window.scrollTo(0,0);
}
window.onhashchange=route;
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{
  if(location.hash===a.hash){e.preventDefault();route()}
});
history.scrollRestoration='manual';
route();
$('#top').onclick=()=>window.scrollTo(0,0);
let toastTimer;
document.querySelectorAll('.email').forEach(b=>b.onclick=async()=>{
  const email='gimmex7@naver.com',toast=$('output');
  try{await navigator.clipboard.writeText(email);toast.textContent='Email copied · '+email}
  catch{toast.textContent=email}
  toast.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.hidden=true,2800);
});



if(new URLSearchParams(location.search).has('watch') && location.protocol==='file:'){
  const revision=window.catalogRevision;
  setInterval(()=>{
    const script=document.createElement('script');
    script.src='catalog.js?v='+Date.now();
    script.onload=()=>{script.remove();if(window.catalogRevision!==revision)location.reload()};
    script.onerror=()=>script.remove();
    document.head.append(script);
  },2000);
}
