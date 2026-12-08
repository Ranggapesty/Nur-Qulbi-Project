import re, sys
sys.stdout.reconfigure(encoding='utf-8')
p = r'C:\Users\PAVILION\Downloads\Web MPTI\Docs\stitch_design\stitch_responsive_catering_landing_page\catering_landing_laptop\code.html'
with open(p, encoding='utf-8') as f:
    content = f.read()

# Strip data URIs and long svg to shorten
content_short = re.sub(r'data:image/[^"\']+', 'DATA_URI', content)

for m in re.finditer(r'<(header|nav|main|section|footer)\b([^>]*)>', content_short):
    tag, attrs = m.group(1), m.group(2)
    cls = re.search(r'class="([^"]*)"', attrs)
    c = cls.group(1) if cls else ''
    print(f'{tag.upper()}: {c[:160]}')

print('\n=== HEADINGS ===')
for m in re.finditer(r'<(h1|h2|h3|h4)[^>]*>(.*?)</\1>', content_short, re.S):
    txt = re.sub(r'<[^>]+>', ' ', m.group(2))
    txt = re.sub(r'\s+', ' ', txt).strip()
    if txt:
        print(f'{m.group(1).upper()}: {txt[:120]}')

print('\n=== BUTTONS ===')
seen = set()
for m in re.finditer(r'<button[^>]*>(.*?)</button>', content_short, re.S):
    txt = re.sub(r'<[^>]+>', ' ', m.group(1))
    txt = re.sub(r'\s+', ' ', txt).strip()
    if txt and txt not in seen:
        seen.add(txt)
        print('BTN:', txt[:100])

print('\n=== IMG SRC (non-data) ===')
for m in re.finditer(r'<img[^>]*src="(http[^"]+)"', content_short):
    print(m.group(1)[:150])
