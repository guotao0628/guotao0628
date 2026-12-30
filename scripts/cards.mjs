import fs from 'node:fs'
import assert from 'node:assert/strict'
import {validate} from './sync.mjs'
const items=JSON.parse(fs.readFileSync('catalog.json'))
const data=JSON.parse(fs.readFileSync('activity.json'))
validate(items)
const root='https://guotao0628.github.io/',home=root+'guotao0628/'
const colors=['#68efcf','#83caff','#c1abff','#ffcf88','#77e3dc','#b8bfff','#8ed9ff']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names=['EonLociDB','EonLociMap','DeepSeek Harness','大模型设计模式','GeoAgentNEXT','GeoAgentBuddy','TidyEgret']
const subtitles=['时空数据库','地图开发库','应用开发实践','LLM Design Patterns','地理空间产品导航','地理分析工作台','磁盘管理工具']
const icons=[
 '<path d="m0 25 64-24 64 24-64 24zM0 43l64 24 64-24M0 62l64 24 64-24M0 81l64 24 64-24"/>',
 ...[1].map(()=>Array.from({length:8},(_,j)=>'<ellipse cx="64" cy="52" rx="'+(60-j*7)+'" ry="'+(43-j*5)+'" transform="rotate(-25 64 52)"/>').join('')),
 '<path d="m28 15 70-12v91l-70 14zm9-1v91M59 45 47 59l12 8M78 40l12 8-12 14M73 37 64 71"/>',
 '<path d="M65 30C48 18 24 13 3 16v75q40-2 62 15 21-18 60-15V16Q93 11 65 30v76"/>',
 '<path d="m64 2 54 27v55l-54 26-54-26V29zM10 29l54 27 54-27M64 56v54M10 84l54-28V2M64 56l54 28"/>',
 [0,60,120].map(n=>'<ellipse transform="rotate('+n+' 64 55)" cx="64" cy="55" rx="59" ry="23"/>').join(''),
 '<circle cx="64" cy="55" r="52"/><circle cx="64" cy="55" r="32"/><path d="M64 55l39-36"/>'
]
fs.mkdirSync('cards',{recursive:true})
fs.mkdirSync('cards/en',{recursive:true})
for(const [i,x] of items.entries()){
 const row=data[i],color=colors[i]
 assert.equal(row.repo,x.repo)
 assert(Number.isSafeInteger(row.stars)&&/^20\d\d-\d\d-\d\d$/.test(row.updated))
 if(i===1&&row.events.length){
  x.state=row.events[0].pre?'二维预发布':'二维正式版'
  x.status=row.events[0].pre?'2D preview':'Stable 2D'
 }
 const status=row.events[0]?.tag||x.state
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 256" width="640" height="256" role="img" aria-label="${esc(x.title)}">
 <defs><linearGradient id="a" x2="1" y2=".5"><stop stop-color="#112c43"/><stop offset="1" stop-color="#091627"/></linearGradient></defs>
 <rect width="640" height="256" rx="18" fill="url(#a)"/><g font-family="Segoe UI,Microsoft YaHei,Noto Sans CJK SC,sans-serif">
 <text x="30" y="45" font-size="21" fill="${color}" font-weight="bold">0${i+1}　/　${esc(x.state)}</text>
 <text x="30" y="109" font-weight="700" font-size="39" fill="#f4fbff">${esc(names[i])}</text>
 <text x="31" y="155" font-size="26" fill="#c6ddee">${esc(subtitles[i])}</text>
 <path d="M30 186h580" stroke="#334b61"/>
 <text x="30" y="228" font-size="22" fill="${color}">${esc(status)} · ☆ ${row.stars}</text>
 <text x="608" y="228" font-size="20" fill="#c1d7e8" text-anchor="end">${row.updated} ↗</text></g>
 <g transform="translate(458 42)" stroke="${color}" fill="none" stroke-width="2.6" stroke-linejoin="round">${icons[i]}</g></svg>`
 fs.writeFileSync('cards/'+(i+1)+'.svg',svg+'\n')
 const english=svg.replaceAll(x.state,x.status).replaceAll(subtitles[i],i===2?'Application development':i===3?'Chinese translation':x.e).replaceAll('大模型设计模式','LLM Design Patterns').replace('font-size="39"','font-size="32"').replace('font-size="26"','font-size="23"')
 fs.writeFileSync('cards/en/'+(i+1)+'.svg',english+'\n')
}
for(const en of [false,true]){
 const t=(a,b)=>en?b:a
 const url=home+(en?'en/':'')
 const repo=x=>'https://github.com/guotao0628/'+x.repo
 const page=x=>root+(en?x.enPage:x.zhPage)
 const result=[en?'[简体中文](README.md) · **English**':'**简体中文** · [English](README.en.md)','',
 '[![Guo Tao](guotao.png)]('+url+')','',t('**研究方向**　计算数学、现代软件工程、人工智能和数智农业。','**Research**　Computational mathematics, modern software engineering, artificial intelligence and digital agriculture.'),'',
 '['+t('浏览全部作品','Browse all work')+' ↗]('+url+') · ['+t('开源产品','Open software')+']('+url+'#tools) · ['+t('开源书籍','Open books')+']('+url+'#books) · ['+t('正式出版物','Published books')+']('+url+'#published)','']
 const labels=en?['Open software','Open software','Open book','Published book','Geospatial products','In development','Windows preview']:['开源产品','开源产品','开源书籍','正式出版物','产品导航','开发中','Windows 内测']
 const title=x=>en&&x.id===2?'Building Applications with DeepSeek Harness':en&&x.id===3?'LLM Design Patterns':x.title
 for(const [index,name] of [t('开源产品','Open software'),t('开源书籍与正式出版物','Open books and publications'),t('产品与实验','Products and experiments')].entries()){
  const group=items.slice(index*2,index*2+2)
  const table=fn=>'| '+group.map(fn).join(' | ')+' |'
  result.push('## 0'+(index+1)+'　'+name,'',table(x=>labels[x.id]+' · '+title(x)),'| :--- | :--- |',
   table(x=>'[!['+title(x)+'](cards/'+(en?'en/':'')+(x.id+1)+'.svg)]('+page(x)+')'),
   table(x=>en?x.detail:x.desc),
   table(x=>'['+(en?x.action:x.cta)+' ↗]('+page(x)+') · [GitHub]('+repo(x)+')'),'')
 }
 const last=items[6]
 result.push('[**TidyEgret**]('+page(last)+')　'+labels[6]+' · [GitHub]('+repo(last)+')','','## 04　'+t('最新发行','Latest releases'),'')
 for(const r of data.filter(r=>r.events.length).sort((a,b)=>b.events[0].date.localeCompare(a.events[0].date))){
  const e=r.events[0]
  assert(/^v[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z]+(?:\.\d+)?)?$/.test(e.tag))
  result.push('- '+e.date+'　['+items.find(x=>x.repo===r.repo).title+' '+e.tag+'](https://github.com/guotao0628/'+r.repo+'/releases/tag/'+e.tag+')'+(e.pre?t(' · 预发布',' · Pre-release'):''))
 }
 fs.writeFileSync(en?'README.en.md':'README.md',result.join('\n')+'\n')
}
