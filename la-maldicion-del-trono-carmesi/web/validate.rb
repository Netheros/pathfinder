# Validación de coherencia de los YAML canónicos de la campaña.
# Se ejecuta desde build.rb antes de generar data.js: si un total no cuadra
# con su desglose o el índice del grimorio se desalinea, el build falla y
# la web no se publica con datos incoherentes.
module Validate
  LIBROS_PERMITIDOS = [
    'Reglamento básico', 'Combate definitivo', 'Bestiario 1',
    'Guía del jugador avanzada', 'Advanced Class Guide', 'Bestiario 2',
    'Guía del mar interior', 'La maldición del trono carmesí',
    'Magia definitiva'
  ].freeze
  ESTADOS_VERIFICACION = %w[verificado_pdf_local correlacionado_rolroyce pendiente].freeze
  # Bonificadores que no cuentan contra ataques de toque / desprevenido.
  SIN_TOQUE = %w[armadura escudo natural].freeze
  SIN_DESPREVENIDO = %w[destreza esquiva].freeze
  # Ranuras de equipo que la web sabe colocar sobre el personaje.
  RANURAS = %w[frente hombros mano anillo rostro cuello permanente].freeze

  module_function

  def check(errors, condition, message)
    errors << message unless condition
  end

  def personaje(errors, nombre, p)
    atributos = p.fetch('atributos')
    atributos.each do |clave, a|
      esperado = (a.fetch('valor') - 10) / 2
      check(errors, a.fetch('modificador') == esperado,
            "#{nombre}.atributos.#{clave}: modificador #{a['modificador']} != #{esperado}")
    end

    ca = p.fetch('combate').fetch('clase_de_armadura')
    bonif = ca.fetch('bonificadores')
    total = ca.fetch('base') + bonif.values.sum
    toque = total - bonif.select { |k, _| SIN_TOQUE.include?(k) }.values.sum
    desprevenido = total - bonif.select { |k, _| SIN_DESPREVENIDO.include?(k) }.values.sum
    check(errors, ca.fetch('total') == total, "#{nombre} CA total #{ca['total']} != #{total}")
    check(errors, ca.fetch('toque') == toque, "#{nombre} CA toque #{ca['toque']} != #{toque}")
    check(errors, ca.fetch('desprevenido') == desprevenido,
          "#{nombre} CA desprevenido #{ca['desprevenido']} != #{desprevenido}")

    p.fetch('salvaciones').each do |clave, s|
      next if clave == 'bonificadores_comunes'

      mod = atributos.fetch(s.fetch('atributo').fetch('nombre')).fetch('modificador')
      check(errors, s.fetch('atributo').fetch('modificador') == mod,
            "#{nombre}.salvaciones.#{clave}: modificador de atributo no coincide con atributos")
      esperado = s.fetch('base') + mod + s.fetch('bonificadores').values.sum
      check(errors, s.fetch('total') == esperado,
            "#{nombre}.salvaciones.#{clave}: total #{s['total']} != #{esperado}")
    end

    p.fetch('habilidades').each do |clave, h|
      mod = atributos.fetch(h.fetch('atributo')).fetch('modificador')
      check(errors, h.fetch('modificador_atributo') == mod,
            "#{nombre}.habilidades.#{clave}: modificador_atributo no coincide con atributos")
      # El resto debe ser rangos + bonificadores, con el +3 de habilidad de
      # clase cuando aplique y no esté ya desglosado en bonificadores.
      resto = h.fetch('total') - mod - h.fetch('rangos', 0) - h.fetch('bonificadores', {}).values.sum
      check(errors, [0, 3].include?(resto),
            "#{nombre}.habilidades.#{clave}: total no cuadra con rangos y bonificadores")
    end

    nombres_equipo = p.fetch('equipo').map { |o| o.fetch('nombre') }
    check(errors, nombres_equipo.uniq.length == nombres_equipo.length,
          "#{nombre}.equipo: nombres duplicados")
    ranuras = p.fetch('equipo').filter_map { |o| o['ranura'] }
    ranuras.each do |ranura|
      check(errors, RANURAS.include?(ranura),
            "#{nombre}.equipo: ranura no válida: #{ranura}")
    end
    ranuras.tally.each do |ranura, cantidad|
      maximo = ranura == 'anillo' ? 2 : 1
      check(errors, cantidad <= maximo,
            "#{nombre}.equipo: #{cantidad} objetos en la ranura #{ranura} (máximo #{maximo})")
    end
  end

  def lanzamiento(errors, p)
    magia = p.fetch('lanzamiento_de_conjuros')
    int_mod = p.fetch('atributos').fetch(magia.fetch('atributo_clave').fetch('nombre')).fetch('modificador')
    magia.fetch('espacios_por_nivel').each do |nivel, e|
      esperado = e.fetch('base_clase') + e.fetch('bonificacion_atributo_clave') +
                 e.fetch('bonificacion_escuela_especialista')
      check(errors, e.fetch('total') == esperado,
            "espacios_por_nivel.#{nivel}: total #{e['total']} != #{esperado}")
    end
    cd = magia.fetch('dificultad_salvacion')
    cd.fetch('base_por_nivel').each do |nivel, valor|
      n = nivel.split('_').last.to_i
      check(errors, valor == 10 + n + int_mod,
            "dificultad_salvacion.base_por_nivel.#{nivel}: #{valor} != #{10 + n + int_mod}")
      conj = cd.fetch('conjuracion_por_nivel').fetch(nivel)
      check(errors, conj == valor + 1,
            "dificultad_salvacion.conjuracion_por_nivel.#{nivel}: #{conj} != #{valor + 1}")
    end
  end

  def inventario(errors, inv)
    riqueza = inv.fetch('riqueza')
    check(errors, riqueza.keys.sort == %w[pa pc po pp],
          'inventario.riqueza: deben ser pp, po, pa y pc')
    riqueza.each do |moneda, cantidad|
      check(errors, cantidad.is_a?(Integer) && cantidad >= 0,
            "inventario.riqueza.#{moneda}: cantidad no válida")
    end
    %w[consumibles objetos_varios].each do |lista|
      inv.fetch(lista).each do |objeto|
        %w[nombre cantidad ubicacion].each do |campo|
          check(errors, objeto.key?(campo), "inventario.#{lista}: objeto sin #{campo}: #{objeto.inspect}")
        end
        check(errors, objeto['cantidad'].is_a?(Integer) && objeto['cantidad'].positive?,
              "inventario.#{lista}.#{objeto['nombre']}: cantidad no válida")
      end
    end
  end

  def grimorio(errors, grimorio, indice)
    conjuros = grimorio.fetch('conjuros')
    check(errors, !conjuros.empty?, 'grimorio: sin conjuros')
    ordenados = conjuros.sort_by { |c| [c.fetch('nivel'), c.fetch('nombre')] }
    check(errors, conjuros == ordenados, 'grimorio: conjuros no ordenados por nivel y nombre')
    %w[nombre alias_en_ingles].each do |campo|
      valores = conjuros.map { |c| c.fetch(campo) }
      check(errors, valores.uniq.length == valores.length, "grimorio: #{campo} duplicado")
    end
    conjuros.each do |c|
      estado = c.fetch('verificacion').fetch('estado')
      check(errors, ESTADOS_VERIFICACION.include?(estado),
            "grimorio.#{c['nombre']}: estado de verificación no válido: #{estado}")
      libro = c.fetch('fuente').fetch('libro')
      check(errors, LIBROS_PERMITIDOS.include?(libro),
            "grimorio.#{c['nombre']}: libro no permitido en la campaña: #{libro}")
      if estado == 'verificado_pdf_local'
        check(errors, c.fetch('fuente')['pagina'].is_a?(Integer),
              "grimorio.#{c['nombre']}: verificado sin página de fuente")
      end
    end

    resumen = indice.fetch('resumen')
    check(errors, resumen.fetch('total_conjuros') == conjuros.length,
          'indice_grimorio: total_conjuros no coincide con el grimorio')
    por_nivel = conjuros.group_by { |c| c.fetch('nivel') }
    resumen.fetch('conjuros_por_nivel').each do |nivel, cantidad|
      n = nivel.split('_').last.to_i
      check(errors, cantidad == por_nivel.fetch(n, []).length,
            "indice_grimorio: #{nivel} no coincide con el grimorio")
    end
    en_indice = indice.fetch('niveles').flat_map do |nivel, lista|
      lista.map { |entrada| [nivel.split('_').last.to_i, entrada] }
    end
    alineado = en_indice.length == conjuros.length &&
               en_indice.zip(conjuros).all? do |(nivel, entrada), c|
                 nivel == c.fetch('nivel') &&
                   entrada.fetch('nombre') == c.fetch('nombre') &&
                   entrada.fetch('alias_en_ingles') == c.fetch('alias_en_ingles') &&
                   entrada.fetch('fuente') == c.fetch('fuente').fetch('libro') &&
                   entrada.fetch('verificacion') == c.fetch('verificacion').fetch('estado')
               end
    check(errors, alineado, 'indice_grimorio: entradas no alineadas con el grimorio canónico')
  end

  # data: [ficha_netheros, inventario, grimorio, ficha_jocorax] ya sin raíz.
  def run(data, indice)
    errors = []
    personaje(errors, 'ficha_netheros', data[0])
    lanzamiento(errors, data[0])
    inventario(errors, data[1])
    grimorio(errors, data[2], indice)
    personaje(errors, 'ficha_jocorax', data[3])
    raise "Validación de YAML fallida:\n- #{errors.join("\n- ")}" unless errors.empty?
  end
end
