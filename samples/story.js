const $id=id=>document.getElementById(id), green='#00877a',red='#d65c37',gray='#c4d7d8'
const names=['调查现场','抽样花园','重复抽样','置信区间','偏倚修正','自由实验']
let stage=0, introData, res, seq=0, options, timer, selected=-1
const pc=v=>v==null?'—':(100*v).toFixed(1)+'%',num=v=>v==null?'—':(100*v).toFixed(2)
const text=(x,y,t,size=16)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${t}</text>`
const svg=(h,s)=>`<svg viewBox="0 0 650 ${h}">${s}</svg>`
const info=(t,s)=>`<details><summary>${t}</summary>${s}</details>`
const legend=(a,b)=>`<div class="legend"><i class="dot"></i>${a}<i class="dot orange"></i>${b}</div>`
let reference=null
function go(k){
 reference=null
 if(!introData)return
 cancelAnimationFrame(gFrame)
 clearTimeout(timer);stage=k;seq++;selected=-1
 const exports=$id('exports');document.body.append(exports);exports.style.display='none'
 $id('nav').innerHTML=names.slice(0,5).map((s,i)=>`<button class="${i===k?'active':''}" onclick="go(${i})">${s}</button>`).join('')
 $id('free').className=k===5?'active':''
 clearInterval(jClock)
 if(k===1)return G?.city?startGarden(G.n,G.seed,true):startGarden()
 if(k>=2)return journey(k)
 $id('page').innerHTML=`<article><div class="kicker">01　/　FIELD NOTES</div><h1>一座城市，<br>两份睡眠报告。</h1><p>想知道有多少在职居民每晚睡不够 7 小时。甲在社区随机招募 100 人，乙重点招募夜班职工，共收到 2,000 份答卷。</p><strong>你会采纳哪份报告？</strong><div class="actions"><button class="cta" onclick="answer(0)">甲 · 28%</button><button onclick="answer(1)">乙 · 38%</button><button onclick="go(1)">开始调查 →</button></div><div id="feedback"></div></article><figure class="cover"><div id="plot"></div></figure>`
 cover();window.scrollTo(0,0)
}
function answer(i){
 $id('feedback').innerHTML=`<div class="insight">${i?'乙的样本更大，但夜班居民更容易被招到。':'甲的招募方式更适合估计全体居民的情况。'} 模拟真值为 29%。单次接近也可能有运气成分。</div><button onclick="go(1)">亲手抽一次 →</button>`
}
function cover(){
 let s=''
 introData.forEach((people,j)=>{
 let x=j?472:141,r=j?172:114
 s+=`<g class="pick" onclick="answer(${j})">`
 people.forEach((v,i)=>{
 const a=i*2.39996,d=Math.sqrt(52**2+(r*r-52**2)*(i+.5)/people.length)
 s+=`<circle cx="${x+d*Math.cos(a)}" cy="${190+d*Math.sin(a)}" r="${j?2.62:6.5}" fill="${v%2?(j?red:green):gray}"/>`
 })
 s+=text(x,202,j?'38%':'28%',38)+text(x,402,j?'乙　/　2,000 人':'甲　/　100 人',19)+'</g>'
 })
 $id('plot').innerHTML=svg(420,s)+'<div class="legend">每个点代表一份答卷　·　彩色表示过去一周平均每晚睡眠不足 7 小时</div><center class="note">虚构社区　 /　教学模拟数据</center>'
}
