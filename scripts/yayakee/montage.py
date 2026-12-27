# Montage du film YAYAKEE : début et fin de chaque plan, voix, sous-titres, sons. Tout est en secondes.
# Écrit studio/src/films/yayakee/montage.json, lu par Remotion et par le rendu des plans.
import json,os,re
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F=R+'/studio/src/films/yayakee/'
T0=238.6            # la chanson démarre ici à 1:38 (98,0 s) et court jusqu’à 2:26 (146,0 s)
CH=lambda s:T0+s-98.0   # seconde de la chanson -> seconde du film
FIN=361.0
# id, début, fin, fondu d’entrée (s)
PLANS=[('01',0,16,0),('02a',16,19,0),('02b',19,25.2,0),('03',25.2,33.2,0),('04',32.8,42.8,.5),('05a',42.8,48.15,0),('05b',48.15,51.9,0),('06',51.9,61.3,0),
('07',61.3,80.7,0),('09',79.9,90.4,.8),('10',89.7,98.3,.7),('11a',98.3,101.75,0),('11b',101.75,103.95,0),('11c',103.95,106.1,0),('12',106.1,118.4,0),('13',117.9,126.6,.5),
('14',126.6,136.8,0),('15',136.3,146.4,.5),('16',145.9,155.5,.5),('17',154.9,163.8,.6),('18',163.8,173.7,0),('19',173.1,182.2,.6),('20',181.7,189.7,.5),
('21a',189.7,192.75,0),('21b',192.75,194.3,0),('21c',194.3,195.75,0),('21d',195.75,198.9,0),('22',198.4,207.7,.5),('23',206.9,214.8,.8),('24',214.0,221.6,.8),
('25a',221.6,223.4,0),('25b',223.4,224.95,0),('25c',224.95,229.5,0),('26',228.7,238.5,.8),
('f1',CH(98.0),CH(98.5),0),('f2',CH(98.5),CH(99.0),0),('f3',CH(99.0),CH(99.43),0),('f4',CH(99.43),CH(99.92),0),('f5',CH(99.92),CH(100.24),0),
('27a',CH(100.45),246.95,0),('27b',246.95,249.0,0),('27c',249.0,253.6,0),('28',253.6,259.9,0),('29',259.9,269.2,0),('30',269.2,277.0,0),('31',277.0,285.1,0),('32',284.6,293.6,.5),
('33',293.6,300.4,0),('33b',300.4,303.6,0),('34',303.6,315.2,0),('34b',315.2,318.4,0),('34c',318.4,321.8,0),('35',321.5,331.4,.3),('36a',331.0,337.4,.4),('36b',336.9,346.6,.5),('fin',346.6,FIN,0)]
VOIX={'01':2.6,'02':16.9,'03':25.9,'04':33.9,'05':43.9,'06':52.6,'07':63.2,'08':71.6,'09':81.0,'10':91.1,'11':98.6,'12':106.7,'13':118.8,'14':128.4,'15':137.2,'16':147.0,'17':155.9,'18':164.4,'19':174.1,'20':182.6,'21':190.2,'22':199.3,'23':207.9,'24':215.0,'25':222.0,'26':229.9,
'27':245.3,'28':254.2,'29':260.7,'30':269.8,'31':277.9,'32':286.9,'33':294.2,'34':304.3,'35':322.4,'36a':333.2,'36b':339.0}
def construire():
    L={l['id']:l for l in json.load(open(F+'voix.json',encoding='utf-8'))}; voix=[]; st=[]
    for i,t in VOIX.items():
        m=[w for w in json.load(open(f'{R}/studio/public/yayakee/voix/{i}.json',encoding='utf-8'))['mots']]
        g=[];tag=False
        for w in m:                                   # retire les indications de jeu [softly], [in awe]…
            if w['mot'].startswith('['): tag=True
            if not tag: g.append(w)
            if w['mot'].endswith(']'): tag=False
        g=[w for w in g if re.search(r'\w',w['mot'])]; fin=g[-1]['fin']; voix.append(dict(id=i,debut=t,duree=round(fin+.25,3),qui=L[i]['v'],a=round(g[0]['debut'],3)))
        # sous-titres : une phrase courte à la fois, calée sur les mots
        parts=[p.strip() for p in L[i]['st'].split('|')]; nb=[len([x for x in p.replace('Ya’aaa','Yaaa').replace('Aya’a','Ayaa').replace('’',' ').replace("'",' ').split() if re.search(r'\w',x)]) for p in parts]; ng=[len([x for x in w['mot'].replace('’',' ').split() if re.search(r'\w',x)]) for w in g]
        k=0
        for p,n in zip(parts,nb):
            d=k; c=0
            while k<len(g) and c<n: c+=ng[k]; k+=1
            st.append(dict(debut=round(t+g[d]['debut']-.05,3),fin=round(t+g[k-1]['fin']+.3,3),texte=p,qui=L[i]['v'],mots=[c,n]))
    for a,b in zip(st,st[1:]): a['fin']=min(a['fin'],b['debut']-.04) if b['debut']-a['fin']<.35 else a['fin']
    for s in st: s['ok']=s.pop('mots')
    bad=[s for s in st if s['ok'][0]!=s['ok'][1]]; [s.pop('ok') for s in st]
    M=dict(fps=24,duree=FIN,chanson=T0,plans=[dict(id=i,debut=round(a,3),fin=round(b,3),fondu=f) for i,a,b,f in PLANS],voix=voix,sousTitres=st)
    json.dump(M,open(F+'montage.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); return M,bad
if __name__=='__main__':
    M,bad=construire(); print(len(M['plans']),'plans',len(M['sousTitres']),'sous-titres',M['duree'],'s'); print('à vérifier',bad)
    v=M['voix']
    for a,b in zip(v,v[1:]):
        g=b['debut']-(a['debut']+a['duree'])
        if g<.4: print('voix trop serrées',a['id'],b['id'],round(g,2))
    p=M['plans']
    for a,b in zip(p,p[1:]):
        if abs((a['fin']-b['fondu'])-b['debut'])>.45: print('raccord',a['id'],b['id'],a['fin'],b['debut'],b['fondu'])
    for s in M['sousTitres']:
        if len(s['texte'])/(s['fin']-s['debut'])>21: print('lecture rapide',s)
    J=json.load(open(R+'/studio/public/yayakee/voix/21.json',encoding='utf-8'))['mots']; print(' '.join(f"{m['mot']}@{190.2+m['debut']:.1f}" for m in J))
