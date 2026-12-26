// A slip in the garden and a row in the lab read from the same draw sequence.
const answers=(()=>{
 const pane=document.createElement('dialog')
 pane.id='answers';pane.setAttribute('aria-labelledby','answerHeading')
 document.body.append(pane)
 let rows=[],filter=0,offset=0
 const size=12
 function open(){
  const garden=stage===1,d=garden?G:J
  if(!d?.city||(garden&&G.review==null&&G.t<1))return
  if(garden){stopGarden();drawGarden()}else{halt();paint()}
  const i=garden?(d.review??d.i):d.r-1
  const tally=new Map()
  rows=Array.from({length:d.n},(_,k)=>{
   const person=garden?d.ids[i][k]:d.idx[i+1000*k]
   tally.set(person,(tally.get(person)||0)+1)
   return {k,person,night:d.city[person]>=2,minutes:d.minutes[person],short:d.city[person]%2}
  })
  rows.forEach(r=>r.repeat=tally.get(r.person))
  filter=0;offset=0
  const lacked=rows.filter(r=>r.short).length
  pane.innerHTML='<div class="bar"><h2 id="answerHeading">第 '+(i+1)+' 轮答卷</h2><button data-exit aria-label="关闭">'+book.icon('close')+'</button></div>'+
   '<p>'+d.n+' 份答卷来自 <b>'+tally.size+' 位</b>居民。'+(tally.size<d.n?'同一编号可以出现多次，每抽一次就记一份。':'这一轮没有重复抽到同一个人。')+'</p>'+
   '<div class="bar dataSlip"><span>不足 7 小时　<b>'+lacked+' / '+d.n+'</b></span><span>平均睡眠　<b>'+d.means[i].toFixed(1)+' 分钟</b></span></div>'+
   '<div class="filters">'+['全部','夜班','不足 7 小时','重复抽到'].map((s,j)=>'<button data-filter="'+j+'">'+s+'</button>').join('')+'</div>'+
   '<table><thead><tr><th>序号</th><th>居民编号</th><th>班次</th><th>睡眠时长</th></tr></thead><tbody></tbody></table>'+
   '<div class="bar"><button data-dir="-1">上一页</button><small role="status"></small><button data-dir="1">下一页</button></div>'+
   (garden?'<small>点编号，可在图中找到这位居民和对应的答卷。</small>':'')
  render();pane.showModal();pane.scrollTop=0
 }
 function render(){
  const list=rows.filter(r=>[true,r.night,r.short,r.repeat>1][filter])
  const n=list.length
  pane.querySelectorAll('[data-filter]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===filter)))
  pane.querySelector('tbody').innerHTML=list.slice(offset,offset+size).map(({k,person,repeat,night,minutes,short})=>{
   const label='#'+(person+1)+(repeat>1?' × '+repeat:'')
   return '<tr><th>'+(k+1)+'</th><td>'+(stage===1?'<button data-person="'+person+'">'+label+'</button>':label)+'</td><td>'+(night?'夜班':'非夜班')+'</td><td class="'+(short?'rust':'')+'">'+minutes+' 分钟</td></tr>'
  }).join('')||'<tr><td colspan="4" class="none">本轮没有符合条件的答卷。</td></tr>'
  pane.querySelector('[role=status]').textContent=n?(offset+1)+'–'+Math.min(offset+size,n)+' / '+n+' 份':'0 份'
  pane.querySelector('[data-dir="-1"]').disabled=!offset
  pane.querySelector('[data-dir="1"]').disabled=offset+size>=n
 }
 pane.onclick=e=>{
  const b=e.target.closest('button')
  if(e.target===pane||b?.hasAttribute('data-exit'))return pane.close()
  if(!b)return
  if(b.dataset.person!=null){
   pane.close()
   if(stage===1){
    const id=+b.dataset.person
    G.inspect=id;drawGarden()
    $id('probe').textContent='居民 #'+(id+1)+'　·　睡眠 '+G.minutes[id]+' 分钟　·　本轮抽到 '+rows.find(r=>r.person===id).repeat+' 次'
   }
   return
  }
  if(b.dataset.filter!=null){filter=+b.dataset.filter;offset=0}
  if(b.dataset.dir)offset+=size*Number(b.dataset.dir)
  render()
 }
 pane.onclose=()=>{rows=[];pane.replaceChildren()}
 return {open}
})()
