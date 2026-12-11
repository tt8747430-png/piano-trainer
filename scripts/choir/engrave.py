
import copy
import xml.etree.ElementTree as ET
from fractions import Fraction

from common import DURATIONS, ORDER, find_voice, hide, main_name, read_mscz, staves, voice_of
from words import Tied, place

DYNAMICS = ('ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff', 'sf', 'sfz')


PLACEHOLDERS = {'text', 'muzica', 'muzică', 'versuri', 'composer', 'lyricist', 'subtitle', 'compozitor', 'untertitel',
                'komponist / arrangeur', 'komponist', 'texter'}
VOICE_LABELS = {'sopran', 'soprano', 'alt', 'alto', 'tenor', 'bas', 'bass', 'bariton', 'baritone'}


def bar_numbers(measures, count_pickup=False):
    out, n = [], 0
    for k, m in enumerate(measures):
        if (count_pickup and k == 0) or m.findtext('irregular') != '1':
            n += 1
        n += int(m.findtext('noOffset') or 0)
        out.append(n)
    return out


def sung_chords(measure, voice, with_ties=False):
    vs = measure.findall('voice')
    if voice >= len(vs):
        return []
    out = []
    for c in vs[voice].findall('Chord'):
        if any(c.find(t) is not None for t in ('acciaccatura', 'appoggiatura', 'grace4', 'grace16', 'grace32',
                                               'grace8after', 'grace16after', 'grace32after')):
            continue
        notes = c.findall('Note')
        if notes and all(n.find("Spanner[@type='Tie']/prev") is not None for n in notes):
            if with_ties:
                out.append(Tied(c))
            continue
        out.append(c)
    return out


def chord_lengths(measure, voice):
    vs = measure.findall('voice')
    if not 0 <= voice < len(vs):
        return []
    out, ratio = [], Fraction(1)
    for el in vs[voice]:
        if el.tag == 'Tuplet':
            ratio = Fraction(int(el.findtext('normalNotes') or 2), int(el.findtext('actualNotes') or 3))
        elif el.tag == 'endTuplet':
            ratio = Fraction(1)
        elif el.tag == 'location' and el.findtext('fractions'):
            out.append((el, Fraction(el.findtext('fractions'))))
        elif el.tag in ('Chord', 'Rest'):
            base = DURATIONS.get(el.findtext('durationType'), Fraction(0))
            dots = int(el.findtext('dots') or 0)
            out.append((el, base * (2 - Fraction(1, 2 ** dots)) * ratio))
    return out


def lyrics_mscx(staff, voice, block, nums, clear=True, held_chords=None, lined=()):
    measures = staff.findall('Measure')
    slots = {}
    for m, n in zip(measures, nums):
        slots.setdefault(n, []).extend(sung_chords(m, voice, with_ties=True))
    for chords in slots.values() if clear else ():
        for c in chords:
            c = c.el if isinstance(c, Tied) else c
            for l in c.findall('Lyrics'):
                c.remove(l)
    sequence = [x for m in measures for x in chord_lengths(m, voice)]
    for verse, tokens in sorted(block['verses'].items()):
        slots_all = {id(c) for chords in slots.values() for c in chords if not isinstance(c, Tied)}
        for chord, text, kind, holds in place(slots, tokens, held_chords):
            ly = ET.Element('Lyrics')
            no_line = text.endswith('|')
            text = text.rstrip('|')
            bar_of = next((n for n, chords in slots.items() for c in chords if c is chord), None)
            if not no_line and (kind in ('end', 'single') or (kind in ('begin', 'middle') and bar_of in lined)):
                k = next(i for i, (c, _) in enumerate(sequence) if c is chord)
                own = sequence[k][1]
                held = Fraction(0)
                last = Fraction(0)
                left = holds
                for c, length in sequence[k + 1:]:
                    if c.tag == 'Rest':
                        break
                    if id(c) in slots_all:
                        if not left:
                            break
                        left -= 1
                    held += length
                    last = length
                if held:
                    held += own - last
                    ET.SubElement(ly, 'ticks_f').text = f'{held.numerator}/{held.denominator}'
            if verse > 1:
                ET.SubElement(ly, 'no').text = str(verse - 1)
            if block['above']:
                ET.SubElement(ly, 'placement').text = 'above'
            if kind != 'single':
                ET.SubElement(ly, 'syllabic').text = kind
            t = ET.SubElement(ly, 'text')
            if block['italic']:
                i = ET.SubElement(t, 'i')
                i.text = text
            else:
                t.text = text
            at = next((k for k, el in enumerate(chord) if el.tag == 'Note'), len(chord))
            chord.insert(at, ly)


def mark_split(score, spec):
    staffs = staves(score)
    shift = 0
    for bar, at in sorted(spec.get('splits', [])):
        if bar in spec.get('counted_splits', ()):
            k = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup')).index(bar + shift)
            for st in staffs:
                tail = st.findall('Measure')[k + 1]
                for el in tail.findall('irregular'):
                    tail.remove(el)
            shift += 1
            continue
        bar += shift
        top = staffs[0].findall('Measure')
        k = bar_numbers(top, spec.get('count_pickup')).index(bar)
        for st in staffs:
            m = st.findall('Measure')[k + 1]
            if bar - shift in spec.get('numbered_splits', ()):
                for el in m.findall('irregular'):
                    m.remove(el)
                el = ET.Element('noOffset')
                el.text = '-1'
                m.insert(0, el)
            elif m.find('irregular') is None:
                el = ET.Element('irregular')
                el.text = '1'
                m.insert(0, el)
    if not spec.get('repeat') or not spec['repeat'][1]:
        return
    for st in staffs:
        for m in st.findall('Measure')[1:]:
            if m.get('len') and m.find('startRepeat') is not None:
                if m.find('irregular') is None:
                    m.insert(0, ET.Element('irregular'))
                    m.find('irregular').text = '1'
    top = staffs[0].findall('Measure')
    for st in staffs[1:]:
        for a, b in zip(top, st.findall('Measure')):
            if a.find('irregular') is not None and b.find('irregular') is None:
                el = ET.Element('irregular')
                el.text = '1'
                b.insert(0, el)


def layout_mscx(score, spec):
    if spec['title']:
        for vb in score.iter('VBox'):
            for t in vb.findall('Text'):
                if t.findtext('style') == 'title':
                    tx = t.find('text')
                    for c in list(tx):
                        tx.remove(c)
                    num, _, name = spec['title'].partition(' ')
                    if num.isdigit():
                        tx.text = None
                        b = ET.SubElement(tx, 'b')
                        b.text = num
                        b.tail = ' ' + name
                        if spec.get('title_name_bold'):
                            tx.text = num + ' '
                            b.text, b.tail = name, None
                    else:
                        tx.text = spec['title']
            name = spec['title'].partition(' ')[2] if spec['title'].partition(' ')[0].isdigit() else spec['title']
            for t in vb.findall('Text'):
                words = ''.join(t.find('text').itertext()).strip()
                if t.findtext('style') != 'title' and (words.isdigit() or (
                        t.findtext('style') == 'subtitle'
                        and (words.lower() == name.lower() or words.lower() in VOICE_LABELS))):
                    vb.remove(t)
            break
    if spec.get('title_number_apart') and spec['title'].partition(' ')[0].isdigit():
        num, _, name = spec['title'].partition(' ')
        vb = next(score.iter('VBox'))
        title = next(t for t in vb.findall('Text') if t.findtext('style') == 'title')
        tx = title.find('text')
        for c in list(tx):
            tx.remove(c)
        tx.text = name
        x, face, size = spec['title_number_apart']
        nt = ET.Element('Text')
        ET.SubElement(nt, 'style').text = 'title'
        ET.SubElement(nt, 'offset', x=str(x), y='0')
        ET.SubElement(nt, 'color', r='90', g='90', b='90', a='255')
        ntx = ET.SubElement(nt, 'text')
        ET.SubElement(ntx, 'font', face=face)
        ET.SubElement(ntx, 'font', size=size)
        ET.SubElement(ntx, 'b').text = num
        vb.insert(list(vb).index(title) + 1, nt)
    for vb in score.iter('VBox'):
        for t in vb.findall('Text'):
            if ''.join(t.find('text').itertext()).strip().lower() in PLACEHOLDERS and t.findtext('style') != 'title':
                vb.remove(t)
    for role in ('composer', 'lyricist', 'subtitle'):
        if not spec.get(role):
            continue
        if role == 'subtitle' and spec[role] == '-':
            for vb in score.iter('VBox'):
                for t in vb.findall('Text'):
                    if t.findtext('style') == 'subtitle':
                        vb.remove(t)
            continue
        vb = next(score.iter('VBox'))
        styles = {'composer': ('composer',), 'lyricist': ('lyricist', 'poet'), 'subtitle': ('subtitle',)}[role]
        texts = [t for t in vb.findall('Text') if t.findtext('style') in styles]
        if texts:
            t = texts[0]
            tx = t.find('text')
            for c in list(tx):
                tx.remove(c)
            for a in t.findall('align'):
                t.remove(a)
        else:
            t = ET.SubElement(vb, 'Text')
            ET.SubElement(t, 'style').text = {'composer': 'composer', 'lyricist': 'poet', 'subtitle': 'subtitle'}[role]
            tx = ET.SubElement(t, 'text')
        tx.text = spec[role]
        if role == 'subtitle' and '\n' in spec[role]:
            h = vb.find('height')
            if h is None:
                h = ET.SubElement(vb, 'height')
            h.text = str(10 + 5 * spec[role].count('\n'))
    if spec.get('title_height'):
        vb = next(score.iter('VBox'))
        h = vb.find('height')
        if h is None:
            h = ET.SubElement(vb, 'height')
        h.text = str(spec['title_height'])
    staffs = staves(score)
    for ly in score.iter('Lyrics'):
        for off in ly.findall('offset'):
            ly.remove(off)
    for no, label in spec.get('verse_labels', {}).items():
        verse_label(score, no, label, spec.get('spatium') or 1.5)
    clamp_lines(staffs)
    first = staffs[0]
    measures = first.findall('Measure')
    nums = bar_numbers(measures, spec.get('count_pickup'))
    for kind, bars in (('double', spec.get('doubles', [])), ('end', spec.get('finals', []))):
        for bar, first in bars:
            k = (min if first else max)(i for i, n in enumerate(nums) if n == bar)
            for st in staffs:
                m = st.findall('Measure')[k]
                if m.find('voice/BarLine') is None:
                    bl = ET.SubElement(m.find('voice'), 'BarLine')
                    ET.SubElement(bl, 'subtype').text = kind
    for m, n in zip(measures, nums):
        if n in spec.get('unnumbered', ()):
            mode = ET.Element('measureNumberMode')
            mode.text = '2'
            m.insert(0, mode)
    if spec.get('count_pickup'):
        for st in staffs:
            first_m = st.find('Measure')
            for el in first_m.findall('irregular'):
                first_m.remove(el)
    if spec['systems']:
        for m in measures:
            for b in m.findall('LayoutBreak'):
                m.remove(b)
        starts, split_pages = {}, set()
        for pi, page in enumerate(spec['systems']):
            for si, bar in enumerate(page):
                if bar not in spec.get('split_starts', ()):
                    starts[bar] = 'page' if si == 0 and pi > 0 else 'line'
                elif si == 0 and pi > 0:
                    split_pages.add(bar)
        for k, (m, n) in enumerate(zip(measures, nums)):
            nxt = nums[k + 1] if k + 1 < len(nums) else None
            if nxt == n and n in spec.get('split_starts', ()):
                br = ET.Element('LayoutBreak')
                ET.SubElement(br, 'subtype').text = 'page' if n in split_pages else 'line'
                m.insert(0, br)
            elif nxt in starts and nxt != n:
                br = ET.Element('LayoutBreak')
                ET.SubElement(br, 'subtype').text = starts[nxt]
                m.insert(0, br)
    by_bar = {}
    for m, n in zip(measures, nums):
        by_bar.setdefault(n, m)
    if spec['segno']:
        for m in measures:
            for mk in m.findall('Marker'):
                if mk.findtext('markerType') == 'segno':
                    m.remove(mk)
                    by_bar[spec['segno']].insert(0, mk)
    solo_bars = {}
    if spec.get('solo'):
        for m, n in zip(staffs[-1].findall('Measure'), nums):
            solo_bars.setdefault(n, m)
    lower_bars = {}
    for m, n in zip(staffs[1].findall('Measure') if len(staffs) > 1 else [], nums):
        lower_bars.setdefault(n, m)
    for t in spec['texts']:
        where = {'solo': solo_bars, 'lower': lower_bars, 'lower-below': lower_bars,
                 'bottom': lower_bars}.get(t['place'], by_bar)
        m, at = where[t['bar']], t['at']
        if where is by_bar:
            parts = [x for x, n in zip(measures, nums) if n == t['bar']]
            while len(parts) > 1 and parts[0].get('len') and at >= Fraction(parts[0].get('len')):
                at -= Fraction(parts.pop(0).get('len'))
            m = parts[0]
        v = m.find('voice')
        st = ET.Element('StaffText')
        ET.SubElement(st, 'placement').text = {'solo': 'above', 'lower': 'above', 'lower-below': 'below',
                                               'middle': 'above', 'bottom': 'above'}.get(t['place'], t['place'])
        if t['place'] == 'middle':
            st.set('split-keep', '1')
        if t['place'] == 'bottom':
            st.set('split-move', '1')
        tx = ET.SubElement(st, 'text')
        inner = tx
        for flag, tag in ((t['bold'], 'b'), (t['italic'], 'i')):
            if flag:
                inner = ET.SubElement(inner, tag)
        inner.text = t['text'].replace('%', '\U0001D10B')
        target = chord_at(m, at)
        at = list(v).index(target) if target is not None else len(v)
        v.insert(at, st)
    parent_of = {c: p for staff in staffs for p in staff.iter() for c in p}
    for st in [el for el in parent_of if el.tag in ('StaffText', 'Expression', 'RehearsalMark')]:
        words = ''.join(st.find('text').itertext()).strip()
        if words in spec.get('texts_dropped', ()):
            parent_of[st].remove(st)
        elif words in spec.get('texts_above', ()):
            st.tag = 'StaffText'
            for el in list(st):
                if el.tag != 'eid':
                    st.remove(el)
            ET.SubElement(st, 'placement').text = 'above'
            ET.SubElement(st, 'text').text = words
    instrument_texts(staffs)
    doubled_system_texts(staffs)
    repeat_marks(staffs)
    marker_signs(staffs)
    if not spec.get('beams'):
        for i, st in enumerate(staffs):
            unbeam([st], sung_bars(staffs, spec, i), beamed_from(staffs, spec, i), triplets_flagged(staffs, spec),
                   spec.get('beamed_sixteenths', False))
    if spec.get('brace') or spec.get('bracket'):
        defs = [st for part in score.findall('Part') for st in part.findall('Staff')]
        for d in defs:
            for b in d.findall('bracket'):
                d.remove(b)
        ET.SubElement(defs[0], 'bracket', type='1' if spec.get('brace') else '0', span=str(len(defs)), col='0',
                      visible='1')
    if spec.get('hide_chords'):
        for st in staffs:
            for parent in st.iter():
                for h in parent.findall('Harmony'):
                    parent.remove(h)
    if spec['hide_names']:
        for part in score.findall('Part'):
            for ins in part.findall('Instrument'):
                for tag in ('longName', 'shortName'):
                    for el in ins.findall(tag):
                        ins.remove(el)
    if spec.get('names'):
        split_parts(score)
        for part, name in zip(score.findall('Part'), spec['names']):
            for ins in part.findall('Instrument'):
                for tag in ('longName', 'shortName'):
                    for el in ins.findall(tag):
                        ins.remove(el)
                long, _, short = name.partition('=')
                ET.SubElement(ins, 'longName').text = long.strip()
                if short.strip():
                    ET.SubElement(ins, 'shortName').text = short.strip()
    if spec['hide_tempo']:
        for t in score.iter('Tempo'):
            hide(t)


def split_parts(score):
    for part in score.findall('Part'):
        defs = part.findall('Staff')
        at = list(score).index(part) + 1
        for k, st in enumerate(defs[1:], start=2):
            part.remove(st)
            new = ET.Element('Part', id='0')
            new.append(st)
            for el in part:
                if el.tag != 'Staff':
                    new.append(copy.deepcopy(el))
            for ins in new.findall('Instrument'):
                clefs = ins.findall('clef')
                own = next((c for c in clefs if c.get('staff') == str(k)), None)
                for c in clefs:
                    ins.remove(c)
                if own is not None:
                    ET.SubElement(ins, 'clef').text = own.text
            score.insert(at, new)
            at += 1
        for ins in part.findall('Instrument'):
            for c in ins.findall('clef'):
                if c.get('staff') not in (None, '1'):
                    ins.remove(c)
    for k, part in enumerate(score.findall('Part'), start=1):
        part.set('id', str(k))


def clamp_lines(staffs):
    from slurs import staff_events
    for st in staffs:
        for v in range(4):
            chords = [(el, t) for el, t, k in staff_events(st, v) if el.tag == 'Chord']
            for i, (el, t) in enumerate(chords):
                for ly in el.findall('Lyrics'):
                    f = ly.find('ticks_f')
                    if f is None:
                        continue
                    no = ly.findtext('no') or '0'
                    nxt = next((u for e, u in chords[i + 1:]
                                if any((x.findtext('no') or '0') == no for x in e.findall('Lyrics'))),
                               next((u for e, u in chords[i + 1:] if e.find('Lyrics') is not None), None))
                    last = max((u for e, u in chords[i + 1:] if nxt is None or u < nxt), default=None)
                    if last is None:
                        ly.remove(f)
                    elif t + Fraction(f.text) > last:
                        f.text = str(last - t)


JUMPS = {'dc al fine': ('start', 'fine', ''), 'ds al fine': ('segno', 'fine', ''),
         'dc al coda': ('start', 'coda', 'codab'), 'ds al coda': ('segno', 'coda', 'codab'),
         'dc': ('start', 'end', ''), 'ds': ('segno', 'end', ''),
         'dal \U0001d10b': ('segno', 'end', '')}


def instrument_texts(staffs):
    for st in staffs:
        for v in st.iter('voice'):
            for el in v.findall('InstrumentChange'):
                k = list(v).index(el)
                v.remove(el)
                words = el.find('text')
                if words is None or not ''.join(words.itertext()).strip():
                    continue
                text = ET.Element('StaffText')
                ET.SubElement(text, 'style').text = 'instrument_change'
                for tag in ('placement', 'offset'):
                    if el.find(tag) is not None:
                        text.append(el.find(tag))
                text.append(words)
                v.insert(k, text)


def doubled_system_texts(staffs):
    def text(el):
        return ''.join(el.find('text').itertext()).strip() if el.find('text') is not None else ''
    for m, low in zip(staffs[0].findall('Measure'), staffs[-1].findall('Measure')):
        for vi, v in enumerate(m.findall('voice')):
            lengths = {id(el): n for el, n in chord_lengths(m, vi)}
            t, seen = Fraction(0), {}
            for el in list(v):
                if el.tag == 'SystemText' and text(el):
                    key = (t, text(el))
                    if key not in seen:
                        seen[key] = el
                        continue
                    first = seen[key]
                    below = el if el.findtext('placement') == 'below' else first
                    if below.findtext('placement') != 'below':
                        continue
                    v.remove(below)
                    below.tag = 'StaffText'
                    for x in below.findall('offset') + below.findall('eid'):
                        below.remove(x)
                    lv = low.find('voice')
                    at = chord_at(low, t)
                    lv.insert(list(lv).index(at) if at is not None else len(lv), below)
                elif id(el) in lengths:
                    t += lengths[id(el)]


def repeat_marks(staffs):
    for k, m in enumerate(staffs[0].findall('Measure')):
        for st in staffs:
            sm = st.findall('Measure')[k]
            for v in sm.findall('voice'):
                for el in v.findall('StaffText'):
                    words = ''.join(el.find('text').itertext()).strip()
                    key = ' '.join(words.lower().replace('.', ' ').replace('d c', 'dc').replace('d s', 'ds').split())
                    if key == '\U0001d10b':
                        mark = ET.Element('Marker')
                        ET.SubElement(mark, 'style').text = 'repeat_left'
                        ET.SubElement(ET.SubElement(mark, 'text'), 'sym').text = 'segno'
                        ET.SubElement(mark, 'label').text = 'segno'
                        ET.SubElement(mark, 'markerType').text = 'segno'
                    elif words.startswith('\U0001d10c'):
                        sym = ET.Element('sym')
                        sym.text = 'coda'
                        for parent in el.find('text').iter():
                            if (parent.text or '').lstrip().startswith('\U0001d10c'):
                                sym.tail = parent.text.lstrip()[1:]
                                parent.text = None
                                parent.insert(0, sym)
                                break
                            child = next((c for c in parent if (c.tail or '').lstrip().startswith('\U0001d10c')), None)
                            if child is not None:
                                sym.tail = child.tail.lstrip()[1:]
                                child.tail = None
                                parent.insert(list(parent).index(child) + 1, sym)
                                break
                        continue
                    elif key == 'fine':
                        mark = ET.Element('Marker')
                        ET.SubElement(mark, 'style').text = 'Repeat Text Right'
                        ET.SubElement(mark, 'text').text = words
                        ET.SubElement(mark, 'label').text = 'fine'
                    elif key in JUMPS:
                        mark = ET.Element('Jump')
                        ET.SubElement(mark, 'style').text = 'Repeat Text Right'
                        ET.SubElement(mark, 'text').text = words
                        for tag, value in zip(('jumpTo', 'playUntil', 'continueAt'), JUMPS[key]):
                            ET.SubElement(mark, tag).text = value
                    else:
                        continue
                    v.remove(el)
                    if st is staffs[0]:
                        at = next((i for i, x in enumerate(m) if x.tag == 'voice'), len(m))
                        m.insert(at, mark)


SMUFL_SIGNS = {'\ue047': 'segno', '\ue048': 'coda'}


def marker_signs(staffs):
    for st in staffs:
        for m in st.findall('Measure'):
            for mk in m.findall('Marker'):
                el = mk.find('text')
                words = ''.join(el.itertext()) if el is not None else ''
                sign = next((s for c, s in SMUFL_SIGNS.items() if c in words), None)
                if sign is None:
                    continue
                for c in SMUFL_SIGNS:
                    words = words.replace(c, '')
                for child in list(el):
                    el.remove(child)
                el.text = None
                sym = ET.SubElement(el, 'sym')
                sym.text = sign
                sym.tail = words.strip()
                fam = mk.find('family')
                if fam is not None:
                    mk.remove(fam)


def dash(score, spec):
    staffs = staves(score)
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    for bar, only in spec.get('dashed', []):
        kinds = ('Slur',) if only == 'slur' else ('Tie', 'Slur')
        for st in staffs:
            for m, n in zip(st.findall('Measure'), nums):
                if n == bar:
                    for el in m.iter():
                        if el.tag in kinds:
                            lt = el.find('lineType')
                            if lt is None:
                                lt = ET.SubElement(el, 'lineType')
                            lt.text = '2'


def sung_bars(staffs, spec=None, staff=None):
    sung = {k for st in staffs for k, m in enumerate(st.findall('Measure')) if m.find('.//Lyrics') is not None}
    if spec and spec.get('flagged'):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung |= {k for k, n in enumerate(nums) if n in spec['flagged']}
    if spec and spec.get('beamed'):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung -= {k for k, n in enumerate(nums) if n in spec['beamed']}
    if spec and staff is not None and spec.get('beamed_on', {}).get(staff):
        nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        sung -= {k for k, n in enumerate(nums) if n in spec['beamed_on'][staff]}
    return sung


def triplets_flagged(staffs, spec):
    bars = (spec or {}).get('flagged_triplets')
    if not bars:
        return set()
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    return {k for k, n in enumerate(nums) if n in bars}


def beamed_from(staffs, spec, staff):
    at = (spec or {}).get('beamed_from', {}).get(staff, {})
    if not at:
        return {}
    nums = bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
    return {k: at[n] for k, n in enumerate(nums) if n in at}


def unbeam(staffs, sung=None, keep_from=None, flag_triplets=(), sixteenths=False):
    sung = sung_bars(staffs) if sung is None else sung
    keep_from = keep_from or {}
    for st in staffs:
        worded = [(k, m) for k, m in enumerate(st.findall('Measure')) if k in sung]
        for k, v in ((k, v) for k, m in worded for v in m.findall('voice')):
            in_tuplet = False
            at = Fraction(0)
            beats = {}
            if sixteenths:
                pos = Fraction(0)
                for el in v:
                    if el.tag == 'location':
                        pos += Fraction(el.findtext('fractions') or '0')
                    elif el.tag in ('Chord', 'Rest') and el.findtext('durationType') in DURATIONS:
                        if el.tag == 'Chord' and el.findtext('durationType') == '16th':
                            beats.setdefault(int(pos * 4), pos)
                        pos += DURATIONS[el.findtext('durationType')] * (2 - Fraction(1, 2 ** int(el.findtext('dots') or 0)))
            for el in v:
                if el.tag == 'location':
                    at += Fraction(el.findtext('fractions') or '0')
                elif el.tag in ('Chord', 'Rest') and el.findtext('durationType') in DURATIONS:
                    start = at
                    at += DURATIONS[el.findtext('durationType')] * (2 - Fraction(1, 2 ** int(el.findtext('dots') or 0)))
                    if k in keep_from and start >= keep_from[k]:
                        continue
                    if int(start * 4) in beats and (el.findtext('durationType') == '16th' or el.findtext('dots')
                                                    or start > beats[int(start * 4)]):
                        bm = el.find('BeamMode')
                        if bm is not None and bm.text == 'no':
                            el.remove(bm)
                        continue
                if el.tag == 'Tuplet':
                    in_tuplet = True
                elif el.tag == 'endTuplet':
                    in_tuplet = False
                elif el.tag in ('Chord', 'Rest') and (not in_tuplet or k in flag_triplets):
                    bm = el.find('BeamMode')
                    if bm is None:
                        bm = ET.Element('BeamMode')
                        el.insert(next((j for j, c in enumerate(el) if c.tag == 'durationType'), 0), bm)
                    bm.text = 'no'


def italicize(staff, voice):
    for m in staff.findall('Measure'):
        vs = m.findall('voice')
        if voice >= len(vs):
            continue
        for ly in vs[voice].iter('Lyrics'):
            tx = ly.find('text')
            if tx is None or tx.find('i') is not None:
                continue
            words = ''.join(tx.itertext())
            for c in list(tx):
                tx.remove(c)
            tx.text = None
            i = ET.SubElement(tx, 'i')
            i.text = words


def verse_label(score, no, label, spatium):
    for ly in staves(score)[0].iter('Lyrics'):
        if int(ly.findtext('no') or 0) == no - 1:
            tx = ly.find('text')
            syllable = ''.join(tx.itertext())
            tx.clear()
            tx.tag = 'text'
            b = ET.SubElement(tx, 'b')
            i = ET.SubElement(b, 'i')
            i.text = label
            b.tail = '\u00a0' + syllable
            em = 11 / 72 * 25.4 / spatium
            ET.SubElement(ly, 'offset', x=f'{-(0.62 * len(label) + 0.28) * em / 2:.2f}', y='3')
            return


def chord_at(measure, at, voice=0):
    t = Fraction(0)
    for el, length in chord_lengths(measure, voice):
        if t >= at and el.tag != 'location':
            return el
        t += length
    return None


ORDER_PLACE = {name: (k // 2, k % 2) for names in ORDER.values() for k, name in enumerate(names)}


def marks_mscx(score, spec, nums):
    staffs = staves(score)
    by_bar = {}
    for m, n in zip(staffs[0].findall('Measure'), nums):
        by_bar.setdefault(n, m)
    lower_bar = {}
    if len(staffs) > 1:
        for m, n in zip(staffs[1].findall('Measure'), nums):
            lower_bar.setdefault(n, m)
    for mk in spec.get('marks', []):
        what = mk['what']
        placing = 'above'
        beside = what.endswith(' beside')
        if beside:
            what = what.rsplit(' ', 1)[0].strip()
        lower = what.endswith(' lower') or what.endswith(' lower-below') or what.endswith(' bottom')
        vi = 1 if what.endswith(' bottom') else 0
        if lower:
            placing = 'below' if what.endswith('-below') else 'above'
            what = what.rsplit(' ', 1)[0].strip()
        bars = lower_bar if lower else by_bar
        m = bars[mk['bar']]
        v = m.findall('voice')[vi]
        target = chord_at(m, mk['at'], vi)
        at_index = list(v).index(target) if target is not None else len(v)
        if what in DYNAMICS:
            d = ET.Element('Dynamic')
            ET.SubElement(d, 'subtype').text = what
            ET.SubElement(d, 'placement').text = placing
            if beside:
                ET.SubElement(d, 'offset', x='-3.2', y='-3.5')
            v.insert(at_index, d)
        elif what.startswith('<') or what.startswith('>'):
            length = Fraction(what[1:]) if what[1:] else Fraction(1, 2)
            sp = ET.Element('Spanner', type='HairPin')
            hp = ET.SubElement(sp, 'HairPin')
            ET.SubElement(hp, 'subtype').text = '0' if what[0] == '<' else '1'
            ET.SubElement(hp, 'placement').text = placing
            nx = ET.SubElement(sp, 'next')
            loc = ET.SubElement(nx, 'location')
            ET.SubElement(loc, 'fractions').text = f'{length.numerator}/{length.denominator}'
            v.insert(at_index, sp)
            end_bar, end_at = mk['bar'], mk['at'] + length
            em = bars[end_bar]
            sizes = [l for _, l in chord_lengths(em, 0)]
            while end_at >= sum(sizes) and end_bar + 1 in bars:
                end_at -= sum(sizes)
                end_bar += 1
                em = bars[end_bar]
                sizes = [l for _, l in chord_lengths(em, 0)]
            ev = em.findall('voice')[vi]
            et = chord_at(em, end_at, vi)
            end_sp = ET.Element('Spanner', type='HairPin')
            pv = ET.SubElement(end_sp, 'prev')
            loc = ET.SubElement(pv, 'location')
            ET.SubElement(loc, 'fractions').text = f'-{length.numerator}/{length.denominator}'
            ev.insert(list(ev).index(et) if et is not None else len(ev), end_sp)
        elif what.split('/')[0] in ('tenuto', 'accent'):
            only = what.split('/')[1] if '/' in what else None
            artic = 'articTenuto' if what.split('/')[0] == 'tenuto' else 'articAccent'
            for si, st_ in enumerate(staffs):
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    for vi, v2 in enumerate(m2.findall('voice')[:2]):
                        if only is not None and ORDER_PLACE.get(only) != (si, vi):
                            continue
                        t2 = chord_at(m2, mk['at'], vi)
                        if t2 is None or t2.tag != 'Chord' or t2.find('Articulation') is not None:
                            continue
                        a = ET.Element('Articulation')
                        ET.SubElement(a, 'subtype').text = artic + ('Above' if vi == 0 else 'Below')
                        t2.insert(0, a)
                    break
        elif what.split('/')[0] == 'fermata':
            only = None
            if '/' in what and what.split('/')[1] in spec.get('solo', []):
                only = (len(staffs) - 1, spec['solo'].index(what.split('/')[1]))
            elif '/' in what:
                k = next(names.index(what.split('/')[1]) for names in ORDER.values() if what.split('/')[1] in names)
                only = (k // 2, k % 2)
            for si, st_ in enumerate(staffs):
                if only is not None and si != only[0]:
                    continue
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    for vi, v2 in enumerate(m2.findall('voice')[:2]):
                        if only is not None and vi != only[1]:
                            continue
                        t2 = chord_at(m2, mk['at'], vi)
                        if t2 is None:
                            continue
                        idx = list(v2).index(t2)
                        before = list(v2)[:idx]
                        own = []
                        while before and before[-1].tag not in ('Chord', 'Rest'):
                            own.append(before.pop())
                        if any(x.tag == 'Fermata' for x in own):
                            continue
                        f = ET.Element('Fermata')
                        ET.SubElement(f, 'subtype').text = 'fermataAbove' if vi == 0 else 'fermataBelow'
                        v2.insert(idx, f)
                    break
        elif what in ('breath', 'breath upper'):
            for st_ in staffs[1:2] if lower else staffs[:1] if what.endswith('upper') else staffs:
                for m2, n2 in zip(st_.findall('Measure'), nums):
                    if n2 != mk['bar']:
                        continue
                    v2 = m2.find('voice')
                    t2 = chord_at(m2, mk['at'])
                    br = ET.Element('Breath')
                    ET.SubElement(br, 'subtype').text = 'breathMarkComma'
                    v2.insert(list(v2).index(t2) if t2 is not None else len(v2), br)
                    break
        elif what.startswith('text:'):
            st = ET.Element('StaffText')
            if any(o is not mk and (o['bar'], o['at']) == (mk['bar'], mk['at']) and o['what'] in DYNAMICS
                   for o in spec['marks']):
                ET.SubElement(st, 'offset', x='2.5', y='0')
                while at_index and v[at_index - 1].tag in ('StaffText', 'Dynamic'):
                    at_index -= 1
            tx = ET.SubElement(st, 'text')
            b = ET.SubElement(tx, 'b')
            i = ET.SubElement(b, 'i')
            i.text = what[5:]
            v.insert(at_index, st)


def hide_staff(score, spec, info, nums):
    staffs = staves(score)
    for name, a, b in spec.get('hide_staff', []):
        p = find_voice(info, name)
        st = staffs[p['mstaff']]
        for m, n in zip(st.findall('Measure'), nums):
            if a <= n <= b:
                for v in m.findall('voice'):
                    for el in list(v):
                        if el.tag in ('Chord', 'Rest'):
                            hide(el)


def stems_up(score, spec, info, nums):
    staffs = staves(score)
    for name, a, b, way in spec.get('stems_up', []):
        p = find_voice(info, name)
        for m, n in zip(staffs[p['mstaff']].findall('Measure'), nums):
            if not a <= n <= b:
                continue
            v = m.findall('voice')[voice_of(p)]
            for ch in v.findall('Chord'):
                for old in ch.findall('StemDirection'):
                    ch.remove(old)
                sd = ET.Element('StemDirection')
                sd.text = way
                dt = ch.find('durationType')
                ch.insert(list(ch).index(dt) + 1, sd)


def untie_mscx(score, spec, info, nums):
    staffs = staves(score)
    for name, bars in spec.get('untie', []):
        p = find_voice(info, name)
        voice = voice_of(p)
        ms = staffs[p['mstaff']].findall('Measure')
        for k, (m, n) in enumerate(zip(ms, nums)):
            if n not in bars:
                continue
            vs = m.findall('voice')
            if voice < len(vs):
                for note in vs[voice].iter('Note'):
                    for sp in note.findall("Spanner[@type='Tie']"):
                        note.remove(sp)
            if k + 1 < len(ms):
                nv = ms[k + 1].findall('voice')
                first = next((c for c in nv[voice] if c.tag == 'Chord'), None) if voice < len(nv) else None
                if first is not None:
                    for note in first.findall('Note'):
                        for sp in note.findall("Spanner[@type='Tie']"):
                            if sp.find('prev') is not None:
                                note.remove(sp)


def notes(path, staff, voice):
    names = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
    files = read_mscz(path)
    staffs = staves(ET.fromstring(files[main_name(files)]).find('Score'))
    for m, n in zip(staffs[staff].findall('Measure'), bar_numbers(staffs[0].findall('Measure'))):
        cs = sung_chords(m, voice)
        print(n, len(cs), ' '.join(names[int(c.find('Note').findtext('pitch')) % 12] for c in cs))
