// Axonometric drawing. Each group has its own origin so the plates can stack.
(() => {
  const svg = document.querySelector('#machine')
  const groups = []
  const ink = '#101e2b', cyan = '#65edff'
  const point = ([x,y,z=0]) => [360 + .89*(x-y), 292 + .44*(x+y)-z].map(n=>Math.round(n*10)/10)
  function draw(points, fill, stroke, width=1, cls='') {
    const pts = points.map(point)
    groups.push('<path class="'+cls+'" d="M'+pts.join('L')+(fill?'Z':'')+'" fill="'+(fill||'none')+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>')
  }
  const line=(p,color,w=1,cls='')=>draw(p,null,color,w,cls)
  const frame=(n,z,l,w=1)=>line([[-n,-n,z],[n,-n,z],[n,n,z],[-n,n,z],[-n,-n,z]],l,w)
  const materials = {
    carbon:['#142434','#1e354a','#0b1623','#65849c'],
    steel:['url(#silver)','#76899d','#45586f','#cee0eb'],
    titanium:['url(#grey)','#3d566c','#243749','#8faec5'],
    crystal:['url(#ice)','#30cce9','#0894bd','#a8faff']
  }
  function slab(u,v,z,size,h,m,cut=4){
    const [top,left,right,stroke]=materials[m],r=size/2
    const corners=[[cut-r,-r],[r-cut,-r],[r,cut-r],[r,r-cut],[r-cut,r],[cut-r,r],[-r,r-cut],[-r,cut-r]]
    const plane=t=>corners.map(([x,y])=>[u+x,v+y,z+t])
    const a=plane(0),b=plane(-h)
    for(let i=2;i<5;i++) draw([a[i],b[i],b[i+1],a[i+1]],i===2?right:i===4?left:stroke,stroke,.9)
    draw(a,top,stroke,1.25)
  }
  function pin(x,y,z,r=4,color=cyan){
    const [l,t]=point([x,y,z])
    groups.push('<ellipse cx="'+l+'" cy="'+t+'" rx="'+r+'" ry="'+(r*.55)+'" fill="'+color+'" stroke="#112e3f" stroke-width="1.5"/>')
  }
  function layer(name,body){
    groups.push('<g class="level '+name+'">')
    body()
    groups.push('</g>')
  }
  groups.push(`<defs>
  <linearGradient id="silver" x2=".95" y2=".55"><stop stop-color="#8099ae"/><stop offset=".48" stop-color="#edfbff"/><stop offset="1" stop-color="#a1b5ca"/></linearGradient>
  <linearGradient id="grey" x2="1" y2=".7"><stop stop-color="#263d53"/><stop offset=".56" stop-color="#83a0b4"/><stop offset="1" stop-color="#405c71"/></linearGradient>
  <linearGradient id="ice" x2=".9" y2=".6"><stop stop-color="#14bddf"/><stop offset=".6" stop-color="#60eeff"/><stop offset="1" stop-color="#b0ffff"/></linearGradient>
  <radialGradient id="fade"><stop offset=".32" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
  <mask id="vignette"><ellipse cx="360" cy="297" rx="388" ry="296" fill="url(#fade)"/></mask></defs>
  <g mask="url(#vignette)">`)
  for(let j=-20;j<=20;j++){
    line([[-440,j*26,-130],[440,j*26,-130]],'#355168',.8)
    line([[j*26,-440,-130],[j*26,440,-130]],'#355168',.8)
  }
  for(let k=0;k<4;k++)for(let i=-4;i<=4;i++){
    const trace=[[110,i*12],[176,i*12],[210,i*12-34],[310,i*12-34],[370,i*12+26],[540,i*12+26]]
      .map(([x,y])=>[...[ [x,y],[-x,-y],[y,x],[-y,-x] ][k],-130])
    line(trace,i===0?cyan:'#547691',i===0?2:1)
    if(i===0)line(trace,'white',3,'pulse')
  }
  groups.push('</g><g class="guides" stroke-dasharray="4 6">')
  for(let x of [-128,128])for(let y of [-128,128])line([[x,y,-120],[x,y,158]],'#65869d',1.2)
  groups.push('</g>')
  function contacts(z){
    for(let i=-10;i<=10;i++)for(let d of [1,-1]){
      line([[i*9,d*114,z],[i*9,d*126,z]],'#97b2c6',2.4,'detail')
      line([[d*114,i*9,z],[d*126,i*9,z]],'#97b2c6',2.4,'detail')
    }
    for(let x of [-117,117])for(let y of [-117,117]){
      pin(x,y,z,9,'#8296a9');pin(x,y,z,5,ink);pin(x,y,z,3,cyan)
    }
  }
  function conduit(z){
    groups.push('<g class="guides">')
    for(let i=-2;i<=2;i++)for(let s of [-1,1]){
      const a=i*16
      line([[a,s*83,z],[a,s*83,z+23],[a,s*94,z+34],[a,s*94,z+92]],i===0?cyan:'#4d8ca5',i===0?2.7:1.1,'signal')
      line([[s*83,a,z],[s*83,a,z+23],[s*94,a,z+34],[s*94,a,z+92]],i===2?cyan:'#5a879d',i===2?2.5:1.1,'signal')
    }
    groups.push('</g>')
  }
  layer('base',()=>{
    slab(0,0,-119,284,18,'titanium',14)
    slab(0,0,-115,275,4,'crystal',12)
    slab(0,0,-105,284,10,'carbon',14)
    contacts(-104)
    for(let i of [66,77,94,99,105])frame(i,-104,'#57849b')
    slab(0,0,-99,141,6,'steel')
    for(let i=-4;i<=4;i++)line([[-60,i*13,-98],[60,i*13,-98]],ink,2,'detail')
    conduit(-104)
  })
  layer('middle',()=>{
    slab(0,0,-7,274,12,'steel',12)
    slab(0,0,1,274,8,'carbon',12)
    contacts(2)
    for(let i=-3;i<=3;i++){
      const v=i*14
      line([[-98,v,2],[v,v,2],[v,98,2]],i===-2?cyan:'#7c9ab2',1.6)
      line([[98,v,2],[v,v,2],[v,-98,2]],i===3?cyan:'#7c9ab2',1.6)
      pin(98,v,2);pin(v,98,2)
    }
    frame(102,2,'#73b7ce')
    slab(0,0,12,104,10,'crystal')
    slab(0,0,17,102,5,'carbon')
    frame(42,18,cyan)
    conduit(2)
  })
  layer('cap',()=>{
    slab(0,0,99,268,11,'titanium',10)
    slab(0,0,103,268,4,'carbon',10)
    for(let r of [118,123])frame(r,104,'#718da4')
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      let x=a*78,y=b*78,mid=!a&&!b
      let z=mid?197:143+((a+1)*2+(b+1))%3*13,mat=mid?'crystal':(a+b)%2?'titanium':'steel'
      slab(x,y,111,72,8,'carbon')
      slab(x,y,z,70,z-113,mat,4)
      for(let i=-5;i<=5;i++){
        let v=i*5
        for(let [u,q] of [[v,35],[35,v]]){
          line([[x+u,y+q,116],[x+u,y+q,z-5]],mid?'#58eaf5':'#263f57',2,'detail')
        }
        if(!mid)line([[x+v,y-27,z+.1],[x+v,y+27,z+.1]],mat==='steel'?'#839aad':'#abcdde',.75,'detail')
      }
      if(mid){
        slab(0,0,201,70,4,'crystal')
        for(let r of [18,23,28])frame(r,202,'#d7ffff',1.2)
      } else {pin(x+24,y+24,z+1,3,'#193146')}
    }
  })
  groups.push(`<g class="guides" font-family="Plex,monospace" font-weight="500" font-size="14" letter-spacing="1.2" fill="#b0c4d5">
  <path d="M360 87V49H508 M551 302l47-47h93M205 445l-37 45H38" stroke="#7590a6" fill="none"/>
  <g fill="#60eaff"><circle cx="360" cy="87" r="4"/><circle cx="551" cy="302" r="4"/><circle cx="205" cy="445" r="4"/></g>
  <text x="519" y="54">03 / INSIGHTS</text><text x="599" y="243">02 / GRAPH</text><text x="40" y="480">01 / SOURCE</text></g>`)
  svg.innerHTML=groups.join('')
  const views=document.querySelectorAll('[data-view]')
  views.forEach(btn=>btn.addEventListener('click',()=>{
    svg.dataset.state=btn.dataset.view
    svg.setAttribute('aria-label',btn.textContent+' illustration of source, graph and analysis layers')
    views.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
  }))
})()
