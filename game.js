const fleet=new Image;fleet.src='art/references/fleet.png'
const g=c.getContext('2d'),art=new Image,night=new Image,W=960,H=480,R=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),gold='#ffdb83'
function box(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h)}
function disk(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function label(s,x,y,n=18,k='white'){g.font='bold '+n+'px monospace';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#071730';g.strokeText(s,x,y);g.fillStyle=k;g.fillText(s,x,y)}
function line(x,y,X,Y,k,w){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function sprite(x,y,w,h,poly,img=art){
let b=document.createElement('canvas');b.width=w;b.height=h;let a=b.getContext('2d')
if(poly){a.beginPath();if(poly===1)a.arc(w/2,h/2,w/2,0,7);else for(let i=0;i<poly.length;i+=2)a.lineTo(poly[i]-x,poly[i+1]-y);a.clip()}
a.drawImage(img,-x,-y);return b}
let ship,foe,isle,sea,storm,icons,portrait
function setup(){
ship=sprite(357,280,428,464,[361,575,383,562,384,531,419,514,400,500,440,424,445,366,433,340,501,340,498,291,515,289,521,308,581,313,516,334,517,358,604,353,604,369,556,467,528,491,580,475,625,380,621,347,660,354,658,308,732,332,687,351,758,363,751,387,709,485,698,508,665,511,671,537,698,543,767,519,781,536,727,602,706,665,640,700,490,740,434,727,401,673,369,637])
foe=sprite(840,333,130,92,[843,378,865,382,875,352,886,353,889,334,907,336,902,350,917,349,925,339,942,342,946,360,964,363,956,391,897,420,867,415,853,404],fleet)
isle=sprite(0,0,420,466,[0,0,417,0,390,216,334,235,300,310,202,376,80,451,0,464,0,158,393,158,393,8,0,8])
sea=sprite(568,12,192,200);storm=sprite(861,736,153,155,null,night)
icons=[sprite(1452,700,185,185,1),sprite(1326,656,107,107,1),sprite(1065,461,87,87,1)]
for(let b of [ship,foe,isle]){let ctx=b.getContext("2d"),im=ctx.getImageData(0,0,b.width,b.height),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]+34&&d[i+2]>d[i]+42&&d[i+2]>d[i+1]*.85)d[i+3]=0;ctx.putImageData(im,0,0)}
portrait=sprite(10,12,146,146)
reset();requestAnimationFrame(frame)}
let p,en,shots,fx,cd,t,state='ready',rain,zoom,held={},joy,keys={},last=0,clock=0
function reset(){p={x:315,y:276,hp:240,dir:1};en=[[650,205],[727,97],[562,396]].map(([x,y],i)=>({x,y,hp:120,dir:-1,reload:3+i*1.5,ice:0,burn:0}));shots=[];fx=[];cd=[0,0,0,0];t=0;rain=false;zoom=1;held={};joy=null}
let btn=[[834,374,52],[720,391,36],[744,292,35],[842,257,35]],reload=[1,6,4,5]
function hit(a,d){if(a.hp<=0)return;a.hp-=d;fx.push({x:a.x,y:a.y,d,l:.65});if(a.hp<=0)a.sink=1.5}
function fire(a,b,i){
let d=dist(a,b)||1
for(let j=i===0?-1:0;j<=(i===0?1:0);j++){let v=i<0?147:375;shots.push({x:a.x,y:a.y+j*12,vx:(b.x-a.x)*v/d,vy:(b.y-a.y)*v/d,i,l:4})}}
function use(i){
if(cd[i]>0)return
let targets=en.filter(a=>a.hp>0).sort((a,b)=>dist(a,p)-dist(b,p));if(!targets.length)return
cd[i]=reload[i]
if(i===1){let a=p;for(let b of targets){fx.push({a,b,l:.46});hit(b,32);a=b}}
else fire(p,targets[0],i)}
function clamp(n,l,h){return Math.max(l,Math.min(h,n))}
function step(dt){
t+=dt;let x=joy?.x||(+!!keys.d-!!keys.a),y=joy?.y||(+!!keys.s-!!keys.w),m=Math.max(1,Math.hypot(x,y))
p.x=clamp(p.x+x*dt*178/m,82,885);p.y=clamp(p.y+y*dt*178/m,80,423)
if(p.x<180&&p.y<200-p.x*.45)p.y=200-p.x*.45
if(x)p.dir=Math.sign(x);p.move=!!(x||y)
zoom+=((p.move?.84:1)-zoom)*dt*3
cd=cd.map(v=>Math.max(0,v-dt));for(let i of Object.values(held))use(i)
for(let a of en){
if(a.hp<=0){a.sink=Math.max(0,a.sink-dt);continue}
a.ice-=dt;a.burn-=dt;if(a.burn>0) {a.hp-=dt*7;if(a.hp<=0)a.sink=1.5}
if(a.ice>0)continue
let d=dist(p,a)||1,v=(d>300?38:d<200?-38:0),X=(p.x-a.x)/d,Y=(p.y-a.y)/d
a.dir=X<0?-1:1;a.x+=dt*(X*v-Y*25);a.y+=dt*(Y*v+X*25)
for(let b of en)if(a!==b&&b.hp>0&&dist(a,b)<140){a.x+=(a.x-b.x)*dt;a.y+=(a.y-b.y)*dt}
a.x=clamp(a.x,190,755);a.y=clamp(a.y,85,405)
if((a.reload-=dt)<0){fire(a,p,-1);a.reload=3.7}}
for(let s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt
for(let a of s.i<0?[p]:en)if(a.hp>0&&dist(s,a)<(a===p?51:44)){
hit(a,s.i<0?16:s.i===2?34:s.i===3?24:11);if(s.i===2)a.burn=3;if(s.i===3)a.ice=3;s.l=0;break}}
shots=shots.filter(s=>s.l>0);fx=fx.filter(f=>(f.l-=dt)>0)
if(p.hp<=0)state='Kapal tenggelam';else if(en.every(a=>a.hp<=0&&!a.sink))state='Teluk ditawan!'
}
function draw(){
g.imageSmoothingEnabled=false
g.save();g.translate(480,240);g.scale(zoom,zoom);g.translate(-480,-240)
let tile=rain?storm:sea
for(let j=-1;j<5;j++)for(let i=-2;i<8;i++)g.drawImage(tile,i*180+Math.floor(clock*9)%180,j*180,181,181)
g.drawImage(isle,-10,-92,235,261)
for(let i=0;i<110;i++)box((i*137+clock*18)%1100-70,i*79%580-50,7,2,'#ffffff40')
for(let a of [...en,p]){
let hero=a===p,h=hero?160:78,w=hero?148:110
if(!hero&&a.hp<=0&&!a.sink)continue
g.save();g.translate(a.x,a.y+Math.sin(clock*3+a.x*.01)*3);g.scale(a.dir,1)
if(a.sink){g.globalAlpha=a.sink/1.5;g.rotate(1.5-a.sink);g.translate(0,50*(1.5-a.sink))}
for(let i=0;i<24;i++){let u=(i/24+clock*.75)%1;box(-w*.23-u*90,h*.38+u*26+Math.sin(i*9)*9,9,3,'#dbffff90')}
if(a.ice>0)disk(0,10,66,'#afffffaa')
g.drawImage(hero?ship:foe,-w/2,-h/2,w,h)
if(a.burn>0||a.sink)for(let i=0;i<7;i++)g.drawImage(icons[2],-45+i*9,-20-R()*18,37,48)
g.restore()
if(!hero&&a.hp>0){box(a.x-38,a.y-55,76,10,'#200e21');box(a.x-36,a.y-53,72*a.hp/120,6,a.ice>0?'cyan':'#ff4237')}}
for(let s of shots){line(s.x,s.y,s.x-s.vx*.066,s.y-s.vy*.066,'#fff9',3);disk(s.x,s.y,7,'#111630');disk(s.x-1,s.y-1,5,s.i===2?'orange':s.i===3?'cyan':'#778198');disk(s.x-2,s.y-2,2,'white')}
for(let f of fx)if(f.a){
let {a,b}=f,x=a.x,y=a.y
for(let j=1;j<=15;j++){let X=a.x+(b.x-a.x)*j/15+R()*16-8,Y=a.y+(b.y-a.y)*j/15+R()*18-9
for(let [w,k] of [[16,'#007fff66'],[8,'cyan'],[4,'white']])line(x,y,X,Y,k,w);x=X;y=Y}}
else{if(f.l>.35)g.drawImage(icons[2],f.x-30,f.y-30,60,60);label('-'+f.d,f.x+f.l*37,f.y-82+f.l*65,22,'#ff8259')}
g.restore()
if(rain){box(0,0,W,H,'#00155f32');for(let i=0;i<195;i++){let x=((i*97-clock*160)%990+990)%990,y=(i*73+clock*350)%510;line(x,y,x-6,y+16,'#b0dbff77',2)}}
box(53,19,170,50,gold);box(55,21,166,46,'#101c37');box(99,30,113*Math.max(0,p.hp)/240,11,'#9bee45');box(99,48,113*(1-cd[1]/6),10,'cyan');g.drawImage(portrait,27,13,63,63)
for(let [x,s] of [[256,rain?'☀':'☂'],[307,'Ⅱ']]){disk(x,43,22,gold);disk(x,43,20,'#10213e');label(s,x,50,21)}
disk(862,67,56,gold);disk(862,67,53,'#072344');disk(862,67,49,'#007a91')
for(let a of [...en,p])if(a.hp>0){disk(819+a.x*.09,43+a.y*.1,6,'#122030');disk(819+a.x*.09,43+a.y*.1,4,a===p?'#aaff46':'#ff493f')}
disk(126,365,67,'#defaff77');disk(126,365,63,'#10334d77');disk(126+42*(joy?.x||0),365+42*(joy?.y||0),29,'#ffffffa0')
btn.forEach(([x,y,r],i)=>{disk(x,y,r+2,'#120e20');disk(x,y,r,gold);disk(x,y,r-5,'#281933')
if(i<2)g.drawImage(icons[i],x-r,y-r,r*2,r*2)
if(i===2)g.drawImage(icons[2],x-24,y-24,48,48)
if(i===3)label('❄',x,y+13,39,'cyan')
if(cd[i]>0){disk(x,y,r,'#021128aa');label(Math.ceil(cd[i]),x,y+8,24)}})
if(state!=='play'){
let start=state==='ready'
box(0,0,W,H,'#02132842')
label(start?'OCEANBORN':state==='pause'?'Rehat':state,480,165,48,gold)
label(start?'TELUK KARANG  •  Tewaskan 3 kapal':state==='pause'?'☂  Tukar cuaca   •   Ⅱ  Jeda':'Masa  '+t.toFixed(1)+' s',480,202,18)
box(363,233,234,58,'#161426');box(367,237,226,50,gold);box(370,240,220,44,'#124755')
label(start?'MULA ▶':state==='pause'?'SAMBUNG ▶':'MAIN LAGI',480,269,22)
label('Tahan meriam untuk auto-aim',480,330,17)
label('Petir berantai • Api • Ais',480,357,16,gold)}
}
function frame(now){let dt=Math.min(.04,(now-last)/1000);last=now;clock+=dt;if(state==='play')step(dt);draw();requestAnimationFrame(frame)}
function point(e){let b=c.getBoundingClientRect();return {x:(e.clientX-b.left)*960/b.width,y:(e.clientY-b.top)*480/b.height}}
function move(e){if(joy?.id!==e.pointerId)return;let {x,y}=point(e),m=Math.max(45,Math.hypot(x-126,y-365));joy.x=(x-126)/m;joy.y=(y-365)/m}
c.onpointerdown=e=>{e.preventDefault();let {x,y}=point(e);c.setPointerCapture(e.pointerId)
if(state!=='play'){if(Math.abs(x-480)<145&&Math.abs(y-262)<48){if(state!=='pause')reset();state='play'}return}
if(y<85&&x>228&&x<336){if(x<282)rain=!rain;else state='pause';return}
if(x<260&&y>210){joy={id:e.pointerId};move(e);return}
btn.forEach(([X,Y,r],i)=>{if(Math.hypot(X-x,Y-y)<r+10){held[e.pointerId]=i;use(i)}})}
c.onpointermove=move;c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{delete held[e.pointerId];if(joy?.id===e.pointerId)joy=null}
onkeydown=e=>{keys[e.key]=true;let i=' 123'.indexOf(e.key);if(i>=0&&state==='play')held[e.key]=i}
onkeyup=e=>{delete keys[e.key];delete held[e.key]}
document.onvisibilitychange=()=>{if(document.hidden&&state==='play'){state='pause';held={};keys={};joy=null}}
label("Memuatkan Oceanborn…",480,240,24,gold)
art.src='art/references/atlas.png';night.src='art/references/storm.png';Promise.all([fleet.decode(),art.decode(),night.decode()]).then(setup)
