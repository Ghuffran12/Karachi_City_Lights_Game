
const MAPS = [
  {id:'dha', name:'DHA Karachi', image:'/assets/maps/dha-karachi.jpg', speed:80, traffic:0.78, people:1, drift:true, mood:'Wide boulevards', tip:'Respect the 80 km/h limit. Stop at zebra crossings and let pedestrians cross.', hazards:['zebra','pedestrian','sports']},
  {id:'johar', name:'Gulistan-e-Johar', image:'/assets/maps/gulistan-e-johar.jpg', speed:30, traffic:0.88, people:1, drift:false, mood:'Rickshaws & sudden stops', tip:'Keep it slow (20–30 km/h). Watch for chinchis, rickshaws and sudden braking.', hazards:['rickshaw','chinchi','pedestrian','zebra']},
  {id:'nipa', name:'NIPA', image:'/assets/maps/nipa.jpg', speed:null, traffic:1, people:1, drift:false, mood:'Desert Safari • Road works', tip:'No fixed speed cap in this challenge. Control your speed around potholes and construction.', hazards:['pothole','cones','pedestrian','zebra']},
  {id:'nagan', name:'4K-Nagan', image:'/assets/maps/4k-nagan.jpg', speed:45, traffic:0.66, people:1, drift:false, mood:'Tight lanes', tip:'Change lanes carefully. Avoid getting trapped between heavy traffic and roadside vehicles.', hazards:['lane','bus','pedestrian','zebra']},
  {id:'shahrah', name:'Shahrah-e-Faisal', image:'/assets/maps/shahrah-e-faisal.jpg', speed:50, traffic:1, people:1, drift:false, mood:'Rush hour • Cameras', tip:'Watch overhead cameras, buses, vans and pedestrians. Wait at crossings.', hazards:['camera','bus','van','pedestrian','zebra']}
]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const rand=(a,b)=>a+Math.random()*(b-a)

export class DrivingGame {
  constructor(canvas, callbacks) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d'); this.cb=callbacks
    this.keys={}; this.running=false; this.frame=0; this.last=0; this.raf=0
    this.map=MAPS[0]; this.vehicle='car'; this.night=false
    this.player={x:0,y:0,w:38,h:68,speed:0,lane:1,drifting:false}
    this.traffic=[]; this.people=[]; this.hazards=[]; this.zebras=[]
    this.score=0; this.distance=0; this.good=0; this.cool=0; this.collisions=0
    this.message=''; this.messageTimer=0; this.spawn=0; this.crossingCooldown=0
    this.resize=()=>this.fit()
    window.addEventListener('resize',this.resize)
    this.fit()
  }
  fit(){
    const rect=this.canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2)
    this.w=Math.max(320,rect.width); this.h=Math.max(420,rect.height)
    this.canvas.width=Math.floor(this.w*dpr); this.canvas.height=Math.floor(this.h*dpr)
    this.ctx.setTransform(dpr,0,0,dpr,0,0)
    if(!this.running){this.player.x=this.w/2;this.player.y=this.h*.76}
  }
  configure(map,vehicle,night){
    this.map=map;this.vehicle=vehicle;this.night=night
    this.reset()
  }
  reset(){
    this.player={x:this.w/2,y:this.h*.76,w:this.vehicle==='car'?38:24,h:this.vehicle==='car'?68:62,speed:0,lane:1,drifting:false}
    this.traffic=[];this.people=[];this.hazards=[];this.zebras=[]
    this.score=0;this.distance=0;this.good=0;this.cool=0;this.collisions=0
    this.frame=0;this.spawn=0;this.message='';this.messageTimer=0;this.crossingCooldown=0
    this.emit()
  }
  start(){if(this.running)return;this.running=true;this.last=performance.now();this.loop(this.last)}
  pause(){this.running=false;cancelAnimationFrame(this.raf)}
  destroy(){this.pause();window.removeEventListener('resize',this.resize)}
  emit(){this.cb?.stats?.({score:this.score,distance:Math.floor(this.distance),speed:Math.round(this.player.speed),good:this.good})}
  say(msg){this.message=msg;this.messageTimer=180;this.cb?.message?.(msg)}
  end(reason){
    this.pause();this.player.speed=0
    this.cb?.over?.({score:this.score,good:this.good,distance:Math.floor(this.distance),reason})
  }
  setKey(k,on){this.keys[k.toLowerCase()]=on}
  action(name,on){
    if(name==='left')this.keys['arrowleft']=on
    if(name==='right')this.keys['arrowright']=on
    if(name==='accelerate')this.keys['arrowup']=on
    if(name==='brake')this.keys[' ']=on
    if(name==='drift')this.keys['f']=on
  }
  loop=(t)=>{
    if(!this.running)return
    const dt=Math.min((t-this.last)/16.67,2);this.last=t
    this.update(dt);this.draw()
    this.raf=requestAnimationFrame(this.loop)
  }
  update(dt){
    this.frame+=dt
    const p=this.player, k=this.keys
    const accel=k['arrowup']||k['w']?0.22:0
    const brake=k[' ']||k['arrowdown']||k['s']?0.5:0
    p.speed=clamp(p.speed+accel*dt-brake*dt-0.055*dt,0,this.map.speed||105)
    if(k['arrowleft']||k['a'])p.x-=4.1*dt
    if(k['arrowright']||k['d'])p.x+=4.1*dt
    p.x=clamp(p.x,36,this.w-36)
    p.drifting=!!(k['f']&&this.vehicle==='car'&&this.map.drift)
    if(p.drifting && Math.random()<.04)this.say('Clean drift! Control the car and stay in your lane.')
    const roadSpeed=1.1+p.speed*.075
    this.distance+=p.speed*.012*dt
    this.score+=Math.floor(p.speed*.004*dt)
    this.spawn-=dt
    if(this.spawn<=0){
      if(Math.random()<this.map.traffic)this.traffic.push({x:rand(this.w*.30,this.w*.70),y:-90,w:rand(30,42),h:rand(48,72),type:Math.random()<.35?'bus':Math.random()<.5?'rickshaw':'car',speed:rand(.5,1.35)})
      if(Math.random()<this.map.people*.55)this.people.push({x:Math.random()<.5?this.w*.24:this.w*.76,y:-20,dir:Math.random()<.5?1:-1,step:rand(.4,.9),crossing:true})
      if(this.map.id==='nipa'&&Math.random()<.35)this.hazards.push({x:rand(this.w*.3,this.w*.7),y:-40,type:Math.random()<.5?'pothole':'cones'})
      if(this.map.id==='shahrah'&&Math.random()<.25)this.hazards.push({x:rand(this.w*.3,this.w*.7),y:-40,type:'camera'})
      this.spawn=rand(28,62)/(0.7+this.map.traffic)
    }
    this.traffic.forEach(v=>v.y+=(roadSpeed-v.speed)*dt*2.1)
    this.people.forEach(v=>{v.y+=roadSpeed*dt*1.15;v.x+=v.dir*v.step*dt*1.7})
    this.hazards.forEach(v=>v.y+=roadSpeed*dt*1.8)
    this.traffic=this.traffic.filter(v=>v.y<this.h+100)
    this.people=this.people.filter(v=>v.y<this.h+50)
    this.hazards=this.hazards.filter(v=>v.y<this.h+50)
    // Zebra crossings are periodic; safe stopping awards civic points.
    this.crossingCooldown-=dt
    if(this.frame%420<dt && this.crossingCooldown<=0){
      this.zebras.push({y:-10,person:true});this.crossingCooldown=420
      this.say('Zebra crossing ahead — slow down and let people cross.')
    }
    this.zebras.forEach(z=>z.y+=roadSpeed*dt*1.7)
    this.zebras=this.zebras.filter(z=>z.y<this.h+80)
    for(const z of this.zebras){
      if(z.person && Math.abs(z.y-(p.y+30))<48 && p.speed<8 && !z.awarded){
        z.awarded=true;this.good++;this.score+=100;this.say('Good citizen! You stopped for pedestrians. +100 points')
      }
    }
    const hit=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)*.38&&Math.abs(a.y-b.y)<(a.h+b.h)*.38
    for(const v of this.traffic){if(hit({x:p.x,y:p.y,w:p.w,h:p.h},v)){this.end('Vehicle collision — drive carefully and keep a safe distance.');return}}
    for(const v of this.people){if(Math.abs(v.x-p.x)<p.w*.55+9&&Math.abs(v.y-p.y)<p.h*.45+8){this.end('Pedestrian collision. A safe driver always gives people priority.');return}}
    for(const v of this.hazards){if(Math.abs(v.x-p.x)<p.w*.55+14&&Math.abs(v.y-p.y)<p.h*.45+12){if(v.type==='camera'){this.say('Traffic camera ahead — follow road rules.');v.y=this.h+200}else{this.say('Hazard! Steer around road works and potholes.');p.speed=Math.max(0,p.speed-18);v.y=this.h+200}}}
    if(this.messageTimer>0)this.messageTimer-=dt
    this.emit()
  }
  draw(){
    const c=this.ctx,w=this.w,h=this.h,p=this.player
    c.clearRect(0,0,w,h)
    c.fillStyle=this.night?'#10251e':'#557d54';c.fillRect(0,0,w,h)
    // roadside city blocks and palm/tree dots
    for(let y=-30+(this.frame*1.4)%100;y<h;y+=100){
      c.fillStyle=this.night?'#263b38':'#b7a78a';c.fillRect(4,y,Math.max(24,w*.16),70)
      c.fillStyle=this.night?'#d4c48a':'#e7d8b8';c.fillRect(w*.82,y+10,w*.14,55)
      c.fillStyle='#315d3b';c.beginPath();c.arc(w*.20,y+20,12,0,Math.PI*2);c.fill()
      c.beginPath();c.arc(w*.80,y+75,10,0,Math.PI*2);c.fill()
    }
    const left=w*.23,right=w*.77
    c.fillStyle=this.night?'#34383b':'#55595c';c.fillRect(left,0,right-left,h)
    c.fillStyle='#d7c69a';c.fillRect(left-5,0,5,h);c.fillRect(right,0,5,h)
    c.strokeStyle=this.night?'#e5d8a0':'#f6e8b5';c.lineWidth=3;c.setLineDash([28,25]);c.lineDashOffset=-(this.frame*3)%53
    c.beginPath();c.moveTo(w*.41,0);c.lineTo(w*.41,h);c.moveTo(w*.59,0);c.lineTo(w*.59,h);c.stroke();c.setLineDash([])
    // crossing stripes
    for(const z of this.zebras){for(let i=0;i<8;i++){c.fillStyle='rgba(255,255,255,.8)';c.fillRect(left+10+i*(right-left-20)/8,z.y, (right-left-30)/12,10)}}
    // NIPA roadwork
    if(this.map.id==='nipa'){
      c.fillStyle='#f3a52e';for(let y=40;y<h;y+=170){c.beginPath();c.moveTo(left+5,y+30);c.lineTo(left+30,y-10);c.lineTo(left+55,y+30);c.fill()}
      c.fillStyle='#8b6b42';for(let y=120;y<h;y+=240){c.beginPath();c.ellipse(left+26,y,15,7,0,0,Math.PI*2);c.fill()}
    }
    // 4K Nagan narrow lane barriers
    if(this.map.id==='nagan'){c.fillStyle='#e3a53d';for(let y=0;y<h;y+=120)c.fillRect(left+4,y,8,38)}
    // traffic
    for(const v of this.traffic)this.drawVehicle(v.x,v.y,v.w,v.h,v.type)
    // pedestrians crossing
    for(const v of this.people){c.fillStyle='#f2d1b0';c.beginPath();c.arc(v.x,v.y,5,0,Math.PI*2);c.fill();c.strokeStyle='#263c54';c.lineWidth=5;c.beginPath();c.moveTo(v.x,v.y+5);c.lineTo(v.x,v.y+17);c.stroke();c.strokeStyle='#263c54';c.lineWidth=3;c.beginPath();c.moveTo(v.x,v.y+9);c.lineTo(v.x-6,v.y+14);c.moveTo(v.x,v.y+9);c.lineTo(v.x+6,v.y+14);c.stroke()}
    for(const v of this.hazards){c.fillStyle=v.type==='camera'?'#222':v.type==='pothole'?'#292929':'#f5a623';c.fillRect(v.x-12,v.y-9,24,18);c.fillStyle='#fff';c.font='9px sans-serif';c.fillText(v.type==='camera'?'CAM':v.type==='pothole'?'HOLE':'WORK',v.x-13,v.y+3)}
    this.drawVehicle(p.x,p.y,p.w,p.h,this.vehicle==='bike'?'bike':'player')
    if(p.drifting){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(p.x-22,p.y+25);c.lineTo(p.x-38,p.y+48);c.moveTo(p.x+22,p.y+25);c.lineTo(p.x+38,p.y+48);c.stroke()}
    // top map sign
    c.fillStyle='rgba(0,0,0,.52)';c.fillRect(10,10,Math.min(210,w-20),30)
    c.fillStyle='#fff';c.font='bold 13px system-ui';c.fillText(this.map.name,20,30)
  }
  drawVehicle(x,y,w,h,type){
    const c=this.ctx
    c.save();c.translate(x,y)
    if(type==='bike'){
      c.fillStyle='#171717';c.beginPath();c.ellipse(0,-h*.28,5,10,0,0,Math.PI*2);c.fill();c.beginPath();c.ellipse(0,h*.29,5,10,0,0,Math.PI*2);c.fill()
      c.fillStyle='#a82d22';c.fillRect(-7,-h*.18,14,h*.38);c.fillStyle='#f2d4a4';c.fillRect(-4,-h*.04,8,13)
    }else{
      const color=type==='player'?'#5c2131':type==='bus'?'#e4bd48':type==='rickshaw'?'#2d8b65':type==='van'?'#e9e9e9':'#377b9e'
      c.fillStyle='#111';c.beginPath();c.roundRect(-w*.48,-h*.48,w*.96,h*.96,8);c.fill()
      c.fillStyle=color;c.beginPath();c.roundRect(-w*.42,-h*.46,w*.84,h*.9,7);c.fill()
      c.fillStyle='#b8d6df';c.fillRect(-w*.32,-h*.31,w*.64,h*.2);c.fillRect(-w*.32,h*.14,w*.64,h*.16)
      c.fillStyle='#fff0b0';c.fillRect(-w*.34,-h*.46,7,5);c.fillRect(w*.34-7,-h*.46,7,5)
      c.fillStyle='#222';c.fillRect(-w*.52,-h*.28,5,14);c.fillRect(w*.47,-h*.28,5,14)
    }
    c.restore()
  }
}
export { MAPS }
