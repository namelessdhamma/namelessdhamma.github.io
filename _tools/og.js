// Картинки для соцсетей: рисунок и заголовок. node og.js <репо> [slug…] — без slug только новые; дописывает image в шапку страницы.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=process.argv[2],only=process.argv.slice(3);
const art=fs.readFileSync(R+'/_data/art.yml','utf8'),fig=/capture fig -%}(.*?){%- endcapture/s.exec(fs.readFileSync(R+'/_includes/art.html','utf8'))[1],css=fs.readFileSync(R+'/assets/css/art.css','utf8');
const get=k=>{const m=new RegExp('^'+k+': \\|-\\n((?:  .*\\n?)+)','m').exec(art);return m&&m[1].replace('[fig]',fig).split('[fig]').join(fig)};
const pages=['start/index.md','opyty/index.html','kolokol/index.html','questions/index.html',...['path','articles'].flatMap(d=>fs.readdirSync(R+'/'+d).map(s=>`${d}/${s}/index.md`))].filter(f=>fs.existsSync(R+'/'+f));
(async()=>{const b=await chromium.launch(),jobs=[];fs.mkdirSync(R+'/assets/og',{recursive:true});
for(const f of pages){const k=path.basename(path.dirname(f)),a=get(k),t=fs.readFileSync(R+'/'+f,'utf8');if(!a||k=='citta')continue;const out=`/assets/og/${k}.jpg`;if(only.length?!only.includes(k):fs.existsSync(R+out)&&t.includes(out))continue;jobs.push({f,k,a,t,out})}
const work=async()=>{const p=await b.newPage({viewport:{width:1200,height:630}});let j;while(j=jobs.shift()){const title=/^title: "?(.*?)"?$/m.exec(j.t)[1].replace(/\\"/g,'"');
await p.setContent(`<style>${css}*{animation:none!important;stroke-dasharray:none!important}body{margin:0;width:1200px;height:630px;background:radial-gradient(circle at 50% 38%,#1b1b1b,#000 62%);color:#fff;font-family:Georgia,serif;display:grid;justify-items:center;align-content:center}.art{width:600px}h1{font-weight:400;font-size:${title.length>30?58:70}px;line-height:1.1;margin:10px 60px 26px;text-align:center}p{margin:0;font-size:25px;letter-spacing:.06em;color:#9a9a9a}</style><svg class="art" viewBox="0 0 320 180">${j.a}</svg><h1></h1><p>namelessdhamma.org</p>`);
await p.evaluate(t=>document.querySelector('h1').textContent=t,title);await p.screenshot({path:R+j.out,type:'jpeg',quality:82});
if(!/^image:/m.test(j.t))fs.writeFileSync(R+'/'+j.f,j.t.replace(/^permalink:/m,`image: ${j.out}\npermalink:`));console.log(j.k)}};
await Promise.all([1,2,3,4].map(work));await b.close()})()
