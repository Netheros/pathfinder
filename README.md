# Pathfinder

Recursos de personaje y campaña para partidas de Pathfinder 1.ª edición.
Cada campaña vive en su propia carpeta; de momento hay una:

## La maldición del trono carmesí

En [`la-maldicion-del-trono-carmesi/`](la-maldicion-del-trono-carmesi/):

- `ficha_netheros.yaml` y `ficha_jocorax.yaml`: fichas operativas del mago
  Netheros y de su familiar, el cuervo Jocorax. El YAML es la fuente de
  verdad del estado actual; cada objeto de `equipo` declara su `ranura`.
- `inventario_netheros.yaml`: riqueza y objetos transportados.
- `grimorio_netheros.yaml`: grimorio canónico, con fuente y estado de
  verificación por conjuro. `grimorio_netheros_indice.yaml` es un índice
  derivado y compacto para consulta rápida.
- `CHANGELOG.md`: historial de correcciones y decisiones sobre las fichas.
- `AGENTS.md`: reglas de trabajo de la campaña (fuentes permitidas,
  convenciones YAML y verificación mínima tras cambios).
- `treantmonk_guide_wizards_being_a_god.md` y su traducción
  `treantmonk_guide_wizards_being_a_god.es.md`: copia en Markdown de la guía
  pública de Treantmonk sobre magos, como referencia táctica. No es fuente
  de reglas.
- `web/`: ficha interactiva publicada en GitHub Pages. Se genera desde los
  YAML con `ruby build.rb`; el build valida la coherencia de los datos
  (totales, grimorio e índice) antes de publicar y versiona los recursos
  por hash de contenido.

Los cambios de estado durante la partida (puntos de golpe, espacios de
conjuro, notas) se guardan solo en el navegador de cada visitante; la web
no persiste nada en el repositorio.

## Licencias

- La [licencia MIT](LICENSE-MIT) se aplica al código de
  `la-maldicion-del-trono-carmesi/web/` y `.github/workflows/`.
- La licencia [Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International](LICENSE-CC-BY-NC-SA)
  (CC BY-NC-SA 4.0) se aplica a los datos y textos de campaña de
  `la-maldicion-del-trono-carmesi/`, incluidos los archivos YAML,
  `CHANGELOG.md`, `AGENTS.md` y `README.md`.

Quedan fuera de ambas licencias la guía de Treantmonk
(`treantmonk_guide_wizards_being_a_god.md`), copiada de una web pública como
referencia, su traducción al español (`treantmonk_guide_wizards_being_a_god.es.md`)
y cualquier material de Pathfinder propiedad de Paizo.
