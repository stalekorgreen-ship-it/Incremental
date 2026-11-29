shell=open('shell.html').read()
sim=open('sim.js').read()

sim=sim.replace('{/*TARGETS*/}',open('targets.json').read())
js='\n'.join([open('pics.js').read(),open('blockicons.js').read(),open('../ed/topics.js').read(),open('tools.js').read(),open('tquests.js').read(),open('topics2.js').read(),open('packs.js').read(),sim,open('fun.js').read(),open('thelp.js').read(),open('ui.js').read().replace('/*JUICE*/',open('juice.js').read()).replace('/*CHECK*/',open('check.js').read()).replace('/*LIVE*/',open('live.js').read())])
assert '</script' not in js
import os;os.makedirs('out',exist_ok=True)
open('out/index.html','w').write(shell.replace('/*JS*/',js))
print(len(shell)+len(js),'байт')
