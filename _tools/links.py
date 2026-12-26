import os,re,sys,html
from html.parser import HTMLParser
from urllib.parse import urljoin,urlparse,unquote
root=sys.argv[1];pages={}
class P(HTMLParser):
    def __init__(s):super().__init__();s.l=[];s.ids=set()
    def handle_starttag(s,t,a):
        for k,v in a:
            if k in('href','src') and v:s.l.append(v)
            if k in('id','name') and v:s.ids.add(v)
for d,_,fs in os.walk(root):
    for f in fs:
        if f.endswith('.html'):
            p=P();x=os.path.join(d,f);p.feed(open(x,encoding='utf-8').read())
            u='/'+os.path.relpath(x,root);u=re.sub(r'index\.html$','',u);pages[u]=p
bad=0;n=0;ext=set()
for u,p in pages.items():
    for l in p.l:
        if l.startswith(('data:','mailto:','javascript:')):continue
        a=urlparse(urljoin('https://namelessdhamma.org'+u,l))
        if a.netloc!='namelessdhamma.org':ext.add(l);continue
        n+=1;q=unquote(a.path);f=root+q
        ok=os.path.isfile(f) or os.path.isfile(f.rstrip('/')+'/index.html')
        if ok and a.fragment and not u.startswith(('/mind','/sinee')):
            t=pages.get(q) or pages.get(q+'/')
            ok=not t or unquote(a.fragment) in t.ids
        if not ok:bad+=1;print('BAD',u,l)
print(len(pages),'pages',n,'internal',bad,'bad',len(ext),'external')
# Сырые данные Liquid в тексте и плитки без рисунка: однажды рисунки молча пропали со всей страницы «Статьи».
import glob,re
for f in glob.glob(sys.argv[1]+'/**/*.html',recursive=True):
    if 'mind-tides' in f or 'sinee' in f: continue
    h=open(f,errors='ignore').read()
    if re.search(r'"=>|=&gt;"|\{\{ |\{% ',re.sub(r'(?s)<script.*?</script>','',h)): print('СЫРЫЕ ДАННЫЕ',f)
    e=[m for m in re.findall(r'(?s)<svg class="art".*?</svg>',h) if '<path' not in m and '<circle' not in m]
    if e: print('ПУСТЫЕ РИСУНКИ',len(e),f)
    e=[m for m in re.findall(r'(?s)<a class="tile".*?</a>',h) if 'class="art"' not in m]
    if e: print('ПЛИТКИ БЕЗ РИСУНКА',len(e),f)
