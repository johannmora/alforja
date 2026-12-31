"""Arma el APK de Alforja sin Gradle. Uso: python armar_apk.py [https://tu-proyecto.pages.dev] [prueba destino.apk]
La dirección es tu copia en Cloudflare. Sin ella, la app no conecta teléfonos, no lee fotos de boletas ni propone preparaciones.
Requiere el SDK de Android (build-tools 35, platform 35) y un JDK 11 o superior. Usa ANDROID_HOME y JAVA_HOME si existen.
La llave de firma vive en ~/.android/alforja y se crea la primera vez. Respáldala: sin ella no hay actualizaciones."""
import os,re,sys,subprocess,shutil,secrets,zipfile,pathlib,tempfile
A=pathlib.Path(__file__).resolve().parent;APP=A.parent/'app';H=pathlib.Path.home()
V=(13,'1.6')  # subir los dos en cada versión nueva
test='prueba' in sys.argv
srv=next((x.rstrip('/') for x in sys.argv[1:] if '://' in x),'')
if srv and not re.fullmatch(r'https://[a-z0-9.-]+',srv):sys.exit('La dirección debe ser como https://tu-proyecto.pages.dev, sin nada después')
sdk=pathlib.Path(os.environ.get('ANDROID_HOME') or pathlib.Path(os.environ.get('LOCALAPPDATA','.'))/'Android/Sdk');bt=sdk/'build-tools/35.0.0';jar=sdk/'platforms/android-35/android.jar'
jdk=pathlib.Path(os.environ.get('JAVA_HOME') or 'C:/Program Files/Java/jdk-20')/'bin';X='.exe' if os.name=='nt' else ''
T=pathlib.Path(tempfile.mkdtemp(prefix='alforja_'))
def run(*c,**k):
    r=subprocess.run([str(x) for x in c],capture_output=True,text=True,**k)
    if r.returncode:sys.exit(f'{pathlib.Path(str(c[0])).name}: {r.stdout[-1500:]}{r.stderr[-1500:]}')
    return r.stdout
try:
    res=T/'res';shutil.copytree(A/'res',res);(res/'drawable-nodpi').mkdir(exist_ok=True);shutil.copy(APP/'icons/maskable-512.png',res/'drawable-nodpi/logo.png')
    for d in list(res.iterdir()):
        if not any(d.iterdir()):d.rmdir()
    as_=T/'assets';shutil.copytree(APP,as_,ignore=shutil.ignore_patterns('test.mjs','test_en.mjs','package.json','sw.js','__pycache__'))
    if srv:
        for f,a,b in(('app.js',"const SERVIDOR='';",f"const SERVIDOR='{srv}';"),('index.html',"connect-src 'self'",f"connect-src 'self' {srv}")):
            t=(as_/f).read_text(encoding='utf-8')
            if t.count(a)!=1:sys.exit(f'No encontré dónde poner la dirección en {f}')
            (as_/f).write_text(t.replace(a,b),encoding='utf-8',newline='\n')
    run(bt/('aapt2'+X),'compile','--dir',res,'-o',T/'res.zip')
    (T/'gen').mkdir();run(bt/('aapt2'+X),'link','-o',T/'base.apk','-I',jar,'--manifest',A/'AndroidManifest.xml','-A',as_,'--java',T/'gen','--min-sdk-version','26','--target-sdk-version','34','--version-code',V[0],'--version-name',V[1],*(['--debug-mode'] if test else []),T/'res.zip')
    (T/'cls').mkdir();run(jdk/('javac'+X),'-encoding','utf-8','--release','11','-cp',jar,'-d',T/'cls',*A.glob('src/**/*.java'),*T.glob('gen/**/*.java'))
    env={**os.environ,'JAVA_HOME':str(jdk.parent),'PATH':str(jdk)+os.pathsep+os.environ['PATH']}
    run(jdk/('java'+X),'-cp',bt/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','26','--lib',jar,'--output',T,*T.glob('cls/**/*.class'))
    with zipfile.ZipFile(T/'base.apk','a',zipfile.ZIP_DEFLATED) as z:z.write(T/'classes.dex','classes.dex')
    run(bt/('zipalign'+X),'-f','-p','4',T/'base.apk',T/'al.apk')
    K=H/'.android/alforja';K.mkdir(parents=True,exist_ok=True);ks,pw=K/'alforja.jks',K/'clave.txt'
    if not ks.exists():
        pw.write_text(secrets.token_urlsafe(24))
        run(jdk/('keytool'+X),'-genkeypair','-keystore',ks,'-storetype','PKCS12','-storepass:file',pw,'-alias','alforja','-keyalg','RSA','-keysize','3072','-validity','14600','-dname','CN=Alforja')
    out=(T if test else A.parent)/('alforja-prueba.apk' if test else f'Alforja-{V[1]}.apk')
    run(jdk/('java'+X),'-jar',bt/'lib/apksigner.jar','sign','--ks',ks,'--ks-key-alias','alforja','--ks-pass',f'file:{pw}','--out',out,T/'al.apk')
    for x in out.parent.glob(out.name+'.idsig'):x.unlink()
    print(run(jdk/('java'+X),'-jar',bt/'lib/apksigner.jar','verify','--print-certs',out).splitlines()[0])
    if test:out=pathlib.Path(shutil.copy(out,sys.argv[sys.argv.index('prueba')+1]))
    print(out,round(out.stat().st_size/1024),'KB');print('Servidor:',srv or 'ninguno. Sin teléfonos conectados ni fotos de boletas')
finally:shutil.rmtree(T,ignore_errors=True)
