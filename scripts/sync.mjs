import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const owner='guotao0628'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const approved=read('catalog.json')
const allow=['EonLociDB','EonLociMap','shutongbuddy','AIDP-Studio','GeoAgentNEXT','GeoAgent-Studio','tidyegret-studio']
const roots=['EonLociDB-website','EonLociMap-website',...allow.slice(2)]
const version=/^v\d+\.\d+\.\d+(?:-[a-zA-Z]+(?:\.\d+)?)?$/
export function validate(items){
 assert.deepEqual(items.map(x=>x.repo),allow)
 for(const [i,item] of items.entries()){
  assert.equal(item.id,i)
  for(const link of [item.zhPage,item.enPage]){
   assert(link.startsWith(roots[i]+'/')&&/^[\w./-]+$/.test(link)&&!link.includes('..'))
   assert(!/(announcements|book|gis-agents|studio-guide)\//i.test(link))
  }
  assert(!/https?:|geoturinglab|未出版|待出版|即将出版|forthcoming|<|>/i.test(JSON.stringify(item)))
 }
 assert.deepEqual(items.filter(x=>['books','published'].includes(x.kind)).map(x=>x.title),['DeepSeek Harness 应用开发实践','大模型设计模式'])
}
async function get(url,api=false){
 for(let attempt=0;attempt<3;attempt++){
  try{
   const headers={'User-Agent':'GuoTao-Portfolio'}
   if(api&&process.env.GITHUB_TOKEN)headers.Authorization='Bearer '+process.env.GITHUB_TOKEN
   const r=await fetch(url,{headers,signal:AbortSignal.timeout(24000)})
   assert.equal(r.status,200,url+' '+r.status)
   assert.equal(new URL(r.url).hostname,new URL(url).hostname,url)
   if(api)return await r.json()
   await r.body.cancel();return
  }catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,1300))}
 }
}
export function normalize(item,repo,releases){
 assert(repo.private===false&&repo.full_name===owner+'/'+item.repo&&!repo.fork)
 const events=releases.filter(r=>!r.draft&&r.published_at&&version.test(r.tag_name)).sort((a,b)=>Date.parse(b.published_at)-Date.parse(a.published_at)).map(r=>({tag:r.tag_name,date:r.published_at.slice(0,10),pre:r.prerelease}))
 const license=repo.license?.spdx_id
 return {repo:item.repo,stars:repo.stargazers_count,license:license&&license!=='NOASSERTION'?license:null,updated:repo.pushed_at.slice(0,10),created:repo.created_at.slice(0,10),events:events.slice(0,20)}
}
async function load(item){
 const root='https://api.github.com/repos/'+owner+'/'+item.repo
 const metadata=await get(root+'?snapshot='+Date.now(),true)
 const releases=await get(root+'/releases?per_page=100&snapshot='+Date.now(),true)
 for(const url of new Set(['https://github.com/'+owner+'/'+item.repo,...[item.zhPage,item.enPage].map(p=>'https://guotao0628.github.io/'+p)]))await get(url)
 const row=normalize(item,metadata,releases)
 console.log(row.repo,row.events[0]?.tag||'—',row.updated)
 return row
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 validate(approved)
 const rows=[]
 for(let i=0;i<approved.length;i+=3)rows.push(...await Promise.all(approved.slice(i,i+3).map(load)))
 if(process.argv.includes('--check')){
  const old=read('activity.json')
  for(const [i,row] of rows.entries())assert.equal(row.events[0]?.tag,old[i].events[0]?.tag,row.repo+' release changed')
 }else{
  writeFileSync('activity.json',JSON.stringify(rows,null,2)+'\n')
 }
}
