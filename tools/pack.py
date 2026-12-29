"""Build the self-contained offline copy, without network access or browser state."""
import base64
import hashlib
import json
from pathlib import Path
import re
from check import ROOT, load_audio, read_course, validate


def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")


def build():
    course = read_course()
    validate(course)
    bank = load_audio(course)
    del course["audio"]
    shell = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    script = (ROOT / "app.js").read_text(encoding="utf-8")
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    shell = shell.replace("script-src 'self'", "script-src 'sha256-" + digest + "'")
    shell = shell.replace("media-src 'self' data:", "media-src data:").replace("style-src 'self'", "style-src")
    shell = shell.replace("img-src 'self' data:", "img-src data:").replace("connect-src 'self'", "connect-src 'none'")
    shell = re.sub(r'<link rel="icon" [^\n]+', "", shell)
    shell = shell.replace('<link rel="stylesheet" href="./style.css">', "<style>" + css + "</style>")
    shell = shell[:shell.index('<div id="main">')] + '<div id="main"></div>\n' + shell[shell.index('<dialog id='):]
    shell = shell[:shell.index('<noscript>')] + '<noscript>请使用支持 JavaScript 的浏览器打开本书。</noscript>\n'
    assert "</script" not in script.lower() and "connect-src 'none'" in shell
    shell += '<script type="application/json" id="course">' + encode(course) + '</script>\n'
    shell += '<script type="application/json" id="voice">' + encode(bank) + '</script>\n'
    shell += '<script>' + script + '</script>\n</body>\n</html>\n'
    target = ROOT / "dist" / "TOPIK_韩语备考本_首尔大初级.html"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(shell.encode("utf-8"))
    print(target.name, target.stat().st_size, "bytes")
    return target


if __name__ == "__main__":
    build()
