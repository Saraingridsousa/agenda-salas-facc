#!/usr/bin/env python3
"""Gera o Index.html para o Apps Script privado, sem dados ou credenciais."""
from base64 import b64encode
from pathlib import Path
import argparse
import mimetypes
import re

root = Path(__file__).resolve().parent.parent

def data_uri(name):
    path = (root / name).resolve()
    if root not in path.parents:
        raise ValueError("Recurso fora do repositório")
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return "data:" + mime + ";base64," + b64encode(path.read_bytes()).decode("ascii")

def local_file(name):
    path = (root / name.split("?")[0]).resolve()
    if root not in path.parents:
        raise ValueError("Recurso fora do repositório")
    return path

def build():
    html = (root / "index.html").read_text(encoding="utf-8")
    bridge = (root / "integracao-sheets" / "ponte.html").read_text(encoding="utf-8")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>" + re.sub(
        r'url\(["\']?(assets/[^)"\']+)["\']?\)', lambda asset: 'url("' + data_uri(asset[1]) + '")',
        local_file(m[1]).read_text(encoding="utf-8")) + "</style>", html)
    scripts = []
    def remember(match):
        scripts.append("<script>\n" + local_file(match[1]).read_text(encoding="utf-8").replace("</script", "<\\/script") + "\n</script>")
        return ""
    html = re.sub(r'<script src="([^"]+)" defer></script>', remember, html)
    html = re.sub(r'(src|href)="(assets/[^"]+)"', lambda m: m[1] + '="' + data_uri(m[2]) + '"', html)
    if not scripts or "</body>" not in html:
        raise ValueError("Estrutura HTML inesperada")
    return html.replace("</body>", bridge + "\n" + "\n".join(scripts) + "\n</body>")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destino", type=Path)
    args = parser.parse_args()
    args.destino.write_text(build(), encoding="utf-8")
