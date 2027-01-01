"""Gives every page the shared MedicalSupplie look: the stylesheet link and the site header.
Safe to run again. Runs in .github/workflows/product-carousel.yml, so new blog posts get it too.
Help: https://docs.github.com/actions"""
import pathlib, re
CSS = '<link rel="stylesheet" href="/assets/look.css?v=1">'
L = [("/#care", "Who you care for"), ("/#needs", "Shop by need"), ("/shop/online-care.html", "Online care"),
     ("/guides/", "Guides"), ("/blog/", "Blog"), ("/about.html", "About")]
links = "".join(f'<a href="{h}">{t}</a>' for h, t in L)
LOGO = ('<a class="brand" href="/"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="8" fill="#0b5f5c"/>'
        '<path d="M16.5 9h7v7.5H31v7h-7.5V31h-7v-7.5H9v-7h7.5z" fill="#fff"/></svg><span>Medical<b>Supplie</b></span></a>')
HEADER = (f'<header class="mh">{LOGO}<nav aria-label="Main">{links}</nav>'
          f'<details><summary>Menu</summary><div>{links}</div></details></header>')
if __name__ == "__main__":
    n = 0
    for p in sorted(pathlib.Path(".").rglob("*.html")):
        if any(x.startswith(".") for x in p.parts) or p.parts[0] == "src" or p.name.startswith("google"):
            continue
        s = p.read_text(encoding="utf-8")
        if 'http-equiv="refresh"' in s or "<body" not in s or "look.css" in s:
            continue
        s = s.replace("</head>", CSS + "\n</head>", 1)
        s, k = re.subn(r'<header class="(?:site-header|bb-header)".*?</header>', lambda m: HEADER, s, count=1, flags=re.S)
        if not k:
            s = re.sub(r"(<body[^>]*>)", lambda m: m[1] + HEADER, s, count=1)
        p.write_text(s, encoding="utf-8")
        n += 1
    print("pages given the shared look:", n)
