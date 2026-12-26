// A paper theatre. Each cutout has its own fold at the point of attachment.
const town=(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const g=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`
 const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`
 const line=(d,c,w=2,other='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${other}`)
 const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const gradient=(id,a,b,h=false)=>`<linearGradient id="${id}" x2="${h?1:0}" y2="${h?0:1}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const cut=(y,depth,delay,name,s)=>`<div class="plane ${name}" style="--fold:${y/5.5}%;--depth:${depth};--wait:${delay}ms"><svg viewBox="0 0 800 550" aria-hidden="true">${s}</svg></div>`
 const light='var(--lit)',pale='#ffefcb',roof='var(--tile)',dark='var(--deep)'
 const star=(x,y,k,c)=>g(x,y,k,path('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10',c))
 const cloud=(x,y,k)=>g(x,y,k,path('M0 0 Q8-16 23-12 Q34-43 65-36 Q86-34 92-16 Q123-22 126-4 Q144-6 151 2 L0 3Z','var(--cloud)')+line('M17 11H98M106 11H116','var(--cloud)',3))
 function pine(x,y,k,shade=false){
  const d='M0-114 L-19-73 -12-75 -27-42 -17-45 -35-12 Q-3-5 33-13 L17-44 27-42 12-74 18-72Z'
  return g(x,y,k,rect(-3,-23,6,24,'#6e4235')+path(d,shade?'#397c72':'var(--fir)')+path('M0-114 L-19-73 -12-75 -27-42 -17-45 -35-12 Q-18-8 0-9Z','var(--leaf)')+
    path('M0-114L-19-73L-7-80L1-76L10-81L18-72Z M-12-75L-27-42L-13-52L-3-49L-6-55L-17-54Z M17-45L33-13L20-18L22-21L13-25Z','#fff8e4','class="frost"'))
 }
 function tree(x,y,k,tint){
  return g(x,y,k,path('M0-106C-14-106-38-66-34-40C-29-4 20-7 29-32C42-65 11-106 0-106',tint)+
   path('M0-106C-14-106-38-66-34-40Q-29-17 0-15Z','#fff0bb','opacity=".23"')+
   line('M0 1V-76M0-30L-17-49M0-49L13-66','#49382c',3))
 }
 function windows(nx,ny,x,y,dx,dy,w,h,seed){
  return repeat(nx*ny,i=>{
   const on=(i*3+seed)%7<4,xx=x+(i%nx)*dx,yy=y+Math.floor(i/nx)*dy
   return rect(xx,yy,w,h,on?light:'var(--glass)',.7)+(w>9?line(`M${xx+w*.5} ${yy}v${h}`,'#664938',1.25):'')
  })
 }
 function house(x,y,k,w,wall,top,seed){
  return g(x,y,k,rect(w*.25,-83,11,29,'#9d6044')+
   path(`M-35 0V-53L-6-82L22-53V0Z`,wall)+rect(22,-53,w,53,'#c49262')+
   path(`M-6-82h${w}l32 32h-${w}Z`,top)+path('M-42-50L-6-86L31-50H21L-6-76L-32-50Z','#693d37')+
   line(`M-6-84h${w}l31 32`,'#ffe0a2',3)+
   dot(-6,-56,4,dark)+windows(2,1,-25,-38,24,0,12,15,seed)+windows(2,2,28,-41,w*.47,19,8,11,seed+1)+rect(-12,-17,12,17,'#654136',2))
 }
 function clock(){
  return g(296,348,1,rect(-26,-140,52,140,'#e6b56f')+rect(11,-138,17,138,'#ac6746')+
   rect(-30,-139,62,7,dark)+rect(-29,-94,60,6,dark)+rect(-31,-98,62,4,'#fce2a2')+
   path('M-34-140L1-196L34-140Z',roof)+path('M1-196L34-140H13Z','#933d32')+
   line('M1-194v-29',dark,3)+path('M2-223q11 8 34 4l-10 9 5 5q-12 5-29-1Z','#f1874c')+
   dot(-6,-115,16,dark)+dot(-6,-115,13,pale)+line('M-6-124v9l7 5',dark,2.4)+
   windows(2,3,-19,-75,16,22,9,14,4))
 }
 function hospital(){
  return g(553,357,1,rect(-67,-86,138,86,'#eed6a3')+rect(71,-86,19,86,'#b48d69')+
   rect(-71,-94,166,10,dark)+windows(8,3,-60,-72,16,22,9,13,1)+
   rect(-26,-113,51,113,'#fff3cf')+rect(25,-113,17,113,'#dcb580')+rect(-30,-121,76,9,'#45787b')+
   path('M-5-104H4V-96H12V-87H4V-79H-5V-87H-13V-96H-5Z','#c94c34')+
   windows(3,2,-18,-69,13,17,9,12,2)+rect(-14,-30,27,30,'#2f5960')+rect(-19,-33,36,7,roof))
 }
 function base(){
  const cover='M19 450L107 329Q266 309 400 350Q551 310 693 329L781 450L780 466Q601 442 435 508Q400 527 365 508Q197 442 20 466Z'
  const page='M36 435L114 320Q270 301 400 350Q537 302 686 320L764 435Q593 408 400 489Q215 411 36 435Z'
  return cut(86,0,0,'ground',`<defs>${gradient('paperL','#fff9db','#dec79d',true)}${gradient('paperR','#dfc397','#fff8e1',true)}</defs>`+
   path(cover,'var(--cloth)')+line('M31 456Q208 432 370 501Q400 516 430 501Q596 434 770 456','#dfa451',3)+
   path('M36 430V455Q190 430 370 496Q400 511 430 496Q610 430 764 455V430Z','#ad8251')+
   repeat(5,i=>g(0,16-i*3,1,path(page,i%2?'#f8e4be':'#daba8b')))+path(page,'url(#paperL)')+
   path('M400 350Q537 302 686 320L764 435Q593 408 400 489Z','url(#paperR)')+
   line('M55 427Q219 404 397 478M405 478Q582 405 745 427','#cfad72',1.6)+
   path('M397 350L400 487L406 350Z','#916538','opacity=".5"')+
   path('M504 467l37-10 21 65-22-6-14 16Z',roof)+line('M512 470l16 50M535 463l19 51','#ffc97e',1.6))
 }
 function sky(){
  const d='M110 351V251C111 184 153 154 207 148Q237 75 322 83C383 7 563 15 595 118Q678 126 692 222V351Z'
  return cut(345,.38,90,'sky',`<defs>${gradient('skyInk','var(--sky1)','var(--sky2)')}</defs>`+path(d,'url(#skyInk)','stroke="var(--paperline)" stroke-width="4"')+
    '<g class="stars">'+repeat(70,i=>{
     const x=183+i*307%443,y=61+i*43%174
     return ((x-440)/210)**2+((y-208)/156)**2<1&&Math.hypot(x-500,y-123)>55?dot(x,y,i%4*.34+.7,pale):''
    })+[[353,103],[226,174],[312,144],[400,73],[567,135],[619,174],[405,180]].map(([x,y],i)=>star(x,y,i%3*.3+.53,pale)).join('')+'</g>'+
    '<g class="moon">'+dot(495,123,66,'#ffe2a412')+dot(495,123,51,'#ffe2a41a')+path('M509 86A39 39 0 1 0 531 147A39 39 0 0 1 509 86Z','#fff3bc')+star(519,111,.82,'#ffe4a3')+'</g>'+
    '<g class="sun">'+dot(495,123,58,'#ffe9aa80')+dot(495,123,41,'#ffcd60')+'</g>'+
    '<g class="tuft">'+cloud(103,185,1.04)+cloud(543,194,1.25)+cloud(323,143,.49)+'</g>')
 }
 function hills(){
  return cut(353,.64,190,'hills',path('M87 331Q117 168 232 206Q284 221 313 241Q440 126 571 231Q702 174 713 331Z','var(--ridge)')+
   path('M99 330Q207 204 338 280Q396 198 502 259Q641 210 700 305V357Z','var(--mount)')+
   repeat(22,i=>{
    const x=118+i*26,y=222+(i*17)%53+Math.abs(i-11)*3
    return rect(x,y,24,350-y,i%3?'var(--distant)':'var(--ridge)')+windows(2,4,x+5,y+8,9,13,4,6,i)
   })+pine(131,328,1.02)+pine(657,325,1.16,true)+pine(625,330,.92)+pine(160,325,.72))
 }
 function village(){
  return cut(367,.9,270,'village',path('M81 364Q115 253 258 297T471 302Q696 262 717 364Z','var(--fir)')+
    tree(219,334,.99,'var(--crown)')+pine(264,335,1.08)+clock()+house(360,351,1,34,'#fff0c3',dark,3)+
    house(431,353,.76,37,'#f2cf8f',roof,1)+hospital()+tree(605,355,.72,'var(--crown)')+
    house(191,354,1.19,43,'#ffdc90',roof,3)+house(263,364,.8,43,pale,roof,1)+pine(140,360,.88)+
    house(630,363,.85,45,pale,dark,4)+tree(670,363,1,'var(--crown)')+pine(118,366,1.17,true)+pine(686,368,1.18))
 }
 function rail(){
  const train=repeat(3,j=>g(88*j,0,1,rect(0,1,85,23,'#b94d35',5)+rect(1,3,83,14,'#fff1cd',3)+
   windows(6,1,6,6,13,0,9,7,0)+line('M3 20H82','#f5b84a',1.6)+dot(14,24,3,dark)+dot(72,24,3,dark)))
  return cut(418,1.15,380,'rail',
   path('M70 407Q129 340 292 358T686 355L733 414Q575 399 403 457Q246 406 70 407Z','var(--grass)')+
   path('M320 367Q475 389 364 412Q295 427 395 458Q478 432 588 420Q382 432 451 408Q519 374 387 367Z','var(--stream)')+
   line('M369 416h27m-44 8h19m19 6h45m-37 9h18m15-43h12','#fae0a4',2)+
   repeat(6,i=>g(154+i*82,0,1,path('M0 397V356H84V397H73C73 356 12 356 12 397Z','var(--bridge)')+line('M11 389C17 358 69 358 74 389','#ffc887',2)))+
   line('M136 355H665',dark,7)+line('M136 352H665','#ffd389',3)+
   '<defs><clipPath id="tracks"><path d="M119 317H678V352H119Z"/></clipPath></defs><g clip-path="url(#tracks)"><g class="train">'+train+'</g></g>'+
   line('M218 350v-51m-9 3h20m335 48v-51m-9 3h20M119 303Q188 314 218 303Q402 326 564 303Q639 313 680 303',dark,1.8))
 }
 function foreground(){
  const flower=(x,y,k)=>g(x,y,k,line('M0 0Q-1-11 4-17',dark,2)+dot(4,-18,6,'var(--flower)')+dot(4,-18,2,'#fff2be'))
  return cut(427,1.48,480,'grove',
   path('M67 412Q164 331 335 423Q207 396 67 412M481 422Q611 345 732 417Q609 404 481 422','var(--fir)')+
   tree(149,402,1.01,'var(--crown)')+pine(93,411,1.25)+pine(194,398,.62,true)+pine(648,405,.82,true)+tree(694,411,.84,'var(--crown)')+pine(720,416,.78)+
   repeat(12,i=>flower(i<6?118+i*19:545+(i-6)*22,407+(i*13)%7,.59+(i%3)*.2))+
   '<g class="festive">'+repeat(12,i=>dot(92+21*Math.sin(i*2.4)*(i/12+.15),305+i*7,3.6,i%2?'#ffcf67':'#e76942'))+star(93,267,1.55,'#ffd25d')+'</g>')
 }
 function art(){
  return '<div class="town opening" aria-hidden="true">'+base()+sky()+hills()+village()+rail()+foreground()+'</div>'
 }
 function season(){
  const t=document.querySelector('.town')
  if(!t)return
  t.onpointermove=e=>{
   if(e.pointerType!=='mouse'||book.quiet())return
   const b=t.getBoundingClientRect()
   t.style.setProperty('--mx',((e.clientX-b.x)/b.width-.5)*9+'px')
   t.style.setProperty('--my',((e.clientY-b.y)/b.height-.5)*6+'px')
  }
  t.onpointerleave=()=>{t.style.removeProperty('--mx');t.style.removeProperty('--my')}
 }
 function replay(){
  const t=document.querySelector('.town')
  if(t){t.classList.remove('opening');void t.offsetWidth;t.classList.add('opening')}
 }
 return {art,season,replay}
})()
