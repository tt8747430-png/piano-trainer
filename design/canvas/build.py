import json, os, re, subprocess, sys

CANVAS = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(CANVAS))
sys.path.insert(0, CANVAS)
PARTS = [
    'kit.py',
    'lib.py',
    'songs.py',
    'editor.py',
    'practice_pages.py',
    'chords.py',
    'places.py',
    'admin.py',
    'edit.py',
    'course.py',
    'settings.py',
    'profile.py',
    'account.py',
    'global_parts.py',
    'songs_more.py',
    'practice_more.py',
    'editor_draft.py',
    'results.py',
    'yours.py',
    'chordplayer.py',
    'recordings.py',
    'scales.py',
    'intervals.py',
    'progression.py',
    'pattern.py',
    'metronome.py',
    'tuner.py',
    'chord_finder.py',
    'circle.py',
    'exercise.py',
    'flat_songs.py',
    'badge_bars.py',
    'player_views.py',
    'laptop_links.py',
    'tips.py',
    'scrim.py',
    'motion.py',
]

subprocess.run([sys.executable, os.path.join(CANVAS, 'player', 'versions.py')], check=True)
for part in PARTS:
    exec(open(os.path.join(CANVAS, part)).read())
shadowed = subprocess.run([sys.executable, os.path.join(CANVAS, 'checks', 'shadow.py')], capture_output=True, text=True)
print(shadowed.stdout.strip() or 'no kit name shadowed')
