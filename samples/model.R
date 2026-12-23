# 每次独立抽取一名虚拟在职居民。q 是答卷来自夜班组的概率。
# 组内参与和结局独立，目标人群中夜班比例固定为 30%。
pct <- function(x) sprintf("%.1f%%",100*x)
simulate_survey <- function(n=100, q=.3, B=1000, seed=42, day=.2, night=.5){
  stopifnot(n>=20,n<=2000,B>=1,B<=10000,q>=0,q<=1,all(c(day,night)>=0 & c(day,night)<=1))
  set.seed(seed)
  truth <- .7*day + .3*night
  # 首次调查保留逐人记录。后续只生成计数，避免创建几百万行数据。
  shift <- runif(n)<q
  short <- runif(n)<ifelse(shift,night,day)
  m <- c(sum(shift), rbinom(B-1,n,q))
  a <- c(sum(short & !shift),rbinom(B-1,n-m[-1],day))
  b <- c(sum(short & shift),rbinom(B-1,m[-1],night))
  p <- (a+b)/n
  # 同一批答卷，分别计算原始比例及后分层估计。空组不能用零替代。
  w <- ifelse(m==0 | m==n,NA_real_,.7*a/(n-m)+.3*b/m)
  # Wilson 95% 区间只用于原始比例，检验它对目标总体的覆盖。
  z <- qnorm(.975)
  center <- (p+z^2/(2*n))/(1+z^2/n)
  half <- z*sqrt(p*(1-p)/n+z^2/(4*n^2))/(1+z^2/n)
  results <- data.frame(trial=seq_len(B),night_n=m,day_short=a,night_short=b,
                        raw=p,adjusted=w,lower=center-half,upper=center+half)
  results$covered <- results$lower<=truth & results$upper>=truth
  stats <- function(x){
    x <- x[is.finite(x)]
    if(!length(x)) return(rep(NA_real_,4))
    c(mean(x),mean(x)-truth,sd(x),sqrt(mean((x-truth)^2)))
  }
  tab <- rbind(raw=stats(p),adjusted=stats(w))
  colnames(tab) <- c("mean","bias","sd","rmse")
  list(n=n,q=q,B=B,seed=seed,day=day,night=night,truth=truth,
       expected=(1-q)*day+q*night,people=as.integer(shift)*2L+as.integer(short),
       results=results,metrics=tab,coverage=mean(results$covered))
}

# 抽样花园：1000 位居民中非夜班 700 人、夜班 300 人。
# 编码 0/1 为非夜班，2/3 为夜班；奇数为睡眠不足。
garden <- function(n=20L, seed=14L,day=.2,night=.5){
  stopifnot(n %in% c(20,50,100,500,1000,2000),length(n)==1)
  set.seed(71)
  city <- sample(rep(0:3,round(c(700*(1-day),700*day,300*(1-night),300*night))))
  set.seed(seed)
  id <- matrix(sample.int(length(city),n*1000,replace=TRUE),nrow=1000)
  count <- rowSums(matrix(city[id] %% 2,nrow=1000))
  list(city=city,ids=id-1L,count=count,avg=cumsum(count)/seq_along(count)/n)
}

# 每个编号对应固定的睡眠时长（分钟），短睡眠严格小于 420 分钟。
sleep_minutes <- function(city){
  set.seed(202603)
  ifelse(city%%2==1,sample(300:419,1000,TRUE),sample(420:540,1000,TRUE))
}

# 以花园种子重建完全相同的编号矩阵；偏招时另生成一套调查。
follow <- function(n,seed,q=.30,level=.95,day=.2,nightRate=.5){
  stopifnot(q>=0,q<=1,level %in% c(.90,.95,.99))
  g <- garden(n,seed,day,nightRate)
  ids <- g$ids+1L
  if(q!=.30){
    set.seed(seed)
    night <- runif(length(ids))<q
    ids[] <- ifelse(night,sample(which(g$city>=2),length(ids),TRUE),
                     sample(which(g$city<2),length(ids),TRUE))
  }
  type <- matrix(g$city[ids],ncol=n)
  short <- type%%2
  m <- rowSums(type>=2)
  b <- rowSums(short*(type>=2))
  a <- rowSums(short)-b
  p <- (a+b)/n
  z <- qnorm((1+level)/2)
  center <- (p+z^2/(2*n))/(1+z^2/n)
  half <- z*sqrt(p*(1-p)/n+z^2/(4*n^2))/(1+z^2/n)
  adj <- ifelse(m==0|m==n,NA_real_,.7*a/(n-m)+.3*b/m)
  minutes <- sleep_minutes(g$city)
  x <- matrix(minutes[ids],ncol=n)
  mu <- rowMeans(x)
  # 每轮独立有放回抽样。样本标准差除以根号 n 得均数的标准误。
  se <- sqrt(rowSums((x-mu)^2)/(n*(n-1)))
  margin <- qt((1+level)/2,n-1)*se
  days <- rowSums(x*(type<2))
  nights <- rowSums(x*(type>=2))
  weighted <- ifelse(m==0|m==n,NA_real_,.7*days/(n-m)+.3*nights/m)
  list(ids=ids-1L,raw=p,lo=center-half,hi=center+half,night=m,a=a,b=b,adj=adj,
       means=mu,truth=mean(minutes),rate=mean(g$city%%2),daySum=days,nightSum=nights,
       ml=mu-margin,mh=mu+margin,ma=weighted,se=se,crit=qt((1+level)/2,n-1),
       expected=(1-q)*day+q*nightRate,z=z,
       expMean=(1-q)*mean(minutes[g$city<2])+q*mean(minutes[g$city>=2]))
}

# 导出所选轮次范围内的两项指标，单位为分钟与 0 至 1 的比例。
records <- function(d,B){
  data.frame(round=seq_along(d$raw),night_n=d$night,day_short=d$a,night_short=d$b,
             rate=d$raw,rate_low=d$lo,rate_high=d$hi,rate_weighted=d$adj,
             mean_min=d$means,mean_low=d$ml,mean_high=d$mh,mean_weighted=d$ma,
             covered_rate=d$lo<=d$rate & d$hi>=d$rate,
             covered_mean=d$ml<=d$truth & d$mh>=d$truth)[seq_len(B),]
}
