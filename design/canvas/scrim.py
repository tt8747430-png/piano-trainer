import os, re
_d = '/home/user/piano-trainer/design/canvas/practice/project/'
_scr = re.compile(r'position: absolute; inset: 0; z-index: (\d+); background: rgba\(51,41,33,\.32\)')
for _f in os.listdir(_d):
    if not _f.endswith('.dc.html'):
        continue
    _h = open(_d + _f).read()
    _inset = '0 0 0 -248px' if 'Laptop' in _f else '0'
    _n = _scr.sub(lambda m: 'position: absolute; inset: %s; z-index: %s; background: rgba(51,41,33,.32)' % (_inset, m.group(1)), _h)
    if _n != _h:
        open(_d + _f, 'w').write(_n)
