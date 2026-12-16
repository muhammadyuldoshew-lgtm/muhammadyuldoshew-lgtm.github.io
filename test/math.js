/* Answer parser, formula preview and grader. The answer key is not in this page. */
const MathIn={
 norm:s=>String(s??'').replace(/[−–—]/g,'-').replace(/[×·∙]/g,'*').replace(/[÷:]/g,'/').replace(/(\d),(\d)/g,'$1.$2').replace(/sqrt|ildiz/gi,'√').replace(/≤|≥/g,'').trim(),
 parse(src){
  const s=MathIn.norm(src),t=[];let i=0,m;
  while(i<s.length){const r=s.slice(i);
   if(m=/^\s+/.exec(r));
   else if(m=/^(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.])/.exec(r))t.push({k:'mix',a:+m[1],b:+m[2],c:+m[3]});
   else if(m=/^(\d+\.?\d*|\.\d+)/.exec(r))t.push({k:'num',v:+m[0],s:m[0]});
   else if(m=/^[a-z]/i.exec(r))t.push({k:'var',n:m[0].toLowerCase()});
   else if(m=/^[-+*\/^()√]/.exec(r))t.push({k:m[0]});
   else throw Error('char');
   i+=m[0].length}
  let p=0;const at=k=>t[p]&&t[p].k===k,eat=k=>at(k)&&(p++,true);
  const atom=()=>{const x=t[p++];if(!x)throw Error('end');
   if(x.k==='('){const e=expr();if(!eat(')'))throw Error(')');return e}
   if(x.k==='√')return{k:'√',a:atom()};
   if('num var mix'.includes(x.k)&&x.k.length===3)return x;throw Error('tok')};
  const pow=()=>{const a=atom();return eat('^')?{k:'^',a,b:un()}:a};
  const un=()=>eat('-')?{k:'neg',a:un()}:eat('+')?un():pow();
  const term=()=>{let a=un();for(;;){if(eat('*'))a={k:'*',a,b:un()};else if(eat('/'))a={k:'/',a,b:un()};else if(t[p]&&['num','var','mix','(','√'].includes(t[p].k))a={k:'*',a,b:pow()};else return a}};
  const expr=()=>{let a=term();for(;;){if(eat('+'))a={k:'+',a,b:term()};else if(eat('-'))a={k:'-',a,b:term()};else return a}};
  const e=expr();if(p<t.length)throw Error('rest');return e},
 val(e,v={}){const f=x=>MathIn.val(x,v);switch(e.k){case'num':return e.v;case'mix':return e.a+e.b/e.c;case'var':return e.n in v?v[e.n]:NaN;case'neg':return-f(e.a);case'+':return f(e.a)+f(e.b);case'-':return f(e.a)-f(e.b);case'*':return f(e.a)*f(e.b);case'/':return f(e.a)/f(e.b);case'^':return Math.pow(f(e.a),f(e.b));case'√':return Math.sqrt(f(e.a))}},
 tex(e){const f=MathIn.tex,w=(x,ks)=>ks.includes(x.k)?`\\left(${f(x)}\\right)`:f(x);switch(e.k){case'num':return e.s;case'mix':return`${e.a}\\tfrac{${e.b}}{${e.c}}`;case'var':return e.n;case'neg':return'-'+w(e.a,['+','-','neg']);case'+':return f(e.a)+'+'+w(e.b,['neg']);case'-':return f(e.a)+'-'+w(e.b,['+','-','neg']);case'*':return w(e.a,['+','-'])+(['num','mix','neg'].includes(e.b.k)?'\\cdot ':' ')+w(e.b,['+','-','neg']);case'/':return`\\frac{${f(e.a)}}{${f(e.b)}}`;case'^':return w(e.a,['+','-','neg','*','/','^','mix'])+`^{${f(e.b)}}`;case'√':return`\\sqrt{${f(e.a)}}`}},
 eq:(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b)),
 /* a finished number: integer, decimal, fraction or mixed number, never an unworked expression */
 number(s){const c=MathIn.norm(s).replace(/^\s*[a-z]\s*=/i,'').replace(/[a-z°$‘’'%=]+/gi,' ').trim();let e;try{e=MathIn.parse(c)}catch{return NaN}
  const n=x=>x.k==='num'||x.k==='neg'&&n(x.a),ok=x=>n(x)||x.k==='mix'||x.k==='/'&&n(x.a)&&n(x.b)||x.k==='neg'&&ok(x.a);return ok(e)?MathIn.val(e):NaN},
 surd(e){const seen=[],free=n=>{for(let d=2;d*d<=n;d++)if(n%(d*d)===0)return false;return true};let ok=true;
  const walk=(x,den)=>{if(!x||typeof x!=='object')return;if(x.k==='^')ok=false;if(x.k==='√'){const v=x.a.k==='num'?x.a.v:NaN;if(den||!Number.isInteger(v)||v<2||!free(v)||seen.includes(v))ok=false;seen.push(v);return}
   if(x.k==='/'){walk(x.a,den);walk(x.b,true)}else{walk(x.a,den);walk(x.b,den)}};walk(e,false);return ok},
 grade(k,a){try{const N=MathIn.number,E=MathIn.eq;switch(k.type){
  case'num':return E(N(a[0]),MathIn.val(MathIn.parse(k.ans)));
  case'pair':return k.ans.every((x,i)=>E(N(a[i]),x));
  case'sci':return E(N(a[0]),k.ans[0])&&E(N(a[1]),k.ans[1]);
  case'ineq':return a[0]===k.ans[0]&&E(N(a[1]),k.ans[1]);
  case'surd':{const e=MathIn.parse(a[0]);return E(MathIn.val(e),MathIn.val(MathIn.parse(k.ans)))&&MathIn.surd(e)}
  case'expr':{const e=MathIn.parse(MathIn.norm(a[0]).replace(/^\s*u\s*=/i,'')),r=MathIn.parse(k.ans);return[1.7,-2.3,5].every(v=>E(MathIn.val(e,{v}),MathIn.val(r,{v})))}}}catch{}return false}
};
if(typeof module!=='undefined')module.exports=MathIn;
