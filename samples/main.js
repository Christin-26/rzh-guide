// A dedicated worker keeps the animation responsive. No answers leave this page.
let studyWorker
function requestStudy(name,params){
 studyWorker?.terminate()
 const deliver=result=>{if(params.token===seq)(name==='garden'?showgarden:showfollow)(result)}
 function local(){setTimeout(()=>{if(params.token===seq)deliver(compute(params,name==='garden'))},10)}
 try{
  const w=studyWorker=new Worker('worker.js')
  w.onmessage=e=>{w.terminate();deliver(e.data.result)}
  w.onerror=e=>{e.preventDefault();w.terminate();local()}
  w.postMessage({name,params})
 }catch{local()}
}
introData=constants.intro
go(currentLeaf(),"init")
let lastWidth=innerWidth
let paintDelay
window.addEventListener('resize',()=>{
 if(innerWidth===lastWidth)return
 lastWidth=innerWidth
 clearTimeout(paintDelay)
 paintDelay=setTimeout(()=>{
  if(stage===1&&G?.city)drawGarden()
  if(stage>1&&J?.raw&&!$id('work').inert)paint()
 },100)
})
