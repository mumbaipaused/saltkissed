/* The news line under the tabs, as on the Pastoral Atlas of the Deccan. Reads data/ticker.json (build/news.py).
   The main story of the month first, then those of the past three days (India time), or the latest two on a quiet day.
   A story filed late has a, the day it was added: it counts from then, and still shows its own date.
   The fish, crab, curved fish and bombil part the stories. If anything fails, the line stays hidden. */
(async()=>{
 const $=i=>document.getElementById(i),box=$('news'),line=$('newsline'),track=$('newstrack'),btn=$('newsplay');
 let all;try{const r=await fetch('data/ticker.json');if(!r.ok)return;all=await r.json()}catch{return}
 all=all.filter(n=>n.t&&/^\d{4}-\d\d-\d\d$/.test(n.d)&&/^https:\/\//.test(n.u));
 const since=new Date(Date.now()+19800e3-3*864e5).toISOString().slice(0,10),top=all.find(n=>n.m),rest=all.filter(n=>n!==top);
 let now=rest.filter(n=>(n.a||n.d)>=since);if(now.length<2)now=rest.slice(0,2);
 const items=[top,...now].filter(Boolean);if(!items.length)return;
 const ART=['fish','crab','fish-curved','bombil'],day=(d,o)=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...o}),el=(t,o)=>Object.assign(document.createElement(t),o);
 const pic=k=>el('img',{src:`art/${k}.webp`,className:'sea-'+k,alt:''});
 const list=copy=>{const ul=el('ul');items.forEach((n,i)=>{const li=el('li'),a=el('a',{href:n.u,target:'_blank',rel:'noopener'});
   if(n===top)a.append(el('b',{textContent:day(n.d,{month:'long'})+'’s main story. '}));
   a.append(n.t,el('small',{textContent:n.s+', '+day(n.d,{day:'numeric',month:'short'})}));
   if(copy)a.tabIndex=-1;li.append(a,pic(ART[i%4]));
   if(i===items.length-1)for(let k=i+1;k<4;k++)li.append(pic(ART[k]));
   ul.append(li)});
  if(copy)ul.setAttribute('aria-hidden','true');return ul};
 const calm=matchMedia('(prefers-reduced-motion:reduce)');let last=0;
 const lay=()=>{if(calm.matches){track.className='';track.replaceChildren(list());line.classList.add('still');btn.hidden=true;last=0;return}
  btn.hidden=false;line.classList.remove('still');const one=list();track.replaceChildren(one);const w=one.getBoundingClientRect().width;if(!w)return;
  for(let i=0;i<Math.ceil(line.clientWidth/w);i++)track.append(list(true));
  track.style.setProperty('--w',w+'px');track.style.setProperty('--t',w/48+'s');track.className='run';last=line.clientWidth};
 box.hidden=false;lay();await Promise.all([...track.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));lay();
 new ResizeObserver(()=>{if(last&&line.clientWidth>last)lay()}).observe(line);calm.addEventListener('change',lay);
 btn.onclick=()=>{btn.textContent=box.classList.toggle('off')?'Play':'Pause'};
 line.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){line.classList.add('still');e.target.scrollIntoView({block:'nearest',inline:'center'})}});
 line.addEventListener('focusout',()=>{if(!calm.matches){line.classList.remove('still');line.scrollLeft=0}});
})();
