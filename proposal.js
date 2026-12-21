const eventData = {
  first:'Alex', second:'Jordan', wedding:'2027-06-12', city:'Dallas', venue:'Sample venue',
  coverage:'Cocktail hour + reception', sound:'Live saxophone + DJ', hours:4,
  investment:5500, logistics:0,
  video:'', poster:'',
  film:'media/film.mp4', filmPoster:'media/film-confetti.png'
};
const options=[
  ['Ceremony sound',document.getElementById('ceremony'),950],
  ['Violin · Ceremony','Live violin for your ceremony.',850,'violin'],
  ['Violin · Full night','Live violin from your ceremony through the reception.',1500,'violin'],
  ['Live drums','Live percussion for your reception.',1200]
];
const one=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const money=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0});
const format=d=>d.toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'});
const e=eventData, day=new Date(e.wedding+'T00:00:00Z'), date=format(day);
const fields={...e,date,names:e.first+' & '+e.second,location:[date,e.city,e.venue].join(' · '),
  hoursText:e.hours ? 'Cocktail Hour + up to '+e.hours+' hours of reception' : e.coverage,base:money(e.investment),fee:money(e.logistics)};
all('[data-key]').forEach(el=>el.textContent=fields[el.dataset.key]);
one('#travel').hidden=!e.logistics;
document.title='KNOX Signature | '+fields.names;
function fit(){
  for(const el of all('h1,h2')){
    el.style.fontSize='';
    let size=parseFloat(getComputedStyle(el).fontSize);
    while(el.scrollWidth>el.clientWidth && size>14)el.style.fontSize=--size+'px';
  }
}
fit();window.addEventListener('resize',fit);
new IntersectionObserver(([entry])=>one('header').classList.toggle('show',!entry.isIntersecting)).observe(one('#hero'));
function player(id,src,poster){
  const v=one(id+' video'), b=one(id+' button');
  new IntersectionObserver(([entry],obs)=>{
    if(entry.isIntersecting){if(poster)v.poster=poster;obs.disconnect()}
  },{rootMargin:'400px'}).observe(v);
  b.onclick=async()=>{
    all('video').forEach(other=>other.pause());
    if(!v.src)v.src=src;
    v.controls=true;b.hidden=true;
    try{await v.play()}catch{b.hidden=false;b.textContent='Retry';v.removeAttribute('src')}
  };
  v.onended=()=>{b.hidden=false;v.controls=false};
}
// One performance slot. Only override the media for a custom recording.
player('#song',e.video || 'media/knox-wedding.mp4',
  e.video ? e.poster : 'media/knox-wedding-poster.jpg');
player('#experience','media/signature.mp4','media/signature-duo.jpg');
player('#film',e.film||'media/film.mp4',e.filmPoster||'media/film-confetti.png');
all('[data-pay]').forEach(el=>el.textContent='A 50% deposit secures the date, with the remaining balance due 30 days prior to your event.');
const selected=new Set();
function update(){
  let total=e.investment+e.logistics;
  const lines=['Signature · '+money(e.investment)];
  if(e.logistics)lines.push('Logistics · '+money(e.logistics));
  all('.service button').forEach((button,i)=>{
    const active=selected.has(i);
    button.setAttribute('aria-pressed',active);
    button.textContent=active?'Remove −':'Add +';
    const [name,,price]=options[i];
    button.setAttribute('aria-label',(active?'Remove ':'Add ')+name);
    if(active){total+=price;lines.push(name+' · '+money(price))}
  });
  one('#summary').textContent=lines.join('\n');
  all('[data-total]').forEach(el=>el.textContent=money(total));
}
options.forEach(([name,detail,price,group],i)=>{
  const row=document.createElement('div');row.className='service';
  row.innerHTML='<div><h3></h3><p></p></div><div><small>Add-on</small><b></b></div><button></button>';
  row.querySelector('h3').textContent=name;
  if(typeof detail==='string')row.querySelector('p').textContent=detail;
  else row.querySelector('p').replaceWith(detail.content.cloneNode(true));
  row.querySelector('b').textContent=money(price);
  row.querySelector('button').onclick=()=>{
    if(!selected.delete(i)){
      if(group)selected.forEach(j=>{if(options[j][3]===group)selected.delete(j)});
      selected.add(i);
    }
    update();
  };
  one('#services').append(row);
});
update();
all('.reserve').forEach(button=>button.onclick=()=>one('dialog').showModal());
