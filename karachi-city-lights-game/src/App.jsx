
import React,{useEffect,useRef,useState} from 'react'
import {DrivingGame,MAPS} from './game.js'
import {CarFront, Bike, Moon, Sun, Volume2, VolumeX, Play, RotateCcw, MapPin, Gauge, Trophy, ShieldCheck, Pause, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, X} from 'lucide-react'

export default function App(){
  const canvasRef=useRef(null),gameRef=useRef(null),audioRef=useRef(true)
  const [screen,setScreen]=useState('home'),[map,setMap]=useState(MAPS[0]),[vehicle,setVehicle]=useState('car')
  const [night,setNight]=useState(false),[sound,setSound]=useState(true),[stats,setStats]=useState({score:0,distance:0,speed:0,good:0})
  const [notice,setNotice]=useState(''),[result,setResult]=useState(null),[paused,setPaused]=useState(false)
  useEffect(()=>{audioRef.current=sound},[sound])
  useEffect(()=>{
    if(screen!=='game')return
    const game=new DrivingGame(canvasRef.current,{stats:setStats,message:m=>{setNotice(m);if(audioRef.current)beep(520)},over:r=>{setResult(r);setScreen('over')}})
    gameRef.current=game;game.configure(map,vehicle,night);game.start()
    const down=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();game.setKey(e.key,true)}
    const up=e=>game.setKey(e.key,false)
    window.addEventListener('keydown',down);window.addEventListener('keyup',up)
    return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);game.destroy();gameRef.current=null}
  },[screen,map,vehicle,night])
  useEffect(()=>{if(screen==='game'&&notice){const t=setTimeout(()=>setNotice(''),2600);return()=>clearTimeout(t)}},[notice,screen])
  function beep(freq=440){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.12);o.start();o.stop(c.currentTime+.12);o.onended=()=>c.close()}catch{}}
  function start(){setStats({score:0,distance:0,speed:0,good:0});setNotice('');setResult(null);setPaused(false);setScreen('game')}
  function togglePause(){if(!gameRef.current)return;if(paused){gameRef.current.start();setPaused(false)}else{gameRef.current.pause();setPaused(true)}}
  function control(name,on){gameRef.current?.action(name,on)}
  const selectedMap=MAPS.find(m=>m.id===map.id)||MAPS[0]
  return <main className={night?'app night':'app'}>
    <header className="topbar"><div className="brand"><span className="brandmark">K</span><div><b>KARACHI DRIVE</b><small>THE CITY OF LIGHTS</small></div></div><div className="top-actions"><button className="iconbtn" onClick={()=>setNight(!night)} title="Day / night">{night?<Sun size={18}/>:<Moon size={18}/>}<span>{night?'Night':'Day'}</span></button><button className="iconbtn" onClick={()=>setSound(!sound)}>{sound?<Volume2 size={18}/>:<VolumeX size={18}/>}<span>Sound</span></button></div></header>
    {screen==='home'&&<section className="hero">
      <div className="hero-copy"><div className="eyebrow">PAKISTAN • SINDH • KARACHI</div><h1>Welcome to <em>Karachi.</em></h1><h2>The City of Lights</h2><p>Explore the streets, face real-world traffic challenges and become a responsible Karachi driver. Five local routes. One city. Your journey begins here.</p>
      <div className="hero-actions"><button className="primary" onClick={()=>setScreen('setup')}><Play size={18} fill="currentColor"/> Start New Game</button><button className="secondary" onClick={()=>setScreen('setup')}><MapPin size={17}/> Choose a route</button></div>
      <div className="hero-stats"><span><b>05</b> KARACHI ROUTES</span><span><b>02</b> VEHICLES</span><span><b>100%</b> ROAD AWARENESS</span></div></div>
      <div className="hero-art"><div className="sun-disc"/><div className="mountain m1"/><div className="mountain m2"/><div className="cityline"><i/><i/><i/><i/><i/><i/></div><div className="hero-road"><div className="roadline"/></div><div className="hero-car">🚘</div><div className="hero-caption">FROM K2 TO KARACHI</div></div>
      <div className="feature-strip"><div><ShieldCheck/><b>Drive responsibly</b><small>Respect crossings & road rules</small></div><div><Gauge/><b>Learn road awareness</b><small>Navigate changing traffic</small></div><div><Trophy/><b>Earn citizen points</b><small>Safe driving is rewarded</small></div></div>
    </section>}
    {screen==='setup'&&<section className="setup-page"><div className="section-head"><div><div className="eyebrow">YOUR JOURNEY STARTS HERE</div><h1>Build your drive</h1><p>Choose your vehicle, route and time of day.</p></div><button className="secondary small" onClick={()=>setScreen('home')}>← Back</button></div>
      <h3>01 / Select your vehicle</h3><div className="vehicle-grid">
        <button className={vehicle==='car'?'vehicle-card active':'vehicle-card'} onClick={()=>setVehicle('car')}><img src="/assets/vehicles/mira-reference.jpg" alt="Daihatsu Mira reference"/><div className="vehicle-info"><b>Daihatsu Mira</b><small>Compact city car • Drift available on DHA</small></div><span className="check">{vehicle==='car'?'✓':'+'}</span></button>
        <button className={vehicle==='bike'?'vehicle-card active':'vehicle-card'} onClick={()=>setVehicle('bike')}><div className="bike-art">🏍️</div><div className="vehicle-info"><b>Honda CD 70</b><small>Lightweight motorcycle • Easy handling</small></div><span className="check">{vehicle==='bike'?'✓':'+'}</span></button>
      </div>
      <h3>02 / Select your Karachi route</h3><div className="map-grid">{MAPS.map((m,i)=><button key={m.id} className={map.id===m.id?'map-card active':'map-card'} onClick={()=>setMap(m)}><img src={m.image} alt={m.name}/><div className="map-info"><span>ROUTE 0{i+1}</span><b>{m.name}</b><small>{m.mood}</small><div className="map-meta"><span>{m.speed?`Limit ${m.speed} km/h`:'Variable speed'}</span><span>{Math.round(m.traffic*100)}% traffic</span></div></div>{map.id===m.id&&<i className="map-check">✓</i>}</button>)}</div>
      <div className="drive-options"><div><h3>03 / Time of day</h3><div className="toggle-row"><button className={!night?'choice active':'choice'} onClick={()=>setNight(false)}><Sun/> Day drive</button><button className={night?'choice active':'choice'} onClick={()=>setNight(true)}><Moon/> Night drive</button></div></div><div className="route-brief"><b>{map.name}</b><p>{map.tip}</p></div></div>
      <button className="primary launch" onClick={start}><Play fill="currentColor"/> Drive {map.name}</button>
    </section>}
    {screen==='game'&&<section className="game-page"><div className="game-head"><div><span className="live-dot"/> LIVE DRIVE <b>{map.name}</b></div><div className="game-head-actions"><span>{vehicle==='car'?'DAIHATSU MIRA':'CD 70'}</span><button className="iconbtn" onClick={togglePause}>{paused?<Play size={17}/>:<Pause size={17}/>}<span>{paused?'Resume':'Pause'}</span></button><button className="iconbtn" onClick={()=>{gameRef.current?.pause();setScreen('setup')}}><X size={17}/><span>Exit</span></button></div></div>
      <div className="hud"><div><small>SCORE</small><b>{stats.score.toLocaleString()}</b></div><div><small>SPEED</small><b>{stats.speed}<i> km/h</i></b></div><div><small>DISTANCE</small><b>{stats.distance}<i> m</i></b></div><div><small>GOOD CITIZEN</small><b>{stats.good}</b></div></div>
      <div className="game-stage"><canvas ref={canvasRef}/>{notice&&<div className="toast">{notice}</div>}{paused&&<div className="pause-overlay"><h2>Drive paused</h2><button className="primary" onClick={togglePause}><Play fill="currentColor"/> Resume drive</button></div>}</div>
      <div className="control-hint"><span>DESKTOP: W A S D / ARROW KEYS • SPACE: BRAKE • F: DRIFT (DHA CAR ONLY)</span><span>Mobile: use on-screen controls</span></div>
      <div className="mobile-controls"><div className="steering"><button onPointerDown={()=>control('left',true)} onPointerUp={()=>control('left',false)} onPointerLeave={()=>control('left',false)}><ArrowLeft/></button><button onPointerDown={()=>control('right',true)} onPointerUp={()=>control('right',false)} onPointerLeave={()=>control('right',false)}><ArrowRight/></button></div><div className="pedals"><button onPointerDown={()=>control('brake',true)} onPointerUp={()=>control('brake',false)} onPointerLeave={()=>control('brake',false)}><ArrowDown/><small>BRAKE</small></button><button className="accelerate" onPointerDown={()=>control('accelerate',true)} onPointerUp={()=>control('accelerate',false)} onPointerLeave={()=>control('accelerate',false)}><ArrowUp/><small>GO</small></button>{vehicle==='car'&&map.drift&&<button onPointerDown={()=>control('drift',true)} onPointerUp={()=>control('drift',false)} onPointerLeave={()=>control('drift',false)}><b>F</b><small>DRIFT</small></button>}</div></div>
    </section>}
    {screen==='over'&&<section className="result-page"><div className="result-card"><div className="result-icon">✦</div><div className="eyebrow">DRIVE COMPLETED</div><h1>Journey ended</h1><p>{result?.reason}</p><div className="result-stats"><div><b>{result?.score||0}</b><small>FINAL SCORE</small></div><div><b>{result?.good||0}</b><small>GOOD CITIZEN</small></div><div><b>{result?.distance||0}m</b><small>DISTANCE</small></div></div><p className="result-note">A responsible driver protects passengers, pedestrians and every road user.</p><button className="primary" onClick={start}><RotateCcw/> Try again</button><button className="secondary" onClick={()=>setScreen('setup')}>Choose another route</button><button className="textbtn" onClick={()=>setScreen('home')}>Back to home</button></div></section>}
    <footer><span>© 2026 KARACHI DRIVE</span><span>MADE FOR ROAD AWARENESS • PLAY RESPONSIBLY</span></footer>
  </main>
}
