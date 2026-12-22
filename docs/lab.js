// Standalone teaching graph. File labels and links below are illustrative.
const $ = selector => document.querySelector(selector)
const names = ['app.ts','view.ts','feed.ts','store.ts','api.ts','util.ts','auth.ts']
const before = [[0,1],[0,2],[1,3],[2,3],[3,4],[3,5],[4,6],[6,4]]
const after = [...before.slice(0,7),[6,5]]
const validModes = ['inspect','impact','path','cycles','diff']
const key = ([a,b]) => a+'-'+b
const links = new Set(before.map(key))
const removed = before.filter(edge=>!after.some(item=>key(item)===key(edge)))
const added = after.filter(edge=>!links.has(key(edge)))
const adjacent = (root,reverse=false) => before.filter(e=>e[+reverse]===root).map(e=>e[+!reverse])
function routes(start,reverse=false){
  const queue=[start], paths=new Map([[start,[start]]])
  for(const current of queue){
    for(const id of adjacent(current,reverse)){
      if(paths.has(id))continue
      queue.push(id)
      paths.set(id,[...paths.get(current),id])
    }
  }
  return paths
}
// On seven files, intersecting forward and reverse reachability is sufficient.
const cyclic=names.map((_,i)=>i).filter(i=>{
  const out=routes(i)
  return [...routes(i,true).keys()].some(j=>i!==j&&out.has(j))
})
const asNames=ids=>ids.map(i=>names[i]).join(', ')||'None'
const edgesOf=path=>path.slice(1).map((node,i)=>[path[i],node])
const prompts=[
  {title:'What imports store.ts?',body:'Select both files that import store.ts directly.',hint:'Look for arrowheads that touch store.ts.',answer:adjacent(3,true),why:'Both files point straight to store.ts. The entry point app.ts reaches it indirectly.'},
  {title:'Where is the cycle?',body:'Select the two files that can both reach each other.',hint:'Look for two arrows running in opposite directions.',answer:cyclic,why:'A round trip between api.ts and auth.ts makes them a strongly connected component.'},
  {title:'Trace the shortest path',body:'Pick files in order from app.ts to util.ts. Either shortest route counts.',hint:'Start at app.ts. Follow either branch until they meet at store.ts, then go to util.ts.',why:'Both branches have three steps. Breadth-first search finds a shortest route by exploring one distance at a time.'}
]
let mode='inspect',current=3,target=5,version='changes',selected=[],stage=0,solved=false,feedback='',hint=false
const nodes=names.map((name,i)=>{
  const b=document.createElement('button')
  b.className='node'
  b.innerHTML='<span class="symbol" aria-hidden="true">◇</span>'+name
  b.addEventListener('click',()=>{
    if(mode==='challenge'){
      if(solved||stage>=prompts.length)return
      selected=selected.includes(i)?selected.filter(x=>x!==i):[...selected,i]
      feedback=''
    } else if(mode==='path')target=i
    else if(mode==='diff'){current=i}
    else if(mode==='cycles'){mode='inspect';current=i}
    else current=i
    draw()
  })
  $('#nodes').appendChild(b)
  return b
})
const colors={plain:'#929da7',active:'#f4d03f',added:'#71dfc2',removed:'#ff9b91'}
function snapshot(){
  const hot=new Set(),paint=new Map()
  let path=[],source=[],caption='Sample / original',legend='Imports'
  function emphasize(edges,type='active'){
    for(const e of edges){hot.add(e[0]);hot.add(e[1]);paint.set(key(e),type)}
  }
  let edges=before
  if(mode==='inspect'){
    emphasize(before.filter(e=>e.includes(current)))
    source=[current];legend='Direct links'
  }else if(mode==='impact'){
    const files=routes(current,true)
    emphasize(before.filter(([i,j])=>files.has(i)&&files.has(j)&&i!==current))
    source=[current];legend='Potential impact'
  }else if(mode==='path'){
    path=routes(current).get(target)||[]
    emphasize(edgesOf(path));source=[current,target];legend='Shortest path'
  }else if(mode==='cycles'){
    emphasize(before.filter(e=>e.every(i=>cyclic.includes(i))));legend='Cycle'
  }else if(mode==='diff'){
    edges=version==='before'?before:version==='after'?after:[...before,...added]
    if(version!=='after')emphasize(removed,'removed')
    if(version!=='before')emphasize(added,'added')
    caption='Sample / '+version
    source=[current]
  }else{
    source=selected;legend='Your selection';caption='Sample / challenge'
    if(solved)emphasize(stage===0?selected.map(i=>[i,3]):stage===1?before.filter(e=>e.every(i=>cyclic.includes(i))):edgesOf(selected))
  }
  return {source,hot,paint,edges,path,caption,legend}
}
function renderBoard(state=snapshot()){
  const {source,hot,paint,edges,caption,legend}=state
  const w=$('#network').clientWidth,h=$('#network').clientHeight
  const vertical=w<600,boxWidth=vertical?Math.min(135,w*.46):Math.min(114,w*.166)
  const height=nodes[0].offsetHeight
  const coords=[[0,.5],[1,.23],[1,.77],[2,.5],[3,.23],[3,.77],[4,.23]].map(([i,j])=>vertical?
    [w*(j===.5?.5:j===.23?.25:.75),height/2+3+(h-height-6)*i/4]:
    [boxWidth/2+2+(w-boxWidth-4)*i/4,h*j])
  nodes.forEach((b,i)=>{
    b.style.left=coords[i][0]+'px';b.style.top=coords[i][1]+'px';b.style.width=boxWidth+'px'
    b.classList.toggle('current',source.includes(i));b.classList.toggle('on',hot.has(i))
    b.setAttribute('aria-pressed',String(source.includes(i)))
    const sequence=mode==='challenge'&&stage===2&&selected.includes(i)
    b.innerHTML=(sequence?(selected.indexOf(i)+1)+'·':'<span class="symbol" aria-hidden="true">◇</span>')+names[i]
    const to=edges.filter(e=>e[0]===i).map(e=>e[1])
    b.setAttribute('aria-label',names[i]+'. Imports '+asNames(to))
  })
  const markers=Object.entries(colors).map(([id,color])=>'<marker id="m'+id+'" viewBox="0 0 8 8" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto" refX="8" refY="4"><path d="M0 0L8 4L0 8Z" fill="'+color+'"/></marker>').join('')
  const paths=edges.map(([i,j])=>{
    const reverse=i===6,shift=reverse?10:i===4&&j===6?-10:0
    let [x,y]=coords[i],[u,v]=coords[j]
    if(i===6&&j===5){
      if(vertical){x+=boxWidth/2;v+=height/2+2}
      else{u+=boxWidth/2+2;y+=height/2}
      const turn=vertical?[u,y]:[x,v]
      return '<path d="M'+x+','+y+' Q'+turn.join(' ')+' '+u+','+v+'" stroke-width="2.3" stroke="'+colors.added+'" fill="none" marker-end="url(#madded)"/>'
    }
    if(vertical){x+=shift;u+=shift;y+=height/2*(reverse?-1:1);v+=(height/2+2)*(reverse?1:-1)}
    else{x+=boxWidth/2*(reverse?-1:1);u+=(boxWidth/2+2)*(reverse?1:-1);v+=shift;y+=shift}
    const control=vertical?[x,(y+v)/2,u,(y+v)/2]:[(x+u)/2,y,(x+u)/2,v]
    const kind=paint.get(key([i,j]))||'plain'
    return '<path d="M'+x+','+y+' C'+control.join(' ')+' '+u+','+v+'" fill="none" stroke="'+colors[kind]+'" stroke-width="'+(kind==='plain'?1.6:2.4)+'" marker-end="url(#m'+kind+')" '+(kind==='removed'?'stroke-dasharray="5 3"':'')+'/>'
  })
  $('#lines').innerHTML='<defs>'+markers+'</defs>'+paths.join('')
  $('#boardtitle').textContent=caption
  $('#legend').innerHTML='<span>→ imports</span>'+(mode==='diff'?(version!=='before'?'<span><i style="color:var(--good)"></i>Added</span>':'')+(version!=='after'?'<span><i style="color:var(--warm);border-top-style:dashed"></i>Removed</span>':''):'<span><i style="color:var(--a)"></i>'+legend+'</span>')
}
const panel=$('#inspector')
const label=s=>'<span class="mono">'+s+'</span>'
const button=(id,title,primary=false)=>'<button class="btn '+(primary?'primary':'')+'" id="'+id+'">'+title+'</button>'
function select(name,id,items,value){
  return '<label>'+name+'<select id="'+id+'">'+items.map(([k,v])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
}
const files=names.map((n,i)=>[i,n])
function challenge(){
  if(stage===3)return '<div class="response">'+label('Challenge complete')+'<h3>Graph detective</h3><p>3/3 solved. You traced direct imports, identified a cycle and found a shortest path.</p>'+button('reward','Save completion badge',true)+button('again','Play again')+button('exit','Back to lab')+'</div>'
  const q=prompts[stage]
  return '<div class="question">'+label('Challenge / 0'+(stage+1)+' of 03')+'<div class="progress">'+prompts.map((_,i)=>'<i class="'+(i<stage||i===stage&&solved?'done':'')+'"></i>').join('')+'</div><h3>'+q.title+'</h3><p>'+q.body+'</p></div><div class="response"><div class="walk selection">'+(selected.length?selected.map(i=>names[i]).join(stage===2?' → ':' · '):'Choose files on the graph')+'</div>'+
  (solved?'<p class="success">Correct. '+q.why+'</p>'+button('next',stage===2?'Finish challenge':'Next question →',true):
    '<p class="retry">'+feedback+'</p>'+button('check','Check answer',true)+button('hint',hint?'Hide hint':'Show hint')+(hint?'<p>'+q.hint+'</p>':''))+button('exit','Exit challenge')+'</div>'
}
function content(state){
  const incoming=adjacent(current,true),out=adjacent(current),affected=routes(current,true)
  if(mode==='challenge')return challenge()
  if(mode==='inspect')return label('File inspector')+'<h3>'+names[current]+'</h3><div class="metric">Fan-in <strong>'+incoming.length+'</strong></div><div class="metric">Fan-out <strong>'+out.length+'</strong></div><p>Imported by<br><strong>'+asNames(incoming)+'</strong></p><p>Imports<br><strong>'+asNames(out)+'</strong></p>'+button('impact','Trace impact →')
  if(mode==='impact')return label('Reverse traversal')+'<h3>'+names[current]+'</h3><p>Choose a changed file to find potential dependents.</p><strong>'+(affected.size-1)+' other files</strong><p>Direct · '+asNames(incoming)+'</p><p>Indirect · '+asNames([...affected].filter(([,p])=>p.length>2).map(([i])=>i))+'</p><p>Static reachability suggests what to test. Runtime failure is uncertain.</p>'
  if(mode==='path')return label('Breadth-first search')+'<h3>Shortest path</h3>'+select('From','start',files,current)+select('To','end',files,target)+'<p class="walk">'+(state.path.length?state.path.map(i=>names[i]).join(' → '):'No directed path')+'</p><p>'+(state.path.length?(state.path.length-1)+' import steps. ':'')+'Choose a file on the graph to change the target.</p>'
  if(mode==='cycles')return label('Circular dependencies')+'<h3>One cyclic group</h3><p class="walk">'+asNames(cyclic)+'</p><p>These two files can reach each other. The full tool uses iterative Tarjan traversal to find strongly connected components.</p><p>Can we remove one import and break this cycle?</p>'+button('compare','See the refactor →')
  return label('Sample refactor')+'<h3>Compare versions</h3>'+select('Show','version',[['changes','Changes'],['before','Before'],['after','After']],version)+'<p>Removed<br><strong>auth.ts → api.ts</strong></p><p>Added<br><strong>auth.ts → util.ts</strong></p><p>Eight links in both versions. The new version breaks the cycle.</p><strong>'+names[current]+'</strong><p>Imports · '+asNames((version==='before'?before:after).filter(([a])=>a===current).map(([,b])=>b))+(version==='changes'?' (after)':'')+'</p>'
}
function draw(focus){
  $('#lab').classList.toggle('is-playing',mode==='challenge')
  const s=snapshot()
  renderBoard(s)
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  $('#modes').hidden=mode==='challenge'
  $('#play').hidden=mode==='challenge'
  $('#reset').textContent=mode==='challenge'?'Restart':'Reset'
  $('#play').lastChild.textContent=stage===3?'View result':stage||selected.length?'Resume challenge':'Play challenge'
  panel.innerHTML=content(s)
  if(focus)$('#'+focus)?.focus({preventScroll:true})
}
function change(to){
  mode=to
  if(to==='path'){current=0;target=5}
  if(to==='diff'){version='changes';current=6}
  draw()
}
function restart(){stage=0;solved=false;hint=false;feedback='';selected=[]}
function route(){
  if(location.hash==='#challenge'){
    change('challenge')
    $('.workbench').scrollIntoView()
    nodes[0].focus({preventScroll:true})
  } else if(mode==='challenge')change('inspect')
}
function leave(){history.replaceState(null,'','#lab');change('inspect');$('#lab').scrollIntoView()}
function saveBadge(){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="640" height="300"><rect width="640" height="300" fill="#15181b"/><path d="M50 67H103L150 32H210L253 67H590" fill="none" stroke="#f4d03f" stroke-width="3"/><circle cx="150" cy="32" r="8" fill="#f4d03f"/><g font-family="monospace" fill="#f4d03f" font-size="18"><text x="50" y="120">PIYUSH-666   /   DEPENDENCY LAB</text><text x="50" y="190" font-size="46" fill="#fff">Graph detective</text><text x="50" y="250">3/3 solved · Imports / Cycles / Paths</text></g></svg>'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
  a.download='graph-detective.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('#lab').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.mode){change(b.dataset.mode);return}
  switch(b.id){
    case 'impact':change('impact');break
    case 'compare':change('diff');break
    case 'reset':
      if(mode==='challenge'){restart();draw();$('.workbench').scrollIntoView()}
      else{current=3;change(mode)}
      break
    case 'hint':hint=!hint;draw('hint');break
    case 'check':{
      const test=prompts[stage].answer
      solved=test?selected.length===test.length&&test.every(n=>selected.includes(n)):
        selected.length===routes(0).get(5).length&&selected[0]===0&&selected.at(-1)===5&&edgesOf(selected).every(e=>links.has(key(e)))
      feedback=stage===2?'Follow the arrows from app.ts to util.ts. Select a file again to remove it.':'Try a different pair. Tap a selected file to remove it.'
      draw(solved?'next':'check');break
    }
    case 'next':stage++;hint=solved=false;feedback='';selected=[];draw(stage===3?'reward':null);if(stage!==3){$('.workbench').scrollIntoView();nodes[0].focus({preventScroll:true})}break
    case 'exit':leave();break
    case 'reward':saveBadge();break
    case 'again':restart();draw();$('.workbench').scrollIntoView();break
  }
})
panel.addEventListener('change',e=>{
  const {id,value}=e.target
  if(id==='start')current=Number(value)
  if(id==='end')target=Number(value)
  if(id==='version')version=value
  draw(id)
})
window.addEventListener('hashchange',route)
document.querySelectorAll('a[href="#challenge"]').forEach(a=>a.addEventListener('click',()=>{if(location.hash==='#challenge')route()}))
$('#explore').addEventListener('click',()=>change('inspect'))
document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',()=>{
  const el=$('#'+a.dataset.open)
  el.open=true
  if(a.hash==='#checks')requestAnimationFrame(()=>el.scrollIntoView())
}))
new ResizeObserver(()=>renderBoard()).observe($('#network'))
function currentSection(){
  const sections=['top','screenshots','docs','lab','evidence','about']
  const atBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3
  const active=atBottom?'about':sections.filter(id=>$('#'+id).getBoundingClientRect().top<Math.min(190,innerHeight*.4)).pop()
  document.querySelectorAll('header nav a, header .github').forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',currentSection,{passive:true})
draw();route();currentSection()
