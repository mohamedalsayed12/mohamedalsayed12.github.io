document.getElementById("year").textContent = new Date().getFullYear();

// Cursor spotlight (fine pointers only).
if (matchMedia("(pointer:fine)").matches) {
  addEventListener("pointermove", (e) => {
    document.body.style.setProperty("--x", e.clientX + "px");
    document.body.style.setProperty("--y", e.clientY + "px");
  });
}

// Mark the nav link of the section in view.
const links = [...document.querySelectorAll('nav a[href^="#"]')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.hash === "#" + e.target.id ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });

// Searchable repository explorer, adapted from 2KAbhishek/projects (ported from main).
const gh='https://github.com/mohamedalsayed12/';
const featured=[
 {repo:'whitelight-sales-bot',text:'FastAPI sales-lead bot used by 3 salespeople at WhiteLight Trading, with stock and receivables systems.',tags:['Python']},
 {repo:'onboarding-playbook-tracker',text:'Multi-tenant onboarding API and rollout dashboard with reusable playbooks and stuck-user tracking.',tags:['Python']},
 {repo:'gym-social-media',text:'Gym social app: workout logging, automatic PR flags, cursor-paginated feed and strength rankings.',tags:['Python']},
 {repo:'nutrition-tracker',text:'Flask and React nutrition tracker with ranked USDA search, barcode scanning and weekly reports.',tags:['Python']},
 {repo:'job-application-agent',text:'FastAPI/PostgreSQL job-search service with candidate profiles, CV uploads and scheduled job collection.',tags:['Python']}
];
const more=[
 {repo:'neetcode-submissions',kind:'ALGORITHMS',text:'Data structures and algorithms practice in Python, synced to GitHub.'},
 {repo:'python-for-data-analysis',kind:'PANDAS',text:'Cleaned and merged three datasets and built scoring logic to rank TV shows.'},
 {repo:'sql',kind:'SQL',text:'Reporting views and queries that clean, join and aggregate datasets.'},
 {repo:'Power-BI-project',kind:'POWER BI',text:'Interactive reports on data job postings, salaries and skills.'}
];
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function linkTo(href,label){const a=el('a',null,label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
const explorer=document.getElementById('explorer-list');
const status=document.getElementById('project-status');
const search=document.getElementById('project-search');
const filters=document.getElementById('project-filters');
const fallback=[
 ...featured.map(p=>({name:p.repo,html_url:gh+p.repo,description:p.text,language:p.tags?.[0]})),
 ...more.map(p=>({name:p.repo,html_url:gh+p.repo,description:p.text,language:p.kind}))
];
const overrides={
 'job-application-agent':'business','onboarding-playbook-tracker':'business',
 'conduct-playbook-builder':'business','whitelight-sales-bot':'business',
 'gym-social-media':'fullstack','nutrition-tracker':'fullstack',
 'python-for-data-analysis':'data','Power-BI-project':'data','sql':'data',
 'neetcode-submissions':'learning'
};
let catalog=fallback,activeCategory='all',usedFallback=true;
const hidden=new Set(['mohamedalsayed12','mohamedalsayed12.github.io']);
function category(repo){
 if(overrides[repo.name])return overrides[repo.name];
 const s=(repo.name+' '+(repo.description||'')+' '+(repo.language||'')).toLowerCase();
 if(/sales|customer|crm|onboard|application|playbook|workflow/.test(s))return 'business';
 if(/data|sql|analytics|power.bi|dashboard/.test(s))return 'data';
 if(/gym|nutrition|react|social|flask/.test(s))return 'fullstack';
 return 'learning';
}
function renderExplorer(){
 const q=search.value.trim().toLowerCase();
 const items=catalog.filter(r=>!r.fork&&!r.private&&!hidden.has(r.name))
 .filter(r=>activeCategory==='all'||category(r)===activeCategory)
 .filter(r=>[r.name,r.description||'',r.language||'',...(r.topics||[])].join(' ').toLowerCase().includes(q))
 .sort((a,b)=>{
  const priority=['job-application-agent','onboarding-playbook-tracker','whitelight-sales-bot','conduct-playbook-builder','nutrition-tracker','gym-social-media'];
  const ai=priority.indexOf(a.name),bi=priority.indexOf(b.name);
  if(ai!==-1||bi!==-1)return (ai===-1?999:ai)-(bi===-1?999:bi);
  return a.name.localeCompare(b.name);
 });
 explorer.replaceChildren();
 for(const repo of items){
  const card=el('article','explorer-card');
  const top=el('div','explorer-top');
  top.append(el('span','explorer-category',category(repo).replace('fullstack','full stack')),el('span','explorer-language',repo.language||'Project'));
  const title=el('h4',null,repo.name.replaceAll('-',' '));
  const desc=el('p',null,repo.description||'Explore this repository to see the implementation and documentation.');
  const actions=el('div','explorer-actions');
  actions.append(linkTo(repo.html_url||gh+repo.name,'View repository ↗'));
  const demos={'onboarding-playbook-tracker':'onboarding-demo/','whitelight-sales-bot':'whitelight-lead-bot-demo/','nutrition-tracker':'https://nutrition-tracker-five-kappa.vercel.app','gym-social-media':'https://gym-social-media-delta.vercel.app'};
  if(demos[repo.name])actions.append(linkTo(demos[repo.name],'Try demo ↗'));
  card.append(top,title,desc,actions);explorer.append(card);
 }
 status.textContent=items.length+' project'+(items.length===1?'':'s')+(usedFallback?' · curated catalogue (live GitHub unavailable)':' · loaded from public GitHub');
 if(!items.length)explorer.append(el('p','empty-state','No matching projects. Try another search or category.'));
}
search.addEventListener('input',renderExplorer);
filters.addEventListener('click',e=>{
 const b=e.target.closest('button[data-filter]');if(!b)return;
 activeCategory=b.dataset.filter;
 for(const button of filters.querySelectorAll('button')){const selected=button===b;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));}
 renderExplorer();
});
renderExplorer();
(async()=>{
 try{
  const response=await fetch('https://api.github.com/users/mohamedalsayed12/repos?per_page=100&type=owner&sort=updated',{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)throw new Error('GitHub unavailable');
  const data=await response.json();
  if(!Array.isArray(data))throw new Error('Unexpected GitHub response');
  catalog=data.filter(r=>!r.fork&&!r.private).map(r=>({...r,description:r.description||fallback.find(f=>f.name===r.name)?.description||''}));
  usedFallback=false;renderExplorer();
 }catch(err){console.warn('Using curated repository fallback',err);renderExplorer();}
})();
