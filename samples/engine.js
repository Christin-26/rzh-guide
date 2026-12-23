// R's default Mersenne-Twister initialization and rejection sampling.
// The virtual population ordering, durations and critical values come from R.
function generator(seed){
 const mt=new Uint32Array(624)
 let k=624
 for(let j=-51;j<624;j++){seed=(Math.imul(69069,seed)+1)>>>0;if(j>=0)mt[j]=seed}
 function draw(){
  if(k===624){
   for(let i=0;i<624;i++){
    const y=(mt[i]&0x80000000)|(mt[(i+1)%624]&0x7fffffff)
    mt[i]=mt[(i+397)%624]^(y>>>1)^((y&1)?0x9908b0df:0)
   }
   k=0
  }
  let a=mt[k++];a^=a>>>11;a^=(a<<7)&0x9d2c5680;a^=(a<<15)&0xefc60000
  return (a^(a>>>18))>>>0
 }
 return {uniform:()=>draw()/4294967296,index(n,mask){let v;do v=(draw()>>>16)&mask;while(v>=n);return v}}
}
function compute({n,seed,q=30,level=95,day=20,nightRate=50,token},garden=false){
 const rng=generator(seed),d=q/100,M=n*1000,idx=new Uint16Array(M)
 const dayIDs=[],nightIDs=[],city=[],minutes=[]
 let ds=0,ns=0
 for(let i=0;i<1000;i++){
  const p=constants.perm[i],type=p<=700-day*7?0:p<=700?1:p<=1000-nightRate*3?2:3
  city.push(type)
  const v=type%2?constants.short[i]:constants.long[i]
  minutes.push(v)
  if(type>=2){nightIDs.push(i);ns+=v}else{dayIDs.push(i);ds+=v}
 }
 if(q===30)for(let j=0;j<M;j++)idx[j]=rng.index(1000,1023)
 else{
  const flags=new Uint8Array(M);let nightN=0
  for(let j=0;j<M;j++){flags[j]=+(rng.uniform()<d);nightN+=flags[j]}
  if(nightN)for(let j=0;j<M;j++)idx[j]=nightIDs[rng.index(300,511)]
  if(nightN<M)for(let j=0;j<M;j++){const u=dayIDs[rng.index(700,1023)];if(!flags[j])idx[j]=u}
 }
 const c=[90,95,99].indexOf(level),z=constants.z[c],crit=constants.t[[20,50,100,500,1000,2000].indexOf(n)][c]
 let out={token,truth:(ns+ds)/1000,rate:(day*7+nightRate*3)/1000,expected:((1-d)*day+d*nightRate)/100,z,crit,expMean:(1-d)*ds/700+d*ns/300}
 for(const field of 'raw lo hi night a b adj means daySum nightSum ml mh ma se'.split(' '))out[field]=[]
 let total=0
 if(garden)Object.assign(out,{city,minutes,ids:[],count:[],avg:[]})
 for(let r=0;r<1000;r++){
  let m=0,a=0,b=0,x=0,y=0,sq=0
  if(garden)out.ids.push([])
  for(let j=r;j<M;j+=1000){
   const i=idx[j],v=minutes[i],t=city[i]
   if(garden)out.ids[r].push(i)
   if(t>=2){m++;b+=t%2;y+=v}else{a+=t%2;x+=v}
   sq+=v*v
  }
  const p=(a+b)/n,u=(x+y)/n,se=Math.sqrt(Math.max(0,sq-(x+y)*u)/(n*(n-1)))
  const den=1+z*z/n,mid=(p+z*z/(2*n))/den,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den
  const values={raw:p,lo:mid-h,hi:mid+h,night:m,a,b,adj:m && m<n ? 0.7*a/(n-m)+.3*b/m:null,means:u,daySum:x,nightSum:y,ml:u-se*crit,mh:u+se*crit,ma:m && m<n ? 0.7*x/(n-m)+.3*y/m:null,se}
  for(const field in values)out[field].push(values[field])
  if(garden){total+=a+b;out.count.push(a+b);out.avg.push(total/n/(r+1))}
 }
 if(!garden)Object.assign(out,{idx,city,minutes})
 return out
}
