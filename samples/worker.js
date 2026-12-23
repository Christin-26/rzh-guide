importScripts('tables.js','engine.js')
onmessage=({data:{name,params}})=>{
 const result=compute(params,name==='garden')
 postMessage({name,result},result.idx?[result.idx.buffer]:[])
}
