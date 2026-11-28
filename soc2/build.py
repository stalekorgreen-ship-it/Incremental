import os
read=lambda f:open(f,encoding='utf-8').read()
js=read('sim.js')+'\n'+read('ui.js');assert '</script' not in js
html=read('shell.html').replace('/*JS*/',js)
os.makedirs('out',exist_ok=True);open('out/index.html','w',encoding='utf-8').write(html);print(len(html),'байт')
