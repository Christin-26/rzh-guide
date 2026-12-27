(()=>{
const noise='<svg xmlns="http://www.w3.org/2000/svg" width="317" height="317" viewBox="0 0 317 317"><filter id="p" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".32 .44" numOctaves="4" stitchTiles="stitch" seed="33" result="t"/><feDiffuseLighting in="t" surfaceScale="2.7" diffuseConstant="1.35" lighting-color="white"><feDistantLight azimuth="210" elevation="34"/></feDiffuseLighting></filter><rect filter="url(#p)" width="100%" height="100%"/></svg>'
// R知 · the paper and journal editions share colour tokens with the sampling book.
// name, issue, ink accent, stock, tab, warm ink, motifs
const themes=[
 ['墨水蓝','日常版','195895','fffdf6','68b8ce','b03a37',0,7,8],
 ['薄荷绿','春日版','126659','fafff9','6fc8ac','af3851',18,27,9],
 ['海盐','夏日版','00588f','f8fdfd','45b9c8','a84422',19,28,36],
 ['奶棕','秋日版','804025','fffbf2','dc965c','8f3c36',29,20,26],
 ['初雪','冬日版','414c93','fbfbff','91a5e0','9c4160',30,21,37],
 ['松枝','圣诞版','106058','fffcf4','67bba3','b13238',22,25,31],
 ['团圆','中秋版','574394','fffcf9','b698d5','9b4c25',24,35,33],
 ['迎春','春节版','a32c35','fffbf3','f39470','805129',23,34,32]]
// Each scene uses one cut-paper stack. Light, horizon, ridge, forest, sea, foam, sun, petals, stem, body ink.
const coasts=[
 'a9dffc fff9e6 8bc9cd 31899c 78c9d6 b3e8e7 ffbb53 f16a48 165870 183853',
 'b7e8db fffae8 b3d68b 43977a 73c9b4 c3ebd0 ffc574 ef7392 135944 173c34',
 '89d3ff fffde9 62cbbf 00868c 43bde0 a6eff3 ffd54d ff7043 095572 143754',
 'ffcf94 fff4cf eeb566 c96942 e7b575 fce1b2 ff904b b33a2a 5a5040 422d27',
 'bfcffc fff4f6 a4bde3 537daa 8ca8d7 d6e6fa ffb998 db6883 344879 242e54',
 'a0dbdf fff8e4 82bdb2 24837a 69b9c1 caece1 ffb958 d94541 095052 183d3f',
 'c8b3ee fff6e6 b197cc 765da2 a685cf ebd4ee ffca5c ed9263 44326a 392e53',
 'ffa891 fff1c9 f3ac69 cb5f40 ea8464 ffd396 ffda62 dc3d35 792f3e 4e2530'
]
// print, links, secondary, highlight, deep field, bright field, glow, luminous ink, paper, deep neutral
const journals=[
 ['靛海','1850aa','007770','ad4624','081c3d','174d88','47d8d6','94caff','f4f7fb','132c49'],
 ['孔雀青','006660','325e9f','a6482b','072b31','0b6260','7ee1b3','79dfcf','f3f8f6','113639'],
 ['鸢尾','5741a2','006f78','9c3c5c','201943','514489','c7abff','c5baff','f8f6fc','2a2549'],
 ['栗红','903446','25656c','90501e','341b2b','833548','ffb584','ffb3ba','fbf7f4','3c2734']
]
function colorize(el,p){
 const theme=themes[p.theme]?+p.theme:0
 const pro=+p.journal||0
 const choice=journals[pro]?pro:0
 const put=(name,hex)=>el.style.setProperty('--'+name,'#'+hex)
 el.dataset.journal=choice
 coasts[theme].split(' ').forEach((v,i)=>put(['sky','haze','ridge','grove','sea','foam','sun','petal','stem','print'][i],v))
 journals[choice].slice(1).forEach((v,i)=>put(['link','second','note','deep','bright','glow','lit','sheet','mainInk'][i],v))
}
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
 const season=Number.isInteger(p.theme)&&themes[p.theme]?p.theme:0
 const [,title,accent,paper,mark,warm]=themes[season]
 el.classList.toggle('professional',!!p.professional)
 el.classList.toggle('night',!!p.professional&&!!p.night)
 colorize(el,p)
 el.dataset.season=season
 el.dataset.stock=[0,1,2].includes(p.paper)?p.paper:1
 el.dataset.quiet=+!!p.quiet
 el.style.setProperty('--edition',JSON.stringify(title))
 el.style.setProperty('--texture','url("data:image/svg+xml,'+encodeURIComponent(noise)+'")')
 el.style.setProperty('--font',([15,16,18][p.size]||16)+'px')
 ;[accent,paper,mark,warm].forEach((v,i)=>el.style.setProperty('--'+['accent','bg','mark','warm'][i],'#'+v))
}
window.RZEdition={themes,journals,colorize,key,apply,read,update}
})()
