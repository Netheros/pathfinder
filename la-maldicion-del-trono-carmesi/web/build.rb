require 'yaml'
require 'json'
require 'fileutils'
require 'digest'
require_relative 'validate'

Dir.chdir(__dir__)
out = '_site'
FileUtils.mkdir_p(out)
FileUtils.cp_r(%w[index.html app.js style.css favicon.svg favicon.ico favicon-16.png favicon-32.png apple-touch-icon.png assets], out)

def load_yaml(name)
  source = File.read("../#{name}.yaml")
  if Psych::VERSION.to_i >= 4
    YAML.safe_load(source, aliases: true)
  else
    YAML.safe_load(source, [], [], true)
  end
end

names = %w[ficha_netheros inventario_netheros grimorio_netheros ficha_jocorax]
data = names.zip(%w[personaje inventario grimorio personaje]).map do |name, root|
  load_yaml(name).fetch(root)
end
indice = load_yaml('grimorio_netheros_indice').fetch('indice_grimorio')
Validate.run(data, indice)
File.write("#{out}/data.js", "const [P,I,G,J] = #{JSON.generate(data)};\n")

# El navegador conserva los ficheros sin cambios y renueva los que han
# cambiado: cada recurso se referencia con un hash de su contenido, también
# las imágenes y la fuente, sin hashes manuales en el código fuente.
versioned = %w[style.css data.js assets/equipo.js app.js
               assets/cinzel.ttf assets/grain.svg assets/mago.webp assets/netheros.webp]
hashes = versioned.to_h do |asset|
  [asset, Digest::SHA256.file("#{out}/#{asset}").hexdigest[0, 12]]
end
# equipo.js y style.css se versionan después de reescribir sus referencias
# internas, para que su hash cubra también el de las imágenes que citan.
%w[index.html style.css assets/equipo.js].each do |file|
  path = "#{out}/#{file}"
  content = File.read(path)
  hashes.each do |asset, version|
    content.gsub!(/#{Regexp.escape(asset)}(\?v=[0-9a-f]+)?/, "#{asset}?v=#{version}")
  end
  File.write(path, content)
end
%w[style.css assets/equipo.js].each do |asset|
  version = Digest::SHA256.file("#{out}/#{asset}").hexdigest[0, 12]
  page = "#{out}/index.html"
  html = File.read(page)
  html.gsub!(/#{Regexp.escape(asset)}\?v=[0-9a-f]+/, "#{asset}?v=#{version}")
  File.write(page, html)
end
