/* Shared by the student page and the teacher panel. */
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),R=String.raw;
const K=(t,d)=>{try{return katex.renderToString(t,{displayMode:!!d,throwOnError:false,output:K.out||'htmlAndMathml'})}catch{return esc(t)}};
const rich=s=>String(s??'').split('$').map((x,i)=>i%2?K(x):esc(x)).join('');
const optK=t=>{const m=/^\\text\{([^{}]*)\}$/.exec(t);return m?esc(m[1]):K(t)};
const AZ='ABCDE',mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},show=(id,on)=>{$(id).hidden=!on};
const store=k=>({get(){try{return localStorage.getItem(k)}catch{return null}},set(v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch{}}});
/* Calls one database function. Network failures are retried, refusals are not. */
async function rpc(fn,args,n=3,bad){for(let i=1;;i++){try{const r=await fetch(CONFIG.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:CONFIG.key,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(12000)});
 if(r.ok)return await r.json();if(r.status<500&&r.status!==429)throw Object.assign(Error('refused '+r.status),{refused:true});throw Error(r.status)}catch(e){if(e.refused||i>=n)throw e;bad?.();await new Promise(r=>setTimeout(r,400*i+Math.random()*400))}}}
/* Light or dark: the device decides until someone presses the button. */
const Theme={s:store('matest.theme'),dark:()=>{const t=Theme.s.get();return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches},
 apply(){const t=Theme.s.get();t?document.documentElement.dataset.theme=t:delete document.documentElement.dataset.theme;const b=$('theme');if(b){const d=Theme.dark();b.innerHTML=d?Theme.sun:Theme.moon;b.title=Theme.label?Theme.label(d):d?'Yorug‘ rejim':'Qorong‘u rejim';b.setAttribute('aria-label',b.title)}},
 sun:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>',
 moon:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z"/></svg>',
 init(){$('theme').addEventListener('click',()=>{Theme.s.set(Theme.dark()?'light':'dark');Theme.apply()});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',Theme.apply);addEventListener('storage',Theme.apply);Theme.apply()}};
/* A typed answer as a formula. */
const texA=(p,a)=>{if(!a)return'';const t=s=>{try{return MathIn.tex(MathIn.parse(s))}catch{return R`\text{`+String(s).replace(/[\\{}$%#&_^~]/g,' ')+'}'}};
 const f=p.f||[{}];if(f[0].rel)return f[0].v+({'≤':'\\le ','≥':'\\ge '}[a[0]]||a[0]||'?')+t(a[1]||'?');return f.length>1?f.map((x,i)=>x.l+' '+t(a[i])).join(',~'):t(a[0])};
/* A page that was opened before an update reloads itself. `idle` says when a reload disturbs nobody. */
const VER=8;
const fresh=idle=>{const k='matest.up',f=async()=>{if(!document.hidden)try{const v=(await(await fetch('version.json?'+Date.now(),{cache:'no-store'})).json()).v;if(v>VER&&idle()&&sessionStorage.getItem(k)!==String(v)){sessionStorage.setItem(k,v);location.replace(location.pathname+'?v='+v+location.hash)}}catch{}};f();setInterval(f,30000);document.addEventListener('visibilitychange',f)};
