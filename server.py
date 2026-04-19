"""
Portfolio Dev Server
Run: py server.py
Opens the portfolio at http://localhost:5500
"""
import http.server
import socketserver
import webbrowser
import threading
import os

PORT = 5500
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        print(f"  [{self.log_date_time_string()}] {format % args}")

def open_browser():
    import time
    time.sleep(0.8)
    webbrowser.open(f"http://localhost:{PORT}")

print(f"\n[*] Portfolio server starting at http://localhost:{PORT}")
print(f"[*] Serving: {DIRECTORY}")
print("    Press Ctrl+C to stop\n")

threading.Thread(target=open_browser, daemon=True).start()

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    httpd.serve_forever()
