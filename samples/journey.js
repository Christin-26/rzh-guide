let J=null,jClock,weightStep=0,isMean=false,serial=0
const val=x=>x==null||!Number.isFinite(x)?'缺组':isMean?x.toFixed(1)+' 分钟':pc(x)
const unit=()=>isMean?'分钟':'个百分点'
const gap=x=>Math.abs(x*(isMean?1:100)).toFixed(1)+' '+unit()
const delta=x=>parseFloat(gap(x))===0?'和总体相同（按显示精度）':(x>0?'比总体高 ':'比总体低 ')+gap(x)
const signed=x=>(parseFloat(gap(x))===0?'':x<0?'−':'+')+gap(x)
const avg=arr=>arr.reduce((a,b)=>a+b,0)/arr.length
function headline(r,x,t){
 return `<div class="outcome"><div>第 ${r} 轮 · ${isMean?'样本均数':'睡眠不足率'}<strong>${val(x)}</strong></div><div>总体真值<strong>${val(t)}</strong></div><span>${delta(x-t)}</span></div>`
}
function switcher(){
 return `<div class="modes"><button aria-pressed="${!isMean}" onclick="metric(false)">样本率 · 多少人睡不够</button><button aria-pressed="${isMean}" onclick="metric(true)">样本均数 · 平均睡多久</button></div>`
}
function metric(m){
 if(isMean===m)return
 isMean=m
 document.querySelectorAll('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',String(+isMean===j)))
 if(stage===1){if(G.city){G.key=null;drawGarden()}return}
 if(!$id('work').inert){halt();teach();paint()}
}
function original(){return {n:G?.n||20,seed:G?.seed||14,r:G?.done||1}}
function journey(k,reset=false){
 clearInterval(jClock);jClock=null
 const ex=$id('exports');document.body.append(ex);ex.style.display='none'
 const o=original()
 if(!J||reset)J={...o,B:o.r,q:30,level:95,day:20,nightRate:50}
 weightStep=0
 const title=['','','换一批人，差多少？','一个数有多可靠？','谁更容易被问到？','我的调查报告'][k]
 const opts=(key,arr)=>`<select id="j${key}" onchange="alter('${key}',+this.value)">${arr.map(v=>`<option value="${v}" ${J[key]===v?'selected':''}>${v}${key==='n'?'':'%'}</option>`).join('')}</select>`
 const rates=Array.from({length:16},(_,i)=>5+i*5)
 $id('page').innerHTML=`<article class="lesson"><div class="kicker">0${k+1}　 /　${names[k]}</div>
 <h1>${title}</h1><div id="switcher">${switcher()}</div><div id="originNote"></div>
 <div id="meanBox"></div><div id="introText"></div>
 <div class="rowx params"><label>每轮份数 ${opts('n',[20,50,100,500,1000,2000])}</label>${k===3||k===5?`<label>置信水平 ${opts('level',[90,95,99])}</label>`:''}
 <label>抽到夜班居民的概率 ${opts('q',[0,10,30,45,60,80,100])}</label></div>
 ${k===5?`<details><summary>修改模拟社区与随机种子</summary>调整以下参数会重新生成数据。<div class="rowx"><label>非夜班睡眠不足率 ${opts('day',rates)}</label><label>夜班睡眠不足率 ${opts('nightRate',rates)}</label><label>种子 <input type="number" value="${J.seed}" min="1" max="999999" onchange="alter('seed',Math.max(1,Math.min(999999,Math.round(+this.value)||1)))"></label></div></details><div id="downloads"></div>`:''}
 <div id="coach"></div><div class="transport end"><button onclick="journey(stage,true)">恢复花园样本</button><button class="next" onclick="go(${k===5?1:k+1})">${k===5?'返回花园':names[k+1]} →</button></div></article>
 <figure class="lab"><div id="work" inert><div class="bar plotHead"><b id="activeTrial"></b><button class="ticket" onclick="answers.open()">${book.icon('file')}本轮答卷</button></div><div id="viz">正在计算本轮结果…</div>
 <div class="rowx turnControls"><span id="focus"></span><button id="earlier" onclick="chooseTrial(Math.max(1,J.r-1))">上一轮</button><button id="later" onclick="chooseTrial(Math.min(J.B,J.r+1))">下一轮 →</button></div>
 <input id="trial" type="range" min="1" aria-label="查看第几轮" oninput="chooseTrial(+this.value)">
 <div class="transport"><button id="watch" class="cta" onclick="watch()">连续抽样</button><button onclick="addTrials(10)">+ 10 轮</button><button onclick="addTrials(100)">+ 100 轮</button><button onclick="addTrials(1000)">至 1,000 轮</button></div>
 <div id="extra"></div><div class="insight" id="result"></div></div></figure>`
 if(k===5)$id('downloads').append(ex)
 recalculate()
}
function recalculate(){
 weightStep=0
 $id('work').inert=true
 $id('work').setAttribute('aria-busy','true')
 $id('exports').style.display='none'
 let {n,seed,q,level,day,nightRate}=J
 requestStudy('follow',{n,seed,q,level,day,nightRate,token:++seq})
}
function alter(key,v){
 if(J[key]===v)return
 halt()
 if(stage===2&&key==='n'&&J.raw&&!$id('work').inert)J.compare={n:J.n,B:J.B,raw:J.raw.slice(0,J.B),means:J.means.slice(0,J.B)}
 else if(key!=='level')J.compare=null
 J[key]=v;recalculate()
}
function showfollow(d){
 if(seq!==d.token||stage<2)return
 Object.assign(J,d)
 $id('work').inert=false;$id('work').removeAttribute('aria-busy')
 const o=original(),same=o.n===J.n&&J.q===30&&J.seed===o.seed&&J.day===20&&J.nightRate===50
 $id('originNote').innerHTML=`<div class="source">${same?(G?.done?'沿用花园前 '+o.r+' 轮':'从默认样本开始'):'新方案 · 可恢复花园样本'}　/　种子 ${J.seed}</div>`
 teach()
 if(stage===4)$id('extra').innerHTML='<div class="rowx"><b>答卷构成 → 社区构成</b><button id="weight" onclick="toggleWeight()">播放修正</button></div><input aria-label="权重过渡" type="range" min="0" max="100" value="0" id="weightRange" oninput="halt();weightStep=+this.value/100;paint()">'
 paint()
}
function teach(){
 const expanded=[...$id('coach').querySelectorAll('details')].map(d=>d.open)
 const m=isMean
 $id('introText').innerHTML='<p>'+['','',m?'每轮把所有人的睡眠分钟数相加，再除以答卷数。这次只算一个平均数。多做几轮，就知道它会在多大范围内波动。':'数一数每晚睡不够 7 小时的答卷，再除以总份数。每轮只算一个比例。重复调查，看哪些比例最常出现。',
 '只给你这一轮的结果，你敢把它当作全社区的答案吗？换一批人，估计就会变。置信区间把这种抽样造成的不确定性画成一条线。',
 '如果在夜班休息室发问卷，夜班居民可能被问得更多。把抽到夜班居民的概率调到 60%，看看反复调查后结果偏向哪边。',
 '这里接着用前面的答卷。先选研究问题，再改变一项条件。对照本轮结果和多轮表现，最后下载本次实验记录。'][stage]+'</p>'
 $id('coach').innerHTML=stage===2?info('多问一些人，还是多做几轮？','每轮从 20 份增加到 100 份，单轮结果通常更集中。把调查从 10 轮重复到 1,000 轮，只会让你更清楚地看见这种波动。试着先增加轮数，再改每轮份数。'):
 stage===3?info('怎样读懂一条线？','圆点是这轮的估计，线的两端是区间上下限。虚线是社区真值。点一条橙线，看看它为什么错过真值。真实研究里通常看不到虚线，模拟才让我们能检查答案。')+
 info('95% 到底指什么？','抽法合适、方法适用时，如果按同一规则做很多轮，约 95% 的区间会盖住固定的总体值。已经画好的这一条要么盖住、要么错过。95% 也不代表有 95% 的居民睡眠时长在这段范围内。')+
 info('为什么置信水平越高，线越长？','把同一轮从 90% 调到 99%。样本不变，为了让更多区间能盖住真值，线要向两边延伸。想缩短线又保持置信水平，可以增加每轮人数，但招募偏差仍可能存在。')+
 info(m?'计算均数的 t 区间':'计算样本率的 Wilson 区间',m?'均数 ± t 临界值 × 标准误。标准误用样本标准差除以人数的平方根。这里为独立有放回抽样，睡眠时长并非正态分布，小样本下覆盖率为近似值。':'记样本率为 p，样本量为 n。中心为 (p + z²/2n)/(1 + z²/n)，半宽为 z√[p(1−p)/n + z²/(4n²)]/(1 + z²/n)。点估计未必在正中。人数是整数，实际覆盖率会有波动。'):
 stage===4?info('抽错一次就是偏倚吗？','即使机会均等，也可能碰巧多抽到几名夜班居民。换一批人，误差可能换方向。若招募规则总让某类人更容易出现，而且两组结果不同，反复抽样的平均结果就会系统地偏离目标。这才是这里研究的选择偏倚。')+
 info('权重改变了谁的分量？','社区里每 100 人有 70 人非夜班、30 人夜班。先各算一组，再把结果按 70% 和 30% 合并。答卷一份也没删，只是两组对答案的影响改变了。')+
 info('修正后一定更准吗？','单轮可能更远。组内样本太少会增加波动。若同班次里睡得差的人也更愿意参与，只按班次加权仍可能有偏。'):
 info('怎样复查报告？','报告按当前指标和所选轮次生成，统计前面累积的全部轮次。逐轮 CSV 同时保留两项指标，率按 0 到 1 记录。用 R 运行复现脚本可以重新生成 samples.csv。置信区间只针对未加权估计。')
 $id('coach').querySelectorAll('details').forEach((d,j)=>d.open=!!expanded[j])
}
function halt(){
 clearInterval(jClock);jClock=null
 $id('watch').textContent=J.r<J.B||J.B===1000?'逐轮回看':'连续抽样'
 if($id('weight'))$id('weight').textContent=weightStep>=1?'重新播放':'播放修正'
}
function chooseTrial(r){if(!Number.isInteger(r)||r<1||r>J.B)return;halt();J.r=r;paint()}
function addTrials(n){halt();J.r=J.B=Math.min(1000,J.B+n);paint()}
function watch(){
 if(jClock){const pausing=$id('watch').textContent==='暂停';halt();paint();if(pausing)return}
 if(stage===5)$id('exports').style.display='none'
 if(J.B===1000&&J.r===1000)J.r=1
 $id('watch').textContent='暂停'
 jClock=setInterval(()=>{J.r++;J.B=Math.max(J.r,J.B);paint();if(J.r>=1000){halt();paint()}},320)
}
function toggleWeight(){
 if(jClock){const pausing=$id('weight').textContent==='暂停修正';halt();paint();if(pausing)return}
 if(book.quiet()){weightStep=weightStep===1?0:1;paint();return}
 if(weightStep>=1)weightStep=0
 $id('weight').textContent='暂停修正'
 jClock=setInterval(()=>{weightStep=Math.min(1,weightStep+.0125);paint();if(weightStep>=1)halt()},24)
}
const line=(x,y,a,b,col,w=1)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`
function paint(){
 const {n,r,B,night,a,b}=J,i=r-1,m=isMean,raw=m?J.means:J.raw,adj=m?J.ma:J.adj,lo=m?J.ml:J.lo,hi=m?J.mh:J.hi,T=m?J.truth:J.rate,E=m?J.expMean:J.expected
 const p=raw[i],L=lo[i],U=hi[i],hit=j=>lo[j]<=T&&hi[j]>=T,hits=lo.slice(0,B).filter((_,j)=>hit(j)).length
 const ok=adj.slice(0,B).map((x,j)=>x==null?-1:j).filter(j=>j>=0)
 const bias=arr=>ok.length?signed(avg(ok.map(j=>arr[j]))-T):'无法估计'
 const A=m?Math.min(300,Math.floor(Math.min(...lo)/20)*20):0,D=m?Math.max(540,Math.ceil(Math.max(...hi)/20)*20):1
 const X=v=>56+560*(v-A)/(D-A)
 const binFor=v=>Math.min(49,Math.floor((v-A)/(D-A)*50+1e-8))
 function axis(y){
 let s=line(56,y,616,y,gray)
 for(let h=0;h<=10;h+=innerWidth<570?2:1)s+=text(56+56*h,y+22,m?Math.round(A+(D-A)*h/10):h*10+'%',14)
 return s
 }
 $id('trial').max=B;$id('trial').disabled=B<2;$id('trial').value=r
 $id('focus').textContent='第 '+r+' / '+B+' 轮'
 if(!jClock)$id('watch').textContent=r<B||B===1000?'逐轮回看':'连续抽样'
 $id('meanBox').innerHTML=headline(r,p,T)
 $id('earlier').disabled=r===1;$id('later').disabled=r===B
 $id('activeTrial').innerHTML='第 '+r+' 轮 · '+val(p)+'<small>'+(m?Math.round(p*n)+' 分钟 ÷ '+n+' 份':(a[i]+b[i])+' 份不足 7 小时 ÷ '+n+' 份')+'</small>'
 let s='',msg=''
 if(stage===2){
 const bins=arr=>{let z=Array(50).fill(0);arr.forEach(v=>z[binFor(v)]+=1/arr.length);return z}
 $id('viz').onclick=e=>{
  const target=e.target.closest('[data-column]')
  if(!target)return
  const h=+target.dataset.column
  for(let step=1;step<=B;step++){
   const idx=(i+step)%B
   if(binFor(raw[idx])===h){chooseTrial(idx+1);break}
  }
 }
 const now=bins(raw.slice(0,B)),old=J.compare?bins(m?J.compare.means:J.compare.raw):[],peak=Math.max(...now,...old)
 s+=Array.from({length:4},(_,i)=>line(56,61+i*51.25,616,61+i*51.25,'var(--line)')).join('')
 ;[old,now].forEach((arr,k)=>arr.forEach((v,h)=>{if(v)s+=`<rect data-bin="${k}-${h}" x="${56+h*11.2}" y="${266-v/peak*205}" width="${k?7:11}" height="${v/peak*205}" fill="${k?green:'var(--sand)'}"><title>${pc(v)} 的轮次</title></rect>`}))
 s+=axis(266)+line(X(T),42,X(T),266,'var(--ink)',2)+text(Math.max(95,X(T)),29,'真值 '+val(T),16)+`<circle cx="${X(p)}" cy="266" r="7" fill="#d59014"/>`
 const selectedBin=binFor(p),binCount=Math.round(B*now[selectedBin])
 now.forEach((v,h)=>{
  if(v)s+='<rect data-column="'+h+'" x="'+(56+h*11.2)+'" y="55" width="11.2" height="211" fill="transparent"><title>'+Math.round(v*B)+' 轮，点击查看样本</title></rect>'
 })
 s=svg(305,s)+'<div class="distNote">金点所在组有 <b>'+binCount+' 轮</b>，点柱子可查看该组的一轮调查。</div><small>横轴表示'+(m?'每轮平均睡眠分钟数':'每轮睡眠不足率')+'，金点是本轮结果。最高一柱占 '+pc(peak)+'。'+(J.compare?'米色是之前每轮 '+J.compare.n+' 份的对照。':'')+'</small>'
 msg=B===1?'点击「+ 10 轮」，第一轮的结果会保留，其他轮次陆续加入。':'这 '+B+' 轮的估计平均为 '+val(avg(raw.slice(0,B)))+'。每轮的估计都可能不同，最常出现的范围会堆得更高。'
 }else if(stage===3){
 const small=innerWidth<570,count=small?6:12,pitch=small?47:25,first=small?173:160
 const start=Math.max(0,Math.min(i-Math.floor(count/2),B-count)),end=Math.min(start+count,B)
 s+=text(192,25,J.level+'% 区间　'+val(L)+' – '+val(U),17)+text(506,25,hit(i)?'包含真值':'未包含真值',18)
 s+=line(X(L),59,X(U),59,hit(i)?green:red,7)+`<circle cx="${X(p)}" cy="59" r="7" fill="var(--ink)"/>`+axis(80)
 s+=text(325,137,'真值 '+val(T)+'　 /　 点击任意一条线查看该轮',16)
 for(let j=start;j<end;j++){
 const y=first+pitch*(j-start)
 s+=`<g class="pick" data-round="${j+1}" onclick="chooseTrial(${j+1})"><rect width="650" y="${y-pitch/2}" height="${pitch}" fill="${i===j?'var(--wash)':'transparent'}"/>${text(28,y+5,j+1,small?21:15)}${line(X(lo[j]),y,X(hi[j]),y,hit(j)?green:red,4)}<circle cx="${X(raw[j])}" cy="${y}" r="4" fill="var(--ink)"/></g>`
 }
 const h=first+pitch*(end-start)-pitch/2
 s+=`<path d="M${X(T)} 37V79M${X(T)} 144V${h}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 4" pointer-events="none"/>`
 s=svg(Math.max(h+4,225),s)+`<div class="coverage"><span style="width:${100*hits/B}%"></span></div><b>覆盖 ${hits} / ${B} 轮（${pc(hits/B)}）</b>　<span class="rust">错过 ${B-hits} 轮</span>`
 const miss=lo.slice(0,B).findIndex((_,j)=>!hit(j))
 const extra=(miss>=0?`<button onclick="chooseTrial(${miss+1})">看看第 ${miss+1} 轮为什么错过 →</button>`:'')+'<small>'+(m?'本轮半宽 = '+J.crit.toFixed(2)+' × '+J.se[i].toFixed(2)+' ≈ '+gap((U-L)/2):'本轮用 Wilson 法计算，区间宽 '+gap(U-L))+'</small>'
 if($id('extra')._content!==extra){$id('extra').innerHTML=extra;$id('extra')._content=extra}
 msg=(hit(i)?'本轮估计'+delta(p-T)+'，但区间仍包含真值。':'本轮估计'+delta(p-T)+'，区间'+(L>T?'下限仍高于':'上限仍低于')+'真值 '+gap(Math.max(L-T,T-U))+'。')+(B<30?'试着累积到 1,000 轮，观察有多少条线覆盖真值。':J.q===30?'切换置信水平，观察同一批答卷怎样画出不同长度的线。':'当前抽法长期瞄准的是 '+val(E)+'。即使区间很窄，也可能错过社区真值。')
 }else if(stage===4){
 const count=night[i],w=count/n,valid=count>0&&count<n
 if(!valid)weightStep=0
 const t=weightStep,d=w+(.3-w)*t
 $id('weightRange').value=t*100;$id('weightRange').disabled=$id('weight').disabled=!valid
 if(!jClock)$id('weight').textContent=book.quiet()?(weightStep===1?'恢复原权重':'按社区修正'):(weightStep>=1?'重新播放':'播放修正')
 const bar=(y,u,title)=>text(325,y-21,title,17)+`<rect x="56" y="${y}" width="${560*(1-u)}" height="28" fill="var(--teal)"/><rect x="${616-560*u}" y="${y}" width="${560*u}" height="28" fill="var(--shift)"/>`+text(325,y+53,'非夜班 '+pc(1-u)+'　 /　 夜班 '+pc(u),16)
 s=bar(42,w,'本轮答卷　·　非夜班 '+(n-count)+' 份，夜班 '+count+' 份')+bar(152,d,'合并时的权重　·　'+Math.round(t*100)+'% 进度')
 if(valid){
 const x=(m?J.daySum[i]:a[i])/(n-count),y=(m?J.nightSum[i]:b[i])/count,v=(1-d)*x+d*y
 s+=text(325,245,pc(1-d)+' × '+val(x)+' + '+pc(d)+' × '+val(y)+' ≈ '+val(v),17)+axis(310)+line(X(T),266,X(T),310,green,2)+line(X(p),289,X(v),289,'#d5a050',3)+`<circle cx="${X(p)}" cy="289" r="7" fill="${red}"/><circle cx="${X(v)}" cy="289" r="6" fill="var(--ink)"/>`
 }else s+=text(325,265,'缺少一组答卷，无法估计这一组的结果。',18)
 s=svg(345,s)+`<div class="bar"><span class="rust">原始 ${val(p)}</span><b>完全修正后 ${val(adj[i])}</b><small>社区 ${val(T)}</small></div>`
 msg=!valid?'这轮缺组，无法加权。试着把夜班概率调回 30%，或增加每轮人数。':'按当前抽法，长期平均会得到 '+val(E)+'，理论偏倚为 '+signed(E-T)+'。'+(B<10?'拖动权重，看这轮会不会更接近真值。':'可比较的 '+ok.length+' 轮里，平均误差从 '+bias(raw)+' 变为 '+bias(adj)+'。')
 }else{
 const row=(k,v)=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>'
 s='<table>'+row('总体真值',val(T))+row('本轮 '+J.level+'% 区间',val(L)+' 至 '+val(U))+row('本轮按班次加权',val(adj[i]))+row('原始区间覆盖',hits+' / '+B+' 轮 · '+pc(hits/B))+row('原始估计的理论偏倚',signed(E-T))+row('调整前平均误差',bias(raw))+row('调整后平均误差',bias(adj))+row('可配对的轮次',ok.length+' / '+B)+'</table>'
 s+='<small>平均误差只比较两组都有答卷的轮次。下图按顺序展示前 '+Math.min(B,80)+' 轮，橙点为原始估计，绿点为加权估计，横线为真值。</small>'
 const l=Math.min(80,B),Y=v=>145-(v-A)/(D-A)*125
 let pts=line(25,Y(T),625,Y(T),ink4)
 for(let j=0;j<l;j++){
 const x=25+(j+.5)*600/l
 pts+=`<circle cx="${x}" cy="${Y(raw[j])}" r="3.7" fill="${red}"/>`
 if(adj[j]!=null)pts+=`<circle cx="${x}" cy="${Y(adj[j])}" r="3.2" fill="${green}"/>`
 }
 s+=svg(160,pts)
 msg=B<30?'只有少量轮次，先增加轮数再解读平均误差。报告会保留所选的第 '+r+' 轮。':'当前报告汇总 '+B+' 轮，重点展示第 '+r+' 轮。换指标不会重抽答卷。'
 $id('exports').style.display='none'
 if(!jClock)$id('exports').style.display='flex'
 }
 renderPlot(s)
 if($id('result').textContent!==msg)$id('result').textContent=msg
}
const ink4='var(--ink)'


function renderPlot(markup){
 const el=$id('viz')
 const animate=!book.quiet()&&typeof Element.prototype.animate==='function'
 const previous=new Map()
 if(animate&&stage===2)el.querySelectorAll('[data-bin]').forEach(node=>previous.set(node.dataset.bin,+node.getAttribute('height')))
 const oldRounds=stage===3?new Set([...el.querySelectorAll('[data-round]')].map(n=>n.dataset.round)):null
 el.innerHTML=markup
 if(!animate)return
 if(stage===2){
  for(const bar of el.querySelectorAll('[data-bin]')){
   const v=+bar.getAttribute('height'),from=previous.get(bar.dataset.bin)||0
   if(v!==from&&v>0)bar.animate([{transform:'scaleY('+from/v+')'},{transform:'scaleY(1)'}],{duration:190,easing:'ease-out'})
  }
 }
 if(stage===3){
  for(const row of el.querySelectorAll('[data-round]')){
   if(!oldRounds.has(row.dataset.round))row.querySelector('path').animate([{transform:'scaleX(.02)'},{transform:'scaleX(1)'}],{duration:225,easing:'ease-out'})
  }
 }
}
