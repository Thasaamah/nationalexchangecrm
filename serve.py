"""Optional local server. Python 3 standard library only. Binds to this computer."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, webbrowser
os.chdir(Path(__file__).resolve().parent)
print("National Exchange CRM demo: http://127.0.0.1:8080")
print("Press Ctrl+C to stop.")
webbrowser.open("http://127.0.0.1:8080")
ThreadingHTTPServer(("127.0.0.1",8080),SimpleHTTPRequestHandler).serve_forever()
