(async function(){
const $=s=>document.querySelector(s);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const q=new URLSearchParams(location.search).get('lang');
let L=['en','id'].includes(q)?q:store.get('lang')||((navigator.language||'').toLowerCase().startsWith('id')?'id':'en');if(!T[L])L='en';
// A view of the site for women's health and data clients: add ?focus=women to the address.
const FW=new URLSearchParams(location.search).get('focus')==='women';
const own=(S,k)=>FW&&pick(S,k+'_women',L)||pick(S,k,L);
const st={topic:FW?'women':'',ps:'',plink:false,pall:false,yr:'',kind:'',us:'',uall:false,dot:''};let D,live=Promise.resolve(null);
// Everything is written as text nodes, so CV content can never run as code.
function h(tag,a,...kids){const e=document.createElement(tag);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(9))if(c!=null&&c!==false&&c!=='')e.append(c);return e}
const ext=(l,name)=>h('a',{href:l[1],target:'_blank',rel:'noopener','aria-label':name?`${lab(l[0],L)}: ${name}`:null},lab(l[0],L));
const links=(o,extra)=>{const a=parseLinks(o.links);if(!a.length&&extra)a.push(extra);return a.length?h('div',{class:'links'},a.map(l=>ext(l,pick(o,'title',L)))):null};
const topics=o=>(o.topics||'').split(/[;,]\s*/).filter(Boolean);
const meta=o=>where(o,L);
const cvBtn=(v,c,label)=>h('button',{class:'btn '+(c||''),'data-cv':v,type:'button'},label||T[L].download);
const item=(o,sub)=>h('li',{class:'item'},h('div',{class:'y'},span(o,T[L])),h('div',{},h('h3',{},pick(o,'title',L)),h('p',{class:'meta'},sub==null?meta(o):sub),pick(o,'detail',L)&&h('p',{},pick(o,'detail',L)),links(o)));
function sec(id,title,...k){return h('section',{class:'sec wrap',id},h('h2',{},title),...k)}
function map(){
 const t=T[L],P=D.projects||[],end=Math.max(...P.map(o=>+o.start||0)),beg=2016,ys=[];for(let y=beg;y<=end;y++)ys.push(y);
 const yr=o=>Math.max(beg,+o.start);
 const rows=Object.keys(t.topics).map(k=>h('div',{class:'row'},h('button',{type:'button','aria-pressed':st.topic===k,onclick(){st.topic=st.topic===k?'':k;st.pall=true;draw();$('#projects').scrollIntoView()}},t.topics[k]),
  h('div',{class:'cells',style:`--n:${ys.length}`},ys.map(y=>h('div',{class:'cell'},P.filter(o=>topics(o)[0]===k&&yr(o)===y).map(o=>h('button',{type:'button',class:'dot'+(st.topic&&!topics(o).includes(st.topic)?' dim':''),title:pick(o,'title',L),'aria-label':`${y}: ${pick(o,'title',L)}`,'aria-pressed':st.dot===o.id,onclick(e){st.dot=o.id;document.querySelectorAll('.dot').forEach(d=>d.setAttribute('aria-pressed',d===e.currentTarget));$('#pick').replaceChildren(...card(o))}})))))));
 const card=o=>[h('strong',{},pick(o,'title',L)),h('p',{class:'meta'},span(o,t)+', '+meta(o)),pick(o,'detail',L)&&h('p',{},pick(o,'detail',L)),links(o)].filter(Boolean);
 const cur=P.find(o=>o.id===st.dot);
 return h('section',{class:'map wrap','aria-label':t.mapT},h('h2',{},t.mapT),h('p',{},t.mapP),h('div',{class:'grid'},rows,h('div',{class:'row yrs'},h('span',{}),h('div',{class:'cells',style:`--n:${ys.length}`},ys.map(y=>h('span',{},"’"+String(y).slice(2)))))),h('div',{class:'pick',id:'pick','aria-live':'polite'},cur?card(cur):h('p',{class:'meta'},t.pickHint)));
}
const chip=(on,label,fn)=>h('button',{class:'chip',type:'button','aria-pressed':!!on,onclick:fn},label);
const match=(o,s)=>!s||[o.title_en,o.title_id,o.org,o.org_id,o.authors,o.detail_en,o.detail_id,o.place,o.start].join(' ').toLowerCase().includes(s.toLowerCase());
function projects(){
 const t=T[L],box=h('div',{});
 function list(){let a=[...(D.projects||[])].sort(byDate);const n=a.length;a=a.filter(o=>(!st.topic||topics(o).includes(st.topic))&&match(o,st.ps)&&(!st.yr||(+o.start<=+st.yr&&(o.end==='present'?9999:+(o.end||o.start))>=+st.yr))&&(!st.plink||parseLinks(o.links).length));const s=st.pall?a:a.slice(0,10);
  box.replaceChildren(h('p',{class:'count',role:'status'},t.showing(s.length,n)),h('ul',{class:'plain'},s.map(o=>item(o))),...(a.length?[]:[h('p',{},t.none)]),...(s.length<a.length?[h('button',{class:'btn alt more',type:'button',onclick(){st.pall=true;list()}},t.more)]:[]))}
 list();
 const f=h('div',{class:'filters'},chip(!st.topic,t.all,()=>{st.topic='';keep(draw)}),Object.keys(t.topics).map(k=>chip(st.topic===k,t.topics[k],()=>{st.topic=k;st.pall=true;keep(draw)})),chip(st.plink,t.linked,()=>{st.plink=!st.plink;keep(draw)}),(()=>{const ys=[...new Set((D.projects||[]).map(o=>o.start))].sort().reverse(),s=h('select',{class:'chip','aria-label':t.year,onchange(e){st.yr=e.target.value;st.pall=true;list()}},h('option',{value:''},t.allYears),ys.map(y=>h('option',{value:y},y)));s.value=st.yr;return s})(),h('input',{class:'find',type:'search','aria-label':t.searchP,placeholder:t.searchP,value:st.ps,oninput(e){st.ps=e.target.value;st.pall=true;list()}}));
 return sec('projects',t.projects,f,box);
}
function pubs(){
 const t=T[L],box=h('div',{});
 function list(){let a=[...(D.publications||[])].sort(byDate);const n=a.length;a=a.filter(o=>(!st.kind||o.kind===st.kind)&&match(o,st.us));const s=st.uall?a:a.slice(0,8);
  box.replaceChildren(h('p',{class:'count',role:'status'},t.showing(s.length,n)),h('ul',{class:'plain'},s.map(o=>h('li',{class:'item'},h('div',{class:'y'},o.start),h('div',{},h('h3',{},pick(o,'title',L)),h('p',{class:'meta'},o.authors),h('p',{},h('em',{},o.org),o.kind!=='journal'&&t.kinds[o.kind]?` (${t.kinds[o.kind].replace(/s$/,'').toLowerCase()})`:''),pick(o,'detail',L)&&h('p',{},pick(o,'detail',L)),links(o,[t.scholar,'https://scholar.google.com/scholar?q='+encodeURIComponent('"'+pick(o,'title',L)+'"')]))))),...(a.length?[]:[h('p',{},t.none)]),...(s.length<a.length?[h('button',{class:'btn alt more',type:'button',onclick(){st.uall=true;list()}},t.more)]:[]))}
 list();
 const kinds=Object.keys(t.kinds).filter(k=>(D.publications||[]).some(o=>o.kind===k));
 return sec('publications',t.publications,h('div',{class:'filters'},chip(!st.kind,t.all,()=>{st.kind='';keep(draw)}),kinds.map(k=>chip(st.kind===k,t.kinds[k],()=>{st.kind=k;st.uall=true;keep(draw)})),h('input',{class:'find',type:'search','aria-label':t.searchU,placeholder:t.searchU,value:st.us,oninput(e){st.us=e.target.value;st.uall=true;list()}})),box);
}
const keep=f=>{const y=scrollY,a=document.activeElement,i=[...document.querySelectorAll('button')].indexOf(a);f();scrollTo({top:y,behavior:'instant'});const b=document.querySelectorAll('button')[i];if(b)b.focus({preventScroll:true})};
function draw(){
 const t=T[L],S=D.settings,po=D.portfolio||[],byK=(...k)=>po.filter(o=>k.includes(o.kind)),lines=s=>String(s||'').split('\n').filter(Boolean);
 document.documentElement.lang=L;if(FW)document.documentElement.dataset.focus='women';document.title=`${S.name} | ${own(S,'headline')}`;
 document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===L));
 $('#menu').textContent=t.menu;$('#topcv').textContent=t.download;$('#topcv').dataset.cv=FW?'women':'short';
 $('#nav').replaceChildren(...t.nav.map(n=>h('a',{href:'#'+n[0]},n[1])));
 const tool=o=>h('li',{},h('h3',{},pick(o,'title',L)),pick(o,'detail',L)&&h('p',{},pick(o,'detail',L)),links(o));
 const small=o=>h('li',{},pick(o,'title',L),pick(o,'detail',L)&&h('p',{class:'meta'},pick(o,'detail',L)),links(o));
 const feat=(D.projects||[]).filter(o=>o.featured==='yes'&&(!FW||topics(o).includes('women'))).sort(byDate);
 const nodes=[
  h('div',{class:'hero wrap'},h('div',{},h('h1',{},own(S,'headline')),h('p',{},own(S,'intro')),h('div',{class:'acts'},cvBtn(FW?'women':'short'),h('a',{class:'btn alt',href:'mailto:'+S.email},t.contactBtn))),S.photo&&h('img',{src:S.photo,alt:S.name,width:210,height:252,onerror(e){e.target.remove()}})),
  map(),
  h('section',{class:'sec wrap two',id:'about'},h('div',{},h('h2',{class:'h'},t.about),h('p',{},own(S,'profile')),h('p',{class:'clients'},t.worked+': '+pick(S,'clients',L)+'.')),h('ul',{class:'plain serv'},lines(FW&&pick(S,'strengths_women',L)||pick(S,'services',L)).map(x=>h('li',{},x)))),
  feat.length&&sec('work',t.work,feat.map(o=>h('article',{class:'case'},h('div',{},h('h3',{},pick(o,'title',L)),h('p',{class:'meta'},[span(o,t),where(o,L,true)].filter(Boolean).join(', ')),links(o)),h('dl',{},pick(o,'detail',L)&&[h('dt',{},t.context),h('dd',{},pick(o,'detail',L))],h('dt',{},t.role),h('dd',{},pick(o,'role',L)),pick(o,'result',L)&&[h('dt',{},t.result),h('dd',{},pick(o,'result',L))])))),
  sec('data',t.data,h('ul',{class:'plain tools'},byK('dashboard','platform','model').map(tool)),byK('guide').length&&h('h3',{class:'sub'},t.guide),h('ul',{class:'plain books'},byK('guide').map(small)),byK('book').length&&h('h3',{class:'sub'},t.books),h('ul',{class:'plain books'},byK('book').map(small)),byK('registered').length&&h('h3',{class:'sub'},t.registered),h('ul',{class:'plain books'},byK('registered').map(small))),
  sec('experience',t.experience,h('ul',{class:'plain'},[...(D.roles||[])].sort(byDate).map(o=>item(o)))),
  projects(),pubs(),
  h('section',{class:'sec wrap two',id:'education'},h('div',{},h('h2',{class:'h'},t.edu),h('ul',{class:'plain'},[...(D.education||[])].sort(byDate).map(o=>item(o))),h('h3',{class:'sub'},t.training),h('ul',{class:'plain'},[...(D.training||[])].sort(byDate).map(o=>item(o)))),
   h('div',{},h('h2',{class:'h'},t.skills),h('dl',{},(D.skills||[]).map(o=>[h('dt',{},pick(o,'title',L)),h('dd',{},pick(o,'detail',L))])),h('h3',{class:'sub'},t.awards),h('ul',{class:'plain'},[...(D.awards||[])].sort(byDate).map(o=>item(o))),(D.activities||[]).length&&h('h3',{class:'sub'},t.activities),h('ul',{class:'plain'},[...(D.activities||[])].sort(byDate).map(o=>item(o))))),
  h('section',{class:'cvs',id:'cv'},h('div',{class:'wrap'},h('h2',{},t.cvT),h('p',{},t.cvP),h('ul',{class:'plain'},['short','women','full'].map(v=>h('li',{},h('h3',{},t.v[v][0]),h('p',{},t.v[v][1]),h('div',{class:'acts'},['en','id'].map(l=>h('button',{class:'btn',type:'button','data-cv':v,'data-cvlang':l,'aria-label':`${t.v[v][0]}, ${l==='en'?'English':'Bahasa Indonesia'}, PDF`},l==='en'?'English':'Indonesia'))))))))
 ];
 $('#main').replaceChildren(...nodes.filter(Boolean));
 $('#foot').replaceChildren(h('div',{class:'wrap'},h('div',{class:'two'},h('div',{},h('h2',{},t.contact),h('p',{},pick(S,'availability',L)),h('p',{},h('a',{href:'mailto:'+S.email},S.email)),h('p',{},S.location)),h('div',{},h('h2',{},t.profiles),h('ul',{class:'plain prof'},parseLinks(S.profiles).map(l=>h('li',{},h('a',{href:l[1],target:'_blank',rel:'me noopener'},l[0])))))),
  h('div',{class:'fine'},h('span',{},`© ${new Date().getFullYear()} ${S.name}`),h('span',{},`${t.updated} ${String(S.updated||'').slice(0,10)}`),h('a',{href:'login.html',rel:'nofollow'},t.owner))));
}
let tm;const toast=(m,s)=>{clearTimeout(tm);$('#toast').textContent=m;if(s)tm=setTimeout(()=>$('#toast').textContent='',s)};
document.addEventListener('click',async e=>{
 const c=e.target.closest('[data-cv]');if(c&&D){if(c.getAttribute('aria-busy')==='true')return;c.setAttribute('aria-busy','true');toast(T[L].making);try{await Promise.race([live,new Promise(r=>setTimeout(r,6000))]);await downloadCV(D,c.dataset.cvlang||L,c.dataset.cv);toast(T[L].done,3500)}catch(x){console.error(x);toast(T[L].fail,7000)}c.removeAttribute('aria-busy');return}
 const l=e.target.closest('.lang [data-lang]');if(l&&D){L=l.dataset.lang;store.set('lang',L);const u=new URL(location.href);u.searchParams.set('lang',L);try{history.replaceState(null,'',u)}catch(x){}keep(draw)}
 if(e.target.closest('#menu')){const o=$('#nav').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)}else if(e.target.closest('#nav a')){$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
});
// The page opens at once with the newest stored copy, then swaps in the live content from the Sheet.
const good=d=>d&&d.settings&&Array.isArray(d.projects)?d:null,when=d=>d?String(d.settings.updated||''):'';
const url=String(window.CV_BACKEND||'').trim(),on=!window.CV_DATA&&/^https:\/\/script\.google\.com\/[\w\/.\-]+\/exec$/.test(url);
if(on)live=fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json()).then(good).catch(()=>null);
let old=null;if(on)try{old=good(JSON.parse(store.get('cv_live')))}catch(e){}
D=window.CV_DATA||await fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw r.status;return r.json()}).catch(()=>null);
if(old&&when(old)>=when(D))D=old;
if(!D)D=await live;
if(!D){$('#main').replaceChildren(h('p',{class:'wrap loading'},T[L].offline));return}
draw();live.then(d=>{if(!d)return;store.set('cv_live',JSON.stringify(d));if(JSON.stringify(d)!==JSON.stringify(D)){D=d;keep(draw)}});
if(location.hash){const x=document.getElementById(location.hash.slice(1));if(x)x.scrollIntoView()}
})();
