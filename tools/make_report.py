"""Build submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown docs.

Usage: python3 tools/make_report.py
Needs: Python `markdown` package and Google Chrome (headless print to PDF).
Mermaid diagrams are rendered in the browser by mermaid.js (loaded from a CDN only while printing).
"""
import base64
import html
import re
import subprocess
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = ROOT / "submission"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

CSS = """
@page { size: A4; margin: 16mm 15mm; }
body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #111; }
h1 { font-size: 20pt; border-bottom: 2px solid #0b6e74; padding-bottom: 4px; margin-top: 0; page-break-before: always; }
h1.first, .cover h1 { page-break-before: avoid; }
h2 { font-size: 14pt; color: #0b6e74; margin-top: 18px; }
h3 { font-size: 11.5pt; }
table { border-collapse: collapse; width: 100%; margin: 8px 0 12px; font-size: 9pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th, td { border: 1px solid #bbb; padding: 4px 6px; vertical-align: top; text-align: left; }
th { background: #e8f2f2; }
code { font-family: Menlo, monospace; font-size: 8.5pt; background: #f3f3f3; padding: 0 2px; }
pre { background: #f6f6f6; border: 1px solid #ddd; padding: 8px; font-size: 8pt; white-space: pre-wrap; word-break: break-word; }
pre code { background: none; }
blockquote { border-left: 3px solid #b7791f; margin: 8px 0; padding: 2px 10px; color: #444; background: #fffaf0; }
img { max-width: 100%; border: 1px solid #ddd; }
figure { margin: 10px 0; page-break-inside: avoid; }
figcaption { font-size: 9pt; color: #555; }
.cover { text-align: left; margin-top: 60mm; }
.cover p { font-size: 12pt; }
.shots { display: flex; flex-wrap: wrap; gap: 8px; }
.shots figure { width: 48%; }
.shots figure.m { width: 23%; }
.mermaid { page-break-inside: avoid; text-align: center; }
.mermaid svg { max-width: 100% !important; }
"""


def md_to_html(text: str) -> str:
    # Turn ```mermaid blocks into <div class="mermaid"> so mermaid.js renders them.
    text = re.sub(r"```mermaid\n(.*?)```", lambda m: f'<div class="mermaid">\n{html.escape(m.group(1))}</div>', text, flags=re.S)
    return markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])


def img_tag(path: Path, caption: str, cls: str = "") -> str:
    data = base64.b64encode(path.read_bytes()).decode()
    mime = "image/svg+xml" if path.suffix == ".svg" else "image/png"
    return f'<figure class="{cls}"><img src="data:{mime};base64,{data}" alt="{html.escape(caption)}"><figcaption>{html.escape(caption)}</figcaption></figure>'


def page(title: str, body: str) -> str:
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{html.escape(title)}</title>
<style>{CSS}</style>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
</head><body>{body}
<script>if (window.mermaid) {{ mermaid.initialize({{ startOnLoad: true, theme: 'neutral', securityLevel: 'strict' }}); }}</script>
</body></html>"""


def print_pdf(html_file: Path, pdf_file: Path) -> None:
    subprocess.run(
        [CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=15000",
         f"--user-data-dir=/tmp/report-chrome", f"--print-to-pdf={pdf_file}", html_file.as_uri()],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f"wrote {pdf_file.relative_to(ROOT)} ({pdf_file.stat().st_size // 1024} KB)")


def report() -> str:
    parts = [f"""<section class="cover">
<h1>TSIS #01 — Vibe-Coded Personal Website</h1>
<p><strong>Student:</strong> Yersaiyn Maralbekuly<br>
<strong>Course:</strong> Software Engineering, Kazakh-British Technical University<br>
<strong>Vibe-coding platform / AI tool:</strong> Claude Code (desktop app), model Claude Opus 5.5<br>
<strong>Repository:</strong> {html.escape(repo_url())}<br>
<strong>Public URL:</strong> {html.escape(public_url())}<br>
<strong>Report date:</strong> 4 December 2026</p>
<p>Contents: 1 Requirements and Agile plan · 2 Content, privacy and ethics · 3 Design and UML · 4 Implementation ·
5 Three-language experience · 6 Testing and quality · 7 AI workflow and agentic review · 8 Launch and reflection</p>
</section>"""]

    def add(md_name: str, extra: str = "") -> None:
        parts.append(md_to_html((DOCS / md_name).read_text(encoding="utf-8")) + extra)

    add("01-requirements.md")
    add("02-content-privacy.md")

    diagrams = "<h2>UML and sitemap (rendered from Mermaid source)</h2>"
    for name, caption in [("sitemap.mmd", "Sitemap"), ("sequence-language-switch.mmd", "Sequence diagram — language switching"),
                          ("components.mmd", "Component/class diagram — build pipeline")]:
        src = (DOCS / "diagrams" / name).read_text(encoding="utf-8")
        diagrams += f'<figure><div class="mermaid">\n{html.escape(src)}</div><figcaption>{caption} — source: docs/diagrams/{name}</figcaption></figure>'
    wire = "<h2>Low-fidelity wireframes</h2>" + img_tag(DOCS / "wireframes/desktop.svg", "Desktop wireframe") + img_tag(DOCS / "wireframes/mobile.svg", "Mobile wireframe")
    add("03-design.md", wire + diagrams)

    add("04-implementation.md")
    add("05-i18n.md")

    shots = DOCS / "screenshots"
    gallery = '<h2>Screenshots (local server, Chrome, 4 Dec 2026)</h2><div class="shots">'
    for p in sorted(shots.glob("desktop-*.png")):
        gallery += img_tag(p, p.stem)
    gallery += "</div><div class='shots'>"
    for p in sorted(shots.glob("mobile-*.png")):
        gallery += img_tag(p, p.stem, "m")
    gallery += "</div>"
    add("06-testing.md", gallery)
    add("07-ai-workflow.md")
    live = '<h2>Live site (https://yersaiyn01.gamer.free, 6 Dec 2026)</h2><div class="shots">'
    live += img_tag(shots / "live-desktop-en-home.png", "live-desktop-en-home")
    live += img_tag(shots / "live-mobile-kk-learning.png", "live-mobile-kk-learning", "m") + "</div>"
    add("08-launch.md", live)

    body = "\n".join(parts)
    body = body.replace("<h1>", '<h1 class="first">', 1)
    return page("01_Report — TSIS #01 — Yersaiyn Maralbekuly", body)


def repo_url() -> str:
    try:
        out = subprocess.run(["git", "-C", str(ROOT), "remote", "get-url", "origin"], capture_output=True, text=True)
        return out.stdout.strip() or "TODO: GitHub repository link"
    except OSError:
        return "TODO: GitHub repository link"


def public_url() -> str:
    import json
    url = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))["baseUrl"]
    return url


def main() -> None:
    OUT.mkdir(exist_ok=True)
    build = ROOT / "submission" / ".build"
    build.mkdir(exist_ok=True)
    targets = {"01_Report": report()}
    ev = DOCS / "ai-evidence.md"
    if ev.exists():
        targets["03_AI_Evidence"] = page("03_AI_Evidence — TSIS #01", md_to_html(ev.read_text(encoding="utf-8")).replace("<h1>", '<h1 class="first">', 1))
    for name, doc in targets.items():
        f = build / f"{name}.html"
        f.write_text(doc, encoding="utf-8")
        print_pdf(f, OUT / f"{name}.pdf")


if __name__ == "__main__":
    sys.exit(main())
