"""Assemble the offline edition with Python 3, with no external dependencies."""
from pathlib import Path
from base64 import b64encode
base = Path(__file__).resolve().parent
src = base / 'src'
css = (src/'style.css').read_text(encoding='utf-8')
# The marks let the page hand single modules over to a worker.
app = '\n'.join('//@'+name+'\n'+(src/(name+'.js')).read_text(encoding='utf-8') for name in ['geometry','visibility','raster','render','city','hill','kit','landmarks','places','details','summer','streetscape','streets','asphalt','districts','facades','letters','vector','signs','monuments','machines','murals','edges','figure','sewing','dress','people','residents','scenes','streetlife','neighbours','night','hours','memories','discoveries','photos','badges','closet','app'])
photos = ','.join(p.stem+":'"+b64encode(p.read_bytes()).decode()+"'" for p in sorted((base/'assets'/'photos').glob('*.webp')))
app = app.replace('/*PHOTOS*/',photos)
licenses = ''
for face in ['manrope','caveat']:
    css = css.replace(face.upper(),b64encode((base/'assets'/(face+'.woff')).read_bytes()).decode())
    licenses += '\n<!--\n' + (base/'assets'/('OFL-'+face+'.txt')).read_text(encoding='utf-8') + '\n-->\n'
for name in ['OFL-montserrat','OFL-lobster','Apache-roboto-slab']:
    licenses += '\n<!--\n' + (base/'assets'/(name+'.txt')).read_text(encoding='utf-8').replace('--','- -') + '\n-->\n'
html = (src/'ui.html').read_text(encoding='utf-8').replace('/*STYLES*/',css).replace('/*APP*/',app)
(base/'index.html').write_text(html+licenses,encoding='utf-8')
