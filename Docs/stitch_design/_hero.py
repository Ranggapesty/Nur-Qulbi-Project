import re, sys
sys.stdout.reconfigure(encoding='utf-8')
p = r'C:\Users\PAVILION\Downloads\Web MPTI\Docs\stitch_design\stitch_responsive_catering_landing_page\catering_landing_laptop\code.html'
with open(p, encoding='utf-8') as f:
    content = f.read()
content = re.sub(r'data:image/[^"\']+', 'DATA_URI', content)
content = re.sub(r'<svg.*?</svg>', '<SVG/>', content, flags=re.S)

# Find the hero section (first SECTION in MAIN)
i = content.find('<main')
j = content.find('<section', i)
# print hero until the products header
k = content.find('Simulasi Biaya')
hero = content[j:k]
# compress
hero = re.sub(r'\n\s*\n', '\n', hero)
print(hero[:9000])
