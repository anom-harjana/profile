const TAB={roles:'Experience',projects:'Projects',publications:'Publications',portfolio:'Data, tools and books',education:'Education',training:'Training',awards:'Awards',skills:'Skills',activities:'Conferences and memberships',settings:'Profile and links'};
const TOP={women:'Women, mothers and children',hiv:'HIV and STI',youth:'Adolescents and youth',data:'Data and digital health',emergency:'Outbreaks and emergencies',systems:'Health systems and policy'};
const KIND={publications:{journal:'Journal article',preprint:'Preprint',presentation:'Presentation',working:'Working paper',conference:'Conference paper'},portfolio:{dashboard:'Dashboard',platform:'Platform or app',model:'Model',book:'Book',guide:'Guideline or module',registered:'Registered work'},activities:{talk:'Conference presentation',member:'Membership or editorial role'}};
const USE={roles:'when title org place detail topics links',projects:'when title role org place detail result topics links featured',publications:'when title authors org kind detail topics links',portfolio:'title kind detail topics links',education:'when title org place detail topics links',training:'when title org place topics links',awards:'when title org place links',skills:'title detail',activities:'when title org place kind links'};
const SET=[['name','Name'],['credentials','Degrees after your name'],['headline','Headline',2],['intro','Introduction on the home page',2,1],['profile','Profile, used on the site and in the CV',2,1],['profile_women','Profile for the women’s health and data CV',2,1],['headline_women','Women’s health and data view: headline',2],['intro_women','Women’s health and data view: introduction',2,1],['strengths_women','Women’s health and data view and CV: relevant experience, one per line',2,1],['services','Services, one per line',2,1],['availability','Availability',2],['clients','Worked with, separated by commas',2],['location','Location shown to the public'],['email','Public email'],['photo','Photo address'],['profiles','Social and research profiles, one per line: Label | https://…',0,1]];
const DONE='Published. The website updates in about a minute.';
let D,tab='projects',cur=null,dirty=false,find='';
const $=s=>document.querySelector(s);
function h(t,a,...k){const e=document.createElement(t);for(const x in a||{}){const v=a[x];if(v==null||v===false)continue;if(x.startsWith('on'))e.addEventListener(x.slice(2),v);else if(x==='value')e.value=v;else if(x==='checked')e.checked=v;else e.setAttribute(x,v===true?'':v)}for(const c of k.flat(9))if(c!=null&&c!==false)e.append(c);return e}
/* ---- connection to the Apps Script backend ---- */
const store=(s,k,v)=>{try{if(v===undefined)return s.getItem(k)||'';v?s.setItem(k,v):s.removeItem(k)}catch(e){return ''}};
const okUrl=u=>/^https:\/\/script\.google\.com\/[\w\/.\-]+\/exec$/.test(u);
let API='',TOKEN=store(sessionStorage,'cv_token');
async function call(fn,args,token){
 let r;try{r=await(await fetch(API,{method:'POST',body:JSON.stringify({fn,args,token}),credentials:'omit',referrerPolicy:'no-referrer'})).json()}
 catch(e){throw new Error(navigator.onLine===false?'You are offline. Your text is still here: try again when you are connected.':'The backend did not answer. Try again. If it keeps happening, check that the web app is deployed with access set to “Anyone”.')}
 if(r.ok)return r.data;
 const e=new Error(r.error);e.auth=!!r.auth;throw e}
async function run(fn,...a){try{return await call(fn,a,TOKEN)}catch(e){if(e.auth){setToken('');gate('login',D?'Your session has ended. Sign in to continue: your unsaved text is still here.':'')}throw e}}
const setToken=t=>{TOKEN=t;store(sessionStorage,'cv_token',t)};
/* ---- password: turned into a key here, so the password itself is never sent ---- */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function derive(pw,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFKC')),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt),iterations:600000},k,256))}
let mail='';
function gate(mode,note){
 const G=$('#gate'),err=h('div',{class:'err',role:'alert'},note||''),fail=e=>{err.textContent=String(e.message||e)};
 $('#app').hidden=true;G.hidden=false;
 const fld=(id,label,a={})=>h('label',{},label,a.hint&&h('small',{},' '+a.hint),h('input',{id,required:true,...a,hint:null}));
 const pwd=(id,label,ac,hint)=>{const i=h('input',{id,type:'password',required:true,autocomplete:ac,minlength:ac==='new-password'?12:null}),b=h('button',{class:'b',type:'button','aria-label':'Show password',onclick(){const s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'Hide':'Show'}},'Show');return h('label',{},label,hint&&h('small',{},' '+hint),h('div',{class:'pw'},i,b))};
 const link=(t,f)=>h('button',{class:'lnk',type:'button',onclick:f},t);
 const form=(title,text,fields,btn,wait,go,more)=>{const b=h('button',{class:'b p',type:'submit'},btn);
  G.replaceChildren(h('h1',{},title),text&&h('p',{},text)||'',h('form',{async onsubmit(e){e.preventDefault();if(b.disabled)return;err.textContent='';b.disabled=true;b.textContent=wait;try{await go()}catch(x){fail(x)}finally{b.disabled=false;b.textContent=btn}}},fields,err,h('div',{class:'acts'},b)),h('div',{class:'more'},more,h('a',{class:'lnk',href:'./'},'Back to website')));
  const f=G.querySelector('input');const empty=[...G.querySelectorAll('input')].find(i=>!i.value);(empty||f).focus()};
 const V=id=>$('#'+id).value,enter=async t=>{setToken(t.token);G.replaceChildren();G.hidden=true;$('#app').hidden=false;if(D){$('main').hidden=false;say('You are signed in again. Save your changes now.')}else await load()};
 const email=()=>fld('g_mail','Email',{type:'email',autocomplete:'username',value:mail});
 if(mode==='connect')return form('Connect your backend','You do this once. Paste the web app address from Apps Script, ending in /exec.',[fld('g_url','Web app address',{type:'url',value:API,placeholder:'https://script.google.com/macros/s/…/exec'})],'Connect','Connecting…',async()=>{
   const u=V('g_url').trim();if(!okUrl(u))throw new Error('This is not a web app address. It starts with https://script.google.com/ and ends in /exec.');
   const old=API;API=u;let s;try{s=await call('start',[])}catch(e){API=old;throw e}store(localStorage,'cv_api',u);if(!s.ready)throw new Error('The backend is connected, but not set up yet. Run setup once in the Apps Script editor.');gate(s.hasPassword?'login':'code')},[]);
 if(mode==='code')return form('Set your password','We’ll email you a one-time code. Use the email of the Google account that owns your CV Sheet.',[email()],'Email me a code','Sending…',async()=>{mail=V('g_mail').trim();await call('requestCode',[{email:mail}]);gate('set')},[link('I have a password',()=>gate('login')),link('I already have a code',()=>{mail=V('g_mail').trim();gate('set')})]);
 if(mode==='set')return form('Choose a password','If the email is correct, a code arrives within a minute or two. Check spam too. It works for 15 minutes.',[email(),fld('g_code','Code from the email',{inputmode:'numeric',autocomplete:'one-time-code',maxlength:12}),pwd('g_new','New password','new-password','at least 12 characters'),pwd('g_new2','Repeat the new password','new-password')],'Save password','Saving…',async()=>{
   mail=V('g_mail').trim();const p=V('g_new');if(p.length<12)throw new Error('Use at least 12 characters. Three or four unrelated words work well.');if(p!==V('g_new2'))throw new Error('The two passwords are different.');if(mail&&p.toLowerCase()===mail.toLowerCase())throw new Error('Do not use your email as the password.');
   const salt=hex(crypto.getRandomValues(new Uint8Array(16)));await enter(await call('setPassword',[{email:mail,code:V('g_code'),salt,key:await derive(p,salt)}]))},[link('Send a new code',()=>gate('code'))]);
 return form('Sign in','Update your CV, projects and publications.',[email(),pwd('g_pw','Password','current-password')],'Sign in','Signing in…',async()=>{
   mail=V('g_mail').trim();const p=V('g_pw'),s=await call('start',[]);if(!s.hasPassword)return gate('code');
   await enter(await call('login',[{email:mail,key:await derive(p,s.salt)}]))},[link('Forgot your password?',()=>gate('code')),link('Connection',()=>gate('connect'))]);
}
const say=(m,bad)=>{$('#msg').textContent=m;$('#msg').className=bad?'bad':'';if(bad)$('#msg').scrollIntoView({block:'nearest'})};
async function busy(b,label,f){const o=b.textContent;b.disabled=true;b.textContent=label;try{return await f()}catch(e){say(String(e.message||e).replace(/^(Exception|Error): /,''),true)}finally{b.disabled=false;b.textContent=o}}
let armed=false;function leave(){if(!dirty||armed){dirty=armed=false;return true}armed=true;say('You have unsaved changes. Save them, or click again to leave without saving.',true);return false}
function tabs(){$('#tabs').replaceChildren(...Object.keys(TAB).map(k=>h('button',{type:'button','aria-current':String(tab===k),onclick(){if(!leave())return;tab=k;cur=null;find='';all()}},TAB[k])))}
function list(){
 if(tab==='settings'){$('#list').replaceChildren(h('p',{class:'hint'},'Your headline, profile text, photo and public links. These appear on every page and in every PDF.'));return}
 const box=h('div'),fill=()=>{const a=[...D[tab]].sort((x,y)=>(y.end==='present'?9999:+(y.end||y.start)||0)-(x.end==='present'?9999:+(x.end||x.start)||0)).filter(o=>(o.title_en+o.title_id+o.org).toLowerCase().includes(find.toLowerCase()));
  box.replaceChildren(...(a.length?a:[]).map(o=>h('button',{class:'it',type:'button','aria-current':String(!!cur&&cur.id===o.id),onclick(){if(!leave())return;cur=o;all()}},o.title_en||o.title_id,h('small',{},[o.start,o.org].filter(Boolean).join(', '),' ',o.status!=='published'&&h('span',{class:'dr'},'Draft')))),...(a.length?[]:[h('p',{class:'hint'},'Nothing here yet.')]))};fill();
 $('#list').replaceChildren(h('button',{class:'b p',type:'button',onclick(){if(!leave())return;cur={status:'published',cv:'full',links:''};all()}},'Add new'),h('input',{type:'search',placeholder:'Search','aria-label':'Search items',value:find,oninput(e){find=e.target.value;fill()}}),box);
}
const F={};const inp=(k,label,v,o={})=>{const e=o.area?h('textarea',{id:'f_'+k,oninput(){dirty=true;armed=false}}):h('input',{id:'f_'+k,placeholder:o.ph,oninput(){dirty=true;armed=false}});e.value=v||'';F[k]=e;return h('label',{},label,o.hint&&h('small',{},' '+o.hint),e)};
const sel=(k,label,v,opts)=>{const e=h('select',{onchange(){dirty=true;armed=false}},Object.keys(opts).map(x=>h('option',{value:x},opts[x])));e.value=v in opts?v:Object.keys(opts)[0];F[k]=e;return h('label',{},label,e)};
const both=(k,label,o,area)=>h('div',{class:'r'},inp(k+'_en',label+', English',o[k+'_en'],{area}),inp(k+'_id',label+', Indonesian',o[k+'_id'],{area}));
async function trans(b,from,to){await busy(b,'Translating…',async()=>{const ks=Object.keys(F).filter(k=>k.endsWith('_'+from)&&F[k].value&&F[k.slice(0,-2)+to]&&!F[k.slice(0,-2)+to].value);if(!ks.length)return say('Every '+(to==='id'?'Indonesian':'English')+' box is already filled. Clear a box to translate it again.');const r=await run('translate',ks.map(k=>F[k].value),from,to);ks.forEach((k,i)=>F[k.slice(0,-2)+to].value=r[i]);dirty=true;say('Translation added. Read it before you save.')})}
const tbar=()=>h('div',{class:'acts'},h('button',{class:'b',type:'button',onclick(e){trans(e.target,'en','id')}},'Fill empty Indonesian boxes'),h('button',{class:'b',type:'button',onclick(e){trans(e.target,'id','en')}},'Fill empty English boxes'));
const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
function upload(label,accept,done){const f=h('input',{type:'file',accept,style:'display:none','aria-label':label});const b=h('button',{class:'b',type:'button',onclick(){f.click()}},label);f.addEventListener('change',()=>f.files[0]&&busy(b,'Uploading…',async()=>{if(f.files[0].size>8e6)throw new Error('The file is larger than 8 MB. Reduce it, or add a link to it instead.');done(await run('uploadFile',f.files[0].name,await read(f.files[0])));dirty=true;say('File uploaded. Save to keep its link. The public can open it about a minute from now.');f.value=''}));return h('span',{},b,f)}
function editor(){
 for(const k in F)delete F[k];const E=$('#ed');
 if(tab==='settings'){const s=D.settings;E.replaceChildren(h('h2',{},TAB.settings),...SET.map(([k,l,two,area])=>two?both(k,l,s,area):inp(k,l,s[k],{area})),h('div',{class:'acts'},upload('Upload a new photo','.png,.jpg,.jpeg,.webp',u=>F.photo.value=u)),tbar(),h('div',{class:'acts'},h('button',{class:'b p',type:'button',onclick(e){busy(e.target,'Saving…',async()=>{const v={};for(const k in F)v[k]=F[k].value;D.settings=await run('saveSettings',v);dirty=false;say('Saved. Publish when you want the website to change.')})}},'Save')));return}
 if(!cur){E.replaceChildren(h('h2',{},TAB[tab]),h('p',{class:'hint'},'Choose an item to edit it, or add a new one. Nothing changes on the website until you publish.'));return}
 const o=cur,u=USE[tab].split(' '),has=k=>u.includes(k),links=h('div',{}),addL=(a='',b='')=>links.append(h('div',{class:'lk'},h('input',{value:a,placeholder:'Label, e.g. DOI','aria-label':'Link label',oninput(){dirty=true}}),h('input',{value:b,type:'url',placeholder:'https://','aria-label':'Link address',oninput(){dirty=true}}),h('button',{class:'b',type:'button',onclick(e){e.target.parentNode.remove();dirty=true}},'Remove')));
 String(o.links||'').split('\n').filter(Boolean).forEach(l=>{const i=l.lastIndexOf('|');addL(i<0?'Link':l.slice(0,i).trim(),l.slice(i+1).trim())});
 const tops=(o.topics||'').split(/[;,]\s*/),tb=Object.keys(TOP).map(k=>h('input',{type:'checkbox',value:k,checked:tops.includes(k),onchange(){dirty=true}}));
 const first=sel('_main','Main theme, sets the row in the dot chart',tops[0]||'',{'':'None',...TOP});const feat=h('input',{type:'checkbox',checked:o.featured==='yes',onchange(){dirty=true}});
 const orgL=tab==='publications'?'Journal or publisher':tab==='projects'?'Client or funder':'Organisation';
 const doi=h('input',{placeholder:'10.xxxx/…','aria-label':'DOI'});
 const save=async(b,pub)=>busy(b,'Saving…',async()=>{const it={...o};for(const k in F)if(k[0]!=='_')it[k]=F[k].value;
   it.links=[...links.children].map(r=>[...r.querySelectorAll('input')].map(x=>x.value.trim())).filter(x=>x[1]).map(x=>(x[0]||'Link')+' | '+x[1]).join('\n');
   if(has('topics')){const m=F._main.value;it.topics=[...(m?[m]:[]),...tb.filter(x=>x.checked&&x.value!==m).map(x=>x.value)].join(';')}if(has('featured'))it.featured=feat.checked?'yes':'';
   const r=await run('saveItem',tab,it),i=D[tab].findIndex(x=>x.id===r.id);if(i<0)D[tab].push(r);else D[tab][i]=r;cur=r;dirty=false;if(pub){say('Saved. Publishing…');await run('publish',API)}all();say(pub?DONE:'Saved. Publish when you want the website to change.')});
 let sure=false;
 E.replaceChildren(...[h('h2',{},o.id?'Edit item':'New item'),
  tab==='publications'&&h('div',{},h('label',{},'Fill from a DOI',h('small',{},' works for journals, preprints and Zenodo'),doi),h('div',{class:'acts'},h('button',{class:'b',type:'button',onclick(e){busy(e.target,'Looking up…',async()=>{const r=await run('importDoi',doi.value);for(const k in r)if(F[k])F[k].value=r[k];const l=r.links.split(' | ');addL(l[0],l[1]);dirty=true;say('Details added. Check the author names before you save.')})}},'Look up'))),
  has('when')&&h('div',{class:'r'},inp('start','Start year',o.start,{ph:'2026'}),inp('end','End year',o.end,{ph:'2026 or present',hint:'type "present" if ongoing'})),
  both('title','Title',o),tab==='publications'&&h('p',{class:'hint'},'Leave the Indonesian title empty to keep the original title.'),has('authors')&&inp('authors','Authors',o.authors,{hint:'write your own name as Harjana, N. P. A. so it appears in bold'}),
  has('role')&&both('role','Your role',o),has('org')&&(tab==='publications'?inp('org',orgL,o.org):h('div',{class:'r'},inp('org',orgL,o.org),inp('org_id',orgL+', Indonesian if different',o.org_id))),has('place')&&h('div',{class:'r'},inp('place','Place',o.place),inp('place_id','Place, Indonesian if different',o.place_id)),
  has('kind')&&sel('kind','Type',o.kind,KIND[tab]),has('detail')&&both('detail','Description',o,1),has('result')&&both('result','What you delivered or achieved',o,1),
  has('topics')&&[first,h('label',{},'Other themes'),h('div',{class:'ck'},tb.map((x,i)=>h('label',{},x,TOP[x.value])))],
  has('links')&&[h('label',{},'Links as evidence',h('small',{},' DOI, Zenodo, report, website, LinkedIn post')),links,h('div',{class:'acts'},h('button',{class:'b',type:'button',onclick(){addL();links.lastChild.querySelector('input').focus()}},'Add link'),upload('Upload a file','.pdf,.png,.jpg,.jpeg,.webp',x=>addL('Document',x)))],
  h('div',{class:'r'},sel('status','Visibility',o.status,{published:'Published',draft:'Draft, only you can see it'}),sel('cv','Show in PDF',o.cv,{short:'Consultant CV and full CV',full:'Full CV only',none:'Website only'})),
  h('div',{style:'margin-top:22px;padding:4px 16px 16px;background:var(--mist);border-radius:6px'},inp('private_evidence','Private proof',o.private_evidence,{hint:'link to the contract, certificate or reference letter. Never published'}),inp('private_note','Private note',o.private_note,{area:1,hint:'fees, contacts, reminders. Never published'})),
  has('featured')&&h('div',{class:'ck'},h('label',{},feat,'Show under Selected work on the home page')),tbar(),
  h('div',{class:'acts'},h('button',{class:'b p',type:'button',id:'save',onclick(e){save(e.target)}},'Save'),h('button',{class:'b',type:'button',onclick(e){save(e.target,true)}},'Save and publish'),o.id&&h('button',{class:'b d',type:'button',onclick(e){const b=e.target;if(!sure){sure=true;b.textContent='Click again to delete';return}busy(b,'Deleting…',async()=>{await run('deleteItem',tab,o.id);D[tab]=D[tab].filter(x=>x.id!==o.id);cur=null;dirty=false;all();say('Deleted. Publish to remove it from the website.')})}},'Delete'))
 ].flat().filter(Boolean));E.scrollTop=0;
}
function all(){tabs();list();editor()}
$('#pub').addEventListener('click',e=>{if(dirty)return say('Save your changes before you publish.',true);busy(e.target,'Publishing…',async()=>{await run('publish',API);say(DONE)})});
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
async function load(){say('Loading your CV…');D=await run('getAll');$('#site').href=D.site;$('main').hidden=false;all();say(D.hasToken?'':'You can edit now. To publish, add GITHUB_TOKEN in Apps Script > Project Settings > Script properties.')}
$('#out').addEventListener('click',e=>{if(!leave())return;busy(e.target,'Signing out…',async()=>{const t=TOKEN;setToken('');await call('logout',[],t).catch(()=>{});location.reload()})});
$('#pwch').addEventListener('click',()=>{if(!leave())return;mail=D.email;D=null;cur=null;gate('code')});
/* Never run inside another page's frame. */
if(window.top!==window.self)document.body.replaceChildren();else(async()=>{
 API=store(localStorage,'cv_api');if(!okUrl(API))API='';
 if(!API)try{const u=(await(await fetch('data.json',{cache:'no-cache'})).json()).settings.admin_url||'';if(okUrl(u))API=u}catch(e){}
 if(!API)return gate('connect');
 if(!TOKEN)return gate('login');
 $('#app').hidden=false;load().catch(e=>{if(!e.auth)say(String(e.message||e),true)})})();
