"""Arma el zip de Alforja para subirlo a Cloudflare Pages. Uso: python armar_web.py"""
import hashlib,re,sys,zipfile,pathlib
W=pathlib.Path(__file__).resolve().parent;APP=W.parent/'app';O=W.parent/'Alforja-web-1.6.zip'
no={'test.mjs','test_en.mjs','package.json'}
A={f.relative_to(APP).as_posix():f.read_bytes() for f in sorted(APP.rglob('*')) if f.is_file() and f.name not in no and '__pycache__' not in f.parts}
# La app sin internet abre solo lo que está en la lista de sw.js. Si falta o sobra un archivo, no se arma
sw=A['sw.js'].decode('utf-8');lista=set(re.findall(r"'([^']+)'",re.search(r'F=\[(.*?)\]',sw).group(1)))-{'./'}
todos=set(A)-{'sw.js','index.html','icons/maskable-512.png'}
if lista!=todos:sys.exit(f'Revisa la lista de sw.js. Faltan {sorted(todos-lista)} y sobran {sorted(lista-todos)}')
if sw.count("V='alforja-dev'")!=1:sys.exit('No encontré la versión en sw.js')
h=hashlib.sha256()
for n,b in A.items():h.update(n.encode()+b'\0'+b.replace(b'\r\n',b'\n')+b'\0')
v=h.hexdigest()[:12];A['sw.js']=sw.replace("V='alforja-dev'",f"V='alforja-{v}'").encode('utf-8')
with zipfile.ZipFile(O,'w',zipfile.ZIP_DEFLATED) as z:
    for n in('_headers','_worker.js','_routes.json'):z.write(W/n,n)
    for n,b in A.items():z.writestr(n,b)
print(O.name,round(O.stat().st_size/1024),'KB, versión',v);print(*zipfile.ZipFile(O).namelist(),sep='\n')
