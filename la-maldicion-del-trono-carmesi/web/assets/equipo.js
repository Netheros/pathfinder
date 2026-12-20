// Cada pieza usa el mismo dibujo en la miniatura y en su capa sobre el personaje.
const relics = {
  head: '<path fill="url(#ore)" d="M1 22L17 29L32 19L47 29L63 22L61 32L44 36L32 46L20 36L3 32Z"/><path d="M3 26L19 33L32 23L45 33L61 26" fill="none" stroke="#fff1b3"/><path d="M32 17L43 31L32 46L21 31Z" fill="url(#ore)"/><path d="M32 22L38 31L32 40L26 31Z" fill="url(#ruby)"/><circle cx="14" cy="31" r="2" fill="#96141d"/><circle cx="50" cy="31" r="2" fill="#96141d"/>',
  face: '<path fill="url(#iron)" d="M5 10Q32 17 59 10L55 30L41 38L34 62Q21 52 21 38L9 30Z"/><path fill="#342123" d="M9 17Q18 14 29 24Q10 35 9 17M55 17Q46 14 35 24Q54 35 55 17"/><g fill="url(#glass)" stroke="#d7a558" stroke-width="2.5"><circle cx="17" cy="24" r="9"/><circle cx="47" cy="24" r="9"/></g><path fill="url(#bone)" d="M32 20Q47 37 34 61Q17 44 24 31Z"/><path fill="none" stroke="#9e753f" d="M32 23L34 58M10 13L32 18L54 13"/><path d="M32 8L37 15L32 21L27 15Z" fill="url(#ore)"/><g fill="#40281d"><circle cx="27" cy="36" r="1.5"/><circle cx="28" cy="41" r="1.3"/><circle cx="29" cy="46" r="1"/></g>',
  shoulders: '<path d="M19 11L13 2L32 7L51 2L45 11Q54 17 54 28L61 57L39 61L32 48L24 61L3 57L10 28Q10 17 19 11" fill="url(#velvet)"/><path d="M15 5L32 19L49 5M6 54L21 57L32 19L42 57L58 54" fill="none" stroke="#dfa74a" stroke-width="2"/><circle cx="32" cy="19" r="5" fill="url(#ore)"/>',
  neck: '<path d="M2 3Q10 24 32 29Q54 24 62 3" fill="none" stroke="#542f15" stroke-width="4"/><path d="M2 3Q10 24 32 29Q54 24 62 3" fill="none" stroke="#ffda77" stroke-dasharray="3 1" stroke-width="2.6"/><path d="M32 21L39 29L49 33L46 46L32 61L18 46L15 33L25 29Z" fill="url(#ore)"/><path d="M32 28L42 36L40 46L32 54L24 46L22 36Z" fill="url(#ruby)"/><path stroke="#fff0bd" fill="none" d="M25 40L32 32L36 35"/>',
  rod: '<path fill="url(#ore)" d="M28 24L36 24L34 62H30Z"/><path d="M32 32Q8 23 23 5Q17 21 32 23Q47 21 41 5Q56 23 32 32" fill="url(#ore)"/><path d="M32 1L39 11L32 22L25 11Z" fill="url(#glass)" stroke="#ffd679" stroke-width="2"/><path d="M25 28H39L36 34H28Z" fill="url(#ore)"/>',
  book: '<g transform="rotate(-14 32 32)"><path fill="url(#bone)" d="M11 7H52V57L47 61H9V12Z"/><path fill="url(#velvet)" d="M13 4H54V55H13Q8 56 8 60V11Q8 4 13 4Z"/><path fill="none" d="M15 5V54M19 10H49V49H19ZM34 14L39 25L47 29L39 33L34 44L29 33L21 29L29 25Z" stroke="#ffd27a" stroke-width="1.8"/><circle cx="34" cy="29" r="5" fill="url(#ore)"/></g>'
}
function ring(gem){
  return `<g transform="rotate(24 32 32)"><ellipse cx="32" cy="37" rx="19" ry="22" fill="none" stroke="#4d2915" stroke-width="10"/><ellipse cx="32" cy="37" rx="19" ry="22" fill="none" stroke="url(#ore)" stroke-width="7"/><path d="M10 17L32 5L54 17L45 28L32 31L19 28Z" fill="url(#ore)"/><path d="M32 2L44 13L39 25H25L20 13Z" fill="url(#${gem})" stroke="#fad68b" stroke-width="2"/><path fill="none" d="M25 13L32 6L36 10" stroke="#fff4cc" stroke-width="2"/></g>`
}
relics.ward=ring('glass')
relics.food=ring('ruby')
function metalDefs(){
  return '<svg class="inks" aria-hidden="true"><defs>'+Object.entries({
    ore:['#7b4316','#ffd87e','#ac692b','#fff1b4','#9d5a25'],
    ruby:['#ffaaa2','#df3638','#950c28','#470714'],
    iron:['#c9b38e','#534249','#201923','#776357'],
    glass:['#c2fffa','#36bac5','#144b6a','#112135'],
    bone:['#fff1c8','#dbba83','#6e452b'],
    velvet:['#400717','#981429','#4c0814','#ae2934','#310812']
  }).map(([id,colors])=>`<linearGradient id="${id}" x2="95%" y2="35%">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+'</defs></svg>'
}
// Posición ilustrativa, sin inferir mano dominante ni alterar los modificadores de la ficha.
const placements=[
  ['head','Frente',/^Diadema/i,299,37],
  ['shoulders','Hombros',/^Capa/i,221,182],
  ['rod','Mano',/^Cetro de las maravillas/i,84,135],
  ['ward','Dedo',/^Anillo de protección/i,83,355],
  ['face','Rostro',/^Máscara de la peste/i,299,73],
  ['neck','Cuello',/^Amuleto/i,299,212],
  ['food','Dedo',/^Anillo de sustento/i,513,437],
  ['book','Permanente',/^Tomo de pensamiento claro/i,497,715]
]
const equipment=placements.map(([key,zone,match,x,y])=>({key,zone,x,y,item:P.equipo.find(o=>match.test(o.nombre))}))
const unplaced=P.equipo.filter(item=>!equipment.some(p=>p.item===item))
let chosen=equipment.findIndex(p=>p.item)
const invisible=new Set()
function art(key,x,y,w,h=w){
  return `<g transform="translate(${x} ${y}) scale(${w/64} ${h/64})" stroke="#452210" stroke-width="1">${relics[key]}</g>`
}
function cloak(){
  return `<path d="M182 167Q132 244 117 460Q88 665 24 790Q124 842 301 813Q443 851 580 789Q515 662 488 455Q468 235 416 167Z" fill="url(#velvet)" stroke="#532815" stroke-width="7"/>
    <path d="M178 194Q146 254 122 475Q108 655 39 786L147 813M422 194Q459 277 477 475Q492 655 564 786L459 814" fill="none" stroke="#d4a554" stroke-width="4"/>
    <path d="M150 386Q137 645 65 792L107 772L126 807L178 733M452 386Q458 645 537 792L495 773L478 807L422 733" stroke="none" fill="#240615" opacity=".52"/>`
}
function overlay(key){
  switch(key){
    case 'head':return art(key,267,19,64,39)
    case 'face':return art(key,257,31,83,76)
    case 'neck':return art(key,263,135,72,109)
    case 'ward':return '<g transform="rotate(-8 83 355)">'+art(key,69,344,27,19)+'</g>'
    case 'food':return '<g transform="rotate(84 513 437)">'+art(key,501,428,24,18)+'</g>'
    case 'book':return art(key,447,665,100)
    case 'rod':return `<path d="M77 179L91 179L89 318L79 318ZM79 370L89 370L88 470L80 470Z" fill="url(#ore)" stroke="#421e0a" stroke-width="2"/>
       ${art(key,20,104,128,117)}<path d="M84 451L94 464L84 483L74 464Z" fill="url(#ore)"/>`
    case 'shoulders':return `<path d="M220 182Q299 225 379 182M220 182Q299 255 379 182" stroke="#eac576" stroke-width="4" stroke-dasharray="6 2" fill="none"/>
      <g fill="url(#velvet)" stroke="#c39851" stroke-width="3"><path d="M228 149Q160 135 151 228L218 189Z"/><path d="M371 149Q439 135 448 228L381 189Z"/></g>
      ${[219,380].map(x=>`<circle cx="${x}" cy="180" r="18" fill="url(#ore)"/><circle cx="${x}" cy="180" r="11" fill="url(#ruby)"/>`).join('')}`
  }
}
function drawDoll(){
  const show=i=>equipment[i].item&&!invisible.has(i)
  const layer=(i,body)=>show(i)?`<g class="layer ${i===chosen?'lit':''}" onclick="choosePiece(${i})"><title>${esc(equipment[i].item.nombre)}</title>${body}</g>`:''
  const focus=equipment[chosen]
  return `<svg class="doll" viewBox="0 -22 600 944" aria-label="Netheros con el equipo visible" role="img">
    <g fill="none" stroke="#b28849" opacity=".46" stroke-width="2">
     <circle cx="300" cy="298" r="279"/><circle cx="300" cy="298" r="269" stroke-dasharray="3 7"/>
     <circle cx="300" cy="298" r="240"/><path d="M300 29L533 433H67ZM300 567L67 163H533Z"/>
    </g><ellipse cx="300" cy="878" rx="209" ry="17" fill="#412411" opacity=".16"/>
    ${layer(1,cloak())}
    <image href="assets/mago.webp" width="600" height="900" style="pointer-events:none"/>
    ${equipment.map(({key},i)=>layer(i,overlay(key))).join('')}
    ${focus&&show(chosen)?`<g class="locator" fill="none" stroke="#fdd679" stroke-width="3" pointer-events="none">
      <circle cx="${focus.x}" cy="${focus.y}" r="49" stroke-dasharray="13 6"/>
      <circle cx="${focus.x}" cy="${focus.y}" r="54" opacity=".7"/></g>`:''}
    </svg>`
}
function gearSlot(p,i){
  if(!p.item)return ''
  return `<button class="gear-slot" id="slot-${i}" onclick="choosePiece(${i})"
    aria-label="${p.zone} · ${esc(p.item.nombre)}" aria-pressed="${i===chosen}">
    <svg viewBox="0 0 64 64" aria-hidden="true">${art(p.key,0,0,64)}</svg>
    <span><small>${p.zone}</small><b>${esc(p.item.nombre)}</b></span></button>`
}
function equipmentPage(){
  const extra=unplaced.map(o=>detail(o.nombre,fields(o))).join('')
  if(chosen<0)return '<h2>Equipamiento</h2>'+extra
  return metalDefs()+`<div class="gear-heading"><h2>Equipamiento</h2>
    <button id="allGear" onclick="toggleOutfit()"></button></div>
    <div class="wardrobe">
    <div class="rack">${equipment.slice(0,4).map(gearSlot).join('')}</div>
    <div id="portrait"></div>
    <div class="rack">${equipment.slice(4).map((p,i)=>gearSlot(p,i+4)).join('')}</div></div>
    <section class="piece"><div aria-live="polite" id="effect"></div>
    <button id="oneGear" onclick="togglePiece()"></button></section>
    <p class="gear-note">Toca un objeto para ver su efecto. Mostrar u ocultar piezas solo cambia la ilustración.</p>${extra}`
}
function refreshGear(){
  const get=id=>document.getElementById(id)
  const {item,zone}=equipment[chosen]
  equipment.forEach((p,i)=>{
    if(!p.item)return
    get('slot-'+i).setAttribute('aria-pressed',String(i===chosen))
    get('slot-'+i).classList.toggle('muted',invisible.has(i))
  })
  get('portrait').innerHTML=drawDoll()
  get('effect').innerHTML=`<small>${zone}</small><h3>${esc(item.nombre)}</h3><p>${esc(item.efecto||'')}</p>`
  get('oneGear').textContent=invisible.has(chosen)?'Mostrar pieza':'Ocultar pieza'
  get('allGear').textContent=invisible.size?'Mostrar todo':'Ocultar todo'
}
function choosePiece(i){chosen=i;refreshGear()}
function togglePiece(){
  if(invisible.has(chosen))invisible.delete(chosen)
  else invisible.add(chosen)
  refreshGear()
}
function toggleOutfit(){
  if(invisible.size)invisible.clear()
  else equipment.forEach((p,i)=>{if(p.item)invisible.add(i)})
  refreshGear()
}
