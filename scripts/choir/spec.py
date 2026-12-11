
import os
import re
from fractions import Fraction

from common import VOICE_NAMES


def time_of(value):
    v = value.strip()
    if v in ('C', 'C|'):
        return (4, 4, 'common') if v == 'C' else (2, 2, 'cut')
    beats, _, beat_type = v.partition('/')
    return (int(beats), int(beat_type), None)


def read(song_dir):
    path = os.path.join(song_dir, 'match.txt')
    matched = os.path.exists(path)
    spec = dict(title=folder_title(song_dir) if matched else None, spatium=None, systems=[], hide_empty=False,
                hide_tempo=True, hide_names=True, blocks=[], texts=[], segno=None, notes=[], solo_notes=[],
                matched=matched)
    if not matched:
        return spec
    block = None
    for raw in open(path, encoding='utf-8'):
        line = raw.split('#', 1)[0].rstrip() if not raw.lstrip().startswith(('1', '2', '3', '4', '5', '6')) else raw.rstrip()
        if not line.strip():
            continue
        m = re.match(r'\[(.+?)\]\s*$', line.strip())
        if m:
            words = m.group(1).split()
            italic = 'italic' in words
            is_notes = 'notes' in words
            name = ' '.join(w for w in words if w not in ('italic', 'notes', 'above'))
            solo = name in spec.get('solo', [])
            if name not in VOICE_NAMES and not solo:
                raise SystemExit(f'{path}: unknown voice {name}')
            block = dict(voice=name, italic=italic, above='above' in words, verses={})
            spec[('solo_notes' if solo else 'notes') if is_notes else 'blocks'].append(block)
            continue
        m = re.match(r'\s*(\d+):\s*(.*)$', line)
        if m and block is not None:
            block['verses'].setdefault(int(m.group(1)), []).extend(m.group(2).split())
            continue
        key, _, value = line.partition(':')
        key = key.strip()
        if key == 'title':
            spec['title'] = value.strip()
        elif key in ('same-as', 'alone'):
            spec[key.replace('-', '_')] = value.strip()
        elif key in ('composer', 'lyricist', 'subtitle'):
            spec[key] = value.strip().replace(' / ', '\n')
        elif key == 'key':
            spec['key'] = FIFTHS[value.strip()]
        elif key == 'time':
            spec['time'] = time_of(value)
        elif key == 'spatium':
            spec['spatium'] = value.strip()
        elif key == 'lyrics-size':
            spec['lyrics_size'] = value.strip()
        elif key == 'systems':
            spec['systems'] = [[int(b.partition('+')[0]) for b in page.split()] for page in value.split('|')]
            spec['split_starts'] = {int(b.partition('+')[0]) for b in value.split() if '+' in b}
        elif key == 'hide-empty-staves':
            spec['hide_empty'] = value.strip() or True
        elif key == 'show-tempo':
            spec['hide_tempo'] = False
        elif key == 'repeat':
            for item in value.split(','):
                a, b = item.split()
                bar, _, at = a.partition('+')
                end, _, end_at = b.partition('+')
                spec.setdefault('repeats', []).append((None if a == '-' else int(bar), Fraction(at) if at else Fraction(0),
                                                       None if b == '-' else int(end),
                                                       Fraction(end_at) if end_at else Fraction(0)))
                if end_at:
                    spec.setdefault('splits', []).append((int(end), Fraction(end_at)))
            spec['repeat'] = spec['repeats'][0]
        elif key == 'bar-length':
            for item in value.split(','):
                bar, length = item.split()
                spec.setdefault('bar_lengths', []).append((int(bar), Fraction(length)))
        elif key == 'double':
            spec['doubles'] = [(int(b.split('+')[0]), '+' in b) for b in value.split()]
        elif key == 'final':
            spec['finals'] = [(int(b), False) for b in value.split()]
        elif key == 'ending':
            for item in value.split(','):
                bars, number, *label = item.split()
                a, _, b = bars.partition('-')
                spec.setdefault('endings', []).append((int(a), int(b or a), number.replace('+', ', '), ' '.join(label)))
        elif key == 'key-change':
            for item in value.split(','):
                bar, k = item.split()
                if '+' in bar:
                    b, at = bar.split('+')
                    spec.setdefault('split_key_changes', []).append((int(b), Fraction(at), FIFTHS[k]))
                else:
                    spec.setdefault('key_changes', []).append((int(bar), FIFTHS[k]))
        elif key == 'time-change':
            for item in value.split(','):
                bar, sig = item.split()
                spec.setdefault('time_changes', []).append((int(bar), time_of(sig)))
        elif key == 'tempo':
            bpm, _, words = value.strip().partition(' ')
            spec['tempo'] = int(bpm)
            if words:
                spec['tempo_words'] = words.strip()
        elif key == 'tempo-change':
            for item in value.split(','):
                bar, bpm, *words = item.split()
                spec.setdefault('tempo_changes', []).append((int(bar), int(bpm), ' '.join(words)))
        elif key == 'bar-numbers':
            spec['bar_numbers'] = value.strip()
        elif key == 'bar-number-style':
            size, slant = value.split()
            spec['bar_number_style'] = (size, {'upright': '0', 'italic': '2'}[slant])
        elif key == 'header-font':
            spec['header_font'] = value.strip()
        elif key in ('title-size', 'title-height', 'credits-size', 'lyrics-gap', 'system-spread'):
            spec[key.replace('-', '_')] = value.strip()
        elif key == 'title-number-apart':
            x, *face, size = value.split()
            spec['title_number_apart'] = (x, ' '.join(face), size)
        elif key == 'verse-line':
            for item in value.split(','):
                bars, line = item.split()
                a, _, b = bars.partition('-')
                for n in range(int(a), int(b or a) + 1):
                    spec.setdefault('verse_line', {})[n] = int(line)
        elif key == 'framed':
            spec['framed'] = {w.strip() for w in value.split(',')}
        elif key == 'credits-font':
            face = value.strip()
            spec['credits_font'] = (face.removesuffix(' bold'), face.endswith(' bold'))
        elif key == 'footer-font':
            spec['footer_font'] = value.strip()
        elif key == 'lyrics-font':
            face = value.strip()
            spec['lyrics_font'] = (face.removesuffix(' bold'), face.endswith(' bold'))
        elif key == 'texts-font':
            spec['texts_font'] = value.strip()
        elif key == 'part-words':
            for item in value.split(','):
                who, bars, whose = item.split()
                lo, _, hi = bars.partition('-')
                spec.setdefault('part_words', {}).setdefault(who, []).append(
                    (set(range(int(lo), int(hi or lo) + 1)), whose))
        elif key == 'both-stems':
            spec['both_stems'] = tuple(value.replace(',', ' ').split())
        elif key == 'texts-size':
            spec['texts_size'] = value.strip()
        elif key == 'numbers-font':
            spec['numbers_font'] = value.strip()
        elif key == 'footer':
            spec['footer'] = value.strip()
        elif key == 'solo':
            spec['solo'] = [v.strip() for v in value.split(',')]
        elif key == 'solo-clef':
            spec['solo_clefs'] = {int(b): c for b, c in (x.split() for x in value.split(','))}
        elif key == 'drop-part':
            spec['drop_parts'] = [int(v) for v in value.split()]
        elif key == 'split':
            for item in value.split(','):
                words = item.split()
                bar, at = words[0].split('+')
                spec.setdefault('splits', []).append((int(bar), Fraction(at)))
                if 'counted' in words[1:]:
                    spec.setdefault('counted_splits', set()).add(int(bar))
                if 'numbered' in words[1:]:
                    spec.setdefault('numbered_splits', set()).add(int(bar))
        elif key == 'file':
            spec['file'] = value.strip()
        elif key == 'assemble':
            spec['assemble'] = True
        elif key == 'multirests':
            spec['multirests'] = int(value.strip() or 2)
        elif key == 'brace':
            spec['brace'] = True
        elif key == 'marks':
            for item in value.split(','):
                item = item.strip()
                bar, _, what = item.partition(' ')
                bar, _, at = bar.partition('+')
                spec.setdefault('marks', []).append(dict(bar=int(bar), at=Fraction(at) if at else Fraction(0),
                                                         what=what.strip()))
        elif key == 'slur':
            for item in value.split(','):
                parts = item.split()
                dashed = parts[-1] == 'dashed'
                parts = parts[:-1] if dashed else parts
                spec.setdefault('slurs', []).append((' '.join(parts[:-2]), point(parts[-2]), point(parts[-1]), dashed))
        elif key == 'untie':
            name, _, bars = value.strip().rpartition(' ')
            spec.setdefault('untie', []).append((name.strip(), [int(b) for b in bars.split(',')]))
        elif key == 'hide-staff':
            name, _, rng = value.strip().rpartition(' ')
            a, _, b = rng.partition('-')
            spec.setdefault('hide_staff', []).append((name.strip(), int(a), int(b or a)))
        elif key in ('stems-up', 'stems-down'):
            for item in value.split(','):
                name, _, rng = item.strip().rpartition(' ')
                a, _, b = rng.partition('-')
                spec.setdefault('stems_up', []).append((name.strip(), int(a), int(b or a), key[6:]))
        elif key == 'hide-chords':
            spec['hide_chords'] = True
        elif key == 'italic':
            spec['italic'] = value.split(',')
        elif key == 'beams':
            spec['beams'] = True
        elif key == 'beat-beams':
            spec['beat_beams'] = True
        elif key in ('slurs-as-musescore', 'melisma-through', 'words-by-time', 'verse-slurs', 'unison-stems',
                     'triplet-brackets', 'footer-first', 'beamed-sixteenths',
                     'title-name-bold', 'footer-left', 'footer-even', 'page-of-pages', 'file-octaves'):
            spec[key.replace('-', '_')] = True
        elif key == 'wordless':
            names = [w for w in value.replace(',', ' ').split() if not w[0].isdigit()]
            bars = set()
            for item in value.replace(',', ' ').split():
                if item[0].isdigit():
                    a, _, b = item.partition('-')
                    bars.update(range(int(a), int(b or a) + 1))
            for name in names:
                spec.setdefault('wordless', {}).setdefault(name, set()).update(bars)
        elif key == 'flagged-triplets':
            for item in value.replace(',', ' ').split():
                a, _, b = item.partition('-')
                spec.setdefault('flagged_triplets', set()).update(range(int(a), int(b or a) + 1))
        elif key in ('flagged', 'beamed', 'unslurred', 'below', 'unlined', 'lined'):
            for item in (value.split(',') if key == 'beamed' else value.replace(',', ' ').split()):
                item, _, where = item.strip().partition(' ')
                item, _, at = item.partition('+')
                a, _, b = item.partition('-')
                bars = range(int(a), int(b or a) + 1)
                if key == 'beamed' and at:
                    spec.setdefault('beamed_from', {}).setdefault(('upper', 'lower').index(where), {})[int(a)] = \
                        Fraction(at)
                elif key == 'beamed' and where:
                    spec.setdefault('beamed_on', {}).setdefault(('upper', 'lower').index(where), set()).update(bars)
                else:
                    spec.setdefault(key, set()).update(bars)
        elif key == 'dashed':
            spec['dashed'] = [(int(b.partition(':')[0]), b.partition(':')[2] or None) for b in value.split()]
        elif key == 'segno':
            spec['segno'] = int(value)
        elif key == 'text':
            words = value.split()
            bar, _, at = words[0].partition('+')
            place = words[1]
            flags = [w for w in words[2:4] if w in ('bold', 'italic')]
            spec['texts'].append(dict(bar=int(bar), at=Fraction(at) if at else Fraction(0), place=place,
                                      bold='bold' in flags, italic='italic' in flags,
                                      text=' '.join(words[2 + len(flags):])))
        elif key == 'split-lower':
            a, _, b = value.strip().partition('-')
            spec['split_lower'] = (int(a), int(b))
        elif key == 'split-staff':
            words = value.split()
            first, _, last = words[0].partition('-')
            spec['split_staff'] = (int(first), int(last))
            for kind, bars in zip(words[1::2], words[2::2]):
                key_up = {'up': 'split_up', 'up-all': 'split_up_all'}[kind]
                spec[key_up] = set()
                for r in bars.split(','):
                    a, _, b = r.partition('-')
                    spec[key_up] |= set(range(int(a), int(b or a) + 1))
        elif key == 'drop-text':
            spec.setdefault('texts_dropped', set()).add(value.strip())
        elif key == 'text-above':
            spec.setdefault('texts_above', set()).add(value.strip())
        elif key == 'bracket':
            spec['bracket'] = True
        elif key == 'unnumbered':
            spec['unnumbered'] = {int(n) for n in value.replace(',', ' ').split()}
        elif key == 'verse-labels':
            spec['verse_labels'] = dict((int(n), t.strip()) for n, t in (v.strip().split(None, 1) for v in value.split(',')))
        elif key == 'show-names':
            spec['hide_names'] = False
            if value.strip():
                spec['names'] = [n.strip().replace('/', '\n') for n in value.split(';' if ';' in value else ',')]
        elif key == 'clear-dynamics':
            spec['clear_dynamics'] = True
        elif key == 'pickup':
            spec['pickup'] = True
        elif key == 'count-pickup':
            spec['count_pickup'] = True
        elif key == 'line-hyphens':
            spec['line_hyphens'] = True
        elif key == 'respell':
            spec['respell'] = [(int(pair.split()[0][1:]) if pair.strip().startswith('@') else None,
                                *pair.strip().split()[-1].split('=', 1)) for pair in value.split(',')]
        elif key == 'cedillas':
            spec['cedillas'] = True
        elif key == 'black':
            spec['black'] = True
        elif key == 'no-courtesy-times':
            spec['no_courtesy_times'] = True
        elif key == 'changes-after-repeats':
            spec['changes_after_repeats'] = True
        elif key == 'no-page-numbers':
            spec['no_page_numbers'] = True
        else:
            raise SystemExit(f'{path}: cannot read: {line}')
    return spec


FIFTHS = {k: i - 7 for i, k in enumerate(['Cb', 'Gb', 'Db', 'Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B',
                                          'F#', 'C#'])}
FIFTHS.update({k + 'm': i - 7 for i, k in enumerate(['Ab', 'Eb', 'Bb', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#',
                                                      'C#', 'G#', 'D#', 'A#'])})


def folder_title(song_dir):
    m = re.match(r'(\d+)\.?\s*(.*)', os.path.basename(os.path.abspath(song_dir)))
    return f'{int(m.group(1))} {m.group(2)}' if m else None


def point(t):
    b, _, a = t.partition('+')
    return (int(b) if b else None), (Fraction(a) if a else Fraction(0))


def syllables(tokens):
    out = []
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t.startswith('@'):
            out.append(('bar', int(t[1:])))
        elif t == '_':
            out.append(('hold',))
        elif t == '*':
            out.append(('skip',))
        elif t == '--':
            pass
        else:
            b = i - 1
            while b >= 0 and tokens[b] == '_':
                b -= 1
            a = i + 1
            while a < len(tokens) and tokens[a] == '_':
                a += 1
            joined_before = b >= 0 and tokens[b] == '--'
            joined_after = a < len(tokens) and tokens[a] == '--'
            kind = {(False, False): 'single', (False, True): 'begin', (True, True): 'middle',
                    (True, False): 'end'}[(joined_before, joined_after)]
            out.append(('word', t, kind))
        i += 1
    return out


def note_tokens(tokens):
    bars, cur = [], None
    for t in tokens:
        if t.startswith('@'):
            cur = (int(t[1:]), [])
            bars.append(cur)
            continue
        m = re.match(r'(r|R|u|x|[A-G](?:#|b)?\d(?:\+[A-G](?:#|b)?\d)*):(\d+)(\.*)(t?)(~?)([!?]?)(/?)$', t)
        if not m or cur is None:
            raise SystemExit(f'cannot read note {t}')
        pitch, length, dots, trip, tie, courtesy, brk = m.groups()
        pitches = pitch.split('+')
        rest = pitch in ('r', 'R', 'u', 'x')
        cur[1].append(dict(pitch=None if rest else pitches[0], more=[] if rest else pitches[1:], unison=pitch == 'u',
                           hidden=pitch == 'x', bar_rest=pitch == 'R', length=int(length), dots=len(dots), triplet=bool(trip), tie=bool(tie),
                           courtesy=courtesy, beam_break=bool(brk)))
    return bars
