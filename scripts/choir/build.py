"""Builds each choir song's made score: `<song folder name> (SATB).mscz` in a mixed choir song's folder, `(TTBB)` in
a men's choir song's.

The song's fullest MuseScore file is read through MuseScore as MusicXML, corrected (the notes, repeats, tempo and
words its match.txt writes in from the printed sheet), split into a part per voice (voices.py), saved by MuseScore,
and composed into one file (compose.py): the main score, each staff named for its voices and played by piano, each
voice in the octave it sings, the house style (template/house.mss), and a part for every voice tied to its voice of
the score. A song with no full score but a one-voice file for every voice gets a two-staff score put together from
those files.

Once a song matches its printed sheet its old MuseScore files are removed: its made score is then final, and a build
makes it again from those files as git keeps them (the commit before their removal), so a rule fixed in the builder
reaches every finished song. A song with no MuseScore file at all, whose match.txt writes in every
voice (with its `key:` and `time:`), is built from the house template's two empty staves. Songs that cannot be made are listed with the reason.
"""

import copy
import os
import unicodedata
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

import compose
import house
import parts
import sheet
import spec as specs
import template
import voices
from common import ORDER, made_name, mscore_job, read_mscz, song_files, songs, voices_of, write_mscz, write_xml


def build(wanted=()):
    work = tempfile.mkdtemp()
    jobs, todo = [], []
    for sub, kind, tag, d, song_dir in songs(wanted):
        final = made_name(song_dir, tag)
        files = [f for f in song_files(song_dir) if f != final]
        spec = specs.read(song_dir)
        if {b['voice'] for b in spec['notes']} == set(ORDER[kind]) and whole(spec['notes']):
            # Every voice written in from the sheet: the song starts from the house template (its files, if any,
            # were only read to write it).
            todo.append(dict(d=d, sub=sub, kind=kind, tag=tag, dir=song_dir, xmls=[], why=None, spec=spec,
                             from_template=True))
            continue
        root = song_dir
        if not files and os.path.exists(final):
            # Final: its old files were cleared once it matched its sheet. It is made again from them, as git
            # keeps them, so every rule of the builder reaches the finished songs too.
            root = os.path.join(work, f'history-{len(todo):03d}')
            files = history_sources(song_dir, root)
            if not files:
                restyle(final, spec)
                todo.append(dict(d=d, sub=sub, why='final, its sources not in git: restyled'))
                continue
        if not files:
            todo.append(dict(d=d, sub=sub, why='only a PDF: to be written in by hand'))
            continue
        xmls, clean = [], {}
        for i, f in enumerate(files):
            x = os.path.join(work, f'{len(todo):03d}-{i:02d}.musicxml')
            src = cleaned(f, os.path.join(work, f'{len(todo):03d}-{i:02d}'))
            if src != f:
                clean[f] = src
            jobs.append((os.path.abspath(src), x))
            xmls.append((f, x))
        todo.append(dict(d=d, sub=sub, kind=kind, tag=tag, dir=song_dir, root=root, xmls=xmls, why=None, spec=spec,
                         clean=clean))
    print(f'reading {len(jobs)} files', file=sys.stderr)
    done = set(mscore_job(jobs))

    second = []
    for n, s in enumerate(todo):
        if s['why']:
            continue
        try:
            split(s, done, work, n, second)
        except SystemExit as e:
            s['why'] = f'not made: {e}'
    print(f'saving {len(second)} scores and parts', file=sys.stderr)
    done = set(mscore_job(second))

    for s in todo:
        if s['why']:
            msg = s['why']
        elif s['main'] not in done or any(b not in done for a, b in s['parts']):
            msg = 'not made: MuseScore did not save it'
        else:
            compose.compose(s, made_name(s['dir'], s['tag']), imported='score_xml' not in s or s.get('imported'))
            msg = f"made from {s['from']}"
        print(f"{s['sub']} | {s['d']} | {msg}")


PERC_CLEF = re.compile(rb'<Clef>\s*<concertClefType>PERC</concertClefType>\s*(<transposingClefType>PERC'
                       rb'</transposingClefType>\s*)?</Clef>\s*')
# a time signature's glyphs typed into a syllable as spacing (men's 20's "4. Nu,"), printed as crosses
SPACER_SYMS = re.compile(rb'<sym>timeSigComb\w*</sym>')


def cleaned(path, folder):
    """The file, or a copy without what a choir's score never holds and MuseScore misreads: a percussion clef left in
    a voice's bar (song 67, bar 4: its MusicXML drops every accidental after it), a time signature's glyphs typed into
    a syllable as spacing (men's 20, bar 22)."""
    if not path.endswith('.mscz'):
        return path
    files = read_mscz(path)
    main = next((n for n in files if n.endswith('.mscx') and '/' not in n), None)
    if main is None or not (PERC_CLEF.search(files[main]) or SPACER_SYMS.search(files[main])):
        return path
    files[main] = SPACER_SYMS.sub(b'', PERC_CLEF.sub(b'', files[main]))
    os.makedirs(folder, exist_ok=True)
    out = os.path.join(folder, os.path.basename(path))
    write_mscz(out, files, list(files))
    return out


def whole(blocks):
    """Every voice written in for every bar from the first (not a few bars corrected in each, song 40)."""
    bars = {}
    for b in blocks:
        bars.setdefault(b['voice'], set()).update(bar for bar, _ in sheet.note_tokens(b['verses'].get(1, [])))
    last = max(max(v) for v in bars.values())
    return all(v >= set(range(min(v), last + 1)) and min(v) <= 1 for v in bars.values())


def choir_only(score, spec):
    """The score without its solo staff, for splitting the choir's voices."""
    if not spec.get('solo'):
        return score
    view = copy.deepcopy(score)
    for p in [x for x in view.findall('part') if x.get('id') == 'PSOLO']:
        view.remove(p)
    for pl in view.iter('part-list'):
        for sp in [x for x in pl if x.get('id') == 'PSOLO']:
            pl.remove(sp)
    return view


def one_staff(root):
    """A one-voice file kept as a piano part of two staves, one of them empty (song 99): the empty staff goes, with
    the backups that led to it, so the part is one staff holding the voice."""
    for part in root.findall('part'):
        staves = max([int(x.text) for x in part.iter('staves')] or [1])
        if staves < 2:
            continue
        sounding = {n.findtext('staff') or '1' for n in part.iter('note') if n.find('rest') is None}
        if len(sounding) != 1:
            continue
        keep = sounding.pop()
        for m in part.findall('measure'):
            for el in list(m):
                if el.tag == 'note' and (el.findtext('staff') or '1') != keep:
                    m.remove(el)
                elif el.tag in ('backup', 'forward'):
                    m.remove(el)
                elif el.tag == 'note':
                    for st in el.findall('staff'):
                        el.remove(st)
                elif el.tag == 'attributes':
                    for x in el.findall('staves'):
                        el.remove(x)
                    for tag in ('clef', 'staff-details', 'transpose'):
                        for c in el.findall(tag):
                            if (c.get('number') or keep) != keep:
                                el.remove(c)
                            else:
                                c.attrib.pop('number', None)
                    for x in el.findall('part-symbol'):
                        el.remove(x)
                elif el.tag == 'direction':
                    for st in el.findall('staff'):
                        el.remove(st)
    return root


def split(s, done, work, n, second):
    """A song's score corrected and split into its voices; queues the main score and each part for MuseScore."""
    infos = []
    for f, x in s['xmls']:
        if x in done:
            root = ET.parse(x).getroot()
            infos.append((f, root, len(voices.lines_of(root)), any(l.findtext('text') for l in root.iter('lyric'))))
    spec = s['spec']
    entering = bool(spec['notes'])
    # The full score: the fullest file that names no single voice (a song whose voices are written in from the
    # sheet starts from its fullest file, however few voices it has).
    full = [t for t in infos if t[2] >= 3]
    named = {v for f, root, lines, lyr in infos for v in voices_of(os.path.basename(f))}
    if entering and not full and not set(ORDER[s['kind']]) <= named:
        # a voice or two in a file, the rest written in from the sheet; a one-voice file for every voice is
        # assembled instead (song 28: four, one voice's bars corrected)
        full = [t for t in infos if t[2] >= 1]
    full.sort(key=lambda t: (bool([v for v in voices_of(os.path.basename(t[0])) if v != 'All voices']),
                             -t[2], t[0].count(os.sep), len(t[0])))
    if spec.get('file'):
        # the file the sheet is printed from, where the folder holds another full score (song 67's "Audio", its
        # repeat written out)
        full.sort(key=lambda t: unicodedata.normalize('NFC', os.path.basename(t[0])) != unicodedata.normalize('NFC', spec['file']))
    if spec.get('assemble'):
        # the full file is not the choir's (song 99's piano score): the one-voice files are assembled instead
        full = []
        infos = [(f, one_staff(root), lines, lyr) for f, root, lines, lyr in infos
                 if [v for v in voices_of(os.path.basename(f)) if v != 'All voices']]
    lyric_srcs = [root for f, root, lines, lyr in infos if lyr]
    if s.get('from_template'):
        score, s['from'] = template.skeleton(s['kind'], spec), 'the template, every voice from the sheet'
        full = [(None, score, 0, False)]
    elif full:
        score, s['from'] = copy.deepcopy(full[0][1]), os.path.relpath(full[0][0], s['root'])
    else:
        score, s['from'] = compose.assemble([(f, root, lines) for f, root, lines, lyr in infos], s['kind'])
    corrected = False
    if spec.get('pickup'):
        # the file numbers its pickup as bar 1; the sheet leaves it unnumbered (song 43)
        for part in score.findall('part'):
            for k, m in enumerate(part.findall('measure')):
                # renumbered from 0: a jump from 0 to 2 is read by MuseScore as a bar number offset
                m.set('number', str(k))
            part.find('measure').set('implicit', 'yes')
        corrected = True
    for k in sorted(spec.get('drop_parts', []), reverse=True):
        # a part of the file the sheet does not print (song 43's accompaniment)
        gone = score.findall('part')[k - 1]
        score.remove(gone)
        for sp in [x for x in score.iter('score-part') if x.get('id') == gone.get('id')]:
            next(pl for pl in score.iter('part-list') if sp in list(pl)).remove(sp)
        corrected = True
    if entering:
        enter_notes(score, s['kind'], spec, lyric_srcs)
        corrected = True
    solo_info = []
    if spec.get('solo'):
        # the solo voices' staff, after the choir's, written in from the sheet (moved above the choir when the score
        # is made, compose.solo_on_top)
        idx = len(score.findall('part'))
        score.append(sheet.blank_part(score.findall('part')[0], 'PSOLO', spec.get('solo_clefs')))
        sp = ET.SubElement(next(score.iter('part-list')), 'score-part', id='PSOLO')
        ET.SubElement(sp, 'part-name').text = ', '.join(spec['solo'])
        for v, name in enumerate(spec['solo']):
            for block in (b for b in spec['solo_notes'] if b['voice'] == name):
                sheet.notes_xml(score, idx, '1', str(v + 1), block, False, spec.get('count_pickup'))
            solo_info.append(dict(name=name, part=idx, staff='1', voice=str(v + 1), upper=v == 0, shift=0,
                                  clef=('G', 0)))
        corrected = True
    if any(spec.get(k) for k in ('repeat', 'endings', 'doubles', 'bar_lengths', 'tempo', 'tempo_changes', 'time_changes', 'split_key_changes', 'splits')):
        # Repeats and tempo as printed, after any notes are entered (a repeat may split a bar).
        sheet.structure_xml(score, spec)
        corrected = True
    out, info = voices.build(choir_only(score, spec), s['kind'], lyric_srcs)
    info += solo_info
    if spec['matched']:
        # The words as printed go under their voices before the split, so every part carries them.
        done_voices = set()
        for block in spec['blocks']:
            p = next(x for x in info if x['name'] == block['voice'])
            sheet.lyrics_xml(score, p['part'], p['staff'], p['voice'], block, spec.get('count_pickup'),
                             clear=block['voice'] not in done_voices)
            done_voices.add(block['voice'])
        out, info = voices.build(choir_only(score, spec), s['kind'], [])
        info += solo_info
    s['info'] = info
    s['parts'] = []
    singles = [compose.single_part(out, i) for i in range(len(out.findall('part')))]
    singles += [sheet.voice_score(score, p['part'], p['voice']) for p in solo_info]
    for i, one in enumerate(singles):
        x = os.path.join(work, f'{n:03d}-part{i}.musicxml')
        write_xml(one, x)
        s['parts'].append((x, x[:-9] + '.mscz'))
        second.append(s['parts'][-1])
    if full and not corrected:
        # The main score is the choir's own file, saved again by MuseScore.
        s['main_src'] = os.path.abspath(s['clean'].get(full[0][0], full[0][0]))
        s['score_xml'] = score
    elif full:
        # Corrected: the main score is the corrected full score, read back by MuseScore, each staff's barlines its
        # own, as the choir's sheets draw them.
        x = os.path.join(work, f'{n:03d}-corrected.musicxml')
        for g in score.iter('part-group'):
            for gb in g.findall('group-barline'):
                g.remove(gb)
            if g.get('type') == 'start':
                ET.SubElement(g, 'group-barline').text = 'no'
        write_xml(score, x)
        s['main_src'] = x
        s['score_xml'] = score
        s['imported'] = True
    else:
        x = os.path.join(work, f'{n:03d}-closed.musicxml')
        closed = compose.closed(out, s['kind'], s['spec'].get('both_stems', ()))
        choir = [p for p in info if p not in solo_info]
        s['info'] = compose.closed_info(choir)
        if solo_info:
            # the solo staff after the choir's two (moved above them when the score is made)
            solo = copy.deepcopy(score.findall('part')[solo_info[0]['part']])
            solo.set('id', 'PSOLO')
            closed.append(solo)
            sp = copy.deepcopy(next(x for x in score.iter('score-part') if x.get('id') == 'PSOLO'))
            next(closed.iter('part-list')).append(sp)
            s['info'] += [dict(p, part=2) for p in solo_info]
        write_xml(closed, x)
        s['main_src'] = x
    s['main'] = os.path.join(work, f'{n:03d}-main.mscz')
    second.append((s['main_src'], s['main']))


def enter_notes(score, kind, spec, lyric_srcs):
    """The notes match.txt enters from the sheet, each voice in its place: on the choir's two staves where the file
    has too few voices to split, else where the split finds the voice (a voice that shared its staff's line takes
    the staff's next voice)."""
    shifts = {}
    if len(voices.lines_of(score)) < 4:
        places = {b['voice']: sheet.default_place(score, kind, b['voice']) for b in spec['notes']}
        # a tenor entered on a file's plain treble staff is moved down an octave with the staff's own voices: written
        # where that move brings it to the pitch it sounds (men's 17's second tenors, beside the file's first)
        clefs = voices.clef_of(score)
        for b in spec['notes']:
            part, staff, _ = places[b['voice']]
            sign, change = clefs.get((part, staff), ('G', 0))
            i = ORDER[kind].index(b['voice'])
            if sign == 'G' and change == 0 and (kind == 'men' and i < 2 or kind == 'mixed' and i == 2):
                shifts[b['voice']] = -1
    else:
        _, info = voices.build(score, kind, lyric_srcs)
        places = {}
        for block in spec['notes']:
            p = next(x for x in info if x['name'] == block['voice'])
            voice = p['voice']
            if any(x is not p and (x['part'], x['staff'], x['voice']) == (p['part'], p['staff'], voice)
                   for x in info):
                voice = str(int(voice) + 1)
            places[block['voice']] = (p['part'], p['staff'], voice)
            # the octave the split will move the file's voice by (one written an octave up): the entered notes,
            # at the pitch they sound, are written where the move brings them back (song 28's basses)
            shifts[block['voice']] = p['shift']
    tokens = {}
    for block in spec['notes']:
        tokens.setdefault(block['voice'], []).extend(block['verses'].get(1, []))
    for block in spec['notes']:
        part, staff, voice = places[block['voice']]
        i = ORDER[kind].index(block['voice'])
        mate = tokens.get(ORDER[kind][i ^ 1]) if spec.get('unison_stems') else None
        sheet.notes_xml(score, part, staff, voice, block, sheet.has_staves(score, part), spec.get('count_pickup'),
                        octave=-shifts.get(block['voice'], 0), by_beat=spec.get('beat_beams', False), mate=mate)


def history_sources(song_dir, root):
    """A final song's MuseScore files as they were before they were removed, written under root."""
    git = lambda *args: subprocess.run(['git', *args], capture_output=True, check=True).stdout
    commit = git('log', '-1', '--diff-filter=D', '--format=%H', '--', song_dir).decode().strip()
    if not commit:
        return []
    out = []
    for path in git('ls-tree', '-r', '-z', '--name-only', f'{commit}^', '--', song_dir).decode().split('\0'):
        rel = os.path.relpath(path, song_dir) if path else ''
        if not rel.endswith(('.mscz', '.mscx')) or '.mscbackup' in rel or rel.endswith(('(SATB).mscz', '(TTBB).mscz')):
            continue
        dst = os.path.join(root, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        with open(dst, 'wb') as fh:
            fh.write(git('show', f'{commit}^:{path}'))
        out.append(dst)
    return sorted(out)


def restyle(mscz, spec):
    """A final score's style and its parts' made the house's, and its parts' words taken again from its score."""
    files = read_mscz(mscz)
    for n in files:
        if n.endswith('.mss'):
            files[n] = house.apply(files[n], spec)
    parts.apply(files, spec)
    write_mscz(mscz, files, list(files))
