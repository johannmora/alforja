import http.server as h,sys,functools
class H(h.SimpleHTTPRequestHandler):
    extensions_map={**h.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'}
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
h.ThreadingHTTPServer(('127.0.0.1',8771),functools.partial(H,directory=sys.argv[1])).serve_forever()
