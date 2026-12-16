/* Builds the result PDF in the browser. Nothing is sent anywhere. */
const Report={
 load(){return Report.p||=(async()=>{for(const f of['pdf/jspdf.umd.min.js','pdf/jspdf.plugin.autotable.min.js','pdf/fonts.js'])await new Promise((ok,no)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>no(Error(f));document.head.append(s)})})().catch(e=>{Report.p=null;throw e})},
 /* formula to one line of plain text */
 text(t){const sup={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
  t=String(t).replace(/\\overline\{(\d+)\}/g,'($1)').replace(/\\sqrt\[(\d)\]\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g,(_,n,a)=>(n==='3'?'∛':sup[n]+'√')+(/^\w+$/.test(a)?a:'('+a+')')).replace(/\\sqrt\{([^{}]*[-+^*][^{}]*|\d*[a-z]{2,}|\d+[a-z])\}/g,'√($1)').replace(/\\cdot/g,'·').replace(/\\div/g,' ÷ ').replace(/\\ge(?![a-z])/g,' ≥ ').replace(/\\%/g,'%').replace(/\{\\,\}/g,'').replace(/\\begin\{bmatrix\}(.*?)\\\\(?:\[[^\]]*\])?(.*?)\\end\{bmatrix\}/g,'($1; $2)').replace(/\\(left|right)/g,'').replace(/\\(sin|cos|tan|cot|csc|sec)(?![a-z])/g,'$1 ').replace(/\\theta/g,'θ').replace(/\\cup/g,' ∪ ').replace(/\\infty/g,'∞').replace(/\^\{n\}/g,'ⁿ').replace(/_1/g,'₁').replace(/_2/g,'₂').replace(/_n/g,'ₙ').replace(/\\[dt]?frac(\d)(\d)/g,'\\frac{$1}{$2}').replace(/\\sqrt\{([^{}]*)\}/g,'√$1').replace(/\\sqrt(\d)/g,'√$1');
  t=t.replace(/(\d)?\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g,(_,w,a,b,k,z)=>(w?w+' ':'')+(/.[+-]/.test(a)?'('+a+')':a)+'/'+(/[a-z]/i.test(b)&&b.length>1?'('+b+')':b)+(/^[a-z(]/i.test(z.slice(k+_.length).replace(/^\\(left)?/,''))&&!w?'':''));
  return t.replace(/\^\{(-?\d+)\}/g,(_,n)=>[...n].map(c=>sup[c]).join('')).replace(/\^\\circ/g,'°').replace(/\\times/g,' × ').replace(/\\le(?![a-z])/g,' ≤ ').replace(/\\neq/g,' ≠ ').replace(/\\pi/g,'π').replace(/\\pm/g,'±').replace(/\\quad/g,' ').replace(/\^(\d)/g,(_,c)=>sup[c]).replace(/\\text\{([^{}]*)\}/g,' $1').replace(/\\[,; ]|~/g,' ').replace(/[\\{}]/g,'').replace(/-/g,'−').replace(/(\([^()]*\)|[\w]+)\/(\w+)\u0001/g,'($1/$2)').replace(/\s+/g,' ').trim()},
 safe:s=>String(s??'').replace(/[^πθ∪∞ₙ∛ -ɏʰ-ʿЀ-ӿ‐-‧‰⁰-₎←-↓−√≈≠≤≥✓✗]/g,'?'),
 /* d: {student,started,finished,done,ok,figs:[[label,value]],rows:[{n,topic,place,ans,right,ok,time,ref,pok,koef,paste}]} */
 async make(d){await Report.load();
  const{jsPDF}=window.jspdf,pdf=new jsPDF({unit:'mm',format:'a4',compress:true}),S=Report.safe,ink=[23,36,92],dim=[86,97,140],red=[190,28,48],L=14,W=182;
  for(const[k,st]of[['r','normal'],['b','bold']]){pdf.addFileToVFS(k+'.ttf',PDFFONT[k]);pdf.addFont(k+'.ttf','DJ',st)}
  const T=(s,x,y,o={})=>{pdf.setFont('DJ',o.b?'bold':'normal');pdf.setFontSize(o.z||10);pdf.setTextColor(...(o.c||ink));pdf.text(S(s),x,y,{align:o.a||'left',maxWidth:o.w})};
  pdf.setProperties({title:S(d.student)+' – '+S(d.course)+' test natijasi'});
  T(d.course+' testi: natija',L,20,{b:1,z:d.course.length>20?14:17,w:130});T(d.student,L,29,{b:1,z:13,w:120});T(d.when,L,35,{c:dim,z:9.5});
  T(`${d.ok}/${d.done}`,L+W,27,{b:1,z:30,a:'right'});T('to‘g‘ri / javob berilgan',L+W,34,{c:dim,z:9,a:'right'});
  const cw=W/20;d.rows.forEach((r,i)=>{const x=L+i*cw;pdf.setDrawColor(...ink);pdf.setLineWidth(.25);if(r.ok==null)pdf.rect(x,40,cw,cw);else{pdf.setFillColor(...(r.ok?ink:red));pdf.rect(x,40,cw,cw,'FD')}T(String(r.n),x+cw/2,40+cw/2+1.3,{a:'center',z:9.5,b:r.ok!=null,c:r.ok==null?dim:[255,255,255]})});
  d.figs.forEach(([l,v],i)=>{const x=L+i%3*W/3,y=59+Math.floor(i/3)*12;T(v,x,y,{b:1,z:i?12.5:16});T(l,x,y+4.6,{c:dim,z:8.5})});
  pdf.autoTable({startY:80,margin:{left:L,right:L,top:16,bottom:15},rowPageBreak:'avoid',theme:'plain',head:[[...['№','Mavzu','O‘quvchi javobi','To‘g‘ri javob'].map(content=>({content,rowSpan:2,styles:{valign:'bottom'}})),{content:'Natija',colSpan:2},{content:'Vaqt',colSpan:3}],['Testda','Platformada','Testda','Platf.','Koef.']],
   body:d.rows.map(r=>[r.n,S(r.topic)+' · '+S(r.place),String(r.ans).split('\n').map(S).join('\n')+(r.paste?'\n(nusxa qo‘yilgan)':''),S(r.right),r.ok==null?'–':r.ok?'✓ To‘g‘ri':'✗ Noto‘g‘ri',r.pok==null?'–':r.pok?'✓ To‘g‘ri':'✗ Noto‘g‘ri',r.time,r.ref,r.koef]),
   styles:{font:'DJ',fontSize:7.8,textColor:ink,cellPadding:{top:1.15,bottom:1.15,left:1.1,right:1.1},lineColor:[200,210,230],valign:'middle',overflow:'linebreak'},headStyles:{fontStyle:'bold',textColor:dim,lineWidth:{bottom:.35},lineColor:ink},bodyStyles:{lineWidth:{bottom:.15}},
   columnStyles:{0:{cellWidth:7,fontStyle:'bold'},1:{cellWidth:60},2:{cellWidth:23},3:{cellWidth:20.5},4:{cellWidth:18.5,fontStyle:'bold'},5:{cellWidth:21},6:{cellWidth:12},7:{cellWidth:9.5},8:{cellWidth:10.5}},
   didParseCell:c=>{if(c.section==='body'&&c.column.index===4&&d.rows[c.row.index].ok===false)c.cell.styles.textColor=red}});
  let y=pdf.lastAutoTable.finalY+6;if(y>280){pdf.addPage();y=20}
  if(d.flags?.length){T('Diqqat: '+d.flags.join(', ')+'.',L,y,{b:1,z:9,c:red,w:W});y+=6}
  T('Natija koeffitsienti = testdagi to‘g‘ri javoblar ÷ platformadagi to‘g‘ri javoblar (1,00 – natija bir xil). Vaqt koeffitsienti = testdagi vaqt ÷ platformadagi vaqt. Platforma – Math Academy.',L,y,{c:dim,z:8,w:W});
  const N=pdf.getNumberOfPages();for(let i=1;i<=N;i++){pdf.setPage(i);T(`${d.student}, ${d.day}`,L,290,{c:dim,z:8,w:130});T(`${i} / ${N}`,L+W,290,{c:dim,z:8,a:'right'})}
  return pdf.output('blob')}
};
