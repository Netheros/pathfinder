const paths=['M2 5l5 6 5-9 5 9 5-6-3 13H5z M5 21h14','M12 1L2 7v11l10 5 10-5V7z M2 7l10-2 10 2-4 10H6L2 7 M6 17l6-12 6 12M6 17l6 6 6-6','M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M12 7v9M8 11h8','M3 5h18v15H3z M7 2v6m10-6v6M7 12h10M7 16h6','M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14','M4 20V9a8 7 0 0116 0v11z M7 20v-7h10v7M9 9h6','M2 21L17 6M6 17Q4 2 22 2q0 17-16 15M11 12h6','M3 21l5-1L22 6l-4-4L4 16z M14 6l4 4','M3 21l6-6M4 11l9 9M8 13L18 3l4-1-1 5-10 10','M3 3q18 0 18 18L3 3M2 22L20 4M14 4h6v6','M12 21L3 12C-2 4 8 0 12 7c4-7 14-3 9 5z','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M3 2v4M1 4h4','M1 12Q12-3 23 12 12 27 1 12z M16 12a4 4 0 11-8 0 4 4 0 118 0','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z']
const icon=i=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>',names=['Resumen','Habilidades','Grimorio','Inventario','Jocorax','Notas','Dotes y aptitudes'],entries=Object.entries,sign=n=>n>=0?'+'+n:n,esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),label=s=>s[0].toUpperCase()+s.slice(1).replaceAll('_',' '),state=JSON.parse(localStorage.netherosTrono||'{}'),save=()=>localStorage.netherosTrono=JSON.stringify(state),row=(a,b)=>'<div class=row>'+a+'<span>'+b+'</span></div>',box=(i,n,x)=>'<div class=box><h3>'+icon(i)+n+'</h3>'+x+'</div>',detail=(n,x,s='')=>'<details><summary>'+esc(n)+'<span>'+esc(s)+'</span></summary>'+x+'</details>'
identity.innerHTML='<b>Pathfinder · 1ª edición</b><h1>'+esc(P.identidad.nombre)+'</h1><p style="font:22px Georgia">'+esc(P.clase.nombre)+' de nivel '+P.clase.nivel+'</p><p>'+[P.identidad.raza,P.identidad.alineamiento,P.clase.especializacion.escuela].map(esc).join('<span>◆</span>')+'</p>'
topbar.innerHTML=icon(0)+'La maldición del trono carmesí<button onclick="dice.showModal()">'+icon(1)+' Tirar dados</button>'
faces.innerHTML=[3,4,6,8,10,12,20,100].map(n=>'<button onclick="roll(0,0,'+n+')">d'+n+'</button>').join('')
let timer,tab=0
function roll(a,m,d=20){let v=Math.floor(Math.random()*d)+1,t=(a?a+' · ':'')+'d'+d+' ('+v+') '+(m?sign(m):'')+' = '+(v+m);historyList.insertAdjacentHTML('afterbegin','<p>'+esc(t)+'</p>');toast.textContent=t;toast.hidden=dice.open;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,4000)}
const check=(n,m)=>'<button onclick="roll(\''+n+'\','+m+')">'+icon(1)+sign(m)+'</button>'
function fields(o){if(o==null)return '';if(typeof o!='object')return esc(typeof o=='boolean'?o?'Sí':'No':o);return entries(o).filter(([k,v])=>v!=null&&v!==''&&(!Array.isArray(v)||v.length)&&k!='verificacion').map(([k,v])=>'<div class=field>'+(Array.isArray(o)?'':'<b>'+label(k)+'</b> · ')+fields(v)+'</div>').join('')}
function hp(k,max){let n=Math.min(state[k]??max,max);return box(10,'Puntos de golpe','<div class=hp>'+n+' <span>/ '+max+'</span></div><progress max="'+max+'" value="'+Math.max(0,n)+'"></progress><div class=controls><input id=amount type=number min=1 value=1 aria-label="Cantidad"><button onclick="heal(-1)">Daño</button><button onclick="heal(1)">Curar</button></div>')}
function heal(s){let k=tab?'raven':'hp',max=(tab?J:P).combate.puntos_de_golpe.total;if(amount.value>0&&amount.validity.valid){state[k]=Math.min(max,(state[k]??max)+s*amount.value);save();render(tab)}}
function summary(p){let c=p.combate,a=c.clase_de_armadura;return '<h2>Atributos</h2><div class=stats>'+entries(p.atributos).map(([k,v],i)=>'<button class=stat onclick="roll(\''+label(k)+'\','+v.modificador+')">'+icon(i+8)+label(k)+'<strong>'+v.valor+'</strong><b>'+sign(v.modificador)+'</b></button>').join('')+'</div><div class=grid>'+hp(tab?'raven':'hp',c.puntos_de_golpe.total)+box(2,'Defensa',row('Clase de armadura',a.total)+row('Toque',a.toque)+row('Desprevenido',a.desprevenido))+box(13,'Salvaciones',['fortaleza','reflejos','voluntad'].map(k=>row(label(k),check(label(k),p.salvaciones[k].total))).join(''))+'</div><h2>Combate</h2><div class=grid>'+box(8,'Iniciativa',check('Iniciativa',c.iniciativa.total))+box(1,'Ataque base',sign(c.ataque_base))+box(2,'Maniobras','BMC '+sign(c.maniobras.bmc)+' · DMC '+c.maniobras.dmc)+'</div>'+(p===P?'<button class="shortcut" onclick="render(6)">'+icon(13)+'Dotes y aptitudes especiales</button>':'')+entries(p).filter(([k])=>p!==P||!['aptitudes','dotes_y_capacidades_de_clase'].includes(k)).filter(([k])=>!['atributos','habilidades','equipo','lanzamiento_de_conjuros'].includes(k)).map(([k,v])=>detail(label(k),fields(v))).join('')}
function counter(k,n,max=999999){return '<input type=number aria-label="'+k+'" min=0 max='+max+' value="'+(Math.min(state[k]??n,max))+'" onchange="if(this.validity.valid&&this.value!==\'\'){state[\''+k+'\']=+this.value;save()}else this.value=state[\''+k+'\']??'+n+'">'}
const magic=P.lanzamiento_de_conjuros
const levels=Object.keys(magic.espacios_por_nivel).map(k=>Number(k.split('_')[1]))
const slots=i=>magic.espacios_por_nivel['nivel_'+i]
const special=i=>slots(i).bonificacion_escuela_especialista
const normal=i=>slots(i).total-special(i)
function book(){return '<h2>Espacios disponibles</h2><div class=stats>'+levels.map(i=>'<div class=box>Nivel '+i+'<p>CD '+magic.dificultad_salvacion.base_por_nivel['nivel_'+i]+' / '+magic.dificultad_salvacion.conjuracion_por_nivel['nivel_'+i]+'</p>'+(i?counter('Nivel'+i,normal(i),normal(i))+'<p>Conj.</p>'+counter('Conjuración'+i,special(i),special(i)):slots(i).total+' trucos<br>Sin gasto')+'</div>').join('')+'</div>CD normal / Conjuración · Conj. indica el espacio de especialista.'+detail('Reglas de preparación',fields(P.lanzamiento_de_conjuros.notas))+'<button onclick="resetSlots()">Recuperar espacios</button><br><br><h2>Grimorio</h2><div class=controls><input id=q placeholder="Buscar conjuro" oninput="filterBook()"><select id=l onchange="filterBook()"><option value="">Todos los niveles</option>'+levels.map(i=>'<option value='+i+'>Nivel '+i+'</option>').join('')+'</select><select id=e onchange="filterBook()"><option value="">Todas las escuelas</option>'+[...new Set(G.conjuros.map(x=>x.escuela))].sort().map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><div id=list></div>'}
function resetSlots(){for(let k in state)if(/^(Nivel|Conjuración)\d/.test(k))delete state[k];save();render(2)}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function filterBook(){let arr=G.conjuros.filter(x=>(!l.value||x.nivel==l.value)&&(!e.value||x.escuela==e.value)&&norm(x.nombre+' '+x.alias_en_ingles).includes(norm(q.value)));list.innerHTML=arr.length+' conjuros'+arr.map(x=>detail(x.nombre,fields(x),'Nivel '+x.nivel+' · '+x.escuela)).join('')}
function render(i){tab=i;tabs.innerHTML=[0,1,6,2,3,4,5].map(j=>'<button class="'+(j==i?'active':'')+'" onclick="render('+j+')">'+icon(j===6?13:j+2)+names[j]+'</button>').join('')
view.innerHTML=[()=>summary(P),()=>'<h2>Habilidades</h2>'+entries(P.habilidades).map(([k,v])=>row(detail(label(k),fields(v)),check(label(k),v.total))).join('')+detail('Idiomas',fields(P.idiomas)),book,()=>'<h2>Riqueza</h2><div class=controls>'+entries(I.riqueza).map(([k,v])=>'<label>'+k.toUpperCase()+' '+counter(k+v,v)+'</label>').join('')+'</div><h2>Equipo</h2>'+P.equipo.map(x=>detail(x.nombre,fields(x))).join('')+['consumibles','objetos_varios'].map(k=>'<br><h2>'+label(k)+'</h2>'+I[k].map((x,j)=>row(detail(x.nombre,fields({...x,cantidad:null})),counter(k+encodeURIComponent(x.nombre).replaceAll(String.fromCharCode(39),'%27')+'-'+x.cantidad,x.cantidad))).join('')).join(''),()=>'<h2>Jocorax · Cuervo familiar</h2>'+summary(J)+detail('Habilidades',fields(J.habilidades)),()=>'<h2>Notas de sesión</h2><textarea oninput="state.notes=this.value;save()" placeholder="Anota pistas, encuentros y tareas pendientes…">'+esc(state.notes||'')+'</textarea>',talents][i]();if(i===2)filterBook()}
const powers = () => entries(P.aptitudes)
const powerName = k => k === 'heroe_de_korvosa' ? 'Héroe de Korvosa' : label(k)
function available(k, max) {
  return Math.max(0, Math.min(max, state['uso:'+k] ?? max))
}
function changePower(index, delta) {
  const [k, power] = powers()[index]
  const max = power.uso.usos_por_dia
  state['uso:'+k] = Math.max(0, Math.min(max, available(k,max)+delta))
  save()
  document.getElementById('power'+index).innerHTML = controls(k,index,max)
}
function controls(k,index,max) {
  const n = available(k,max)
  return `<span aria-live="polite">${n} / ${max} usos disponibles</span>
    <button onclick="changePower(${index},-1)" ${n?'':'disabled'}>Usar</button>
    <button onclick="changePower(${index},1)" ${n===max?'disabled':''}>Recuperar 1</button>`
}
function recoverPowers() {
  powers().forEach(([k]) => delete state['uso:'+k])
  save()
  render(6)
}
function talents() {
  const cards = powers().map(([k,p],i) => {
    const max = p.uso?.usos_por_dia
    const tags = [p.tipo, p.uso?.accion && 'Acción '+p.uso.accion,
      p.alcance?.actual, ...Object.values(p.valores_actuales || {})]
    return box(max?11:13,esc(powerName(k)),
      '<div class="tags">'+tags.filter(Boolean).map(esc).join(' · ')+'</div>'+
      '<p>'+esc(p.descripcion)+'</p>'+
      (p.alcance?.formula?'<div>Alcance según nivel · '+esc(p.alcance.formula)+'</div>':'')+
      (max?`<div class="uses" id="power${i}">${controls(k,i,max)}</div>`:''))
  })
  const feats = P.dotes_y_capacidades_de_clase.map(d =>
    '<div class="box"><h3>'+esc(d.nombre)+'</h3>'+esc(d.descripcion)+'</div>')
  return '<h2>Aptitudes especiales</h2><div class="grid talents">'+cards.join('')+
    '</div><button class="restore" onclick="recoverPowers()">Recuperar todos los usos diarios</button>'+
    '<h2>Dotes y capacidades de clase</h2><div class="grid talents">'+feats.join('')+'</div>'
}
render(0)
