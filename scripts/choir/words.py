
from spec import syllables


class Tied:

    def __init__(self, el):
        self.el = el


def place(slots_by_bar, tokens, held=None):
    order = [(b, s) for b in sorted(slots_by_bar) for s in slots_by_bar[b]]
    pos = 0
    pairs = []
    for t in syllables(tokens):
        if t[0] == 'bar':
            pos = next((k for k, (b, s) in enumerate(order) if b >= t[1]), len(order))
            continue
        on_tie = t[0] == 'word' and t[1].startswith('^')
        while pos < len(order) and isinstance(order[pos][1], Tied) and not on_tie:
            pos += 1
        if pos >= len(order):
            raise SystemExit(f'more words than notes, at {t}')
        slot = order[pos][1]
        slot = slot.el if isinstance(slot, Tied) else slot
        if t[0] == 'word':
            pairs.append([slot, t[1].lstrip('^'), t[2], 0])
        elif t[0] == 'skip':
            pass
        elif pairs:
            pairs[-1][3] += 1
            if held is not None:
                held.add(id(slot))
        pos += 1
    return pairs
