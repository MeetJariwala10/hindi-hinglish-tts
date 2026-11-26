#!/usr/bin/env python3
"""Serve the guide over HTTP, read-only, on this machine or the local network.

    python3 scripts/serve.py              # http://localhost:8000, this machine only
    python3 scripts/serve.py --lan        # also reachable from other machines on the network
    python3 scripts/serve.py 8080 --lan   # another port

Serves the repository's public folders (site, guide, data, research, docs) and the root page; never hidden
folders and never directory listings. With --lan anyone on the same network who knows the address can read it,
with no password. Opening site/index.html directly as a file also works; the server is only needed for sharing.
Stop it with Ctrl+C.
"""
import functools
import http.server
import os
import socket
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = ("site", "guide", "catalogue", "data", "research", "docs")
ROOT_FILES = ("index.html", "README.md", "LICENSE", "LICENSE-CONTENT.md", "CONTRIBUTING.md")


class Handler(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        parts = [p for p in path.split("/") if p]
        if not parts:                                              # the bare address opens the guide
            self.send_response(302)
            self.send_header("Location", "/site/index.html")
            self.end_headers()
            return None
        allowed = parts[0] in SHARED or (len(parts) == 1 and parts[0] in ROOT_FILES)
        if not allowed or any(p.startswith(".") or p == ".." for p in parts):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")              # a rebuild shows on the next reload
        super().end_headers()


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))                           # sends nothing; only picks the network interface
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


def main():
    args = [a for a in sys.argv[1:] if a != "--lan"]
    lan = "--lan" in sys.argv[1:]
    port = int(args[0]) if args else 8000
    host = "0.0.0.0" if lan else "127.0.0.1"
    server = http.server.ThreadingHTTPServer((host, port), functools.partial(Handler, directory=ROOT))
    print(f"On this machine:  http://localhost:{port}/site/index.html")
    if lan:
        print(f"On the network:   http://{lan_ip()}:{port}/site/index.html  (anyone on this network can open it)")
    print("Stop with Ctrl+C.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
