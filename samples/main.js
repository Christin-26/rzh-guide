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
go(0)
