// Ficha interactiva de Netheros. Los datos (P, I, G, J) vienen de data.js,
// generado en el build desde los YAML canónicos de la campaña.
// El estado de partida (PG, espacios, notas...) vive solo en localStorage
// de este navegador; nada se persiste en el repositorio.

// --- Iconos ---------------------------------------------------------------
// Trazos SVG 24x24 dibujados a mano; el índice es el que usa icon().
const paths = [
  'M2 5l5 6 5-9 5 9 5-6-3 13H5z M5 21h14',
  'M12 1L2 7v11l10 5 10-5V7z M2 7l10-2 10 2-4 10H6L2 7 M6 17l6-12 6 12M6 17l6 6 6-6',
  'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M12 7v9M8 11h8',
  'M3 5h18v15H3z M7 2v6m10-6v6M7 12h10M7 16h6',
  'M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
  'M4 20V9a8 7 0 0116 0v11z M7 20v-7h10v7M9 9h6',
  'M2 21L17 6M6 17Q4 2 22 2q0 17-16 15M11 12h6',
  'M3 21l5-1L22 6l-4-4L4 16z M14 6l4 4',
  'M3 21l6-6M4 11l9 9M8 13L18 3l4-1-1 5-10 10',
  'M3 3q18 0 18 18L3 3M2 22L20 4M14 4h6v6',
  'M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5z',
  'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M3 2v4M1 4h4',
  'M1 12Q12-3 23 12 12 27 1 12z M16 12a4 4 0 11-8 0 4 4 0 118 0',
  'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
]
const icon = i => '<svg viewBox="0 0 24 24"><path d="' + paths[i] + '"/></svg>'

// --- Utilidades y estado --------------------------------------------------
const names = ['Resumen', 'Habilidades', 'Grimorio', 'Inventario',
               'Jocorax', 'Notas', 'Dotes y aptitudes', 'Equipamiento']
const entries = Object.entries
const sign = n => n >= 0 ? '+' + n : n
const esc = x => String(x)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const label = s => friendly(s)
const state = JSON.parse(localStorage.netherosTrono || '{}')
const save = () => localStorage.netherosTrono = JSON.stringify(state)
const row = (a, b) => '<div class=row>' + a + '<span>' + b + '</span></div>'
const box = (i, n, x) => '<div class=box><h3>' + icon(i) + n + '</h3>' + x + '</div>'
const detail = (n, x, s = '') =>
  '<details><summary>' + esc(n) + '<span>' + esc(s) + '</span></summary>' + x + '</details>'

// Elementos fijos de index.html, referenciados explícitamente.
const el = id => document.getElementById(id)
const identityEl = el('identity'), topbarEl = el('topbar'), tabsEl = el('tabs')
const viewEl = el('view'), diceEl = el('dice'), facesEl = el('faces')
const historyEl = el('historyList'), toastEl = el('toast')

// --- Cabecera -------------------------------------------------------------
identityEl.innerHTML = `<div class="edition">Pathfinder <span>◆</span> 1.ª edición</div>
<div class="title"><h1>${esc(P.identidad.nombre)}</h1>
<div class="seal"><small>Nivel</small><strong>${P.clase.nivel}</strong></div></div>
<p>${[P.clase.nombre,P.identidad.raza,P.identidad.alineamiento].map(esc).join('<span>◆</span>')}</p>
<div class="school">${esc(P.clase.especializacion.escuela)} · ${esc(P.clase.especializacion.subescuela)}</div>`
topbarEl.innerHTML = icon(0) + '<span>La maldición del trono carmesí</span>' +
  '<button class="print" aria-label="Imprimir sección" title="Imprimir sección" onclick="window.print()">' +
  '<svg viewBox="0 0 24 24"><path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM17 11h2"/></svg></button>' +
  '<button onclick="dice.showModal()">' + icon(1) + ' Tirar dados</button>'
facesEl.innerHTML = [3, 4, 6, 8, 10, 12, 20, 100]
  .map(n => '<button onclick="roll(0,0,' + n + ')">d' + n + '</button>').join('')

// --- Dados ----------------------------------------------------------------
let timer, tab = 0
function roll(a, m, d = 20) {
  const v = Math.floor(Math.random() * d) + 1
  const t = (a ? a + ' · ' : '') + 'd' + d + ' (' + v + ') ' + (m ? sign(m) : '') + ' = ' + (v + m)
  historyEl.insertAdjacentHTML('afterbegin', '<p>' + esc(t) + '</p>')
  toastEl.textContent = t
  toastEl.hidden = diceEl.open
  clearTimeout(timer)
  timer = setTimeout(() => toastEl.hidden = true, 4000)
}
const check = (n, m) => '<button onclick="roll(\'' + n + '\',' + m + ')">' + icon(1) + sign(m) + '</button>'

// Renderiza cualquier subárbol del YAML como campos etiqueta · valor.
function fields(o) {
  if (o == null) return ''
  if (typeof o != 'object') return esc(typeof o == 'boolean' ? o ? 'Sí' : 'No' : o)
  return entries(o)
    .filter(([k, v]) => v != null && v !== '' && (!Array.isArray(v) || v.length) && k != 'verificacion')
    .map(([k, v]) => '<div class=field>' +
      (Array.isArray(o) ? '' : '<b>' + esc(label(k)) + '</b> · ') + fields(v) + '</div>')
    .join('')
}
const caption = {
  heroe_de_korvosa:'Héroe de Korvosa', dotes_y_capacidades_de_familiar:'Dotes y capacidades de familiar',
  sabiduria:'Sabiduría', averiguar_intenciones:'Averiguar intenciones', artesania_escultura:'Artesanía (escultura)',
  linguistica:'Lingüística', percepcion:'Percepción', tasacion:'Tasación', saber_arcano:'Saber (arcano)',
  saber_dungeons:'Saber (mazmorras)',saber_geografia:'Saber (geografía)',saber_ingenieria:'Saber (ingeniería)',
  saber_religion:'Saber (religión)', saber_los_planos:'Saber (los planos)', descripcion:'Descripción',
  duracion:'Duración',tirada_de_salvacion:'Tirada de salvación', alias_en_ingles:'Nombre en inglés',pagina:'Página',
  area:'Área', bonificacion:'Bonificación', dano:'Daño', tamano:'Tamaño', accion:'Acción', usos_por_dia:'Usos por día',
  formula:'Fórmula', ubicacion:'Ubicación',bmc:'BMC',dmc:'DMC',linguistica:'Lingüística',
  constitucion:'Constitución', iniciativa:'Iniciativa', clase_de_armadura:'Clase de armadura',
  puntos_de_golpe:'Puntos de golpe', nivel_lanzador:'Nivel de lanzador',especializacion:'Especialización'
}
function friendly(k) {
  return caption[k] || (k.startsWith('saber_') ? 'Saber ('+k.slice(6)+')' : k[0].toUpperCase()+k.slice(1).replaceAll('_',' '))
}
const marks=['FUE','DES','CON','INT','SAB','CAR']
const banner=(title,body,style='')=>`<section class="panel ${style}"><h2>${title}</h2>${body}</section>`
function attributes(p) {
  return banner('Características',`<div class="attr legend"><span>Característica</span><span>Valor</span><span>Mod.</span></div>`+
    entries(p.atributos).map(([k,v],i)=>`<button class="attr" onclick="roll('${label(k)}',${v.modificador})"
      title="Tirar por ${label(k)}"><span><em>${marks[i]}</em>${label(k)}</span>
      <strong>${v.valor}</strong><b>${icon(1)}${sign(v.modificador)}</b></button>`).join(''),'abilities')
}
function hp(k,max){
  const n=Math.min(state[k]??max,max)
  return banner('Puntos de golpe',`<div class="vital">
     <div class="hp">${icon(10)}<strong>${n}</strong> / ${max}</div>
     <progress max="${max}" value="${Math.max(0,n)}" aria-label="Puntos de golpe restantes"></progress>
     <div class="adjust"><button onclick="heal(-1)">− Daño</button>
       <input id="amount" type="number" min="1" value="1" aria-label="Cantidad">
       <button onclick="heal(1)">+ Curar</button></div></div>`)
}
function heal(s){
  const k=tab===4?'raven':'hp',max=(tab===4?J:P).combate.puntos_de_golpe.total
  if(amount.reportValidity() && amount.valueAsNumber>0){
    state[k]=Math.min(max,Math.min(state[k]??max,max)+s*amount.valueAsNumber)
    save()
    render(tab)
  }
}
// --- Resumen (ficha principal y familiar) ---
function summary(p){
  const c=p.combate, a=c.clase_de_armadura, m=c.maniobras
  const armor=banner('Clase de armadura',`<div class="armor">
    <div><b>${a.toque}</b>Toque</div>
    <div class="shield"><svg viewBox="0 0 80 90"><path d="M40 3Q25 12 6 11V39Q7 67 40 86Q73 67 74 39V11Q55 12 40 3Z" fill="#681d20" stroke="#996423" stroke-width="3"/><path d="M40 9Q25 17 11 16V39Q12 64 40 80Q68 64 69 39V16Q55 17 40 9Z" stroke="#ebcf94"/></svg>
    <strong>${a.total}</strong><small>CA</small></div>
    <div><b>${a.desprevenido}</b>Desprevenido</div></div>`)
  const saves=banner('Salvaciones',['fortaleza','reflejos','voluntad'].map((k,i)=>
    row('<span>'+icon([2,9,12][i])+label(k)+'</span>',check(label(k),p.salvaciones[k].total))).join(''),'saves')
  const offense=banner('Combate',row('Iniciativa',check('Iniciativa',c.iniciativa.total))+
    row('Ataque base','<strong>'+sign(c.ataque_base)+'</strong>')+
    `<div class="maneuvers"><span title="Bonificador de maniobras de combate">BMC <b>${sign(m.bmc)}</b></span>
    <span title="Defensa contra maniobras de combate">DMC <b>${m.dmc}</b></span></div>`)
  const quick=p===P?`<div class="quick">
    <button onclick="go(6)">${icon(11)}<span><b>Aptitudes</b>${summaryPowers()}</span></button>
    <button onclick="go(2)">${icon(4)}<span><b>Grimorio</b>${G.conjuros.length} conjuros · Nivel de lanzador ${P.clase.nivel_lanzador}</span></button>
    <button onclick="go(4)">${icon(6)}<span><b>${esc(J.identidad.nombre)}</b>${esc(J.identidad.raza)} · ${Math.min(state.raven??J.combate.puntos_de_golpe.total,J.combate.puntos_de_golpe.total)} PG</span></button>
    </div>`:''
  return `<div class="sheet">${attributes(p)}
    <div class="stack">${hp(p===J?'raven':'hp',c.puntos_de_golpe.total)}${armor}</div>
    <div class="stack">${saves}${offense}</div></div>${quick}
    <h2>Detalles de ${esc(p.identidad.nombre)}</h2><div class="columns">`+
    entries(p).filter(([k])=>p!==P||!['aptitudes','dotes_y_capacidades_de_clase'].includes(k))
    .filter(([k])=>!['atributos','habilidades','equipo','lanzamiento_de_conjuros'].includes(k))
    .map(([k,v])=>detail(label(k),fields(v))).join('')+'</div>'
}
function counter(k,n,max=999999){return '<input type=number aria-label="'+k+'" min=0 max='+max+' value="'+(Math.min(state[k]??n,max))+'" onchange="if(this.validity.valid&&this.value!==\'\'){state[\''+k+'\']=+this.value;save()}else this.value=state[\''+k+'\']??'+n+'">'}
const magic=P.lanzamiento_de_conjuros
const levels=Object.keys(magic.espacios_por_nivel).map(k=>Number(k.split('_')[1]))
const slots=i=>magic.espacios_por_nivel['nivel_'+i]
const special=i=>slots(i).bonificacion_escuela_especialista
const normal=i=>slots(i).total-special(i)
// --- Grimorio y espacios de conjuro ---
function book(){
  return '<h2>Espacios de conjuro</h2><div class="slots">'+levels.map(i=>
    `<div class="box"><h3>Nivel ${i}</h3>
      <p>CD ${magic.dificultad_salvacion.base_por_nivel['nivel_'+i]} / ${magic.dificultad_salvacion.conjuracion_por_nivel['nivel_'+i]}</p>
      ${i?'<label>Base '+counter('Nivel'+i,normal(i),normal(i))+'</label><label>Conj. '+counter('Conjuración'+i,special(i),special(i))+'</label>':slots(i).total+' trucos<br>Sin gasto'}</div>`
  ).join('')+'</div><p>CD normal / Conjuración · Conj. indica el espacio de especialista.</p>'+
    detail('Reglas de preparación',fields(magic.notas))+
    '<button onclick="resetSlots()">Recuperar espacios</button><h2>Grimorio</h2>'+
    '<div class="controls"><input type="search" id="q" aria-label="Buscar conjuro" placeholder="Buscar conjuro" oninput="filterBook()">'+
    '<select aria-label="Nivel" id="l" onchange="filterBook()"><option value="">Todos los niveles</option>'+
    levels.map(i=>'<option value='+i+'>Nivel '+i+'</option>').join('')+'</select>'+
    '<select aria-label="Escuela" id="e" onchange="filterBook()"><option value="">Todas las escuelas</option>'+
    [...new Set(G.conjuros.map(x=>x.escuela))].sort().map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><div id="list"></div>'
}
// --- Habilidades ---
function skills(){
  return '<h2>Habilidades</h2><div class="columns">'+entries(P.habilidades).map(([k,v])=>
    row(detail(label(k),fields(v)),check(label(k),v.total))).join('')+
    '</div><h2>Idiomas</h2>'+P.idiomas.map(esc).join(' · ')
}
// --- Inventario ---
function inventory(){
  return '<h2>Riqueza</h2><div class="money">'+entries(I.riqueza).map(([k,v])=>
    '<label>'+k.toUpperCase()+' '+counter(k+v,v)+'</label>').join('')+
    '</div><button class="equip-link" onclick="go(7)">Ver equipo sobre Netheros</button><h2>Equipo</h2><div class="columns">'+P.equipo.map(x=>detail(x.nombre,fields(x))).join('')+'</div>'+
    ['consumibles','objetos_varios'].map(k=>'<h2>'+label(k)+'</h2><div class="columns">'+I[k].map(x=>
    row(detail(x.nombre,fields({...x,cantidad:null})),counter(k+encodeURIComponent(x.nombre).replaceAll(String.fromCharCode(39),'%27')+'-'+x.cantidad,x.cantidad))).join('')+'</div>').join('')
}
// --- Navegación entre pestañas ---
function render(i){
  tab=i
  tabsEl.innerHTML=[0,1,6,2,7,3,4,5].map(j=>
    '<button '+(j===i?'class="active" aria-current="page"':'')+' onclick="go('+j+')">'+icon(j===7?8:j===6?13:j+2)+names[j]+'</button>').join('')
  viewEl.innerHTML=[
    ()=>summary(P), skills, book, inventory,
    ()=>'<h2>Jocorax · Cuervo familiar</h2>'+summary(J)+detail('Habilidades',fields(J.habilidades)),
    ()=>'<h2>Notas de sesión</h2><textarea aria-label="Notas de sesión" oninput="state.notes=this.value;save()" placeholder="Anota pistas, encuentros y tareas pendientes…">'+esc(state.notes||'')+'</textarea>',
    talents, equipmentPage
  ][i]()
  if(i===2)filterBook()
  if(i===6)refreshJump()
  if(i===7 && chosen>=0)refreshGear()
}
function go(i) {
  if ([6,7].includes(i) || ['#aptitudes','#equipamiento'].includes(location.hash)) {
    history.replaceState(null,'',location.pathname+location.search+(i===7?'#equipamiento':i===6?'#aptitudes':''))
  }
  render(i)
  if(i===6 || i===7 || tabsEl.getBoundingClientRect().top<=1 || viewEl.getBoundingClientRect().top<0) {
    window.scrollTo(0,window.scrollY+viewEl.getBoundingClientRect().top-tabsEl.offsetHeight-18)
  }
}
function resetSlots(){for(let k in state)if(/^(Nivel|Conjuración)\d/.test(k))delete state[k];save();render(2)}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function filterBook(){let arr=G.conjuros.filter(x=>(!l.value||x.nivel==l.value)&&(!e.value||x.escuela==e.value)&&norm(x.nombre+' '+x.alias_en_ingles).includes(norm(q.value)));list.innerHTML=arr.length+' conjuros'+arr.map(x=>detail(x.nombre,fields(x),'Nivel '+x.nivel+' · '+x.escuela)).join('')}
const powers=()=>entries(P.aptitudes)
const powerName=k=>k==='heroe_de_korvosa'?'Héroe de Korvosa':label(k)
const limit=p=>p.uso?.pies_por_dia??p.uso?.usos_por_dia
const poolKey=k=>(P.aptitudes[k]?.uso?.pies_por_dia?'pies:':'uso:')+k
function available(k,max){
  const saved=state[poolKey(k)]
  // El contador antiguo solo distinguía entre gastado y disponible.
  const legacy=k==='paso_dimensional'&&state['uso:'+k]===0?0:max
  return Math.max(0,Math.min(max,saved??legacy))
}
function summaryPowers(){
  return powers().filter(([,p])=>limit(p)).map(([k,p])=>
    powerName(k)+' '+available(k,limit(p))+'/'+limit(p)+(p.uso.pies_por_dia?' pies':'')).join(' · ')
}
const sources={
  mago:['Reglamento básico · Mago','coreRulebook/classes/wizard.html'],
  familiar:['Reglamento básico · Familiares','coreRulebook/classes/wizard.html'],
  escuela:['Guía del jugador avanzada · Teletransporte','advancedPlayersGuide/coreClasses/wizard.html'],
  dotes:['Reglamento básico · Dotes','coreRulebook/feats.html'],
  pergaminos:['Reglamento básico · Creación de pergaminos','coreRulebook/magicItems/magicItemCreation.html'],
  descubrimientos:['Magia definitiva · Descubrimientos arcanos','ultimateMagic/spellcastingClassOptions/wizard.html'],
  magia:['Reglamento básico · Magia','coreRulebook/magic.html'],
  puerta:['Reglamento básico · Puerta dimensional','coreRulebook/spells/dimensionDoor.html'],
  ficha:['Ficha de Netheros · Campaña','https://github.com/Netheros/pathfinder/blob/main/la-maldicion-del-trono-carmesi/ficha_netheros.yaml']
}
function citation(id){
  const [book,url]=sources[id]||sources.ficha
  return `<a target="_blank" rel="noopener noreferrer" href="${url.startsWith('https:')?url:'https://legacy.aonprd.com/'+url}">${book}</a>`
}
function powerControl(k,p){
  const max=limit(p)
  if(!max)return ''
  const n=available(k,max)
  if(p.uso.pies_por_dia){
    const step=p.uso.incremento_pies
    return `<div class="jump"><div class="jump-input">
      <label>Pies por salto<input id="distance" type="number" value="${step}" min="${step}" max="${max}" step="${step}" oninput="refreshJump()"></label>
      <label>Acompañantes<input id="company" type="number" value="0" min="0" max="${max/step-1}" step="1" oninput="refreshJump()"></label></div>
      <div class="uses"><strong id="remaining" aria-live="polite">${n} / ${max} pies</strong>
      <button id="spend" onclick="changePower('paso_dimensional',-1)">Gastar ${step} pies</button>
      <button id="restore" onclick="changePower('paso_dimensional',1)">Devolver ${step} pies</button></div>
      <span id="jumpInfo" role="status"></span></div>`
  }
  return `<div class="uses" id="charge"><strong aria-live="polite">${n} / ${max} usos</strong>
    <button onclick="changePower('${k}',-1)" ${n?'':'disabled'}>Usar</button>
    <button onclick="changePower('${k}',1)" ${n===max?'disabled':''}>Recuperar 1</button></div>`
}
function refreshJump(){
  const el=id=>document.getElementById(id)
  if(!el('distance'))return
  const p=P.aptitudes.paso_dimensional,max=limit(p),n=available('paso_dimensional',max)
  const d=el('distance'),c=el('company')
  const cost=d.validity.valid&&c.validity.valid ? d.valueAsNumber*(1+c.valueAsNumber):0
  el('remaining').textContent=n+' / '+max+' pies'
  el('spend').disabled=!cost||cost>n
  el('restore').disabled=!cost||n+cost>max
  el('spend').textContent=cost?'Gastar '+cost+' pies':'Gastar'
  el('restore').textContent=cost?'Devolver '+cost+' pies':'Devolver'
  el('jumpInfo').textContent=!cost?'Introduce una distancia en tramos de 5 pies y un número entero de acompañantes.':cost>n?'Reserva insuficiente para otro salto de este coste.':''
  return cost
}
function changePower(k,direction){
  const p=P.aptitudes[k],max=limit(p)
  const cost=p.uso.pies_por_dia?refreshJump():1
  const next=available(k,max)+direction*cost
  if(!cost||next<0||next>max)return
  state[poolKey(k)]=next
  save()
  if(p.uso.pies_por_dia)refreshJump()
  else document.getElementById('charge').outerHTML=powerControl(k,p)
}
function recoverPowers(){
  powers().forEach(([k])=>{delete state['uso:'+k];delete state['pies:'+k]})
  save()
  render(6)
}
function tip(k){
  const nl=P.clase.nivel_lanzador,level=P.clase.nivel,int=P.atributos.inteligencia.modificador
  const conc=nl+int,feats=P.dotes_y_capacidades_de_clase
  const pen=nl+feats.filter(x=>['penetracion','penetracion_mayor'].includes(x.clave)).length*2
  const test=(label,n)=>`<button onclick="roll('${label}',${n})">${icon(1)}${label} ${sign(n)}</button>`
  switch(k){
    case 'encantamiento_del_convocador':return `Convocar monstruo III y IV · ${nl} + ${Math.max(1,Math.floor(level/2))} = ${nl+Math.max(1,Math.floor(level/2))} asaltos.`
    case 'desplazamiento':return `Alcance de ${esc(P.aptitudes.desplazamiento.alcance.actual)} · 3 + ${int} de Inteligencia = ${3+int} usos diarios.`
    case 'paso_dimensional':return 'Coste en pies = distancia × viajeros, incluido Netheros.'
    case 'dureza':return `Con ${level} DG aporta ${Math.max(3,level)} PG en total. La ficha registra ${P.combate.puntos_de_golpe.total} PG.`
    case 'iniciativa':return `Destreza ${sign(P.atributos.destreza.modificador)} · Dote +4`+test('Iniciativa',P.combate.iniciativa.total)
    case 'alerta':return ['percepcion','averiguar_intenciones'].map(id=>{
      const h=P.habilidades[id]
      return label(id)+' · Con Jocorax '+sign(h.total)+' · Sin él '+sign(h.total-h.bonificadores.dote_alerta)
    }).join('<br>')
    case 'penetracion':case 'penetracion_mayor':return `Nivel de lanzador ${nl} + ${pen-nl} de dotes`+test('Superar RC',pen)
    case 'combate':return `Concentración habitual ${sign(conc)} · A la defensiva ${sign(conc+4)}`+
        test('A la defensiva',conc+4)
    case 'soltura':return `Telaraña · CD ${magic.dificultad_salvacion.base_por_nivel.nivel_2} + 1 = ${magic.dificultad_salvacion.conjuracion_por_nivel.nivel_2} de Reflejos.`
    case 'escuela':return levels.filter(i=>i>0).map(i=>'N'+i+' · '+normal(i)+' + '+special(i)).join('  /  ')
    default:return ''
  }
}
function referenceCard(k,p,title){
  const extra={desplazamiento:'puerta',estudiante:'magia',combate:'magia',penetracion:'magia',penetracion_mayor:'magia',alerta:'dotes',opuestas:'descubrimientos'}[k]
  const line=tip(k)
  const tags=[p.tipo,p.uso?.accion&&'Acción '+p.uso.accion,...Object.values(p.valores_actuales||{})].filter(Boolean).join(' · ')
  const calc=k==='combate'?'<p>Por nivel de conjuro</p><div class="dc-table">'+levels.map(i=>'<span>Nivel '+i+'<b>CD '+(15+2*i)+'</b></span>').join('')+'</div>':''
  return `<section class="box ability">
    <h3>${icon(limit(p)?11:13)}${esc(title)}</h3>
    <div class="tags">${esc(tags)}</div>
    <p>${esc(p.descripcion)}</p>
    ${line?'<div class="effect-line">'+line+'</div>':''}
    ${powerControl(k,p)}
    <details><summary>Ejemplo y reglas</summary><div class="reference">
    ${p.alcance?.formula?'<p>'+esc(p.alcance.formula)+'.</p>':''}
    <p>${esc(p.ejemplo||'')}</p>${calc}
    ${citation(p.referencia)}${extra?citation(extra):''}
    </div></details></section>`
}
// --- Dotes y aptitudes ---
function talents(){
  const cards=powers().sort((a,b)=>Number(!!limit(b[1]))-Number(!!limit(a[1])))
  return `<div class="handbook">
    <div class="controls"><input type="search" id="lookup" aria-label="Buscar en dotes y aptitudes" placeholder="Buscar por nombre, efecto o conjuro…" oninput="filterTalents()">
    <button id="toggleRules" onclick="expandRules(this)">Abrir ejemplos</button></div>
    <div class="group"><h2>Aptitudes especiales</h2><div class="grid talents">
    ${cards.map(([k,p])=>referenceCard(k,p,powerName(k))).join('')}</div>
    <button class="restore" onclick="recoverPowers()">Recuperar recursos diarios</button></div>
    <div class="group"><h2>Dotes y capacidades de clase</h2><div class="grid talents">
    ${P.dotes_y_capacidades_de_clase.map(d=>referenceCard(d.clave,d,d.nombre)).join('')}</div></div>
    <p id="noneFound" hidden>No hay coincidencias. Prueba con «salvación» o «concentración».</p>
    </div>`
}
function filterTalents(){
  const term=norm(document.getElementById('lookup').value.trim())
  document.querySelectorAll('.ability').forEach(card=>card.hidden=!norm(card.textContent).includes(term))
  document.querySelectorAll('.handbook .group').forEach(g=>g.hidden=!g.querySelector('.ability:not([hidden])'))
  document.getElementById('noneFound').hidden=!!document.querySelector('.ability:not([hidden])')
}
function expandRules(button){
  const open=button.textContent==='Abrir ejemplos'
  document.querySelectorAll('.ability details').forEach(d=>d.open=open)
  button.textContent=open?'Cerrar ejemplos':'Abrir ejemplos'
}

if(location.hash==='#equipamiento') go(7)
else if(location.hash==='#aptitudes') go(6)
else render(0)
