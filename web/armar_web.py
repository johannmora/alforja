"""Arma el zip de Alforja para subirlo a Cloudflare Pages. Uso: python armar_web.py"""
import zipfile,pathlib
W=pathlib.Path(__file__).resolve().parent;APP=W.parent/'app';O=W.parent/'Alforja-web-1.0.zip'
no={'test.mjs','package.json'}
with zipfile.ZipFile(O,'w',zipfile.ZIP_DEFLATED) as z:
    z.write(W/'_headers','_headers');z.write(W/'_worker.js','_worker.js');z.write(W/'_routes.json','_routes.json')
    for f in sorted(APP.rglob('*')):
        if f.is_file() and f.name not in no and '__pycache__' not in f.parts:z.write(f,f.relative_to(APP).as_posix())
print(O.name,round(O.stat().st_size/1024),'KB');print(*zipfile.ZipFile(O).namelist(),sep='\n')
