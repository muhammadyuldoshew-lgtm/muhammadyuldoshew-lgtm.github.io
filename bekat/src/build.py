#!/usr/bin/env python3
"""Bekat kontent yig'uvchisi: *.txt -> ../data/*.json va ../audio/*.mp3
Ishlatish:  python3 build.py [--audio]
Kerak: pip install pymorphy3 pymorphy3-dicts-ru piper-tts ; ffmpeg ; lug'at CSV va ovoz modeli (README ga qarang)."""
import re,json,csv,sys,os,hashlib,collections,subprocess,wave
import pymorphy3
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
DICT=os.environ.get('RU_DICT','/home/claude/work/data')
VOICE=os.environ.get('RU_VOICE','/home/claude/work/tts/vits-piper-ru_RU-dmitri-medium/ru_RU-dmitri-medium.onnx')
morph=pymorphy3.MorphAnalyzer()
ACC='\u0301'; V='аеёиоуыэюя'
warn=[]
# ---------- lug'at ----------
def acc(s): return re.sub(r"(?<=[аеёиоуыэюяАЕЁИОУЫЭЮЯ])'",ACC,s).replace("'",'')
def clean(s): return s.replace("'",'').strip()
forms=collections.defaultdict(dict); trans={}; accl={}; partner={}
nounT={};adjT={};verbT={}
for f in ('others','adjectives','verbs','nouns'):
    for row in csv.DictReader(open(f'{DICT}/{f}.csv',encoding='utf8'),delimiter='\t',quoting=csv.QUOTE_NONE):
        b=row['bare']; 
        if not b: continue
        if f in('verbs',) and row.get('partner'): partner.setdefault(b,[p.strip() for p in re.split('[;,]',row['partner']) if p.strip()])
        trans.setdefault(b,(row['translations_en'] or '')[:60]); accl.setdefault(b,acc(row['accented'] or b))
        {'nouns':nounT,'adjectives':adjT,'verbs':verbT}.get(f,{}).setdefault(b,row)
        for k,v in row.items():
            if not isinstance(k,str) or k in('bare','translations_en','translations_de','gender','partner','animate','indeclinable','sg_only','pl_only','aspect') or not v: continue
            for x in re.split(r'[,;/]',v):
                x=x.strip().strip('*')
                if not x or ' ' in x: continue
                c=clean(x).lower()
                a=acc(x).lower()
                if ACC in a or 'ё' in a: forms[c].setdefault(a,[]).append((f[0],b,k))
OV={}
for l in open(f'{HERE}/stress.txt',encoding='utf8'):
    l=l.split('#')[0].strip()
    if l: a=acc(l); OV[a.replace(ACC,'').lower()]=a.lower()
amb=collections.Counter(); unk=collections.Counter(); ctx={}
def nv(w): return sum(c in V for c in w.lower())
def stress_word(w,sent):
    lw=w.lower()
    if ACC in w or nv(w)<2 or 'ё' in lw: return w
    a=OV.get(lw)
    if not a:
        c=forms.get(lw)
        if not c and '-' in lw: return '-'.join(stress_word(p,sent) for p in w.split('-'))
        if not c: unk[lw]+=1; ctx[lw]=sent; return w
        ks=[k for k in c if k.replace(ACC,'')==lw or True]
        ks=[k for k in ks if k.replace(ACC,'')==lw]
        if len(ks)>1:
            amb[lw+' '+'/'.join(f'{k}<{c[k][0][1]}.{c[k][0][2]}' for k in ks)]+=1; ctx[lw]=sent
        if not ks: return w
        a=ks[0]
    out='';i=0
    for ch in a:
        if ch==ACC: out+=ACC
        else: out+=w[i]; i+=1
    return out
RW=r"[А-Яа-яЁё"+ACC+r"]+(?:-[А-Яа-яЁё"+ACC+r"]+)*"
def stress(s):
    s=acc(s)
    return re.sub(RW,lambda m:stress_word(m.group(),s),s)
def bare(s): return s.replace(ACC,'')
# ---------- morfologiya ----------
CASE={'nomn':'nom','gent':'gen','datv':'dat','accs':'acc','ablt':'ins','loct':'loc','gen2':'gen','loc2':'loc'}
def code(t):
    p=t.POS
    if p in('NOUN','ADJF','PRTF','NPRO','NUMR'):
        c=CASE.get(t.case); 
        if not c: return None
        g={'masc':'m','femn':'f','neut':'n'}.get(t.gender) if p in('ADJF','PRTF') and t.number=='sing' else ''
        n={'sing':'sg','plur':'pl'}.get(t.number,'')
        return '.'.join(x for x in(c,n,g) if x)
    if p in('ADJS','PRTS'): return 'short.'+({'masc':'m','femn':'f','neut':'n'}.get(t.gender) or 'pl')
    if p=='INFN': return 'inf'
    if p=='VERB':
        if t.mood=='impr': return 'imp' if 'excl' in t.grammemes or True else None
        if t.tense=='past': return 'past.'+({'masc':'m','femn':'f','neut':'n'}.get(t.gender) or 'pl')
        if not t.person: return None
        return ('pres.' if t.aspect=='impf' else 'fut.')+{'1per':'1','2per':'2','3per':'3'}[t.person]+{'sing':'sg','plur':'pl'}[t.number]
    if p=='GRND': return 'ger'
    if p=='COMP': return 'comp'
KEEP={'NOUN':('NOUN',),'ADJF':('ADJF','ADJS','COMP'),'ADJS':('ADJF','ADJS','COMP'),'VERB':('VERB','INFN'),'INFN':('VERB','INFN'),'NPRO':('NPRO',),'NUMR':('NUMR',),'PRTF':('PRTF','PRTS'),'PRTS':('PRTF','PRTS'),'GRND':('VERB','INFN','GRND')}
M={}
def lexeme(p):
    pos=p.tag.POS; k=p.normal_form if pos not in('PRTF','PRTS') else next((x.word for x in p.lexeme if x.tag.POS=='PRTF' and x.tag.case=='nomn' and x.tag.gender=='masc' and x.tag.voice==p.tag.voice and x.tag.tense==p.tag.tense),p.normal_form)
    key=k+'|'+{'INFN':'VERB','ADJS':'ADJF','PRTS':'PRTF','GRND':'VERB'}.get(pos,pos)
    if key not in M:
        fs=collections.OrderedDict()
        for x in p.lexeme:
            if x.tag.POS not in KEEP[pos if pos!='GRND' else 'GRND'] or {'Arch','Infr','Erro','V-oy','V-be','V-ej'}&set(map(str,x.tag.grammemes)): continue
            if pos in('PRTF','PRTS') and (x.tag.voice!=p.tag.voice or x.tag.tense!=p.tag.tense): continue
            c=code(x.tag)
            if c and c not in fs.setdefault(x.word,[]): fs[x.word].append(c)
        M[key]={'f':fs}
        if key.endswith('VERB'): M[key]['a']='НСВ' if p.tag.aspect=='impf' else 'СВ'
    return key
def analyse(ans,hint,case):
    if ' ' in ans or '-' in ans or (not case and ans.lower() in('его','её','их')): return None
    ps=[p for p in morph.parse(ans.lower()) if p.tag.POS in KEEP]
    if not ps: return None
    def sc(p):
        s=p.score
        if case and p.tag.case==case: s+=1
        if {'Surn','Name','Patr'}&set(map(str,p.tag.grammemes)): s-=2
        if hint and (p.normal_form==hint or hint in[x.word for x in p.lexeme]): s+=2
        return s
    top=morph.parse(ans.lower())[0]
    if top.tag.POS in('PREP','CONJ','PRCL','ADVB','PRED','INTJ') and not hint: return None
    p=max(ps,key=sc); key=lexeme(p)
    w=[c for c in M[key]['f'].get(p.word,[])]
    if case and any(c.startswith(CASE[case]) for c in w): w=[c for c in w if c.startswith(CASE[case])]
    if not w: c=code(p.tag); w=[c] if c else []
    if key=='быть|VERB': w=[c.replace('pres','fut') for c in w]
    if ans.lower() in('зато','рядом','пора','рады'): return None
    h=hint or key.split('|')[0]
    if key.split('|')[0] in('ташкент','москва','россия','самарканд'): h=h.capitalize()
    if p.tag.POS in('ADJF','ADJS') and 'Apro' in p.tag and h in('его','её','их'): return None
    r={'k':key,'w':w}
    if h.lower()!=ans.lower(): r['h']=stress(h)
    elif p.tag.POS in('NPRO',): pass
    if key.endswith('VERB'):
        for q in partner.get(key.split('|')[0],[])[:2]:
            q=clean(q); pp=[x for x in morph.parse(q) if x.tag.POS=='INFN']
            if pp: r.setdefault('p',[]).append(lexeme(pp[0]))
    return r
# ---------- matnni o'qish ----------
clips=collections.OrderedDict()
def clip(s,v='a'):
    t=bare(s); h=hashlib.md5((v+t).encode()).hexdigest()[:10]; clips[h]=(s,v); return h
def ru(s): return stress(s.strip())
def sent(tpl,case=None):
    """'Я живу в [a|b|c].' -> obyekt"""
    m=re.search(r'\[(.+?)\]',tpl); ops=m.group(1).split('|')
    pre,post=tpl[:m.start()],tpl[m.end():]
    full=ru(pre+ops[0]+post); p=len(pre.replace("'",''))
    # urg'uli matndan bo'shliq joyini topish
    i=0;n=0
    while n<p or (i<len(full) and full[i]==ACC): n+=full[i]!=ACC; i+=1
    j=i;n=0
    while n<len(ops[0].replace("'",'')): n+=full[j]!=ACC; j+=1
    while j<len(full) and full[j]==ACC: j+=1
    return dict(a=full[:i],x=full[i:j],b=full[j:],o=[bare(ru(o)) for o in ops[1:]],au=clip(full))
def pair(s):
    a,b=s.split(' = ',1); return a.strip(),b.strip()
PC={}
for c,l in dict(loc='о об в на при',dat='к ко по благодаря согласно',ins='с со над под перед между',gen='из от до без для после у около ради из-за более').items():
    for x in l.split(): PC[x]=c
def by_prep(q,an):
    # bir necha kelishikka mos shaklda predlog qaysi biri kerakligini aytadi
    w=re.findall(r'[а-яё-]+',bare(q['a']).lower())[-1:]
    if an and w and w[0] in PC:
        f=[c for c in an['w'] if c.startswith(PC[w[0]])]
        if f: an['w']=f
    return an
nodes=[];cur=None
LV={'A1':1,'A2':2,'B1':3,'B2':4}
def head(l,t):
    p=l[1:].split('|')
    return dict(id=p[0],ru=p[1],uz=p[2],lv=p[3],ln=p[4] if t!='v' else 'V',pre=[x for x in(p[5] if t!='v' else p[4]).split(',') if x],t=t,**({'case':p[6]} if len(p)>6 else {}))
for fn in('grammar1.txt','grammar2.txt'):
    for l in open(f'{HERE}/{fn}',encoding='utf8'):
        l=l.rstrip('\n')
        if not l: continue
        if l[0]=='@': cur=head(l,'g'); cur['k']=[]; nodes.append(cur)
        elif l[:2]=='T:': cur['d']=l[3:]
        elif l[:2]=='U:': cur['u']=l[3:]
        elif l[:2]=='B:': cur['tb']=[[ru(c) for c in r.strip().split('|')] for r in l[3:].split(' ;; ')]
        elif l[:2]=='K:': a,b=l[3:].split(' :: ',1); cur['k'].append(dict(n=a,r=b,e=[],q=[]))
        elif l[:2]=='E:': a,b=pair(l[3:]); r=ru(a); cur['k'][-1]['e'].append(dict(r=r,z=b,au=clip(r)))
        elif l[:2]=='- ':
            a,b=pair(l[2:]); hint=None;why=None
            if ' // ' in b: b,why=b.split(' // ',1)
            m=re.search(r'\{(.+?)\}',b+(why or ''))
            if m: hint=m.group(1); b=b.replace(m.group(),'').strip(); why=why and why.replace(m.group(),'').strip()
            q=sent(a,cur.get('case')); q['z']=b.strip()
            if why: q['y']=why.strip()
            an=analyse(bare(q['x']),hint,cur.get('case'))
            if an: q['m']=by_prep(q,an)
            cur['k'][-1]['q'].append(q)
        else: warn.append(f'{fn}: {l[:60]}')
def wordline(l,wid):
    w,uz,t,suz=l.split('|')
    q=sent(t); an=analyse(bare(q['x']),re.split(' / ',w)[0],None); an=by_prep(q,an)
    wr=ru(w); q.update(id=wid,w=wr,uz=uz,z=suz,wa=clip(wr.replace(' / ',', '),'w'))
    if an: q['m']={k:v for k,v in an.items() if k!='h'}
    first=re.split(' / ',w)[0]
    if first in nounT and nounT[first]['gender']: q['g']=nounT[first]['gender'][0]
    del q['o']; return q
for l in open(f'{HERE}/vocab.txt',encoding='utf8'):
    l=l.strip()
    if not l: continue
    if l[0]=='@': cur=head(l,'v'); cur['w']=[]; nodes.append(cur); continue
    cur['w'].append(wordline(l,f"{cur['id'][2:]}.{len(cur['w'])}"))
packs=[];used=set()
for i in range(1,6):
    for l in open(f'{HERE}/words{i}.txt',encoding='utf8'):
        l=l.strip()
        if not l: continue
        if l[0]=='@': p=l[1:].split('|'); packs.append(dict(id=p[0],ru=p[1],uz=p[2],lv=p[3],w=[])); continue
        wid='w:'+l.split('|')[0].split(' / ')[0]      # id so'zning o'zidan: qator qo'shilsa ham natijalar buzilmaydi
        while wid in used: wid+='+'
        used.add(wid); packs[-1]['w'].append(wordline(l,wid))
packs.sort(key=lambda p:'A1 A2 B1 B2'.split().index(p['lv']))
gl={}
def gloss(t):
    for w in re.findall(RW,bare(t)):
        lw=w.lower()
        if lw in gl or len(lw)<2: continue
        ps=morph.parse(lw); p=ps[0]; b=p.normal_form
        en=trans.get(b) or trans.get(lw) or ''
        gl[lw]=[stress(b),en]
sk=None
for l in open(f'{HERE}/skills.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if not l: continue
    c,r=l[:2],l[3:]
    if l[0]=='@': t=l[1]; cur=head(l,t); cur['ln']='S' if t in'sm' else cur['ln']; nodes.append(cur); last=None
    elif t in'rl' and re.match('[PAB]:',l):
        a,b=pair(r); x=ru(a); gloss(a); v='b' if c=='B:' else 'a'; cur.setdefault('p',[]).append(dict(r=x,z=b,au=clip(x,v),**({'s':c[0]} if t=='l' else {})))
    elif c=='Q:': p=[x.strip() for x in r.split(' | ')]; gloss(' '.join(p)); cur.setdefault('q',[]).append(dict(q=ru(p[0]),a=ru(p[1]),o=[ru(x) for x in p[2:]]))
    elif c=='T:': cur['d']=r
    elif c=='N:': cur['n']=int(r)
    elif c=='C:': a,b=r.split(' | ',1); cur.setdefault('c',[]).append([a,b.strip()])
    elif c=='R:': cur['d']=r
    elif c=='B:': a,b=pair(r); x=ru(a); gloss(a); last=dict(r=x,z=b,au=clip(x,'b')); cur.setdefault('st',[]).append(last)
    elif c=='G:': last['g']=r
    elif c=='K:': last['k']=[[y.strip() for y in z.split('=',1)] for z in r.split(' ; ')]
    elif c=='M:':
        x=ru(r); o=last if t=='s' else cur; o['m']=x; o['ma']=clip(x)
    else: warn.append('skills: '+l[:60])
# ---------- tekshiruv ----------
ids={n['id'] for n in nodes}
assert len(ids)==len(nodes),'takror id'
for n in nodes:
    for p in n['pre']: 
        if p not in ids: warn.append(f"{n['id']}: prereq {p} yo'q")
# halqa bormi
done=set();order=[]
def visit(i,st=()):
    assert i not in st,('halqa',st,i)
    if i in done: return
    for p in N[i]['pre']: visit(p,st+(i,))
    done.add(i);order.append(i)
N={n['id']:n for n in nodes}
for n in nodes: visit(n['id'])
for n in nodes:
    for p in n['pre']:
        if LV[N[p]['lv']]>LV[n['lv']]: warn.append(f"{n['id']} {n['lv']} < prereq {p} {N[p]['lv']}")
    for k in n.get('k',[]):
        for q in k['q']:
            o=[bare(q['x'])]+q['o']
            if len(set(o))!=4: warn.append(f"{n['id']}: variantlar {o}")
src=''.join(open(f'{HERE}/{f}',encoding='utf8').read() for f in('grammar1.txt','grammar2.txt','vocab.txt','skills.txt',*[f'words{i}.txt' for i in range(1,6)]))
for w in set(re.findall(r"\w+",src)):
    if re.search('[а-яё]',w,re.I) and re.search('[a-z]',w,re.I): warn.append('aralash alifbo: '+w)
# ---------- trenajyor ----------
dr=dict(n=[],a=[],v=[])
LAT=str.maketrans({'á':"а'",'é':"е'",'ó':"о'",'ý':"у'",'í':"и'"})
f1=lambda s:acc(re.split('[,;/]',s or '')[0].strip().strip('*').lower().translate(LAT))
NOPL=set("мясо опыт здоровье терпение погода сотрудничество развитие ответственность сдача солнце небо снег жара прибыль оплата температура простуда качество зима утро боль горло повестка обязанность возраст успех радость".split())
FIX={('лес','prep'):"ле'се",('мост','prep'):"мосте'"}
IMPF={'бронировать','переносить','считать'}
def okform(w,f,c,num):
    t=bare(f).lower().replace('ё','е'); return any(x.word.replace('ё','е')==t and x.tag.number==num and CASE.get(x.tag.case)==c for p in morph.parse(w)[:3] if p.tag.POS=='NOUN' for x in p.lexeme)
SKIP={'год','родители','овощи','наличные','деньги','данные','переговоры','внимание','человек','ребёнок','знакомый','выходной','завтрак'}
seen=set()
for n in [n for n in nodes if n['t']=='v']+packs:
    for w in n['w']:
        b=bare(w['w']).split(' / ')
        for x in b:
            if x in seen or x in SKIP: continue
            seen.add(x)
            if x in nounT and 't' in n and nounT[x]['sg_gen'] and nounT[x]['gender'] and nounT[x]['pl_only']!='1':
                r=nounT[x]; c=('nom','gen','dat','acc','inst','prep')
                sg=[f1(r['sg_'+k]) for k in c]; pl=[f1(r['pl_'+k]) for k in c]
                if (x,'prep') in FIX: sg[5]=acc(FIX[x,'prep'])
                cs=('nom','gen','dat','acc','ins','loc')
                if not all(okform(x,f,k,'sing') for f,k in zip(sg,cs)): warn.append(f'trenajyor: {x} birlik {sg}'); continue
                if x in NOPL: pl=[]
                elif all(pl) and not all(okform(x,f,k,'plur') for f,k in zip(pl,cs)): warn.append(f'trenajyor: {x} ko\'plik {pl}'); pl=[]
                if all(sg): dr['n'].append(dict(w=stress(x),z=w['uz'],g=r['gender'][0],s=sg,p=pl if pl and all(pl) and r['sg_only']!='1' else None,an=1 if r['animate']=='1' else 0,lv=n['lv']))
            elif x in adjT and adjT[x]['decl_m_gen']:
                r=adjT[x]; dr['a'].append(dict(w=stress(x),z=w['uz'],lv=n['lv'],**{g:[f1(r[f'decl_{g}_{k}']) for k in('nom','gen','dat','acc','inst','prep')] for g in('m','f','n','pl')}))
            elif x in verbT and verbT[x]['presfut_sg1']:
                r=verbT[x]; fs=[f1(r['presfut_'+k]) for k in('sg1','sg2','sg3','pl1','pl2','pl3')]; ps=[f1(r['past_'+k]) for k in 'm f n pl'.split()]
                asp=[p.tag.aspect for p in morph.parse(x) if p.tag.POS=='INFN']
                pf=lambda t:any(p.normal_form==x or x in[q.word for q in p.lexeme] for p in morph.parse(bare(t)))
                if all(fs) and all(ps) and not all(pf(t) for t in fs+ps): warn.append(f'trenajyor: {x} {fs}'); continue
                if all(fs) and all(ps) and asp: dr['v'].append(dict(w=stress(x),z=w['uz'],f=fs,t=ps,i=f1(r['imperative_pl']),a='НСВ' if asp[0]=='impf' or x in IMPF else 'СВ',lv=n['lv']))
for x,z in(('новый','yangi'),('хороший','yaxshi'),('большой','katta'),('важный','muhim'),('последний','oxirgi'),('русский','rus'),('молодой','yosh'),('маленький','kichik'),('старый','eski'),('другой','boshqa'),('первый','birinchi'),('интересный','qiziq')):
    r=adjT[x]
    if r['decl_m_gen']: dr['a'].append(dict(w=stress(x),z=z,lv='A1',**{g:[f1(r[f'decl_{g}_{k}']) for k in('nom','gen','dat','acc','inst','prep')] for g in('m','f','n','pl')}))
for n in nodes: n.pop('case',None)
os.makedirs(f'{ROOT}/data',exist_ok=True)
D=lambda o,f:json.dump(o,open(f'{ROOT}/data/{f}','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
D(dict(v=1,nodes=nodes,order=order,gloss=gl),'content.json'); D(packs,'words.json'); D(M,'morph.json'); D(dr,'drill.json')
if '-v' in sys.argv:
    print('NOANIQ URG\'U',len(amb)); [print(' ',k,'|',ctx[k.split()[0]][:70]) for k in sorted(amb)]
    print('LUG\'ATDA YO\'Q',len(unk)); print(' '.join(sorted(unk)))
allw={x for g in [n for n in nodes if n['t']=='v']+packs for w in g['w'] for x in bare(w['w']).split(' / ')}
print('SO\'ZLAR: to\'plam',len(packs),'yozuv',sum(len(p['w']) for p in packs),'jami turli so\'z',len(allw))
print('OGOHLANTIRISH',len(warn)); [print(' ',w) for w in warn]
c=collections.Counter(n['t'] for n in nodes); print(dict(c),'jami',len(nodes),'| mashq',sum(len(k['q']) for n in nodes for k in n.get('k',[])),'| so\'z',sum(len(n.get('w',[])) for n in nodes),'| audio',len(clips),'| drill',{k:len(v) for k,v in dr.items()},'| morph',len(M))
# ---------- audio ----------
if '--audio' in sys.argv:
    from piper_tts import PiperVoice,SynthesisConfig
    os.makedirs(f'{ROOT}/audio',exist_ok=True); pv=PiperVoice.load(VOICE)
    part=[int(x) for x in os.environ.get('PART','0/1').split('/')]
    for i,(h,(s,v)) in enumerate(clips.items()):
        if i%part[1]!=part[0]: continue
        out=f'{ROOT}/audio/{h}.mp3'
        if os.path.exists(out): continue
        with wave.open(f'/tmp/a{part[0]}.wav','wb') as w: pv.synthesize_wav(s+'.' if v=='w' else s,w,syn_config=SynthesisConfig(length_scale=1.08 if v!='w' else 1.75 if nv(bare(s))<2 else 1.35))   # yakka so'z sekinroq aytiladi
        fl='asetrate=22050*0.87,aresample=22050,atempo=1.11,' if v=='b' else ''
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/a{part[0]}.wav','-af',fl+'loudnorm=I=-18:TP=-2'+(',adelay=60,apad=pad_dur=0.12' if v=='w' else ''),'-ar','22050','-ac','1','-b:a','32k',out],check=True)
    for f in os.listdir(f'{ROOT}/audio'):
        if f[:-4] not in clips: os.remove(f'{ROOT}/audio/{f}')
    print('audio tayyor',len(clips))
