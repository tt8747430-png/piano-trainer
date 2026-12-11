
import copy
import os
import re
import xml.etree.ElementTree as ET
from fractions import Fraction

import spec
from common import ORDER, hide, main_name, read_mscz, staves, xml_bytes
from engrave import bar_numbers, beamed_from, sung_bars, triplets_flagged, unbeam
from slurs import add_slur, copy_slurs, one_slur_each, plain_slurs, slur_pairs, staff_events, tied_on


def events(staff, voice):
    return staff_events(staff, voice)


def held_until(chord, t):
    end = t
    for ly in chord.findall('Lyrics'):
        f = ly.findtext('ticks_f')
        if f:
            end = max(end, t + Fraction(f))
    for sp in chord.findall("Spanner[@type='Slur']/next/location/fractions"):
        end = max(end, t + Fraction(sp.text))
    return end


def shape(chord):
    return chord.findtext('durationType'), chord.findtext('dots')


def nearest(track, tracks):
    return sorted((t for t in tracks if t != track), key=lambda t: (abs(t // 4 - track // 4), t // 4, t % 4))


def join_syllables(ly, t, later):
    no = ly.findtext('no') or '0'
    for e, u in later:
        nx = next((x for x in e.findall('Lyrics') if (x.findtext('no') or '0') == no), None)
        if nx is None:
            continue
        before = ly.findtext('syllabic') or 'single'
        after = nx.findtext('syllabic') or 'single'
        more = ''.join(nx.find('text').itertext()) if nx.find('text') is not None else ''
        if before not in ('begin', 'middle') or not more:
            return
        text = ly.find('text')
        last = text[-1] if len(text) else None
        if last is not None:
            last.text = (last.text or '') + '-' + more
        else:
            text.text = (text.text or '') + '-' + more
        starts, ends = before in ('single', 'begin'), after in ('single', 'end')
        kind = {(True, True): 'single', (True, False): 'begin', (False, True): 'end', (False, False): 'middle'}
        for x in ly.findall('syllabic'):
            ly.remove(x)
        if kind[starts, ends] != 'single':
            ET.SubElement(ly, 'syllabic').text = kind[starts, ends]
        for x in ly.findall('ticks_f') + ly.findall('ticks'):
            ly.remove(x)
        f = nx.find('ticks_f')
        if f is not None:
            ET.SubElement(ly, 'ticks_f').text = str(u + Fraction(f.text) - t)


def part_words(main_staffs, part_staff, track, apart=(), by_time=False, verse_slurs=False, borrow=None):
    voices = {}
    for si, st in enumerate(main_staffs):
        if si in apart and si != track // 4:
            continue
        for v in range(4):
            ev = [(el, t, k) for el, t, k in events(st, v) if el.tag == 'Chord']
            if ev:
                voices[si * 4 + v] = ev
    worded_bars = set()
    for ev in voices.values():
        for el, t, k in ev:
            if el.find('Lyrics') is not None:
                end = held_until(el, t)
                worded_bars |= {kk for e, u, kk in ev if t <= u <= end}
    own = {t: el for el, t, k in voices.get(track, [])}
    part = events(part_staff, 0)
    slurred = set()
    mate = {t: el for el, t, k in voices.get(track ^ 1, []) if el.find('Lyrics') is not None and not tied_on(el)}
    shared = {t for el, t, k in voices.get(track, []) if t in mate
              and {n.findtext('pitch') for n in el.findall('Note')} == {n.findtext('pitch') for n in mate[t].findall('Note')}}
    staff = main_staffs[track // 4]
    mate_pairs = {(a, b) for a, b, d in slur_pairs(staff, (track % 4) ^ 1, True)} if verse_slurs else set()
    mate_sung = {t for el, t, k in voices.get(track ^ 1, []) if el.find('Lyrics') is not None and not tied_on(el)}
    for t0, t1, dashed in (slur_pairs(staff, track % 4, True) if track in voices else []):
        if (t0, t1) in mate_pairs and any(t0 < t <= t1 for t in mate_sung):
            continue
        if not dashed:
            slurred |= {t for el, t, k in part if t0 < t <= t1 and t not in shared}
    mine, held = {}, Fraction(-1)
    for el, t, k in part:
        o = own.get(t)
        if o is not None and o.find('Lyrics') is not None:
            mine[t] = o
            held = held_until(o, t)
        elif el.tag == 'Chord' and (t <= held or tied_on(el) or t in slurred):
            mine[t] = None
    runs, run = [], []
    for el, t, k in part:
        if el.tag == 'Rest' or mine.get(t) is not None:
            if run:
                runs.append(run)
            run = []
        if el.tag == 'Chord' and t not in mine:
            run.append((el, t, k))
    if run:
        runs.append(run)
    take, take_from, joined = {}, {}, {}
    if borrow:
        kept = []
        for run in runs:
            piece = []
            for el, t, k in run:
                if k in borrow and borrow[k] in voices:
                    src = next((e for e, u, kk in voices[borrow[k]] if u == t), None)
                    if src is not None and src.find('Lyrics') is not None:
                        take[t], take_from[t] = src, borrow[k]
                    if piece:
                        kept.append(piece)
                    piece = []
                else:
                    piece.append((el, t, k))
            if piece:
                kept.append(piece)
        runs = kept
    bars_of = {o: {t: k for el, t, k in ev} for o, ev in voices.items()}

    def bar_of(o, t):
        return bars_of[o][t]

    queue = [(run, set()) for run in runs]
    while queue:
        run, tried = queue.pop(0)
        moments = {t for el, t, k in run}
        lo, hi = run[0][1], run[-1][1]
        exact, partial, aligned, sequence = None, None, None, None
        for other in nearest(track, voices):
            if other in tried:
                continue
            inside = {t: el for el, t, k in voices[other] if lo <= t <= hi}
            words = {t for t, el in inside.items() if el.find('Lyrics') is not None}
            if not words:
                continue
            starts = {t for t, el in inside.items() if not tied_on(el)}
            if starts == moments:
                exact = exact or (other, inside)
                if all(shape(inside[t]) == shape(el) for el, t, k in run):
                    exact = (other, inside)
                    break
                continue
            if words <= moments and (partial is None or len(words) > len(partial[2])):
                partial = (other, inside, words)
            if by_time and moments <= starts and not words <= moments and aligned is None:
                aligned = (other, inside)
            if len(words) == len(moments) and sequence is None:
                sequence = (other, dict(zip(sorted(moments), (inside[t] for t in sorted(words)))))
        bars = {}
        for item in run:
            bars.setdefault(item[2], []).append(item)
        mate = nearest(track, voices)[0]
        mate_words = any(el.find('Lyrics') is not None for el, t, k in voices.get(mate, []) if lo <= t <= hi)
        if not exact and len(bars) > 1 and mate_words and mate not in tried and (partial is None or partial[0] != mate):
            queue += [(b, tried) for b in bars.values()]
            continue
        chosen = exact or (partial[:2] if partial else None) or aligned or sequence
        if not chosen:
            if len(bars) > 1:
                queue += [(b, tried) for b in bars.values()]
                continue
            for el, t, k in run:
                for other in nearest(track, voices):
                    src = next((e for e, u, kk in voices[other] if u == t), None)
                    if src is not None and src.find('Lyrics') is not None:
                        take[t], take_from[t] = src, other
                        nxt = min((u for e, u, kk in part if u > t and not (u in mine and mine[u] is None)), default=None)
                        if by_time:
                            joined[t] = (src, [(e, u) for e, u, kk in voices[other] if t < u and kk == k
                                               and (nxt is None or u < nxt) and e.find('Lyrics') is not None])
                        break
            continue
        other, source = chosen
        covered, until = set(), Fraction(-1)
        for t in sorted(source):
            el = source[t]
            if el.find('Lyrics') is not None and t in moments:
                take[t] = el
                take_from[t] = other
                if chosen is aligned:
                    nxt = min((u for e, u, kk in part if u > t and not (u in mine and mine[u] is None)), default=None)
                    joined[t] = (el, [(e, u) for u, e in sorted(source.items())
                                      if t < u and bar_of(other, u) == bar_of(other, t)
                                      and (nxt is None or u < nxt) and e.find('Lyrics') is not None])
                covered.add(t)
                until = held_until(el, t) if chosen is not sequence else t
            elif t <= until or tied_on(el):
                covered.add(t)
        rest, part_run = [], []
        for item in run:
            if item[1] in covered:
                if part_run:
                    rest.append(part_run)
                part_run = []
            else:
                part_run.append(item)
        if part_run:
            rest.append(part_run)
        queue += [(r, tried | {other}) for r in rest]
    by_bar = {}
    for el, t, k in part:
        if el.tag == 'Chord' and not tied_on(el) and t not in mine:
            by_bar.setdefault(k, []).append(t)
    for k, ts in by_bar.items():
        if len(ts) < 2 or all(t in take for t in ts):
            continue
        sources = {take_from[t] for t in ts if t in take_from}
        if len(sources) != 1:
            continue
        other = sources.pop()
        sung = [el for el, t, kk in voices.get(other, []) if kk == k and el.find('Lyrics') is not None]
        if len(sung) == len(ts):
            for t, el in zip(ts, sung):
                take[t], take_from[t] = el, other
    order = [t for el, t, k in part if el.tag == 'Chord' and t not in mine]
    sung = {other: {t: el for el, t, k in ev if el.find('Lyrics') is not None} for other, ev in voices.items()}
    for i, t in enumerate(order):
        el = take.get(t)
        if el is None or el.find('Lyrics/syllabic') is None or el.findtext('Lyrics/syllabic') not in ('middle', 'end'):
            continue
        other, j = take_from[t], i - 1
        while j >= 0 and order[j] in take and take_from[order[j]] != other and order[j] in sung[other]:
            take[order[j]], take_from[order[j]] = sung[other][order[j]], other
            if sung[other][order[j]].findtext('Lyrics/syllabic') not in ('middle', 'end'):
                break
            j -= 1

    copied = set()
    last_from = None
    for el, t, k in part:
        if el.tag != 'Chord' or k not in worded_bars:
            continue
        for ly in el.findall('Lyrics'):
            el.remove(ly)
        src = mine.get(t) or take.get(t)
        if src is None and tied_on(el) and last_from is not None:
            src = next((e for e, u, kk in voices[last_from] if u == t and e.find('Lyrics') is not None
                        and tied_on(e)), None)
        if src is None:
            continue
        if src is mine.get(t):
            last_from = None
        elif t in take_from:
            last_from = take_from[t]
        if src is take.get(t):
            copied.add(id(el))
        at = next((i for i, c in enumerate(el) if c.tag == 'Note'), len(el))
        for ly in src.findall('Lyrics'):
            ly = copy.deepcopy(ly)
            for p in ly.findall('placement'):
                ly.remove(p)
            if t in joined and joined[t][0] is src:
                join_syllables(ly, t, joined[t][1])
            el.insert(at, ly)
            at += 1
    own_at = {t for t, o in mine.items() if o is not None}
    chords = [(el, t) for el, t, k in part if el.tag == 'Chord' and not tied_on(el)]
    for i, (el, t) in enumerate(chords):
        if id(el) not in copied:
            continue
        for ly in el.findall('Lyrics'):
            f = ly.find('ticks_f')
            if f is None:
                continue
            nxt = next((u for e, u in chords[i + 1:] if u in own_at and e.find('Lyrics') is not None), None)
            if nxt is None or t + Fraction(f.text) < nxt:
                continue
            last = max((u for e, u in chords[i + 1:] if u < nxt), default=None)
            if last is None:
                ly.remove(f)
            else:
                f.text = str(last - t)
    return copied


def melismas(part_staff, copied, unslurred=(), wordless=()):
    run = []

    def close():
        if len(run) > 1 and id(run[0][0]) in copied and run[0][0].find("Spanner[@type='Slur']/next") is None \
                and run[0][2] not in unslurred:
            add_slur(run[0][0], run[-1][0], run[-1][1] - run[0][1])

    for el, t, k in staff_events(part_staff, 0):
        if k in wordless:
            close()
            run = []
            continue
        if el.tag == 'Rest' or el.find('Lyrics') is not None:
            close()
            run = [(el, t, k)] if el.tag == 'Chord' else []
        elif tied_on(el):
            continue
        elif run:
            run.append((el, t, k))
    close()


def layout(main_staff, part_staff):
    for mm, pm in zip(main_staff.findall('Measure'), part_staff.findall('Measure')):
        for b in pm.findall('LayoutBreak'):
            pm.remove(b)
        for i, b in enumerate(mm.findall('LayoutBreak')):
            pm.insert(i, copy.deepcopy(b))
        for b in pm.findall('measureNumberMode'):
            pm.remove(b)
        for b in mm.findall('measureNumberMode'):
            pm.insert(0, copy.deepcopy(b))


def system_marks(main_staff, part_staff):
    def bare(el):
        el = copy.deepcopy(el)
        for e in list(el.iter()):
            for x in e.findall('eid') + e.findall('linkedTo'):
                e.remove(x)
        return el
    for mm, pm in zip(main_staff.findall('Measure'), part_staff.findall('Measure')):
        for el in pm.findall('Marker') + pm.findall('Jump'):
            pm.remove(el)
        pv = pm.find('voice')
        for el in [x for x in pv if x.tag == 'Spanner' and x.get('type') == 'Volta']:
            pv.remove(el)
        at = next((i for i, x in enumerate(pm) if x.tag == 'voice'), len(pm))
        for el in mm.findall('Marker') + mm.findall('Jump'):
            pm.insert(at, bare(el))
            at += 1
        for x in list(pv):
            if x.tag in ('Chord', 'Rest', 'location'):
                break
            if x.tag == 'Tempo':
                pv.remove(x)
        mv = mm.find('voice')
        head = [x for x in mv if x.tag == 'Spanner' and x.get('type') == 'Volta']
        for x in mv:
            if x.tag in ('Chord', 'Rest', 'location'):
                break
            if x.tag == 'Tempo':
                head.append(x)
        for i, el in enumerate(head):
            pv.insert(i, bare(el))


MARKS = ('Dynamic', 'StaffText', 'SystemText', 'Expression', 'RehearsalMark', 'Fermata')


def marks_of(staff, voice):
    at = {id(el): t for el, t, k in staff_events(staff, voice)}
    out = []
    for m in staff.findall('Measure'):
        vs = m.findall('voice')
        if voice >= len(vs):
            continue
        pending = []
        for el in vs[voice]:
            if el.tag in MARKS or (el.tag == 'Spanner' and el.get('type') == 'HairPin'):
                pending.append(el)
            elif el.tag in ('Chord', 'Rest') and id(el) in at:
                out += [(at[id(el)], x) for x in pending]
                pending = []
    return out


def mark_key(el):
    el = copy.deepcopy(el)
    for x in el.iter():
        for e in x.findall('placement') + x.findall('eid') + x.findall('linkedTo'):
            x.remove(e)
    return ET.tostring(el)


def marks(main_staffs, part_staff, track):
    for v in part_staff.iter('voice'):
        for el in list(v):
            if el.tag in MARKS or (el.tag == 'Spanner' and el.get('type') == 'HairPin'):
                v.remove(el)
    wanted, seen = [], set()
    own = (main_staffs[track // 4], track % 4)
    sources = [(main_staffs[0], 0), (main_staffs[track // 4], 0), own]
    own_texts = {t for t, el in marks_of(main_staffs[track // 4], 0) if el.tag == 'StaffText'} if track >= 4 else set()
    names_voices = re.compile(r'\b(?:Ten|Sop|Alt|T|S|A)\.\s*\d|\b(?:Ten|Sop)\b')
    for st, v in dict.fromkeys(sources):
        for t, el in marks_of(st, v):
            if el.tag == 'Fermata' and (st, v) != own:
                continue
            if (st is main_staffs[0] and track >= 4 and el.tag == 'StaffText' and t in own_texts
                    and names_voices.search(''.join(el.find('text').itertext()))):
                continue
            words = el.find('text') if el.tag in ('StaffText', 'SystemText', 'Expression') else None
            key = (t, ''.join(words.itertext()).strip()) if words is not None else (t, mark_key(el))
            if key not in seen:
                seen.add(key)
                wanted.append((t, el))
    held = {t for t, el in wanted if el.tag == 'Fermata'}
    mate = own[1] ^ 1
    for t, el in marks_of(own[0], mate):
        if el.tag == 'Fermata' and t not in held:
            held.add(t)
            wanted.append((t, el))
    slot = {t: el for el, t, k in staff_events(part_staff, 0)}
    parent = {id(c): v for v in part_staff.iter('voice') for c in v}
    crowned = {id(slot[t]) for t, el in wanted if el.tag == 'Fermata' and t in slot}
    for t, el in wanted:
        target = slot.get(t)
        if target is None and el.tag == 'Fermata':
            before = [x for x in slot if x <= t]
            target = slot[max(before)] if before else None
            if target is None or id(target) in crowned:
                continue
            crowned.add(id(target))
        if target is None:
            continue
        v = parent[id(target)]
        el = copy.deepcopy(el)
        for e in el.findall('eid') + el.findall('linkedTo'):
            el.remove(e)
        if el.tag == 'Fermata' and el.find('subtype') is not None:
            el.find('subtype').text = 'fermataAbove'
        v.insert(list(v).index(target), el)


def articulations(main_staffs, part_staff, track):
    own = {tt: el for el, tt, k in staff_events(main_staffs[track // 4], track % 4) if el.tag == 'Chord'}
    for el, tt, k in staff_events(part_staff, 0):
        if el.tag != 'Chord':
            continue
        for a in el.findall('Articulation'):
            el.remove(a)
        src = own.get(tt)
        for a in (src.findall('Articulation') if src is not None else []):
            a = copy.deepcopy(a)
            for e in a.findall('eid') + a.findall('linkedTo'):
                a.remove(e)
            sub = a.find('subtype')
            if sub is not None:
                sub.text = sub.text.replace('Below', 'Above')
            el.insert(0, a)


def header(main_score, part_score, name, spatium):
    main_box = next(main_score.iter('VBox'), None)
    box = next(part_score.iter('VBox'), None)
    if main_box is None or box is None:
        return
    for t in box.findall('Text'):
        box.remove(t)
    if main_box.find('height') is not None:
        h = box.find('height')
        if h is None:
            h = ET.SubElement(box, 'height')
        h.text = main_box.findtext('height')
    for t in main_box.findall('Text'):
        t = copy.deepcopy(t)
        for e in t.findall('eid') + t.findall('linkedTo') + t.findall('align'):
            t.remove(e)
        box.append(t)
    label = ET.SubElement(box, 'Text')
    ET.SubElement(label, 'style').text = 'instrument_excerpt'
    ET.SubElement(label, 'text').text = name
    poet = next((t.findtext('text') or '' for t in main_box.findall('Text') if t.findtext('style') == 'poet'), '')
    need = (poet.count('\n') + 2) * 10 * 0.3528 * 1.2 / spatium
    h = box.find('height')
    if h is None:
        h = ET.SubElement(box, 'height')
        h.text = '10'
    if float(h.text) < need:
        h.text = f'{need:.1f}'


def apply(files, spec):
    main_score = ET.fromstring(files[main_name(files)]).find('Score')
    main = staves(main_score)
    owner = [(p.get('id'), sd.findtext('eid')) for p in main_score.findall('Part') for sd in p.findall('Staff')]
    for n in list(files):
        if not (n.startswith('Excerpts/') and n.endswith('.mscx')):
            continue
        root = ET.fromstring(files[n])
        score = root.find('Score')
        tl = score.find('Tracklist')
        if tl is None:
            continue
        part = staves(score)[0]
        track = int(tl.get('sTrack'))
        score.find('Part').set('id', owner[track // 4][0])
        ipi = score.find('initialPartId')
        if ipi is None:
            ipi = ET.Element('initialPartId')
            score.insert(list(score).index(tl), ipi)
        ipi.text = owner[track // 4][0]
        sdef = score.find('Part').find('Staff')
        link = sdef.find('linkedTo')
        if link is None:
            link = ET.Element('linkedTo')
            at = list(sdef).index(sdef.find('eid')) + 1 if sdef.find('eid') is not None else 0
            sdef.insert(at, link)
        link.text = owner[track // 4][1]
        tl.set('sTrack', str(track % 4))
        matched = spec['matched']
        for pm, sm in zip(part.findall('Measure'), main[0].findall('Measure')):
            for tag in ('irregular', 'noOffset'):
                for el in pm.findall(tag):
                    pm.remove(el)
                if sm.find(tag) is not None:
                    pm.insert(list(pm).index(pm.find('eid')) + 1 if pm.find('eid') is not None else 0,
                              copy.deepcopy(sm.find(tag)))
        layout(main[0], part)
        system_marks(main[0], part)
        header(main_score, score, score.findtext('name') or n.split('/')[1].split('_', 1)[1].replace('_', ' '),
               float(spec.get('spatium') or 1.5))
        marks(main, part, track)
        articulations(main, part, track)
        if not spec.get('beams'):
            unbeam([part], sung_bars(main, spec, track // 4), beamed_from(main, spec, track // 4),
                   triplets_flagged(main, spec), spec.get('beamed_sixteenths', False))
        if spec['hide_tempo']:
            for tempo in score.iter('Tempo'):
                hide(tempo)
        if matched:
            staff, own = main[track // 4], track % 4
            sung = {t for el, t, k in staff_events(staff, own) if el.tag == 'Chord'}
            mine = slur_pairs(staff, own, True)
            shared = [sl for v in (0, 1) if v != own for sl in slur_pairs(staff, v, True)
                      if not any(sl[0] <= t <= sl[1] for t in sung)
                      and not any(a <= sl[1] and sl[0] <= b for a, b, d in mine)]
            copy_slurs(part, mine + shared)
        nums = bar_numbers(main[0].findall('Measure'), spec.get('count_pickup'))
        borrow = {}
        for bars, name in spec.get('part_words', {}).get(score.findtext('name') or '', []):
            names = next(ns for ns in ORDER.values() if name in ns)
            borrow.update({k: names.index(name) // 2 * 4 + names.index(name) % 2 for k, n in enumerate(nums) if n in bars})
        copied = part_words(main, part, track, {len(main) - 1} if spec.get('solo') else (),
                            spec.get('words_by_time', False), spec.get('verse_slurs', False), borrow)
        silent = spec.get('wordless', {}).get(score.findtext('name') or '', set())
        wordless = {k for k, n in enumerate(nums) if n in silent}
        for k, m in enumerate(part.findall('Measure')):
            if k in wordless:
                for chord in m.iter('Chord'):
                    for ly in chord.findall('Lyrics'):
                        chord.remove(ly)
                copied -= {id(ch) for ch in m.iter('Chord')}
        if matched:
            melismas(part, copied, {k for k, n in enumerate(nums) if n in spec.get('unslurred', ())}, wordless)
            one_slur_each(part)
        files[n] = xml_bytes(root)


def check(files, wordless=None):
    main = staves(ET.fromstring(files[main_name(files)]).find('Score'))
    nums = bar_numbers(main[0].findall('Measure'))
    problems = []
    for n in sorted(files):
        if not (n.startswith('Excerpts/') and n.endswith('.mscx')):
            continue
        name = n.split('/')[1].split('_', 1)[1].replace('_', ' ')
        part = staves(ET.fromstring(files[n]).find('Score'))[0]
        plain_slurs(part)
        silent = (wordless or {}).get(name, set())
        verses = {ly.findtext('no') or '0' for ly in part.iter('Lyrics')}
        if not verses and any(True for st in main for _ in st.iter('Lyrics')):
            problems.append((name, 1, '0', 'no words at all, where the score has words'))
        for verse in sorted(verses):
            held_any, slur_start, slur_end, started, hyphen = (Fraction(-1),) * 3 + (False, False)
            for el, t, k in events(part, 0):
                if el.tag == 'Rest' or nums[k] in silent:
                    held_any, started, hyphen = Fraction(-1), False, False
                    continue
                mine = [ly for ly in el.findall('Lyrics') if (ly.findtext('no') or '0') == verse]
                if el.findall('Lyrics'):
                    started = True
                if mine:
                    every = {ly.findtext('no') or '0' for ly in el.findall('Lyrics')} == verses
                    if slur_start < t <= slur_end and every:
                        problems.append((name, nums[k], verse, 'a slur over a new syllable'))
                elif verse == '0' and not el.findall('Lyrics') and not tied_on(el) and \
                        not (t <= held_any or t <= slur_end) and started and not hyphen:
                    problems.append((name, nums[k], verse, 'a note with no syllable in any verse, not held'))
                if el.findall('Lyrics'):
                    held_any = max([held_any] + [held_until(el, t)])
                    hyphen = any(ly.findtext('syllabic') in ('begin', 'middle') for ly in el.findall('Lyrics'))
                for f in el.findall("Spanner[@type='Slur']/next/location/fractions"):
                    slur_start, slur_end = t, max(slur_end, t + Fraction(f.text))
    return problems


def report(path):
    problems = check(read_mscz(path), spec.read(os.path.dirname(path)).get('wordless'))
    for name, bar, verse, what in problems:
        print(f'{name} bar {bar}, verse {int(verse) + 1}: {what}')
    print(f'{len(problems)} problems')
