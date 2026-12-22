// Builds the CV as a real text PDF (selectable, searchable, live links).
(function(){
const SEA='#0b4a5e',SOFT='#4b616b',LINK='#0f5f78';
window.parseLinks=s=>String(s||'').split('\n').map(l=>{const i=l.lastIndexOf('|');return i<0?['Link',l.trim()]:[l.slice(0,i).trim()||'Link',l.slice(i+1).trim()]}).filter(l=>/^(https?:\/\/|mailto:)/i.test(l[1]));
window.pick=(o,k,L)=>o[k+'_'+L]||o[k+'_en']||o[k+'_id']||'';
const ID={Open:'Buka','Work sample':'Contoh karya',Summary:'Ringkasan',Module:'Modul',Guideline:'Pedoman','Technical guide':'Petunjuk teknis',Website:'Situs',Slides:'Paparan',Preprint:'Pracetak',Read:'Baca','Editorial team':'Tim editorial',Microsite:'Situs mikro','PPCP evaluation':'Evaluasi PPCP','Lenacapavir case':'Kasus investasi lenacapavir','Reallocation model':'Model realokasi'};
window.lab=(s,L)=>L==='id'&&ID[s]||s;
window.where=(o,L,noRole)=>{const g=k=>L==='id'&&o[k+'_id']||o[k]||'',org=g('org'),pl=g('place');return[noRole?'':pick(o,'role',L),org,org.includes(pl)||pl==='Indonesia'?'':pl].filter(Boolean).join(', ')};
window.byDate=(a,b)=>{const e=x=>x.end==='present'?9999:+(x.end||x.start)||0;return e(b)-e(a)||(+b.start||0)-(+a.start||0)};
window.span=(o,t)=>!o.start?'':(!o.end||o.end===o.start)?o.start:o.start+' - '+(o.end==='present'?t.present:o.end);
const has=(o,...k)=>k.some(x=>(o.topics||'').split(/[;,]\s*/).includes(x));
function doc(D,L,V){
 const t=T[L],P=t.pdf,S=D.settings,inV=o=>V==='full'?(o.cv||'full')!=='none':o.cv==='short';
 const g=k=>[...(D[k]||[])].sort(byDate);
 const link=(l,pre)=>[{text:pre?'   ':''},{text:lab(l[0],L),link:l[1],color:LINK,decoration:'underline'}];
 const links=o=>parseLinks(o.links).flatMap((l,i)=>link(l,i>0));
 const h=x=>({text:x,style:'h',headlineLevel:1});
 const row=(y,body)=>({columns:[{width:78,text:y,color:SOFT,fontSize:9.5},{width:'*',stack:body}],columnGap:8,margin:[0,0,0,6],unbreakable:true});
 const entry=o=>{const b=[{text:pick(o,'title',L),bold:true}];const m=where(o,L),k=links(o);if(m||k.length)b.push({text:[{text:m+(m&&k.length?'   ':''),color:SOFT},...k]});
  const d=[pick(o,'detail',L),pick(o,'result',L)].filter(Boolean).join(' ');if(d)b.push({text:d});return row(span(o,t),b)};
 const sec=(title,arr,f=entry)=>arr.length?[(()=>{const a=arr.map(f);return{stack:[h(title),a[0]],unbreakable:true}})(),...arr.slice(1).map(f)]:[];
 const pub=o=>{const au=String(o.authors||''),i=au.indexOf('Harjana, N. P. A.'),n='Harjana, N. P. A.';const A=i<0?[{text:au}]:[{text:au.slice(0,i)},{text:n,bold:true},{text:au.slice(i+n.length)}];
  const k=links(o),np=/preprint|working|presentation/.test(o.kind);return{text:[...A,{text:` (${o.start}). ${pick(o,'title',L)}. `},{text:o.org,italics:true},{text:np?` (${(t.kinds[o.kind]||'').replace(/s$/,'').toLowerCase()}, ${P.np}). `:'. '},...k,...(V==='full'&&pick(o,'detail',L)?[{text:'  '+pick(o,'detail',L),color:SOFT}]:[])],margin:[14,0,0,5],leadingIndent:-14,unbreakable:true}};
 const list=o=>({text:[{text:pick(o,'title',L),bold:true},{text:(pick(o,'detail',L)?'. '+pick(o,'detail',L).replace(/\.$/,''):'')+'.  '},...links(o)],margin:[0,0,0,3.5]});
 const line=o=>({columns:[{width:78,text:span(o,t),color:SOFT,fontSize:9.5},{width:'*',text:[{text:pick(o,'title',L)},{text:where(o,L)?', '+where(o,L):'',color:SOFT},{text:'  '},...links(o)]}],columnGap:8,margin:[0,0,0,3],unbreakable:true});
 const W=V==='women';
 const pj=g('projects'),roles=g('roles').filter(o=>V==='full'?inV(o):o.cv==='short');
 const pjs=W?[...sec(P.women,pj.filter(o=>has(o,'women')&&o.cv!=='none')),...sec(P.dataP,pj.filter(o=>has(o,'data')&&!has(o,'women')&&o.cv==='short'))]:sec(V==='full'?P.projects:P.sel,pj.filter(inV));
 const pubs=g('publications').filter(o=>W?has(o,'women')&&o.kind==='journal'||o.cv==='short'&&has(o,'data'):inV(o));
 const tools=(D.portfolio||[]).filter(o=>W?has(o,'women','data')&&o.cv!=='none':inV(o));
 const url=(S.site_url||'')+(V==='women'&&S.site_url?'?focus=women':'');
 const head={columns:[{width:'*',stack:[{text:S.name,fontSize:21,bold:true,color:SEA},{text:S.credentials||'',fontSize:11,color:SOFT},{text:V==='women'&&pick(S,'headline_women',L)||pick(S,'headline',L),fontSize:11.5,margin:[0,5,0,5]},
   {text:[S.location+'   ',{text:S.email,link:'mailto:'+S.email,color:LINK},'   ',{text:(S.site_url||'').replace(/^https?:\/\/|\/$/g,''),link:url,color:LINK}],fontSize:9.5}]},
   ...(url?[{width:70,stack:[{qr:url,fit:58,alignment:'right',foreground:SEA},{text:P.scan,fontSize:6.5,color:SOFT,alignment:'right',margin:[0,2,0,0]}]}]:[])],columnGap:12};
 const content=[head,{canvas:[{type:'line',x1:0,y1:0,x2:499,y2:0,lineWidth:1.5,lineColor:SEA}],margin:[0,8,0,0]},
  h(P.profile),{text:W&&pick(S,'profile_women',L)||pick(S,'profile',L)},
  ...(W&&pick(S,'strengths_women',L)?[h(t.strengths),{ul:pick(S,'strengths_women',L).split('\n').filter(Boolean).map(x=>{const i=x.indexOf(':');return{text:i>0?[{text:x.slice(0,i+1),bold:true},x.slice(i+1)]:x,margin:[0,0,0,2.5]}})}]:[]),
  ...((D.skills||[]).filter(inOr).length?[h(P.skills),...D.skills.filter(inOr).map(o=>({text:[{text:pick(o,'title',L)+': ',bold:true},pick(o,'detail',L)],margin:[0,0,0,2]}))]:[]),
  ...sec(P.edu,g('education')),...(W?[...pjs,...sec(P.roles,roles)]:[...sec(P.roles,roles),...pjs]),
  ...sec(V==='full'?P.pubs:P.selp,pubs,pub),...sec(P.tools,tools,list),
  ...sec(P.training,g('training').filter(o=>W?has(o,'women','data')&&o.cv==='short':inV(o)),line),...(W?[]:sec(P.awards,g('awards').filter(inV),line)),
  ...(V==='full'?sec(P.activities,g('activities'),line):[]),
  h(P.links),{text:parseLinks(S.profiles).flatMap((l,i)=>link(l,i>0))}];
 function inOr(o){return V==='full'?o.cv!=='none':o.cv==='short'}
 return{pageSize:'A4',pageMargins:[48,44,48,50],content,info:{title:`${P.title} - ${S.name}`,author:S.name,subject:t.v[V][0]},
  defaultStyle:{font:'Roboto',fontSize:10,lineHeight:1.18,color:'#142a33'},styles:{h:{fontSize:13,bold:true,color:SEA,margin:[0,12,0,5]}},
  footer:(a,b)=>({columns:[{text:`${S.name}   ${t.updated} ${S.updated||''}`},{text:P.page(a,b),alignment:'right'}],margin:[48,16,48,0],fontSize:8,color:SOFT})};
}
let lib;const load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
window.cvDoc=doc;
window.downloadCV=async(D,L,V)=>{
 if(!window.pdfMake){lib=lib||load('assets/pdfmake.min.js').then(()=>load('assets/vfs_fonts.js'));try{await lib}catch(e){lib=null;throw e}}
 const suffix={short:'',women:'_Womens_Health_Data',full:'_Full'}[V];
 await pdfMake.createPdf(doc(D,L,V)).download(`CV_${D.settings.name.replace(/[^A-Za-z]+/g,'_')}${suffix}_${L.toUpperCase()}.pdf`);
};
})();
