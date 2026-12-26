# Ничего ли не забыто у статей: рисунок, картинка для соцсетей, полка, поиск, связи. python3 _tools/check.py (из корня репозитория)
import glob,os,re,sys
read=lambda f:open(f,encoding='utf-8').read()
data={k:read(f'_data/{k}.yml') for k in('art','articles','seo','find','near','live')};js=read('assets/js/live.js');bad=0;pages=sorted(glob.glob('articles/*/index.md'))
# night не на /opyty/ нарочно: он для постели, гасит экран
if not pages: sys.exit('Статей не видно: запускай из корня репозитория')
for f in pages:
    s=f.split('/')[1] if '/' in f else f.split(os.sep)[1];u=f'/articles/{s}/';t=read(f);lost=[]
    if not re.search(rf'^{re.escape(s)}: \|-',data['art'],re.M): lost.append('рисунок (_data/art.yml)')
    m=re.search(r'^image: (\S+)',t,re.M)
    if not m or not os.path.isfile('.'+m[1]): lost.append('картинка для соцсетей (_tools/og.js)')
    if f'"{u}"' not in data['articles']: lost.append('полка (_data/articles.yml)')
    for k in('seo','find','near'):
        if not re.search(rf'^{re.escape(u)}:',data[k],re.M): lost.append(f'_data/{k}.yml')
    for k in re.findall(r'data-live="([\w-]+)"',t):
        if not re.search(rf'^    {k}:function',js,re.M): lost.append(f'опыт {k} (assets/js/live.js)')
        if '/assets/js/live.js' not in t.split('---')[1]: lost.append('scripts: [/assets/js/live.js] в шапке')
        if k!='night' and f'kind: {k},' not in data['live']: lost.append(f'опыт {k} на /opyty/ (_data/live.yml)')
    if lost: bad+=1;print(u,'—',', '.join(lost))
print(len(pages),'статей,',bad,'с пропусками');sys.exit(bool(bad))
