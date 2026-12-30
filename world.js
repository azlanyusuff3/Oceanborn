const islands=[['Port Azure',550,1450],['Skull Island',1980,720],['Emerald Island',1380,2380],['Storm Island',3320,2110],['Dragon Isle',4250,750]].map(([name,x,y],i)=>({name,x,y,i}))
const crews=['Navigator','Gunner','Doctor','Swordsman','Shipwright'],bonus=['Laju +20%','Muat meriam 30% cepat','Pulih HP luar perang','Damage +25%','HP maksimum +80'],hulls=['Fishing Boat','Sloop','Brigantine'],powers=['Fireball','Inferno','Ice Spear','Frozen Sea','Chain Lightning','Thunderstorm'],colors=['#ff8a44','#ffda58','#67dfff','#bfffff','#55edff','#deafff'],key='oceanborn.v2'
let p,en,shots,effects,loot,cd,held={},joy,mode='title',target=2,auto=false,toast='',until=0,keys={},weather=0,serial=0,storageOK=true
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(a,l,h)=>Math.max(l,Math.min(a,h)),has=i=>p.crew.includes(i),maxHP=()=>200+p.ship*110+p.up[2]*55+80*has(4),boss=()=>en.find(a=>a.boss),near=()=>islands.find(a=>D(a,p)<238),stormy=()=>weather?weather===2:D(p,islands[3])<650||p.t%130>100
function tell(s){toast=s;until=p.t+2.4}
function panel(s){mode=s;held={};joy=null;keys={}}
function save(){try{localStorage.setItem(key,JSON.stringify({p,en,loot,target,cd}))}catch{storageOK=false}}
function load(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function spawn(x,y,hp,boss=false){en.push({x,y,hp,max:hp,boss,delay:2,ice:0,burn:0,phase:++serial,home:{x,y},attack:0})}
function start(old){
shots=[];effects=[];auto=false;weather=0;panel('play')
until=0;toast='';serial=0;if(old){({p,en,loot,target,cd}=old);return}
p={x:740,y:1510,hp:200,ship:0,up:[0,0,0],crew:[],gold:90,paint:0,t:0,rel:[false,false,false],element:0,kills:0,win:false,dir:1,combat:-20,treasure:false}
target=2;cd=Array(7).fill(0);loot=[];en=[]
for(let a of islands)for(let i=0;i<(a.i===0?1:3);i++){let angle=i*2.1+.42;spawn(a.x+Math.cos(angle)*520,a.y+Math.sin(angle)*510,80+a.i*32)}
spawn(3960,820,1350,true);save()
}
function trade(cost,fn){if(p.gold<cost)return tell('Gold tak cukup');p.gold-=cost;fn();save()}
function dock(a){
auto=false
if(a.i===0){panel('port');return}
if(a.i===4){tell(p.win?'Kraken ditewaskan!':'Cari Kraken di barat pulau');return}
let i=a.i-1
if(p.rel[i])return tell('Relik sudah diambil')
if(en.some(b=>!b.dead&&D(b.home,a)<600))return tell('Hapuskan pengawal pulau dahulu')
p.rel[i]=true;p.element=i;p.gold+=i===1?320:150;p.hp=maxHP();p.treasure=p.rel[1]
target=[2,1,3,4].find(j=>!p.rel[j-1])||4
tell('Relik '+['Api','Ais','Petir'][i]+'  +'+(i===1?320:150)+' G');save()
}
function fx(a,kind,time,color,text='',r=0,b=null){effects.push({x:a.x,y:a.y,kind,l:time,total:time,color,text,r,b})}
function hit(a,d){
if(a.dead)return
a.hp-=d;p.combat=p.t;fx(a,'text',.7,a===p?'#ff876a':'#fff18a','−'+Math.ceil(d))
if(a.hp>0||a===p)return
a.dead=true;a.sink=1.35;fx(a,'boom',1,'orange')
if(a.boss){p.win=true;p.gold+=1000;auto=false;panel('victory');save()}
else{loot.push({x:a.x,y:a.y,gold:70+Math.floor(Math.random()*41)});p.kills++;a.respawn=p.t+130}
}
function cast(i){
if(cd[i]>0||mode!=='play'||(i<6&&!p.rel[i>>1]))return
let list=en.filter(a=>!a.dead&&D(a,p)<465).sort((a,b)=>D(a,p)-D(b,p))
if(!list.length)return
cd[i]=[3,10,3,11,5,13,has(1)?.68:1][i]
let a=list[0],mul=has(3)?1.25:1
if(i===6||i===0||i===2){
let n=i===6?3:1
for(let j=0;j<n;j++){let angle=Math.atan2(a.y-p.y,a.x-p.x)+(j-(n-1)/2)*.055
shots.push({x:p.x,y:p.y,vx:Math.cos(angle)*480,vy:Math.sin(angle)*480,i,l:1.2,d:mul*(i===6?9+4*p.up[0]+3*p.ship:48)})}
return}
let prev=p
if(i!==4)fx(p,'ring',.7,colors[i],'',465)
for(let b of list){
if(i===1)b.burn=5
if(i===3)b.ice=b.boss?1.8:5
if(i>=4){fx(i===4?prev:{x:b.x,y:b.y-450},'zap',.52,colors[i],'',0,b);prev=b}
hit(b,mul*(i===5?95:40))}
}
function step(dt){
p.t+=dt;cd=cd.map(v=>Math.max(0,v-dt))
let x=joy?.x||(+!!keys.d-!!keys.a),y=joy?.y||(+!!keys.s-!!keys.w),a=islands[target]
if(x||y)auto=false
if(auto){if(D(a,p)<205){auto=false;tell('Destinasi dicapai')}else{x=a.x-p.x;y=a.y-p.y}}
let v=(125+p.ship*17+p.up[1]*14)*(has(0)?1.2:1)/Math.max(1,Math.hypot(x,y))
p.moving=!!(x||y);if(x)p.dir=Math.sign(x);p.x+=x*v*dt;p.y+=y*v*dt
if(has(2)&&p.t-p.combat>6)p.hp=Math.min(maxHP(),p.hp+dt*5)
for(let i of Object.values(held))cast(i)
for(let b of en){
if(b.dead){b.sink-=dt;if(!b.boss&&p.t>b.respawn&&D(b.home,p)>1000){Object.assign(b,b.home,{dead:false,hp:b.max,delay:2,burn:0,ice:0})}continue}
b.burn-=dt;b.ice-=dt
if(b.burn>0&&Math.floor(b.burn)!==Math.floor(b.burn+dt)){hit(b,10);if(b.dead)continue}
if(b.ice>0)continue
let d=D(p,b)||1,alert=(islands.some(z=>D(z,p)<260&&D(z,b.home)<600))||d<535||(d<710&&b.hp<b.max),ang=p.t*.32+b.phase
let tx=alert?p.x:b.home.x+Math.cos(ang)*100,ty=alert?p.y:b.home.y+Math.sin(ang)*100
let dir=Math.atan2(ty-b.y,tx-b.x)+(alert&&d<235?1.85:0),speed=alert?(b.boss?64:83):31
b.x+=Math.cos(dir)*speed*dt;b.y+=Math.sin(dir)*speed*dt;b.dir=Math.cos(dir)>0?1:-1
if(alert&&d<480&&(b.delay-=dt)<=0){
b.delay=b.boss?2.4:3.6
if(b.boss){let k=['tentacle','vortex','ink'][b.attack++%3];fx(p,k,1.6,'#ff6251','',k==='vortex'?126:87);tell({tentacle:'Tentakel!',vortex:'Pusaran!',ink:'Dakwat!'}[k])}
else shots.push({x:b.x,y:b.y,vx:(p.x-b.x)/d*170,vy:(p.y-b.y)/d*170,l:4,i:-1,d:14})
}}
for(let s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt
for(let b of s.i<0?[p]:en)if(!b.dead&&D(s,b)<(b.boss?75:36)){if(s.i===0)b.burn=3;if(s.i===2)b.ice=2;hit(b,s.d);s.l=0;break}}
shots=shots.filter(s=>s.l>0)
for(let f of effects){
f.l-=dt
if(f.kind==='vortex'&&D(p,f)<160){p.x+=(f.x-p.x)*dt*.9;p.y+=(f.y-p.y)*dt*.9}
if(f.l<=0&&['ink','tentacle','vortex'].includes(f.kind)){fx(f,'ring',.45,'#ff6339','',f.r);if(D(p,f)<f.r){hit(p,49);if(f.kind==='ink')p.ink=p.t+4}}}
effects=effects.filter(f=>f.l>0)
for(let b of [p,...en]){for(let z of islands){let d=D(z,b)||1;if(d<130){b.x=z.x+(b.x-z.x)*130/d;b.y=z.y+(b.y-z.y)*130/d}}
b.x=clamp(b.x,50,4750);b.y=clamp(b.y,50,2950)}
loot=loot.filter(l=>{if(D(p,l)<125){p.gold+=l.gold;p.hp=Math.min(maxHP(),p.hp+15);tell('+'+l.gold+' G  •  +15 HP');return false}return true})
if(p.hp<=0){p.x=740;p.y=1510;p.hp=maxHP();p.gold=Math.floor(p.gold*.9);p.ink=0;auto=false;shots=[];effects=[];panel('lost');save()}
if(Math.floor(p.t/3)!==Math.floor((p.t-dt)/3))save()
}
