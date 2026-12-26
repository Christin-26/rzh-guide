(()=>{
const noise='<svg xmlns="http://www.w3.org/2000/svg" width="317" height="317" viewBox="0 0 317 317"><filter id="p" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".32 .44" numOctaves="4" stitchTiles="stitch" seed="33" result="t"/><feDiffuseLighting in="t" surfaceScale="2.7" diffuseConstant="1.35" lighting-color="white"><feDistantLight azimuth="210" elevation="34"/></feDiffuseLighting></filter><rect filter="url(#p)" width="100%" height="100%"/></svg>'
const themes=[
['墨水蓝','日常版','304f85','fdfaf2','799acb','63554e',0,7,8],
['春芽','春日版','336957','fafbf1','75b59a','984d47',18,27,9],
['海盐','夏日版','1d6285','f3fcfb','58b5ca','855319',19,28,36],
['奶棕','秋日版','905032','fff7e8','d29a56','69402d',29,20,26],
['初雪','冬日版','41547f','f7f9fc','7ca2c8','4c6487',30,21,37],
['松枝','圣诞版','295f4d','fdf9ee','75a58b','ac413b',22,25,31],
['团圆','中秋版','4c4879','fcf8ef','d6a751','7b5226',24,35,33],
['迎春','春节版','9e3533','fff5e6','d99441','974535',23,34,32]]
const key="rzh-paper-prototype-03"
// Same preferences as the guide. Only appearance keys are written by the experiment.
let session={}
function read(){
 try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return session}
}
function update(diff){
 session={...read(),...diff}
 try{localStorage.setItem(key,JSON.stringify(session))}catch{}
 apply(document.documentElement,session)
}
function apply(el,p=read()){
 const season=Number.isInteger(p.theme)&&themes[p.theme]?p.theme:5
 const [,title,accent,paper,mark,warm]=themes[season]
 el.classList.toggle('professional',!!p.professional)
 el.classList.toggle('night',!!p.professional&&!!p.night)
 el.dataset.season=season
 el.dataset.stock=[0,1,2].includes(p.paper)?p.paper:1
 el.dataset.quiet=+!!p.quiet
 el.style.setProperty('--edition',JSON.stringify(title))
 el.style.setProperty('--texture','url("data:image/svg+xml,'+encodeURIComponent(noise)+'")')
 el.style.setProperty('--font',([15,16,18][p.size]||16)+'px')
 ;[accent,paper,mark,warm].forEach((v,i)=>el.style.setProperty('--'+['accent','bg','mark','warm'][i],'#'+v))
}
window.RZEdition={themes,key,apply,read,update}
})()
