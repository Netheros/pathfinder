// Cada pieza usa el mismo dibujo en la miniatura y en su capa sobre el personaje.
const relics = {
  head: '<path fill="url(#ore)" d="M1 22L17 29L32 19L47 29L63 22L61 32L44 36L32 46L20 36L3 32Z"/><path d="M3 26L19 33L32 23L45 33L61 26" fill="none" stroke="#eceaff"/><path d="M32 17L43 31L32 46L21 31Z" fill="url(#ore)"/><path d="M32 22L38 31L32 40L26 31Z" fill="url(#amethyst)"/><circle cx="14" cy="31" r="2" fill="#543381"/><circle cx="50" cy="31" r="2" fill="#543381"/>',
  face: '<path fill="url(#iron)" d="M5 10Q32 17 59 10L55 30L41 38L34 62Q21 52 21 38L9 30Z"/><path fill="#342123" d="M9 17Q18 14 29 24Q10 35 9 17M55 17Q46 14 35 24Q54 35 55 17"/><g fill="url(#glass)" stroke="#b4b7ce" stroke-width="2.5"><circle cx="17" cy="24" r="9"/><circle cx="47" cy="24" r="9"/></g><path fill="url(#bone)" d="M32 20Q47 37 34 61Q17 44 24 31Z"/><path fill="none" stroke="#9e753f" d="M32 23L34 58M10 13L32 18L54 13"/><path d="M32 8L37 15L32 21L27 15Z" fill="url(#ore)"/><g fill="#40281d"><circle cx="27" cy="36" r="1.5"/><circle cx="28" cy="41" r="1.3"/><circle cx="29" cy="46" r="1"/></g>',
  shoulders: '<path d="M19 11L13 2L32 7L51 2L45 11Q54 17 54 28L61 57L39 61L32 48L24 61L3 57L10 28Q10 17 19 11" fill="url(#velvet)"/><path d="M15 5L32 19L49 5M6 54L21 57L32 19L42 57L58 54" fill="none" stroke="#b9b9cf" stroke-width="2"/><circle cx="32" cy="19" r="5" fill="url(#ore)"/>',
  neck: '<path d="M2 3Q10 24 32 29Q54 24 62 3" fill="none" stroke="#232238" stroke-width="4"/><path d="M2 3Q10 24 32 29Q54 24 62 3" fill="none" stroke="#d6daef" stroke-dasharray="3 1" stroke-width="2.6"/><path d="M32 21L39 29L49 33L46 46L32 61L18 46L15 33L25 29Z" fill="url(#ore)"/><path d="M32 28L42 36L40 46L32 54L24 46L22 36Z" fill="url(#amethyst)"/><path stroke="#f2f2ff" fill="none" d="M25 40L32 32L36 35"/>',
  rod: '<path fill="url(#ore)" d="M28 24L36 24L34 62H30Z"/><path d="M32 32Q8 23 23 5Q17 21 32 23Q47 21 41 5Q56 23 32 32" fill="url(#ore)"/><path d="M32 1L39 11L32 22L25 11Z" fill="url(#glass)" stroke="#bcc6df" stroke-width="2"/><path d="M25 28H39L36 34H28Z" fill="url(#ore)"/>',
  book: '<g transform="rotate(-14 32 32)"><path fill="url(#bone)" d="M11 7H52V57L47 61H9V12Z"/><path fill="url(#velvet)" d="M13 4H54V55H13Q8 56 8 60V11Q8 4 13 4Z"/><path fill="none" d="M15 5V54M19 10H49V49H19ZM34 14L39 25L47 29L39 33L34 44L29 33L21 29L29 25Z" stroke="#cac7e3" stroke-width="1.8"/><circle cx="34" cy="29" r="5" fill="url(#ore)"/></g>'
}
function ring(gem){
  return `<g transform="rotate(24 32 32)"><ellipse cx="32" cy="37" rx="19" ry="22" fill="none" stroke="#4d2915" stroke-width="10"/><ellipse cx="32" cy="37" rx="19" ry="22" fill="none" stroke="url(#ore)" stroke-width="7"/><path d="M10 17L32 5L54 17L45 28L32 31L19 28Z" fill="url(#ore)"/><path d="M32 2L44 13L39 25H25L20 13Z" fill="url(#${gem})" stroke="#c5c7de" stroke-width="2"/><path fill="none" d="M25 13L32 6L36 10" stroke="#f4f4ff" stroke-width="2"/></g>`
}
relics.ward=ring('glass')
relics.food=ring('amethyst')
function metalDefs(){
  return '<svg class="inks" aria-hidden="true"><defs>'+Object.entries({
    ore:['#45445c','#d7d9e7','#757893','#f2f5fc','#505571'],
    amethyst:['#e4caff','#9464c9','#563977','#21172c'],
    iron:['#c9b38e','#534249','#201923','#776357'],
    glass:['#c2fffa','#36bac5','#144b6a','#112135'],
    bone:['#fff1c8','#dbba83','#6e452b'],
    velvet:['#10121a','#342941','#16151e','#323552','#0e0e16']
  }).map(([id,colors])=>`<linearGradient id="${id}" x2="95%" y2="35%">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+'</defs></svg>'
}
// Posición ilustrativa, sin inferir mano dominante ni alterar los modificadores de la ficha.
// Cada pieza se coloca por su campo `ranura` en la ficha, no por el nombre:
// renombrar un objeto no lo hace desaparecer del muñeco. Los dos anillos se
// asignan en el orden en que aparecen en el equipo de la ficha.
const placements=[
  ['head','Frente','frente',299,44],
  ['shoulders','Hombros','hombros',225,185],
  ['rod','Mano','mano',72,132],
  ['ward','Dedo','anillo',66,356],
  ['face','Rostro','rostro',299,79],
  ['neck','Cuello','cuello',298,201],
  ['food','Dedo','anillo',527,443],
  ['book','Permanente','permanente',510,706]
]
const placed=new Set()
const equipment=placements.map(([key,zone,ranura,x,y])=>{
  const item=P.equipo.find(o=>o.ranura===ranura&&!placed.has(o))
  if(item)placed.add(item)
  return {key,zone,x,y,item}
})
const unplaced=P.equipo.filter(item=>!equipment.some(p=>p.item===item))
let chosen=equipment.findIndex(p=>p.item)
const invisible=new Set()
function art(key,x,y,w,h=w){
  return `<g transform="translate(${x} ${y}) scale(${w/64} ${h/64})" stroke="#452210" stroke-width="1">${relics[key]}</g>`
}
function cloak(){
  // Pliegues y ribete de la capa, detrás del cuerpo y de las mangas.
  return `<path d="M170 181Q120 308 112 469Q104 660 15 776L51 764L29 801L101 782L83 814Q212 770 300 808Q470 772 549 812L534 783L586 793Q512 678 493 462L430 181Z" fill="url(#velvet)" stroke="#100e1a" stroke-width="5"/>
    <path d="M123 430Q121 608 37 759L69 743L51 783L117 763L99 798M482 424Q512 672 567 783L522 770L534 794" fill="none" stroke="#9591a6" stroke-width="5"/>
    <path d="M171 396Q131 681 67 747L117 715L81 760L147 730L110 793L203 678M435 386Q461 607 556 772L481 728L512 779L448 745Z" fill="#0c0b14" opacity=".8"/>
    <path d="M107 688L146 542L97 711L153 657M520 738L489 646L544 755" fill="#604b70" opacity=".8"/>`
}
function clasp(x){
  return `<g transform="translate(${x},185)" stroke="#281315" stroke-width="2">
    <path fill="url(#ore)" d="M0 -23L5 -12L17 -16L13 -5L22 1L11 7L13 18L4 13L0 23L-6 13L-16 17L-12 5L-22 -1L-12 -6L-16 -17L-5 -12Z"/>
    <circle r="13" fill="url(#ore)"/><circle r="8" fill="url(#amethyst)"/><path stroke="#f2eaff" d="M-5 -3L-2 -6"/></g>`
}
function fingerBand(x,y,angle,gem){
  return `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="#331514" stroke-width="1.4">
    <path d="M-5 -7Q0 -10 6 -6L6 6Q1 8 -5 7Z" fill="url(#ore)"/>
    <path d="M-8 0L-4 -6H4L8 0L4 6H-4Z" fill="url(#ore)"/>
    <path d="M-5 0L0 -4L5 0L0 4Z" fill="url(#${gem})"/></g>`
}
function overlay(key){
  switch(key){
    case 'head':return art(key,265,23,68,43)
    case 'face':return art(key,259,38,79,77)
    case 'neck':return art(key,257,132,81,106)
    case 'ward':return fingerBand(66,356,-10,'glass')
    case 'food':return fingerBand(527,443,94,'amethyst')
    case 'book':return art(key,462,657,97)
    case 'rod':return `<g stroke="#281318" stroke-width="2">
       <path d="M65 179L79 179L77 314L67 314ZM67 370L77 370L76 470L68 470Z" fill="url(#ore)"/>
       <path d="M65 240L79 236V303L66 307ZM66 382L78 380V428L66 430Z" fill="#312540"/>
       <path d="M65 250L79 245M65 261L79 256M65 272L79 267M65 283L79 278M65 294L79 289M66 393L78 389M66 404L78 400M66 415L78 411" stroke="#a8a1b7"/>
       ${art(key,8,104,128,117)}<path d="M72 451L82 464L72 483L62 464Z" fill="url(#ore)"/>
       <path d="M72 459L76 465L72 474L68 465Z" fill="url(#glass)"/></g>`
    case 'shoulders':return `<path d="M225 185Q298 231 371 185M225 185Q298 255 371 185" stroke="#281210" stroke-width="6" fill="none"/>
      <path d="M225 185Q298 231 371 185M225 185Q298 255 371 185" stroke="#d4d2e0" stroke-width="3" stroke-dasharray="5 2" fill="none"/>
      ${clasp(225)}${clasp(371)}`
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
      <circle cx="${focus.x}" cy="${focus.y}" r="${chosen===0?36:chosen===3||chosen===6?26:44}" stroke-dasharray="13 6"/>
      <circle cx="${focus.x}" cy="${focus.y}" r="${chosen===0?40:chosen===3||chosen===6?30:48}" opacity=".7"/></g>`:''}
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
