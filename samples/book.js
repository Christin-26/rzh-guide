// The fold belongs to navigation. Updating an experiment never turns a page.
const book=(()=>{
 const html=document.documentElement,get=id=>document.getElementById(id)
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const quiet=()=>html.dataset.quiet==='1'||media.matches
 const paths={
 palette:'M12 3a9 9 0 0 0 0 18c3.5 0-1-6 4-6 8 0 6.5-12-4-12ZM6.5 11h.6M10 7.5h.6M15.4 8.5h.6M8.2 15.5h.6',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z M17 3v6m-3-3h6',
 sun:'M12 7a5 5 0 1 0 .1 0M12 2v2m0 16v2m10-10h-2M4 12H2m3-7 1.5 1.5M19 5l-1.5 1.5M5 19l1.5-1.5m11 0L19 19',
 replay:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
 city:'M3 20V9l6-5 6 5v11M6 20v-6h5v6M1 20h22M15 12l3-3 3 3v8',
 file:'M5 3h10l4 4v14H5ZM14 3v5h5M8.5 12H15m-6.5 4h5',
 grid:'M3 4h7v7H3Zm11 0h7v7h-7ZM3 15h7v5H3Zm11 0h7v5h-7Z',
 hand:'M12 3 4 13l-1 7 7-2L21 7l-4-4-5 5m-6 6 3 3',
 check:'M4 12.5l5 5L20 6',
 close:'M5 5l14 14M19 5 5 19',
 left:'M21 12H4m6-6-6 6 6 6',right:'M3 12h17m-6-6 6 6-6 6'
 }
 const icon=s=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+paths[s]+'"/></svg>'
 const dialog=get('prefs')
 const repaint=()=>{
  if(typeof stage==='undefined')return
  updateInks()
  if(stage===1&&G?.city){if(quiet()&&G.running)stopGarden();drawGarden()}
  if(stage>=2&&J?.raw&&get('work')&&!get('work').inert)paint()
  if(stage===0&&document.querySelector('.town'))town.season()
  if(quiet())get('hinge').replaceChildren()
 }
 function menu(){
  const pro=html.classList.contains('professional')
  const row=(key,title,items,active)=>'<div class="options"><span>'+title+'</span>'+items.map((item,i)=>'<button data-name="'+key+'" data-val="'+i+'" aria-pressed="'+(active===i)+'">'+item+'</button>').join('')+'</div>'
  dialog.innerHTML='<div class="bar"><h2 id="prefsHeading">外观与动效</h2><button aria-label="关闭" data-close>'+icon('close')+'</button></div>'+
   row('professional','模式',['手绘','专业'],+pro)+
   (pro?row('night','明暗',['日间','深色'],+html.classList.contains('night'))+'<div class="chips journals154">'+RZEdition.journals.map(([name,a,,b,,,c],i)=>'<button data-name="journal" data-val="'+i+'" aria-pressed="'+(+html.dataset.journal===i)+'" style="--color:#'+a+';--page:#'+c+';--spot:#'+b+'"><i></i>'+name+'</button>').join('')+'</div>':'<div class="chips">'+RZEdition.themes.map(([name,,a,p,b],i)=>'<button data-name="theme" data-val="'+i+'" aria-pressed="'+(+html.dataset.season===i)+'" style="--color:#'+a+';--page:#'+p+';--spot:#'+b+'"><i></i>'+name+'</button>').join('')+'</div>'+row('paper','纸张',['无纹','细纹','粗纹'],+html.dataset.stock))+
   row('quiet','动效',['跟随系统','减少'],+html.dataset.quiet)+'<small>这些设置也会应用到 R知。抽样结果仍保留在当前页面。</small>'
  if(!dialog.open)dialog.showModal()
 }
 get('skin').innerHTML=icon('palette');get('skin').onclick=menu
 dialog.onclick=e=>{
  if(e.target===dialog||e.target.closest('[data-close]'))return dialog.close()
  const b=e.target.closest('[data-name]')
  if(!b)return
  const {name,val}=b.dataset
  RZEdition.update({[name]:+val});repaint();menu()
  dialog.querySelector('[data-name="'+name+'"][data-val="'+val+'"]')?.focus({preventScroll:true})
 }
 const sync=()=>{RZEdition.apply(html);repaint();if(dialog.open)menu()}
 window.addEventListener('storage',e=>{if(e.key===RZEdition.key)sync()})
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
 media.addEventListener?.('change',repaint)
 get('prevPage').innerHTML=icon('left')
 get('nextPage').innerHTML=icon('right')
 get('prevPage').onclick=()=>{if(stage>0)go(stage-1)}
 get('nextPage').onclick=()=>{if(stage<5)go(stage+1)}
 let shown=-1
 function turn(k){
  const old=shown;shown=k
  const hinge=get('hinge')
  hinge.replaceChildren()
  document.body.dataset.chapter=k
  get('prevPage').disabled=k===0;get('nextPage').disabled=k===5
  get('leafNo').textContent='0'+(k+1)+'  /  06'
  document.title=names[k]+' · 样本之间 · R知'
  const active=k===5?get('free'):get('nav').children[k]
  get('free').removeAttribute('aria-current')
  active.setAttribute('aria-current','step')
  if(old===k||old===-1||quiet())return
  const leaf=document.createElement('div')
  leaf.className='turnLeaf'+(old>k?' reverse':'')
  leaf.innerHTML='<i></i><i></i>'
  leaf.onanimationend=()=>leaf.remove()
  hinge.append(leaf)
  setTimeout(()=>leaf.remove(),800)
 }
 function focusPage(){
  const title=document.querySelector('main h1')
  if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 }
 return {icon,turn,quiet,focusPage}
})()
