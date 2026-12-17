const menu = document.getElementById("site-menu");
const menuButton = document.getElementById("menu-button");
const workspace = document.getElementById("workspace");
const mobile = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  workspace.classList.toggle("menu-closed", !open);
}

setMenu(!mobile.matches);
menuButton.hidden = false;
menuButton.addEventListener("click", () => setMenu(menu.hidden));
mobile.addEventListener("change", ({ matches }) => setMenu(!matches));

const main=document.querySelector('main'), list=document.querySelector('.page-list');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const href=id=>'?pagina='+encodeURIComponent(id);
async function read(path){
  const res=await fetch(path,{cache:'no-cache'});
  if(!res.ok) throw Error(path);
  return res.text();
}
async function start(){
  const {pages,repo}=JSON.parse(await read('paginas.json'));
  const id=new URLSearchParams(location.search).get('pagina')||pages[0].id;
  const i=pages.findIndex(p=>p.id===id), page=pages[i];
  const edit=(p,icon=p.icon)=>`<a class="edit-icon" href="https://github.dev/allardstrijker/${repo}/blob/main/content/${encodeURIComponent(p.id)}.md" aria-label="Bewerk ${esc(p.label)} in GitHub Dev"><img src="${esc(icon)}" width="24" height="24" alt=""></a>`;
  list.innerHTML=pages.map(p=>`<li data-page="${esc(p.id)}">${edit(p)}<a href="${href(p.id)}" ${p===page?'aria-current="page"':''}>${esc(p.label)}</a></li>`).join('');
  setupSearch(pages);
  if(!page)throw Error(id);
  document.title=page.title+' | '+document.title;
  const turn=(target,rel,label)=>target?`<a class="button" rel="${rel}" href="${href(target.id)}" title="${esc(target.label)}">${label}</a>`:`<span class="button" aria-disabled="true">${label}</span>`;
  const arrows=`<nav class="page-turn" aria-label="Vorige en volgende pagina">${turn(pages[i-1],'prev','Vorige')}${turn(pages[i+1],'next','Volgende')}</nav>`;
  const md=await read('content/'+encodeURIComponent(id)+'.md');
  const body=DOMPurify.sanitize(marked.parse(md),{USE_PROFILES:{html:true}});
  main.innerHTML=`<div class="panel page-title">${edit(page)}<h1>${esc(page.title)}</h1></div>${arrows}<nav class="panel topics" hidden><h2>Op deze pagina</h2><ul></ul></nav><article class="panel content">${body}</article>${arrows}`;
  const nav=main.querySelector('.topics'), topics=page.topics||[];
  for(const [n,h] of [...main.querySelectorAll('article :is(h1,h2,h3,h4,h5,h6)')].entries()){
    const last=h.lastChild,match=last?.nodeType===3&&last.data.match(/\s*\{#([^}]+)\}\s*$/);
    if(match){h.id=match[1];last.data=last.data.slice(0,match.index)}
    if(!h.id)h.id='kop-'+n;
    if(!page.topics?.length&&h.matches('h1,h2'))topics.push({label:h.textContent,href:'#'+h.id});
  }
  for(const t of topics){
    const target=pages.find(p=>href(p.id)===t.href)||page;
    nav.querySelector('ul').insertAdjacentHTML('beforeend',`<li>${edit(target,t.icon||target.icon)}<a href="${esc(t.href)}">${esc(t.label)}</a></li>`);
  }
  nav.hidden=!topics.length;
  if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
function setupSearch(pages){
  const search=document.querySelector('#site-search'), status=document.querySelector('#search-status');
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  let data;
  document.querySelector('#search-controls').hidden=false;
  search.oninput=async()=>{
    const query=search.value,terms=normalize(query).split(/\s+/).filter(Boolean);
    if(terms.length)data??=Promise.all(pages.map(async p=>normalize(p.label+' '+await read('content/'+encodeURIComponent(p.id)+'.md').catch(()=>''))));
    const index=terms.length?await data:[];
    if(search.value!==query)return;
    [...list.children].forEach((li,n)=>li.hidden=!terms.every(t=>index[n].includes(t)));
    status.textContent='Geen pagina’s gevonden.';
    status.hidden=[...list.children].some(li=>!li.hidden);
  };
}
start().catch(()=>main.innerHTML='<p class="panel">Deze pagina is niet beschikbaar. <a href="./">Naar de startpagina</a></p>');
