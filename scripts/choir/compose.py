"""The made score's file: the main score MuseScore saved, corrected (octaves and clefs, piano, the sheet's words,
layout, marks and slurs, the house style), and a part per voice tied to its voice of the score."""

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
    """The split score with only its i-th part: what MuseScore saves as that voice's part."""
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
    """Two staves from the four parts, as a choir's score is printed: the upper voice of each pair on voice 1, the
    lower on voice 2, the words under the upper, each staff in its lower voice's clef (the men of a mixed choir in the
    bass clef, the tenors of a men's choir in the tenor clef)."""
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
    """Where a staff's two voices sing one note together (the same pitch, start and length), the lower is hidden:
    the sheet prints one notehead (song 44's unisons, `u:` where a voice is written in); its part keeps the note."""
    for m in part.findall('measure'):
        if m.get('number') in both_stems:
            # `both-stems:` the sheet prints the shared head with both voices' stems in this bar (song 28, bar 8)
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
    """Where each part's voice sits in the put-together score: two staves, upper voice 1, lower voice 2."""
    out = []
    for i, p in enumerate(info):
        q = dict(p)
        q.update(part=i // 2, staff='1', voice=str(i % 2 + 1), shift=0, clef=('G', 0))
        out.append(q)
    return out


def staff_index(score_xml, part, staff):
    """A MusicXML (part, staff) as MuseScore's staff number, counting from 0 through the parts in order."""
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
    """The song's file: its main score corrected, and a part per voice tied to its voice of the score."""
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

    # Octaves, staff by staff; a plain treble staff moved down for men's voices takes the tenor clef, so the notes
    # stay where the page has them.
    for k, ps in by_staff.items():
        shift = ps[0]['shift']
        if not shift or s['spec'].get('file_octaves'):
            # `file-octaves`: the file's octaves and clef as the sheet prints them (song 85's bass clef with the 8
            # above, the men written an octave up under it)
            continue
        for note in staffs[k].iter('Note'):
            note.find('pitch').text = str(int(note.findtext('pitch')) + 12 * shift)
        for c in staffs[k].iter('Clef'):
            for tag in ('concertClefType', 'transposingClefType'):
                el = c.find(tag)
                if el is not None:
                    el.text = moved_clef(el.text, shift)
        # The staff's own clef, set on its definition (or by its instrument) where the bars carry none.
        sdef, ins_clef = staff_def(score, k)
        cur = sdef.findtext('defaultClef') or ins_clef
        new = moved_clef(cur, shift)
        if new != cur:
            set_text(sdef, 'defaultClef', new)

    # Each staff's instrument named for the voices it holds; every instrument played by piano.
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
    # A text the file kept as markup written out (a repeat marker's "<b><font size="8"/>Refren</b>", read back from
    # MusicXML as a staff text: song 98) prints as its words alone, bold where the markup was.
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
    # The file's words in the house's look: its own font (song 56's Franklin Gothic, song 48's Arial Black) goes.
    for ly in score.iter('Lyrics'):
        for el in ly.findall('family') + ly.findall('size'):
            ly.remove(el)
        for tx in ly.findall('text'):
            for f in [el for el in tx.iter() if el.tag == 'font']:
                parent = next(p for p in tx.iter() if f in list(p))
                at = list(parent).index(f)
                # the marker's tail (the syllable after it) stays where it stood
                if f.tail:
                    if at:
                        prev = parent[at - 1]
                        prev.tail = (prev.tail or '') + f.tail
                    else:
                        parent.text = (parent.text or '') + f.tail
                parent.remove(f)
            # a dynamic glyph before a verse's number (men's 36: "p1.La", "f2.Azi") at the size the file gives it,
            # the syllable after it at the words' size
            holder = tx.find('b') if tx.find('b') is not None else tx
            glyphs = re.match('[\U0001D18C-\U0001D193]+', holder.text or '')
            if glyphs and not len(holder):
                rest = holder.text[glyphs.end():]
                holder.text = None
                ET.SubElement(holder, 'font', size='15').tail = glyphs.group()
                ET.SubElement(holder, 'font', size=house.values(s['spec'])['lyricsOddFontSize']).tail = rest
    # A staff's verses on consecutive lines: a file that skips a verse's number (song 58 numbers its three 1, 3, 4)
    # would leave that line empty.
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
    # The house template's title, names and tempo on every score; the sheet's corrections where it is matched.
    spec = s['spec']
    if spec['matched']:
        engrave.mark_split(score, spec)
        nums = engrave.bar_numbers(staffs[0].findall('Measure'), spec.get('count_pickup'))
        # the file's ties the sheet has not, gone before the words are placed: an untied note takes its syllable
        # (song 39, bars 6, 10 and 11: the men's triplets)
        engrave.untie_mscx(score, spec, info, nums)
        if spec.get('below'):
            # the file's words set above their staff where the sheet prints them under it (song 56, bars 24-27); a
            # men's echo printed between the staves keeps its place (song 54)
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
                # and its hairpins, where `marks:` sets the sheet's in their place (men's 36: above both staves)
                for h in v.findall("Spanner[@type='HairPin']"):
                    v.remove(h)
        if spec.get('unlined'):
            # the file's hold lines the sheet leaves out (men's 36, bar 10: "morți" over a tie)
            for st in staffs:
                for m, n in zip(st.findall('Measure'), nums):
                    if n in spec['unlined']:
                        for ly in m.iter('Lyrics'):
                            for t in ly.findall('ticks') + ly.findall('ticks_f'):
                                ly.remove(t)
        if spec.get('lined'):
            # a hold line the sheet draws where the file's syllable has none (song 56, bar 43: "pe" over a slurred
            # pair): from the syllable to the last note it holds before the voice's next syllable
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
        # Slurs where a syllable spans several notes: each staff's voices sing its words, a voice with words of
        # its own in a bar sings those.
        top = slurs.onsets_of(staffs[0], 0)
        # A song that sings the file's own words throughout (none written in match.txt) keeps the file's slurs over
        # its held syllables (song 56), a `slur:` line adding what the file lacks; elsewhere they are drawn from the
        # words written in.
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

    # A part per voice, tied to its staff and voice of the main score.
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

    # Each part's words from the main score, bar by bar from the voice it moves with.
    parts.apply(files, spec)
    if spec.get('solo'):
        files[mname] = solo_on_top(files[mname], spec)
    if spec.get('split_staff') or spec.get('split_lower'):
        files[mname] = split_staff(files[mname], spec)

    # `slurs-as-musescore`: slurs across barlines in MuseScore's own measures and fraction, in the score and every part.
    for n in [n for n in files if n.endswith('.mscx') and spec.get('slurs_as_musescore')]:
        sroot = ET.fromstring(files[n])
        for st in sroot.find('Score').findall('Staff'):
            slurs.measured_slurs(st)
        files[n] = xml_bytes(sroot)

    # `hide-chords`: the file's chord symbols left off every part as well as the score (song 24's Alto part printed
    # them).
    if spec.get('hide_chords'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = HARMONY.sub(b'', files[n])

    # `black`: the file's colours dropped, as the sheet prints every voice black (song 24).
    if spec.get('black'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = COLOUR.sub(b'', files[n])

    # `cedillas`: ş and ţ as the sheet prints them, in the score and every part (song 24's file has ș and ț).
    if spec.get('cedillas'):
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = files[n].decode('utf-8').translate(CEDILLAS).encode('utf-8')

    # `footer-first`: the footer's words held as the copyright, which the footer's `$C` prints on the first page only
    if spec.get('footer_first') and spec.get('footer'):
        words = spec['footer'].replace(' // ', '\n').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
        for n in [n for n in files if n.endswith('.mscx')]:
            files[n] = re.sub(r'<metaTag name="copyright"\s*/>|<metaTag name="copyright">[^<]*</metaTag>',
                              lambda m: f'<metaTag name="copyright">{words}</metaTag>',
                              files[n].decode('utf-8')).encode('utf-8')

    # `framed: REFREN`: a text printed in a box with round corners, bold and larger, as the sheet prints it (song 85)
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

    # `verse-line: 17-19 2`: a verse's words in those bars set on another verse's line, as the sheet sets its refrain
    # between the verses' lines (song 85)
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

    # `respell:` a file's syllable spelt as the sheet prints it, whole syllables only, in the score and every part
    # (song 56: "e-un" printed "e'un"; "ori-" a word's first syllable, "ori - ce")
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

    # The container lists the main score, then each part.
    out_name = os.path.basename(dst)[:-5] + '.mscx'
    files[out_name] = files.pop(mname)
    order = ['score_style.mss', out_name] + extra + [n for n in files if n.startswith('Thumbnails/')] + \
        [n for n in ('automation.json', 'audiosettings.json', 'viewsettings.json') if n in files]
    cont = ['<?xml version="1.0" encoding="UTF-8"?>', '<container>', '  <rootfiles>'] + \
        [f'    <rootfile full-path="{n}"/>' for n in order] + ['    </rootfiles>', '  </container>', '']
    files['META-INF/container.xml'] = '\n'.join(cont).encode('utf-8')
    write_mscz(dst, files, order + ['META-INF/container.xml'])


def solo_on_top(data, spec):
    """The solo voices' staff moved above the choir, as printed (song 43's duet), and hidden in the lines where it
    only rests. Done last, when every part is tied to its staff by the staff's own id, not its place."""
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
    hide.text = '1'  # always, where the staff is empty
    if not spec.get('hide_empty'):
        # the choir's staves stay in every line, their rests printed, unless the sheet leaves them out (song 82)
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
    """`split-staff` and `split-lower`: a staff printed as two in some bars. Done on the main score alone, after the
    parts are made from it, so each part keeps its voice whole. The lower staff first (song 19, bars 18-26: the
    basses on a staff of their own under the tenors), then the upper (song 17, bars 64-79, and song 19, bars 27-34:
    a soprano soloist's staff above the altos). The added staff takes the voice that leaves in those bars (its words
    under it), elsewhere a blank bar, and is hidden in the lines where it is blank; the voice that stays is alone on
    its staff there, its stems turned as printed."""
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
    """Staff `si` (0 the women's, 1 the men's) split in bars first-last: from the upper staff its upper voice goes to
    a staff added above, from the lower its lower voice to a staff added below. `up`: bars where the voice left on
    the upper staff turns its halves and longer up (song 17); `up_all`: every stem (song 19)."""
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
        # the bracket starts at the top staff and spans one staff more
        if above:
            top_def.remove(br)
            sdef.insert(0, br)
        br.set('span', str(int(br.get('span')) + 1))
    for p in score.findall('Part'):
        for d in p.findall('Staff'):
            h = d.find('hideWhenEmpty')
            if h is None:
                h = ET.SubElement(d, 'hideWhenEmpty')
            # the added staff hides where it is blank; the choir's staves stay in every line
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
            ET.SubElement(r, 'visible').text = '0'  # blank, as printed (song 17's bar 80)
            ET.SubElement(r, 'durationType').text = 'measure'
            ET.SubElement(r, 'duration').text = m.get('len') or sig
            continue
        if above:
            moved = voices[0]
            m.remove(moved)
            nm.append(moved)
            for ly in moved.iter('Lyrics'):
                for pl in ly.findall('placement'):
                    ly.remove(pl)  # the upper voice's words under its own staff, as printed
            if len(voices) > 1:
                stays = voices[1]
            else:
                stays = ET.Element('voice')
                r = ET.SubElement(stays, 'Rest')
                ET.SubElement(r, 'visible').text = '0'
                ET.SubElement(r, 'durationType').text = 'measure'
                ET.SubElement(r, 'duration').text = m.get('len') or sig
                m.insert(list(m).index(m.find('voice')) if m.find('voice') is not None else len(m), stays)
            # the staff's key, time and clef, and the texts that stay over it, go to the voice that stays, now its
            # first; the added staff takes copies of the signs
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
            # the texts set over the lower voice (`text: … bottom`) go with it; the added staff takes the signs
            go = [el for el in stays if el.get('split-move')]
            for k, el in enumerate(go):
                stays.remove(el)
                moved.insert(k, el)
            for k, h in enumerate(heads):
                moved.insert(k, h)
            for ch in stays.findall('Chord'):
                sd = ET.Element('StemDirection')
                sd.text = 'up'  # the tenors alone on their staff keep their stems up, as printed
                dt = ch.find('durationType')
                ch.insert(list(ch).index(dt) + 1, sd)
    for el in old.iter():
        el.attrib.pop('split-keep', None)
        el.attrib.pop('split-move', None)
    if above:
        system_marks_to(old, new)


def system_marks_to(old_top, new_top):
    """The marks MuseScore keeps on the top staff for the whole system (endings, tempo) moved to the staff now on
    top, so they stand above it as printed (song 82's solo staff); only those at a bar's start, as the builder
    makes them. The frames (the title's) and the line and page breaks, which MuseScore reads only from the first
    staff, go with them (songs 43, 44 and 46 had lost their titles)."""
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
    """The clef that keeps a staff's notes where the page has them once its voices move an octave down."""
    return {('G', -1): 'G8vb', ('F8va', -1): 'F', ('G8va', -1): 'G', ('F15ma', -1): 'F8va'}.get((clef, shift), clef)


def staff_def(score, k):
    """The k-th staff's definition in its instrument's Part, and the clef its instrument gives it."""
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
    """The tempo and other marks above the top staff only (MuseScore repeats them over a staff of its choosing when it
    reads MusicXML)."""
    text = data.decode('utf-8')
    text = re.sub(r'\s*<SystemObjects>.*?</SystemObjects>', '', text, flags=re.S)
    text = re.sub(r'\s*<(Tempo|SystemText|RehearsalMark|Jump|Marker)>(?:(?!</\1>).)*?<linkedTo>.*?</\1>', '', text,
                  flags=re.S)
    return text.encode('utf-8')


def assemble(infos, kind):
    """A full score from one-voice files ((path, MusicXML root, voice count) each): each voice's file gives the
    staff holding its notes."""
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
