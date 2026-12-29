# Imita Cloudflare Pages: aplica _headers y redirige /index.html a /
import http.server,sys,os,mimetypes
D=sys.argv[1];H=[l.strip().split(': ',1) for l in open(D+'/_headers',encoding='utf-8') if l.startswith('  ')]
T={'.js':'application/javascript','.webmanifest':'application/manifest+json','.woff2':'font/woff2','.svg':'image/svg+xml'}
class R(http.server.BaseHTTPRequestHandler):
  protocol_version='HTTP/1.1'
  def log_message(s,*a):pass
  def do_GET(s):
    p,_,q=s.path.partition('?')
    if p=='/index.html':s.send_response(308);s.send_header('Location','/'+('?'+q if q else ''));s.send_header('Content-Length','0');s.end_headers();return
    f=D+(p if p!='/' else '/index.html');ok=os.path.isfile(f) and p!='/_headers'
    b=open(f if ok else D+'/index.html','rb').read();e=os.path.splitext(f)[1] if ok else '.html'
    s.send_response(200);s.send_header('Content-Type',T.get(e) or mimetypes.guess_type('a'+e)[0]);s.send_header('Content-Length',str(len(b)))
    for k,v in H:s.send_header(k,v)
    s.end_headers();s.wfile.write(b)
http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),R).serve_forever()
