import re
import json, re, os
exec(open('/home/user/piano-trainer/design/canvas/states_tool.py').read())
P = '/home/user/piano-trainer/design/canvas/practice/project/'
SONGS = [('Songs', 'SongsLaptop', 'My songs'), ('AllSongs', 'AllSongsLaptop', 'All songs, Select, Sort'), ('Explore', 'ExploreLaptop', 'Explore, a public song, a shared link'), ('Folder', 'FolderLaptop', 'A playlist, its settings, Card style, Archived'), ('SharedFolder', 'SharedFolderLaptop', 'A playlist shared with you'), ('Archive', 'ArchiveLaptop', 'Archive: Select, Restore, Move to Trash'), ('Trash', 'TrashLaptop', 'Trash: Select, Restore, Delete permanently'), ('Groups', 'GroupsLaptop', 'Groups, a group, a shared folder, Join'), ('SongSettings', 'SongSettingsLaptop', 'A song’s Settings and Publish'), ('Editor', 'EditorLaptop', 'Score editor'), ('EditorDraft', 'EditorDraftLaptop', 'A built-in song’s draft (editors)'), ('Recordings', 'RecordingsLaptop', 'Recordings, Review your recording'), ('Recording', 'RecordingLaptop', 'A recording')]
PLAYER = [('Player', 'PlayerLaptop', 'The Player'), ('PlayerLoop', 'PlayerLaptopLoop', 'The Player, practising with a loop'),
          ('PlayerKeyboard', 'PlayerLaptopKeyboard', 'The Player, Keyboard'), ('PlayerDone', 'PlayerDoneLaptop', 'The Player, Played through'),
          ('PlayerHands', 'PlayerLaptopParts', 'The Player: View and Parts; Audio'), ('PlayerViewSheet', 'PlayerLaptopSheet', 'The Player, Sheet settings'), ('PlayWalk', 'PlayWalkLaptop', 'The Player: walk the chords'), ('PlayChromatic', 'PlayChromaticLaptop', 'The Player: a chromatic walk'), ('PlayProgression', 'PlayProgressionLaptop', 'The Player: a progression in 12 keys'), ('PlayExercise', 'PlayExerciseLaptop', 'The Player: an exercise'), ('PlayerDiagrams', 'PlayerLaptopDiagrams', 'The Player, Diagrams'), ('PlayerViewGrid', 'PlayerLaptopGrid', 'The Player, Grid'), ('PlayerViewLyrics', 'PlayerLaptopLyrics', 'The Player, Lyrics'), ('EditorDiagrams', 'EditorLaptopDiagrams', 'The editor in Edit, Diagrams'), ('EditorGrid', 'EditorLaptopGrid', 'The editor in Edit, Grid'), ('EditorLyrics', 'EditorLaptopLyrics', 'The editor in Edit, Lyrics'), ('EditorDraftDiagrams', 'EditorDraftLaptopDiagrams', 'A draft in Edit, Diagrams'), ('EditorDraftGrid', 'EditorDraftLaptopGrid', 'A draft in Edit, Grid'), ('EditorDraftLyrics', 'EditorDraftLaptopLyrics', 'A draft in Edit, Lyrics')]
PLAYER_PHONES = [('PlayerPractice', 'Playback options'), ('PlayerViewDiagrams', 'View, Diagrams'),
                 ('PlayerSettings', 'Menu'), ('PlayerKey', 'Transpose')]
PRACTICE = [('Main', 'Laptop', 'Practice'), ('Chords', 'ChordsLaptop', 'Chords'), ('PlayChord', 'PlayChordLaptop', 'A chord practice run and its results'), ('Scales', 'ScalesLaptop', 'Scales and keys'),
            ('Intervals', 'IntervalsLaptop', 'Intervals'), ('Progressions', 'ProgressionsLaptop', 'Progressions'), ('Progression', 'ProgressionLaptop', 'A progression'), ('ProgressionEdit', 'ProgressionEditLaptop', 'A progression, edited by an editor'),
            ('Accompaniment', 'AccompanimentLaptop', 'Accompaniment'), ('Pattern', 'PatternLaptop', 'A pattern'), ('PatternNew', 'PatternNewLaptop', 'A new pattern'), ('ChordPlayer', 'ChordPlayerLaptop', 'Chord player'),
            ('FingerTechnique', 'FingerTechniqueLaptop', 'Finger technique'), ('JazzVocabulary', 'JazzVocabularyLaptop', 'Jazz vocabulary'), ('Exercise', 'ExerciseLaptop', 'An exercise'), ('Check', 'CheckLaptop', 'Check a song'),
            ('Metronome', 'MetronomeLaptop', 'Metronome'), ('Tuner', 'TunerLaptop', 'Tuner'),
            ('ChordFinder', 'ChordFinderLaptop', 'Chord finder'), ('CircleOfFifths', 'CircleOfFifthsLaptop', 'Circle of fifths')]
LW, PW, GAP, DEVGAP, TITLE, ROWGAP = 2143, 450, 80, 240, 300, 200
def L(stem, name): return (stem, name)
PAGES = [
  ('songs', 'Songs', [(n, [L(lp, n + ', laptop')], [L(ph, n + ', phone')]) for ph, lp, n in SONGS]),
  ('player', 'The Player', [
    ('The Player', [L(lp, n + ', laptop') for ph, lp, n in PLAYER], [L(ph, n + ', phone') for ph, lp, n in PLAYER]),
    ('The Player’s layers, phone', [], [L(ph, 'The Player, ' + n + ', phone') for ph, n in PLAYER_PHONES])]),
  ('practice', 'Practice', [(n, [L(lp, n + ', laptop')],
                                [L(ph, n + ', phone')]) for ph, lp, n in PRACTICE]),
  ('places', 'Learn, Profile and Settings', [(n, [L(lp, n + ', laptop')], [L(ph, n + ', phone')]) for ph, lp, n in [('Learn', 'LearnLaptop', 'Learn'), ('LearnLevel', 'LearnLevelLaptop', 'A level'), ('LearnCourses', 'LearnCoursesLaptop', 'Courses'), ('LearnYours', 'LearnYoursLaptop', 'Made by you'), ('Profile', 'ProfileLaptop', 'Profile'), ('PracticeResult', 'PracticeResultLaptop', 'A practice run’s results, from Profile'), ('Settings', 'SettingsLaptop', 'Settings'), ('Admin', 'AdminLaptop', 'Administration'), ('Lesson', 'LessonLaptop', 'A lesson, read and edited'), ('Course', 'CourseLaptop', 'A course, read and edited'), ('YourLessonSettings', 'YourLessonSettingsLaptop', 'Your own lesson’s Settings'), ('YourCourseSettings', 'YourCourseSettingsLaptop', 'Your own course’s Settings'), ('SignIn', 'SignInLaptop', 'Sign in and the account pages'), ('Legal', 'LegalLaptop', 'Privacy Policy and Terms'), ('AppLayers', 'AppLayersLaptop', 'Across the app: search, MIDI, shortcuts, notices, route states')]])]
d = json.load(open(P + 'canvas.json'))
boards, order, notes = {}, [], {}
for pid, pname, rows in PAGES:
    phones = [b for r in rows for b in r[2]]; laps = [b for r in rows for b in r[1]]
    bands = [('Phone', phones, PW, 920), ('Laptop', laps, LW, 1299)]
    y = 0
    for name, items, w, h in bands:
        if not items: continue
        notes['%s-%s' % (pid, name.lower().replace(', ', '-'))] = {'x': 0, 'y': y, 'text': name, 'kind': 'title1', 'maxW': len(items) * (w + GAP) - GAP, 'page': pid}
        for i, (stem, t) in enumerate(items):
            boards[stem + '.dc.html'] = {'x': i * (w + GAP), 'y': y + TITLE, 'w': w, 'h': h, 'title': t, 'is_interactive': True, 'page': pid}
            order.append(stem + '.dc.html')
        y += TITLE + h + ROWGAP
for k, n in d.get('notes', {}).items():
    if k in notes:
        notes[k].update({f: n[f] for f in ('w', 'maxW') if f in n})
for k in ('PlayerApp.dc.html', 'PlayerDesk.dc.html'):
    if k in d.get('boards', {}):
        boards[k] = d['boards'][k]; order.append(k)
d.update(title='The ideal Piano Trainer', boards=boards, order=order, notes=notes,
         pages=[{'id': pid, 'name': pname} for pid, pname, _ in PAGES], launch={'view': 'canvas', 'page': 'practice'})
json.dump(d, open(P + 'canvas.json', 'w'), ensure_ascii=False, indent=2)
exec(open('/home/user/piano-trainer/design/canvas/keyface.py').read())
exec(open('/home/user/piano-trainer/design/canvas/lapwin.py').read())
exec(open('/home/user/piano-trainer/design/canvas/folds.py').read())

_FX = ('background: rgba(254,253,251,.86); -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); '
       'box-shadow: 0 0 0 1px #DAD1C8, 0 1px 3px rgba(51,41,33,.12), 0 6px 14px -4px rgba(51,41,33,.14), 0 14px 28px -8px rgba(51,41,33,.14)')
_GEL = re.compile(r'<(a|button)\b[^>]*?style="[^"]*?width: 44px; height: 44px;[^"]*?' + re.escape(_FX) + r'[^"]*"[^>]*>(?:(?!</?(?:a|button)\b).)*?</\1>', re.S)
def _glassgroups(h):
    ms = list(_GEL.finditer(h)); runs = []; cur = []
    for m in ms:
        if cur and h[cur[-1].end():m.start()].strip() == '': cur.append(m)
        else:
            if len(cur) > 1: runs.append(cur)
            cur = [m]
    if len(cur) > 1: runs.append(cur)
    for run in reversed(runs):
        inner = ''.join(m.group(0).replace(_FX, 'background: transparent', 1) for m in run)
        h = h[:run[0].start()] + f'<div data-glassgroup style="flex: none; display: flex; border-radius: 22px; {_FX}">' + inner + '</div>' + h[run[-1].end():]
    return h

for b in boards:
    if os.path.exists(P + b):
        h0 = open(P + b).read(); h1 = folds(lapwin(keyface(h0)), b[:-8])
        FL = ('<style data-floatcss>header[data-float] { z-index: 30; pointer-events: none }'
                            ' header[data-float]:has(+ [style*=\"flex-direction: column\"], + :not([style*=\"display: flex\"]):not([style*=\"display: grid\"]):not(sc-if):not(style)) { margin-bottom: -56px }'
                            ' header[data-float] > * { pointer-events: auto }'
                            ' header[data-float] + [style*=\"flex-direction: column\"], header[data-float] + :not([style*=\"display: flex\"]):not([style*=\"display: grid\"]):not(sc-if):not(style) { border-top: 56px solid transparent; background-clip: padding-box }'
                            ' :has(> header[data-float]) { timeline-scope: --page } header[data-float] + * { scroll-timeline: --page y }'
                            ' header[data-float]:has(+ [style*=\"flex-direction: column\"], + :not([style*=\"display: flex\"]):not([style*=\"display: grid\"]):not(sc-if):not(style)) [data-bar-title] { animation: bar-title linear both; animation-timeline: --page; animation-range: 0 40px }'
                            ' @keyframes bar-title { to { opacity: 0; transform: translateY(-6px) } }</style>')
        if 'header data-float' in h1:
            h1 = re.sub(r'<style data-floatcss>.*?</style>', lambda m: FL, h1, count=1, flags=re.S) if 'data-floatcss' in h1 else h1.replace('</head>', FL + '</head>', 1)
        else:
            h1 = re.sub(r'<style data-floatcss>.*?</style>', '', h1, flags=re.S)
        if 'data-sheetcss' not in h1:
            h1 = h1.replace('</head>', '<style data-sheetcss>[role=dialog], [role=dialog] .nos { overscroll-behavior: contain }'
                            ' button, a, [role=switch], [role=radio], [role=slider] { touch-action: manipulation }</style></head>', 1)
        if 'data-level' in h1:
            RG = ('<style data-rangecss>input[data-level] { -webkit-appearance: none; appearance: none; background: transparent }'
                  ' input[data-level]::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: linear-gradient(#332921, #332921) 0 / var(--p) 100% no-repeat, #DAD1C8 }'
                  ' input[data-level]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 28px; height: 28px; margin-top: -12px; border-radius: 14px; background: #FFFFFF;'
                  ' box-shadow: 0 1px 3px rgb(51 41 33 / .2), 0 0 0 .5px rgb(51 41 33 / .1) }</style>')
            h1 = re.sub(r'<style data-rangecss>.*?</style>', lambda m: RG, h1, count=1, flags=re.S) if 'data-rangecss' in h1 else h1.replace('</head>', RG + '</head>', 1)
        h1 = _glassgroups(h1)
        if '<!--piano2d-->' in h1 and 'PIANO2D' not in h1:
            import sys; sys.path.insert(0, '/home/user/piano-trainer/design/canvas'); import piano_sheet as _PS
            k = h1.rindex('</script>'); h1 = h1[:k] + '/*PIANO2D*/' + _PS.PIANO2D_JS + h1[k:]
        if h1 != h0: open(P + b, 'w').write(h1)
missing = [b for b in boards if not os.path.exists(P + b)]
links = {b: re.findall(r'href="([^"#{][^"]*\.dc\.html)"', open(P + b).read()) for b in boards if b not in missing}
dead = sorted({(b, h) for b, hs in links.items() for h in hs if not os.path.exists(P + h)})
print(len(boards), 'boards,', sum(map(len, links.values())), 'links; missing', missing, '; dead', dead)
