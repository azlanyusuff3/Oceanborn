const g=c.getContext('2d'),art=new Image,night=new Image,W=960,H=480,R=Math.random,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),gold='#ffdb83'
function box(x,y,w,h,k){g.fillStyle=k;g.fillRect(x,y,w,h)}
function disk(x,y,r,k){g.fillStyle=k;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function label(s,x,y,n=18,k='white'){g.font='bold '+n+'px monospace';g.textAlign='center';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#071730';g.strokeText(s,x,y);g.fillStyle=k;g.fillText(s,x,y)}
function line(x,y,X,Y,k,w){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function sprite(x,y,w,h,poly,img=art){
let b=document.createElement('canvas');b.width=w;b.height=h;let a=b.getContext('2d')
if(poly){a.beginPath();if(poly===1)a.arc(w/2,h/2,w/2,0,7);else for(let i=0;i<poly.length;i+=2)a.lineTo(poly[i]-x,poly[i+1]-y);a.clip()}
a.drawImage(img,-x,-y);return b}
let land=new Image,boats=new Image,sea,rough,gun,face,clock=0,last=0,areas=[],cached=load(),scale=.84,variants=[]
function island(i,x,y,w){g.drawImage(land,i%3*512,Math.floor(i/3)*512,512,512,x-w/2,y-w/2,w,w)}
function vessel(i,x,y,w,dir=1,paint=0){
g.save();g.translate(x,y+Math.sin(clock*3+x*.012)*3);g.scale(dir,1)
g.drawImage(variants[paint],i%2*627,Math.floor(i/2)*627,627,627,-w/2,-w/2,w,w);g.restore()}
function button(x,y,w,h,s,fn,active=false,n=17){
box(x-2,y-2,w+4,h+4,'#081529');box(x,y,w,h,active?gold:'#719cab');box(x+2,y+2,w-4,h-4,active?'#12665f':'#102945');box(x+3,y+3,w-6,3,'#ffffff19')
label(s,x+w/2,y+h/2+n*.34,n,active?gold:'white');areas.push({x,y,w,h,fn})}
function bar(x,y,w,v,col){box(x-2,y-2,w+4,13,'#0a1128');box(x,y,w,9,'#512738');box(x,y,w*clamp(v,0,1),9,col)}
function ocean(rain,x,y){
let tile=rain?rough:sea
for(let j=-1;j<5;j++)for(let i=-1;i<8;i++)g.drawImage(tile,i*162+Math.floor((clock*11-x)%162),j*162+Math.floor(-y%162),163,163)
for(let i=0;i<120;i++)box(((i*137+clock*21-x)%1000+1000)%1000,((i*79-y)%500+500)%500,8,2,'#ffffff47')}
function world(){
let rain=stormy()
scale+=((p.moving?.74:.91)-scale)*.04
ocean(rain,p.x*scale,p.y*scale)
g.save();g.translate(480,240);g.scale(scale,scale);g.translate(-p.x,-p.y)
for(let a of islands)if(D(a,p)<930){island(a.i,a.x,a.y,304);if((a.y-p.y)*scale>5)label(a.name,a.x,a.y-138,21,gold)}
for(let b of loot){disk(b.x,b.y,19,'#ffcf4666');label('G',b.x,b.y+8,24,gold)}
for(let b of [...en,p]){
if(D(p,b)>850||b.dead&&b.sink<=0)continue
g.save()
if(b.dead){g.globalAlpha=b.sink/1.35;g.translate(0,50*(1-g.globalAlpha))}
let w=b===p?[216,216,199][p.ship]:161
if(b.ice>0)disk(b.x,b.y,67,'#80ffff99')
if(b.boss)island(5,b.x,b.y+Math.sin(clock*2)*6,208)
else{
if(b!==p||p.moving)for(let j=0;j<22;j++){let v=(j/22+clock*.77)%1;box(b.x-b.dir*(43+92*v),b.y+w*.23+Math.sin(j*3)*8+v*18,10,3,'#bfffffa0')}
vessel(b===p?p.ship:3,b.x,b.y,w,b.dir,b===p?p.paint:0)}
if(b.burn>0||b.dead)for(let j=0;j<12;j++)disk(b.x+Math.sin(j*24)*35,b.y+28-R()*42,5+R()*8,j%2?'#ff6224':'#ffc236')
if(b!==p&&!b.dead){bar(b.x-48,b.y-(b.boss?104:72),96,b.hp/b.max,'#ff4847');if(b.boss)label('ABYSSAL KRAKEN',b.x,b.y-115,18,gold)}
g.restore()}
for(let s of shots){line(s.x,s.y,s.x-s.vx*.055,s.y-s.vy*.055,'#fff9',4);disk(s.x,s.y,9,'#142038');disk(s.x,s.y,6,colors[s.i]||'#778199');disk(s.x-2,s.y-2,2,'white')}
for(let f of effects){let u=1-f.l/f.total
if(f.kind==='text')label(f.text,f.x,f.y-58-u*60,23,f.color)
else if(f.kind==='zap'){let x=f.x,y=f.y;for(let j=1;j<=18;j++){let X=f.x+(f.b.x-f.x)*j/18+R()*22-11,Y=f.y+(f.b.y-f.y)*j/18+R()*22-11
for(let [w,k] of [[19,'#007bff88'],[9,'cyan'],[4,'white']])line(x,y,X,Y,k,w);x=X;y=Y}}
else if(f.kind==='boom'){for(let j=0;j<23;j++)disk(f.x+Math.sin(j*9)*u*76,f.y+Math.cos(j*9)*u*76,14*(1-u),j%2?'orange':'#fff6b5')}
else{let r=f.r*(f.kind==='ring'?u:1);disk(f.x,f.y,r,f.kind==='ink'?'#230835ad':f.color+'36');g.strokeStyle=f.color;g.lineWidth=5;g.stroke()
if(f.kind==='tentacle')for(let j=0;j<13;j++)disk(f.x+Math.sin(j*.42)*19,f.y+50-j*11*u,20-j,'#913887')
if(f.kind==='vortex')for(let j=0;j<60;j++)disk(f.x+Math.cos(j*.3+clock*6)*j*2,f.y+Math.sin(j*.3+clock*6)*j*2,5,'#90ffff')}}
g.restore()
box(0,0,960,480,'rgba(8,7,59,'+(rain?.22:.36*Math.max(0,-Math.cos(p.t*.055)))+')')
if(!rain&&Math.cos(p.t*.055)<-.45)box(0,0,960,480,'#10206449');if(rain)for(let i=0;i<164;i++){let x=((i*97-clock*160)%990+990)%990,y=(i*73+clock*350)%510;line(x,y,x-6,y+16,'#c3e2ff86',2)}
if(p.ink>p.t)for(let i=0;i<8;i++)disk(480+Math.cos(i*4)*180,240+Math.sin(i*7)*141,90,'#140626db')
}
function hud(){
box(45,15,220,66,'#0c213bee');g.drawImage(face,45,15,66,66)
bar(118,26,137,p.hp/maxHP(),'#95ec46');label(Math.ceil(p.hp)+' HP  '+p.gold+' G',188,61,15,gold)
button(276,20,55,50,weather===0?'Auto':weather===1?'☀':'☂',()=>weather=(weather+1)%3,false,16)
button(343,20,50,50,'Ⅱ',()=>{save();panel('pause')})
let a=islands[target],ang=Math.atan2(a.y-p.y,a.x-p.x)
button(408,20,253,50,(auto?'■ ':'➤ ')+a.name+' · '+Math.round(D(p,a)/10),()=>auto=!auto,auto)
if(D(a,p)>235){let x=480+Math.cos(ang)*181,y=240+Math.sin(ang)*132;g.save();g.translate(x,y);g.rotate(ang);label('➤',0,9,32,gold);g.restore()}
disk(850,70,61,gold);disk(850,70,57,'#075872')
for(let b of [...islands,p,...en.filter(b=>!b.dead)])disk(801+b.x/49,39+b.y/49,b===p?5:b.name?5:3,b===p?'white':b.name?b===a?gold:'#65df79':'#ff4646')
areas.push({x:783,y:0,w:134,h:136,fn:()=>panel('map')});label('PETA',850,122,14)
disk(134,361,68,'#dbffff77');disk(134,361,64,'#0c355e80');disk(134+44*(joy?.x||0),361+44*(joy?.y||0),30,'#ffffffaa')
function action(x,y,r,i){
let locked=i<6&&!p.rel[i>>1]
disk(x,y,r+3,'#071126');disk(x,y,r,locked?'#83a1a8':gold);disk(x,y,r-4,'#19203b')
if(i===6)g.drawImage(gun,x-r,y-r,r*2,r*2)
else label(locked?'?':['✹','◎','❄','❆','ϟ','ϟϟ'][i],x,y+12,39,colors[i])
if(cd[i]>0){disk(x,y,r-3,'#011631bc');label(Math.ceil(cd[i]),x,y+7,22)}
if(i<6)label(locked?'Relik':powers[i],x,y+r+17,14)
areas.push({x:x-r-5,y:y-r-5,w:r*2+10,h:r*2+10,fn:id=>{if(locked){panel('map');return}held[id]=i;cast(i)}})}
action(839,362,57,6);action(707,365,39,p.element*2);action(757,254,38,p.element*2+1)
button(823,199,88,52,p.rel.some(Boolean)?['Api','Ais','Petir'][p.element]:'Relik',()=>{for(let j=1;j<=3;j++){let i=(p.element+j)%3;if(p.rel[i]){p.element=i;return}}panel('map')},true)
let z=near();if(z&&z.i>0&&z.i<4&&!p.rel[z.i-1])label('Pengawal tinggal  '+en.filter(b=>!b.dead&&D(b.home,z)<600).length,480,378,17,gold)
if(z)button(338,393,284,55,z.i===0?'Port Azure • Kedai':z.i===4?'Dragon Isle':p.rel[z.i-1]?'Relik diperoleh':'Ambil relik',()=>dock(z),true)
else if(p.t<16)label('Tahan meriam untuk auto-aim',480,439,17)
}
function menu(){
box(0,0,960,480,'#031326ad');box(92,20,776,440,gold);box(95,23,770,434,'#0b2039')
let close=()=>panel('play')
button(794,34,54,46,'×',close)
if(mode==='map'){
label('PETA PELAYARAN',480,64,25,gold)
label('Pilih pulau untuk auto-layar. Gerakkan joystick untuk batal.',480,95,16)
islands.forEach((a,i)=>{let x=110+i*149;island(i,x+72,190,146);label(a.name,x+72,279,16,gold)
label(['Kedai & kru','Api','Ais + harta','Petir','Kraken'][i],x+72,309,16)
button(x+6,333,134,54,Math.round(D(p,a)/10)+' m ▶',()=>{target=i;auto=true;close()},target===i)})
label('Musnahkan 3 pengawal setiap pulau relik. Dekati G untuk kutip gold.',480,424,15)}
else if(mode==='port'||mode==='crew'){
let crew=mode==='crew'
label('PORT AZURE    '+p.gold+' G',435,65,25,gold)
button(118,93,346,48,'Limbungan',()=>panel('port'),!crew)
button(478,93,355,48,'Rekrut kru',()=>panel('crew'),crew)
if(crew)crews.forEach((s,i)=>{let y=152+i*58;label(s,214,y+29,18,gold);label(bonus[i],464,y+29,16);button(630,y,198,47,has(i)?'Dalam kru':'Rekrut  110 G',()=>{if(!has(i))trade(110,()=>{p.crew.push(i);if(i===4)p.hp+=80})},!has(i))})
else{
vessel(p.ship,257,239,200,1,p.paint);label(hulls[p.ship],258,340,20,gold)
let cost=[260,480][p.ship]
button(120,360,281,57,cost?hulls[p.ship+1]+'  '+cost+' G':'Maksimum',()=>{if(cost)trade(cost,()=>{p.ship++;p.hp=maxHP()})},true)
;['Meriam','Kelajuan','Hull HP'].forEach((s,i)=>{let cost=70+p.up[i]*35;button(425,155+i*55,405,47,s+'  '+p.up[i]+'/3    '+(p.up[i]<3?cost+' G':'MAX'),()=>{if(p.up[i]<3)trade(cost,()=>{p.up[i]++;if(i===2)p.hp+=55})})})
button(425,321,405,47,'Baiki penuh • Percuma',()=>trade(0,()=>{p.hp=maxHP();tell('Kapal dibaiki')}))
button(425,376,405,47,'Warna layar  ◀  '+['Zamrud','Biru','Ungu'][p.paint]+'  ▶',()=>trade(0,()=>p.paint=(p.paint+1)%3))}}
else{
let pause=mode==='pause',win=mode==='victory'
label(pause?'LOG KAPTEN':win?'KRAKEN TEWAS':'KAPAL TENGGELAM',480,100,30,gold)
label(pause?hulls[p.ship]+'  •  '+p.kills+' kapal tewas':win?'Ganjaran 1,000 G • Pelayaran diteruskan':'Kembali ke Port Azure • 10% gold hilang',480,152,19)
label('Relik   '+['Api','Ais','Petir'].map((s,i)=>p.rel[i]?s:'—').join('  /  ')+'     Kru '+p.crew.length+'/5',480,202,19)
label(storageOK?'Auto-save pada peranti ini':'Storan tidak tersedia',480,241,16,gold)
button(292,270,376,57,'Sambung',close,true)
button(292,346,376,55,'Menu utama',()=>{save();cached=load();panel('title')})}}
function title(){
ocean(false,0,0);island(0,60,70,430);island(5,837,298,320);vessel(2,211,302,323);box(0,0,960,480,'#03182a38')
label('OCEANBORN',480,127,67,gold);label('F I R S T   V O Y A G E',480,168,19)
if(mode==='confirm'){label('Padam save lama?',480,220,19);button(345,250,270,55,'Ya, mula semula',()=>start(null),true);button(345,320,270,52,'Batal',()=>panel('title'))}
else{button(345,228,270,63,cached?'SAMBUNG ▶':'MULA ▶',()=>start(cached),true,23)
if(cached)button(345,309,270,49,'Permainan baharu',()=>panel('confirm'))
label('5 pulau   •   3 relik   •   1 Kraken',480,416,18,gold);label('v0.2',480,446,14)}}
function frame(now){
let dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;areas=[];g.imageSmoothingEnabled=false
if(mode==='title'||mode==='confirm')title()
else{if(mode==='play')step(dt);world();if(mode==='play')hud();else menu()
if(p.t<until){label(toast,480,mode==='play'?105:450,17,gold);if(mode!=='play')until-=dt}}
requestAnimationFrame(frame)}
function point(e){let b=c.getBoundingClientRect();return {x:(e.clientX-b.left)*960/b.width,y:(e.clientY-b.top)*480/b.height}}
function move(e){if(joy?.id!==e.pointerId)return;let {x,y}=point(e),m=Math.max(46,Math.hypot(x-134,y-361));joy.x=(x-134)/m;joy.y=(y-361)/m}
c.onpointerdown=e=>{e.preventDefault();let {x,y}=point(e);c.setPointerCapture(e.pointerId)
let a=areas.find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
if(a){a.fn(e.pointerId);return}
if(mode==='play'&&x<260&&y>210){joy={id:e.pointerId};move(e)}}
c.onpointermove=move;c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{delete held[e.pointerId];if(joy?.id===e.pointerId)joy=null}
onkeydown=e=>{if(mode!=='play')return;keys[e.key]=true;if(' 12'.includes(e.key))held[e.key]=e.key===' '?6:p.element*2+Number(e.key)-1}
onkeyup=e=>{delete keys[e.key];delete held[e.key]}
function suspend(){if(mode==='play'){save();panel('pause')}}
document.onvisibilitychange=()=>{if(document.hidden)suspend()};window.onpagehide=suspend
label('Memuatkan Oceanborn…',480,240,24,gold)
art.src='art/references/atlas.png';night.src='art/references/storm.png';land.src='islands.png';boats.src='ships.png'
Promise.all([land,boats,art,night].map(a=>a.decode())).then(()=>{
sea=sprite(568,12,192,200);rough=sprite(861,736,153,155,null,night);gun=sprite(1452,700,185,185,1);face=sprite(10,12,146,146)
variants=[boats,...[1,2].map(n=>{let b=sprite(0,0,1254,1254,null,boats),a=b.getContext('2d'),im=a.getImageData(0,0,1254,1254),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]*1.17&&d[i+1]>d[i+2]){d[i+2]=d[i+1];d[i]=d[i+1]*(n===2?.84:.18);d[i+1]*=n===2?.36:.7}a.putImageData(im,0,0);return b})]
requestAnimationFrame(frame)}).catch(()=>label('Gagal memuatkan aset. Muat semula.',480,282))
