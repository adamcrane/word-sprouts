# Serves Word Sprouts on port 8765 and tells browsers to always check for
# a newer copy, so edits show up on the next reload.
import functools
import http.server
import os

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

handler = functools.partial(NoCache, directory=os.path.dirname(os.path.abspath(__file__)))
http.server.ThreadingHTTPServer(("0.0.0.0", 8765), handler).serve_forever()
