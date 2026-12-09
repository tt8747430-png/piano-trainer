import sys; sys.path.insert(0, '/home/user/piano-trainer/design/canvas'); import piano_sheet as PS

EXPI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="m18 15-6-6-6 6"></path></svg>'

ED4 = js(r'''
    // the palette, Flat's categories; each tool: its sign, the font it is drawn in, its name and its shortcut
    const M = 'music', S = 'serif', T = 'text';
    const PAL = [
      ['Notes', [['mrep', 'Replace', T, 'Replace', 'I'], ['mins', 'Insert', T, 'Insert', 'I'], ['mchd', 'Chord', T, 'Chord', 'I'], ['mpit', 'Pitches', T, 'Re-input pitches', 'I'], ['v2', 'Voice 2', T, 'Voice 2', '⇧V'], ['rest', '𝄽', M, 'Rest', '8'], ['brv', '𝅜', M, 'Breve', ''], ['w', '𝅝', M, 'Whole note', '1'], ['h', '𝅗𝅥', M, 'Half note', '2'], ['q', '𝅘𝅥', M, 'Quarter note', '3'], ['e', '𝅘𝅥𝅮', M, 'Eighth note', '4'],
        ['s', '𝅘𝅥𝅯', M, 'Sixteenth note', '5'], ['t', '𝅘𝅥𝅰', M, '32nd note', '6'], ['x', '𝅘𝅥𝅱', M, '64th note', '7'], ['dot', '𝅘𝅥 .', M, 'Dotted', '.'], ['ddot', '𝅘𝅥 ..', M, 'Double dotted', '⌥.'], ['tdot', '𝅘𝅥 ...', M, 'Triple dotted', ''], ['tie', '⁀', T, 'Tie', ','], ['tup', '3', S, 'Triplet', '⇧3'], ['grace', '𝆕', M, 'Grace note', '9'], ['rpt', '𝄎', M, 'Repeat', '⇧R']]],
      ['Pitch', [['bb', '𝄫', M, 'Double flat', '⇧-'], ['b', '♭', M, 'Flat', '−'], ['n', '♮', M, 'Natural', '0'], ['sh', '♯', M, 'Sharp', '='], ['x2', '𝄪', M, 'Double sharp', '⇧+'], ['resp', '♭↔♯', M, 'Enharmonic spelling', '⇧J'], ['paren', '(♯)', M, 'Courtesy accidental', '⌥='], ['8va', '8va', S, 'Ottava alta (8va)', '⌘⇧8'], ['8vb', '8vb', S, 'Ottava bassa (8vb)', '⌘⇧9'], ['xup', 'up', T, 'Cross to upper staff', '⌘⇧↑'], ['xdn', 'down', T, 'Cross to lower staff', '⌘⇧↓'], ['beam', '♫', M, 'Join beams', ''], ['nobeam', '♪', M, 'No beam', ''], ['regroup', '♫', M, 'Regroup rhythms', ''], ['retro', '⇆', T, 'Retrograde', ''], ['inv', '⇅', T, 'Invert', ''], ['halve', '♩÷2', T, 'Halve durations', ''], ['dbl', '♩×2', T, 'Double durations', ''], ['expl', '⋔', T, 'Explode', ''], ['impl', '⋏', T, 'Implode', ''], ['head', '×▾', T, 'Notehead', '']]],
      ['Articulations', [['stacc', '•', T, 'Staccato', 'S'], ['acc', '>', S, 'Accent', 'A'], ['ten', '–', S, 'Tenuto', 'N'], ['marc', '^', S, 'Marcato', '⇧A'], ['ferm', '𝄐', M, 'Fermata', 'F'], ['fshort', '', T, 'Short fermata', ''], ['flong', '', T, 'Long fermata', ''], ['stiss', '▾', T, 'Staccatissimo', '⇧S'], ['ubow', '', T, 'Up-bow', ''], ['dbow', '', T, 'Down-bow', ''], ['stopped', '', T, 'Stopped', ''], ['open', '', T, 'Open', ''], ['scoop', '', T, 'Scoop', ''], ['plop', '', T, 'Plop', ''], ['doit', '', T, 'Doit', ''], ['fall', '', T, 'Fall', ''], ['slur', '⌒', T, 'Slur', '⇧S'], ['flip', '', T, 'Flip', '⇧X'], ['fing', '1', S, 'Fingering', ''], ['rmart', '', T, 'Remove articulations', '']]],
      ['Ornaments', [['trill', 'tr', S, 'Trill', '⇧T'], ['mord', '𝆝', M, 'Mordent', ''], ['turn', '𝆗', M, 'Turn', ''], ['gliss', '⟋', T, 'Glissando', ''], ['trem', '', T, 'Tremolo, one stroke (8ths)', ''], ['trem2', '', T, 'Tremolo, two strokes (16ths)', ''], ['trem3', '', T, 'Tremolo, three strokes (32nds)', ''], ['trem4', '', T, 'Tremolo, four strokes (64ths)', ''], ['ftrem1', '', T, 'Two-note tremolo, one stroke (8ths)', ''], ['ftrem2', '', T, 'Two-note tremolo, two strokes (16ths)', ''], ['ftrem3', '', T, 'Two-note tremolo, three strokes (32nds)', ''], ['ftrem4', '', T, 'Two-note tremolo, four strokes (64ths)', '']]],
      ['Dynamics', [['ppp', 'ppp', S, 'Pianississimo', ''], ['pp', 'pp', S, 'Pianissimo', ''], ['p', 'p', S, 'Piano', ''], ['mp', 'mp', S, 'Mezzo-piano', ''], ['mf', 'mf', S, 'Mezzo-forte', ''],
        ['f', 'f', S, 'Forte', ''], ['ff', 'ff', S, 'Fortissimo', ''], ['fff', 'fff', S, 'Fortississimo', ''], ['sfz', 'sfz', S, 'Sforzando', ''], ['cresc', '𝆒', M, 'Crescendo', '⇧<'], ['dim', '𝆓', M, 'Diminuendo', '⇧>'], ['ped', '𝆮', M, 'Pedal', '⇧P']]],
      ['Bars', [['addbef', 'Bar +', T, 'Add bar before', ''], ['addbar', '+ Bar', T, 'Add bar after', '⌥Enter'], ['delbar', '− Bar', T, 'Delete bars', ''], ['brk', '↵', T, 'System break', '⌘Enter'], ['pgbrk', '', T, 'Page break', ''], ['newsec', '§', S, 'New section', ''], ['tempo', '♩ = 80', T, 'Tempo', ''], ['sw8', '♫▾', M, 'Swing eighths', ''], ['sw16', '♬▾', M, 'Swing sixteenths', ''], ['straight', '♪=♪', T, 'Straight', ''], ['dbl', '𝄁', M, 'Double barline', ''], ['fin', '𝄂', M, 'Final barline', ''], ['brep1', '', T, 'One-bar repeat', ''], ['brep2', '', T, 'Two-bar repeat', ''], ['brep4', '', T, 'Four-bar repeat', ''], ['mrest', '', T, 'Multi-bar rest', '']]],
      ['Clef', [['clef', '𝄞', M, 'Treble clef', ''], ['bclef', '𝄢', M, 'Bass clef', ''], ['aclef', '𝄡', M, 'Alto clef', '']]],
      ['Key', [['key', '♯', M, 'Key signature', '']]],
      ['Time', [['time', '3/4', S, 'Three four', ''], ['time44', '4/4', S, 'Four four', ''], ['time68', '6/8', S, 'Six eight', '']]],
      ['Repeats', [['rs', '𝄆', M, 'Start repeat', ''], ['re', '𝄇', M, 'End repeat', ''], ['end1', '1.', S, '1st ending', ''], ['segno', '𝄋', M, 'Segno', ''], ['coda', '𝄌', M, 'Coda', '']]],
      ['Text', [['chord', 'C⁷', S, 'Chord symbol', '⌘K'], ['equiv', 'C⁶⇄', S, 'Equivalent chord', '⇧K'], ['lyr', 'la', S, 'Lyrics', '⌘L'], ['txt', 'Aa', T, 'Text', '⌘E'], ['rn', 'IV', S, 'Roman numeral', '⌘⇧K'], ['reh', 'A', T, 'Rehearsal mark', '⌥M']]]];

    // the durations, rests and curves drawn as notation, not as a font's glyphs: a head, then the stem and flags
    const HEAD = 'M5.1 19.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', ST = 'M14.3 17V3.5', FL = (n) => Array.from({ length: n }, (_, i) => 'M14.3 ' + (3.5 + i * 3.6) + 'c0 3.2 4.6 4 4.4 8.4').join('');
    const ICON = { pgbrk: ['', 'none', 'M6 3h8l4 4v14H6zM14 3v4h4M15 11v4H9M11 13l-2 2 2 2'], brep1: ['M6 18l10-12h2L8 18zM5.9 8a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M14.9 16a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0', 'currentColor', ''], brep2: ['M3 18l10-12h2L5 18zM8 18l10-12h2L10 18zM3.4 8a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M17.4 16a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0', 'currentColor', 'M12 4v16'], brep4: ['M3 20l10-12h2L5 20zM8 20l10-12h2L10 20zM3.4 10a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0M17.4 18a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0', 'currentColor', 'M12 7.5v14.5M13 .8v5M13 .8L9.6 4.6h5'], mrest: ['M5 10.5h14v4H5zM4 7.5h1.5v10H4zM18.5 7.5H20v10h-1.5z', 'currentColor', ''], trem: ['M5.1 19.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M14.3 17V3.5M11 8.5l6.5-2.4'], trem2: ['M5.1 19.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M14.3 17V3.5M11 8.5l6.5-2.4M11 11.3l6.5-2.4'], trem3: ['M5.1 19.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M14.3 17V3.5M11 8.5l6.5-2.4M11 11.3l6.5-2.4M11 14.1l6.5-2.4'], trem4: ['M5.1 19.6c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M14.3 17V3.5M11 8.5l6.5-2.4M11 11.3l6.5-2.4M11 14.1l6.5-2.4M11 16.9l6.5-2.4'], ftrem1: ['M2.6 19.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8ZM13.6 17.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8Z', 'currentColor', 'M8.1 18.6V4M19.1 16.6V2.5M8.1 6.5L19.1 4.5'], ftrem2: ['M2.6 19.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8ZM13.6 17.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8Z', 'currentColor', 'M8.1 18.6V4M19.1 16.6V2.5M8.1 6.5L19.1 4.5M8.1 9.5L19.1 7.5'], ftrem3: ['M2.6 19.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8ZM13.6 17.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8Z', 'currentColor', 'M8.1 18.6V4M19.1 16.6V2.5M8.1 6.5L19.1 4.5M8.1 9.5L19.1 7.5M8.1 12.5L19.1 10.5'], ftrem4: ['M2.6 19.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8ZM13.6 17.6c-.4-1 .6-2.2 2.1-2.7s3-.2 3.4.8-.6 2.2-2.1 2.7-3 .2-3.4-.8Z', 'currentColor', 'M8.1 18.6V4M19.1 16.6V2.5M8.1 6.5L19.1 4.5M8.1 9.5L19.1 7.5M8.1 12.5L19.1 10.5M8.1 15.5L19.1 13.5'], rmart: ['M7 9h2v2H7z', 'currentColor', 'M13 7l4 3-4 3M4 20L20 4'], stopped: ['', 'none', 'M12 6v12M6 12h12'], ubow: ['', 'none', 'M7 5l5 14 5-14'], dbow: ['M6 6h12v3.5H6z', 'currentColor', 'M6.75 9v10M17.25 9v10'], open: ['', 'none', 'M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0'], fshort: ['M11 17.5h2v2h-2z', 'currentColor', 'M3.5 16L12 5l8.5 11'], flong: ['M11 17.5h2v2h-2z', 'currentColor', 'M3.5 16V6.5h17V16'], scoop: ['M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z', 'currentColor', 'M2.5 21c3 0 5-2.5 6.3-6.5'], plop: ['M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z', 'currentColor', 'M2.5 3c3 0 5 3 6.3 8'], doit: ['M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z', 'currentColor', 'M17 11.3c2-.5 3.8-2.5 4.5-8'], fall: ['M9.1 14.6c-.6-1.4.8-3.1 2.9-3.8s4.2-.3 4.8 1.1-.8 3.1-2.9 3.8-4.2.3-4.8-1.1Z', 'currentColor', 'M17 14.3c2 .5 3.8 2.5 4.5 7.5'], xup: ['M3.25 19.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M2 3.5h20M12.45 17V9M18 15V6m-2.5 2.5L18 6l2.5 2.5'], xdn: ['M3.25 11.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M2 20.5h20M12.45 9V2.5M18 9v9m-2.5-2.5L18 18l2.5-2.5'], mrep: ['M8.25 17.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M5 3v18M17.45 15V3'], mins: ['M3.25 18c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M12.45 15.5V3M15 16h6m-2.5-2.5L21 16l-2.5 2.5'], mpit: ['M8.25 17.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M17.45 15V3M4.5 6.5v11M2 9l2.5-2.5L7 9M2 15l2.5 2.5L7 15'], mchd: ['M4.25 20c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3ZM4.25 14.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3ZM4.25 9c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M13.45 17.5V2'], v2: ['M5.25 10.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3ZM9.25 17.5c-.7-1.7 1-3.8 3.6-4.7s5.2-.4 5.9 1.3-1 3.8-3.6 4.7-5.2.4-5.9-1.3Z', 'currentColor', 'M14.45 8V1.5M9.55 16v7'], w: ['M4.2 15.5c0-2 2.9-3.5 6.3-3.5s6.3 1.5 6.3 3.5-2.9 3.5-6.3 3.5-6.3-1.5-6.3-3.5Zm4.1-1.6c-.5 1 .6 2.6 2.4 3.4', 'none', ''],
      h: [HEAD, 'none', ST], q: [HEAD, 'currentColor', ST], e: [HEAD, 'currentColor', ST + FL(1)], s: [HEAD, 'currentColor', ST + FL(2)], t: [HEAD, 'currentColor', ST + FL(3)], x: [HEAD, 'currentColor', ST + FL(4)],
      dot: [HEAD, 'currentColor', ST + 'M19.5 18.5h.01'], rest: ['', 'none', 'M9.5 3.5l4.2 4.6-3.6 4 4.3 4.7c-3.2-1.3-5.6.3-3.3 4.6'],
      tie: ['', 'none', 'M3.5 13.5c4.5 5 12.5 5 17 0'], flip: ['', 'none', 'M17 3l-5 5-5-5h10M17 21l-5-5-5 5h10M4 12H2M10 12H8M16 12h-2M22 12h-2'], slur: ['', 'none', 'M3.5 16c3.5-8 13.5-8 17 0'], regroup: [HEAD, 'currentColor', 'M14.3 17V7M14.3 7h5M6 4.5a6 6 0 0 1 10.5-1.2M17 1v2.6h-2.6'], reh: ['', 'none', 'M4 4h16v16H4zM8.5 17l3.5-10 3.5 10M9.7 13.5h4.6'], grace: ['M6.6 20.3c-.5-1.2.7-2.7 2.5-3.3s3.7-.3 4.2.9-.7 2.7-2.5 3.3-3.7.3-4.2-.9Z', 'currentColor', 'M13.6 18.6V6c0 2.4 3.4 3 3.2 6.2M9.5 15.5l7-6'] };
    const DUR = { w: 'Whole note', h: 'Half note', q: 'Quarter note', e: 'Eighth note', s: '16th note', t: '32nd note', x: '64th note' };
    const ACC = { bb: '𝄫', b: '♭', n: '', sh: '♯', x2: '𝄪' };
    const dur = st.dur ?? 'h', acc = st.acc ?? 'n', marks = st.marks ?? [], cat = st.cat ?? 'Notes', open = !!st.open, keys = st.keys ?? true, rest = !!st.rest, mode = st.mode ?? 'mrep', voice = !!st.voice;
    const on = (id) => id === mode || (id === 'v2' && voice) || id === dur || id === acc || (id === 'rest' && rest) || marks.includes(id);
    const FS = { music: 26, serif: 17, text: 17 }, FF = { music: "'Noto Music', serif", serif: "'Iowan Old Style', 'Palatino Linotype', Georgia, serif", text: "'Instrument Sans', system-ui, sans-serif" };
    const tile = ([id, g, f, name, key]) => ({ g, name, isSvg: !!ICON[id], isTxt: !ICON[id], hd: (ICON[id] || [''])[0], hf: (ICON[id] || ['', 'none'])[1], sd: (ICON[id] || ['', '', ''])[2], tip: key ? name + ' · ' + key : name, on: on(id), bg: on(id) ? '#EEE9E2' : 'transparent', gbg: on(id) ? '#EEE9E2' : '#FEFDFB', fg: on(id) ? '#332921' : '#685E56', pfg: on(id) ? '#A8551F' : '#332921', lbg: on(id) ? '#FEFDFB' : 'transparent', lsh: on(id) ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', span: !ICON[id] && g.length > 3 ? 2 : 1, hid: 'false', ti: '0',
      ff: FF[f], fs: id === 'resp' ? 16 : g.length > 3 ? 14 : (f === 'music' ? FS.music : FS[f]), fst: f === 'serif' && /^[a-z]/.test(g) ? 'italic' : 'normal', fw: f === 'serif' ? 700 : 600,
      pick: () => { if (['mrep', 'mins', 'mchd', 'mpit'].includes(id)) set({ mode: id }); else if (id === 'v2') set({ voice: !voice }); else if (DUR[id]) set({ dur: id, rest: false }); else if (id in ACC) set({ acc: id }); else if (id === 'rest') set({ rest: !rest });
        else if (['addbar', 'time', 'key', 'clef', 'tempo', 'chord', 'equiv', 'lyr', 'txt', 'rn', 'reh', 'flip', 'resp', 'beam', 'nobeam', 'regroup', 'sw8', 'sw16', 'straight', 'retro', 'inv', 'head', 'addbef', 'delbar', 'newsec'].includes(id)) set({ done: name });
        else set({ marks: marks.includes(id) ? marks.filter((m) => m !== id) : [...marks, id] }); } });
    const CATI = { Recent: ['◷', 'text'], Notes: ['♩', 'music'], Pitch: ['♭♯', 'music'], Articulations: ['>', 'serif'], Ornaments: ['tr', 'serif'], Dynamics: ['ppp', 'serif'], Bars: ['𝄁', 'music'], Clef: ['𝄞', 'music'], Key: ['♯♯', 'music'], Time: ['4/4', 'serif'], Repeats: ['𝄆', 'music'], Text: ['Aa', 'text'] };
    const fill = (ts) => { const n = ts.reduce((a, t) => a + t.span, 0) % 8; return n ? ts.concat(Array.from({ length: 8 - n }, () => ({ g: '', name: '', isSvg: false, isTxt: true, tip: '', on: 'false', gbg: '#FEFDFB', bg: 'transparent', fg: '#685E56', span: 1, hid: 'true', ti: '-1' }))) : ts; };
    // Recent first, as Flat's palette (flat-score-editor 017): the marks used last, each where it lives too
    const ALLT = Object.fromEntries(PAL.flatMap(([, ts]) => ts.map((t) => [t[0], t])));
    const TBIDS = ['rest', 'w', 'h', 'q', 'e', 's', 'dot', 'tie', 'tup', 'n', 'sh', 'b'];
    const REC = (st.recent ?? ['stacc', 'acc', 'slur', 'mf', 'p', 'chord', 'ped', '8va']).filter((id) => ALLT[id]).slice(0, 8).map((id) => ALLT[id]);
    const PALR = [['Recent', REC], ...PAL.map(([c, ts]) => [c, ts.filter((t) => !TBIDS.includes(t[0]))])];
    // each section titled by Flat's name, as the app (Flat's laptop panel, flat-score-editor 099, 121–125)
    const TITLE = { Notes: 'Note', Pitch: 'Pitch and representation', Key: 'Key signature', Time: 'Time signature', Repeats: 'Barlines and repeats' };
    // each group folds by its heading, as Dorico's panels (dorico 142: Immediate Dynamics ⌄)
    const shut = st.shut ?? [];
    // a category opens its section at the palette's top, as Flat's category bar scrolls its list (017); visible copy only
    const jump = (c) => setTimeout(() => { const el = [...document.querySelectorAll('[data-pal="' + c + '"]')].find((x) => x.offsetParent); if (el) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 30);
    const sections = PALR.map(([c, ts]) => ({ c, t: TITLE[c] ?? c, tools: fill(ts.map(tile)), isOpen: !shut.includes(c), rot: shut.includes(c) ? '-90deg' : '0deg', fold: () => set({ shut: shut.includes(c) ? shut.filter((x) => x !== c) : [...shut, c] }) }));
    const NAME = Object.fromEntries(PAL.flatMap(([, ts]) => ts.map((t) => [t[0], t[3].toLowerCase()])));
    const noteL = rest ? DUR[dur].replace('note', 'rest') : 'G' + ACC[acc] + '4 · ' + DUR[dur].toLowerCase();
    const rail = st.rail ?? 'notation', view = st.view ?? VIEW0, zoom = st.zoom ?? 100, pw = st.pw ?? 352, kh = st.kh ?? 150, pal = st.pal ?? true;
    const ZS = [50, 75, 100, 125, 150, 200], zi = ZS.indexOf(zoom);
    const drag = (fn) => (e) => { if (e.type === 'pointermove' && !e.buttons) return; if (e.type === 'pointerdown') { if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); return; }
      const g = e.currentTarget.closest('[data-edgrid]'); if (!g) return; const r = g.getBoundingClientRect(), k = r.width / g.offsetWidth; fn(r, k, e); };
    const tb = (ids) => ids.map((id) => tile(ALLT[id]));
    return { ...common(st, set),
      tbDur: tb(['rest', 'w', 'h', 'q', 'e', 's', 'dot', 'tie', 'tup']), tbAcc: tb(['n', 'sh', 'b']),
      pageOn: view === 'page', panoOn: view === 'pano', viewL: view === 'page' ? 'Panorama' : 'Page view', toggleView: () => set({ view: view === 'page' ? 'pano' : 'page' }),
      views: seg(['Page', 'Panorama'], view === 'page' ? 'Page' : 'Panorama', (l) => set({ view: l === 'Page' ? 'page' : 'pano' })),
      zoomL: zoom + '%', zf: (view === 'page' ? (typeof FIT === 'function' ? FIT(pal, pw) : FIT) : 1) * zoom / 100, zoomIn: () => set({ zoom: ZS[Math.min(ZS.length - 1, zi + 1)] }), zoomOut: () => set({ zoom: ZS[Math.max(0, zi - 1)] }), zoomReset: () => set({ zoom: 100 }),
      zinDis: zi === ZS.length - 1 ? 'true' : 'false', zoutDis: zi === 0 ? 'true' : 'false',
      pw, kh, palOn: pal, foldPanel: () => set({ pal: false }), railNotOn: rail === 'notation', railNotBg: rail === 'notation' && pal ? '#F6E7C8' : 'transparent', railNotW: rail === 'notation' ? 600 : 500, pickNot: () => set(rail === 'notation' && pal ? { pal: false } : { rail: 'notation', pal: true }), railViewOn: rail === 'view', railViewBg: rail === 'view' && pal ? '#F6E7C8' : 'transparent', railViewW: rail === 'view' ? 600 : 500, pickView: () => set(rail === 'view' && pal ? { pal: false } : { rail: 'view', pal: true }), railSongOn: rail === 'song', railSongBg: rail === 'song' && pal ? '#F6E7C8' : 'transparent', railSongW: rail === 'song' ? 600 : 500, pickSong: () => set(rail === 'song' && pal ? { pal: false } : { rail: 'song', pal: true }), railInstOn: rail === 'instruments', railInstBg: rail === 'instruments' && pal ? '#F6E7C8' : 'transparent', railInstW: rail === 'instruments' ? 600 : 500, pickInst: () => set(rail === 'instruments' && pal ? { pal: false } : { rail: 'instruments', pal: true }), railLayOn: rail === 'layout', railLayBg: rail === 'layout' && pal ? '#F6E7C8' : 'transparent', railLayW: rail === 'layout' ? 600 : 500, pickLay: () => set(rail === 'layout' && pal ? { pal: false } : { rail: 'layout', pal: true }), railAudOn: rail === 'audio', railAudBg: rail === 'audio' && pal ? '#F6E7C8' : 'transparent', railAudW: rail === 'audio' ? 600 : 500, pickAud: () => set(rail === 'audio' && pal ? { pal: false } : { rail: 'audio', pal: true }), railSrchBg: 'transparent', railSrchW: 500, railKeysBg: 'transparent', railKeysW: 500, panelL: { song: 'Song', view: 'View', notation: 'Notation', instruments: 'Instruments', layout: 'Layout', audio: 'Audio' }[rail], layView: rail === 'layout' && pal, notLayView: !(rail === 'layout' && pal), searchOn: st.sheet === 'search', openSearch: () => set({ sheet: 'search' }), keysOn2: st.sheet === 'keys', openKeys: () => set({ sheet: 'keys' }), exportOn: st.sheet === 'export', openExport: () => set({ sheet: 'export' }), notPick: st.sheet !== 'pickInst', backInst: () => set({ sheet: null }), rooms: seg(['Off', 'Studio', 'Hall', 'Cathedral'], st.room ?? 'Off', (l) => set({ room: l })), mutePOn: (st.mute || []).includes('Piano'), toggleMuteP: () => set({ mute: (st.mute || []).includes('Piano') ? st.mute.filter((x) => x !== 'Piano') : [...(st.mute || []), 'Piano'] }), mutePBg: (st.mute || []).includes('Piano') ? '#332921' : 'transparent', mutePFg: (st.mute || []).includes('Piano') ? '#FEFDFB' : '#332921', muteVOn: (st.mute || []).includes('Voice'), toggleMuteV: () => set({ mute: (st.mute || []).includes('Voice') ? st.mute.filter((x) => x !== 'Voice') : [...(st.mute || []), 'Voice'] }), muteVBg: (st.mute || []).includes('Voice') ? '#332921' : 'transparent', muteVFg: (st.mute || []).includes('Voice') ? '#FEFDFB' : '#332921', 
      dragPanel: drag((r, k, e) => set({ pw: Math.round(Math.max(280, Math.min(520, (e.clientX - r.left) / k))) })),
      keyPanel: (e) => { const d = { ArrowLeft: -16, ArrowRight: 16 }[e.key]; if (d) set({ pw: Math.max(280, Math.min(520, pw + d)) }); },
      dragKeys: drag((r, k, e) => set({ kh: Math.round(Math.max(96, Math.min(260, (r.bottom - e.clientY) / k))) })),
      railKeys: (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; const t = [...e.currentTarget.querySelectorAll('[role=tab]')]; const i = t.indexOf(document.activeElement); if (!d || i < 0) return; e.preventDefault(); const n = t[(i + d + t.length) % t.length]; n.focus(); n.click(); }, keyKeys: (e) => { const d = { ArrowUp: 16, ArrowDown: -16 }[e.key]; if (d) set({ kh: Math.max(96, Math.min(260, kh + d)) }); },
      copied: () => set({ toast: 'Copied' }), cut: () => set({ toast: 'Cut · Undo' }), pasted: () => set({ toast: 'Pasted' }),
      cats: seg(PALR.map((p) => p[0]), cat, (l) => set({ cat: l })), catsI: PALR.filter(([c]) => c !== 'Recent').map(([c]) => { const [g, f] = CATI[c]; return { c, t: TITLE[c] ?? c, g, ff: FF[f], fs: f === 'music' ? 22 : f === 'serif' ? 18 : 15, fst: f === 'serif' ? 'italic' : 'normal', fw: f === 'serif' ? 700 : 600, on: c === cat ? 'true' : 'false', bg: c === cat ? '#FEFDFB' : 'transparent', sh: c === cat ? '0 1px 2px rgba(51,41,33,.12)' : 'none', fg: c === cat ? '#332921' : '#685E56', pick: () => { set({ cat: c, open: true, shut: shut.filter((x) => x !== c) }); jump(c); } }; }), tools: sections.find((s) => s.c === cat).tools, sections,
      open, folded: !open, toggleOpen: () => set({ open: !open }), openLabel: open ? 'Fold the palette' : 'Open the palette', recentOn: open && cat === 'Recent' ? 'true' : 'false', recentFg: open && cat === 'Recent' ? '#A8551F' : '#332921', openRecent: () => { if (open && cat === 'Recent') { set({ open: false }); return; } set({ cat: 'Recent', open: true, shut: shut.filter((x) => x !== 'Recent') }); jump('Recent'); }, openRot: open ? '180deg' : '0deg',
      noteL, whereL: 'Bar 3 · beat 1 · “sweet”' + (voice ? ' · voice 2' : '') + (marks.length ? ' · ' + marks.map((m) => NAME[m]).join(', ') : ''),
      keysOn: keys, keysPressed: keys ? 'true' : 'false', keysBg: 'transparent', keysPh: keys ? '#A8551F' : '#332921', keysFg: keys ? '#A8551F' : '#332921', toggleKeys: () => set({ keys: !keys }),
      undoDis: marks.length || rest ? 'false' : 'true', redoDis: (st.undone ?? []).length ? 'false' : 'true',
      undo: () => { if (marks.length) set({ marks: marks.slice(0, -1), undone: [...(st.undone ?? []), { m: marks[marks.length - 1] }] }); else if (rest) set({ rest: false, undone: [...(st.undone ?? []), { r: true }] }); },
      redo: () => { const u = st.undone ?? []; if (!u.length) return; const x = u[u.length - 1]; set(x.r ? { rest: true, undone: u.slice(0, -1) } : { marks: [...marks, x.m], undone: u.slice(0, -1) }); },
      delNote: () => set({ rest: true, undone: [] }),
      doneOn: !!st.done, doneL: st.done ? st.done + ': tap the score where it goes' : '', clearDone: () => set({ done: null }),
      moreOn: ['more', 'export'].includes(st.sheet), openMore: () => set({ sheet: 'more' }),
      states: [['The palette open', open, { open: true }, { open: false }], ['A rest chosen', rest, { rest: true }, { rest: false }], ['Crossed to the lower staff', marks.includes('xdn'), { marks: [...marks, 'xdn'] }, { marks: marks.filter((m) => m !== 'xdn') }], ['Voice 2 on', voice, { voice: true }, { voice: false }],
        ['A clef waiting for its place', st.done === 'Treble clef', { done: 'Treble clef' }, { done: null }], ['The piano hidden', !keys, { keys: false }, { keys: true }], [VIEW0 === 'page' ? 'Panorama' : 'Page view', view !== VIEW0, { view: VIEW0 === 'page' ? 'pano' : 'page' }, { view: VIEW0 }], ['Zoom 150%', zoom === 150, { zoom: 150 }, { zoom: 100 }],
        ['The menu open', st.sheet === 'more', { sheet: 'more' }, { sheet: null }]].map(([l, on2, o, off]) => ({ l, bg: on2 ? '#332921' : '#EEE9E2', pick: () => set(on2 ? off : o) })),
      kb: calmKeys(36, 84, edLit, 728, 112), kbL: calmKeys(36, 96, edLit, 1330, kh) };''')

def EBAR(close_href, play_href):
    return BANDHDR(close_href, 'edit', play_href, 'EditorLaptop.dc.html', right=HISTBTN)

def STRIP(play=True):
    pb = (f'<button type="button" aria-label="Play from here" data-tip="Play from here · Space" style="flex: none; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 22px; background: {ACCENT}; color: {INK}; display: flex; align-items: center; justify-content: center; position: relative">{PLAY}</button>') if play else ''
    return (f'<div role="toolbar" aria-label="The chosen note" style="flex: none; min-height: 60px; box-sizing: border-box; padding: 8px 8px 8px 16px; display: flex; align-items: center; gap: 4px">'
            f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 16px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap">{{{{noteL}}}}</span>'
            f'<span style="font-size: 13px; color: {SOFT}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{whereL}}}}</span></div>'
            f'<button type="button" aria-label="Record" data-tip="Record (R)" style="flex: none; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 22px; background: transparent; display: flex; align-items: center; justify-content: center; position: relative"><span aria-hidden="true" style="width: 16px; height: 16px; border-radius: 8px; background: #B84A3E; box-shadow: 0 0 0 3px #FEFDFB, 0 0 0 4.5px #B84A3E"></span></button>'
            f'{pb}</div>'
            f'<sc-if value="{{{{doneOn}}}}" hint-placeholder-val="{{{{false}}}}"><div role="status" style="flex: none; margin: 0 16px 8px; min-height: 44px; box-sizing: border-box; padding: 4px 4px 4px 12px; border-radius: 12px; background: #FBF1DD; display: flex; align-items: center; gap: 8px; font-size: 14px"><span style="flex: 1; min-width: 0">{{{{doneL}}}}</span><button type="button" onClick="{{{{clearDone}}}}" style="height: 36px; padding: 0 8px; border: 0; background: transparent; color: {LINK}; font: inherit; font-size: 15px; font-weight: 600">Cancel</button></div></sc-if>')

def TOOLB(mw='48px', h=48, pad=8, r=12, paint='background: {{t.bg}}; color: {{t.fg}}'):
    return (f'<button type="button" aria-hidden="{{{{t.hid}}}}" tabindex="{{{{t.ti}}}}" aria-label="{{{{t.name}}}}" aria-pressed="{{{{t.on}}}}" data-tip="{{{{t.tip}}}}" onClick="{{{{t.pick}}}}" style="flex: none; position: relative; min-width: {mw}; height: {h}px; box-sizing: border-box; padding: 0 {pad}px; border: 0; border-radius: {r}px; '
        f'{paint}; font-family: {{{{t.ff}}}}; font-size: {{{{t.fs}}}}px; font-style: {{{{t.fst}}}}; font-weight: {{{{t.fw}}}}; line-height: 1; white-space: nowrap; display: flex; align-items: center; justify-content: center"><sc-if value="{{{{t.isSvg}}}}" hint-placeholder-val="{{{{false}}}}"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="{{{{t.hd}}}}" fill="{{{{t.hf}}}}" stroke="currentColor" stroke-width="1.6"></path><path d="{{{{t.sd}}}}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg></sc-if><sc-if value="{{{{t.isTxt}}}}" hint-placeholder-val="{{{{true}}}}"><span>{{{{t.g}}}}</span></sc-if></button>')
def ED_SECTIONS(gap=16):
    cell = TOOLB(mw='0; grid-column: span {{t.span}}', r=0, paint='background: {{t.gbg}}; box-shadow: 1px 0 0 ' + LINE + ', 0 1px 0 ' + LINE + '; color: {{t.fg}}')
    return (f'<sc-for list="{{{{sections}}}}" as="a" hint-placeholder-count="7"><section data-pal="{{{{a.c}}}}" style="display: flex; flex-direction: column; gap: 8px; scroll-margin-top: 4px"><h3 style="margin: 0"><button type="button" aria-expanded="{{{{a.isOpen}}}}" onClick="{{{{a.fold}}}}" style="width: 100%; min-height: 44px; margin: -6px 0 -10px; padding: 0; border: 0; background: transparent; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; justify-content: space-between">{{{{a.t}}}}<span style="color: {SOFT}; display: flex; transform: rotate({{{{a.rot}}}}); transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1)">{CHEV_D}</span></button></h3>'
            f'<sc-if value="{{{{a.isOpen}}}}" hint-placeholder-val="{{{{true}}}}"><div style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); background: {SHEET}; border: 1px solid {LINE}; border-radius: 12px; overflow: hidden"><sc-for list="{{{{a.tools}}}}" as="t" hint-placeholder-count="8">{cell}</sc-for></div></sc-if></section></sc-for>')
PHKEYS = (f'<div class="nos" data-keyscroll="263" aria-label="Piano keys, C2 to C6" style="overflow-x: auto; overscroll-behavior-x: contain">'
          f'<div style="width: 728px">{KEYS(112, edge=True)}</div></div>')
TIP_CSS = ('<style data-r44>[aria-disabled="true"] { cursor: not-allowed } [aria-disabled="true"] svg { opacity: .5 } '
           '[aria-label="Palette"] [data-tip]::after, [data-strip] [data-tip]::after { top: auto; bottom: calc(100% + 8px); translate: -50% -4px } '
           '[aria-disabled="true"][data-tip-dis]::after { content: attr(data-tip-dis) } [data-tip=""]::after { display: none } [role=dialog] > * { flex: none } [aria-label="Categories"] > button::before { content: ""; position: absolute; inset: -2px 0 }</style>')

CATBAR = (f'<div style="flex: none; display: flex; align-items: center; gap: 8px; padding: 0 16px 8px"><div role="tablist" aria-label="Categories" class="nos" style="flex: 1; min-width: 0; display: flex; overflow-x: auto; padding: 2px; border-radius: 12px; background: {FILL}">'
          f'<sc-for list="{{{{catsI}}}}" as="c" hint-placeholder-count="12"><button type="button" role="tab" aria-label="{{{{c.t}}}}" aria-selected="{{{{c.on}}}}" data-tip="{{{{c.t}}}}" onClick="{{{{c.pick}}}}" style="flex: none; position: relative; min-width: 44px; height: 40px; padding: 0 6px; box-sizing: border-box; border: 0; border-radius: 10px; background: {{{{c.bg}}}}; box-shadow: {{{{c.sh}}}}; color: {{{{c.fg}}}}; font-family: {{{{c.ff}}}}; font-size: {{{{c.fs}}}}px; font-style: {{{{c.fst}}}}; font-weight: {{{{c.fw}}}}; line-height: 1; white-space: nowrap; display: flex; align-items: center; justify-content: center">{{{{c.g}}}}</button></sc-for></div>'
          f'<button type="button" aria-label="{{{{openLabel}}}}" data-tip="{{{{openLabel}}}}" onClick="{{{{toggleOpen}}}}" style="flex: none; position: relative; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 22px; background: {FILL}; color: {INK}; display: flex; align-items: center; justify-content: center"><span style="display: flex; rotate: {{{{openRot}}}}">{EXPI}</span></button></div>')

import re as _re
_PD = open('/home/user/piano-trainer/design/canvas/player/base/PlayerDesk.dc.html').read()
def _pd_sect(label):
    d = _PD.index(f'role="dialog" aria-label="{label}"'); a = _PD.rindex('<section', 0, d); depth = 0
    for m in _re.finditer(r'<(/?)section\b', _PD[a:]):
        depth += -1 if m.group(1) else 1
        if depth == 0: return _PD[a:_PD.index('>', a + m.end()) + 1]
def _pd_page(label):
    h = _pd_sect(label)
    h = _re.sub(r'style="[^"]*"', 'style="flex: 1; min-height: 0; overflow-y: auto; padding: 8px 16px 24px; display: flex; flex-direction: column; gap: 12px; background: #FEFDFB"', h, count=1).replace('role="dialog"', 'role="region"', 1)
    h = _re.sub(r'<div aria-hidden="true" style="display: \{\{sheetGrab\}\};[^"]*"></div>', '', h, count=1)
    return h.replace('{{backToSong}}', '{{patBack}}')
PATPAGE, FILTPAGE = _pd_page('Pattern'), _pd_page('Sort and filter')
_i = _PD.index('const PAT_SHELVES = '); _j = _PD.index('const PAT_LIB = ', _i); _k = _PD.index('}];', _j) + 3
PATCONSTS = _PD[_i:_k].strip() + '\n'
_a = _PD.index('const audio = () => {'); _b = _PD.index('};', _PD.index('return w.__ptAudio', _a)) + 2
PATCONSTS += _PD[_a:_b].replace('const audio = ', 'const patAudio = ') + '\n'
_x = _PD.index('patItems:'); _s = _PD.rindex('...(() =>', 0, _x); _e = _PD.index("})) }; })()", _x) + len("})) }; })()")
PATIIFE = _PD[_s:_e]
for _a, _b in (("const cur = s.patId ?? 'M1';", "const cur = ACCV('pat', 'M1');"),
               ("pick: () => this.setState({ patId: x.id, music: 'chords', open: 'settings', patRecent: [x.id, ...recent.filter((r) => r !== x.id)].slice(0, 3) })",
                "pick: () => setAcc('pat', x.id, x.name.replace(/^[^A-Za-z]+/, ''), { dock: null, patRecent: [x.id, ...recent.filter((r) => r !== x.id)].slice(0, 3) })"),
               ("pick({ open: 'patfilter' })", "pick({ dock: 'patfilter' })"), ("pick({ open: 'pattern' })", "pick({ dock: 'pattern' })"),
               ("audio()", "patAudio()"), ("this.setState(", "set("), ("s[foldKey]", "st[foldKey]")):
    assert _a in PATIIFE, _a[:50]; PATIIFE = PATIIFE.replace(_a, _b)
PATIIFE = _re.sub(r'(?<![\w.])s\.(pat\w+)', r'st.\1', PATIIFE)
assert 'this.' not in PATIIFE and not _re.search(r'(?<![\w.])s\.', PATIIFE)
ACCJS = r"""
    const ASC = st.accSc ?? 'bar'; const AOV = st.accOv ?? {}; const ACHAIN = ASC === 'bar' ? ['bar', 'phrase', 'song'] : ASC === 'phrase' ? ['phrase', 'song'] : ['song'];
    const ACCV = (f, d) => { for (const c of ACHAIN) if (AOV[c] && AOV[c][f] !== undefined) return AOV[c][f]; return d; };
    const ASCN = { bar: 'bar 3', phrase: 'phrase 1', song: 'the whole song' }[ASC];
    const setAcc = (f, v, label, more) => set({ accOv: { ...AOV, [ASC]: { ...(AOV[ASC] || {}), [f]: v } }, accUndo: AOV, toast: label + ' in ' + ASCN + ' · Undo', ...(more || {}) });
    const pick = (patch) => () => set(patch);
"""
ACCKEYS = (" accScopes: [['bar', 'Bar 3'], ['phrase', 'Phrase 1'], ['song', 'Whole song']].map(([id, l]) => ({ l, on: ASC === id ? 'true' : 'false', bg: ASC === id ? '#FEFDFB' : 'transparent', sh: ASC === id ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: ASC === id ? 600 : 500, pick: () => set({ accSc: id }) })),"
           " patternName: ((PAT_LIB.find((x) => x.id === ACCV('pat', 'M1')) || {}).name || '').replace(/^[^A-Za-z]+/, ''), openPattern: () => set({ dock: 'pattern' }), patBack: () => set({ dock: null }),"
           " notDock: !st.dock, dockPat: st.dock === 'pattern', dockFilt: st.dock === 'patfilter',"
           " accOwn: ASC !== 'song' && !!AOV[ASC], accResetL: ASC === 'bar' ? 'Use the phrase’s accompaniment' : 'Use the song’s accompaniment',"
           " accReset: () => { const nv = { ...AOV }; delete nv[ASC]; set({ accOv: nv, accUndo: AOV, toast: (ASC === 'bar' ? 'Bar 3 follows its phrase' : 'Phrase 1 follows the song') + ' · Undo' }); }, "
           + SELKEYS('st', 'set', [('selInv', [('Root', 'Root position'), ('1st', '1st inversion'), ('2nd', '2nd inversion'), ('3rd', '3rd inversion')], "ACCV('inv', 'Root')", "(id) => setAcc('inv', id, 'First chord: ' + ({ Root: 'root position', '1st': '1st inversion', '2nd': '2nd inversion', '3rd': '3rd inversion' })[id])"),
                                   ('selVoice', [('Voice-led', 'Voice-led'), ('Block', 'Block')], "ACCV('voice', 'Voice-led')", "(id) => setAcc('voice', id, 'Voicing: ' + id.toLowerCase())")]))
ACCBODY = ('<sc-if value="{{notDock}}" hint-placeholder-val="{{true}}">{0}</sc-if>'
           '<sc-if value="{{dockPat}}" hint-placeholder-val="{{false}}">' + PATPAGE + '</sc-if>'
           '<sc-if value="{{dockFilt}}" hint-placeholder-val="{{false}}">' + FILTPAGE + '</sc-if>')
SHEETP = (f'<section aria-label="Palette" data-strip style="flex: none; position: relative; z-index: 10; border-radius: 22px 22px 0 0; background: {SHEET}; box-shadow: 0 -1px 0 {LINE}, 0 -12px 28px -20px rgba(51,41,33,.5); display: flex; flex-direction: column">'
          f'<button type="button" class="edgrab" aria-label="{{{{openLabel}}}}" onClick="{{{{toggleOpen}}}}" style="align-self: center; width: 88px; height: 44px; margin: -12px 0; border: 0; padding: 0; background: transparent; display: flex; align-items: center; justify-content: center"><span style="width: 36px; height: 5px; border-radius: 3px; background: {LINE}"></span></button>'
          + STRIP()[STRIP().index('<sc-if value="{{doneOn}}"'):] +
          f'<div style="display: flex; align-items: center; padding: 8px 8px 8px 16px"><div class="nos" style="flex: 1; min-width: 0; display: flex; overflow-x: auto; -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent)"><!--ESS--></div>'
          f'<span aria-hidden="true" style="flex: none; width: 1px; height: 28px; margin: 0 4px; background: {LINE}"></span>'
          f'<button type="button" aria-label="Recently used" aria-pressed="{{{{recentOn}}}}" data-tip="Recently used" onClick="{{{{openRecent}}}}" style="flex: none; position: relative; width: 44px; height: 48px; border: 0; padding: 0; background: transparent; color: {{{{recentFg}}}}; display: flex; align-items: center; justify-content: center"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg></button></div>'
          f'<sc-if value="{{{{open}}}}" hint-placeholder-val="{{{{false}}}}"><div class="nos" style="max-height: 420px; overflow-y: auto; padding: 4px 16px 16px; display: flex; flex-direction: column; gap: 16px">' + ACCBODY.replace('{0}', ACCPANEL() + ED_SECTIONS()).replace('padding: 8px 16px 24px;', 'padding: 0;') + '</div></sc-if>'
          + CATBAR +
          f'<sc-if value="{{{{keysShown}}}}" hint-placeholder-val="{{{{true}}}}"><div style="padding: 0 0 26px">{PHKEYS}</div></sc-if>'
          f'<sc-if value="{{{{notKeys}}}}" hint-placeholder-val="{{{{false}}}}"><div style="height: 26px"></div></sc-if></section>')
ED_SAVED = f'<p role="status" style="margin: -6px 0 0; text-align: center; font-size: 13px; color: {SOFT}">Saved on this device</p>'
ED4 = ED4.replace("keysOn: keys,", "keysOn: keys, keysShown: keys && !open, notKeys: !keys || open,", 1)
EDLAY_CSS = ('<style data-edlay>[data-menuroot] { container-type: size } @container (min-width: 768px) { .edlay { display: grid !important; grid-template-columns: minmax(0, 1fr) 380px } '
             '.edlay > section[data-strip] { min-height: 0; overflow-y: auto; border-radius: 0 !important; box-shadow: -1px 0 0 ' + LINE + ' !important } .edlay .edgrab { display: none !important } .edlay > section[data-strip] > * { flex-shrink: 0 } }</style>')
ZOUTI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M5 12h14"></path></svg>'
ZINI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M5 12h14M12 5v14"></path></svg>'
PANELI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg>'
PAGEI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"></path><path d="M8 11h8M8 14h8M8 17h8"></path></svg>'
PANOI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M2 8h20M2 11h20M2 14h20M2 17h20"></path></svg>'
def ESS(look):
    paint = ('background: {{t.lbg}}; box-shadow: {{t.lsh}}; color: {{t.fg}}' if look == 'laptop'
             else 'background: transparent; color: {{t.pfg}}')
    tool = TOOLB('44px', 44, 6, paint=paint)
    return (f'<div role="group" aria-label="Note input" style="flex: none; display: flex; align-items: center; padding: 2px; border-radius: 14px; background: {FILL if look == "laptop" else "transparent"}">'
            f'<sc-for list="{{{{tbDur}}}}" as="t" hint-placeholder-count="9">{tool}</sc-for>{TSEP}<sc-for list="{{{{tbAcc}}}}" as="t" hint-placeholder-count="3">{tool}</sc-for></div>')
ESSENTIALS = ESS('laptop')
SHEETP = SHEETP.replace('<!--ESS-->', ESS('phone'), 1)
KEYSBTN = (f'<button type="button" aria-label="Piano keys" data-tip="Piano keys · K" aria-pressed="{{{{keysPressed}}}}" onClick="{{{{toggleKeys}}}}" style="flex: none; position: relative; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 12px; background: {{{{keysBg}}}}; color: {{{{keysFg}}}}; display: flex; align-items: center; justify-content: center">{KEYSI}</button>')
ZOOMG = (TBTN('Zoom out', ZOUTI, 'zoomOut', 'Zoom out · ⌘−', 'zoutDis') + f'<button type="button" aria-label="Reset the zoom" data-tip="Actual size · ⌘0" onClick="{{{{zoomReset}}}}" style="flex: none; position: relative; min-width: 56px; height: 44px; border: 0; padding: 0 4px; border-radius: 12px; background: transparent; color: {INK}; font: inherit; font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums">{{{{zoomL}}}}</button>'
         + TBTN('Zoom in', ZINI, 'zoomIn', 'Zoom in · ⌘+', 'zinDis'))
TOOLBAR_L = (f'<div role="toolbar" aria-label="Notation" style="flex: none; height: 56px; box-sizing: border-box; padding: 0 24px; display: flex; align-items: center; gap: 8px; box-shadow: inset 0 -1px 0 {LINE}">'

             + ESSENTIALS + '<span style="flex: 1"></span>' + CLIP + TSEP + ZOOMG + TSEP
             + KEYSBTN + TSEP
             + TBTN('Export', f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M12 15V3M7 10l5 5 5-5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path></svg>', 'openExport', 'Export')
             + TBTN('Print', f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>', 'actPrint', 'Print · ⌘P') + '</div>')
TOOLBAR_P = (f'<div role="toolbar" aria-label="Notation" style="flex: none; height: 52px; display: flex; align-items: center; gap: 4px; padding: 0 8px 0 0">'
             f'<div class="nos" style="flex: 1; min-width: 0; overflow-x: auto; display: flex; align-items: center; gap: 4px; padding: 0 0 0 16px">{ESSENTIALS}{CLIP}</div>'
             + TSEP + KEYSBTN + f'<button type="button" aria-label="{{{{viewL}}}}" data-tip="{{{{viewL}}}}" onClick="{{{{toggleView}}}}" style="flex: none; position: relative; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 12px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center"><sc-if value="{{{{pageOn}}}}" hint-placeholder-val="{{{{false}}}}">{PANOI}</sc-if><sc-if value="{{{{panoOn}}}}" hint-placeholder-val="{{{{true}}}}">{PAGEI}</sc-if></button></div>')

DESK = lambda pad: (f'<sc-if value="{{{{pageOn}}}}" hint-placeholder-val="{{{{true}}}}"><div class="nos" aria-label="Page view" style="position: absolute; inset: 0; overflow: auto; background: {FILL}"><div style="min-width: min-content; box-sizing: border-box; padding: {pad}; display: flex; justify-content: center">'
                    f'<div style="zoom: {{{{zf}}}}; display: flex; flex-direction: column; gap: 24px">{A4PAGE(head=True)}</div></div></div></sc-if>')
PANO = lambda sc, pad: (f'<sc-if value="{{{{panoOn}}}}" hint-placeholder-val="{{{{false}}}}"><div class="nos" aria-label="Panorama" style="position: absolute; inset: 0; overflow-x: auto; overflow-y: hidden; background: {PAGE}; display: flex; align-items: flex-start">'
                        f'<div style="flex: none; padding: {pad}; zoom: {{{{zf}}}}">' + PANOSC(sc) + '</div></div></sc-if>')
def PANOSC(sc, piano=True):
    s = score_grand(0, [list(range(13))], sel=(3, 0), size=1.0, natural=sc, piano=piano).replace(ACCENT, '#85B8DC')
    return LINELABEL(12 if sc < 1 else 14, '0 0 4px') + '<div style="position: relative">' + s + PLAYHEAD(GEO['last']) + '</div>'
SCOREAREA = lambda inner: f'<div data-score style="flex: 1; min-height: 0; position: relative">{inner}</div>'
VGRIP = (f'<div role="separator" aria-orientation="vertical" aria-label="Palette width" aria-valuenow="{{{{pw}}}}" aria-valuemin="280" aria-valuemax="520" tabindex="0" data-tip="Drag to resize" onPointerDown="{{{{dragPanel}}}}" onPointerMove="{{{{dragPanel}}}}" onKeyDown="{{{{keyPanel}}}}" '
         f'style="flex: none; position: relative; z-index: 5; width: 9px; margin: 0 -4px; cursor: col-resize; touch-action: none; display: flex; align-items: center; justify-content: center"><span aria-hidden="true" style="position: absolute; top: 0; bottom: 0; left: 4px; width: 1px; background: {LINE}"></span><span aria-hidden="true" style="position: relative; width: 5px; height: 36px; border-radius: 3px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}"></span></div>')
HGRIP = (f'<div role="separator" aria-orientation="horizontal" aria-label="Keyboard height" aria-valuenow="{{{{kh}}}}" aria-valuemin="96" aria-valuemax="260" tabindex="0" data-tip="Drag to resize" onPointerDown="{{{{dragKeys}}}}" onPointerMove="{{{{dragKeys}}}}" onKeyDown="{{{{keyKeys}}}}" '
         f'style="flex: none; position: relative; z-index: 5; height: 13px; margin: -6px 0; cursor: row-resize; touch-action: none; display: flex; align-items: center; justify-content: center"><span aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 6px; height: 1px; background: {LINE}"></span><span aria-hidden="true" style="position: relative; width: 36px; height: 5px; border-radius: 3px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}"></span></div>')

_PANELOLD = '<!--panel-->'
PHKEYSED = f'<button type="button" aria-label="Piano keys" data-tip="Piano keys" aria-pressed="{{{{keysPressed}}}}" onClick="{{{{toggleKeys}}}}" style="{_PB}; color: {{{{keysPh}}}}">{KEYSI24}</button>'
eph4 = (TIP_CSS + PHBAND('Songs.dc.html', PHKEYSED) + ACTS_P
        + '<div class="edlay" style="flex: 1; min-height: 0; display: flex; flex-direction: column">'
        + SCOREAREA(DESK('12px') + PANO(0.95, '16px 16px 16px 12px')) + SHEETP + '</div>' + EDLAY_CSS)

elm4 = (TIP_CSS + EBAR('SongsLaptop.dc.html', 'PlayerLaptop.dc.html') + TOOLBAR_L
        + f'<div data-edgrid style="flex: 1; min-height: 0; display: flex">' + _PANELOLD
        + f'<div style="flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column">'
        + SCOREAREA(DESK('32px') + PANO(1.15, '24px 32px'))
        + f'<sc-if value="{{{{keysOn}}}}" hint-placeholder-val="{{{{true}}}}">{HGRIP}<div style="flex: none">{KEYS("{{kh}}", "kbL", edge=True, ring=False)}</div></sc-if></div></div>')


EYEI22 = SZ(EYEI, 22)
SOLOI = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"></circle><text x="12" y="16.4" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">S</text></svg>'
EXPORTMENU = GROUP(('action', 'Printable PDF (.pdf)', 'closeSheet', INK), ('action', 'MusicXML (.mxl)', 'closeSheet', INK), ('action', 'MusicXML (.musicxml)', 'closeSheet', INK), ('action', 'MIDI (.mid)', 'closeSheet', INK), ('action', 'Audio (.wav)', 'closeSheet', INK), bg=SHEET)
FIELD = lambda label, val: (f'<label style="display: flex; flex-direction: column; gap: 8px"><span style="margin: 0 16px; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: {SOFT}">{label}</span>'
                            f'<input {KB["title"]} value="{val}" placeholder="{label}" style="height: 48px; box-sizing: border-box; padding: 0 16px; border: 0; border-radius: 12px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}; font: inherit; font-size: 16px; color: {INK}; outline: none"></label>')
ED_PICK = GROUP(('action', 'Flute', 'addFlute', INK), ('action', 'Clarinet', 'addClarinet', INK), ('action', 'Voice', 'addVoice', INK), ('action', 'Soprano', 'addSoprano', INK), ('action', 'Alto', 'addAlto', INK), ('action', 'Tenor', 'addTenor', INK), ('action', 'Baritone', 'addBaritone', INK), ('action', 'Bass', 'addBass', INK), ('action', 'Guitar', 'addGuitar', INK), ('action', 'Organ', 'addOrgan', INK), ('action', 'Violin', 'addViolin', INK), ('action', 'Viola', 'addViola', INK), ('action', 'Cello', 'addCello', INK), ('action', 'Staff', 'addStaff', INK), bg=SHEET)
_LAB = lambda t: f'<span style="margin: 0 4px; font-size: 13px; font-weight: 600; color: {SOFT}">{t}</span>'
_IN = lambda label, val, ph, cap='words', ek='next': (f'<label style="min-width: 0; display: flex; flex-direction: column; gap: 6px">{_LAB(label)}'
                              f'<input value="{val}" placeholder="{ph}" autocapitalize="{cap}" enterkeyhint="{ek}" style="height: 44px; box-sizing: border-box; padding: 0 12px; border: 0; border-radius: 10px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}; font: inherit; font-size: 16px; color: {INK}"></label>')
_TXT = lambda label, ph: (f'<label style="display: flex; flex-direction: column; gap: 6px">{_LAB(label)}'
                          f'<textarea rows="3" placeholder="{ph}" autocapitalize="sentences" style="box-sizing: border-box; padding: 10px 12px; border: 0; border-radius: 10px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}; font: inherit; font-size: 16px; color: {INK}; resize: vertical"></textarea></label>')
def _CRED(two):
    return (_IN('Title', 'Amazing Grace', 'Title') + _IN('Subtitle', '', 'Subtitle')
            + f'<div style="display: grid; grid-template-columns: repeat({2 if two else 1}, minmax(0, 1fr)); gap: 16px 24px">' + _IN('Lyricist', 'John Newton', 'Lyricist') + _IN('Composer', 'New Britain (American folk tune)', 'Composer') + '</div>'
            + _IN('Arranger', 'Ana Popescu', 'Arranger') + _TXT('Licence text', 'Public domain')
            + ('' if two else f'<div style="display: flex; justify-content: flex-end">{BTN("Save", "closeSheet", h=44, grow=False)}</div>'))
CREDDLG = lambda: ('<sc-if value="{{creditsOn}}" hint-placeholder-val="{{false}}">' + DIALOGBOX(
    '<h2 style="margin: 0; font-size: 17px; font-weight: 600">Credits</h2>' + f'<div style="display: flex; flex-direction: column; gap: 16px">{_CRED(True)}</div>'
    + DLGFOOT('closeSheet', 'closeSheet'), 640, 'closeSheet', 'Credits') + '</sc-if>')
ED_CREDITS = _CRED(False)
_LROW = lambda k, v: f'<div style="min-height: 48px; display: flex; align-items: center; justify-content: space-between; gap: 16px; box-shadow: inset 0 1px 0 {FILL}"><span style="font-size: 15px">{k}</span><span style="font-size: 15px; color: {SOFT}; font-variant-numeric: tabular-nums">{v}</span></div>'
PANEL_SONG = _PHEAD('Versions') + f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 12px 16px 24px; display: flex; flex-direction: column">{VERPANEL()}</div>'
RAIL = (f'<nav aria-label="Panels" style="flex: none; width: 76px; padding: 0 0 12px; box-shadow: inset -1px 0 0 {LINE}; display: flex; flex-direction: column; gap: 4px">'
        f'<div role="tablist" aria-orientation="vertical" aria-label="Panels" onKeyDown="{{{{railKeys}}}}" style="display: flex; flex-direction: column; gap: 4px">'
        + _RAILBTN('Versions', LAYERSI, 'Song', 'Versions') + _RAILBTN('View', VIEWI, 'View', 'View') + _RAILBTN('Notation', NOTATIONI, 'Not', 'Notation') + _RAILBTN('Instruments', INSTI, 'Inst', 'Instruments') + _RAILBTN('Layout', LAYOUTI, 'Lay', 'Layout') + _RAILBTN('Audio', AUDIOI, 'Aud', 'Audio') + '</div>'
        + '<span style="flex: 1"></span>' + _RAILBTN('Search', SEARCHI, 'Srch', 'Search for an act · ⌘K', 'openSearch') + _RAILBTN('Shortcuts', KBDI, 'Keys', 'Shortcuts · ?', 'openKeys') + '</nav>')
_PBODY = lambda inner, gap=16: f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: {gap}px">{inner}</div>'
_IROW = lambda name, k, b=40, glyph=KEYSI: (f'<div style="display: flex; align-items: center; gap: 4px"><span aria-hidden="true" style="flex: none; width: 20px; color: {SOFT}; display: flex; justify-content: center; cursor: grab">{GRIPI}</span>'
                         f'<div style="flex: 1; min-width: 0; min-height: 48px; padding: 0 4px 0 12px; border-radius: 12px; background: {FILL}; display: flex; align-items: center; gap: 8px"><span aria-hidden="true" style="flex: none; display: flex">{glyph}</span><span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600">{name}</span>'
                         f'<button type="button" aria-label="Solo {name}" data-tip="Solo" aria-pressed="{{{{solo{k}On}}}}" onClick="{{{{toggleSolo{k}}}}}" style="width: {b}px; height: {b}px; border: 0; border-radius: {b // 2}px; background: {{{{solo{k}Bg}}}}; color: {{{{solo{k}Fg}}}}; display: flex; align-items: center; justify-content: center">{SOLOI}</button>'
                         f'<button type="button" aria-label="Show {name}" data-tip="Show" aria-pressed="{{{{show{k}On}}}}" onClick="{{{{toggleShow{k}}}}}" style="width: {b}px; height: {b}px; border: 0; border-radius: {b // 2}px; background: transparent; color: {{{{show{k}Fg}}}}; display: flex; align-items: center; justify-content: center"><sc-if value="{{{{show{k}On}}}}" hint-placeholder-val="{{{{true}}}}">{EYEI22}</sc-if><sc-if value="{{{{show{k}Off}}}}" hint-placeholder-val="{{{{false}}}}">{SZ(EYEOFFI, 22)}</sc-if></button></div>'
                         f'<button type="button" aria-label="{name}: more" data-tip="More" style="flex: none; width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center">{MORE}</button></div>')
INSTBODY = lambda b=40: (
                  f'<div style="display: flex; flex-direction: column; gap: 8px">' + _IROW('Voice', 'V', b, SZ(MICI, 22)) + _IROW('Piano', 'P', b) + _PIF('addedOn', _IROW('{{addedN}}', 'A', b, SZ(MUSICI, 22))) + '</div>'
                  + f'<button type="button" onClick="{{{{addInst}}}}" style="align-self: flex-start; height: 44px; margin-left: 24px; padding: 0 14px; border: 0; border-radius: 22px; background: transparent; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 8px; cursor: pointer">{STEP_PLUS}New instrument</button>')
PANEL_INST = (_PIF('notPick', _PHEAD('Instruments') + _PBODY(INSTBODY()), 'true')
              + _PIF('pickInstOn', f'<header style="flex: none; height: 64px; box-sizing: border-box; padding: 0 16px 0 8px; display: flex; align-items: center; gap: 4px; box-shadow: inset 0 -1px 0 {LINE}"><button type="button" onClick="{{{{backInst}}}}" aria-label="Back to Instruments" data-tip="Back" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center">{CHEV_L}</button><h2 style="margin: 0; font-size: 17px; font-weight: 600">New instrument</h2></header>' + _PBODY(ED_PICK)))
_LSEC = lambda name, val, body: (f'<details style="box-shadow: inset 0 -1px 0 {LINE}"><summary style="list-style: none; min-height: 48px; display: flex; align-items: center; gap: 12px; cursor: pointer">'
                                 f'<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600">{name}</span><span style="font-size: 14px; color: {SOFT}; white-space: nowrap">{val}</span><span style="color: {SOFT}; display: flex">{CHEV_D}</span></summary>'
                                 f'<div style="padding: 0 0 12px; display: flex; flex-direction: column">{body}</div></details>')
LAY_BODY = (
    _LSEC('Pages', 'A4', _LROW('Size', 'A4') + _LROW('Orientation', 'Portrait') + _LROW('Margins', '17.2 mm') + _LROW('Page numbers', 'From page 2'))
    + _LSEC('Staves', '7 mm', _LROW('Staff size', '7 mm') + _LROW('Between staves', '8 spaces') + _LROW('Between systems', '12 spaces'))
    + _LSEC('Hide empty staves', 'Never', _LROW('Hide', 'Never'))
    + _LSEC('Staff names', 'Full, then short', _LROW('First system', 'Full') + _LROW('Later systems', 'Short'))
    + _LSEC('Note spacing', 'Normal', _LROW('Spacing', 'Normal') + _LROW('Stretch last line', 'Past half full'))
    + _LSEC('Bar numbers', 'Each line', _LROW('Show', 'At each line’s start') + _LROW('Pickup', 'Not counted'))
    + _LSEC('Chord symbols', 'G7, Cmaj7', _LROW('Major seventh', 'maj7') + _LROW('Minor', 'm') + _LROW('Diminished', 'dim'))
    + _LSEC('Text styles', 'Iowan Old Style', _LROW('Title', 'Iowan Old Style, 30') + _LROW('Credits', 'Iowan Old Style, 13') + _LROW('Words', 'Iowan Old Style, 13'))
    + f'<div style="padding-top: 16px; display: flex; gap: 8px">{BTN("Use for new songs", kind="quiet", h=44)}{BTN("Reset", kind="quiet", h=44, grow=False)}</div>')
PANEL_LAY = _PHEAD('Layout') + _PBODY(LAY_BODY, 0)
PANEL_AUD = _PHEAD('Audio') + f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 12px 16px 24px; display: flex; flex-direction: column">{AUDPANEL()}</div>'
PANEL_VIEW = _PHEAD('View') + VIEWPANEL(links=True)
PANEL_NOT = ACCBODY.replace('{0}', _PHEAD('Notation') + f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 12px 16px 24px; display: flex; flex-direction: column; gap: 20px">{ACCPANEL()}{ED_SECTIONS()}</div>')
SEARCHCARD = SEARCHCARD_F(((UNDO, 'Undo', '⌘Z'), (REDO, 'Redo', '⇧⌘Z'), (COPYI, 'Copy', '⌘C'), (PASTEI, 'Paste', '⌘V'), (LAYOUTI, 'Layout', '')))
KEYSCARD = KEYSCARD_F(((('Playback', (('Play or stop', 'Space'), ('Go to start', '⌃Space'), ('Loop', 'L'))), ('Notes', (('Note input', 'N'), ('Whole to sixteenth', '7 6 5 4 3'), ('Rest', '0'), ('Dot', '.'), ('Tie', ','), ('Sharp, flat, natural', '+ − =')))),
                       (('Editing', (('Undo', '⌘Z'), ('Redo', '⇧⌘Z'), ('Copy, cut, paste', '⌘C ⌘X ⌘V'), ('Delete', '⌫'), ('Next or previous bar', '⌘→ ⌘←'), ('Go to bar', '⌘G'), ('Add a bar', '⌥Enter'))),),
                       (('View', (('Practice or Edit', 'P E'), ('Piano keys', 'K'), ('Transpose', 'T'), ('Zoom in or out', '⌘+ ⌘−'), ('Actual size', '⌘0'), ('Fold the panel', '⌘\\'), ('Search', '⌘K'), ('Print', '⌘P'), ('Shortcuts', '?'))),)), 960)
import re as _re
_NOTES = _re.search(r'const NOTES = (\[.*?\]);', open('/home/user/piano-trainer/design/canvas/player/base/PlayerApp.dc.html').read()).group(1)
ED4 = ED4.replace('    return { ...common(st, set),', "    const EDNOTES = " + _NOTES + "; const edN = st.edPos ?? 0, edOn = st.edPlaying || edN > 0;"
                  " const edLit = edOn ? Object.fromEntries((EDNOTES[(2 + Math.floor(edN / 3)) * 3 + edN % 3] || []).map(([m, h]) => [m, [h === 'r' ? '#D9785F' : '#9C86D0', '']])) : { 67: ['#85B8DC', ''] };\n"
                  "    return { ...common(st, set),", 1)
ED4 = ED4.replace('    return { ...common(st, set),', "    return { ...common(st, set), " + EDPLAYHEAD_KEYS + ' ' + HDRKEYS('st', 'set', lambda m: 'toast: ' + m, "() => { clearInterval(window.__edT); if (st.edPlaying) { set({ edPlaying: false, hdPop: null, toast: 'Stopped' }); return; } let n = st.edPos ?? 0; set({ edPlaying: true, hdPop: null, toast: n ? 'Playing from bar ' + (3 + Math.floor(n / 3)) : 'Playing from bar 3' }); window.__edT = setInterval(() => { n += 1; if (window.__edLoop && n >= 3) n = 0; if (n >= 30) { clearInterval(window.__edT); set({ edPlaying: false, edPos: 0 }); return; } set({ edPos: n }); " + PHFOLLOW + " }, 750); }", 'st.edPlaying', "() => { window.__edLoop = !st.edLoop; set({ edLoop: !st.edLoop, hdPop: null, toast: st.edLoop ? 'Loop off' : 'Looping bar 3' }); }", 'st.edLoop', "st.edLoop ? 'Stop looping' : 'Loop the selection'", [('V', 'Voice'), ('P', 'Piano')]) + " " + HISTKEYS('st', 'set', lambda m: 'toast: ' + m, HIST="(st.hist ?? [{ id: 'h5', t: 'Today at 13:42', what: ['+4 notes'], bars: [5, 6] }, { id: 'h4', t: '7 Nov 2026, 15:11', what: ['Pattern in bars 9–12'], bars: [9, 10, 11, 12] }, { id: 'h3', t: '4 Nov 2026, 17:16', what: ['+49 notes', '−37 notes'], bars: [1, 2, 3, 4, 9, 10, 11, 12] }, { id: 'h2', t: '3 Nov 2026, 17:45', what: ['Created'], bars: [] }])", restore="(h) => ({})") + "", 1)
ED4 = ED4.replace('    return { ...common(st, set),', '    return { ...common(st, set), ' + FOLDKEYS('st', 'set', ['Ver', 'Acc', 'View', 'Opts', 'Room', 'Tune', 'Vol', 'Parts']) + ' ' + "viewCards: [['sheet', 'Sheet'], ['diagrams', 'Diagrams'], ['grid', 'Grid'], ['lyrics', 'Lyrics']].map(([id, label]) => { const here = id === 'sheet'; return { label, on: here ? 'true' : 'false', ring: here ? 'inset 0 0 0 2px #332921' : 'inset 0 0 0 1px #DAD1C8', fw: here ? 600 : 500, isSheet: id === 'sheet', isDia: id === 'diagrams', isGrid: id === 'grid', isLyr: id === 'lyrics', isHere: here, isAway: !here, href: 'EditorLaptop' + label + '.dc.html', pick: () => {} }; }), viewName: 'Sheet', isSheet: true, isDiagrams: false, isGrid: false, isLyrics: false, showChips: [['chords', 'Chord symbols', true], ['positions', 'Chord positions', false], ['lyrics', 'Lyrics', true], ['fingers', 'Finger numbers', false], ['names', 'Note names', false], ['annotations', 'Your annotations', true], ['range', 'Notes out of range', true]].map(([id, name, d]) => { const on = (st.show ?? {})[id] ?? d; return { name, on: on ? 'true' : 'false', track: on ? '#44684A' : '#DAD1C8', knob: on ? 22 : 2, sep: id === 'chords' ? '0' : '1px solid #DAD1C8', pick: () => set({ show: { ...(st.show ?? {}), [id]: !on } }) }; }), hasHear: true, hearChips: [['hear', 'Play notes while editing', true], ['chord', 'Play the whole chord', false]].map(([id, name, d]) => { const on = (st.hear ?? {})[id] ?? d; return { name, on: on ? 'true' : 'false', track: on ? '#44684A' : '#DAD1C8', knob: on ? 22 : 2, sep: id === 'hear' ? '0' : '1px solid #DAD1C8', pick: () => set({ hear: { ...(st.hear ?? {}), [id]: !on } }) }; }), " + SELFROM('st', 'set', 'selLayout', "[['page', 'Page'], ['pano', 'Panorama']].map(([id, name]) => ({ name, on: (st.view ?? VIEW0) === id ? 'true' : 'false', pick: () => set({ view: id }) }))") + ' ', 1)
ED4 = ED4.replace('    return { ...common(st, set),', PATCONSTS + ACCJS + '    return { ...common(st, set), ' + ACCKEYS + ' ' + PATIIFE + ',', 1)
ED4 = ED4.replace('    return { ...common(st, set),', '    return { ...common(st, set), ' + SONGMENU_KEYS('st', 'set', lambda m, u: 'toast: ' + m + (" + ' · Undo'" if u else ''), close_others=', sheet: null'), 1)
ED4 = ED4.replace("moreOn: ['more', 'export'].includes(st.sheet),", "moreOn: ['more', 'export'].includes(st.sheet), creditsOn: st.sheet === 'credits', layoutOn: st.sheet === 'layout', openLayout: () => set({ sheet: 'layout' }), instOn: st.sheet === 'inst', openCredits: () => set({ sheet: 'credits' }), openInst: () => set({ sheet: 'inst' }), "
                  + "".join(f"solo{k}On: st.solo === '{n}', toggleSolo{k}: () => set({{ solo: st.solo === '{n}' ? null : '{n}' }}), solo{k}Bg: st.solo === '{n}' ? '#332921' : 'transparent', solo{k}Fg: st.solo === '{n}' ? '#FEFDFB' : '#332921', show{k}On: !(st.hide || []).includes('{n}'), toggleShow{k}: () => set({{ hide: (st.hide || []).includes('{n}') ? (st.hide || []).filter((x) => x !== '{n}') : [...(st.hide || []), '{n}'] }}), show{k}Off: (st.hide || []).includes('{n}'), show{k}Fg: (st.hide || []).includes('{n}') ? '#685E56' : '#332921', " for k, n in (('P', 'Piano'), ('V', 'Voice'), ('A', 'Added'))) + "addedOn: !!st.added, addedN: st.added || '', addedS: { Cello: 'Bass staff', Organ: 'Treble, bass and pedal staves', Viola: 'Alto staff' }[st.added] || 'Treble staff', addInst: () => set({ sheet: 'pickInst' }), pickInstOn: st.sheet === 'pickInst', " + "".join(f"add{n}: () => set({{ added: '{n}', sheet: 'inst' }}), " for n in ['Violin', 'Viola', 'Cello', 'Flute', 'Clarinet', 'Guitar', 'Organ']), 1)

_CREDRE = re.compile(r'(<h2 style="margin: 0; text-align: center; font-family: [^"]*; font-size: 30px[^>]*>Amazing Grace</h2><div style="margin: \d+px 0 0;.*?</span></div>)', re.S)
def CREDBTN(h):
    out, n = _CREDRE.subn(lambda m: '<button type="button" onClick="{{openCredits}}" aria-label="Title and credits" data-tip="Edit the title and credits" style="display: block; width: calc(100% + 16px); margin: -4px -8px; padding: 4px 8px; border: 0; border-radius: 12px; background: transparent; font: inherit; color: inherit; text-align: inherit; cursor: text">' + m.group(1) + '</button>', h)
    if not n: raise SystemExit('CREDBTN: the printed title no longer matches; Credits would be unreachable')
    return out
def full_laptop(fname, title, main, js_, pops=''):
    html = HEAD % title + LAPFRAME_TOP + f"""<div style="position: absolute; left: 217.7px; top: 124.6px; width: 1710px; height: 904px; overflow: hidden; border-radius: 0 0 16px 16px; box-shadow: 0 20px 60px rgba(0,0,0,0.35); background: {PAGE}; color: {INK}; font-family: {FONT}; display: flex; flex-direction: column">
{main}
{pops}
</div>
<img src="{LAPTOP_FRAME}" alt="" aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 2143px; height: 1299px; pointer-events: none">
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":2143,"height":1299}}}}'>
{PRE}
{js_}
</script>
</body>
</html>
"""
    open(OUT + fname + '.dc.html', 'w').write(html)

_MH = 'calc(100% - 124px)'
PH_PLACES = (('Song', 'Song', '{{verName}}', f'<div style="display: flex; flex-direction: column">{VERPANEL()}</div>', None),
             ('View', 'View', '{{viewName}}', VIEWPANEL(links=True, inset=False), None),
             ('Tr', 'Transpose', '{{hdKeyL}}', '', 'phTrGo'), ('Inst', 'Instruments', '2', '', 'openInst'),
             ('Lay', 'Layout', 'A4', '', 'openLayout'), ('Cred', 'Credits', '', '', 'openCredits'))
PHLAYERS = lambda saved, rows=(), foot='', edit_href='Editor.dc.html', loss=(), pub=(): (PHMENU(PH_PLACES, 'Recordings.dc.html', PHMODE('edit', 'Player.dc.html', edit_href), head=saved, rows=(('Hist', 'Version history', '{{histAgoV}}', 'phHist'),) + tuple(rows), foot=foot, loss=loss, pub=pub, inst='openInst', song=(('Tr', 'Transpose', '{{hdKeyL}}', 'phTrGo'), ('Midi', 'MIDI keyboard', '{{selMidiV}}', 'phMidiGo'), ('Cred', 'Credits', '', 'openCredits'))) + PHHIST() + HDRPOPS(False, 0, 0, 0, phone=True) + THINGPAGE('creditsOn', 'phToMenu', 'Credits', ED_CREDITS, False)
                          + FSHEET('instOn', 'Instruments', INSTBODY(44), back='phToMenu') + FSHEET('pickInstOn', 'New instrument', ED_PICK, back='openInst')
                          + FSHEET('layoutOn', 'Layout', LAY_BODY, back='phToMenu'))
PHEDKEYS = ("phMenu: () => set({ sheet: st.sheet === 'more' ? null : 'more', hdPop: null, sm: false, exp: false }), phMenuOn: st.sheet === 'more', phMenuX: st.sheet === 'more' ? 'true' : 'false', "
            "phMenuFg: st.sheet === 'more' ? '#A8551F' : '#332921', phClose: () => set({ sheet: null }), phSongOn: st.sheet === 'song', phSong: () => set({ sheet: 'song' }), phViewOn: st.sheet === 'view', phView: () => set({ sheet: st.sheet === 'view' ? null : 'view', hdPop: null }), phExpOn: st.sheet === 'phexp', phExp: () => set({ sheet: 'phexp' }), phHist: () => set({ sheet: null, hist_on: true, histSel: null, hdPop: null }), phViewX: st.sheet === 'view' ? 'true' : 'false', phViewFg: st.sheet === 'view' ? '#A8551F' : '#332921', phHistBack: () => set({ hist_on: false, sheet: 'more' }), "
            + PARTKEYS('st', 'set', [('V', 'Voice'), ('P', 'Piano')]) + " "
            + PHACTS('set', 'sheet: null', lambda m, u: 'toast: ' + m + (" + ' · Undo'" if u else ''), "sheet: 'more'"))
PHJS = lambda j: (j.replace("const M = 'music'", "const VIEW0 = 'pano', FIT = 378 / 794; const M = 'music'", 1).replace("moreOn: ['more', 'export'].includes(st.sheet),", "moreOn: st.sheet === 'more', " + PHEDKEYS, 1)
                   .replace("href: 'EditorLaptop' + label + '.dc.html', pick", "href: 'Editor' + label + '.dc.html', pick", 1))
def VERPAGE(h, ph=False):
    n = 0
    pia = (lambda a, b: '<sc-if value="{{pianoShown}}" hint-placeholder-val="{{true}}">' + a + '</sc-if><sc-if value="{{pianoHidden}}" hint-placeholder-val="{{false}}">' + b + '</sc-if>') if ph else (lambda a, b: a)
    for a, b in ((A4PAGE(head=True), A4PAGE(piano=False, head=True)), (A4PAGE(sel=None), A4PAGE(sel=None, piano=False))) + tuple(
            (PANOSC(sc),
             PANOSC(sc, False)) for sc in (0.95, 1.15)):
        n += h.count(a); h = h.replace(a, '<sc-if value="{{isPiano}}" hint-placeholder-val="{{true}}">' + pia(a, b) + '</sc-if><sc-if value="{{isLead}}" hint-placeholder-val="{{false}}">' + b + '</sc-if>')
    assert n
    return h
eph4, elm4 = VERPAGE(eph4, ph=True), VERPAGE(elm4)
phone('Editor', 'Score editor, phone', SHOWSTATES() + eph4, PHJS(ED4), PHLAYERS(ED_SAVED), bar=SHEET)
GOTO_FIELD = '<div style="display: flex; align-items: center; gap: 12px"><input value="9" aria-label="Bar" type="text" inputmode="numeric" enterkeyhint="go" style="width: 96px; height: 48px; box-sizing: border-box; padding: 0 16px; border: 0; border-radius: 12px; background: #FEFDFB; box-shadow: 0 0 0 2px #332921; font: inherit; font-size: 17px; font-variant-numeric: tabular-nums; color: #332921; outline: none"><span style="font-size: 15px; color: #685E56; font-variant-numeric: tabular-nums">of 16</span></div>'
ED4L = ED4.replace("['The menu open', st.sheet === 'more', { sheet: 'more' }, { sheet: null }]]", "['The menu open', st.sheet === 'more', { sheet: 'more' }, { sheet: null }], ['Go to bar (⌘G)', st.sheet === 'goto', { sheet: 'goto' }, { sheet: null }]]").replace("moreOn: ['more', 'export'].includes(st.sheet),", "moreOn: ['more', 'export'].includes(st.sheet), gotoOn: st.sheet === 'goto',", 1)
_PANEL = (RAIL + f'<sc-if value="{{{{palOn}}}}" hint-placeholder-val="{{{{true}}}}"><aside aria-label="{{{{panelL}}}}" role="tabpanel" data-strip style="flex: none; width: {{{{pw}}}}px; min-height: 0; display: flex; flex-direction: column; background: {SHEET}">'
          + _PIF('railSongOn', PANEL_SONG) + _PIF('railViewOn', PANEL_VIEW) + _PIF('railNotOn', PANEL_NOT, 'true') + _PIF('railInstOn', PANEL_INST) + _PIF('railLayOn', PANEL_LAY) + _PIF('railAudOn', PANEL_AUD) + f'</aside>{VGRIP}</sc-if>')
PREVIEW = (f'<div class="nos" style="flex: 1; min-height: 0; overflow: auto; position: relative; background: {FILL}; display: flex; flex-direction: column; align-items: center; padding: 16px 32px 48px">'
           f'<p style="margin: 0 0 24px; font-size: 14px; font-weight: 600; color: {SOFT}">Preview of your score</p>'
           f'<div style="position: absolute; top: 12px; right: 24px; display: flex; border-radius: 12px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}">' + TBTN('Zoom in', ZINI, 'zoomIn', 'Zoom in · ⌘+') + TBTN('Zoom out', ZOUTI, 'zoomOut', 'Zoom out · ⌘−') + '</div>'
           f'<div style="zoom: 0.75">{A4PAGE(sel=None)}</div></div>')
PREVIEW = VERPAGE(PREVIEW)
elm4 = (elm4.replace(TOOLBAR_L, f'<sc-if value="{{{{notLayView}}}}" hint-placeholder-val="{{{{true}}}}">{TOOLBAR_L}</sc-if>', 1)
        .replace(_PANELOLD, _PANEL, 1)
        .replace(f'<div style="flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column">', f'<sc-if value="{{{{layView}}}}" hint-placeholder-val="{{{{false}}}}">{PREVIEW}</sc-if><sc-if value="{{{{notLayView}}}}" hint-placeholder-val="{{{{true}}}}"><div style="flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column">', 1)
        .replace('</sc-if></div></div>', '</sc-if></div></sc-if></div>', 1))
LAPLAYERS = lambda sfx: (RENAMEDLG() + HISTVIEW() + HDRPOPS(False, 294, 470, 576)
                                     + POPOVER('exportOn', 'Export', EXPORTMENU, 'left: 400px; top: 300px', 300) + SEARCHCARD + KEYSCARD + CREDDLG())
full_laptop('EditorLaptop', 'Score editor, laptop', SHOWSTATES() + CREDBTN(elm4), ED4L.replace("const M = 'music'", "const VIEW0 = 'page', FIT = (pal, pw) => (pal ? 1710 - 76 - pw - 76 : 1710 - 76 - 64) / 794; const M = 'music'", 1), LAPLAYERS('Laptop.dc.html') + POPOVER('gotoOn', 'Go to bar', GOTO_FIELD, 'left: 665px; top: 76px; transform: translateX(-50%)', 260) )
print('r44 editor ok')
