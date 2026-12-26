function saveFile(name,body,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}))
 a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function downloadStudy(kind){
 const green="#00796b",red="#bd4d24"
 const {n,seed,level,q,day,nightRate,r,B,raw,means,lo,hi,ml,mh,adj,ma,truth,rate,night,a,b,idx,city,minutes}=J
 const i=r-1
 const csv=(name,rows)=>saveFile(name,rows.map(row=>row.map(v=>v==null?'NA':v).join(',')).join('\r\n')+'\r\n','text/csv')
 if(kind==='people'){
  return csv('answers.csv',[['draw','id','night','minutes','short'],...Array.from({length:n},(_,k)=>{
   const id=idx[i+1000*k];return [k+1,id+1,city[id]>=2?'TRUE':'FALSE',minutes[id],city[id]%2]
  })])
 }
 if(kind==='csv'){
  const rows=['round,night_n,day_short,night_short,rate,rate_low,rate_high,rate_weighted,mean_min,mean_low,mean_high,mean_weighted,covered_rate,covered_mean'.split(',')]
  for(let j=0;j<B;j++)rows.push([j+1,night[j],a[j],b[j],raw[j],lo[j],hi[j],adj[j],means[j],ml[j],mh[j],ma[j],lo[j]<=rate&&hi[j]>=rate?'TRUE':'FALSE',ml[j]<=truth&&mh[j]>=truth?'TRUE':'FALSE'])
  return csv('samples.csv',rows)
 }
 if(kind==='code'){
  return saveFile('reproduce.R',rModel+'\n# 在空文件夹中运行。下方参数对应你在 R知 选择的调查。\nRNGkind("Mersenne-Twister","Inversion","Rejection")\n'+
   'd <- follow(n='+n+',seed='+seed+',q='+q/100+',level='+level/100+',day='+day/100+',nightRate='+nightRate/100+')\n'+
   'out <- records(d,'+B+')\nprint(out['+r+',])\nprint(colMeans(out[c("covered_rate","covered_mean")]))\nwrite.csv(out,"samples.csv",row.names=FALSE)\n','text/plain')
 }
 const T=isMean?truth:rate,x=isMean?means:raw,l=isMean?ml:lo,h=isMean?mh:hi,w=isMean?ma:adj
 const ids=[i,...Array.from({length:B},(_,j)=>j).filter(j=>j!==i)].slice(0,20)
 const min=Math.min(T,...ids.map(j=>l[j])),max=Math.max(T,...ids.map(j=>h[j]))
 const X=v=>max===min?339:60+558*(v-min)/(max-min)
 const height=ids.length*21+75, end=height-30
 const chart=svg(height,
  '<rect x="0" y="17" width="646" height="21" rx="5" fill="#eff4f1"/>'+
  text(26,12,'轮次',12)+text(Math.min(578,Math.max(117,X(T))),12,'真值 '+val(T),13)+
  ids.map((j,k)=>{
   const y=k*21+28,hit=l[j]<=T&&h[j]>=T
   return text(26,y+4,j+1,13)+line(X(l[j]),y,X(h[j]),y,hit?green:red,4)+
    (hit?`<circle cx="${X(x[j])}" cy="${y}" r="4"/>`:`<rect x="${X(x[j])-4}" y="${y-4}" width="8" height="8"/>`)
  }).join('')+line(X(T),16,X(T),end,'#213a49',1.5)+line(60,end,618,end,'#62756e')+
  text(82,end+18,val(min),13)+text(580,end+18,val(max),13))
 const body=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>样本之间 · R知实验报告</title>
 <style>
 *{box-sizing:border-box}
 html{color-scheme:light;background:#e9efe9;color:#18342d;font:16px/1.8 system-ui,sans-serif}
 body{margin:3.5% auto;max-width:880px;padding:4% clamp(16px,5vw,64px);background:#fffdf7;box-shadow:0 10px 34px #17382f18;border-top:5px solid #24534b}
 header{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;color:#386659}
 button{background:#24534b;color:white;border-radius:7px;padding:9px 13px;font:inherit;font-size:14px;border:0;cursor:pointer}
 h1,h2{font-family:"Songti SC",serif;line-height:1.3}h1{font-size:clamp(24px,4vw,35px)}h2{font-size:21px;border-bottom:1px solid #31544840;padding-bottom:8px;margin:28px 0 13px;break-after:avoid}
 b,h2{color:#175c50}td,th{padding:6px 2px;text-align:left;border-bottom:1px solid #24534b20}td{text-align:right;font-variant-numeric:tabular-nums}table{width:100%;border-collapse:collapse}
 figure,table,section{break-inside:avoid}figure{margin:24px 0 14px;padding:14px 0}svg{width:100%;display:block;fill:#18342d}figcaption,small{display:block;font-size:14px;color:#4a5953}
 section{background:#eaf4ef;padding:14px 18px;border-left:4px solid #24534b}small{border-top:1px solid #24534b50;padding-top:14px}
 @media print{button{display:none}html,body{background:white;box-shadow:none;padding:0;margin:0;font-size:11pt}body{max-width:none}figure{margin:16px auto}svg{max-height:100mm}section{padding-block:6px}}
 </style>
 <header><strong>R知　/　样本之间　·　实验报告</strong><button onclick="print()">打印或保存为 PDF</button></header>
 <h1>社区居民${isMean?'平均睡眠时长':'睡眠不足率'}调查</h1>
 <section>第 ${r} 轮 · ${n} 份答卷，夜班 ${night[i]} 份。<b>${val(x[i])}，${delta(x[i]-T)}。</b><br>${level}% 区间为 ${val(l[i])} 至 ${val(h[i])}，${l[i]<=T&&h[i]>=T?'包含':'未包含'}总体真值。${w[i]==null?'本轮只有一个班次的答卷，无法按班次加权。':'按班次加权后为 '+val(w[i])+'。'}</section>
 <h2>调查设计</h2>虚拟社区中非夜班 700 人、夜班 300 人，平均每晚睡眠不足 420 分钟的比例分别为 ${day}% 和 ${nightRate}%。组内独立有放回抽样，来自夜班组的概率为 ${q}%。重复 ${B} 轮，随机种子 ${seed}。
 <h2>重复调查</h2>${$id('viz').querySelector('table').outerHTML}
 <figure><b>各轮${isMean?'样本均数':'样本率'}与 ${level}% 置信区间</b>${chart}<figcaption>第一行为选中的第 ${r} 轮，共展示 ${ids.length} 轮。竖线是总体真值。绿色实线上的圆点表示该轮估计值，若区间没有覆盖真值，就用橙线和方点标出。</figcaption></figure>
 <h2>结果解读</h2>按当前规则反复招募，估计的理论期望为 ${val(isMean?J.expMean:J.expected)}。单轮误差受抽样波动影响，不能用它代替长期偏倚。${B<30?'当前轮次较少，建议增加轮数再评价覆盖率。':''}
 <p>${isMean?'均数采用 t 区间，非正态总体下为近似方法。':'比例采用 Wilson 区间。'}区间针对原始估计。平均误差仅使用两组都有答卷的轮次。后分层按 70% 和 30% 加权，依赖组内代表性。</p>
 <small>模拟数据，仅供教学。概念参考《卫生统计学》第八版第五、六章及《流行病学》第八版第四章第四节。可用配套 R 脚本复算。</small></html>`
 saveFile('report.html',body,'text/html')
}

const rModel="# 每次独立抽取一名虚拟在职居民。q 是答卷来自夜班组的概率。\n# 组内参与和结局独立，目标人群中夜班比例固定为 30%。\npct <- function(x) sprintf(\"%.1f%%\",100*x)\nsimulate_survey <- function(n=100, q=.3, B=1000, seed=42, day=.2, night=.5){\n  stopifnot(n>=20,n<=2000,B>=1,B<=10000,q>=0,q<=1,all(c(day,night)>=0 & c(day,night)<=1))\n  set.seed(seed)\n  truth <- .7*day + .3*night\n  # 首次调查保留逐人记录。后续只生成计数，避免创建几百万行数据。\n  shift <- runif(n)<q\n  short <- runif(n)<ifelse(shift,night,day)\n  m <- c(sum(shift), rbinom(B-1,n,q))\n  a <- c(sum(short & !shift),rbinom(B-1,n-m[-1],day))\n  b <- c(sum(short & shift),rbinom(B-1,m[-1],night))\n  p <- (a+b)/n\n  # 同一批答卷，分别计算原始比例及后分层估计。空组不能用零替代。\n  w <- ifelse(m==0 | m==n,NA_real_,.7*a/(n-m)+.3*b/m)\n  # Wilson 95% 区间只用于原始比例，检验它对目标总体的覆盖。\n  z <- qnorm(.975)\n  center <- (p+z^2/(2*n))/(1+z^2/n)\n  half <- z*sqrt(p*(1-p)/n+z^2/(4*n^2))/(1+z^2/n)\n  results <- data.frame(trial=seq_len(B),night_n=m,day_short=a,night_short=b,\n                        raw=p,adjusted=w,lower=center-half,upper=center+half)\n  results$covered <- results$lower<=truth & results$upper>=truth\n  stats <- function(x){\n    x <- x[is.finite(x)]\n    if(!length(x)) return(rep(NA_real_,4))\n    c(mean(x),mean(x)-truth,sd(x),sqrt(mean((x-truth)^2)))\n  }\n  tab <- rbind(raw=stats(p),adjusted=stats(w))\n  colnames(tab) <- c(\"mean\",\"bias\",\"sd\",\"rmse\")\n  list(n=n,q=q,B=B,seed=seed,day=day,night=night,truth=truth,\n       expected=(1-q)*day+q*night,people=as.integer(shift)*2L+as.integer(short),\n       results=results,metrics=tab,coverage=mean(results$covered))\n}\n\n# 抽样花园：1000 位居民中非夜班 700 人、夜班 300 人。\n# 编码 0/1 为非夜班，2/3 为夜班；奇数为睡眠不足。\ngarden <- function(n=20L, seed=14L,day=.2,night=.5){\n  stopifnot(n %in% c(20,50,100,500,1000,2000),length(n)==1)\n  set.seed(71)\n  city <- sample(rep(0:3,round(c(700*(1-day),700*day,300*(1-night),300*night))))\n  set.seed(seed)\n  id <- matrix(sample.int(length(city),n*1000,replace=TRUE),nrow=1000)\n  count <- rowSums(matrix(city[id] %% 2,nrow=1000))\n  list(city=city,ids=id-1L,count=count,avg=cumsum(count)/seq_along(count)/n)\n}\n\n# 每个编号对应固定的睡眠时长（分钟），短睡眠严格小于 420 分钟。\nsleep_minutes <- function(city){\n  set.seed(202603)\n  ifelse(city%%2==1,sample(300:419,1000,TRUE),sample(420:540,1000,TRUE))\n}\n\n# 以花园种子重建完全相同的编号矩阵；偏招时另生成一套调查。\nfollow <- function(n,seed,q=.30,level=.95,day=.2,nightRate=.5){\n  stopifnot(q>=0,q<=1,level %in% c(.90,.95,.99))\n  g <- garden(n,seed,day,nightRate)\n  ids <- g$ids+1L\n  if(q!=.30){\n    set.seed(seed)\n    night <- runif(length(ids))<q\n    ids[] <- ifelse(night,sample(which(g$city>=2),length(ids),TRUE),\n                     sample(which(g$city<2),length(ids),TRUE))\n  }\n  type <- matrix(g$city[ids],ncol=n)\n  short <- type%%2\n  m <- rowSums(type>=2)\n  b <- rowSums(short*(type>=2))\n  a <- rowSums(short)-b\n  p <- (a+b)/n\n  z <- qnorm((1+level)/2)\n  center <- (p+z^2/(2*n))/(1+z^2/n)\n  half <- z*sqrt(p*(1-p)/n+z^2/(4*n^2))/(1+z^2/n)\n  adj <- ifelse(m==0|m==n,NA_real_,.7*a/(n-m)+.3*b/m)\n  minutes <- sleep_minutes(g$city)\n  x <- matrix(minutes[ids],ncol=n)\n  mu <- rowMeans(x)\n  # 每轮独立有放回抽样。样本标准差除以根号 n 得均数的标准误。\n  se <- sqrt(rowSums((x-mu)^2)/(n*(n-1)))\n  margin <- qt((1+level)/2,n-1)*se\n  days <- rowSums(x*(type<2))\n  nights <- rowSums(x*(type>=2))\n  weighted <- ifelse(m==0|m==n,NA_real_,.7*days/(n-m)+.3*nights/m)\n  list(ids=ids-1L,raw=p,lo=center-half,hi=center+half,night=m,a=a,b=b,adj=adj,\n       means=mu,truth=mean(minutes),rate=mean(g$city%%2),daySum=days,nightSum=nights,\n       ml=mu-margin,mh=mu+margin,ma=weighted,se=se,crit=qt((1+level)/2,n-1),\n       expected=(1-q)*day+q*nightRate,z=z,\n       expMean=(1-q)*mean(minutes[g$city<2])+q*mean(minutes[g$city>=2]))\n}\n\n# 导出所选轮次范围内的两项指标，单位为分钟与 0 至 1 的比例。\nrecords <- function(d,B){\n  data.frame(round=seq_along(d$raw),night_n=d$night,day_short=d$a,night_short=d$b,\n             rate=d$raw,rate_low=d$lo,rate_high=d$hi,rate_weighted=d$adj,\n             mean_min=d$means,mean_low=d$ml,mean_high=d$mh,mean_weighted=d$ma,\n             covered_rate=d$lo<=d$rate & d$hi>=d$rate,\n             covered_mean=d$ml<=d$truth & d$mh>=d$truth)[seq_len(B),]\n}\n"
