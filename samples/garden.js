// The browser simulation supplies every resident ID, trial numerator and cumulative mean.
// A single animation clock controls selection, collection and the drop.
let gFrame=0,G,gspeed=1
const clip=t=>Math.min(1,Math.max(0,t)),ease=t=>.5-.5*Math.cos(Math.PI*clip(t))
function startGarden(n=20,seed=14,resume=false){
 const within=!!$id('field')
 const open=within?[...document.querySelectorAll('.lesson details')].map(d=>d.open):[]
 cancelAnimationFrame(gFrame)
 if(!resume){J=null;G={n,seed,token:++seq,i:0,done:0,t:0,end:1,mode:'manual',running:false}}
 $id('page').innerHTML=`<article class="lesson"><div class="kicker">02　/　抽样花园</div>
 <h1>一轮调查，一个点</h1><div id="switcher">${switcher()}</div>
 <p>这座社区住着 1,000 人，其中 <span class="rust">290 人睡眠不足</span>。假如你只拿到一小叠答卷，能猜准全社区的睡眠情况吗？</p>
 <div class="choose">每轮抽取 ${[20,50,100].map(v=>`<button aria-pressed="${v===n}" onclick="startGarden(${v},G.seed)">${v} 份</button>`).join('')}</div>
 <div id="guide" aria-live="polite">正在准备样本…</div>
 <div id="controls" inert>
 <div class="transport"><button class="cta" id="play" onclick="playGarden()">开始抽样</button><button onclick="stepGarden()">单步 →</button><button id="replay" onclick="replayGarden()">重播本轮</button></div>
 <div class="transport"><button onclick="batch(10)">再抽 10 次</button><button onclick="batch(100)">+ 100 次</button><button onclick="batch(1000)">至 1,000 次</button></div>
 <div class="rowx"><label>播放速度　<select onchange="gspeed=+this.value">${[.5,1,2,4].map(v=>`<option ${v===gspeed?'selected':''} value="${v}">${v} ×</option>`).join('')}</select></label><button onclick="startGarden(G.n,G.seed%999999+1)">换一组样本 ↻</button></div></div>
 <div id="meanBox" aria-live="polite"></div>
 ${info('为什么同一个人会出现两次？','这里练习有放回抽样。想象袋子里有 1,000 张号码牌，每抽一张就记下来，再放回袋中。下一次每个人仍有 1/1,000 的机会被抽中，所以抽到的份数可能多于不同居民的人数。')}
 ${info('看看计算过程','<div id="math">抽取第一轮后查看。</div>')}
 <button class="next" id="bring" onclick="carryGarden()">带着样本继续 →</button></article>
 <figure class="garden"><div class="bar"><b id="round">第 1 轮</b><small><i class="dot"></i>至少 7 小时<i class="dot orange"></i>不足 7 小时</small><button id="ticket" class="ticket" disabled onclick="answers.open()">${book.icon('file')}本轮答卷</button></div>
 <canvas id="field" width="1360" height="1080" aria-label="从左上角社区抽取答卷，在右上方计算样本率或均数，每轮的结果在下方画成一个点"></canvas>
 <input type="range" id="scrub" disabled min="0" max="300" value="0" aria-label="拖动查看本轮抽样过程" oninput="seekGarden(+this.value/100)">
 <div class="ticks step150" aria-label="跳到抽样阶段">${['总体','抽取','计算','落点'].map((name,i)=>'<button type="button" disabled onclick="seekGarden('+i+')">'+name+'</button>').join('')}</div>
 <div class="reviewStrip" hidden id="reviews">
 <button id="recall" onclick="reviewGarden(G.done-1)">回看各轮</button>
 <button id="past" onclick="reviewGarden(G.review-1)">上一轮</button>
 <input type="range" id="historyRound" aria-label="回看哪一轮" min="1" oninput="reviewGarden(+this.value-1)">
 <button id="future" onclick="reviewGarden(G.review+1)">下一轮</button>
 <button id="liveRound" onclick="reviewGarden(null)">结束回看</button>
 </div>
 <div id="probe">点选居民看资料，或拖动上方进度条慢慢看。</div></figure>`
 if(within){
  document.querySelectorAll('.lesson details').forEach((d,i)=>d.open=open[i])
  document.querySelector('.choose button[aria-pressed=true]')?.focus({preventScroll:true})
 }
 if(resume){
 G.running=false;G.key=null;$id('controls').inert=false;$id('field').onclick=inspectGarden;drawGarden();return
 }
 requestStudy('garden',{n,seed,token:G.token})
}
function showgarden(d){
 if(stage!==1||d.token!==G.token)return
 Object.assign(G,d)
 $id('controls').inert=false
 $id('field').onclick=inspectGarden
 drawGarden()
}
function stopGarden(){cancelAnimationFrame(gFrame);G.running=false}
function seekGarden(t){
 if(!G?.city)return
 stopGarden();G.inspect=null;G.key=null;J=null;G.t=t;G.mode='manual';G.done=G.i+(t===3?1:0);G.end=G.i+1;drawGarden()
}
function stepGarden(){
 if(G.t===3){if(G.done===1000){stopGarden();drawGarden();return}G.i++;G.t=0}
 seekGarden(Math.floor(G.t)+1)
}
function replayGarden(){seekGarden(0);playGarden()}
function playGarden(){
 if(!G?.city)return
 if(G.running){stopGarden();drawGarden();return}
 if(G.t===3&&G.mode==='manual'){
 if(G.done===1000){startGarden(G.n,G.seed%999999+1);return}
 G.i++;G.t=0;G.end=G.i+1
 }
 G.running=true;J=null;G.inspect=null;G.key=null
 if(book.quiet()){
  G.i=G.end-1;G.t=3;G.done=G.end;G.mode='manual';G.running=false;drawGarden();return
 }
 let last=performance.now()
 function tick(now){
 const dt=Math.min(80,Math.max(0,now-last))*gspeed;last=now
 const g=G
 if(g.mode==='fast'){
 g.elapsed+=dt
 g.done=Math.min(g.end,g.from+Math.floor((g.end-g.from)*clip(g.elapsed/2200)))
 g.i=g.done-1;g.t=3
 }else{
 g.t=Math.min(3,g.t+dt/(g.mode==='slow'?320:1320))
 if(g.t===3){
 g.done=g.i+1
 if(g.done<g.end){
 if(g.end-g.done>=20){g.mode='fast';g.from=g.done;g.elapsed=0}
 else{g.i++;g.t=0}
 }
 }
 }
 if(g.done===g.end&&g.t===3){g.running=false;g.mode='manual'}
 drawGarden()
 if(g.running)gFrame=requestAnimationFrame(tick)
 }
 gFrame=requestAnimationFrame(tick)
}
function batch(size){
 stopGarden()
 if(G.done===1000){G.mode='manual';drawGarden();return}
 G.end=Math.min(1000,G.done+size)
 G.i=G.done;G.t=0;G.mode='slow';playGarden()
}
function origin(id){return [16+(id%40)*9,48+Math.floor(id/40)*9]}
function dest(j){
 const cols=G.n===20?5:10,d=G.n===20?39:20
 return [548+(j%cols-(cols-1)/2)*d,153+(Math.floor(j/cols)-(G.n/cols-1)/2)*d]
}
function carryGarden(){
 if(G?.review!=null){
  const originalSetup=J&&J.n===G.n&&J.seed===G.seed&&J.q===30&&J.day===20&&J.nightRate===50
  if(!originalSetup)J={n:G.n,seed:G.seed,B:G.done,q:30,level:95,day:20,nightRate:50}
  J.r=G.review+1
 }
 go(2)
}
// Reading an earlier round never rewinds the simulation or changes its seed.
function reviewGarden(index){
 if(index!=null&&(!Number.isInteger(index)||index<0||index>=G.done))return
 const was=G.review!=null
 stopGarden()
 G.review=index;G.key=null;G.inspect=null
 drawGarden()
 if(!was&&index!=null)$id('historyRound').focus({preventScroll:true})
 if(was&&index==null)$id('recall').focus({preventScroll:true})
}
function inspectGarden(e){
 const turn=G.review??G.i,collected=G.review!=null||G.t>=1
 let b=e.target.getBoundingClientRect(),x=(e.clientX-b.left)*680/b.width,y=(e.clientY-b.top)*540/b.height
 const near=([a,b],r)=>Math.hypot(x-a,y-b)<r
 let j=G.ids[turn].findIndex((_,i)=>near(dest(i),G.n===20?18:10))
 let id=j>=0&&collected?G.ids[turn][j]:G.city.findIndex((_,i)=>near(origin(i),6))
 if(id>=0){
 stopGarden();G.inspect=id;drawGarden()
 const v=G.city[id],times=G.ids[turn].filter(d=>d===id).length
 $id('probe').textContent='居民 #'+(id+1)+'　·　'+G.minutes[id]+' 分钟 · '+(v>1?'夜班':'非夜班')+'　·　'+(v%2?'睡眠不足':'睡眠充足（本例 ≥7 小时）')+(collected?'　·　本轮抽到 '+times+' 次':'')
 return
 }
 const dist=G.points.map(([a,b])=>Math.hypot(a-x,b-y))
 const best=Math.min(...dist),index=best<(e.pointerType==='touch'?22:10)?dist.indexOf(best):-1
 if(index>=0&&G.done>1)reviewGarden(index)
 else if(index===0)$id('probe').textContent='第 1 轮的结果是 '+val(isMean?G.means[0]:G.count[0]/G.n)+'。点「本轮答卷」可以逐份核对。'
}
function drawGarden(){
 const g=G,{n,done}=g,review=g.review!=null,i=g.review??g.i,t=review?3:g.t,ids=g.ids[i],k=g.count[i],p=k/n
 const c=$id('field').getContext('2d'),{ink,muted,gold,empty,lineColor}=canvasPalette
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,680,540)
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 // A returning slip keeps the same resident number and color as its source.
 function slip(x,y,r,color,lift){
  c.save();c.translate(x,y);c.rotate(-.3*lift)
  const w=r*1.45,h=r*1.8
  c.fillStyle='#1a252929';c.fillRect(-w/2+1.4*lift,-h/2+1+8*lift,w,h)
  c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w*.14,-h/2);c.lineTo(w/2,-h*.21);c.lineTo(w/2,h/2);c.lineTo(-w/2,h/2);c.closePath()
  c.fillStyle=color;c.fill()
  c.fillStyle='#fff9dfba';c.fillRect(-w*.32,-h*.04,w*.6,1.3);c.fillRect(-w*.32,h*.17,w*.41,1.3)
  c.beginPath();c.moveTo(w*.14,-h*.51);c.lineTo(w*.14,-h*.21);c.lineTo(w/2,-h*.21);c.fill()
  c.restore()
 }
 function label(s,x,y,size=16,color=ink,weight=500){
 c.fillStyle=color;c.textAlign='center';c.font=weight+' '+size+'px system-ui';c.fillText(s,x,y)
 }
 function line(x,y,a,b,color,pattern=[]){
 c.beginPath();c.setLineDash(pattern);c.strokeStyle=color;c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.setLineDash([])
 }
 const tone=id=>g.city[id]%2?red:green
 const narrow=$id('field').clientWidth<480
 label('总体   ·   290 / 1,000',192,23,narrow?22:18,ink,600)
 label('样本   ·   '+n+' 份',548,23,narrow?22:18,ink,600)
 c.globalAlpha=1-.77*ease(t/.25)
 for(let j=0;j<1000;j++)circle(...origin(j),3.35,tone(j))
 c.globalAlpha=1
 label('→',404,161,30,muted)
 ids.forEach((id,j)=>{
 let [x,y]=origin(id),[u,v]=dest(j),a=ease((t-.19-.34*j/n)/.46),r=n===20?12:6
 c.fillStyle=empty;c.fillRect(u-.73*r,v-.9*r,1.46*r,1.8*r)
 if(t>0)circle(x,y,4,tone(id))
 if(t>0&&a>0){
 const lift=Math.sin(a*Math.PI)
 slip(x+(u-x)*a,y+(v-y)*a-31*lift,4+(r-4)*a+2*lift,tone(id),lift)
 }
 })
 if(g.inspect!=null){
 const [a,b]=origin(g.inspect)
 const ring=(x,y,r)=>{c.beginPath();c.lineWidth=2;c.strokeStyle=ink;c.arc(x,y,r,0,Math.PI*2);c.stroke();c.lineWidth=1}
 if(t>=1)ids.forEach((id,j)=>{if(id===g.inspect){
  const [u,v]=dest(j)
  c.beginPath();c.strokeStyle=gold;c.lineWidth=2;c.setLineDash([6,5]);c.moveTo(a,b);c.quadraticCurveTo((a+u)/2,Math.max(22,Math.min(v,b)-58),u,v);c.stroke();c.lineWidth=1;c.setLineDash([]);ring(u,v,n===20?16:8)
 }})
 ring(a,b,7)
 }
 label(isMean?'总体 '+val(g.truth):'总体比例   29%',192,300,narrow?22:19,green,600)
 label(t<1?'等待抽样':isMean?Math.round(g.means[i]*n)+' ÷ '+n+(t>=1.5?' = '+val(g.means[i]):''):k+' / '+n+(t>=1.5?'   =   '+pc(p):''),548,300,21,ink,650)
 if(t>=1&&t<=2){
 const a=ease(t-1)
 ids.forEach((id,j)=>{
 let [x,y]=dest(j)
 if(isMean||g.city[id]%2)circle(x+(548-x)*a,y+(277-y)*a,4,tone(id))
 })
 }
 line(0,327,680,327,lineColor)
 label('抽样分布   ·   每个点是一轮调查',184,355,narrow?20:17,ink,600)
 label(done+' 轮'+(done?'  平均 '+val(isMean?g.means.slice(0,done).reduce((a,b)=>a+b,0)/done:g.avg[done-1]):''),534,355,narrow?19:16,green,600)
 const bins=isMean?60:n,bin=j=>isMean?Math.round((g.means[j]-300)/4):g.count[j],target=isMean?(g.truth-300)/240:.29
 const X=v=>27+624*v,level=Array(bins+1).fill(0)
 g.points=[]
 for(let j=0;j<done;j++)g.points.push([X(bin(j)/bins),++level[bin(j)]])
 // Preserve each observation. Pack multiple columns at a value when stacks get tall.
 const peak=Math.max(1,...level),width=580/bins
 const cols=Math.max(1,Math.round(Math.sqrt(peak*width/107)))
 const dh=Math.min(13,107/Math.ceil(peak/cols)),radius=Math.min(5.5,dh*.46,width/cols*.46)
 function position(k,l){
 const row=Math.floor((l-1)/cols),col=(l-1)%cols
 return [X(k/bins)+(col-(cols-1)/2)*radius*2.14,493-(row+.5)*dh]
 }
 for(let j=0;j<=10;j+=narrow?2:1){
 const x=X(j/10);line(x,493,x,499,muted);label(isMean?300+j*24:j*10+'%',x,515,narrow?19:14,muted)
 }
 line(27,493,651,493,muted)
 line(X(target),383,X(target),493,green,[4,4]);label('真值 '+(isMean?val(g.truth):'29%'),X(target),380,narrow?19:14,green)
 g.points.forEach((pt,j)=>{
 [pt[0],pt[1]]=position(bin(j),pt[1])
 circle(...pt,radius,j===i?gold:ink)
 })
 if(t>=2&&t<3){
 const a=ease(t-2),[tx,ty]=position(bin(i),level[bin(i)]+1)
 const bend=Math.min(63,Math.abs(tx-548)*.15)
 const positionAt=f=>[548+(tx-548)*f,277+(ty-277)*f-bend*4*f*(1-f)]
 c.beginPath();c.lineWidth=1.7;c.setLineDash([4,6]);c.strokeStyle='#c98624a6'
 c.moveTo(548,277);c.quadraticCurveTo((tx+548)/2,(ty+277)/2-bend*2,tx,ty);c.stroke();c.setLineDash([]);c.lineWidth=1
 for(let m=3;m>0;m--)if(a>.03*m)circle(...positionAt(a-.03*m),6-m,'#eba84080')
 circle(...positionAt(a),7+2*Math.sin(a*Math.PI),gold)
 }
 if(t===3){
 const [x,y]=g.points[i];circle(x,y,9,'#e0a32444');circle(x,y,Math.max(3,radius),gold)
 }
 label(isMean?'平均睡眠时长（分钟，每 4 分钟一列）':'样本中睡眠不足的比例',338,537,narrow?18:13,muted)
 $id('scrub').disabled=false;$id('scrub').value=t*100
 if($id('field').dataset.step!==String(Math.floor(t))){
 $id('field').dataset.step=Math.floor(t)
 document.querySelectorAll('.step150 button').forEach((el,i)=>{el.disabled=false;el.setAttribute('aria-pressed',String(i===Math.floor(t)))})
 }
 $id('round').textContent=(review?'回看第 ':'第 ')+(i+1)+' 轮'
 $id('play').textContent=g.running?'暂停':done===1000?'换一组':g.mode!=='manual'?'继续播放':t===3?'再抽一次':t>0?'继续播放':'开始抽样'
 let key=[i,Math.floor(t),g.running,g.mode,review].join('/')
 if(key===g.key)return
 g.key=key;$id('ticket').disabled=t<1
 $id('scrub').hidden=review
 document.querySelector('.step150').hidden=review
 $id('controls').hidden=review
 $id('bring').textContent=review?'带第 '+(i+1)+' 轮继续 →':'带着样本继续 →'
 $id('reviews').hidden=done<2||g.running
 $id('recall').hidden=review
 for(const name of ['past','historyRound','future','liveRound'])$id(name).hidden=!review
 if(review){
  $id('historyRound').max=done;$id('historyRound').value=i+1
  $id('past').disabled=i===0;$id('future').disabled=i===done-1
 }
 $id('meanBox').innerHTML=t===3?headline(i+1,isMean?g.means[i]:p,isMean?g.truth:.29):''
 $id('probe').textContent=review?'拖动滑块或点另一个落点，查看那一轮的答卷。':t<1?'点选居民查看班次和睡眠情况。拖动进度条可以倒回去看。':'点答卷，看看它来自哪位居民。点下方的点，查看对应轮次的结果。'
 $id('guide').innerHTML=review?'<b>回看第 '+(i+1)+' 轮</b>　选中的点对应右上方的 '+n+' 份答卷。查看居民编号，或切换指标比较同一批人。已完成的 '+done+' 轮都会保留。':g.mode==='fast'?'<b>加速累积</b>　沿用同一规则，快速加入更多轮次。':[
 '<b>① 抽取</b>　每抽一次就把号码放回去。留意亮起的居民怎样进入右侧样本。',
 isMean?'<b>② 求平均</b>　把这 '+n+' 份答卷的睡眠时长相加，再除以 '+n+'。每份答卷都要算。':'<b>② 计数</b>　这轮有 '+k+' 份橙色答卷。把它除以全部 '+n+' 份，就得到这轮的睡眠不足比例。',
 '<b>③ 落点</b>　把 '+val(isMean?g.means[i]:p)+' 放在横轴对应的位置。现在，整轮调查浓缩成一个金色的点。',
 '<b>④ 累积</b>　'+(done===1?'现在只有一个点。试试「再抽 10 次」，相近的结果会堆在一起。':'相同结果越常出现，点就堆得越高。金色是最新一轮，虚线是社区真值。')
 ][Math.floor(t)]
 $id('math').innerHTML=isMean?'总体均数是全部居民的平均睡眠分钟数。'+(t>=1?'本轮 '+Math.round(g.means[i]*n)+' 分钟 ÷ '+n+' = '+val(g.means[i]):''):'真值 = 290 ÷ 1,000 = 29%<br>'+(t>=1?'本轮样本比例 = '+k+' ÷ '+n+' = '+pc(p)+'<br>':'')+'理论标准误 = √(0.29 × 0.71 ÷ '+n+') ≈ '+num(Math.sqrt(.29*.71/n))+' 个百分点。每轮抽得越多，比例通常越集中。重复更多轮只会让分布的形状看得更清楚。'
}

