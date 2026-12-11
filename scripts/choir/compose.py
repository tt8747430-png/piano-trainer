
import copy
import os
import re
import xml.etree.ElementTree as ET

import engrave
import house
import parts
import slurs
from common import (ORDER, SHORT, find_voice, main_name, read_mscz, set_text, voice_of, voices_of, write_mscz,
                    xml_bytes)


def single_part(out, i):
    one = copy.deepcopy(out)
    plist = one.find('part-list')
    keep = f'P{i + 1}'
    for el in list(plist):
        if el.tag != 'score-part' or el.get('id') != keep:
            plist.remove(el)
    for p in one.findall('part'):
        if p.get('id') != keep:
            one.remove(p)
    return one


def closed(out, kind, both_stems=()):
    sc = copy.deepcopy(out)
    plist = sc.find('part-list')
    ps = sc.findall('part')
    names = ORDER[kind]
    for el in list(plist):
        if el.tag == 'score-part' and el.get('id') in ('P2', 'P4'):
            plist.remove(el)
    for pid, pair in (('P1', names[:2]), ('P3', names[2:])):
        sp = [e for e in plist.findall('score-part') if e.get('id') == pid][0]
        sp.find('part-name').text = ', '.join(pair)
        sp.find('part-abbreviation').text = ' '.join(SHORT[v] for v in pair)
    for up, low in ((ps[0], ps[1]), (ps[2], ps[3])):
        low_clefs = [copy.deepcopy(c) for c in low.iter('clef')]
        for at in up.iter('attributes'):
            for k, c in enumerate(at.findall('clef')):
                if k < len(low_clefs):
                    at.insert(list(at).index(c), low_clefs[k])
                    at.remove(c)
        for mu, ml in zip(up.findall('measure'), low.findall('measure')):
            length = sum(int(n.findtext('duration') or 0) for n in mu
                         if n.tag in ('note', 'forward') and n.find('chord') is None)
            bk = ET.SubElement(mu, 'backup')
            ET.SubElement(bk, 'duration').text = str(length)
            for el in ml:
                if el.tag in ('note', 'forward'):
                    el = copy.deepcopy(el)
                    if el.tag == 'note':
                        el.find('voice').text = '2'
                        for l in el.findall('lyric'):
                            el.remove(l)
                    mu.append(el)
        sc.remove(low)
    for part in sc.findall('part'):
        hide_unisons(part, both_stems)
    return sc


def hide_unisons(part, both_stems=()):
    for m in part.findall('measure'):
        if m.get('number') in both_stems:
            continue
        t, at = 0, {}
        for el in m:
            if el.tag == 'backup':
                t -= int(el.findtext('duration'))
            elif el.tag == 'forward':
                t += int(el.findtext('duration'))
            elif el.tag == 'note':
                if el.find('chord') is None:
                    at.setdefault(el.findtext('voice'), {})[t] = el
                    t += int(el.findtext('duration') or 0)
        up, low = at.get('1', {}), at.get('2', {})
        for start, n2 in low.items():
            n1 = up.get(start)
            if n1 is None or n1.find('rest') is not None or n2.find('rest') is not None:
                continue
            same = all(ET.tostring(n1.find(k) if n1.find(k) is not None else ET.Element('x'))
                       == ET.tostring(n2.find(k) if n2.find(k) is not None else ET.Element('x'))
                       for k in ('pitch', 'duration', 'type'))
            if same and len(n1.findall('dot')) == len(n2.findall('dot')):
                n2.set('print-object', 'no')


def closed_info(info):
    out = []
    for i, p in enumerate(info):
        q = dict(p)
        q.update(part=i // 2, staff='1', voice=str(i % 2 + 1), shift=0, clef=('G', 0))
        out.append(q)
    return out


def staff_index(score_xml, part, staff):
    n = 0
    for pi, p in enumerate(score_xml.findall('part')):
        count = max([int(s.text) for s in p.iter('staves')] or [1])
        if pi == part:
            return n + int(staff) - 1
        n += count
    raise ValueError(part)


CEDILLAS = str.maketrans('șțȘȚ', 'şţŞŢ')
COLOUR = re.compile(rb'\s*<color r="\d+" g="\d+" b="\d+" a="\d+"\s*/>')
HARMONY = re.compile(rb'\s*<Harmony\b.*?</Harmony>', re.S)


def compose(s, dst, imported):
    slurs.ENDS_FIRST = bool(s['spec'].get('slurs_as_musescore'))
    files = {n: v for n, v in read_mscz(s['main']).items() if not n.startswith('Excerpts/')}
    mname = main_name(files)
    root = ET.fromstring(files[mname])
    score = root.find('Score')
    for el in score.findall('Score'):
        score.remove(el)
    staffs = score.findall('Staff')
    for st in staffs:
        slurs.plain_slurs(st)
    info = s['info']
    sx = s.get('score_xml')
    by_staff = {}
    for p in info:
        p['mstaff'] = staff_index(sx, p['part'], p['staff']) if sx is not None else p['part']
        by_staff.setdefault(p['mstaff'], []).append(p)

    for k, ps in by_staff.items():
        shift = ps[0]['shift']
        if not shift or s['spec'].get('file_octaves'):
            continue
        for note in staffs[k].iter('Note'):
            note.find('pitch').text = str(int(note.findtext('pitch')) + 12 * shift)
        for c in staffs[k].iter('Clef'):
            for tag in ('concertClefType', 'transposingClefType'):
                el = c.find(tag)
                if el is not None:
                    el.text = moved_clef(el.text, shift)
        sdef, ins_clef = staff_def(score, k)
        cur = sdef.findtext('defaultClef') or ins_clef
        new = moved_clef(cur, shift)
        if new != cur:
            set_text(sdef, 'defaultClef', new)

    k = 0
    for mp in score.findall('Part'):
        n_staves = len(mp.findall('Staff'))
        voices = [p['name'] for st in range(k, k + n_staves) for p in by_staff.get(st, [])]
        k += n_staves
        label = ', '.join(dict.fromkeys(voices))
        if label:
            set_text(mp, 'trackName', label)
        for ins in mp.findall('Instrument'):
            ins.set('id', 'piano')
            if label:
                set_text(ins, 'trackName', label)
            set_text(ins, 'instrumentId', 'keyboard.piano')
            for pr in ins.iter('program'):
                pr.set('value', '0')
    for st in score.iter('StaffText'):
        tx = st.find('text')
        if tx is not None and tx.text and re.search(r'<[/a-z][^>]*>', tx.text) and len(tx) == 0:
            raw = tx.text
            words = re.sub(r'<[^>]*>', '', raw).strip()
            tx.text = None
            if '<b>' in raw:
                ET.SubElement(tx, 'b').text = words
            else:
                tx.text = words
    for ly in score.iter('Lyrics'):
        for el in ly.findall('family') + ly.findall('size'):
            ly.remove(el)
        for tx in ly.findall('text'):
            for f in [el for el in tx.iter() if el.tag == 'font']:
                parent = next(p for p in tx.iter() if f in list(p))
                at = list(parent).index(f)
                if f.tail:
                    if at:
                        prev = parent[at - 1]
                        prev.tail = (prev.tail or '') + f.tail
                    else:
                        parent.text = (parent.text or '') + f.tail
                parent.remove(f)
            holder = tx.find('b') if tx.find('b') is not None else tx
            glyphs = re.match('[\U0001D18C-\U0001D193]+', holder.text or '')
            if glyphs and not len(holder):
                rest = holder.text[glyphs.end():]
                holder.text = None
                ET.SubElement(holder, 'font', size='15').tail = glyphs.group()
                ET.SubElement(holder, 'font', size=house.values(s['spec'])['lyricsOddFontSize']).tail = rest
    for st in staffs:
        used = sorted({int(ly.findtext('no') or 0) for ly in st.iter('Lyrics')})
        to = {n: k for k, n in enumerate(used)}
        if any(n != k for n, k in to.items()):
            for ly in st.iter('Lyrics'):
                no = ly.find('no')
                k = to[int(no.text) if no is not None else 0]
                if k:
                    if no is None:
                        no = ET.Element('no')
                        ly.insert(0, no)
                    no.text = str(k)
                elif no is not None:
                    ly.remove(no)
    spec = s['spec']
    if spec['matched']:
        engrave.mark_split(score, spec)
        nums = engrave.bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        engrave.untie_mscx(score, spec, info, nums)
        if spec.get('below'):
            for st in staffs:
                for m, n in zip(st.findall('Measure'), nums):
                    if n in spec['below']:
                        for ly in m.iter('Lyrics'):
                            for el in ly.findall('placement'):
                                ly.remove(el)
        done_voices, held = set(), set()
        for block in spec['blocks']:
            p = find_voice(info, block['voice'])
            engrave.lyrics_mscx(staffs[p['mstaff']], voice_of(p), block, nums,
                                clear=block['voice'] not in done_voices, held_chords=held,
                                lined=spec.get('unslurred', ()))
            done_voices.add(block['voice'])
        for name in spec.get('italic', []):
            p = find_voice(info, name)
            engrave.italicize(staffs[p['mstaff']], voice_of(p))
    engrave.layout_mscx(score, spec)
    if spec['matched']:
        nums = engrave.bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        if spec.get('clear_dynamics'):
            for v in score.iter('voice'):
                for d in v.findall('Dynamic'):
                    v.remove(d)
                for h in v.findall("Spanner[@type='HairPin']"):
                    v.remove(h)
        if spec.get('unlined'):
            for st in staffs:
                for m, n in zip(st.findall('Measure'), nums):
                    if n in spec['unlined']:
                        for ly in m.iter('Lyrics'):
                            for t in ly.findall('ticks') + ly.findall('ticks_f'):
                                ly.remove(t)
        if spec.get('lined'):
            from slurs import staff_events
            for st in staffs:
                for v in range(4):
                    ev = [(el, at, k) for el, at, k in staff_events(st, v)]
                    for i, (el, at, k) in enumerate(ev):
                        if el.tag != 'Chord' or k >= len(nums) or nums[k] not in spec['lined']:
                            continue
                        held = []
                        for e, u, _ in ev[i + 1:]:
                            if e.tag != 'Chord' or e.find('Lyrics') is not None:
                                break
                            held.append(u)
                        for ly in el.findall('Lyrics'):
                            if held and ly.find('ticks_f') is None:
                                ET.SubElement(ly, 'ticks_f').text = str(held[-1] - at)
        engrave.marks_mscx(score, spec, nums)
        engrave.hide_staff(score, spec, info, nums)
        if spec.get('stems_up'):
            engrave.stems_up(score, spec, info, nums)
        top = slurs.onsets_of(staffs[0], 0)
        own_words = not spec['blocks']
        for k, ps in by_staff.items():
            if own_words:
                continue
            vs = sorted({voice_of(p) for p in ps})
            slurs.melisma_slurs(staffs[k], vs, held, None if k == 0 else top, spec.get('melisma_through', False))
        if spec.get('unslurred'):
            slurs.drop_slurs(staffs, {k for k, n in enumerate(nums) if n in spec['unslurred']})
        slurs.slurs_mscx(score, spec, info, nums)
    for st in staffs:
        slurs.one_slur_each(st, range(4))
    engrave.dash(score, spec)
    files['score_style.mss'] = house.apply(files['score_style.mss'], spec)
    files[mname] = xml_bytes(root)
    if imported:
        files[mname] = drop_repeated_marks(files[mname])

    extra = []
    for i, (p, (x, part_mscz)) in enumerate(zip(info, s['parts'])):
        pf = read_mscz(part_mscz)
        proot = ET.fromstring(pf[main_name(pf)])
        pscore = proot.find('Score')
        pos = list(pscore).index(pscore.find('eid')) + 1 if pscore.find('eid') is not None else 0
        name_el = ET.Element('name')
        name_el.text = p['name']
        pscore.insert(pos, name_el)
        track = p['mstaff'] * 4 + (int(p['voice']) - 1) % 4
        pscore.insert(pos + 1, ET.Element('Tracklist', sTrack=str(track), dstTrack='0'))
        base = f"{i}_{p['name'].replace(' ', '_')}"
        files[f'Excerpts/{base}/{base}.mscx'] = drop_repeated_marks(xml_bytes(proot))
        files[f'Excerpts/{base}/{base}.mss'] = house.apply(pf['score_style.mss'], spec)
        extra += [f'Excerpts/{base}/{base}.mss', f'Excerpts/{base}/{base}.mscx']

    parts.apply(files, spec)
    if spec.get('solo'):
        files[mname] = solo_on_top(files[mname], spec)
    if spec.get('split_staff') or spec.get('split_lower'):
        files[mname] = split_staff(files[mname], spec)

    for n in [n for n in files if n.endswith('.mscx') and spec.get('slurs_as_musescore')]:
        sroot = ET.fromstring(files[n])
        for st in sroot.find('Score').findall('Staff'):
            slurs.measured_slurs(st)
        files[n] = xml_bytes(sroot)

    if spec.get('hide_chords'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = HARMONY.sub(b'', files[n])

    if spec.get('black'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = COLOUR.sub(b'', files[n])

    if spec.get('cedillas'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = files[n].decode('utf-8').translate(CEDILLAS).encode('utf-8')

    if spec.get('footer_first') and spec.get('footer'):
        words = spec['footer'].replace(' // ', '\n').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = re.sub(r'<metaTag name="copyright"\s*/>|<metaTag name="copyright">[^<]*</metaTag>',
                              lambda m: f'<metaTag name="copyright">{words}</metaTag>',
                              files[n].decode('utf-8')).encode('utf-8')

    if spec.get('framed'):
        def framed(m):
            st = m.group(0)
            words = re.sub(r'<[^>]+>', '', re.search(r'<text>(.*?)</text>', st, re.S).group(1)).strip()
            if words not in spec['framed']:
                return st
            st = re.sub(r'<style>instrument_change</style>', '', st)
            return st.replace('<text>', '<frameType>1</frameType>\n<frameRound>1</frameRound>\n'
                              '<framePadding>0.6</framePadding>\n'
                              '<text><font size="17"/><font face="Times New Roman"/><b>', 1).replace(
                                  '</text>', '</b></text>', 1)
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = re.sub(r'<StaffText>.*?</StaffText>', framed, files[n].decode('utf-8'),
                              flags=re.S).encode('utf-8')

    if spec.get('verse_line'):
        def on_line(m):
            count = iter(range(1, 10 ** 6))

            def measure(mm):
                line = spec['verse_line'].get(next(count))
                if line is None:
                    return mm.group(0)

                def lyric(ly):
                    body = re.sub(r'\s*<no>\d+</no>', '', ly.group(0))
                    return body if line == 1 else body.replace('<Lyrics>', f'<Lyrics>\n<no>{line - 1}</no>', 1)
                return re.sub(r'<Lyrics>.*?</Lyrics>', lyric, mm.group(0), flags=re.S)
            return re.sub(r'<Measure[ >].*?</Measure>', measure, m.group(0), flags=re.S)
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = re.sub(r'<Staff id="\d+">.*?</Staff>', on_line, files[n].decode('utf-8'), flags=re.S).encode('utf-8')

    if spec.get('respell'):
        tr = CEDILLAS if spec.get('cedillas') else {}
        swaps = {}
        for bar, a, b in spec['respell']:
            swaps.setdefault(bar, {})[a.translate(tr)] = b.translate(tr)

        def respelt(m, swap):
            ly = m.group(0)
            old = re.search(r'<text>(.*?)</text>', ly, re.S)
            if old is None or old.group(1) not in swap:
                return ly
            new = swap[old.group(1)]
            begins = new.endswith('--')
            ly = ly.replace(old.group(0), f'<text>{new.removesuffix("--")}</text>')
            if begins:
                kind = re.search(r'<syllabic>(\w+)</syllabic>', ly)
                if kind is None:
                    ly = ly.replace('<Lyrics>', '<Lyrics>\n<syllabic>begin</syllabic>', 1)
                elif kind.group(1) == 'end':
                    ly = ly.replace(kind.group(0), '<syllabic>middle</syllabic>')
            return ly

        def staff(m):
            count = iter(range(1, 10 ** 6))

            def measure(mm):
                swap = {**swaps.get(None, {}), **swaps.get(next(count), {})}
                return re.sub(r'<Lyrics>.*?</Lyrics>', lambda ly: respelt(ly, swap), mm.group(0), flags=re.S)
            return re.sub(r'<Measure[ >].*?</Measure>', measure, m.group(0), flags=re.S)
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = re.sub(r'<Staff id="\d+">.*?</Staff>', staff, files[n].decode('utf-8'), flags=re.S).encode('utf-8')

    out_name = os.path.basename(dst)[:-5] + '.mscx'
    files[out_name] = files.pop(mname)
    order = ['score_style.mss', out_name] + extra + [n for n in files if n.startswith('Thumbnails/')] + \
        [n for n in ('automation.json', 'audiosettings.json', 'viewsettings.json') if n in files]
    cont = ['<?xml version="1.0" encoding="UTF-8"?>', '<container>', '  <rootfiles>'] + \
        [f'    <rootfile full-path="{n}"/>' for n in order] + ['    </rootfiles>', '  </container>', '']
    files['META-INF/container.xml'] = '\n'.join(cont).encode('utf-8')
    write_mscz(dst, files, order + ['META-INF/container.xml'])


def solo_on_top(data, spec):
    root = ET.fromstring(data)
    score = root.find('Score')
    mparts = score.findall('Part')
    solo = next(p for p in mparts if spec['solo'][0] in (p.findtext('trackName') or ''))
    k = sum(len(p.findall('Staff')) for p in mparts[:mparts.index(solo)])
    staffs = score.findall('Staff')
    st = staffs[k]
    score.remove(solo)
    score.insert(list(score).index(mparts[0]) if solo is not mparts[0] else 0, solo)
    score.remove(st)
    score.insert(list(score).index(staffs[0]), st)
    if st is not staffs[0]:
        system_marks_to(staffs[0], st)
    for i, s in enumerate(score.findall('Staff')):
        s.set('id', str(i + 1))
    i = 0
    for p in score.findall('Part'):
        for s in p.findall('Staff'):
            i += 1
            s.set('id', str(i))
    sdef = solo.find('Staff')
    hide = sdef.find('hideWhenEmpty')
    if hide is None:
        hide = ET.SubElement(sdef, 'hideWhenEmpty')
    hide.text = '1'
    if not spec.get('hide_empty'):
        for p in score.findall('Part'):
            if p is solo:
                continue
            for d in p.findall('Staff'):
                h = d.find('hideWhenEmpty')
                if h is None:
                    h = ET.SubElement(d, 'hideWhenEmpty')
                h.text = '2'
    return xml_bytes(root)


def split_staff(data, spec):
    root = ET.fromstring(data)
    if spec.get('split_lower'):
        split_one(root, spec, 1, *spec['split_lower'], set(), set())
    if spec.get('split_staff'):
        split_one(root, spec, 0, *spec['split_staff'], spec.get('split_up', set()), spec.get('split_up_all', set()))
    score = root.find('Score')
    for d in score.iter('Staff'):
        d.attrib.pop('split-added', None)
    for i, s in enumerate(score.findall('Staff')):
        s.set('id', str(i + 1))
    i = 0
    for p in score.findall('Part'):
        for s in p.findall('Staff'):
            i += 1
            s.set('id', str(i))
    return xml_bytes(root)


def split_one(root, spec, si, first, last, up, up_all):
    score = root.find('Score')
    parts = [p for p in score.findall('Part') if p.find('Staff') is not None and
             p.find('Staff').get('split-added') is None]
    staves = [s for s in score.findall('Staff') if s.get('split-added') is None]
    old_part, old = parts[si], staves[si]
    above = si == 0
    nums = engrave.bar_numbers(old.findall('Measure'), spec.get('count_pickup'))
    part = copy.deepcopy(old_part)
    part.set('id', str(max(int(p.get('id')) for p in score.findall('Part')) + 1))
    for e in list(part.iter()):
        for x in e.findall('eid'):
            e.remove(x)
    for el in part.iter('trackName'):
        el.text = 'Soprano' if above else 'Bass'
    sdef = part.find('Staff')
    sdef.set('split-added', '1')
    for br in sdef.findall('bracket'):
        sdef.remove(br)
    top_def = score.find('Part').find('Staff')
    br = top_def.find('bracket')
    if br is not None:
        if above:
            top_def.remove(br)
            sdef.insert(0, br)
        br.set('span', str(int(br.get('span')) + 1))
    for p in score.findall('Part'):
        for d in p.findall('Staff'):
            h = d.find('hideWhenEmpty')
            if h is None:
                h = ET.SubElement(d, 'hideWhenEmpty')
            h.text = '1' if d is sdef or d.get('split-added') else '2'
    new = ET.Element('Staff')
    new.set('split-added', '1')
    if above:
        score.insert(list(score).index(old_part), part)
        score.insert(list(score).index(old), new)
    else:
        score.insert(list(score).index(old_part) + 1, part)
        score.insert(list(score).index(old) + 1, new)
    sig = '4/4'
    for m, n in zip(old.findall('Measure'), nums):
        nm = ET.SubElement(new, 'Measure')
        for k, v in m.attrib.items():
            nm.set(k, v)
        voices = m.findall('voice')
        heads = []
        for el in voices[0]:
            if el.tag in ('Chord', 'Rest', 'Tuplet', 'location', 'Spanner', 'Beam'):
                break
            if el.tag in ('KeySig', 'TimeSig', 'Clef'):
                c = copy.deepcopy(el)
                for x in c.findall('eid'):
                    c.remove(x)
                heads.append(c)
            if el.tag == 'TimeSig':
                sig = f"{el.findtext('sigN')}/{el.findtext('sigD')}"
        if not first <= n <= last:
            v = ET.SubElement(nm, 'voice')
            for h in heads:
                v.append(h)
            r = ET.SubElement(v, 'Rest')
            ET.SubElement(r, 'visible').text = '0'
            ET.SubElement(r, 'durationType').text = 'measure'
            ET.SubElement(r, 'duration').text = m.get('len') or sig
            continue
        if above:
            moved = voices[0]
            m.remove(moved)
            nm.append(moved)
            for ly in moved.iter('Lyrics'):
                for pl in ly.findall('placement'):
                    ly.remove(pl)
            if len(voices) > 1:
                stays = voices[1]
            else:
                stays = ET.Element('voice')
                r = ET.SubElement(stays, 'Rest')
                ET.SubElement(r, 'visible').text = '0'
                ET.SubElement(r, 'durationType').text = 'measure'
                ET.SubElement(r, 'duration').text = m.get('len') or sig
                m.insert(list(m).index(m.find('voice')) if m.find('voice') is not None else len(m), stays)
            stay = [el for el in moved if el.tag in ('KeySig', 'TimeSig', 'Clef') or el.get('split-keep')]
            for k, el in enumerate(stay):
                moved.remove(el)
                stays.insert(k, el)
            for k, h in enumerate(heads):
                moved.insert(k, h)
            for ch in stays.findall('Chord'):
                long = ch.findtext('durationType') in ('half', 'whole', 'breve')
                sd = ET.Element('StemDirection')
                sd.text = 'up' if n in up_all or (long and n in up) else 'down'
                dt = ch.find('durationType')
                ch.insert(list(ch).index(dt) + 1, sd)
        else:
            stays = voices[0]
            if len(voices) > 1:
                moved = voices[1]
                m.remove(moved)
            else:
                moved = ET.Element('voice')
                r = ET.SubElement(moved, 'Rest')
                ET.SubElement(r, 'durationType').text = 'measure'
                ET.SubElement(r, 'duration').text = m.get('len') or sig
            nm.append(moved)
            go = [el for el in stays if el.get('split-move')]
            for k, el in enumerate(go):
                stays.remove(el)
                moved.insert(k, el)
            for k, h in enumerate(heads):
                moved.insert(k, h)
            for ch in stays.findall('Chord'):
                sd = ET.Element('StemDirection')
                sd.text = 'up'
                dt = ch.find('durationType')
                ch.insert(list(ch).index(dt) + 1, sd)
    for el in old.iter():
        el.attrib.pop('split-keep', None)
        el.attrib.pop('split-move', None)
    if above:
        system_marks_to(old, new)


def system_marks_to(old_top, new_top):
    k = 0
    for el in list(old_top):
        if el.tag == 'Measure':
            k += 1
        elif el.tag in ('VBox', 'HBox', 'TBox'):
            old_top.remove(el)
            new_measures = new_top.findall('Measure')
            at = list(new_top).index(new_measures[k]) if k < len(new_measures) else len(new_top)
            new_top.insert(at, el)
    for m_old, m_new in zip(old_top.findall('Measure'), new_top.findall('Measure')):
        for lb in m_old.findall('LayoutBreak'):
            m_old.remove(lb)
            m_new.insert(0, lb)
    for m_old, m_new in zip(old_top.findall('Measure'), new_top.findall('Measure')):
        v_old, v_new = m_old.find('voice'), m_new.find('voice')
        if v_old is None or v_new is None:
            continue
        moved = []
        for el in list(v_old):
            if el.tag in ('Chord', 'Rest', 'location'):
                break
            if el.tag == 'Tempo' or (el.tag == 'Spanner' and el.get('type') == 'Volta'):
                v_old.remove(el)
                moved.append(el)
        for k, el in enumerate(moved):
            v_new.insert(k, el)


def moved_clef(clef, shift):
    return {('G', -1): 'G8vb', ('F8va', -1): 'F', ('G8va', -1): 'G', ('F15ma', -1): 'F8va'}.get((clef, shift), clef)


def staff_def(score, k):
    n = 0
    for mp in score.findall('Part'):
        defs = mp.findall('Staff')
        if k < n + len(defs):
            local = k - n
            ins = mp.find('Instrument')
            clef = 'G'
            if ins is not None:
                for c in ins.findall('clef'):
                    if int(c.get('staff') or 1) == local + 1:
                        clef = c.text
            return defs[local], clef
        n += len(defs)
    raise ValueError(k)


def drop_repeated_marks(data):
    text = data.decode('utf-8')
    text = re.sub(r'\s*<SystemObjects>.*?</SystemObjects>', '', text, flags=re.S)
    text = re.sub(r'\s*<(Tempo|SystemText|RehearsalMark|Jump|Marker)>(?:(?!</\1>).)*?<linkedTo>.*?</\1>', '', text,
                  flags=re.S)
    return text.encode('utf-8')


def assemble(infos, kind):
    by_voice = {}
    for f, root, lines in infos:
        vs = [v for v in voices_of(os.path.basename(f)) if v != 'All voices']
        name = vs[0] if len(vs) == 1 else None
        if name and lines == 1 and name not in by_voice:
            by_voice[name] = root
    want = ORDER[kind]
    if kind == 'men' and 'Tenor' in by_voice and 'Tenor 1' not in by_voice:
        by_voice['Tenor 1'] = by_voice.pop('Tenor')
    missing = [v for v in want if v not in by_voice]
    if missing:
        raise SystemExit('no full score, and no one-voice file for ' + ', '.join(missing))
    score = None
    for n, v in enumerate(want):
        src = copy.deepcopy(by_voice[v])
        part = [p for p in src.findall('part') if any(x.find('rest') is None for x in p.iter('note'))][0]
        staves = {x.findtext('staff') or '1' for x in part.iter('note') if x.find('rest') is None}
        if len(staves) == 1 and part.find('.//attributes/staves') is not None:
            keep = staves.pop()
            for m in part.findall('measure'):
                for el in list(m):
                    if el.tag == 'note' and (el.findtext('staff') or '1') != keep:
                        m.remove(el)
                    elif el.tag in ('backup', 'forward'):
                        m.remove(el)
        part.set('id', f'A{n + 1}')
        if score is None:
            score = src
            for p in score.findall('part'):
                score.remove(p)
        score.append(part)
    lens = {len(p.findall('measure')) for p in score.findall('part')}
    if len(lens) != 1:
        raise SystemExit('the one-voice files differ in length: ' + ', '.join(map(str, sorted(lens))))
    return score, 'the one-voice files'
