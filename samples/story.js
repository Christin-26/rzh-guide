const $id=id=>document.getElementById(id)
const names=['调查现场','抽样花园','重复抽样','置信区间','偏倚修正','自由实验']
let stage=0, introData, seq=0
const pc=v=>v==null?'—':(100*v).toFixed(1)+'%',num=v=>v==null?'—':(100*v).toFixed(2)
const text=(x,y,t,size=16)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${t}</text>`
const svg=(h,s)=>`<svg viewBox="0 0 650 ${h}">${s}</svg>`
const info=(t,s)=>`<details><summary>${t}</summary>${s}</details>`
// Resolve colors at paint time, also for the garden canvas.
let green,red,gray,canvasPalette
function updateInks(){
 const values=getComputedStyle(document.documentElement)
 canvasPalette={ink:values.getPropertyValue('--ink').trim(),muted:values.getPropertyValue('--muted').trim(),gold:document.documentElement.classList.contains('night')?'#ffbf61':'#c5850f',empty:'#8699942b',lineColor:'#7e9a944d'}
 ;[green,red,gray]=['--teal','--orange','--neutral'].map(k=>values.getPropertyValue(k).trim())
}
let picked=-1,daylight=false,reportVisible=false
function go(k,historyMode='push'){
 if(!introData||!Number.isInteger(k)||k<0||k>=names.length)return
 document.querySelectorAll('dialog[open]').forEach(d=>d.close())
 const firstRun=!$id('nav').children.length
 cancelAnimationFrame(gFrame)
 clearInterval(jClock);jClock=null
 if(k!==stage&&historyMode==='push'&&!firstRun)history.pushState({sheet:k},'','#'+(k+1))
 stage=k;seq++
 const exports=$id('exports');document.body.append(exports);exports.style.display='none'
 $id('nav').innerHTML=names.slice(0,5).map((s,i)=>`<button class="${i===k?'active':''}" onclick="go(${i})">${s}</button>`).join('')
 $id('free').className=k===5?'active':''
 updateInks();book.turn(k)
 if(k===1)startGarden(G?.n,G?.seed,!!G?.city)
 else if(k>=2)journey(k)
 else cover()
 if(!firstRun){window.scrollTo(0,0);book.focusPage()}
}
function answer(i){
 picked=i
 document.querySelectorAll('.reportPick').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
 $id('feedback').innerHTML=`<div class="insight"><b>${i?'乙问的人多，但夜班职工更容易入选。':'甲的抽法更适合回答这个问题。'}</b> 这个模拟社区的真实比例是 29%。一次结果接近真值也可能是巧合，试试自己抽一批人。</div>`
}
function cover(){
 const I=book.icon
 $id('page').innerHTML=`<article class="story">
 <div class="kicker">01　/　调查现场</div>
 <h1>一座城市，<br>两份睡眠报告<span>。</span></h1>
 <p>这座城市里，有多少在职居民平均每晚睡不够 7 小时？两支调查队交来了不同的答案。</p>
 <h2>你更相信哪一份？</h2>
 <div class="reports">
 ${[['甲','在社区随机招募','100','28'],['乙','重点招募夜班职工','2,000','38']].map(([id,how,n,v],i)=>`<button class="reportPick" aria-pressed="false" onclick="answer(${i})"><em>${id}</em><span>${how}<small>收到 ${n} 份答卷</small></span><b>${v}<i>%</i></b></button>`).join('')}
 </div>
 <div id="feedback" role="status"></div>
 <button class="cta begin" onclick="go(1)">亲手抽一次 ${I('right')}</button>
 </article>
 <figure class="cover">
 <div class="viewtabs"><button id="sceneBtn" aria-controls="stageTown" onclick="showCounts(false)">${I('city')}社区</button><button id="dotsBtn" aria-controls="plot" onclick="showCounts(true)">${I('grid')}答卷点图</button></div>
 <div id="stageTown" class="${daylight?'day':''}">
 ${town.art()}
 <div class="footnote"><button id="day" onclick="timeOfDay()"></button><button id="replayBook" onclick="town.replay()">${I('replay')}重新展开</button></div>
 </div>
 <div id="plot" hidden></div></figure>`
 town.season()
 timeOfDay(false);showCounts(reportVisible,false)
 if(picked!==-1)answer(picked)
}
function timeOfDay(toggle=true){
 if(toggle)daylight=!daylight
 $id('stageTown').classList.toggle('day',daylight)
 $id('day').innerHTML=daylight?book.icon('moon')+'切到夜晚':book.icon('sun')+'切到白天'
}
function showCounts(on,focus=true){
 reportVisible=on
 $id('stageTown').hidden=on;$id('plot').hidden=!on
 $id('dotsBtn').setAttribute('aria-pressed',String(on))
 $id('sceneBtn').setAttribute('aria-pressed',String(!on))
 if(!on){if(focus)town.replay();return}
 if($id('plot').children.length)return
 const reports=introData.map((people,j)=>{
  const r=j?173:118
  const marks=people.map((v,i)=>{
   const a=i*2.39996,d=Math.sqrt(52**2+(r*r-52**2)*(i+.5)/people.length)
   return `<circle cx="${180+d*Math.cos(a)}" cy="${184+d*Math.sin(a)}" r="${j?2.65:7}" fill="${v%2?'var(--orange)':'var(--neutral)'}"/>`
  }).join('')
  return `<button class="dotsReport" onclick="answer(${j})"><svg aria-hidden="true" viewBox="0 0 360 370">${marks}${text(180,198,j?'38%':'28%',42)}</svg>${j?'乙　/　2,000 份':'甲　/　100 份'}</button>`
 })
 $id('plot').innerHTML='<div class="dotsRow">'+reports.join('')+'</div><div class="legend">每个点代表一份答卷，<span class="rust">橙色</span>表示平均每晚睡眠不足 7 小时。</div>'
}
function currentLeaf(){
 return /^#[1-6]$/.test(location.hash)?Number(location.hash[1])-1:0
}
window.addEventListener('popstate',()=>go(currentLeaf(),'back'))
