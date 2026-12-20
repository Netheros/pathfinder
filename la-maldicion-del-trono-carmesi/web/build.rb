require 'yaml'
require 'json'
require 'fileutils'

Dir.chdir(__dir__)
out = '_site'
FileUtils.mkdir_p(out)
FileUtils.cp_r(%w[index.html app.js style.css favicon.svg favicon.ico favicon-16.png favicon-32.png apple-touch-icon.png assets], out)
names = %w[ficha_netheros inventario_netheros grimorio_netheros ficha_jocorax]
data = names.zip(%w[personaje inventario grimorio personaje]).map do |name, root|
  source = File.read("../#{name}.yaml")
  doc = if Psych::VERSION.to_i >= 4
          YAML.safe_load(source, aliases: true)
        else
          YAML.safe_load(source, [], [], true)
        end
  doc.fetch(root)
end
raise 'Grimorio vacío' if data[2].fetch('conjuros').empty?
File.write("#{out}/data.js", "const [P,I,G,J] = #{JSON.generate(data)};\n")

# El navegador conserva los ficheros sin cambios y renueva los que han cambiado.
require 'digest'
page = "#{out}/index.html"
html = File.read(page)
%w[style.css data.js assets/equipo.js app.js].each do |asset|
  version = Digest::SHA256.file("#{out}/#{asset}").hexdigest[0, 12]
  html.gsub!(%("#{asset}"), %("#{asset}?v=#{version}"))
end
File.write(page, html)

