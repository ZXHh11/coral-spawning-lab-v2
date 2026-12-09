#!/usr/bin/env python3
# 把 index.html + styles.css + extra.css + js/*.js + assets/img/* 打包成一个可独立打开的单文件
import os, re, sys, base64, mimetypes

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)

html = open('index.html', encoding='utf-8').read()

css = open('styles.css', encoding='utf-8').read() + "\n\n/* ===== extra.css ===== */\n\n" + open('extra.css', encoding='utf-8').read()
link_re = re.compile(r'<link rel="stylesheet" href="styles\.css"[^>]*>\s*\n?<link rel="stylesheet" href="extra\.css"[^>]*>')
if not link_re.search(html):
    sys.exit('styles links not found')
html = link_re.sub(lambda m: '<style>\n' + css + '\n</style>', html, count=1)

js_files = ['js/i18n-hk.js', 'js/i18n-dict.js', 'js/i18n-dict2.js', 'js/i18n-quiz.js', 'js/i18n.js',
            'js/core.js', 'js/modules.js', 'js/modules2.js', 'js/modules3.js',
            'js/knowmore.js', 'js/story.js', 'js/assistant.js', 'js/main.js']
tags = '\n'.join('<script src="%s"></script>' % f for f in js_files)
if tags not in html:
    sys.exit('script tags not found')
bundle = []
for f in js_files:
    src = open(f, encoding='utf-8').read()
    if '</script' in src:
        sys.exit('%s contains </script' % f)
    bundle.append('/* ===== %s ===== */\n%s' % (f, src))
html = html.replace(tags, '<script>\n' + '\n\n'.join(bundle) + '\n</script>')

# 本地图片内联为 data URI，单文件离线也能显示
for m in sorted(set(re.findall(r'assets/img/[A-Za-z0-9._-]+', html))):
    if not os.path.exists(m):
        sys.exit('missing image: %s' % m)
    mime = mimetypes.guess_type(m)[0] or 'image/jpeg'
    with open(m, 'rb') as f:
        uri = 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode('ascii'))
    html = html.replace(m, uri)

out = 'coral-lab-最终版.html'
open(out, 'w', encoding='utf-8').write(html)
print('written', out, round(os.path.getsize(out) / 1024), 'KB')

for parent in ['../珊瑚礁产卵实验室-2.0.html', '../珊瑚礁产卵实验室-单文件版.html']:
    open(parent, 'w', encoding='utf-8').write(html)
    print('copied to', os.path.normpath(parent))
