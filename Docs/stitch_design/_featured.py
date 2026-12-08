import re, sys
sys.stdout.reconfigure(encoding='utf-8')
p = r'C:\Users\PAVILION\Downloads\Web MPTI\Docs\stitch_design\stitch_responsive_catering_landing_page\catering_landing_laptop\code.html'
with open(p, encoding='utf-8') as f:
    content = f.read()
content = re.sub(r'data:image/[^"\']+', 'DATA_URI', content)
content = re.sub(r'<svg.*?</svg>', '<SVG/>', content, flags=re.S)

i = content.find('featured-card')
seg = content[i:i+5500]
print('=== FEATURED CARD ===')
print(seg)

f_idx = content.rfind('<footer')
print('\n=== FOOTER ===')
print(content[f_idx:f_idx+3500])
