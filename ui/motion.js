// Track particles stay clipped to the strip. The short Max entry ring lives outside the canvas.
function makeMotion(root,initial) {
  const canvas=root.querySelector('.particles'), grip=root.querySelector('.grip')
  const rail=root.querySelector('.rail'),slider=root.querySelector('.amount')
  const doc=root.ownerDocument
  const g=canvas.getContext('2d',{alpha:true})
  const query=matchMedia('(prefers-reduced-motion: reduce)')
  const theme=matchMedia('(prefers-color-scheme: dark)')
  const tune={animate:!query.matches,speed:1,density:1}
  const tau=Math.PI*2,mod=x=>x-Math.floor(x),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
  const mix=(a,b,p)=>a+(b-a)*p
  const golden=.61803398875
  let seed=3438927
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  function stars(n){
    return Array.from({length:n},(_,i)=>({
      f:mod(i*golden+.085*random()),
      r:.71+.67*random(),
      row:(.5-mod(i*.41421356+random()*.31))*2,
      wave:tau*random(),light:.5+.5*random()
    }))
  }
  const flyers=stars(48),circles=stars(6)
  const tracks=[
    {x:.488,y:.281,hz:.071,count:9,group:stars(18)},
    {x:.456,y:.313,hz:.086,count:10,group:stars(20)},
    {x:.368,y:.359,hz:.095,count:10,group:stars(20)},
    {x:.247,y:.455,hz:.099,count:9,group:stars(18)}
  ]
  let state,frame=0,visible=true,lastTime=null
  let width=254,barWidth=214,height=27,blue='#0285ff',marker='#aaadb1'
  let current=0,target=0,from=0,changedAt=0,adjusting=false
  let slideTime=0,orbitTime=0,circuitTime=0,cloudTime=0
  const isMax=()=>!state.loop&&state.peak
  const loopPos=()=>width-15.5
  function stops() {
    const low=15.5+Math.min(16,(barWidth-31)*.17)
    if(state.count===3) return [low,barWidth*.5,barWidth-15.5]
    if(state.count<2) return [barWidth-15.5]
    return Array.from({length:state.count},(_,i)=>mix(low,barWidth-15.5,i/(state.count-1)))
  }
  const position=()=>state.loop?loopPos():state.x??stops()[state.index]??stops()[0]
  function dimensions(){
    if(!state||!root.isConnected)return
    const box=canvas.getBoundingClientRect()
    if(!box.width||!box.height)return
    width=box.width
    height=box.height
    barWidth=slider.getBoundingClientRect().width
    blue=getComputedStyle(rail).color
    const scheme=getComputedStyle(root).colorScheme
    marker=(scheme==='dark'||scheme!=='light'&&theme.matches)?'#9799a4':'#aaadb1'
    const dpr=Math.min(3,Math.max(2,window.devicePixelRatio||1))
    const w=Math.round(width*dpr),h=Math.round(height*dpr)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    g.setTransform(w/width,0,0,h/height,0,0)
    current=target=position()
    adjusting=false
    refresh()
  }
  function dot(x,y,r,alpha){
    g.fillStyle='#fff'
    g.globalAlpha=alpha
    g.beginPath()
    g.arc(x,y,r,0,tau)
    g.fill()
  }
  function sky(persistent){
    const extent=persistent?loopPos():barWidth-15.5
    const gradient=g.createLinearGradient(0,0,extent,0)
    const t=cloudTime
    const rgb=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')'
    for(let i=0;i<=28;i++){
      const x=i/28
      const p=tau*x
      const h=.54*Math.cos(p*.79+.93*t-2.82)+.29*Math.sin(p*1.19-.59*t-1.9)+.17*Math.cos(p*1.5+1.41*t+.85)
      if(persistent){
        const a=clamp(.52+.59*h+.12*Math.cos(1.5*t-.2*p),0,1)
        const bright=.5+.5*Math.sin(.65*t-p+.31)
        gradient.addColorStop(x,rgb(41+75*a+9*bright,14+70*a+5*bright,80+76*a+22*bright))
      }else{
        const s=clamp(x*1.6,0,1)
        const left=clamp(.56+.58*h+.14*Math.cos(.42*t+.42*p),0,1)
        const right=clamp(.42+.62*h+.17*Math.sin(t*.73+p*.31),0,1)
        const blueEdge=15*Math.max(0,1-x*4)
        const dark=clamp((x-.66)*2.65,0,1)
        const r=mix(32+121*left,85+109*right,s)-19*dark
        const green=mix(61+100*left+blueEdge,46+127*right,s)-14*dark
        const b=Math.min(255,202+78*mix(left,right,s)+16*(1-dark))
        gradient.addColorStop(x,rgb(r,green,b))
      }
    }
    g.fillStyle=gradient
    g.fillRect(0,0,extent+18,height)
    const tint=g.createLinearGradient(0,0,0,height)
    tint.addColorStop(0,'rgba(235,238,255,.06)')
    tint.addColorStop(1,'rgba(60,22,155,.04)')
    g.fillStyle=tint
    g.fillRect(0,0,extent+18,height)
  }
  function sweep(limit){
    const length=barWidth+5
    const count=Math.min(flyers.length,Math.round(22*tune.density))
    for(let i=0;i<count;i++){
      const s=flyers[i]
      const f=mod(s.f-slideTime/length)
      const x=f*length-2.5
      const y=height/2+s.row*8.6
      if(x>limit+2||x< -2)continue
      const amount=s.light*(.84+.15*Math.cos(f*tau+s.wave))
      dot(x,y,s.r,amount)
    }
    // Small counter-rotating points keep the individual stops visible in motion.
    const radius=Math.min(7.6,height*.3)
    const anchors=stops()
    for(let i=0;i<anchors.length;i++){
      const hub=anchors[i]
      if(hub>limit+1)break
      const s=circles[i%circles.length]
      const a=tau*(i*golden-orbitTime+s.f*.04+.1)
      const cx=hub+radius*Math.cos(a)
      const cy=height/2+radius*Math.sin(a)
      dot(cx,cy,1.35,.79+.17*Math.sin(a))
    }
    if(limit<56){
      for(let j=0;j<4;j++){
        const x=mod(flyers[j].f-slideTime/41)*41-2
        dot(x,height/2+flyers[j+8].row*7.2,1.04,.8)
      }
    }
  }
  function circuit(){
    const laneWidth=barWidth
    const center=laneWidth*.505
    for(const [layer,track] of tracks.entries()){
      const count=Math.min(track.group.length,Math.round(track.count*tune.density))
      const rx=laneWidth*track.x,ry=height*track.y
      for(let i=0;i<count;i++){
        const s=track.group[i]
        const a=tau*(s.f+layer*.211+circuitTime*track.hz)
        const x=center+rx*Math.cos(a)
        const y=height*.5+ry*Math.sin(a)
        const strength=(.37+.37*s.light)*(.85+.15*Math.sin(a+s.wave))
        dot(x,y,s.r*1.09,strength)
      }
    }
  }
  function draw(){
    const infinite=state.loop,peak=isMax()
    g.clearRect(0,0,width,height)
    g.save()
    const limit=clamp(current,1,width)
    g.beginPath()
    g.roundRect(0,0,Math.min(width,Math.max(barWidth,limit+15.5)),height,height/2)
    g.clip()
    g.beginPath()
    g.rect(0,0,limit,height)
    g.clip()
    if(infinite||peak)sky(infinite)
    else {g.fillStyle=blue;g.fillRect(0,0,limit,height)}
    if(infinite)circuit()
    else if(peak||state.team)sweep(limit)
    g.restore()
    if(!infinite&&!peak){
      g.save()
      for(const x of stops()){
        if(Math.abs(x-limit)<18||(state.team&&x<limit))continue
        g.beginPath()
        g.fillStyle=x<limit?'rgba(255,255,255,.36)':marker
        g.arc(x,height*.5,2.1,0,tau)
        g.fill()
      }
      g.restore()
    }
    grip.style.left=limit+'px'
    grip.hidden=infinite&&!adjusting
  }
  function isAlive(){
    return state&&visible&&!doc.hidden&&root.isConnected
  }
  function shouldMove(){
    if(!tune.animate)return false
    return adjusting||state.loop||state.team||isMax()
  }
  function tick(now){
    frame=0
    if(!isAlive()){lastTime=null;return}
    const dt=(lastTime===null?0:clamp((now-lastTime)/1000,0,.1))*tune.speed
    lastTime=now
    if(state.team||isMax()||state.loop){
      slideTime+=dt*(state.team?104.1:29.7)
      orbitTime+=dt*(state.team ? 0.6 : 1/3)
      circuitTime+=dt*(state.team?3.5:1)
      cloudTime+=dt*(state.team?1.5:1)
    }
    if(adjusting){
      const p=clamp((now-changedAt)/135,0,1)
      current=mix(from,target,1-(1-p)**3)
      if(p===1){adjusting=false;current=target}
    }
    draw()
    if(shouldMove())frame=requestAnimationFrame(tick)
    else lastTime=null
  }
  function refresh(){
    if(!isAlive()||!shouldMove()){
      if(frame)cancelAnimationFrame(frame)
      frame=0
      lastTime=null
    }
    if(!isAlive())return
    if(!tune.animate){adjusting=false;current=target}
    draw()
    if(shouldMove()&&!frame)frame=requestAnimationFrame(tick)
  }
  function change(next) {
    state=next
    const pos=position()
    if(target!==pos || next.x!=null) {
      from=current
      target=pos
      adjusting=next.x==null && tune.animate && Math.abs(from-target)>.1
      changedAt=performance.now()
      if(!adjusting)current=target
    }
    refresh()
  }
  let ring=null
  function clearRing(){
    if(!ring)return
    const old=ring
    ring=null
    old.getAnimations({subtree:true}).forEach(a=>a.cancel())
    old.remove()
  }
  function burst(){
    clearRing()
    if(!isAlive()||!tune.animate||state.loop||!state.peak)return
    const group=ring=doc.createElement('span')
    group.className='hx-burst'
    group.setAttribute('aria-hidden','true')
    group.style.right=(width-barWidth+15.5)+'px'
    root.append(group)
    // A tight violet halo appears just beyond the knob, expands, then dissolves.
    const count=14
    for(let i=0;i<count;i++){
      const angle=tau*(i+.14*Math.sin(7*i))/count-.08
      const x=Math.cos(angle),y=Math.sin(angle)
      const size=3.8+1.6*mod(golden*i+.4)
      const radius=30+6*mod(golden*i+.1)
      const particle=doc.createElement('i')
      particle.style.width=particle.style.height=size+'px'
      group.append(particle)
      const at=(r,k)=>'translate(-50%,-50%) translate('+x*r+'px,'+y*r+'px) scale('+k+')'
      particle.animate([
        {transform:at(14,.38),opacity:0},
        {transform:at(20,1),opacity:.94,offset:.19},
        {transform:at(radius*.86,.87),opacity:.52,offset:.53},
        {transform:at(radius,.54),opacity:0}
      ],{duration:480+55*mod(i*golden),easing:'cubic-bezier(.24,.54,.48,1)',fill:'both'})
    }
    group.animate([{opacity:1},{opacity:1}],{duration:540}).onfinish=()=>{
      if(ring===group)clearRing()
    }
  }
  function reduce(){
    tune.animate=!query.matches
    if(!tune.animate)clearRing()
    refresh()
  }
  state=initial
  const resize=new ResizeObserver(dimensions)
  const appear=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting
    refresh()
  })
  resize.observe(canvas)
  appear.observe(canvas)
  query.addEventListener('change',reduce)
  theme.addEventListener('change',dimensions)
  const schemeObserver=new MutationObserver(dimensions)
  for(const el of [doc.documentElement,doc.body])
    schemeObserver.observe(el,{attributes:true,attributeFilter:['data-ds-dark-theme','data-theme','class']})
  doc.addEventListener('visibilitychange',refresh)
  dimensions()
  return {
    change,burst,clearRing,
    current:()=>current,
    move(clientX,offset) {
      const xs=stops()
      const x=clamp(clientX-slider.getBoundingClientRect().left-offset,xs[0],xs.at(-1))
      const index=xs.reduce((best,v,i)=>Math.abs(x-v)<Math.abs(x-xs[best])?i:best,0)
      return {x,index}
    },
    destroy(){
      clearRing()
      state=null
      if(frame)cancelAnimationFrame(frame)
      resize.disconnect()
      appear.disconnect()
      query.removeEventListener('change',reduce)
      theme.removeEventListener('change',dimensions)
      schemeObserver.disconnect()
      doc.removeEventListener('visibilitychange',refresh)
    }
  }
}
