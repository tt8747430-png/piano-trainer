import re, sys
import os
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
order = re.findall(r"^    '([a-z_0-9]+\.py)',$", open(D + 'build.py').read(), re.M)
names = lambda f: set(re.findall(r'^([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)', open(D + f).read(), re.M))
kit = names('kit.py') | names('calm_kit.py')
bad = [(f, n) for f in order if f != 'kit.py' for n in sorted(names(f) & kit)]
for f, n in bad:
    print(f'{f} assigns the kit\'s {n}')
sys.exit(1 if bad else 0)
