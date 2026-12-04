# Sibelius 26.8 — Bundled libraries

This file lists every manuscript paper, score starter template, house style, arrange style, idea, worksheet, texture and syllabification dictionary that ships with Sibelius 26.8. Each list has one row per item.

| Library | Count | Where | What was decoded | JSON |
|---|---|---|---|---|
| Manuscript Papers | 76 | `Resources/<lang>.lproj/Manuscript Paper/**.sib` | names, folders, ru names (exact). Contents are encrypted | `manuscript-papers.json` |
| Score Starter Templates | 43 files, 41 listed | `Components/Score Starter Templates/GSID_*.sib` + `Components/QuickStart Content/PersistentData/QuickStartPersistentData_<lang>.xml` | genre, style, instruments, key, tempo, time signature (exact, from the XML) | `score-starter-templates.json` |
| House Styles | 22 | `Resources/<lang>.lproj/House Styles/*.lib` | names; type and fonts taken from the name + manual. .lib is encrypted | `house-styles.json` |
| Arrange Styles | 149 | `Resources/<lang>.lproj/Arrange Styles/*.sar` | **fully decoded** (exact): names en+ru, descriptions, sections, instruments, doublings | `arrange-styles.json` |
| Ideas | 226 database files | `Resources/<lang>.lproj/Ideas/db*.ideas` | encrypted. Genres and tags come from the manual | `misc-libraries.json` |
| Worksheet Creator | 1733 worksheets + 27 templates = 1760 .sib | `Components/Worksheet Creator/` | **index fully decoded** (exact): 1726 worksheets in a category tree | `worksheets.json` |
| Textures | 66 | `Components/Textures/*.bmp` | names (exact) | `misc-libraries.json` |
| Syllabification dictionaries | 8 | `Components/Syllabification Dictionaries/*.ssd` | header fields, rule sections, rule counts (exact) | `misc-libraries.json` |
| Chord symbols | 767 types | `Components/Chord Symbols/` | fully decoded | see `CHORD_SYMBOLS.md` |
| Instruments | 725 | embedded in `MacOS/Sibelius` | fully decoded | see `INSTRUMENTS.md` |

## File formats found (static inspection)
| Format | Magic / structure | Decoded? | Confidence |
|---|---|---|---|
| .sib (scores, manuscript papers, templates, worksheets), .ideas, .lib | 0x0F + "SIBELIUS" + version byte (manuscript papers 0x40; ideas 0x2D), then an offset table; the body is ~8 bits/byte, with no zlib stream | no | exact header; body encrypted (see data-model/DATA_MODEL.md) |
| .sar (arrange style), .sww (worksheet index) | Qt-style key/value tree, big-endian: 12-byte header, uint32 root count, then records of the form *keyItem, valueItem, uint32 childCount*. An item is flag 0x00 + QString (UTF-16BE, uint32 byte length); the string is added to a shared table unless empty. Flag 0x01 + uint32 is a reference into that table | **yes**, with a Node parser | structure inferred, verified by every file parsing to the end. 6 en .sar files declare 3–6 fewer sections than they contain (the parser reads the rest) |
| .ssd (syllabification) | plain-text rules: `[Header: value]` lines, `[Section]` blocks, `pattern: value // comment` rules. UTF-8 or UTF-16LE | yes | exact |
| QuickStart XML | plain XML | yes | exact |

# Manuscript Papers (76)
Category descriptions are from Reference p.81–82. The ru names are the exact file names in `ru.lproj`; their pairing with the English names is **inferred** from meaning. **Instrument contents are not documented and not decodable**: the .sib files are encrypted. The "What it contains" column is inferred from the name.

| # | Category (folder) | Name (en, exact) | Name (ru, exact file name) | Bytes | What it contains (inferred from name) |
|---|---|---|---|---|---|
| 1 | (top level) | Bass staff | Нотоносец с басовым ключом | 41124 | Common (top level): basic templates |
| 2 | (top level) | Blank | Пустой документ | 83079 | Common (top level): basic templates |
| 3 | (top level) | Lead sheet | Lead sheet | 40660 | Common (top level): basic templates |
| 4 | (top level) | Piano | Piano | 84877 | Common (top level): basic templates |
| 5 | (top level) | Treble staff | Нотоносцы со скрипичным ключом | 41118 | Common (top level): basic templates |
| 6 | Band | Brass band | Духовой ансамбль | 90705 | brass band, concert band, school bands |
| 7 | Band | Concert band | Концертный ансамбль | 104081 | brass band, concert band, school bands |
| 8 | Band | Concert band, small | Концертный ансамбль, небольшой | 97555 | brass band, concert band, school bands |
| 9 | Band | School band 6-8 | Школьный оркестр 6-8 | 90314 | brass band, concert band, school bands |
| 10 | Band | School band 9-12 | Школьный оркестр 9-12 | 94271 | brass band, concert band, school bands |
| 11 | Band | School band K-5 | Школьный оркестр К-5 | 87044 | brass band, concert band, school bands |
| 12 | Chamber Groups | Brass choir | Группа медных духовых | 87431 | brass, wind and string trio/quartet/quintet |
| 13 | Chamber Groups | Brass quartet | Духовой квартет | 85461 | brass, wind and string trio/quartet/quintet |
| 14 | Chamber Groups | Brass quintet | Духовой квинтет | 86413 | brass, wind and string trio/quartet/quintet |
| 15 | Chamber Groups | Brass trio | Духовое трио | 85493 | brass, wind and string trio/quartet/quintet |
| 16 | Chamber Groups | Saxophone quartet | Саксофонный квартет | 85515 | brass, wind and string trio/quartet/quintet |
| 17 | Chamber Groups | String quartet | Струнный квартет | 85402 | brass, wind and string trio/quartet/quintet |
| 18 | Chamber Groups | String trio | Струнное трио | 85207 | brass, wind and string trio/quartet/quintet |
| 19 | Chamber Groups | Wind quartet | Квартет деревянных духовых | 85580 | brass, wind and string trio/quartet/quintet |
| 20 | Chamber Groups | Wind quintet | Квинтет деревянных духовых | 85510 | brass, wind and string trio/quartet/quintet |
| 21 | Chamber Groups | Woodwind choir | Группа деревянных духовых | 87577 | brass, wind and string trio/quartet/quintet |
| 22 | Chamber Groups | Woodwind trio | Трио деревянных духовых | 85407 | brass, wind and string trio/quartet/quintet |
| 23 | Choral and Song | Choir barbershop | Хор «барбершоп» | 85166 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 24 | Choral and Song | Choir reduction | Сокращенный состав хора | 85175 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 25 | Choral and Song | Choir reduction + organ | Сокращенный состав хора + орган | 85501 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 26 | Choral and Song | Choir SATB | Хор SATB | 85157 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 27 | Choral and Song | Choir SATB + organ | Хор SATB + орган | 85585 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 28 | Choral and Song | Choir SATB + piano | Хор SATB + фортепиано | 85581 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 29 | Choral and Song | Choir SSA | Хор SSA | 85170 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 30 | Choral and Song | Choir SSA + piano | Хор SSA + фортепиано | 85216 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 31 | Choral and Song | Choir TTBB | Хор TTBB | 85060 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 32 | Choral and Song | Choir TTBB + piano | Хор TTBB + фортепиано | 85508 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 33 | Choral and Song | Hymn | Гимн | 84688 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 34 | Choral and Song | Voice + keyboard | Голос + клавишные | 84923 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 35 | Choral and Song | Voice, Guitar, Piano | Voice, Guitar, Piano | 84877 | choirs (reduction = closed score on two staves), with organ/piano, Voice + keyboard |
| 36 | Handbells | Handbells (1 staff) | Колокольчики (1 нотоносец) | 41101 | handbells on one or two staves |
| 37 | Handbells | Handbells (2 staves) | Колокольчики (2 нотоносца) | 35856 | handbells on one or two staves |
| 38 | Jazz | Big band | Биг-бенд | 88555 | jazz templates using handwritten house styles |
| 39 | Jazz | Chamber Jazz Septet | Chamber Jazz Septet | 43956 | jazz templates using handwritten house styles |
| 40 | Jazz | Jazz combo, 2 horns | Джазовый ансабль, 2 трубы | 43509 | jazz templates using handwritten house styles |
| 41 | Jazz | Jazz combo, 3 horns | Джазовый ансабль, 3 трубы | 43931 | jazz templates using handwritten house styles |
| 42 | Jazz | Jazz combo, 4 horns | Джазовый ансабль, 4 трубы | 44284 | jazz templates using handwritten house styles |
| 43 | Jazz | Jazz quartet | Джазовый квартет | 42546 | jazz templates using handwritten house styles |
| 44 | Latin | Mariachi band | Ансамбль мариачи | 86233 | mariachi and salsa bands |
| 45 | Latin | Salsa band | Сальса-ансамбль | 88078 | mariachi and salsa bands |
| 46 | Marching Band and Percussion | Drum corps, battery | Группа ударных | 85648 | drum corps battery/brass, marching and military band |
| 47 | Marching Band and Percussion | Drum corps, brass | Группа ударных, тарелки | 88135 | drum corps battery/brass, marching and military band |
| 48 | Marching Band and Percussion | Drum corps, percussion | Группа ударных, перкуссия | 88833 | drum corps battery/brass, marching and military band |
| 49 | Marching Band and Percussion | Marching band 1 | Брасс-бенд 1 | 91041 | drum corps battery/brass, marching and military band |
| 50 | Marching Band and Percussion | Marching band 2 | Брасс-бенд 2 | 89016 | drum corps battery/brass, marching and military band |
| 51 | Marching Band and Percussion | Military band | Военный оркестр | 93771 | drum corps battery/brass, marching and military band |
| 52 | Marching Band and Percussion | Percussion corps 1 | Группа ударных 1 | 88023 | drum corps battery/brass, marching and military band |
| 53 | Marching Band and Percussion | Percussion corps 2 | Группа ударных 2 | 88531 | drum corps battery/brass, marching and military band |
| 54 | Orchestral | Orchestra, Classical | Классический оркестр | 87775 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 55 | Orchestral | Orchestra, concert | Концертный оркестр | 91355 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 56 | Orchestral | Orchestra, film | Кинематографический оркестр | 91298 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 57 | Orchestral | Orchestra, modern | Современный оркестр | 94093 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 58 | Orchestral | Orchestra, Romantic | Романтический оркестр | 91553 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 59 | Orchestral | String orchestra | Струнный оркестр | 85575 | Classical, Romantic, modern, concert, string and film orchestras (film designed by Alf and Kyle Clausen) |
| 60 | Orff Instruments | Orff body percussion | Ударные Орфа | 41943 | Orff classroom groups |
| 61 | Orff Instruments | Orff classroom 1 | Класс Орфа 1 | 43305 | Orff classroom groups |
| 62 | Orff Instruments | Orff classroom 2 | Класс Орфа 2 | 42797 | Orff classroom groups |
| 63 | Rock and Pop | Pop group | Поп-группа | 42995 | guitar-driven pop groups and R & B bands |
| 64 | Rock and Pop | R & B band | Ансамбль R&B | 44643 | guitar-driven pop groups and R & B bands |
| 65 | Solo Instruments | Accordion | Accordion | 84544 | solo instruments, guitar notation/tab, lute tablature |
| 66 | Solo Instruments | Cello | Cello | 84752 | solo instruments, guitar notation/tab, lute tablature |
| 67 | Solo Instruments | Cowbell | Cowbell | 40551 | solo instruments, guitar notation/tab, lute tablature |
| 68 | Solo Instruments | Guitar | Гитара | 84988 | solo instruments, guitar notation/tab, lute tablature |
| 69 | Solo Instruments | Guitar + tab | Гитара + табулатура | 41565 | solo instruments, guitar notation/tab, lute tablature |
| 70 | Solo Instruments | Guitar tab | Гитарная табулатура | 41177 | solo instruments, guitar notation/tab, lute tablature |
| 71 | Solo Instruments | Harp | Harp | 84539 | solo instruments, guitar notation/tab, lute tablature |
| 72 | Solo Instruments | Lute tablature | Лютневая табулатура | 85038 | solo instruments, guitar notation/tab, lute tablature |
| 73 | Solo Instruments | Marimba | Marimba | 40785 | solo instruments, guitar notation/tab, lute tablature |
| 74 | Solo Instruments | Organ | Organ | 85530 | solo instruments, guitar notation/tab, lute tablature |
| 75 | Solo Instruments | Ukulele | Ukulele | 40904 | solo instruments, guitar notation/tab, lute tablature |
| 76 | Solo Instruments | Violin | Violin | 84763 | solo instruments, guitar notation/tab, lute tablature |

The manual says Sibelius Ultimate has "more than 60 predefined manuscript papers" (Reference p.81). Sibelius First and Artist get a limited, non-editable set.

# Score Starter Templates (QuickStart > Score Starter, 41 styles in 10 genres)
Source: `QuickStartPersistentData_en.xml` (exact). Two template files on disk are not listed in the XML: GSID_02_03.sib, GSID_04_04.sib. Every style also has an MP3 audio preview (`AudioPreviewID`). The QuickStart XML exists for en, de, es, fr, it and ja; there is no ru version.

| # | Genre | Style | Instruments (staves) | Key | Tempo | Time sig. | File |
|---|---|---|---|---|---|---|---|
| 1 | Choir | A capella voices | Soprano; Alto; Tenor; Bass | G major | 140 bpm | 4/4 | GSID_01_01.sib |
| 2 | Choir | Choir with organ | Choir (a); Choir (b); Organ (a); Organ (b) | F major | 100 bpm | 3/4 | GSID_01_02.sib |
| 3 | Choir | Choir with Piano | Choir (a); Choir (b); Piano (a); Piano (b) | F major | 66 bpm | 6/8 | GSID_01_03.sib |
| 4 | Choir | Female voices | Soprano 1; Soprano 2; Alto | D minor | 100 bpm | 3/4 | GSID_01_04.sib |
| 5 | Blues | Country blues | Vocals; Acoustic Guitar; String Bass; Drum set | G major | 110 bpm | 4/4 | GSID_02_01.sib |
| 6 | Blues | Electric blues (16-bar) | Lead Guitar; Rhythm Guitar; Bass Guitar; Drum set | A major | 186 bpm | 12/8 | GSID_02_02.sib |
| 7 | Blues | Shuffle | Vocals; Organ; Electric Bass; Drum set | A major | Up-tempo shuffle 120 bpm | 4/4 | GSID_02_04.sib |
| 8 | Blues | Solo guitar blues | Acoustic guitar [notation] | E major | Swing eighths 108 bpm | 4/4 | GSID_02_05.sib |
| 9 | Country | Ballad | Voice; Violin; Acoustic guitar [notation]; Bass guitar | D major | Medium ballad 85 bpm | 4/4 | GSID_03_01.sib |
| 10 | Country | Bluegrass | Fiddle; Banjo; Acoustic guitar [notation]; String bass | B major | Quick 140 bpm | 4/4 | GSID_03_02.sib |
| 11 | Country | Electric guitar | Electric guitar [tab]; Bass guitar [notation; Tambourine; Drum set | D major | 120 bpm | 4/4 | GSID_03_03.sib |
| 12 | Country | Country waltz | Vocals; Rhythm guitar [tab]; Bass guitar; Drum set | E major | Gentle swing 126 bpm | 3/4 | GSID_03_04.sib |
| 13 | Latin | Bossa | Vocals; Acoustic guitar [notation]; Electric bass [notation]; Drum set | A major | 120 bpm | 4/4 | GSID_04_01.sib |
| 14 | Latin | Latin jazz | Flute; Trumpet in Bb; Piano (a); Piano (b); Congas; Cabasa; Timbales; String bass; Drum set | F minor | 218 bpm | 4/4 | GSID_04_02.sib |
| 15 | Latin | Piano montuno | Piano (a); Piano (b); Electric bass [notation]; Claves | C minor | Fast 240 bpm | 4/4 | GSID_04_03.sib |
| 16 | Reggae | Organ | Organ (a); Organ (b); Bass guitar [notation]; Drum set | B minor | 85 bpm | 4/4 | GSID_05_01.sib |
| 17 | Reggae | Pop reggae | Synthesizer; Rhythm guitar [notation]; Bass guitar [notation]; Drum set | B minor | 85 bpm | 4/4 | GSID_05_02.sib |
| 18 | Reggae | Roots | Brass; Organ; Electric bass [notation]; Drum set | A minor | Swing 16ths 75 bpm | 4/4 | GSID_05_03.sib |
| 19 | Reggae | Ska | Horns; Electric organ (a); Electric bass [notation]; Drum set | E minor | 130 bpm | 4/4 | GSID_05_04.sib |
| 20 | Rock | Acoustic rock | Vocals; Acoustic guitar [tab]; Bass guitar [notation]; Drum set | A major | 92 bpm | 4/4 | GSID_06_01.sib |
| 21 | Rock | Heavy metal | Vocals; Rhythm electric guitar [tab]; Bass guitar [tab]; Drum set | E minor | 100 bpm | 4/4 | GSID_06_02.sib |
| 22 | Rock | Rock 'n' roll | Vocals; Lead electric guitar [notation]; Bass guitar [notation]; Drum set | A major | 120 bpm | 4/4 | GSID_06_03.sib |
| 23 | Rock | Soft rock | Acoustic guitar [tab]; Keyboard (a); Bass guitar [tab]; Drum set | C# minor | 96 bpm | 6/8 | GSID_06_04.sib |
| 24 | Rock | Indie rock | Vocals; Electric Guitar [notation]; Bass guitar [notation]; Drum set | D major | 119 bpm | 4/4 | GSID_10_04.sib |
| 25 | Classical | String trio | Violin; Viola; Violoncello | D minor | 100 bpm | 4/4 | GSID_07_01.sib |
| 26 | Classical | Solo piano | Piano (a); Piano (b) | Ab major | 60 bpm | 6/4 | GSID_07_02.sib |
| 27 | Classical | String ensemble | Violin I; Violin II; Viola; Violoncello | D major | 80 bpm | 4/4 | GSID_07_03.sib |
| 28 | Band | British Brass Band | Cornets 1,2 in Bb; Euphonium; Trombone; Drum Kit | F major | Moderato | 4/4 | GSID_11_01.sib |
| 29 | Band | Drumline | Snare; Tenor; Bass; Cymbals | N/A | 126 bpm | 4/4 | GSID_11_02.sib |
| 30 | Jazz | Cool jazz | Trumpet in Bb; Tenor saxophone; Vibraphone; Piano (a); Piano (b); Upright bass; Drum set | Eb major | Bebop 210 bpm | 4/4 | GSID_09_01.sib |
| 31 | Jazz | Jazz funk | Voices; Electric piano (a); Electric piano (b); Synthesizer (a); Synthesizer (b); 5-string bass guitar [notation]; Drum set | F major | 100 bpm | 4/4 | GSID_08_02.sib |
| 32 | Jazz | Funky brass | Vocals; Brass; Electric guitar [notation]; Electric piano (a); Electric piano (b); Electric Clavichord (a); Electric Clavichord (b); Bass guitar [notation]; Tambourine; Drum set | Bb major | 110 bpm | 4/4 | GSID_08_04.sib |
| 33 | Jazz | Modern jazz combo | Voice; Piano (a); Piano (b); Drum set | C minor | 130 bpm | 3/4 | GSID_09_02.sib |
| 34 | Jazz | Trad. jazz | Tenor saxophone; Trumpet in Bb; Rhythm section (a); Rhythm section (b) | Bb major | Medium swing 110 bpm | 4/4 | GSID_09_03.sib |
| 35 | Jazz | Jazz waltz | Piano (a); Piano (b); Upright bass; Drum set | C minor | Gentle waltz 126 bpm | 3/4 | GSID_09_04.sib |
| 36 | Pop | Disco | Brass; Electric piano (a); Bass guitar [notation]; Drum set | F major | Funky 120 bpm | 4/4 | GSID_08_01.sib |
| 37 | Pop | Soul | Vocals; Electric guitar [notation]; Electric piano (a); Electric piano (b); Synth brass; Bass guitar [notation]; Shaker; Drum set | A minor | 100 bpm | 4/4 | GSID_08_03.sib |
| 38 | Pop | Songwriter acoustic | Vocals; Acoustic guitar [notation]; Acoustic guitar [tab] | D major | Gentle 120 bpm | 4/4 | GSID_10_01.sib |
| 39 | Pop | Pop ballad | Lead vocals; Piano (a); Piano (b); Strings | G major | Ballad 92 bpm | 4/4 | GSID_10_02.sib |
| 40 | Pop | Musical Theatre | Vocals; Piano (a); Piano (b) | Bb major | With feeling 110 bpm | 4/4 | GSID_10_03.sib |
| 41 | Pop | Ukulele Singalong | Voice; Ukulele [tab] | C major | 160 bpm | 4/4 | GSID_11_03.sib |

# House Styles (22)
How the names are built (Reference p.743): *type* + *music font* (Opus = standard, Helsinki = traditional, Reprise and Inkpen2 = handwritten) + optional *(text font)*. Reprise styles use Reprise for text too: Reprise Title is a rubber-stamp capitals font used for titles, and Reprise Stamp is used for part names on dynamic parts. Inkpen2 styles use Inkpen2 text and draw thicker staff lines, barlines and slurs than Reprise (Reference p.744). In ru.lproj the four Reprise styles are renamed: Джазовая реприза.lib, Обычная реприза.lib, Реприза клавишных.lib, Реприза основной партии.lib.
The factory default style embedded in the app is **Standard Opus (Times)**: music text font Opus Text Std, text font Times New Roman (exact; see `../engraving/ENGRAVING_RULES.md`). The manual also says Plantin is the default text font in many manuscript papers, including Blank (Reference p.743).

| # | House style | Type | Music font | Text font | What differs (Reference p.744) | Bytes | Confidence |
|---|---|---|---|---|---|---|---|
| 1 | Handwritten | not documented | not documented (not in name) | not documented | not documented in the Reference or What’s New; the .lib header version byte is 0x45, newer than the 0x3D of the 19 documented styles, and the file is ~6 KB larger (exact). The music font is not recoverable; it may be a SMuFL font, since Bravura, Leland and Finale fonts are installed in /Library/Fonts (inferred) | 127374 | name only |
| 2 | Jazz Inkpen2 | Jazz | Inkpen2 | Inkpen2 (Inkpen2 Text) | as Standard + winged repeat barlines, all articulations above the staff | 121230 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 3 | Jazz Opus (Times) | Jazz | Opus | Times New Roman | as Standard + winged repeat barlines, all articulations above the staff | 121265 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 4 | Jazz Reprise | Jazz | Reprise | Reprise (Reprise Text/Title/Stamp) | as Standard + winged repeat barlines, all articulations above the staff | 121339 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 5 | Keyboard Helsinki (Georgia) | Keyboard | Helsinki | Georgia | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121204 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 6 | Keyboard Inkpen2 | Keyboard | Inkpen2 | Inkpen2 (Inkpen2 Text) | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121233 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 7 | Keyboard Opus (Arial) | Keyboard | Opus | Arial | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121261 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 8 | Keyboard Opus (Georgia) | Keyboard | Opus | Georgia | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121265 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 9 | Keyboard Opus (Times) | Keyboard | Opus | Times New Roman | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121270 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 10 | Keyboard Reprise | Keyboard | Reprise | Reprise (Reprise Text/Title/Stamp) | as Standard + dynamics exactly between the hands, no instrument names, no staff justification | 121342 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 11 | Larger notes Opus (Times) | Larger notes | Opus | Times New Roman | as Standard + alternative notehead shape following US Music Publishers Association recommendations | 121271 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 12 | Lead sheet Inkpen2 | Lead sheet | Inkpen2 | Inkpen2 (Inkpen2 Text) | as Jazz + initial barlines on single-line systems | 121229 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 13 | Lead sheet Opus (Times) | Lead sheet | Opus | Times New Roman | as Jazz + initial barlines on single-line systems | 121268 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 14 | Lead sheet Reprise | Lead sheet | Reprise | Reprise (Reprise Text/Title/Stamp) | as Jazz + initial barlines on single-line systems | 121343 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 15 | Moderna | not documented | not documented (not in name) | not documented | not documented in the Reference or What’s New; the .lib header version byte is 0x45, newer than the 0x3D of the 19 documented styles, and the file is ~6 KB larger (exact). The music font is not recoverable; it may be a SMuFL font, since Bravura, Leland and Finale fonts are installed in /Library/Fonts (inferred) | 127426 | name only |
| 16 | Podium | not documented | not documented (not in name) | not documented | not documented in the Reference or What’s New; the .lib header version byte is 0x45, newer than the 0x3D of the 19 documented styles, and the file is ~6 KB larger (exact). The music font is not recoverable; it may be a SMuFL font, since Bravura, Leland and Finale fonts are installed in /Library/Fonts (inferred) | 127436 | name only |
| 17 | Standard Helsinki (Georgia) | Standard | Helsinki | Georgia | the style of the Blank manuscript paper; most kinds of music | 121200 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 18 | Standard Inkpen2 | Standard | Inkpen2 | Inkpen2 (Inkpen2 Text) | the style of the Blank manuscript paper; most kinds of music | 121228 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 19 | Standard Opus (Arial) | Standard | Opus | Arial | the style of the Blank manuscript paper; most kinds of music | 121256 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 20 | Standard Opus (Georgia) | Standard | Opus | Georgia | the style of the Blank manuscript paper; most kinds of music | 121261 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 21 | Standard Opus (Times) | Standard | Opus | Times New Roman | the style of the Blank manuscript paper; most kinds of music | 121266 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |
| 22 | Standard Reprise | Standard | Reprise | Reprise (Reprise Text/Title/Stamp) | the style of the Blank manuscript paper; most kinds of music | 121337 | type/fonts from name + Reference p.743-744 (exact); full font list not decodable (.lib encrypted) |

# Arrange Styles (149)
Decoded from the .sar files (exact). Fields: **Sectionize**, **Bunching** (top-level flags), and per section **MaxVoices**, Min/MaxStreams, Min/MaxStreamsPerInst, Min/MaxChrom2, plus the ordered **Instruments** list. Each instrument entry has a DiatTransposition/ChromTransposition and *Children*: instruments that double or substitute for it, each with its own transposition. Instrument names use Sibelius's `~b` for ♭.
The UI category is the text before ":" in the name.

## Categories
| Category | Styles |
|---|---|
| 1 family | 10 |
| 2 families (block) | 12 |
| 2 families (mixed) | 6 |
| Band | 10 |
| Brass Band | 3 |
| Choir | 9 |
| Explode | 1 |
| Jazz | 22 |
| Keyboard reduction | 3 |
| Mixed Ensemble | 18 |
| Orchestra | 29 |
| Pop | 2 |
| Reduction | 1 |
| Rock | 2 |
| Solo | 16 |
| Solo with accompaniment | 4 |
| Standard Arrangement | 1 |

## All styles
| # | File | Name (en) | Name (ru) | Sections | Instrument entries | Sectionize/Bunching | Description (en, exact) |
|---|---|---|---|---|---|---|---|
| 1 | 1FamilyBrass.sar | 1 family: Brass | 1 семейство: Медные духовые | 3 | 68 | 0/0 | Arranges onto brass instruments only. Any other instruments in the destination passage will not be used. |
| 2 | 1FamilyHarpPianoandKbds.sar | 1 family: Harp, piano + keyboards | 1 семейство: Арфа, фортепиано + клавишные | 2 | 15 | 0/0 | Arranges onto harp, piano and keyboards only. Any other instruments in the destination passage will not be used. |
| 3 | 1FamilyRecorders.sar | 1 family: Recorders | 1 семейство: Рекордеры | 4 | 9 | 0/0 | Arranges onto recorders only. Any other instruments in the destination passage will not be used. |
| 4 | 1FamilyStringsnodoublebass.sar | 1 family: Strings, cello and double bass independent | 1 семейство: Струнные, виолончель и независимый контрабас | 5 | 14 | 0/0 | Arranges onto strings only. Any other instruments in the destination passage will not be used. Double bass does not double cello. |
| 5 | 1FamilyStringsonly.sar | 1 family: Strings, double bass doubles cello | 1 семейство: Струнные и контрабас дублируют партию виолончели | 4 | 11 | 0/0 | Arranges onto strings only. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 6 | 1FamilyTunedpercsection.sar | 1 family: Pitched percussion | 1 семейство: Тональная перкуссия | 3 | 20 | 0/0 | Arranges onto pitched percussion instruments only. Any other instruments in the destination passage will not be used. |
| 7 | 1FamilyWoodwind.sar | 1 family: Woodwind | 1 семейство: Деревянные духовые | 7 | 52 | 0/0 | Arranges onto woodwind instruments only. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 8 | 1familySaxophones.sar | 1 family: Saxophones | 1 семейство: Саксофоны | 4 | 10 | 0/0 | Arranges onto saxophones only. Any other instruments in the destination passage will not be used. |
| 9 | 1familyStrings1stviolinsdo.sar | 1 family: Strings, violins I + II double at the octave | 1 семейство: Струнные, скрипки I + II дублируют в октаву | 3 | 3 | 0/0 | Arranges onto strings only. Violin I doubles violin II up an octave. Double bass doubles cello down an octave. Any other instruments in the destination passage will not be used. |
| 10 | 1familyStrings1stviolinsfi.sar | 1 family: Strings, high violin I | 1 семейство: Струнные, высокие скрипки I | 4 | 8 | 0/0 | Arranges onto strings only. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. Violin I plays in its upper register. |
| 11 | 2Fam(Block)Brass+hppnoperc.sar | 2 families (block): Brass (faster) + hp/pno./perc. | 2 семейства (блок): Медные (быстрые) + арфа/ф-но/перк. | 2 | 101 | 2/0 | Brass play the faster material; harp, piano and percussion play the slower material. Any other instruments in the destination passage will not be used.  |
| 12 | 2Fam(Block)Brass+strings.sar | 2 families (block): Brass (faster) + strings | 2 семейства (блок): Медные (быстрые) + струнные | 2 | 77 | 2/0 | Brass play the faster material; strings play the slower material. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 13 | 2Fam(Block)Brass+ww.sar | 2 families (block): Brass (faster) + woodwind | 2 семейства (блок): Медные (быстрые) + деревянные духовые | 2 | 119 | 2/0 | Brass play the faster material; woodwind play the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 14 | 2Fam(Block)Hppnoperc+brass.sar | 2 families (block): Harp/pno./perc. (faster) + brass | 2 семейства (блок): Арфа/ф-но/перк. (быстрые) + медные духовые | 2 | 101 | 2/0 | Harp, piano and percussion play the faster material; brass play the slower material. Any other instruments in the destination passage will not be used.  |
| 15 | 2Fam(Block)Hppnoperc+stri.sar | 2 families (block): Harp/pno./perc. (faster) + strings | 2 семейства (блок): Арфа/ф-но/перк. (быстрые) + струнные | 2 | 49 | 2/0 | Harp, piano and percussion play the faster material; strings play the slower material. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 16 | 2Fam(Block)Hppnoperc+ww.sar | 2 families (block): Harp/pno./perc. (faster) + woodwind | 2 семейства (блок): Арфа/ф-но/перк. (быстрые) + деревянные духовые | 2 | 94 | 2/0 | Harp, piano and percussion play the faster material; woodwind play the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 17 | 2Fam(Block)Strings+brass.sar | 2 families (block): Strings (faster) + brass | 2 семейства (блок): Струнные (быстрые) + медные духовые | 2 | 75 | 2/0 | Strings play the faster material; brass play the slower material. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 18 | 2Fam(Block)Strings+pnohpp.sar | 2 families (block): Strings (faster) + harp/pno./perc. | 2 семейства (блок): Струнные (быстрые) + арфа/ф-но/перк. | 2 | 49 | 2/0 | Strings play the faster material; harp, piano and percussion play the slower material. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave.  |
| 19 | 2Fam(Block)Strings+ww.sar | 2 families (block): Strings (faster) + woodwind | 2 семейства (блок): Струнные (быстрые) + деревянные духовые | 2 | 68 | 2/0 | Strings play the faster material; woodwind play the slower material. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 20 | 2Fam(Block)Ww+brass.sar | 2 families (block): Woodwind (faster) + brass | 2 семейства (блок): Деревянные духовые (быстрые) + медные духовые | 2 | 119 | 2/0 | Woodwind play the faster material; brass play the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 21 | 2Fam(Block)Ww+hppnoperc.sar | 2 families (block): Woodwind (faster) + harp/pno./perc. | 2 семейства (блок): Деревянные духовые (быстрые) + арфа/ф-но/перк. | 2 | 94 | 2/0 | Woodwind play the faster material; harp, piano and percussion play the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 22 | 2Fam(Block)Ww+strings.sar | 2 families (block): Woodwind (faster) + strings | 2 семейства (блок): Деревянные духовые (быстрые) + струнные | 2 | 68 | 2/0 | Woodwind play the faster material; strings play the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 23 | 2Fam(Mixed)Brass+hppianop.sar | 2 families (mixed): Brass + harp/piano/percussion | 2 семейства (смешанные): Медные духовые + арфа/фортепиано/перкуссия | 3 | 108 | 0/0 | Uses brass, harp, piano and pitched percussion. Any other instruments in the destination passage will not be used. |
| 24 | 2Fam(Mixed)Brass+ww.sar | 2 families (mixed): Brass + woodwind | 2 семейства (смешанные): Медные духовые + деревянные духовые  | 5 | 125 | 0/0 | Uses brass and woodwind. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 25 | 2Fam(Mixed)Strings+WW.sar | 2 families (mixed): Strings + woodwind | 2 семейства (смешанные): Струнные + деревянные духовые | 10 | 52 | 0/0 | Uses strings and woodwind. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 26 | 2Fam(Mixed)Strings+brass.sar | 2 families (mixed): Strings + brass | 2 семейства (смешанные): Струнные + медные духовые | 5 | 61 | 0/0 | Uses strings and brass. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 27 | 2Fam(Mixed)Strings+pnohpp.sar | 2 families (mixed): Strings + harp/piano/percussion | 2 семейства (смешанные): Струнные + арфа/фортепиано/перкуссия | 5 | 92 | 0/0 | Uses strings, harp, piano and pitched percussion. Any other instruments in the destination passage will not be used. Double bass doubles cello at the octave. |
| 28 | 2Fam(Mixed)Ww+hppnoperc.sar | 2 families (mixed): Woodwind + harp/piano/percussion | 2 семейства (смешанные): Деревянные духовые + арфа/фортепиано/перкуссия | 4 | 117 | 0/0 | Uses woodwind, harp, piano and pitched percussion. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 29 | BandHighbrassandperc.sar | Band: High brass and pitched percussion only | Ансамбль: Только высокие медные духовые и тональная перкуссия | 3 | 34 | 2/0 | Pitched percussion play the faster material; trumpets, cornets and horns play the slower material. Any other instruments in the destination passage will not be used. |
| 30 | BandHighwoodwindandperc.sar | Band: High woodwind and pitched percussion only | Ансамбль: Только высокие деревянные духовые и тональная перкуссия | 3 | 19 | 2/0 | Flutes and piccolos play the fastest material; clarinets and pitched percussion plays the slower material. Any other instruments in the destination passage will not be used. Piccolo doubles flute at the octave. |
| 31 | BandStandard.sar | Band: Standard (mixed) | Ансамбль: Стандартный (смешанный) | 4 | 66 | 0/0 | All-purpose orchestration for wind, concert, military, marching band and drum corps. Piccolo doubles flute at the octave. |
| 32 | BandStd(block).sar | Band: No percussion (block) | Ансамбль: Без перкуссии (блок) | 3 | 66 | 2/0 | All-purpose orchestration for wind, concert, military, marching band and drum corps. Woodwind play the fastest material; saxophones play slower material; brass play the slowest material.  Piccolo doubles flute at the octave. No percussion. |
| 33 | BandStd(block)wperc.sar | Band: Standard (block) | Ансамбль: Стандартный (блок) | 4 | 79 | 2/0 | All-purpose orchestration for wind, concert, military, marching band and drum corps. Flutes and clarinets play the fastest material; saxophones play slower material; pitched percussion play even slower material; brass play the slowest material. |
| 34 | BandStd(mixed)-noflsclars.sar | Band: No flutes, clarinets or percussion | Ансамбль: Нет флейт, кларнетов и перкуссии | 4 | 52 | 0/0 | Omits flutes, clarinets and percussion. Trumpets likely to dominate texture with top line. |
| 35 | BandStd(mixed)-nolowbrass.sar | Band: No low brass | Ансамбль: Нет низких медных духовых | 3 | 52 | 0/0 | Omits euphoniums, trombones, and tubas. Includes pitched percussion to provide a textural contrast. Piccolo doubles flute at the octave. |
| 36 | BandStd(mixed)-noperc.sar | Band: No percussion (mixed) | Ансамбль: Ударных нет (смешанный) | 1 | 10 | 0/0 | All-purpose orchestration for wind, concert, military, marching band and drum corps, with no percussion. Piccolo doubles flute at the octave. |
| 37 | BandStd(mixed)-nosaxes.sar | Band: No saxophones or percussion | Ансамбль: Без саксофонов и перкуссии | 4 | 48 | 0/0 | Omits complete saxophone section and percussion. Try to use variations in texture wherever possible to keep the arrangement colorful. Piccolo doubles flute at the octave. |
| 38 | BandStd(mixed)-notrumpets.sar | Band: No trumpets | Ансамбль: Труб нет | 4 | 53 | 0/0 | Omits trumpets. Flutes and clarinets likely to dominate texture with top line. Piccolo doubles flute at the octave. |
| 39 | BrassBandBarieuphtrmb+tuba.sar | Brass Band: Baritones/euph., trb., tuba (block) | Группа медных духовых: Баритон/эуф.,тромб.,туба (блок) | 3 | 13 | 0/0 | Baritones and euphoniums play fastest music; trombones play slower music; tubas play slowest music. |
| 40 | BrassBandcornets+horns.sar | Brass Band: Cornets + horns (block) | Группа медных духовых: Корнеты + трубы (блок) | 2 | 4 | 0/0 | Cornets and trumpets play faster music; horns play slower music.  Any other instruments in the destination passage will not be used. |
| 41 | BrassBandstandard.sar | Brass Band: Standard | Группа медных духовых: Обычный | 4 | 17 | 0/0 | All-purpose brass band arrangement. |
| 42 | ChoirAltosolowithSTBchoir.sar | Choir: Tune in A | Хор: Настройка в A | 4 | 19 | 0/0 | Top line is put into altos (transposed down if necessary). Other voices sing any other material. |
| 43 | ChoirBasssolowithSATchoir.sar | Choir: Tune in B | Хор: Настройка в B | 4 | 19 | 0/0 | Top line is put into basses (transposed down if necessary).  Other voices sing any other material. |
| 44 | ChoirS+AandT+B.sar | Choir: S doubling A, T doubling B | Хор: S дубл. A, T дубл. B | 2 | 2 | 0/0 | Sopranos double altos; tenors double basses (and baritones, if present). |
| 45 | ChoirS+AdoublingwithTBchoir.sar | Choir: S doubling A | Хор: S дубл. A | 3 | 6 | 0/0 | Sopranos double altos. Other voices (if present) sing any other material. |
| 46 | ChoirS+T(8vb)andA+B(8vb).sar | Choir: T doubling S down 8ve,  B doubling A down 8ve | Хор: T дубл. S через октаву,  B дубл. A через октаву | 2 | 2 | 0/0 | Tenors double sopranos an octave lower, and basses double altos an octave lower. |
| 47 | ChoirT+BdoublingwithSAchoir.sar | Choir: T doubling B | Хор: T дубл. B | 3 | 14 | 0/0 | Tenors double basses. Other voices (if present) sing any other material. |
| 48 | ChoirTdoublingSdown8ve.sar | Choir: T doubling S down 8ve | Хор: T дубл. S через октаву | 3 | 5 | 0/0 | Tenors double sopranos an octave lower. Other voices (if present) sing any other material. |
| 49 | ChoirTenorsolowithSABchoir.sar | Choir: Tune in T | Хор: Настройка в T | 4 | 19 | 0/0 | Top line is put into tenors (transposed down if necessary). Other voices sing any other material. |
| 50 | ChoirstandardSATB.sar | Choir: Standard | Хор: Обычный | 4 | 19 | 0/0 | All-purpose choir arrangement. |
| 51 | Explode.sar |  Explode |  Разбить | 1 | 241 | 0/0 | 'Explodes' the source material onto any larger number of staves, e.g. a four-note chord onto four separate staves. If the number of destination staves exceeds the number of individual notes in the source material, some notes will be doubled. |
| 52 | JazzBasieBlock1.sar | Jazz: Basie-style shout chorus | Джаз: Стиль Бэйси с «кричащим» припевом | 4 | 4 | 0/0 | Write 4-note voicings in the first trumpet staff. Tpt 1 is doubled an octave lower by Alto 1 + Tb. 1, and two octaves lower by Bari. Tpt 2 is doubled 8vb by Alto 2 + Tb. 2, Tpt 3 doubled 8vb by Tenor 1 + Tb. 3, Tpt 4 is doubled 8vb by Tenor 2 + Bass Tbn. |
| 53 | JazzBasieBlock2.sar | Jazz: Basie-style, mid-high trumpets 2 (block) | Джаз: Стиль Бэйси, средне-высокие трубы 2 (блок) | 4 | 6 | 0/0 | This style is good for middle-register trumpets in close voicing. Alto sax 1 is unison with Trumpet 3; Alto sax 2 with Trumpet 4; Tenor sax 1 doubles Trumpet 1 an octave below, and so on. Trombones double trumpets an octave below. |
| 54 | JazzBasieBrassOnly.sar | Jazz: Basie-style, brass only 1 (block) | Джаз: Стиль Бэйси, только медные духовые 1 (блок) | 4 | 4 | 0/0 | Write four-note close (block) voicings in the first trumpet staff, then use this style to explode the voicings into the remaining trumpets, doubled by trombones an octave lower. |
| 55 | JazzBasieTptswWW8va1a.sar | Jazz: Basie-style with woodwind | Джаз: Стиль Бэйси  с деревянными духовыми | 4 | 4 | 0/0 | Ideal for muted trumpet section written in comfortable range, with Trumpets 1 & 2 doubled an octave higher by flutes, and Trumpets 3 & 4 doubled an octave higher by Bb clarinets. Trombones double trumpets an octave lower. |
| 56 | JazzBigBand(mixed).sar | Jazz: Big band (mixed) | Джаз: Биг-бенд (смешанный) | 3 | 71 | 0/0 | All-purpose big band arrangement. |
| 57 | JazzBigband(block).sar | Jazz: Big band (block) | Джаз: Биг-бенд (блок) | 3 | 118 | 2/0 | All-purpose big band arrangement. Trumpets play fastest material. Try switching the sections of the band between verses, lines or even smaller phrases to get the classic "call and response" big band sound. |
| 58 | JazzNestico1aHighTrumpetsA.sar | Jazz: Nestico-style 1a high (Trumpets & Alto 1) | Джаз: Стиль Нестико 1a высокий (трубы и альт 1) | 4 | 5 | 0/0 | Trumpets are voiced in an upper structure triad with Trumpet 4 doubling Lead trumpet an octave lower; Trumpet 4 is doubled by Alto sax 1. |
| 59 | JazzNestico1aTrumpetsAltos.sar | Jazz: Nestico-style 1a mid (Trumpets & Altos) | Джаз: Стиль Нестико 1a средний (трубы и альты) | 4 | 6 | 0/0 | This should be used with 'Nestico 1b'. In this voicing style the four trumpets are an usually an upper structure triad with the lead doubled an octave lower by the fourth trumpet. Alto 1 doubles Trumpet 3, and Alto 2 doubles Trumpet 4. |
| 60 | JazzNestico1bTrombonesTeno.sar | Jazz: Nestico-style 1b (Trombones, Tenors & Baritone) | Джаз: Стиль Нестико 1b (тромбоны, тенора и баритон) | 4 | 7 | 0/0 | In this voicing the trombones are in close position with Tenor 1 doubling Trombone 1, Tenor 2 doubling Trombone 2, and Baritone doubling Trombone 3. |
| 61 | JazzNestico1cTrombonesTeno.sar | Jazz: Nestico-style 1c, open voicing (Trombones, Tenors & Baritone) | Джаз: Стиль Нестико 1c, широкое расположение (тромбоны, тенора и баритон) | 4 | 7 | 0/0 | In this voicing the Bass Trombone plays a low root note doubled by the Baritone Sax. The voicing range extends beyond an octave with Tenors 1 and 2 doubling Trombones 1 and 2. |
| 62 | JazzNestico1dTbnsAlto2Ten1.sar | Jazz: Nestico-style 1d (Trombones, Alto 2, Tenors 1 & 2, Bari) | Джаз: Стиль Нестико 1d (тромбоны, альт 2, тенора 1 и 2, баритон) | 4 | 8 | 0/0 | This style voices trombones and saxes together to accommodate Alto 1 doubling Trumpet 4. Make sure to omit the Alto 1 staff when selecting the destinatation staves before choosing Notes > Arrange. |
| 63 | JazzQuintet.sar | Jazz: Quintet | Джаз: Квинтет | 4 | 57 | 0/0 | All-purpose small jazz group with lead instrument and rhythm section. Possible lead instruments include sax, trumpet, trombone and vibes. |
| 64 | JazzSaxesBilly1BariVce2.sar | Jazz: Saxes Strayhorn 1 (baritone takes second highest) | Джаз: Саксофоны Стрэйхорна 1 (баритон берет вторую сверху ноту) | 5 | 5 | 0/0 | Write five-note voicings (either 5-part or 4-part doubled lead) in Alto 1. The second highest note is placed in the Baritone Sax. Order: ABATT. |
| 65 | JazzSaxesBilly2BariVce3.sar | Jazz: Saxes Strayhorn 2 (baritone takes third highest) | Джаз: Саксофоны Стрэйхорна 2 (баритон берет третью сверху ноту) | 5 | 5 | 0/0 | Write five-note voicings in the Alto 1 staff (either five separate parts or 4-part doubled lead). The third highest notes are given to the Baritone Sax. Order: AABTT. |
| 66 | JazzSaxesBilly3BariVce4.sar | Jazz: Saxes Strayhorn 3 (baritone takes fourth highest) | Джаз: Саксофоны Стрэйхорна 3 (баритон берет четвертую сверху ноту) | 5 | 5 | 0/0 | Write five-note voicings (either 5-part or 4-part doubled lead) in Alto 1. The Baritone Sax is placed above Tenor 2. Order: AATBT. |
| 67 | JazzSaxesTenorLead.sar | Jazz: Saxes Tenor Lead 1 | Джаз: Саксофоны тенор и лид-1 | 5 | 5 | 0/0 | Tenor 1,  Alto 1,  Alto 2, Tenor 2, Bari in this order. |
| 68 | JazzSaxesTenorLead2.sar | Jazz: Saxes Tenor Lead 2 | Джаз: Саксофоны тенор и лид-2 | 5 | 5 | 0/0 | Tenor 1,  Alto 1,  Alto 2, Bari and Tenor 2 in this order. |
| 69 | JazzThadDblDiminEns1.sar | Jazz: Thad Jones-style double diminished tutti 3 | Джаз: Стиль Тэда Джонса тутти на двойном уменьшенном 3 | 4 | 4 | 0/0 | Thad Jones liked to use these 'thickened' voicings on blues-type lines. Trumpets play a diminished chord in close position. Trombones double trumpets a major 7th lower. Saxes double trombones, with baritone doubling Lead Trumpet two octaves lower. |
| 70 | JazzThadDblDiminEns2.sar | Jazz: Thad Jones-style double diminished tutti 2 | Джаз: Стиль Тэда Джонса тутти на двойном уменьшенном 2 | 4 | 7 | 0/0 | Jones often used thickened voicings on blues-type lines. Trumpets play close position dim. chords, with Altos 1+2 doubling Trumpets 3+4. Trombones double Trumpets a maj.7th lower. Tenors 1+2 double Tbns 1+2. Baritone doubles Lead Trumpet 2 octaves lower. |
| 71 | JazzThadDblDiminishedTutti1.sar | Jazz: Thad Jones-style double diminished tutti 1 | Джаз: Стиль Тэда Джонса тутти на двойном уменьшенном 1 | 4 | 8 | 0/0 | Thad Jones liked to use these 'thickened' voicings on blues-type lines. Trumpets play a diminished chord in close position. AATT Saxes double Trumpets, Trombones double Trumpets a major 7th lower. Bari doubles Lead Trumpet two octaves lower. |
| 72 | JazzTradjazz.sar | Jazz: Trad jazz | Джаз: Традиционный джаз | 4 | 32 | 0/0 | An all-purpose trad jazz arrangement. |
| 73 | JazzTrombonesBariBass.sar | Jazz: Thad Jones-style trombones, baritone, upright bass | Джаз: Стиль Тэда Джонса тромбоны, баритон, контрабас | 4 | 8 | 0/0 | Open voicing where the lowest note is played by Bass Trombone, Baritone Sax and Upright Bass. |
| 74 | KeyboardReduction1voiceonly.sar |  Keyboard reduction: 1 voice per staff |  Переложение для клавишных: По 1 голосу на нотоносец | 2 | 18 | 0/0 | Reduces the source material onto a two-staff keyboard instrument. If you are arranging for organ, you may also choose to include the Pedal staff in your destination passage. The arrangement will only use 1 voice per staff. |
| 75 | MixedEnsemble'Cellohorn+ba.sar | Mixed Ensemble: Cello, horn + bassoon | Смешанный ансамбль: Виолончель, валторна + фагот | 3 | 19 | 0/0 | Cello, horn and bassoon only. Any other instruments in the destination passage will not be used. |
| 76 | MixedEnsemble'Cellowwstrin.sar | Mixed Ensemble: Cello, woodwind, strings + harp | Смешанный ансамбль: Виолончель, деревянные духовые, струнные + арфа | 3 | 73 | 0/0 | Cello takes highest music (transposed down if necessary), accompanied by woodwind, strings and harp. Any other instruments in the destination passage will not be used. |
| 77 | MixedEnsembleClarinetvlaa.sar | Mixed Ensemble: Clarinet, viola + bassoon | Смешанный ансамбль: Кларнет, альт + фагот | 6 | 13 | 0/0 | Clarinet, viola and bassoon only. Any other instruments in the destination passage will not be used. |
| 78 | MixedEnsembleFlugeltenorho.sar | Mixed Ensemble: Flugelhorn, tenor horn + basses | Смешанный ансамбль: Флюгельгорн, теноровая валторна + басы | 3 | 4 | 0/0 | Flugelhorn, tenor horn and basses only. Any other instruments in the destination passage will not be used. |
| 79 | MixedEnsembleFlute+trombone.sar | Mixed Ensemble: Flute, tuned perc. + bassoon | Смешанный ансамбль: флейта, тон.перк. + фагот | 3 | 23 | 0/0 | Flute, tuned perc. and bassoon only. Any other instruments in the destination passage will not be used. |
| 80 | MixedEnsembleFlutesaxoph.sar | Mixed Ensemble: Flute, saxophones + bassoon | Смешанный ансамбль: Флейта, саксофоны + фагот | 3 | 13 | 0/0 | Flute, saxophones and bassoon only. Any other instruments in the destination passage will not be used. |
| 81 | MixedEnsemblePiccolotrumpet.sar | Mixed Ensemble: Piccolo, trumpet + tuned perc. | Смешанный ансамбль: Пикколо, труба + тон.перк. | 3 | 30 | 0/0 | Piccolo, trumpet and tuned percussion only. Any other instruments in the destination passage will not be used. |
| 82 | MixedEnsembleSaxestrombone.sar | Mixed Ensemble: Saxophones, trombones + bass | Смешанный ансамбль: Саксофоны, тромбоны + бас | 3 | 43 | 0/0 | Saxophones, trombones, and bass only. Any other instruments in the destination passage will not be used. |
| 83 | MixedEnsembleSopCorneteuph.sar | Mixed Ensemble: Soprano cornet, euphonium + trombone | Смешанный ансамбль: Корнет-сопрано, эуфониум + тромбон | 3 | 9 | 0/0 | Soprano cornet, euphonium and trombone only. Any other instruments in the destination passage will not be used. |
| 84 | MixedEnsembleSopranocornet.sar | Mixed Ensemble: Soprano cornet, flugelhorn and basses | Смешанный ансамбль: Корнет-сопрано, флюгельгорн и басы | 3 | 4 | 0/0 | Soprano cornet, flugelhorn and basses only. Any other instruments in the destination passage will not be used. |
| 85 | MixedEnsembleTenorhornbari.sar | Mixed Ensemble: Tenor horn, baritone, euphonium + trombones | Смешанный ансамбль: Теноровая валторна, баритон, эуфониум + тромбоны | 3 | 10 | 0/0 | Tenor horn, baritone, euphonium and trombones only. Any other instruments in the destination passage will not be used. |
| 86 | MixedEnsembleTrumpetssaxes.sar | Mixed Ensemble: Trumpets, saxophones and bass | Смешанный ансамбль: Трубы, саксофоны и бас. | 3 | 49 | 0/0 | Trumpets, saxophones and bass only. Any other instruments in the destination passage will not be used. |
| 87 | MixedEnsembleViolinhorn+ba.sar | Mixed Ensemble: Violin, horn + bassoon | Смешанный ансамбль: Скрипка, валторна + фагот | 3 | 21 | 0/0 | Violin, horn and bassoon only. Any other instruments in the destination passage will not be used. |
| 88 | MixedEnsemblebassoontun+pno.sar | Mixed Ensemble: Bassoon, tuned perc. + piano | Смешанный ансамбль: Фагот, тон.перк. + фортепиано | 3 | 29 | 0/0 | Bassoon, tuned percussion and piano only. Any other instruments in the destination passage will not be used. |
| 89 | MixedEnsembleoboehorn+viol.sar | Mixed Ensemble: Oboe, horn + viola  | Смешанный ансамбль: Гобой, валторна + альт  | 3 | 23 | 0/0 | Oboe, horn and viola section only. Any other instruments in the destination passage will not be used. |
| 90 | MixedEnsembleoboeviolin+ha.sar | Mixed Ensemble: Oboe, violin + harp | Смешанный ансамбль: Гобой, скрипка + арфа | 3 | 12 | 0/0 | Oboe, violin and harp only. Any other instruments in the destination passage will not be used. |
| 91 | MixedEnsembletrucellibasses.sar | Mixed Ensemble: Trumpet, tuned perc., cellos + double basses | Смешанный ансамбль: Труба, тон.перк., виол. + контрабас | 3 | 30 | 0/0 | Trumpet, tuned percussion and cellos, doubled by double basses an octave below. Any other instruments in the destination passage will not be used. |
| 92 | Mixedensemblefluteclarinet.sar | Mixed Ensemble: Flute, clarinet + harp | Смешанный ансамбль: Флейта, кларнет + арфа | 6 | 17 | 0/0 | Flute, clarinet and harp only. Any other instruments in the destination passage will not be used. |
| 93 | Orch+ChoirBaroqueoratorio.sar | Orchestra: Baroque oratorio with choir | Оркестр: Оратория для хора в стиле барокко | 10 | 52 | 0/0 | Baroque instrumentation with choir doubling the instrumental parts, as in Handel's 'Messiah' etc. Harpsichord/organ, if used, predominantly have bass notes (suitable for figuring), not a realization. Double bass doubles cello at the octave. |
| 94 | OrchBaroqueWWconcerto.sar | Orchestra: Baroque wind concerto | Оркестр: Барокко, концерт для деревянных духовых | 4 | 43 | 2/0 | Fastest music is put into selected solo wind instrument, with strings/continuo accompaniment. Harpsichord/organ, if used, predominantly have bass notes (suitable for figuring), not a realization. Double bass doubles cello at the octave. |
| 95 | OrchBaroquefullwithcontinuo.sar | Orchestra: Baroque, full with continuo | Оркестр: Барокко, полное, с генерал-басом | 4 | 48 | 0/0 | Baroque instrumentation; flutes and oboes double violins. Harpsichord/organ mostly have bass notes, not a realization. Trumpets and horns may be included. Based on Bach's 'Brandenburg' Concerti. Double bass doubles cello at the octave. |
| 96 | OrchBaroquestrings+contin.sar | Orchestra: Baroque, strings + continuo | Оркестр: Барокко, струнные + генерал-бас | 4 | 23 | 0/0 | Baroque strings with continuo. Harpsichord/organ, if used, predominantly have bass notes (suitable for figuring), not a realization. Double bass doubles cello at the octave. |
| 97 | OrchClassicalalternativeb.sar | Orchestra: Classical, with clarinets (block) | Оркестр: Классический, с кларнетами (блок) | 3 | 28 | 2/0 | Alternative block style based on Beethoven Symphony no. 6. Woodwind have fastest music (clarinets included); horns play slower music; strings play slowest music. No trumpets. Double bass doubles cello at the octave. |
| 98 | OrchClassicalstandard.sar | Orchestra: Classical (mixed) | Оркестр: Классический (смешанный) | 7 | 32 | 0/0 | All-purpose classical orchestration with woodwind and brass doubling strings. As per the period the brass section has no trombones. Double bass doubles cello at the octave. |
| 99 | OrchFilmactionstyle(block).sar | Orchestra: Film, action (block) | Оркестр: Фильм, боевик (блок) | 4 | 103 | 2/0 | Based on Hollywood 'action cue' orchestra size. Music split between sections, fast to slow: woodwind; strings; pitched perc.; brass. Octave doubling: piccolo + flute. Use a large brass section (e.g. 8 horns) for an idiomatic, powerful sound. |
| 100 | OrchFilmmystery.sar | Orchestra: Film, mystery (block) | Оркестр: Фильм, детектив (блок) | 4 | 50 | 2/0 | Music split between sections, fast to slow: high woodwind; horn; harp; strings. Octave doublings: piccolo + flute; double bass + cello. Try using muted horns, and string effects such as trem., sul pont. and gliss. for the classic 'mystery' sound. |
| 101 | OrchFilmstandard.sar | Orchestra: Film, standard | Оркестр: Фильм, стандартный | 2 | 64 | 0/0 | All-purpose film style. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. It is common to include synthesized sound to produce a modern cinematic effect. |
| 102 | OrchFilmunderscore.sar | Orchestra: Film, underscore | Оркестр: Фильм, музыкальное сопровождение | 4 | 11 | 0/0 | Suitable for film underscore. Harp and strings only; any other instruments will not be used. Double bass doubles cello at the octave. Avoid too much weight in the middle of the string register when scoring under dialog to keep clear of the actors' voices. |
| 103 | OrchImpressionisticblock.sar | Orchestra: Impressionist (block) | Оркестр: Импрессионизм (блок) | 5 | 51 | 2/0 | All-purpose Impressionist instrumentation. Music split between sections, fast to slow: woodwind; harp; brass; upper strings; lower strings. Can use up to triple woodwind and brass. Double bass doubles cello at the octave. Based on Debussy's 'La Mer'. |
| 104 | OrchImpressionisticstanda.sar | Orchestra: Impressionist (mixed) | Оркестр: Импрессионизм (смешанный) | 5 | 41 | 0/0 | All-purpose Impressionist instrumentation. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. Try varying your orchestration style frequently to achieve a more idiomatic Impressionistic sound.  |
| 105 | OrchImpressionisticwwhpst.sar | Orchestra: Impressionist, solo woodwind, harp + strings | Оркестр: Импрессионизм, соло на деревянных духовых, арфа + струнные | 3 | 19 | 2/0 | Arrangement for solo woodwind with harp and strings accompaniment. Solo woodwind instrument(s) play the fastest music; harp plays slower music; strings play the slowest music (double bass double cellos). Try using with flute for a Debussy-like texture. |
| 106 | OrchImpressionistwoodwin.sar | Orchestra: Impressionist, woodwind + harp | Оркестр: Импрессионизм, деревянные духовые + арфа | 4 | 17 | 0/0 | Woodwind and harp only. Any other instruments in the destination passage will not be used. Use as a contrast to full orchestra passages in Impressionist pieces. |
| 107 | OrchModernperckeys+harpst.sar | Orchestra: Modern, perc., keybds + harp, strings (block) | Оркестр: Современный, перк., клавишн. + арфа, струнные (блок) | 3 | 30 | 2/0 | Music split between sections, fastest to slowest: pitched perc.; keyboard + harp; strings. Double bass doubles cello at the octave. Contrast with full orchestral passages; try different string performance techniques, e.g. pizz., snap pizz. and col legno. |
| 108 | OrchModernperckeys+hpWW.sar | Orchestra: Modern, perc., keybds + harp, woodwind (block) | Оркестр: Современный, перк., клавишн. + арфа, деревянные (блок) | 3 | 56 | 2/0 | Pitched percussion plays fastest music; keyboards and harp play slower music; woodwind play slowest music. Piccolos double flute at the octave. |
| 109 | OrchModernstandard(block).sar | Orchestra: Modern (block) | Оркестр: Современный (блок) | 4 | 103 | 2/0 | All-purpose style for modern orchestral music. Woodwind plays fastest music; pitched percussion, harp and piano play slower music; strings play even slower music; brass play slowest music. Octave doublings: piccolo + flute; double bass + cello. |
| 110 | OrchModernstandard.sar | Orchestra: Modern (mixed) | Оркестр: Современный оркестр (смешанный) | 2 | 45 | 0/0 | All-purpose style for modern orchestral music. Includes pitched percussion, saxophones, harp and piano. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 111 | OrchRomanticblockstylewit.sar | Orchestra: Romantic, with harp (block) | Оркестр: Романтика, с арфой (блок) | 4 | 50 | 2/0 | All-purpose Romantic instrumentation. Music split between sections from fast to slow: woodwind; harp; strings; brass. Octave doublings: piccolo + flute; double bass + cello. Based on instrumentation of Tchaikovsky's 'Romeo and Juliet' Fantasy Overture. |
| 112 | OrchRomanticpianoconcerto.sar | Orchestra: Romantic, piano concerto (block) | Оркестр: Романтика, концерт для фортепиано (блок) | 4 | 51 | 2/0 | Solo piano plays fastest music; woodwind plays slower music; brass plays even slower music; strings play slowest music. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 113 | OrchRomanticstandardnotpt.sar | Orchestra: Romantic, no trumpet or piccolo (mixed) | Оркестр: Романтика, без труб и пикколо (смешанный) | 4 | 38 | 0/0 | All-purpose Romantic instrumentation omitting trumpet and piccolo. Double bass doubles cello at the octave. |
| 114 | OrchRomanticstandardwitht.sar | Orchestra: Romantic, with trumpet + piccolo (mixed) | Оркестр: Романтика, с трубой + пикколо (смешанный) | 4 | 52 | 0/0 | All-purpose Romantic instrumentation including trumpet and piccolo. Double bass doubles cello at the octave. |
| 115 | Orchclassicalblock.sar | Orchestra: Classical (block) | Оркестр: Классический (блок) | 3 | 36 | 2/0 | All-purpose Classical orchestration. Woodwind have fastest music; strings have slower music; brass have slowest music. Instrumentation based on Mozart's 40th Symphony. Double bass doubles cello at the octave. |
| 116 | Orchestra1.sar | Orchestra: Standard, no tpt., picc. or perc. (mixed) | Оркестр: Стандартный, без труб, пикколо или ударных (смешанный) | 4 | 158 | 0/0 | All-purpose orchestration. Double bass doubles cello at the octave. Trumpet and piccolo omitted to prevent them dominating the tune. Percussion also omitted. |
| 117 | OrchestraFilmmaintheme.sar | Orchestra: Film, main theme | Оркестр: Фильм, центральная тема | 2 | 31 | 0/0 | Violin I and II (in octaves), trumpets, flute and piccolo (in octaves) all play the highest music. Double bass doubles cello at the octave. Try writing idiomatic parts for two harps to create a lush, warm romantic style.  |
| 118 | OrchestraStandardblock.sar | Orchestra: Standard (block) | Оркестр: Стандартный (блок) | 3 | 138 | 2/0 | All-purpose orchestration, including pitched percussion and timpani. Woodwind play fastest music; strings play slower music; brass play slowest music. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 119 | Orchstandardblockorchestr.sar | Orchestra: Standard, no percussion (block) | Оркестр: Стандартный, без перкуссии (блок) | 3 | 139 | 2/0 | All-purpose orchestration. Woodwind play fastest music; strings play slower music; brass play slowest music. Piccolo doubles flute at the octave.  Double bass doubles cello at the octave. |
| 120 | Orchstandardwithtptpiccan.sar | Orchestra: Standard (mixed) | Оркестр: Стандартный (смешанный) | 4 | 195 | 0/0 | All-purpose orchestration, including pitched percussion and timpani. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. |
| 121 | Orchstandardwithtrumpetan.sar | Orchestra: Standard, no percussion (mixed) | Оркестр: Стандартный, без перкуссии (смешанный) | 4 | 180 | 0/0 | All purpose orchestration with trumpets and piccolo. Piccolo doubles flute at the octave. Double bass doubles cello at the octave. Use for tutti sections. |
| 122 | PopStandard+orchestra.sar | Pop: With orchestra | Поп-музыка: С оркестром | 3 | 88 | 0/0 | Pop arrangement including strings, woodwind and brass doubling guitars, keyboards and bass. Try choosing just a few orchestral instruments in your score (e.g. just strings, or just brass) for different sections of music to produce a varied chart. |
| 123 | PopStandard.sar | Pop: Standard | Поп-музыка: Обычный | 3 | 45 | 0/0 | Pop instrumentation, including guitar, keyboards and bass. Keyboards play highest music. |
| 124 | Reductionkeyboard(2voices).sar |  Keyboard reduction: Up to 2 voices per staff |  Переложение для клавишных: До 2 голосов на нотоносец | 2 | 18 | 0/0 | Reduces onto a two-staff keyboard instrument. If you are arranging for organ, you may include the Pedal staff in your destination passage. The arrangement will use a maximum of 2 voices on each staff (and only 1 voice on the Pedal staff, if present). |
| 125 | Reductionkeyboard(3voices).sar |  Keyboard reduction: Up to 3 voices per staff |  Переложение для клавишных: До 3 голосов на нотоносец | 2 | 18 | 0/0 | Reduces onto a two-staff keyboard instrument. If you are arranging for organ, you may also include the Pedal staff in your destination passage. This style uses a maximum of 3 voices on each staff (and only 1 voice on the Pedal staff, if present). |
| 126 | Reductionontoonestaff.sar |  Reduction |  Переложение | 1 | 288 | 0/0 | Reduces the source material onto any number of staves, even a single staff, using multiple voices where necessary. |
| 127 | RockStandard+orchestra.sar | Rock: With orchestra | Рок: С оркестром | 3 | 87 | 0/0 | Rock arrangement including strings, woodwind and brass doubling guitars, keyboard and bass. Try choosing just a few orchestral instruments in your score (e.g. just strings, or just brass) for different sections of music to produce a varied chart. |
| 128 | RockStandard.sar | Rock: Standard | Рок: Обычный | 3 | 45 | 0/0 | Rock arrangement, including guitar, keyboards and bass. Guitars play the highest music. |
| 129 | SoloBassoon.sar | Solo: Bassoon | Соло: Фагот | 1 | 1 | 2/0 | Arranges the fastest music onto bassoon. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 130 | SoloCello.sar | Solo: Cello | Соло: Виолончель | 1 | 1 | 2/0 | Arranges the fastest music onto cello. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 131 | SoloClarinet.sar | Solo: Clarinet | Соло: Кларнет | 1 | 5 | 2/0 | Arranges the fastest music onto clarinet. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 132 | SoloCornet.sar | Solo: Cornet | Соло: Корнет | 1 | 3 | 2/0 | Arranges the fastest music onto cornet. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 133 | SoloDoubleBass.sar | Solo: Double bass | Соло: Контрабас | 1 | 3 | 2/0 | Arranges the fastest music onto double bass. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 134 | SoloEuphonium.sar | Solo: Euphonium | Соло: Эуфониум | 1 | 3 | 2/0 | Arranges the fastest music onto euphonium. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 135 | SoloFlute.sar | Solo: Flute | Соло: Флейта | 1 | 3 | 2/0 | Arranges the fastest music onto flute. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 136 | SoloHorn.sar | Solo: Horn | Соло: Валторна | 1 | 11 | 2/0 | Arranges the fastest music onto horn. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 137 | SoloOboe.sar | Solo: Oboe | Соло: Гобой | 1 | 2 | 2/0 | Arranges the fastest music onto oboe. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 138 | SoloPiccolo.sar | Solo: Piccolo | Соло: Пикколо | 1 | 1 | 2/0 | Arranges the fastest music onto piccolo. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 139 | SoloSaxophone.sar | Solo: Saxophone | Соло: Саксофон | 1 | 10 | 2/0 | Arranges the fastest music onto the selected saxophone. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 140 | SoloTrombone.sar | Solo: Trombone | Соло: Тромбон | 1 | 6 | 2/0 | Arranges the fastest music onto the selected trombone. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 141 | SoloTrumpet.sar | Solo: Trumpet | Соло: Труба | 1 | 12 | 2/0 | Arranges the fastest music onto trumpet. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 142 | SoloTuba.sar | Solo: Tuba | Соло: Туба | 1 | 4 | 2/0 | Arranges the fastest music onto tuba. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 143 | SoloViola.sar | Solo: Viola | Соло: Альт | 1 | 1 | 2/0 | Arranges the fastest music onto viola. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 144 | SoloViolin.sar | Solo: Violin | Соло: Скрипка | 1 | 3 | 2/0 | Arranges the fastest music onto violin. Any other source music will not be used. Any other instruments in the destination passage will not be used.  |
| 145 | SolowithaccAnysolo+guitar.sar | Solo with accompaniment: Any solo instrument + guitar | Соло с аккомпанементом: Любой солирующий инструмент + гитара | 2 | 261 | 2/0 | Arranges the faster music onto any selected solo instrument(s), with the slower music on guitar. |
| 146 | SolowithaccAnysolo.sar | Solo with accompaniment: Any solo instrument + harp | Соло с аккомпанементом: Любой солирующий инструмент + арфа | 2 | 204 | 2/0 | Arranges the faster music onto any selected solo instrument(s), with the slower music on harp. |
| 147 | SolowithaccSolow.sar | Solo with accompaniment: Any solo instrument + keyboard | Соло с аккомпанементом: Любой солирующий инструмент + клавишные | 2 | 231 | 2/0 | Arranges the faster music onto any selected solo instrument(s), with the slower music on piano or other keyboard instrument. |
| 148 | SolowithaccWindor.sar | Solo with accompaniment: Woodwind or brass solo + strings | Соло с аккомпанементом: Соло на деревянных или медных духовых + струнные | 4 | 127 | 2/0 | Arranges the fastest music onto the selected solo woodwind or brass instrument(s), with slower music on strings. Double bass doubles cello at the octave. |
| 149 | StandardArrangement.sar |  Standard Arrangement |  Стандартная аранжировка | 1 | 519 | 0/0 | Arranges any source material onto any other combination of instruments. (Unpitched percussion not included.) |

# Ideas
- 226 database files (`db.ideas`, `db (1).ideas` … `db (226).ideas`). They are encrypted, so the idea names are **not recoverable statically**.
- The manual says there are "more than 2000" built-in ideas. Each is named *genre + instrument(s) + number*; a higher number means more complex. Ideas in the same genre with the same number fit together (Reference p.219–220).
- On paste, an idea is transposed to the current key and by octaves to fit the instrument's range. For unpitched ideas, an instrument change is created. These are Preferences > Ideas options (Reference p.219).

## Genre tags and colours (Reference p.219)
| # | Genre tag | Colour |
|---|---|---|
| 1 | African | peach |
| 2 | Chill Out | pastel green |
| 3 | Classical | lime green |
| 4 | Concert Band | bright green |
| 5 | Country | yellow |
| 6 | Dance | gray |
| 7 | Film | light blue |
| 8 | Folk | olive |
| 9 | Funk | gray-pink |
| 10 | Garage | misty blue |
| 11 | Groovy | pastel pink |
| 12 | Hip-hop | pastel blue |
| 13 | Jazz | mid-pink |
| 14 | Latin | orange |
| 15 | Marching Band | turquoise |
| 16 | Modern Classical | dull green |
| 17 | Motown | beige |
| 18 | Pop | bright blue |
| 19 | Reggae | violet |
| 20 | Rock | bright pink |

## Other tag categories (Reference p.220; the manual gives examples, not a closed list)
| Tag category | Example tags |
|---|---|
| Instrument | guitar, drum, piano |
| Tempo | fast, slow, moderato |
| Idea type | melody, accompaniment, rhythm |
| Complexity | basic, moderate, complex |
| Mood | happy, sad, reflective |
| Characteristics | exciting, lively, relaxed, majestic, major, minor, swing, dramatic, humorous |

# Worksheet Creator
- The index `Worksheets.sww` lists **1726 worksheets** in **295 categories** (up to 5 levels deep).
- There are 1733 worksheet .sib files on disk. 7 of them are not in the index: 02YankeeDoodle.sib, MakeNewFriendsVersion1_742.sib, Saxophone,Bass.sib, SummerisA-comingIn_726.sib, TransposeMajtoNatorHarmonic.sib, YankeeDoodleVersion1.sib, YankeeDoodleVersion2.sib.
- There are also 27 templates. Total .sib = 1760.
- Each worksheet also stores keys `tc sc sp sf ga gi gl ts`. Their meaning is not documented. Value counts are in the JSON; `ts` looks like a Unix timestamp (inferred).

## Templates (27)
1. 12-Staff Manuscript Paper
2. 8-Staff Manuscript Paper
3. Bingo, Landscape
4. Draggem, Portrait
5. Fixed, Matching - 2 bars
6. Fixed, Matching - 3 bars
7. Fixed, Matching - 4 bars
8. Fixed, Naming - 2 bars
9. Fixed, Naming - 3 bars
10. Fixed, Naming - 4 bars
11. Flashcard, Landscape
12. Flashcard, Portrait
13. One-Symbol Poster, Portrait
14. Random, Matching - 2 bars
15. Random, Matching - 3 bars
16. Random, Matching - 4 bars
17. Random, Naming - 2 bars
18. Random, Naming - 3 bars
19. Random, Naming - 4 bars
20. Scale Exercise
21. Stick Notation
22. Weekly Practice Record
23. Worksheet, Bass
24. Worksheet, Handout
25. Worksheet, keyboard
26. Worksheet, numbered
27. Worksheet, treble

## Category tree (every category; depth 1 = top level)
| Depth | Category | Worksheets (recursive) | Sub-categories |
|---|---|---|---|
| 1 | 01 Elements of Music | 463 | 14 |
| 2 |   01 Notes & Rests | 67 | 4 |
| 3 |     01 Note Duration | 25 | 5 |
| 4 |       01 Match Notes w Names | 8 | 0 |
| 4 |       02 Name Notes (Duration) | 4 | 0 |
| 4 |       03 Evaluate Notes | 6 | 0 |
| 4 |       04 Evaluate Tuplets | 1 | 0 |
| 4 |       05 Evaluate Note Equations | 6 | 0 |
| 3 |     02 Pitch | 30 | 4 |
| 4 |       01 Match Pitches w Names | 6 | 0 |
| 4 |       02 Name Notes (Pitch) | 14 | 0 |
| 4 |       03 Name Enharmonic Pitches | 4 | 0 |
| 4 |       04 Match Pitches Shown Two Ways | 6 | 0 |
| 3 |     03 Rests | 6 | 2 |
| 4 |       01 Match Rests w Names | 4 | 0 |
| 4 |       02 Name Rests | 2 | 0 |
| 3 |     04 Notes & Rests | 6 | 1 |
| 4 |       01 Evaluate Notes & Rests | 6 | 0 |
| 2 |   02 Dynamics | 4 | 2 |
| 3 |     01 Match Dynamic Markings w Meanings | 2 | 0 |
| 3 |     02 Name Dynamic Markings | 2 | 0 |
| 2 |   03 Timbre/Tone Color | 36 | 4 |
| 3 |     01 Match Pictures w Instrument Names | 11 | 0 |
| 3 |     02 Name Pictured Instruments | 11 | 0 |
| 3 |     03 Identify Instruments | 10 | 0 |
| 3 |     04 Name Instrument Families | 4 | 0 |
| 2 |   04 Meter & Tempo | 77 | 2 |
| 3 |     01 Beat Time | 57 | 10 |
| 4 |       01 Beat Time in 2/4 - Melody | 9 | 3 |
| 5 |         01 Limited Note Values, No Pick-Up, Ties | 3 | 0 |
| 5 |         02 Limited Note Values w Pick-Up, Ties | 3 | 0 |
| 5 |         03 No Rhythm Restrictions | 3 | 0 |
| 4 |       02 Beat Time in 2/4 - Orchestrated | 3 | 0 |
| 4 |       03 Beat Time in 3/4 - Melody | 9 | 3 |
| 5 |         01 Limited Note Values, No Pick-Up, Ties | 3 | 0 |
| 5 |         02 Limited Note Values w Pick-Up, Ties | 3 | 0 |
| 5 |         03 No Rhythm Restrictions | 3 | 0 |
| 4 |       04 Beat Time in 3/4 - Orchestrated | 3 | 0 |
| 4 |       05 Beat Time in 4/4 - Melody | 9 | 3 |
| 5 |         01 Limited Note Values, No Pick-Up, Ties | 3 | 0 |
| 5 |         02 Limited Note Values w Pick-Up, Ties | 3 | 0 |
| 5 |         03 No Rhythm Restrictions | 3 | 0 |
| 4 |       06 Beat Time in 4/4 - Orchestrated | 3 | 0 |
| 4 |       07 Beat Time in 6/8 - Melody | 8 | 3 |
| 5 |         01 Limited Note Values, No Pick-Up, Ties | 3 | 0 |
| 5 |         02 Limited Note Values w Pick-Up, Ties | 2 | 0 |
| 5 |         03 No Rhythm Restrictions | 3 | 0 |
| 4 |       08 Beat Time in 6/8 - Orchestrated | 3 | 0 |
| 4 |       09 Beat Time in Other Meters - Melody | 6 | 0 |
| 4 |       10 Beat Time in Other Meters - Orchestrated | 4 | 0 |
| 3 |     02 Count the Beat | 20 | 4 |
| 4 |       01 Count the Beat in 1 | 3 | 0 |
| 4 |       02 Count the Beat in 2 | 6 | 0 |
| 4 |       03 Count the Beat in 3 | 6 | 0 |
| 4 |       04 Count the Beat in 4 | 5 | 0 |
| 2 |   05 Rhythm | 12 | 2 |
| 3 |     01 Count Rhythms | 8 | 0 |
| 3 |     02 Perform Rhythm & Beat Time | 4 | 0 |
| 2 |   06 Scales & Key Signatures | 53 | 2 |
| 3 |     01 Scales & Modes | 46 | 11 |
| 4 |       01 Match Scales & Modes w Names | 5 | 0 |
| 4 |       02 Name Scales & Modes | 5 | 0 |
| 4 |       03 Complete Scales & Modes | 5 | 0 |
| 4 |       04 Write Scales & Modes | 5 | 0 |
| 4 |       05 Write Scale & Mode Interval Patterns | 5 | 0 |
| 4 |       06 Change Notes to Form Scales & Modes | 7 | 0 |
| 4 |       07 Transpose Scales & Modes | 7 | 3 |
| 5 |         01 Transpose by Specified Interval | 4 | 0 |
| 5 |         02 Transpose into Specified Key | 1 | 0 |
| 5 |         03 Transpose from One Staff to Another | 2 | 0 |
| 4 |       08 Write Parallel Scales | 2 | 0 |
| 4 |       09 Write Enharmonic Scales | 2 | 0 |
| 4 |       10 Write Relative Major & Minor Scales | 2 | 0 |
| 4 |       11 Write Scale Degrees | 1 | 0 |
| 3 |     02 Key Signatures | 7 | 2 |
| 4 |       01 Name Tonics for Key Signatures | 5 | 0 |
| 4 |       02 Complete Circle of Fifths | 2 | 0 |
| 2 |   07 Intervals, Chords, Progressions & Cadences | 45 | 4 |
| 3 |     01 Intervals | 10 | 4 |
| 4 |       01 Name Intervals | 3 | 0 |
| 4 |       02 Write Intervals | 3 | 0 |
| 4 |       03 Classify Consonant & Dissonant Intervals | 2 | 0 |
| 4 |       04 Write & Name Interval Inversions | 2 | 0 |
| 3 |     02 Chords | 30 | 5 |
| 4 |       01 Name Chords | 13 | 2 |
| 5 |         01 Triads | 11 | 0 |
| 5 |         02 Add, Sus & 7 Chords | 2 | 0 |
| 4 |       02 Transpose Chords | 1 | 0 |
| 4 |       03 Write & Name Chord Inversions | 4 | 0 |
| 4 |       04 Write Chords from Chord Symbols | 9 | 0 |
| 4 |       05 Write Chords from Roman Numerals | 3 | 0 |
| 3 |     03 Chord Progressions | 2 | 0 |
| 3 |     04 Cadences | 3 | 0 |
| 2 |   08 Score Analysis | 106 | 4 |
| 3 |     01 Tonality | 28 | 2 |
| 4 |       01 Introductory Tonality | 10 | 0 |
| 4 |       02 More Advanced Tonality | 18 | 0 |
| 3 |     02 Forms & Structures | 50 | 3 |
| 4 |       01 Identify Repetition | 6 | 0 |
| 4 |       02 Important Tips on Song Analysis | 2 | 0 |
| 4 |       03 Analyze Form | 42 | 0 |
| 3 |     03 Textures & Textural Devices | 17 | 0 |
| 3 |     04 Genres | 11 | 0 |
| 2 |   09 Conducting | 20 | 4 |
| 3 |     01 Conduct the Beat in 1 | 3 | 0 |
| 3 |     02 Conduct the Beat in 2 | 6 | 0 |
| 3 |     03 Conduct the Beat in 3 | 6 | 0 |
| 3 |     04 Conduct the Beat in 4 | 5 | 0 |
| 2 |   10 Dictation/Transcription | 16 | 3 |
| 3 |     01 Transcribe Rhythm | 8 | 2 |
| 4 |       01 Transcribe Rhythms w Stick Notation | 4 | 0 |
| 4 |       02 Transcribe Rhythms w Notes | 4 | 0 |
| 3 |     02 Transcribe Intervals | 6 | 2 |
| 4 |       01 Transcribe Intervals | 2 | 0 |
| 4 |       02 Transcribe Scales & Modes | 4 | 0 |
| 3 |     03 Transcribe Chords | 2 | 1 |
| 4 |       01 Transcribe Chords | 2 | 0 |
| 2 |   11 Sight Reading | 4 | 0 |
| 2 |   12 Ear Training | 12 | 7 |
| 3 |     01 Sing Specified Intervals | 2 | 0 |
| 3 |     02 Sing Pitches in Triads, Given Triad | 2 | 0 |
| 3 |     03 Sing Pitches in Triads, Given Tonic | 2 | 0 |
| 3 |     04 Identify Interval Types | 2 | 0 |
| 3 |     05 Identify Intervals by Name | 1 | 0 |
| 3 |     06 Identify Chords | 1 | 0 |
| 3 |     07 Chord Progressions & Cadences | 2 | 0 |
| 2 |   13 Auditory Discrimination | 7 | 2 |
| 3 |     01 Compare Musical Features | 5 | 0 |
| 3 |     02 Match Heard Scales & Modes w Notation | 2 | 0 |
| 2 |   14 Aural Recall | 4 | 0 |
| 1 | 02 Writing and Creating Music | 117 | 4 |
| 2 |   01 Notation | 37 | 2 |
| 3 |     01 Create Notation System | 2 | 0 |
| 3 |     02 Notation Basics | 35 | 5 |
| 4 |       01 Notes & Rests | 17 | 3 |
| 5 |         01 Write Notes & Tuplets | 12 | 0 |
| 5 |         02 Write Intervals & Chords | 2 | 0 |
| 5 |         03 Draw Rests | 3 | 0 |
| 4 |       02 Meter & Tempo | 9 | 3 |
| 5 |         01 Draw Time Signatures | 4 | 0 |
| 5 |         02 Draw & Place Barlines | 4 | 0 |
| 5 |         03 Indicate Tempo | 1 | 0 |
| 4 |       03 Building Scores | 3 | 0 |
| 4 |       04 Musical Symbols | 5 | 0 |
| 4 |       05 Lyrics | 1 | 0 |
| 2 |   02 Adapting, Transposing & Arranging | 9 | 3 |
| 3 |     01 Change 1 Element of an Existing Piece | 6 | 0 |
| 3 |     02 Transpose a Piece | 2 | 0 |
| 3 |     03 Arrange Music to Relate to Other Art | 1 | 0 |
| 2 |   03 Composing | 50 | 6 |
| 3 |     01 Rhythm | 6 | 3 |
| 4 |       01 Complete 8-bar Rhythms | 4 | 0 |
| 4 |       02 Compose an 8-bar Rhythm | 1 | 0 |
| 4 |       03 Compose a Rhythmic Rondo | 1 | 0 |
| 3 |     02 Melody | 19 | 4 |
| 4 |       01 Compose from Prompts | 8 | 2 |
| 5 |         01 Compose w 2- & 3-Pitch Pattern Cards | 6 | 0 |
| 5 |         02 Compose from Pictures - All Levels | 2 | 0 |
| 4 |       02 Add Pitches to a Rhythm Sequence | 6 | 0 |
| 4 |       03 Complete an 8-bar Melody | 1 | 0 |
| 4 |       04 Compose Melody for Chord Progression | 4 | 0 |
| 3 |     03 Entire Piece | 18 | 3 |
| 4 |       01 Compose w Given Texture/Textural Device | 8 | 0 |
| 4 |       02 Compose w Given Form or Structure | 5 | 0 |
| 4 |       03 Compose w Given Tonality | 5 | 0 |
| 3 |     04 Orchestration | 3 | 0 |
| 3 |     05 Shaping Musical Material | 1 | 0 |
| 3 |     06 Revising & Reviewing | 3 | 0 |
| 2 |   04 Improvising | 21 | 4 |
| 3 |     01 Sound | 4 | 0 |
| 3 |     02 Rhythm | 5 | 0 |
| 3 |     03 Melody | 9 | 0 |
| 3 |     04 Lyrics | 3 | 0 |
| 1 | 03 Selected Repertoire | 474 | 8 |
| 2 |   01 Selected Bach Keyboard Repertoire | 50 | 0 |
| 2 |   02 Other Piano Repertoire | 43 | 18 |
| 3 |     01 Beethoven | 2 | 0 |
| 3 |     02 Brahms | 1 | 0 |
| 3 |     03 Chopin | 4 | 0 |
| 3 |     04 Clementi | 1 | 0 |
| 3 |     05 Debussy | 2 | 0 |
| 3 |     06 Franck | 1 | 0 |
| 3 |     07 Grieg | 1 | 0 |
| 3 |     08 Handel | 2 | 0 |
| 3 |     09 Haydn | 2 | 0 |
| 3 |     10 Heller | 1 | 0 |
| 3 |     11 Heneghan & Lawson | 1 | 0 |
| 3 |     12 Joplin | 3 | 0 |
| 3 |     13 Liszt | 1 | 0 |
| 3 |     14 Mendelssohn | 2 | 0 |
| 3 |     15 Mozart | 1 | 0 |
| 3 |     16 Mussorgsky | 2 | 1 |
| 4 |       Pictures at an Exhibition | 2 | 0 |
| 3 |     17 Satie | 1 | 0 |
| 3 |     18 Schumann | 15 | 1 |
| 4 |       Album for the Young, Opus 68 | 15 | 0 |
| 2 |   03 Instrumental Repertoire | 18 | 9 |
| 3 |     01 Band | 2 | 2 |
| 4 |       01 Big Band | 1 | 0 |
| 4 |       02 Brass Band | 1 | 0 |
| 3 |     02 Jazz Ensemble | 2 | 0 |
| 3 |     03 Woodwind Quintet | 1 | 0 |
| 3 |     04 Orchestra | 4 | 0 |
| 3 |     05 Chamber Group | 2 | 0 |
| 3 |     06 String Quartet | 1 | 0 |
| 3 |     07 String Instrument and Keyboard | 2 | 0 |
| 3 |     08 Other Ensembles | 3 | 0 |
| 3 |     09 Solo Guitar | 1 | 0 |
| 2 |   04 Songs for Teaching | 265 | 6 |
| 3 |     01 Melodies & Lyrics | 165 | 0 |
| 3 |     02 Orchestrated Songs | 9 | 7 |
| 4 |       01 SATB Choir | 2 | 0 |
| 4 |       02 SSATTB Choir | 1 | 0 |
| 4 |       03 Lead & TTBB Choir | 1 | 0 |
| 4 |       04 Choir & Organ | 2 | 0 |
| 4 |       05 Choir & Piano | 1 | 0 |
| 4 |       06 Choir & Harp | 1 | 0 |
| 4 |       07 Vocalists & Chamber Ensemble | 1 | 0 |
| 3 |     03 Game or Dance Songs | 23 | 0 |
| 3 |     04 Lullabies | 6 | 0 |
| 3 |     05 Carols | 13 | 0 |
| 3 |     06 Songs in World Languages | 49 | 13 |
| 4 |       01 Dutch | 2 | 0 |
| 4 |       02 French | 8 | 0 |
| 4 |       03 German | 10 | 0 |
| 4 |       04 Hebrew | 2 | 0 |
| 4 |       05 Italian | 4 | 0 |
| 4 |       06 Japanese | 2 | 0 |
| 4 |       07 Latin | 4 | 0 |
| 4 |       08 Maori | 1 | 0 |
| 4 |       09 Russian | 3 | 0 |
| 4 |       10 Spanish | 8 | 0 |
| 4 |       11 Swedish | 3 | 0 |
| 4 |       12 Welsh | 1 | 0 |
| 4 |       13 Yiddish | 1 | 0 |
| 2 |   05 Rounds and Canons Collection | 49 | 3 |
| 3 |     01 2-Voice Canons | 11 | 0 |
| 3 |     02 3-Voice Canons | 16 | 0 |
| 3 |     03 4-Voice Canons | 22 | 0 |
| 2 |   06 Poetry for Lyrics | 40 | 0 |
| 2 |   07 Texts for Incidental Music | 5 | 0 |
| 2 |   08 Rhythm Collection | 4 | 0 |
| 1 | 04 Reference | 449 | 5 |
| 2 |   01 Encyclopedia of Scales & Modes | 431 | 2 |
| 3 |     01 Useful Scale Libraries | 273 | 17 |
| 4 |       01 Elem/Primary School Scales, Basic | 4 | 0 |
| 4 |       02 Elem/Primary School Scales, All | 16 | 0 |
| 4 |       03 Secondary School Scales, Basic | 19 | 0 |
| 4 |       04 Secondary School Scales, All | 24 | 0 |
| 4 |       05 Church Modes | 7 | 0 |
| 4 |       06 Church Modes & Variations | 7 | 0 |
| 4 |       07 All Creator Scales in One Score | 1 | 0 |
| 4 |       08 Tritonic Scales (3 pitches) | 2 | 0 |
| 4 |       09 Tetratonic Scales (4 pitches) | 2 | 0 |
| 4 |       10 Pentatonic Scales (5 pitches) | 27 | 0 |
| 4 |       11 Hexatonic Scales (6 pitches) | 15 | 0 |
| 4 |       12 Heptatonic Scales (7 pitches) | 93 | 0 |
| 4 |       13 Octatonic Scales (8 pitches) | 19 | 0 |
| 4 |       14 Twelve-tone Scales (12 pitches) | 2 | 0 |
| 4 |       15 Scales Commonly Used in Jazz All-in-1 | 1 | 0 |
| 4 |       16 Palindrome and Symmetrical Scales | 22 | 2 |
| 5 |         01 Palindrome Scales | 12 | 0 |
| 5 |         02 Symmetrical Scales | 10 | 0 |
| 4 |       17 C Scales Sharing Notes w C Major | 12 | 0 |
| 3 |     02 Separate Scales Used in Creator | 158 | 0 |
| 2 |   02 Chord Library | 5 | 0 |
| 2 |   03 Instrumental & Vocal Ranges | 9 | 0 |
| 2 |   04 US & British Music Terms Compared | 2 | 0 |
| 2 |   05 Keyboard Handouts | 2 | 0 |
| 1 | 05 Posters, Flashcards & Games | 190 | 3 |
| 2 |   01 Posters | 180 | 8 |
| 3 |     01 Circle of Fifths & Relative Keys | 2 | 0 |
| 3 |     02 Clefs | 6 | 0 |
| 3 |     03 Instrumental Graphics | 92 | 2 |
| 4 |       01 Instrument Families | 7 | 0 |
| 4 |       02 Individual Instruments | 85 | 0 |
| 3 |     04 Key Signatures | 13 | 0 |
| 3 |     05 Notes | 26 | 2 |
| 4 |       01 US Note Durations | 13 | 0 |
| 4 |       02 UK Note Durations | 13 | 0 |
| 3 |     06 Rests | 24 | 2 |
| 4 |       01 US Rest Durations | 12 | 0 |
| 4 |       02 UK Rest Durations | 12 | 0 |
| 3 |     07 Scales | 15 | 0 |
| 3 |     08 More Posters | 2 | 0 |
| 2 |   02 Flashcards | 7 | 0 |
| 2 |   03 Games | 3 | 0 |
| 1 | 06 UK KS3 and GCSE Projects | 33 | 7 |
| 2 |   01 African Drumming KS3 | 5 | 0 |
| 2 |   02 Blues (12-bar) KS3 | 4 | 0 |
| 2 |   03 Composing to Create a Specific Mood KS3/GCSE | 4 | 0 |
| 2 |   04 Pop Songs (Reggae) KS3/GCSE | 3 | 0 |
| 2 |   05 Pop Songs (Dance Grooves) GCSE | 4 | 0 |
| 2 |   06 Serialism GCSE | 4 | 0 |
| 2 |   07 Blues (Arranging) GCSE | 9 | 0 |

## All 1726 worksheets
| # | Category path | Worksheet name (exact) | File |
|---|---|---|---|
| 1 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 01a Match Notes w Names RL1 US | 01aMatchNoteswNamesRL1US.sib |
| 2 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 01b Match Notes w Names RL1 UK | 01bMatchNoteswNamesRL1UK.sib |
| 3 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 02a Match Notes w Names RL2 US | 02aMatchNoteswNamesRL2US.sib |
| 4 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 02b Match Notes w Names RL2 UK | 02bMatchNoteswNamesRL2UK.sib |
| 5 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 03a Match Notes w Names RL3 US | 03aMatchNoteswNamesRL3US.sib |
| 6 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 03b Match Notes w Names RL3 UK | 03bMatchNoteswNamesRL3UK.sib |
| 7 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 04a Match Notes w Names RL4 US | 04aMatchNoteswNamesRL4US.sib |
| 8 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 01 Match Notes w Names | 04b Match Notes w Names RL4 UK | 04bMatchNoteswNamesRL4UK.sib |
| 9 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 02 Name Notes (Duration) | 01 Name Notes RL1 | 01NameNotesRL1.sib |
| 10 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 02 Name Notes (Duration) | 02 Name Notes RL2 | 01NameNotesRL2.sib |
| 11 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 02 Name Notes (Duration) | 03 Name Notes RL3 | 03NameNotesRL3.sib |
| 12 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 02 Name Notes (Duration) | 04 Name Notes RL4 | 04NameNotesRL4.sib |
| 13 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 01 Evaluate Notes RL1 | EvaluateNotesRL1.sib |
| 14 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 02 Evaluate Notes RL2 | EvaluateNotesRL2.sib |
| 15 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 03a Evaluate Notes RL3 | EvaluateNotesRL3a.sib |
| 16 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 03b Evaluate Notes RL3 | EvaluateNotesRL3b.sib |
| 17 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 04a Evaluate Notes RL4 | EvaluateNotesRL4a.sib |
| 18 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 03 Evaluate Notes | 04b Evaluate Notes RL4 | EvaluateNotesRL4b.sib |
| 19 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 04 Evaluate Tuplets | 01 Evaluate Tuplets RL4 | 01EvaluateTupletsRL4.sib |
| 20 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 01 Evaluate Note Equations RL1 | 01EvaluateNoteEquationsRL1.sib |
| 21 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 02 Evaluate Note Equations RL2 | EvaluateNoteEquationsRL2.sib |
| 22 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 03a Evaluate Note Equations RL3 | EvaluateNoteEquationsRL3a.sib |
| 23 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 03b Evaluate Note Equations RL3 | EvaluateNoteEquationsRL3b.sib |
| 24 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 04a Evaluate Note Equations RL4 | EvaluateNoteEquationsRL4a.sib |
| 25 | 01 Elements of Music › 01 Notes & Rests › 01 Note Duration › 05 Evaluate Note Equations | 04b Evaluate Note Equations RL4 | EvaluateNoteEquationsRL4b.sib |
| 26 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 01 Match Pitches w Names, Treble | 01MatchPitcheswNames,Treble.sib |
| 27 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 02 Match Pitches w Names, Bass | 02MatchPitcheswNames,Bass.sib |
| 28 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 03 Match Pitches w Names, Grand Staff | 03MatchPitcheswNames,Grands.sib |
| 29 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 04 Match Pitches w Names, Grand Staff | 04MatchPitcheswNames,GrandS.sib |
| 30 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 05 Match Pitches w Names, Alto | 05MatchPitcheswNames,Alto.sib |
| 31 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 01 Match Pitches w Names | 06 Match Pitches w Names, Tenor | 06MatchPitcheswNames,Tenor.sib |
| 32 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 01 Name All Lines, Spaces, Treble | 01NameLinesSpacesTreble.sib |
| 33 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 02 Name All Lines, Spaces, Bass | 02NameAllLines,Spaces,Bass.sib |
| 34 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 03 Name All Lines, Spaces, Alto | 03NameAllLines,Spaces,Alto.sib |
| 35 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 04 Name All Lines, Spaces, Tenor | 04NameAllLines,Spaces,Tenor.sib |
| 36 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 05 Name Pitches, Treble | 05NamePitches,Treble.sib |
| 37 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 06 Name Pitches, Bass | 06NamePitches,Bass.sib |
| 38 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 07 Name Pitches, Treble-Bass | 07NamePitches,Treble-Bass.sib |
| 39 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 08 Name Pitches, Treble-Bass | 08NamePitches,Treble-Bass.sib |
| 40 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 09 Name Pitches, Alto | 09NamePitches,Alto..sib |
| 41 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 10 Name Pitches, Tenor | 10NamePitches,Tenor.sib |
| 42 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 11 Spell Words, Treble | 11SpellWords,Treble.sib |
| 43 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 12 Spell Words, Treble-Bass | 12SpellWords,Treble-Bass.sib |
| 44 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 13 Spell Words, Treble-Bass | 13SpellWords,Treble-Bass.sib |
| 45 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 02 Name Notes (Pitch) | 14 Spell Words, Treble-Bass | 14SpellWords,treble-Bass.sib |
| 46 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 03 Name Enharmonic Pitches | 01 Name Enharmonic Pitches, Treble | 01NameEnhPitchesTreble.sib |
| 47 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 03 Name Enharmonic Pitches | 02 Name Enharmonic Pitches, Bass | 02NameEnharmonicPitches,Bas.sib |
| 48 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 03 Name Enharmonic Pitches | 03 Name Enharmonic Pitches, Alto | 03NameEnharmonicPitches,Alt.sib |
| 49 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 03 Name Enharmonic Pitches | 04 Name Enharmonic Pitches, Tenor | 04NameEnharmonicPitches,Ten.sib |
| 50 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 01 Match Pitches, Treble & Treble | 03MatchPitches,Treble&Trebl.sib |
| 51 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 02 Match Pitches, Treble & Treble | 04MatchPitches,Treble&Trebl.sib |
| 52 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 03 Match Pitches, Bass & Bass | 05MatchPitches,Bass&Bass.sib |
| 53 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 04 Match Pitches, Bass & Bass | 06MatchPitches,Bass&Bass.sib |
| 54 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 05 Match Pitches, Treble & Bass  | 01MatchPitches,Treble&Bass.sib |
| 55 | 01 Elements of Music › 01 Notes & Rests › 02 Pitch › 04 Match Pitches Shown Two Ways | 06 Match Pitches, Treble & Bass | 02MatchPitches,Treble&Bass.sib |
| 56 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 01 Match Rests w Names | 01a Match Rests w Names RL2 US | 01aMatchRestswNamesRL2US.sib |
| 57 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 01 Match Rests w Names | 01b Match Rests w Names RL2 UK | 01bMatchRestswNamesRL2UK.sib |
| 58 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 01 Match Rests w Names | 02a Match Rests w Names RL3-4 US | 02aMatchRestswNamesRL3-4.sib |
| 59 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 01 Match Rests w Names | 02b Match Rests w Names RL3-4 UK | 02bMatchRestswNamesRL3-4UK.sib |
| 60 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 02 Name Rests | 01 Name Rests RL2 | 01NameRestsRL2.sib |
| 61 | 01 Elements of Music › 01 Notes & Rests › 03 Rests › 02 Name Rests | 02 Name Rests RL3-4 | 02NameRestsRL3-4.sib |
| 62 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 01 Evaluate Notes & Rests RL1 | EvaluateNotes&RestsRL1.sib |
| 63 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 02 Evaluate Notes & Rests RL2 | EvaluateNotes&RestsRL2.sib |
| 64 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 03a Evaluate Notes & Rests RL3 | EvaluateNotes&RestsRL3a.sib |
| 65 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 03b Evaluate Notes & Rests RL3 | EvaluateNotes&RestsRL3b.sib |
| 66 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 04a Evaluate Notes & Rests RL4 | EvaluateNotes&RestsRL4a.sib |
| 67 | 01 Elements of Music › 01 Notes & Rests › 04 Notes & Rests › 01 Evaluate Notes & Rests | 04b Evaluate Notes & Rests RL4 | EvaluateNotes&RestsRL4b.sib |
| 68 | 01 Elements of Music › 02 Dynamics › 01 Match Dynamic Markings w Meanings | 01 Match Dynamics w Names  | 01MatchDynamicswNames.sib |
| 69 | 01 Elements of Music › 02 Dynamics › 01 Match Dynamic Markings w Meanings | 02 Match Dynamics w Names | 02MatchDynamicswNames.sib |
| 70 | 01 Elements of Music › 02 Dynamics › 02 Name Dynamic Markings | 01 Name Dynamic Markings | 01NameDynamicMarkings.sib |
| 71 | 01 Elements of Music › 02 Dynamics › 02 Name Dynamic Markings | 02 Name Dynamic Markings | 02NameDynamicsMarkings.sib |
| 72 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01a Match Common Instruments w Names | 01aMatchComInstwNames.sib |
| 73 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01b Match Brass w Names | 01bMatchBrasswNames.sib |
| 74 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01c Match Woodwinds w Names | 01cMatchWoodwindswNames.sib |
| 75 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01d Match Strings w Names | 01dMatchStringswNames.sib |
| 76 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01e Match Pitched Percussion w Names | 01eMatchPitchPercwNames.sib |
| 77 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 01f Match Unpitched Percussion w Names | 01fMatchUnpitchPercwNames.sib |
| 78 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 02a Match Symph/Cncrt Band Instruments w Names | 02aMatchSymphCncrt.BandInst.sib |
| 79 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 02b Match Marching Band Instruments w Names | 02bMatchMarchingBandInstr.w.sib |
| 80 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 02c Match Jazz Band Instruments w Names | 02cMatchJazzBandInstruments.sib |
| 81 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 02d Match Orchestra Instruments w Names | 02dMatchOrchestraInstrument.sib |
| 82 | 01 Elements of Music › 03 Timbre/Tone Color › 01 Match Pictures w Instrument Names | 03 Match Keyboard Instruments w Names | 03MatchKeyboardswNames.sib |
| 83 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01a Name Common Instruments  | 01aNameCommonInstruments.sib |
| 84 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01b Name Brass | 01bNameBrass.sib |
| 85 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01c Name Woodwinds | 01cNameWoodwinds.sib |
| 86 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01d Name Strings | 01dNameStrings.sib |
| 87 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01e Name Pitched Percussion | 01eNamePitchedPercussion.sib |
| 88 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 01f Name Unpitched Percussion | 01fNameUnpitchedPercussion.sib |
| 89 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 02a Name Symph/Cncrt Band Instruments | 02aNameSymphCncrtBandInstru.sib |
| 90 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 02b Name Marching Band Instruments | 02bNameMarchingBandInstrume.sib |
| 91 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 02c Name Jazz Band Instruments | 02cNameJazzBandInstruments.sib |
| 92 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 02d Name Orchestra Instruments | 02dNameOrchestraInstruments.sib |
| 93 | 01 Elements of Music › 03 Timbre/Tone Color › 02 Name Pictured Instruments | 03 Name Keyboard Instruments | 03NameKeyboards.sib |
| 94 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01a Identify Common Instruments | 01aIdentifyCommonInst.sib |
| 95 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01b Identify Brass Instruments | 01bIdentifyBrassInstruments.sib |
| 96 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01c Identify Woodwind Instruments | 01cIdentifyWoodwindInst.sib |
| 97 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01d Identify String Instruments | 01dIdentifyStringInst.sib |
| 98 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01e Identify Pitched Percussion Instruments | 01eIdentPitchedPercInstr.sib |
| 99 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 01f Identify Unpitched Percussion Instruments | 01fIdentifyUnpitchPercInst.sib |
| 100 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 02a Identify Symph/Cncrt Band Instruments | 02aIdentifySymphCncrtBandIn.sib |
| 101 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 02b Identify Marching Band Instruments | 02bIdentifyMarchingBandInst.sib |
| 102 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 02c Identify Orchestra Instruments | 02cIdentifyOrchestraInstrum.sib |
| 103 | 01 Elements of Music › 03 Timbre/Tone Color › 03 Identify Instruments | 02d Identify Keyboard Instruments | 02dIdentifyKeyboardInstrume.sib |
| 104 | 01 Elements of Music › 03 Timbre/Tone Color › 04 Name Instrument Families | 01 Instrument Families from Group Drawings | 01InstrumentFamiliesfromGro.sib |
| 105 | 01 Elements of Music › 03 Timbre/Tone Color › 04 Name Instrument Families | 02 Common Instruments from Single Drawings | 02CommonInstrumentsfromSing.sib |
| 106 | 01 Elements of Music › 03 Timbre/Tone Color › 04 Name Instrument Families | 03 Common Instruments from Names | 03CommonInstrumentsfromName.sib |
| 107 | 01 Elements of Music › 03 Timbre/Tone Color › 04 Name Instrument Families | 04 Less Common Instruments from Drawings | 04LessCommonInstrumentsfrom.sib |
| 108 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01a Little Sally Water  RL1 | 01aLittleSallyWaterRL1.sib |
| 109 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01b Rain, Rain, Go Away RL1 | 01bRain,Rain,GoAwayRL1.sib |
| 110 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01c Twinkle, Twinkle RL1 | 01cTwinkleTwinkleRL1.sib |
| 111 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 01a Dans le forêt lointaine RL3 | 01aDansleforetlointaineRL3.sib |
| 112 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 01b Zeg moeder, waar ist Jan? RL3 | 01bZegmoeder,waaristJanRL3.sib |
| 113 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 02 Barnyard Song RL3 | 02BarnyardSongRL3.sib |
| 114 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 03 No Rhythm Restrictions | 01 She'll Be Comin' Around the Mtn RL3 | 01ShellBeCominAroundtheMtnR.sib |
| 115 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 03 No Rhythm Restrictions | 02 Ama Lama Cooma Lama RL3 | 02AmaLamaCoomaLamaRL3.sib |
| 116 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 01 Beat Time in 2/4 - Melody › 03 No Rhythm Restrictions | 03 Uncle Joe RL4 | 03UncleJoeRL4.sib |
| 117 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 02 Beat Time in 2/4 - Orchestrated | 01 Pera Stous Pera Kampous  | 01PeraStousPeraKampous.sib |
| 118 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 02 Beat Time in 2/4 - Orchestrated | 02 Something Doing  | 02SomethingDoing.sib |
| 119 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 02 Beat Time in 2/4 - Orchestrated | 03 Jupiter  | 03Jupiter.sib |
| 120 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01a Threshing Song RL1 | 01aThreshingSongRL1.sib |
| 121 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01b Oh, How Lovely Is the Evening RL1 | 01bOhHowLovelyRL1.sib |
| 122 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01c Tryggare kan ingen vara RL1 | 01cTryggarekaningenvaraRL1.sib |
| 123 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 01 Down in the Valley RL1 | 01DownintheValleyRL1.sib |
| 124 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 02 El Coquí RL1 | 02ElCoquiRL1.sib |
| 125 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 03 Scarborough Fair RL3 | 02ScarboroughFairRL3.sib |
| 126 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 03 No Rhythm Restrictions | 01 I'll Give My Love an Apple RL3 | 01IllGiveMyLoveanAppleRL3.sib |
| 127 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 03 No Rhythm Restrictions | 02 Moosehead Lake RL3 | 02MooseheadLakeRL3.sib |
| 128 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 03 Beat Time in 3/4 - Melody › 03 No Rhythm Restrictions | 03 Wayfarin' Stranger RL3 | 03WayfarinStrangerRL3.sib |
| 129 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 04 Beat Time in 3/4 - Orchestrated | 01 German Dance No. 1 | 01GermanDanceNo.1.sib |
| 130 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 04 Beat Time in 3/4 - Orchestrated | 02 Gymnopédie No. 1 | 02GymnopedieNo.1.sib |
| 131 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 04 Beat Time in 3/4 - Orchestrated | 03 Sugar Syrup Waltz | 03SugarSyrupWaltz34.sib |
| 132 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01a Frère Jacques RL2 | 01aFrreJacquesRL2.sib |
| 133 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01b Hush, Little Baby RL2 | 01bHush,LittleBabyRL2.sib |
| 134 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01c Sakura RL2 | 01cSakuraRL2.sib |
| 135 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 01 Now Thank We All Our God RL2 | 01NowThankWeAllOurGodRL2.sib |
| 136 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 02 The Jam on Gerry's Rocks RL3 | 02TheJamonGerrysRocksRL3.sib |
| 137 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 02 Limited Note Values w Pick-Up, Ties | 03 The Riddle Song RL3 | 03TheRiddleSongRL3.sib |
| 138 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 03 No Rhythm Restrictions | 01 Uncle Joe RL3 | 01UncleJoeRL3.sib |
| 139 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 03 No Rhythm Restrictions | 02 Drill, Ye Tarriers RL3 | 02Drill,YeTarriersRL3.sib |
| 140 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 05 Beat Time in 4/4 - Melody › 03 No Rhythm Restrictions | 03 Blind Man RL4 | 03BlindManRL4.sib |
| 141 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 06 Beat Time in 4/4 - Orchestrated | 01 The Happy Farmer | 01TheHappyFarmer.sib |
| 142 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 06 Beat Time in 4/4 - Orchestrated | 02 Hebrides  | 02Hebrides.sib |
| 143 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 06 Beat Time in 4/4 - Orchestrated | 03 Son Maniguero | 03SonManiguero44.sib |
| 144 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01a I Love the Mountains RL3 | 01aILovetheMountainsRL3.sib |
| 145 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01b Oats, Peas, Beans & Barley RL3 | 01bOatsPeasBeansRL3.sib |
| 146 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 01 Limited Note Values, No Pick-Up, Ties | 01c Pop Goes the Weasel RL3 | 01cPopGoestheWeaselRL3.sib |
| 147 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 02 Limited Note Values w Pick-Up, Ties | 01 The Farmer in the Dell RL3 | 02TheFarmerintheDellRL3.sib |
| 148 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 02 Limited Note Values w Pick-Up, Ties | 02 Haul Away Joe RL3 | 03HaulAwayJoeRL3.sib |
| 149 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 03 No Rhythm Restrictions | 01 Skye Boat Song RL4 | 01SkyeBoatSongRL4.sib |
| 150 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 03 No Rhythm Restrictions | 02 A Man With a Wry Nose RL4 | 02AManWithaWryNoseRL4.sib |
| 151 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 07 Beat Time in 6/8 - Melody › 03 No Rhythm Restrictions | 03 Let Simon's Beard Alone RL4 | 03LetSimonsBeardAloneRL4.sib |
| 152 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 08 Beat Time in 6/8 - Orchestrated | 01 Hunting Song  | 01HuntingSong.sib |
| 153 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 08 Beat Time in 6/8 - Orchestrated | 02 Greensleeves  | 02Greensleeves.sib |
| 154 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 08 Beat Time in 6/8 - Orchestrated | 03 Blue Danube  | 03BlueDanube.sib |
| 155 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 01 Cape Cod Girls ¢ | 01CapeCodGirls-cut.sib |
| 156 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 02 Huron Carol 2/2 | 02HuronCarol22.sib |
| 157 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 03 Santa Lucia 3/8 | 03SantaLucia38_1561.sib |
| 158 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 04 Amazing Grace 9/8 | 04AmazingGrace98.sib |
| 159 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 05 Masters in This Hall 12/8 | 05MastersinThisHall128.sib |
| 160 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 09 Beat Time in Other Meters - Melody | 06 The Angel Gabriel Mixed Meter | 06TheAngelGabrielMixedMeter.sib |
| 161 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 10 Beat Time in Other Meters - Orchestrated | 01 Für Elise 3/8 | 01FurElise38.sib |
| 162 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 10 Beat Time in Other Meters - Orchestrated | 02 Double Violin Concerto 12/8 | 02DoubleViolinConcerto128.sib |
| 163 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 10 Beat Time in Other Meters - Orchestrated | 03 Sarabande 3/2 | 03Sarabande32.sib |
| 164 | 01 Elements of Music › 04 Meter & Tempo › 01 Beat Time › 10 Beat Time in Other Meters - Orchestrated | 04 Liebestraüme 6/4 | 04Liebestraume64.sib |
| 165 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 01 Count the Beat in 1 | 01 Blue Danube Waltz 3/4 | BlueDanubeWaltz34.sib |
| 166 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 01 Count the Beat in 1 | 02 Minute Waltz 3/4 | MinuteWaltz34.sib |
| 167 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 01 Count the Beat in 1 | 03 Two-Part Invention No. 4 3/8 | Two-PartInventionNo.438.sib |
| 168 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 01 The Poor Orphan 2/4 | ThePoorOrphan24.sib |
| 169 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 02 Golliwog's Cake Walk 2/4 | GolliwogsCakeWalk24.sib |
| 170 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 03 Sonatina (Clementi) ¢ | SonatinaClementi-cut.sib |
| 171 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 04 Harry's Boogie 2/2 (Swung) | HarrysBoogie22Swung.sib |
| 172 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 05 The Horseman 6/8 | TheHorseman68.sib |
| 173 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 02 Count the Beat in 2 | 06 Jabberwock 6/8-2/4 | Jabberwock68-24.sib |
| 174 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 01 Allegretto (Franck) 3/4 | AllegrettoFranck34.sib |
| 175 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 02 Jupiter 3/4 | Jupiter34.sib |
| 176 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 03 Minuet in G 3/4 | MinuetinG34.sib |
| 177 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 04 Sonatina (Clementi) 3/8 | SonatinaClementi38.sib |
| 178 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 05 Two-Part Invention No. 10 9/8 | Two-PartInventionNo.1098.sib |
| 179 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 03 Count the Beat in 3 | 06 Sarabande (Handel) 3/2 | SarabandeHandel32.sib |
| 180 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 04 Count the Beat in 4 | 01 A Thousand Years 4/4 | AThousandYears44.sib |
| 181 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 04 Count the Beat in 4 | 02 Little Piece C | LittlePieceC.sib |
| 182 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 04 Count the Beat in 4 | 03 Double Violin Concerto 12/8 | DoubleViolinConcerto128.sib |
| 183 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 04 Count the Beat in 4 | 04 Wade in the Water 4/8 | 05WadeintheWater48_1905.sib |
| 184 | 01 Elements of Music › 04 Meter & Tempo › 02 Count the Beat › 04 Count the Beat in 4 | 05 Witch Hunt C | WitchHuntC.sib |
| 185 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 01 Count Rhythms w Notes Only RL1 | 01CountRhythmswNotesOnlyRL1.sib |
| 186 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 02 Count Rhythms w Notes Only RL2 | 02CountRhythmswNotesOnlyRL2.sib |
| 187 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 03 Count Rhythms w Notes Only RL3 | 03CountRhythmswNotesOnlyRL3.sib |
| 188 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 04 Count Rhythms w Notes Only RL4 | 04CountRhythmswNotesOnlyRL4.sib |
| 189 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 05 Count Rhythms w Notes & Rests RL1 | 05CountRhythmswNotes&RestsR.sib |
| 190 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 06 Count Rhythms w Notes & Rests RL2 | 06CountRhythmswNotes&RestsR.sib |
| 191 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 07 Count Rhythms w Notes & Rests RL3 | 07CountRhythmswNotes&RestsR.sib |
| 192 | 01 Elements of Music › 05 Rhythm › 01 Count Rhythms | 08 Count Rhythms w Notes & Rests RL4 | 08CountRhythmswNotes&RestsR.sib |
| 193 | 01 Elements of Music › 05 Rhythm › 02 Perform Rhythm & Beat Time | 01 Perform Rhythm & Beat Time RL1 | 01PerformRhythm&BeatTimeRL1.sib |
| 194 | 01 Elements of Music › 05 Rhythm › 02 Perform Rhythm & Beat Time | 02 Perform Rhythm & Beat Time RL2 | 02PerformRhythm&BeatTimeRL2.sib |
| 195 | 01 Elements of Music › 05 Rhythm › 02 Perform Rhythm & Beat Time | 03 Perform Rhythm & Beat Time RL3 | 03PerformRhythm&BeatTimeRL3.sib |
| 196 | 01 Elements of Music › 05 Rhythm › 02 Perform Rhythm & Beat Time | 04 Perform Rhythm & Beat Time RL4 | 04PerformRhythm&BeatTimeRL4.sib |
| 197 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 01 Match Scales & Modes w Names | 01 Match Scales & Modes w Names SL1 | 01MatchScalesModesSL1.sib |
| 198 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 01 Match Scales & Modes w Names | 02 Match Scales & Modes w Names SL2 | 02MatchScales-ModeswNamesSL.sib |
| 199 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 01 Match Scales & Modes w Names | 03 Match Scales & Modes w Names SL3 | 03MatchScales-ModeswNamesSL.sib |
| 200 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 01 Match Scales & Modes w Names | 04 Match Scales & Modes w Names SL4 | 04MatchScales-ModeswNamesSL.sib |
| 201 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 01 Match Scales & Modes w Names | 05 Match Church Modes & Names | 05MatchChurchModes&Names.sib |
| 202 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 02 Name Scales & Modes | 01 Name Scales & Modes SL1 | 01NameScalesSL1.sib |
| 203 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 02 Name Scales & Modes | 02 Name Scales & Modes SL2 | 02NameScalesSL2.sib |
| 204 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 02 Name Scales & Modes | 03 Name Scales & Modes SL3 | 03NameScalesSL3.sib |
| 205 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 02 Name Scales & Modes | 04 Name Scales & Modes SL4 | 04NameScalesSL4.sib |
| 206 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 02 Name Scales & Modes | 05 Name Church Modes | 05NameChurchModes.sib |
| 207 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 03 Complete Scales & Modes | 01 Complete Scales & Modes SL1 | 01CompleteScales&ModesSL1.sib |
| 208 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 03 Complete Scales & Modes | 02 Complete Scales & Modes SL2 | 02CompleteScales&ModesSL2.sib |
| 209 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 03 Complete Scales & Modes | 03 Complete Scales & Modes SL3 | 03CompleteScales&ModesSL3.sib |
| 210 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 03 Complete Scales & Modes | 04 Complete Scales & Modes SL4 | 04CompleteScales&modesSL4.sib |
| 211 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 03 Complete Scales & Modes | 05 Complete Church Modes | 05CompleteChurchModes.sib |
| 212 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 04 Write Scales & Modes | 01 Write Scales & Modes SL1 | 01WriteScales&ModesSL1.sib |
| 213 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 04 Write Scales & Modes | 02 Write Scales & Modes SL2 | 02WriteScales&ModesSL2.sib |
| 214 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 04 Write Scales & Modes | 03 Write Scales & Modes SL3 | 03WriteScales&ModesSL3.sib |
| 215 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 04 Write Scales & Modes | 04 Write Scales & Modes SL4 | 04WriteScales&ModesSL4.sib |
| 216 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 04 Write Scales & Modes | 05 Write Church Modes | 05WriteChurchModes.sib |
| 217 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 05 Write Scale & Mode Interval Patterns | 01 Write Patterns for Scales-Modes SL1 | 01IntervalPatternsSL1.sib |
| 218 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 05 Write Scale & Mode Interval Patterns | 02 Write Patterns for Scales-Modes SL2 | 02IntervalPatternsSL2.sib |
| 219 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 05 Write Scale & Mode Interval Patterns | 03 Write Patterns for Scales-Modes SL3 | 03IntervalPatternsSL3.sib |
| 220 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 05 Write Scale & Mode Interval Patterns | 04 Write Patterns for Scales-Modes SL4 | 04IntervalPatternsSL4.sib |
| 221 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 05 Write Scale & Mode Interval Patterns | 05 Write Patterns for Church Modes | 05IntervalPatterns-Churchmo.sib |
| 222 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 01 Change to Form Major Scales | 01IonianHeptScalesMaj.sib |
| 223 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 02 Change to Form Natural Minor Scales | 02AeolianHeptatonicScalesMi.sib |
| 224 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 03 Change to Form Major Pentatonic Scales | 03MajorPentatonicScales.sib |
| 225 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 04 Change to Form Minor Pentatonic Scales | 04MinorPentatonicScales.sib |
| 226 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 05 Change to Form Harmonic Minor Scales | 05HarmonicMinorScales.sib |
| 227 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 06 Change to Form Melodic Minor Scales | 06MelodicMinorScales.sib |
| 228 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 06 Change Notes to Form Scales & Modes | 07 Change to Form Church Modes | 07ChurchModes.sib |
| 229 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 01 Transpose by Specified Interval | 01 Transpose by an Octave  | 01TransposebyanOctave.sib |
| 230 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 01 Transpose by Specified Interval | 02 Transpose by a Minor 2nd | 02TransposebyaMinor2nd_605.sib |
| 231 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 01 Transpose by Specified Interval | 03 Transpose by a Major 3rd | 03TransposebyaMajor3rd_606.sib |
| 232 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 01 Transpose by Specified Interval | 04 Transpose by a Perfect 5th | 04TransposebyaPerfect5th.sib |
| 233 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 02 Transpose into Specified Key | 01 Transpose into a Specified Key | 01TransposeintoaSpecifiedKe.sib |
| 234 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 03 Transpose from One Staff to Another | 01 Transpose from Treble to Bass | 01TransposefromTrebletoBass.sib |
| 235 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 07 Transpose Scales & Modes › 03 Transpose from One Staff to Another | 02 Transpose from Bass to Treble | 02TransposefromBasstoTreble.sib |
| 236 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 08 Write Parallel Scales | 01 Write Parallel Minor, Given Major | 01WriteParallelMinor,GivenM.sib |
| 237 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 08 Write Parallel Scales | 02 Write Parallel Major, Given Minor | 02WriteParallelMajor,GivenM.sib |
| 238 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 09 Write Enharmonic Scales | 01 Write Major Enharmonic Scales | 01WriteIonianEnharmonicScal.sib |
| 239 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 09 Write Enharmonic Scales | 02 Write Any Minor Enharmonic Scale | 02WriteAnyMinorEnharmonicSc.sib |
| 240 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 10 Write Relative Major & Minor Scales | 01 Write Minor, Given Major | 01WriteAeolian,GivenIonian.sib |
| 241 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 10 Write Relative Major & Minor Scales | 01 Write Major, Given Minor | 01WriteIonian,GivenAeolian.sib |
| 242 | 01 Elements of Music › 06 Scales & Key Signatures › 01 Scales & Modes › 11 Write Scale Degrees | 01 Write Scale Degrees in Songs | 01WriteScaleDegreesinSongs.sib |
| 243 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 01 Name Tonics for Key Signatures | 01 Up to 3 Flats & Sharps, Major | 01Upto3Flats&SharpsIonian.sib |
| 244 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 01 Name Tonics for Key Signatures | 02 Four or More Flats & Sharps, Major | 02FourorMoreFlatsandSharps,.sib |
| 245 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 01 Name Tonics for Key Signatures | 03 Up to 3 Flats & Sharps, Major & Minor | 03Upto3FlatsandSharps,All.sib |
| 246 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 01 Name Tonics for Key Signatures | 04 Four or More Flats & Sharps, Major & Minor | 04Fourormoreflatsandsharps,.sib |
| 247 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 01 Name Tonics for Key Signatures | 05 All Key Signatures, Major & Minor | 05AllKeySignatures,Ionian&A.sib |
| 248 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 02 Complete Circle of Fifths | 01 Complete with Tonics | 01CompletewithTonics_574.sib |
| 249 | 01 Elements of Music › 06 Scales & Key Signatures › 02 Key Signatures › 02 Complete Circle of Fifths | 02 Complete with Key Signatures | 02CompletewithKeySignatures.sib |
| 250 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 01 Name Intervals | 01 Name Harmonic Interval & Number | 01NameHarmonicInterval.sib |
| 251 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 01 Name Intervals | 02 Name Harmonic Interval, Number & Quality | 02NameHarmonicInterval.sib |
| 252 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 01 Name Intervals | 03 Name Harmonic Interval, Number & Quality | 03NameHarmonicInterval.sib |
| 253 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 02 Write Intervals | 01 Complete Interval, Given Tonic & Number | 01CompleteIntGivenTonic.sib |
| 254 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 02 Write Intervals | 02 Complete, Given Tonic, Number & Quality | 02Complete,GivenTonic,.sib |
| 255 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 02 Write Intervals | 03 Complete, Given Tonic, Number & Quality | 03Complete,Giventonic,.sib |
| 256 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 03 Classify Consonant & Dissonant Intervals | 01 Classify Consonant & Dissonant Intervals | 01ClssCons-DissIntervals.sib |
| 257 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 03 Classify Consonant & Dissonant Intervals | 02 Classify Consonant & Dissonant Intervals | 02ClassifyConsonant-Dissona.sib |
| 258 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 04 Write & Name Interval Inversions | 01 Write Major, Minor & Perfect Inversions | 01WriteMajor,Minor,&PerfInv.sib |
| 259 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 01 Intervals › 04 Write & Name Interval Inversions | 02 Name Major, Minor & Perfect Inversions | 02NameMajor,Minor,&PerfectI.sib |
| 260 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 01a Major, Root Position, Treble | 01aMajorRootPosTreble.sib |
| 261 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 01b Major, Root Position, Bass | 01bMajor,RootPosition,Bass.sib |
| 262 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 02a Minor, Root Position, Treble | 02aMinor,RootPosition,Trebl.sib |
| 263 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 02b Minor, Root Position, Bass | 02bMinor,RootPosition,Bass.sib |
| 264 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 03 Major & Minor, Root Pos., Treble <4b/# | 03Major&Minor,RootPos.sib |
| 265 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 04 Major & Minor, Root Position, Treble | 04Major&Minor,RootPosition,.sib |
| 266 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 05a Diminished, Root Position, Treble | 05aDiminished,RootPosition,.sib |
| 267 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 05b Diminished, Root Position, Bass | 05bDiminished,RootPosition,.sib |
| 268 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 06a Augmented, Root Position Treble | 06aAugmented,RootPositionTr.sib |
| 269 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 06b Augmented, Root Position, Bass | 06bAugmented,RootPosition,B.sib |
| 270 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 01 Triads | 07 Maj, Min, Aug, Dim, Rt <4b/# Treble | 07Maj,Min,Aug,Dim,Rt4b.sib |
| 271 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 02 Add, Sus & 7 Chords | 01 Add & Sus Triads & Tetrachords | 01Add&SusTriads&Tetrachords.sib |
| 272 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 01 Name Chords › 02 Add, Sus & 7 Chords | 02 Basic 7 chords <2b/# | 02Basic7chords2b.sib |
| 273 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 02 Transpose Chords | 01 Tranpose Maj & Min Triads, Root Position | 01TranposeMaj&MinTriads,Roo.sib |
| 274 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 03 Write & Name Chord Inversions | 01 Write Major & Minor 1st Inversions | 01WriteMaj&Min1stInversions.sib |
| 275 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 03 Write & Name Chord Inversions | 02 Write Major & Minor 2nd Inversions | 02WriteMaj&Min2ndInversions.sib |
| 276 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 03 Write & Name Chord Inversions | 03 Name Major & Minor 1st Inversion | 03NameMaj&Min1stInversion.sib |
| 277 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 03 Write & Name Chord Inversions | 04 Name Major & Minor 2nd Inversions | 04NameMaj&Min2ndInversions.sib |
| 278 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 01a Major Triads, Root Position, Treble | 01aMajorTriRootPosTreb.sib |
| 279 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 01b Major Triads, Root Position, Bass | 01bMajorTriRootPosBass.sib |
| 280 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 02a Minor Triads, Root Position, Treble | 02aMinorTriads,RootPosition.sib |
| 281 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 02b Minor Triads, Root Position, Bass | 02bMinorTriads,RootPosition.sib |
| 282 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 03 Major & Minor, Root Position, Treble <4b/# | 03Major&Minor,RootPos_1783.sib |
| 283 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 04 Major & Minor Triads, Root Position, Treble | 04Major&MinorTriads,RootPos.sib |
| 284 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 05 Major, Minor, Diminished, Augmented Triads | 05Maj,Min,Dim,AugTriads.sib |
| 285 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 06 Add & Sus Triads & Tetrachords | 06Add&SusTriads&Tetrachords.sib |
| 286 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 04 Write Chords from Chord Symbols | 07 Write Simple 7 Chords | 07WriteSimple7Chords.sib |
| 287 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 05 Write Chords from Roman Numerals | 01 I, IV, V Chords | 01I,IV,VChords.sib |
| 288 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 05 Write Chords from Roman Numerals | 02 ii, iii, vi Chords | 02ii,iii,viChords.sib |
| 289 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 02 Chords › 05 Write Chords from Roman Numerals | 03 I7, IV7, V7 Chords | 03I7,IV7,V7Chords.sib |
| 290 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 03 Chord Progressions | 01 Name the Chords in Each Progression | 01NameChordsinProg.sib |
| 291 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 03 Chord Progressions | 02 Write Chords Progressions | 01WriteChordsProgressions.sib |
| 292 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 04 Cadences | 01 Match Cadences w Names | 01MatchCadenceswNames.sib |
| 293 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 04 Cadences | 02 Name Cadences | 01NameCadences.sib |
| 294 | 01 Elements of Music › 07 Intervals, Chords, Progressions & Cadences › 04 Cadences | 03 Write Cadences | 01WriteCadences.sib |
| 295 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 01 Major - Whose Pigs Be These? | 01MajorIonian-WhosePigs.sib |
| 296 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 02 Natural Minor - Huron Carol | 02NaturalMinorAeolian-Huron.sib |
| 297 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 03a Major Pentatonic - Barb'ra Allen | 03aMajorPentatonic-BarbraAl.sib |
| 298 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 03b Major Pentatonic - The Riddle Song | 03bMajorPentatonic-TheRiddl.sib |
| 299 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 04 Minor Pentatonic - Wayfarin' Stranger  | 04MinorPentatonic-WayfarinS.sib |
| 300 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 05 Row, Row Scale - Hush, Little Baby | 05Row,RowScale-Hush,LittleB.sib |
| 301 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 06 Ionian Hexatonic - Kumbaya | 06IonianHexatonic-Kumbaya.sib |
| 302 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 07a Dorian Hexatonic - Shalom Chaverim | 07aDorianHexatonic-ShalomCh.sib |
| 303 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 07b Dorian Hexatonic - Rose Red | 07bDorianHexatonic-RoseRed.sib |
| 304 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 01 Introductory Tonality | 08 Dorian - Scarborough Fair | 08Dorian-ScarboroughFair.sib |
| 305 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 01 Whose Pigs Be These?  | 01WhosePigsBeThese.sib |
| 306 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 02 Kumbaya | 02Kumbaya_1182.sib |
| 307 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 03a Barb'ra Allen | 03aBarbraAllen.sib |
| 308 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 03b Riddle Song (The) | 03bRiddleSongThe.sib |
| 309 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 04 Hush, Little Baby | 04Hush,LittleBaby.sib |
| 310 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 05 Huron Carol | 05HuronCarol.sib |
| 311 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 06 Wayfarin' Stranger | 06WayfarinStranger.sib |
| 312 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 07 Scarborough Fair | 07ScarboroughFair.sib |
| 313 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 08a Drill, Ye Tarriers | 08aDrill,YeTarriers.sib |
| 314 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 08b Shalom Chaverim | 08bShalomChaverim.sib |
| 315 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 08c Rose Red | 08cRoseRed.sib |
| 316 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 09 Bellman's Song (The); Bellman's Carol | 09BellmansSongThe.sib |
| 317 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 10 Ol' Joe Clark | 10OlJoeClark.sib |
| 318 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 11 Uncle Joe version 2 | 11UncleJoeversion2.sib |
| 319 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 12 Old Betty Larkin | 12OldBettyLarkin.sib |
| 320 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 13 Song of the Volga Boatmen | 13SongoftheVolgaBoatmen.sib |
| 321 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 14 Brüderchen, komm, tanz mit mir | 14Brderchen,komm,tanzmitmir.sib |
| 322 | 01 Elements of Music › 08 Score Analysis › 01 Tonality › 02 More Advanced Tonality | 15 The Wild Horseman | 15TheWildHorseman.sib |
| 323 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 01 First and 2nd Ending - Little David | 011st2ndEnding-LittleDavid.sib |
| 324 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 02 First and 2nd Ending - Hine Ma Tov | 02Firstand2ndEnding-HineMaT.sib |
| 325 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 03 D.C. al Fine - Sur le pont d'Avignon | 03D.C.alFine-SurlepontdAvig.sib |
| 326 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 04 Repeat sign - Chorale 166 | 04Repeatsign-Chorale166.sib |
| 327 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 05 Repeat sign - Harvest Song | 05Repeatsign-HarvestSong.sib |
| 328 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 01 Identify Repetition | 06 First & 2nd Ending - Maple Leaf Rag | 06First&2ndEnding-MapleLeaf.sib |
| 329 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 02 Important Tips on Song Analysis | 01 Understanding Refrains & Verses | 01UnderstandingRefrains&Ver.sib |
| 330 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 02 Important Tips on Song Analysis | 02 Understanding Call & Response  | 02UnderstandingCall&Respons.sib |
| 331 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 01a Question & Answer L1 | 01aQuestion&AnswerL1.sib |
| 332 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 01b Question & Answer L2 | 01bQuestion&AnswerL2.sib |
| 333 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 02a Question & Answer L1 | 02aQuestion&AnswerL1.sib |
| 334 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 02b Question & Answer L2 | 02bQuestion&AnswerL2.sib |
| 335 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 03a Call & Response L1 | 03aCall&ResponseL1.sib |
| 336 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 03b Call & Response L2 | 03bCall&ResponseL2.sib |
| 337 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 04a Call & Response L1 | 04aCall&ResponseL1.sib |
| 338 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 04b Call & Response L2 | 04bCall&ResponseL2.sib |
| 339 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 05a Call & Response L1 | 04cCall&ResponseL1.sib |
| 340 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 05b Call & Response L2 | 04dCall&ResponseL2.sib |
| 341 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 06a Call & Response L1 | 04eCall&ResponseL1.sib |
| 342 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 06b Call & Response L2 | 04fCall&ResponseL2.sib |
| 343 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 07a Echo L1 | 05aEchoL1.sib |
| 344 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 07b Echo L2 | 05bEchoL2.sib |
| 345 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 08 Strophic  | 06aStrophic.sib |
| 346 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 09 Strophic | 06bStrophic.sib |
| 347 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 10 AA1 Verse & Refrain | 07aAAVerse&Refrain.sib |
| 348 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 11 AA1 Verse & Repetend Refrain | 07bAAVerse&RepetendRefrain.sib |
| 349 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 12 AB Verse & Refrain | 08aABVerse&Refrain.sib |
| 350 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 13 AB Verse & Refrain | 08bABVerse&Refrain.sib |
| 351 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 14 AA'B Verse & Refrain | 09aAABVerse&Refrain.sib |
| 352 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 15 AA1B Verse & Refrain | 09bAABVerse&Refrain.sib |
| 353 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 16 AABB Refrain & Verse | 10aAABBRefrain&Verse.sib |
| 354 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 17 AABB Verse & Refrain | 10bAABBVerse&Refrain.sib |
| 355 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 18 AABB1 Verse & Refrain | 11aAABBVerse&Refrain.sib |
| 356 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 19 AABB1 Verses | 11bAABBVerses.sib |
| 357 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 20 AA1BB1 Verse & Refrain | 12aAABBVerse&Refrain.sib |
| 358 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 21 AA1BB1 Verse & Refrain | 12bAABBVerse&Refrain.sib |
| 359 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 22 ABA1B1 Verse & Refrain | 13ABABVerse&Refrain.sib |
| 360 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 23 ABA Verse & Refrain | 14ABAVerse&Refrain.sib |
| 361 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 24 ABA (ababab) Refrain, Verse, Refrain | 14bABAabababRefrain,Verse,R.sib |
| 362 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 25 ABA (ababab) Refrain, Verse, Refrain | 14cABAorabababRefrain,Verse.sib |
| 363 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 26 AABA Refrain, Verse, Refrain | 15aAABARefrain,Verse,Refrai.sib |
| 364 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 27 AABA w Intercalated Refrain | 15bAABASplitRefrain.sib |
| 365 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 28 AA1BA1 Verse & Repetend Refrain | 16aAABAVerse&RepetendRefrai.sib |
| 366 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 29 AA1BA1 Verse & Refrain | 16bAABAVerse&Refrain.sib |
| 367 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 30 AA1BA1 | 16cAABA.sib |
| 368 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 31 ABB1A1 Verse & Incremental Repetition | 17ABBAVerse&IncrementalRepe.sib |
| 369 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 32 ABCA | 18ABCA.sib |
| 370 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 33 Canon ABC | 19aCanonABC.sib |
| 371 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 34 AABBCC (ABC) - Instrumental | 20AABBCCABC-Instrumental.sib |
| 372 | 01 Elements of Music › 08 Score Analysis › 02 Forms & Structures › 03 Analyze Form | 35 AAB Palindrome - Instrumental | 21AABPalindrome-Instrumenta.sib |
| 373 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 01 Drone | 01Drone_1685.sib |
| 374 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 02a Pedal Tone | 02aPedalTone.sib |
| 375 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 02b Pedal Tone | 02bPedalTone.sib |
| 376 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 03 Broken Chords | 03BrokenChords.sib |
| 377 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 04 Arpeggios | 04Arpeggios.sib |
| 378 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 05 Ostinato | 05Ostinato.sib |
| 379 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 06 Basso Continuo | 06BassoContinuo.sib |
| 380 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 07 Walking Bass & Comping Plus | 07WalkingBass&CompingPlus_1.sib |
| 381 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 08 Monophony | 08Monophony.sib |
| 382 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 09 Homophony - 1-line Melody | 09Homophony-1-lineMelody.sib |
| 383 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 10a Homorhythmic Homophony (Strict) | 10aHomorhythmicHomophonyStr.sib |
| 384 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 10b Homophonic Part Writing | 10bHomophonicPartWriting.sib |
| 385 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 11a Heterophony - Round | 11aHeterophony-Round.sib |
| 386 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 11b Heterophony - Strict Canon | 11bHeterophony-StrictCanon.sib |
| 387 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 12a Polyphony - Fugue & Counterpoint | 12aPolyphony-Fugue&Counterp.sib |
| 388 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 12b Polyphony - Countermelody & Ostinato | 12bPolyphony-Countermelody&.sib |
| 389 | 01 Elements of Music › 08 Score Analysis › 03 Textures & Textural Devices | 13 Many Textures | 13ManyTextures.sib |
| 390 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 01 Lullaby | 01Lullaby.sib |
| 391 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 02 Ballad | 02Ballad.sib |
| 392 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 03 Game Song | 03GameSong.sib |
| 393 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 04 March | 04March.sib |
| 394 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 05 Chorale | 05Chorale.sib |
| 395 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 06 Chanty | 06Chanty.sib |
| 396 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 07 Spiritual | 07Spiritual.sib |
| 397 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 08 Carol | 08Carol.sib |
| 398 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 09 Blues | 09Blues.sib |
| 399 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 10 National Anthem | 10NationalAnthem.sib |
| 400 | 01 Elements of Music › 08 Score Analysis › 04 Genres | 11 Program Music | 11ProgramMusic.sib |
| 401 | 01 Elements of Music › 09 Conducting › 01 Conduct the Beat in 1 | 01 Blue Danube Waltz 3/4 | BlueDanubeWaltz34_771.sib |
| 402 | 01 Elements of Music › 09 Conducting › 01 Conduct the Beat in 1 | 02 Minute Waltz 3/4 | MinuteWaltz34_772.sib |
| 403 | 01 Elements of Music › 09 Conducting › 01 Conduct the Beat in 1 | 03 Two-Part Invention No. 4 3/8 | Two-PartInventionNo.438_773.sib |
| 404 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 01 The Poor Orphan 2/4 | ThePoorOrphan24_774.sib |
| 405 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 02 Golliwog's Cake Walk 2/4 | GolliwogsCakeWalk24_775.sib |
| 406 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 03 Sonatina (Clementi) ¢ | SonatinaClementi-cut776.sib |
| 407 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 04 Harry's Boogie 2/2 (Swung) | HarrysBoogie22Swung_777.sib |
| 408 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 05 The Horseman 6/8 | TheHorseman68_778.sib |
| 409 | 01 Elements of Music › 09 Conducting › 02 Conduct the Beat in 2 | 06 Jabberwock 6/8-2/4 | Jabberwock002.sib |
| 410 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 01 Allegretto (Franck) 3/4 | AllegrettoFranck34_781.sib |
| 411 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 02 Jupiter 3/4 | Jupiter34_782.sib |
| 412 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 03 Minuet in G 3/4 | MinuetinG34_783.sib |
| 413 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 04 Sonatina (Clementi) 3/8 | SonatinaClementi38_790.sib |
| 414 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 05 Two-Part Invention No. 10 9/8 | Two-PartInventionNo.1098_78.sib |
| 415 | 01 Elements of Music › 09 Conducting › 03 Conduct the Beat in 3 | 06 Sarabande (Handel) 3/2 | Sarabande32.sib |
| 416 | 01 Elements of Music › 09 Conducting › 04 Conduct the Beat in 4 | 01 A Thousand Years 4/4 | AThousandYears44_786.sib |
| 417 | 01 Elements of Music › 09 Conducting › 04 Conduct the Beat in 4 | 02 Little Piece C | LittlePieceC_787.sib |
| 418 | 01 Elements of Music › 09 Conducting › 04 Conduct the Beat in 4 | 03 Double Violin Concerto 12/8 | DoubleViolinConcerto128_788.sib |
| 419 | 01 Elements of Music › 09 Conducting › 04 Conduct the Beat in 4 | 04 Wade in the Water 4/8 | 05WadeintheWater48.sib |
| 420 | 01 Elements of Music › 09 Conducting › 04 Conduct the Beat in 4 | 05 Witch Hunt C | WitchHuntC_789.sib |
| 421 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 01 Transcribe Rhythms w Stick Notation | 01 Transcribe Rhythms w Stick Notation RL1 | 01TranscribeRhythms-StickNo.sib |
| 422 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 01 Transcribe Rhythms w Stick Notation | 02 Transcribe Rhythms w Stick Notation RL2 | 02TranscribeRhythms-StickNo.sib |
| 423 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 01 Transcribe Rhythms w Stick Notation | 03 Transcribe Rhythms w Stick Notation RL3 | 03TranscribeRhythms-StickNo.sib |
| 424 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 01 Transcribe Rhythms w Stick Notation | 04 Transcribe Rhythms w Stick Notation RL4 | 04TranscribeRhythms-StickNo.sib |
| 425 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 02 Transcribe Rhythms w Notes | 01 Transcribe Rhythms RL1 | 01TranscribeRhythmsRL1.sib |
| 426 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 02 Transcribe Rhythms w Notes | 02 Transcribe Rhythms RL2 | 02TranscribeRhythmsRL2.sib |
| 427 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 02 Transcribe Rhythms w Notes | 03 Transcribe Rhythms RL3 | 03TranscribeRhythmsRL3.sib |
| 428 | 01 Elements of Music › 10 Dictation/Transcription › 01 Transcribe Rhythm › 02 Transcribe Rhythms w Notes | 04 Transcribe Rhythms RL4 | 04TranscribeRhythmsRL4.sib |
| 429 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 01 Transcribe Intervals | 01 Transcribe Consonant Intervals | 01TranscribeConsonantInterv.sib |
| 430 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 01 Transcribe Intervals | 02 Transcribe Dissonant Intervals | 02TranscribeDissonantInterv.sib |
| 431 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 02 Transcribe Scales & Modes | 01 Transcribe Scales & Modes SL1 | 01TranscribeScalesSL1.sib |
| 432 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 02 Transcribe Scales & Modes | 02 Transcribe Scales & Modes SL2 | 02TranscribeScalesSL2.sib |
| 433 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 02 Transcribe Scales & Modes | 03 Transcribe Scales & Modes SL3 | 03TranscribeScalesSL3.sib |
| 434 | 01 Elements of Music › 10 Dictation/Transcription › 02 Transcribe Intervals › 02 Transcribe Scales & Modes | 04 Transcribe Scales & Modes SL4 | 04TranscribeScalesSL4.sib |
| 435 | 01 Elements of Music › 10 Dictation/Transcription › 03 Transcribe Chords › 01 Transcribe Chords | 01 Major & Minor Triads <4b/# | 01Major&MinorTriads4b.sib |
| 436 | 01 Elements of Music › 10 Dictation/Transcription › 03 Transcribe Chords › 01 Transcribe Chords | 02 Maj, Min, Aug, & Dim Triads <4b/# | 02Maj,Min,Aug,&DimTriads4b.sib |
| 437 | 01 Elements of Music › 11 Sight Reading | 01 Sight Read Rhythms RL1 | 01SightReadRhythmsRL1.sib |
| 438 | 01 Elements of Music › 11 Sight Reading | 02 Sight Read Rhythms RL2 | 02SightReadRhythmsRL2.sib |
| 439 | 01 Elements of Music › 11 Sight Reading | 03 Sight Read Rhythms RL3 | 03SightReadRhythmsRL3.sib |
| 440 | 01 Elements of Music › 11 Sight Reading | 04 Sight Read Rhythms RL4 | 04SightReadRhythmsRL4.sib |
| 441 | 01 Elements of Music › 12 Ear Training › 01 Sing Specified Intervals | 01 Given Tonic, Sing Consonant Intervals | 01GivenTonicSingConsInt.sib |
| 442 | 01 Elements of Music › 12 Ear Training › 01 Sing Specified Intervals | 02 Given Tonic, Sing Dissonant Intervals | 02GivenTonic,SingDissonantI.sib |
| 443 | 01 Elements of Music › 12 Ear Training › 02 Sing Pitches in Triads, Given Triad | 01 Major & Minor, Root Position | 01MajMinRootPos.sib |
| 444 | 01 Elements of Music › 12 Ear Training › 02 Sing Pitches in Triads, Given Triad | 02 Maj, Min, Dim, Aug, Root Position | 02Maj,Min,Dim,Aug,RootPosit.sib |
| 445 | 01 Elements of Music › 12 Ear Training › 03 Sing Pitches in Triads, Given Tonic | 01 Major & Minor, Root Position | 01MajMinRootPos1824.sib |
| 446 | 01 Elements of Music › 12 Ear Training › 03 Sing Pitches in Triads, Given Tonic | 02 Maj, Min, Dim, Aug, Root Position | 02Maj,Min,Dim,Aug,RootPosi5.sib |
| 447 | 01 Elements of Music › 12 Ear Training › 04 Identify Interval Types | 01 Identify Consonant & Dissonant Intervals | 01IdentConsDissInt.sib |
| 448 | 01 Elements of Music › 12 Ear Training › 04 Identify Interval Types | 02 Identify Maj, Min, Perf, Aug & Dim Intervals | 02IdentifyMaj,Min,Perf,Aug,.sib |
| 449 | 01 Elements of Music › 12 Ear Training › 05 Identify Intervals by Name | 01 Identify Intervals by Name | 01IdentifyIntervalsbyName.sib |
| 450 | 01 Elements of Music › 12 Ear Training › 06 Identify Chords | 01 Distinguish Maj, Min, Aug & Dim Chords | 01DistMajMinAugDim.sib |
| 451 | 01 Elements of Music › 12 Ear Training › 07 Chord Progressions & Cadences | 01 Identify Chord Progressions | 01IdentifyChordProgressions.sib |
| 452 | 01 Elements of Music › 12 Ear Training › 07 Chord Progressions & Cadences | 02 Identify Cadences | 02IdentifyCadences.sib |
| 453 | 01 Elements of Music › 13 Auditory Discrimination › 01 Compare Musical Features | 01 Discern Long & Short  | 01DiscernLongandShort.sib |
| 454 | 01 Elements of Music › 13 Auditory Discrimination › 01 Compare Musical Features | 02 Discern High & Low | 02DiscernHighandLow.sib |
| 455 | 01 Elements of Music › 13 Auditory Discrimination › 01 Compare Musical Features | 03 Discern Ascending & Descending | 03DiscernAscending&Descendi.sib |
| 456 | 01 Elements of Music › 13 Auditory Discrimination › 01 Compare Musical Features | 04 Discern Soft & Loud | 04DiscernSoftandLoud.sib |
| 457 | 01 Elements of Music › 13 Auditory Discrimination › 01 Compare Musical Features | 05 Discern Fast & Slow | 05DiscernFast&Slow.sib |
| 458 | 01 Elements of Music › 13 Auditory Discrimination › 02 Match Heard Scales & Modes w Notation | 01 Match Scales/Modes & Notation SL3 | 01MatchScalesModesNotSL3.sib |
| 459 | 01 Elements of Music › 13 Auditory Discrimination › 02 Match Heard Scales & Modes w Notation | 02 Match Scales/Modes & Notation SL4 | 02MatchScalesModes&Notation.sib |
| 460 | 01 Elements of Music › 14 Aural Recall | 01 Echo Rhythms RL1 | 01EchoRhythmsRL1.sib |
| 461 | 01 Elements of Music › 14 Aural Recall | 02 Echo Rhythms RL2 | 02EchoRhythmsRL2.sib |
| 462 | 01 Elements of Music › 14 Aural Recall | 03 Echo Rhythms RL3 | 03EchoRhythmsRL3.sib |
| 463 | 01 Elements of Music › 14 Aural Recall | 04 Echo Rhythms RL4 | 04EchoRhythmsRL4.sib |
| 464 | 02 Writing and Creating Music › 01 Notation › 01 Create Notation System | 01 Create Notation System I | 01CreateNotationSystem_1874.sib |
| 465 | 02 Writing and Creating Music › 01 Notation › 01 Create Notation System | 02 Create Notation System II | 02CreateNotationSystem.sib |
| 466 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 01 Write Whole Notes (Semibreves) | 01WholeNotesSemibreves.sib |
| 467 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 02 Write Whole Notes (Semibreves) in Treble | 02WholeNotesSemibrevesinTre.sib |
| 468 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 03 Write Whole Notes (Semibreves) in Bass | 03WholeNotesSemibrevesinBas.sib |
| 469 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 04 Write Whole Notes (Semibreves) in Alto | 04WholeNotesSemibrevesinAlt.sib |
| 470 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 05 Write Whole Notes (Semibreves) in Tenor | 05WriteWholeNotesSemibreves.sib |
| 471 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 06 Write Notes w Stems Quarter (Crotchet) | 06WriteNoteswStems-QuarterC.sib |
| 472 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 07 Write Notes w Stems Eighth (Quaver) | 07WriteNoteswStems-EighthQu.sib |
| 473 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 08 Write Notes w Stems Multiple Durations | 08WriteNoteswStems-Multiple.sib |
| 474 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 09 Write Notes w Leger Lines | 09WriteNoteswLegerLines.sib |
| 475 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 10 Write Notes w Accidentals | 10WriteNoteswAccidentals.sib |
| 476 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 11 Beam Note Groups | 11BeamNoteGroups.sib |
| 477 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 01 Write Notes & Tuplets | 12 Write Tuplets | 12WriteTuplets.sib |
| 478 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 02 Write Intervals & Chords | 01 Write Intervals | 01WriteIntervals.sib |
| 479 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 02 Write Intervals & Chords | 02 Write Chords | 02WriteChords.sib |
| 480 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 03 Draw Rests | 01 Draw Rests RL1 | 01DrawRestsRL1.sib |
| 481 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 03 Draw Rests | 02 Draw Rests RL2 | 02DrawRestsRL2.sib |
| 482 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 01 Notes & Rests › 03 Draw Rests | 03 Draw Rests RL3 & RL4 | 03DrawRestsRL3&RL4.sib |
| 483 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 01 Draw Time Signatures | 01 Draw Time Signatures RL1 | 01DrawTimeSigRL1_1552.sib |
| 484 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 01 Draw Time Signatures | 02 Draw Time Signatures RL2 | 02DrawTimeSignaturesRL2_155.sib |
| 485 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 01 Draw Time Signatures | 03 Draw Time Signatures RL3 | 03DrawTimeSignaturesRL3_155.sib |
| 486 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 01 Draw Time Signatures | 04 Draw Time Signatures RL4 | 04DrawTimeSignaturesRL4_155.sib |
| 487 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 02 Draw & Place Barlines | 01 Draw Normal, Final & Repeat Barlines | 01NormFinStartEndRepeat.sib |
| 488 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 02 Draw & Place Barlines | 02 Add Barlines Correctly RL2 | 01AddBarlinesRL2.sib |
| 489 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 02 Draw & Place Barlines | 03 Add Barlines Correctly RL3 | 02AddBarlinesRL3.sib |
| 490 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 02 Draw & Place Barlines | 04 Add Barlines Correctly RL4 | 03AddBarlinesRL4.sib |
| 491 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 02 Meter & Tempo › 03 Indicate Tempo | 01 Draw Metronome Marks | 01DrawMetronomeMarks.sib |
| 492 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 03 Building Scores | 01 Draw Staves & Clefs - 5-line Staff | 01Staves&Clefs-5-lineStaff.sib |
| 493 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 03 Building Scores | 02 Draw Staves & Clefs - Grand Staff | 02Staves&Clefs-GrandStaff.sib |
| 494 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 03 Building Scores | 03 Identify First Page Items | 01IdentifyFirstPageItems.sib |
| 495 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 04 Musical Symbols | 01 Draw Key Signatures up to 3 b's, #'s | 01DrawKeySigsupto3bsor.sib |
| 496 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 04 Musical Symbols | 02 Draw Key Signatures, 4 or more b's, #'s | 02DrawKeySigsw4ormorebsor.sib |
| 497 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 04 Musical Symbols | 03 Draw Ties & Slurs | 01DrawTies&Slurs.sib |
| 498 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 04 Musical Symbols | 04 Draw Accents: Staccato, Marcato & Tenuto | 01DrawStaccMarcatoTenuto.sib |
| 499 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 04 Musical Symbols | 05 Draw Hairpins | 01DrawHairpins.sib |
| 500 | 02 Writing and Creating Music › 01 Notation › 02 Notation Basics › 05 Lyrics | 01 Write Lyrics | 01WriteLyrics.sib |
| 501 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 01 Change Tempo & Evaluate | 01ChangeTempo&Evaluate.sib |
| 502 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 02 Change Dynamics & Evaluate | 02ChangeDynamics&Evaluate.sib |
| 503 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 03 Change Rhythm & Evaluate | 03ChangeRhythm&Evaluate_171.sib |
| 504 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 04 Add Ostinato & Evaluate | 04AddOstinato&Evaluate.sib |
| 505 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 05 Add Harmonic Rhythm & Evaluate | 05AddHarmonicRhythm&Evaluat.sib |
| 506 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 01 Change 1 Element of an Existing Piece | 06 Add Lyrics & Evaluate | 06AddLyrics&Evaluate.sib |
| 507 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 02 Transpose a Piece | 01 Transpose Major - Minor | 01TransMajtoNatorHarmMin.sib |
| 508 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 02 Transpose a Piece | 02 Transposing in the Same Scale/Mode | 02TransposingintheSameScale.sib |
| 509 | 02 Writing and Creating Music › 02 Adapting, Transposing & Arranging › 03 Arrange Music to Relate to Other Art | 01 Arrange Music for a Reading | 02ArrangeMusicforaReading.sib |
| 510 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 01 Complete 8-bar Rhythms | 01 Complete 8-bar Rhythms RL1 | 01Complete8-barRhythmsRL1.sib |
| 511 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 01 Complete 8-bar Rhythms | 02 Complete 8-bar Rhythms RL2 | 02Complete8-barRhythmsRL2.sib |
| 512 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 01 Complete 8-bar Rhythms | 03 Complete 8-bar Rhythms RL3 | 03Complete8-barRhythmsRL3.sib |
| 513 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 01 Complete 8-bar Rhythms | 04 Complete 8-bar Rhythms RL4 | 04Complete8-barRhythmsRL4.sib |
| 514 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 02 Compose an 8-bar Rhythm | Compose an 8-bar Rhythm | Composean8-barRhythm.sib |
| 515 | 02 Writing and Creating Music › 03 Composing › 01 Rhythm › 03 Compose a Rhythmic Rondo | Compose a Rhythmic Rondo | ComposeaRhythmicRondo.sib |
| 516 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 01a High & Low Pitch Cards | 01aHigh&LowPitchCards.sib |
| 517 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 01b High & Low Pitch Cards | 01bHigh&LowPitchCards.sib |
| 518 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 01c High & Low Pitch Cards | 01cHigh&LowPitchCards.sib |
| 519 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 02a High, Medium & Low Pitch Cards | 02aHigh,Medium&LowPitchCard.sib |
| 520 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 02b High, Medium & Low Pitch Cards | 02bHigh,Medium&LowPitchCard.sib |
| 521 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 01 Compose w 2- & 3-Pitch Pattern Cards | 02c High, Medium & Low Pitch Cards | 02cHigh,Medium&LowPitchCard.sib |
| 522 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 02 Compose from Pictures - All Levels | 01 Compose Music from Pictures L1 | 01CompMusicfrPicturesL1.sib |
| 523 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 01 Compose from Prompts › 02 Compose from Pictures - All Levels | 02 Compose Music from Pictures L2 | 02ComposeMusicfromPicturesL.sib |
| 524 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 01 Compare & Compose w 3 Scales | 01Compare&Composew3Scales.sib |
| 525 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 02 Add Major Pent Pitches to Rhythms RL1 | 02AddMajorPentPitchestoRhyt.sib |
| 526 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 03 Add Minor Pent Pitches to Rhythms RL1 | 03AddMinorPentPitchestoRhyt.sib |
| 527 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 04 Add Pitches to Rhythms RL2 | 04AddPitchestoRhythmsRL2.sib |
| 528 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 05 Add Pitches to Rhythms RL3 | 05AddPitchestoRhythmsRL3.sib |
| 529 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 02 Add Pitches to a Rhythm Sequence | 06 Add Pitches to Rhythms RL4 | 06AddPitchestoRhythmsRL4.sib |
| 530 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 03 Complete an 8-bar Melody | 01 Complete an 8-bar Melody | 01Completean8-barMelody.sib |
| 531 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 04 Compose Melody for Chord Progression | 01 Melody & Power Chord | 01Melody&PowerChord.sib |
| 532 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 04 Compose Melody for Chord Progression | 02 Melody &  I, IV, V7  | 02Melody&I,IV,V7.sib |
| 533 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 04 Compose Melody for Chord Progression | 03 Melody &  I, IV, V, V7 & vi  | 03Melody&I,IV,V,V7&vi.sib |
| 534 | 02 Writing and Creating Music › 03 Composing › 02 Melody › 04 Compose Melody for Chord Progression | 04 Melody & Blues Progression | 04Melody&BluesProgression.sib |
| 535 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 01 Drone or Pedal Tone | 01DroneorPedalTone.sib |
| 536 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 02 Argpeggios or Broken Chords | 02ArgpeggiosorBrokenChords.sib |
| 537 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 03 Ostinato (Cyclic Pattern) | 03OstinatoCyclicPattern.sib |
| 538 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 04 Monophony | 04Monophony.sib |
| 539 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 05 Homophony | 05Homophony.sib |
| 540 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 06 Heterophony  | 06Heterophony.sib |
| 541 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 07 Polyphony | 07Polyphony.sib |
| 542 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 01 Compose w Given Texture/Textural Device | 08 Multiple Textures | 08MultipleTextures.sib |
| 543 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 02 Compose w Given Form or Structure | 01 Question & Answer | 01Question-Answer.sib |
| 544 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 02 Compose w Given Form or Structure | 02 Call & Response | 02Call&Response.sib |
| 545 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 02 Compose w Given Form or Structure | 03 Echo | 03Echo.sib |
| 546 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 02 Compose w Given Form or Structure | 04 AAA (Strophic) | 04AAAStrophic.sib |
| 547 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 02 Compose w Given Form or Structure | 05 AB | 05ABBinary.sib |
| 548 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 03 Compose w Given Tonality | 01 Compose in a Given Tonality: Tetratonic | 01CompinaGivenTonalityTet.sib |
| 549 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 03 Compose w Given Tonality | 02 Compose in a Given Tonality: Pentatonic | 02ComposeinaGivenTonalityPe.sib |
| 550 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 03 Compose w Given Tonality | 03 Compose in a Given Tonality: Hexatonic | 03ComposeinaGivenTonalityHe.sib |
| 551 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 03 Compose w Given Tonality | 04 Compose in a Given Tonality: Heptatonic | 04ComposeinaGivenTonalityHe.sib |
| 552 | 02 Writing and Creating Music › 03 Composing › 03 Entire Piece › 03 Compose w Given Tonality | 05 Compose in a Given Tonality: Octatonic | 05ComposeinaGivenTonalityOc.sib |
| 553 | 02 Writing and Creating Music › 03 Composing › 04 Orchestration | 01 Match Instruments w Comfortable Ranges | MatchRangesforComposition.sib |
| 554 | 02 Writing and Creating Music › 03 Composing › 04 Orchestration | 02 Choose Instruments for a Context | ChooseInstrumentsforaContex.sib |
| 555 | 02 Writing and Creating Music › 03 Composing › 04 Orchestration | 03 Explore Synth Instruments & Compose w Them | ExploreSynthInstruments&Com.sib |
| 556 | 02 Writing and Creating Music › 03 Composing › 05 Shaping Musical Material | 01 Shape Mandolin Dance | ShapeMandolinDance.sib |
| 557 | 02 Writing and Creating Music › 03 Composing › 06 Revising & Reviewing | 01 Score Checklist for Beginning Composers | 01ScoreChecklistBegComp.sib |
| 558 | 02 Writing and Creating Music › 03 Composing › 06 Revising & Reviewing | 02 Complete Score Checklist | 02CompleteScoreChecklist.sib |
| 559 | 02 Writing and Creating Music › 03 Composing › 06 Revising & Reviewing | 03 Musical & Narrative Elements Rubric | 03Musical&NarrativeElements.sib |
| 560 | 02 Writing and Creating Music › 04 Improvising › 01 Sound | 01 Improvise w Long & Short Sounds | 01ImprovLongShortSounds.sib |
| 561 | 02 Writing and Creating Music › 04 Improvising › 01 Sound | 02 Improvise Sounds w Spring (Blake) | 01ImprovSoundwSpringBlake.sib |
| 562 | 02 Writing and Creating Music › 04 Improvising › 01 Sound | 03 Improvise Sounds w Rain Music | 02ImproviseSoundswRainMusic.sib |
| 563 | 02 Writing and Creating Music › 04 Improvising › 01 Sound | 04 Improvise Sounds w Macbeth (excerpt) | 03ImproviseSoundswMacbethex.sib |
| 564 | 02 Writing and Creating Music › 04 Improvising › 02 Rhythm | 01 Improv Accompaniment - Farmer in the Dell | 01TheFarmerintheDell.sib |
| 565 | 02 Writing and Creating Music › 04 Improvising › 02 Rhythm | 02 Improv Accompaniment - Yankee Doodle | 02ImprovAccYankee.sib |
| 566 | 02 Writing and Creating Music › 04 Improvising › 02 Rhythm | 03 Improv Ostinato w Threshing Song | 01RhythmicOstThreshingSong.sib |
| 567 | 02 Writing and Creating Music › 04 Improvising › 02 Rhythm | 04 Improv Ostinato w Hey-ho, Nobody Home! | 03RhythmOstinatowHey-ho,Nob.sib |
| 568 | 02 Writing and Creating Music › 04 Improvising › 02 Rhythm | 05 Improv Ostinato w I Love the Mtns | 04RhythmicOstinatowILovethe.sib |
| 569 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 01 Two-Pitch Sets for Improvisation | 01TwoPitchesforImprovisatio.sib |
| 570 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 02 Three-Pitches Sets for Improvisation | 02ThreePitchesforImprovisat.sib |
| 571 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 03 Five-Pitch Sets for Improvisation | 03FivePitchesforImprovisati.sib |
| 572 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 04 Improv Answers to 2-bar Questions | 01Two-barQuestions&Answers.sib |
| 573 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 05 Improv Answers to 4-bar Questions | 02Four-barQuestionsforImpro.sib |
| 574 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 06 Improv Ostinato for Threshing Song | 01ThreshingSong.sib |
| 575 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 07 Improv Ostinato for Chairs to Mend | 02MelodicOstinatoforChairst.sib |
| 576 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 08 Improv Ostinato for Hey-ho Nobody Home | 03MelodicOstinatoforHey-hoN.sib |
| 577 | 02 Writing and Creating Music › 04 Improvising › 03 Melody | 09 Improv Ostinato for I Love the Mtns. | 04MelodicOstinatoforILoveth.sib |
| 578 | 02 Writing and Creating Music › 04 Improvising › 04 Lyrics | 01 Improv New Lyrics for Old Macdonald... | 01NewLyricsOldMacd.sib |
| 579 | 02 Writing and Creating Music › 04 Improvising › 04 Lyrics | 02 Improv New Lyrics for Uncle Joe | 02NewLyricsforUncleJoe.sib |
| 580 | 02 Writing and Creating Music › 04 Improvising › 04 Lyrics | 03 Improv New Lyrics for Whose Pigs... | 03NewLyricsforWhosePigsBeTh.sib |
| 581 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Art of the Fugue Theme | ArtoftheFugueTheme.sib |
| 582 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 15 | Chorale15.sib |
| 583 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 27 | Chorale27.sib |
| 584 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 33 | Chorale33.sib |
| 585 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 166 | Chorale166.sib |
| 586 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 167 | Chorale167.sib |
| 587 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Chorale 231 | Chorale231,BWV296.sib |
| 588 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Minuet in G | MinuetinG.sib |
| 589 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 2, Well-Tempered Clavier, Bk. 1 | Fuga2.sib |
| 590 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 1, Well-Tempered Clavier, Bk. 2 | Prelude1,Well-TemperedClavi.sib |
| 591 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 1, Well-Tempered Clavier, Bk. 2 | Fugue1,Well-TemperedClavier.sib |
| 592 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 2, Well-Tempered Clavier, Bk. 2 | Prelude2,Well-TemperedClavi.sib |
| 593 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 2, Well-Tempered Clavier, Bk. 2 | Fugue2,Well-TemperedClavier.sib |
| 594 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 3, Well-Tempered Clavier, Bk. 2 | Prelude3,Well-TemperedClavi.sib |
| 595 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 3, Well-Tempered Clavier, Bk. 2 | Fugue3,Well-TemperedClavier.sib |
| 596 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 4, Well-Tempered Clavier, Bk. 2 | Prelude4,Well-TemperedClavi.sib |
| 597 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 4, Well-Tempered Clavier, Bk. 2 | Fugue4,Well-TemperedClavier.sib |
| 598 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 5, Well-Tempered Clavier, Bk. 2 | Prelude5,Well-TemperedClavi.sib |
| 599 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 5, Well-Tempered Clavier, Bk. 2 | Fugue5,Well-TemperedClavier.sib |
| 600 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 6, Well-Tempered Clavier, Bk. 2 | Prelude6,Well-TemperedClavi.sib |
| 601 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 6, Well-Tempered Clavier, Bk. 2 | Fugue6,Well-TemperedClavier.sib |
| 602 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 7, Well-Tempered Clavier, Bk. 2 | Prelude7,Well-TemperedClavi.sib |
| 603 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 7, Well-Tempered Clavier, Bk. 2 | Fugue7,Well-TemperedClavier.sib |
| 604 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 8, Well-Tempered Clavier, Bk. 2 | Prelude8,Well-TemperedClavi.sib |
| 605 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 8, Well-Tempered Clavier, Bk. 2 | Fugue8,Well-TemperedClavier.sib |
| 606 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 9, Well-Tempered Clavier, Bk. 2 | Prelude9,Well-TemperedClavi.sib |
| 607 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 9, Well-Tempered Clavier, Bk. 2 | Fugue9,Well-TemperedClavier.sib |
| 608 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 10, Well-Tempered Clavier, Bk. 2 | Prelude10,Well-TemperedClav.sib |
| 609 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 10, Well-Tempered Clavier, Bk. 2 | Fugue10,Well-TemperedClavie.sib |
| 610 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 11, Well-Tempered Clavier, Bk. 2 | Prelude11,Well-TemperedClav.sib |
| 611 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 11, Well-Tempered Clavier, Bk. 2 | Fugue11,Well-TemperedClavie.sib |
| 612 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 12, Well-Tempered Clavier, Bk. 2 | Prelude12,Well-TemperedClav.sib |
| 613 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 12, Well-Tempered Clavier, Bk. 2 | Fugue12,Well-TemperedClavie.sib |
| 614 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Prelude 13, Well-Tempered Clavier, Bk. 2 | Prelude13,Well-TemperedClav.sib |
| 615 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Fugue 13, Well-Tempered Clavier, Bk. 2 | Fugue13,Well-TemperedClavie.sib |
| 616 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 1 | Two-PartInvention1.sib |
| 617 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 2 | Two-PartInvention2.sib |
| 618 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 3 | Two-PartInvention3.sib |
| 619 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 4 | Two-PartInvention4.sib |
| 620 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 5 | Two-PartInvention5.sib |
| 621 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 6 | Two-PartInvention6.sib |
| 622 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 7 | Two-PartInvention7.sib |
| 623 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 8 | Two-PartInvention8.sib |
| 624 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 9 | Two-PartInvention9.sib |
| 625 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 10 | Two-PartInvention10.sib |
| 626 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 11 | Two-PartInvention11.sib |
| 627 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 12 | Two-PartInvention12.sib |
| 628 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 13 | Two-PartInvention13.sib |
| 629 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 14 | Two-PartInvention14.sib |
| 630 | 03 Selected Repertoire › 01 Selected Bach Keyboard Repertoire | Two-Part Invention 15 | Two-PartInvention15.sib |
| 631 | 03 Selected Repertoire › 02 Other Piano Repertoire › 01 Beethoven | Adagio from Sonatina in C | AdagiofromSonatinainC.sib |
| 632 | 03 Selected Repertoire › 02 Other Piano Repertoire › 01 Beethoven | Für Elise | BeethovenFurElise.sib |
| 633 | 03 Selected Repertoire › 02 Other Piano Repertoire › 02 Brahms | Waltz, Op. 39, No. 16 | Waltz,Op.39,No.16.sib |
| 634 | 03 Selected Repertoire › 02 Other Piano Repertoire › 03 Chopin | Funeral March from Sonata Op. 35, No. 2 | FuneralMarchfromSonataOp.35.sib |
| 635 | 03 Selected Repertoire › 02 Other Piano Repertoire › 03 Chopin | Mazurka, Op. 30, No. 2 | Mazurka,Op.30,No.2.sib |
| 636 | 03 Selected Repertoire › 02 Other Piano Repertoire › 03 Chopin | Minute Waltz, Op. 64, No. 1 | MinuteWaltz,Op.64,No.1_395.sib |
| 637 | 03 Selected Repertoire › 02 Other Piano Repertoire › 03 Chopin | Revolutionary Study, Op. 10, No. 12 | RevolutionaryStudy_394.sib |
| 638 | 03 Selected Repertoire › 02 Other Piano Repertoire › 04 Clementi | Sonatina, Op. 36, No. 1 | Sonatina,Op.36,No.1.sib |
| 639 | 03 Selected Repertoire › 02 Other Piano Repertoire › 05 Debussy | Arabesque No. 1 | ArabesqueNo.1.sib |
| 640 | 03 Selected Repertoire › 02 Other Piano Repertoire › 05 Debussy | Golliwogg's Cake Walk | Golliwoggscakewalk.sib |
| 641 | 03 Selected Repertoire › 02 Other Piano Repertoire › 06 Franck | Allegretto | Allegretto.sib |
| 642 | 03 Selected Repertoire › 02 Other Piano Repertoire › 07 Grieg | An den Frühling | AndenFruhling.sib |
| 643 | 03 Selected Repertoire › 02 Other Piano Repertoire › 08 Handel | Air: The Harmonious Blacksmith | AirTheHarmoniousBlacksmith.sib |
| 644 | 03 Selected Repertoire › 02 Other Piano Repertoire › 08 Handel | Sarabande | Sarabande.sib |
| 645 | 03 Selected Repertoire › 02 Other Piano Repertoire › 09 Haydn | Contredanse | Contredanse.sib |
| 646 | 03 Selected Repertoire › 02 Other Piano Repertoire › 09 Haydn | German Dances | GermanDances.sib |
| 647 | 03 Selected Repertoire › 02 Other Piano Repertoire › 10 Heller | Study in C# Minor, Op. 81, No. 10 | StudyinCsharpminor.sib |
| 648 | 03 Selected Repertoire › 02 Other Piano Repertoire › 11 Heneghan & Lawson | Harry's Boogie | HarrysBoogie.sib |
| 649 | 03 Selected Repertoire › 02 Other Piano Repertoire › 12 Joplin | The Entertainer | TheEntertainer.sib |
| 650 | 03 Selected Repertoire › 02 Other Piano Repertoire › 12 Joplin | The Maple Leaf Rag | TheMapleLeafRag.sib |
| 651 | 03 Selected Repertoire › 02 Other Piano Repertoire › 12 Joplin | Something Doing: A Rag-Time Two Step | SomethingDoingArag-timetwos.sib |
| 652 | 03 Selected Repertoire › 02 Other Piano Repertoire › 13 Liszt | Liebestraüme | LisztLiebestraume.sib |
| 653 | 03 Selected Repertoire › 02 Other Piano Repertoire › 14 Mendelssohn | Rondo Capriccioso, Op. 14 | RondoCapriccioso,Op.14.sib |
| 654 | 03 Selected Repertoire › 02 Other Piano Repertoire › 14 Mendelssohn | Venetian Gondolier's Song, Op. 19, No. 6 | VenetianGondoliersSong,Op.1.sib |
| 655 | 03 Selected Repertoire › 02 Other Piano Repertoire › 15 Mozart | Rondo in A Minor, K511 | RondoinAminor,K511.sib |
| 656 | 03 Selected Repertoire › 02 Other Piano Repertoire › 16 Mussorgsky › Pictures at an Exhibition | The Great Gate of Kiev | TheGreatGateofKiev.sib |
| 657 | 03 Selected Repertoire › 02 Other Piano Repertoire › 16 Mussorgsky › Pictures at an Exhibition | The Market Place in Limoges | TheMarketPlaceinLimoges.sib |
| 658 | 03 Selected Repertoire › 02 Other Piano Repertoire › 17 Satie | Gymnopédie, No. 1 | Gymnopdie,No.1.sib |
| 659 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Chorale, No. 4 | Chorale,No.4.sib |
| 660 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | First Loss, No. 16 | FirstLoss,No.16.sib |
| 661 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | The Happy Farmer, No. 10 | TheHappyFarmer,No.10.sib |
| 662 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Harvest Song, No. 24 | HarvestSong,No.24.sib |
| 663 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | The Horseman, No. 23 | TheHorseman,No.23.sib |
| 664 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Humming Song, No. 3 | HummingSong,No.23.sib |
| 665 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Hunting Song, No. 7 | HuntingSong,No.3.sib |
| 666 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Little Fugue, No. 40 | LittleFugue,No.40.sib |
| 667 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Little Piece, No. 5 | LittlePiece,No.5.sib |
| 668 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Little Song in Canon Form, No. 27 | LittleSonginCanonForm,No.27.sib |
| 669 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Little Study, No. 14 | LittleStudy,No.14.sib |
| 670 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | The Poor Orphan, No. 6 | ThePoorOrphan,No.6.sib |
| 671 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | The Reaper's Song, No. 18 | TheReapersSong,No.18.sib |
| 672 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | Soldier's March, No. 2 | SoldiersMarch,No.2.sib |
| 673 | 03 Selected Repertoire › 02 Other Piano Repertoire › 18 Schumann › Album for the Young, Opus 68 | The Wild Horseman, No. 8 | TheWildHorseman,No.23.sib |
| 674 | 03 Selected Repertoire › 03 Instrumental Repertoire › 01 Band › 01 Big Band | In a NY Minute | InaNYMinute.sib |
| 675 | 03 Selected Repertoire › 03 Instrumental Repertoire › 01 Band › 02 Brass Band | Jupiter (excerpt) | Jupiterexcerpt.sib |
| 676 | 03 Selected Repertoire › 03 Instrumental Repertoire › 02 Jazz Ensemble | King Pin | KingPin.sib |
| 677 | 03 Selected Repertoire › 03 Instrumental Repertoire › 02 Jazz Ensemble | Son Maniguero | SonManiguero.sib |
| 678 | 03 Selected Repertoire › 03 Instrumental Repertoire › 03 Woodwind Quintet | Sugar Syrup Waltz | SugarSyrupWaltz.sib |
| 679 | 03 Selected Repertoire › 03 Instrumental Repertoire › 04 Orchestra | Blue Danube (excerpt) | BlueDanubeexcerpt.sib |
| 680 | 03 Selected Repertoire › 03 Instrumental Repertoire › 04 Orchestra | Hebrides | Hebrides.sib |
| 681 | 03 Selected Repertoire › 03 Instrumental Repertoire › 04 Orchestra | Saxophone Concerto | SaxophoneConcerto.sib |
| 682 | 03 Selected Repertoire › 03 Instrumental Repertoire › 04 Orchestra | Witch Hunt | WitchHunt.sib |
| 683 | 03 Selected Repertoire › 03 Instrumental Repertoire › 05 Chamber Group | Double Violin Concerto | DoubleViolinConcerto.sib |
| 684 | 03 Selected Repertoire › 03 Instrumental Repertoire › 05 Chamber Group | Paroxysm | Paroxysm.sib |
| 685 | 03 Selected Repertoire › 03 Instrumental Repertoire › 06 String Quartet | Stay (excerpt) | Stay.sib |
| 686 | 03 Selected Repertoire › 03 Instrumental Repertoire › 07 String Instrument and Keyboard | Scherzo | Scherzo.sib |
| 687 | 03 Selected Repertoire › 03 Instrumental Repertoire › 07 String Instrument and Keyboard | Septième Concert Royale | SeptiemeConcertRoyale.sib |
| 688 | 03 Selected Repertoire › 03 Instrumental Repertoire › 08 Other Ensembles | Jabberwock | Jabberwock001.sib |
| 689 | 03 Selected Repertoire › 03 Instrumental Repertoire › 08 Other Ensembles | Laughing Stock | LaughingStock.sib |
| 690 | 03 Selected Repertoire › 03 Instrumental Repertoire › 08 Other Ensembles | Loves Me, Love Me Not | LovesMe,LoveMeNot.sib |
| 691 | 03 Selected Repertoire › 03 Instrumental Repertoire › 09 Solo Guitar | March (Harvey) | March.sib |
| 692 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | A Ram Sam Sam | ARamSamSam_454.sib |
| 693 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | A Tisket, A Tasket (Version 1) | ATisket,ATasketVersion1_452.sib |
| 694 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | A Tisket, A Tasket (Version 2) | ATisket,ATasketVersion2_453.sib |
| 695 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ah! Si mon moine voulait danser | Ah!Simonmoinevoulaitdanser.sib |
| 696 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ah! Vous dirais-je, Maman | Ah!Vousdirais-je,Maman.sib |
| 697 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | All Praise to Thee | AllPraisetoThee.sib |
| 698 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | All the Pretty Little Horses | AllthePrettyLittleHorses.sib |
| 699 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | All Through the Night | AllThroughtheNight.sib |
| 700 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Alleluia (Boyce) | Alleluia-Boyce.sib |
| 701 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ama Lama Cooma Lama | AmaLamaCoomaLama.sib |
| 702 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Amazing Grace | AmazingGrace.sib |
| 703 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Angel Gabriel (The) | AngelGabrielThe.sib |
| 704 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ar hyd y nos  | Arhydynos.sib |
| 705 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Are You Sleeping? (Frère Jacques) | AreYouSleeping.sib |
| 706 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Asturias, patria querida | Asturias,patriaquerida_1873.sib |
| 707 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Aunt Rhody | AuntRhody.sib |
| 708 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Barb'ra Allen | BarbraAllen.sib |
| 709 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Barnyard Song | BarnyardSong.sib |
| 710 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Bellman's Carol (The) | BellmansCarolThe.sib |
| 711 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Bento-Uri | Bento-Uri.sib |
| 712 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Big-Eyed Rabbit | Big-EyedRabbit.sib |
| 713 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Blind Man | BlindMan.sib |
| 714 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Boar's Head Carol | BoarsHeadCarol.sib |
| 715 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Bound for South Australia  | BoundforSouthAustralia.sib |
| 716 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Brat Ivan (Frère Jacques) | BratIvanFrereJacques.sib |
| 717 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Brown-Eye Rabbit | BrownEyeRabbit.sib |
| 718 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Bruder Jakob (Frère Jacques) | BruderJakobFrereJacques.sib |
| 719 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Brüderchen, komm, tanz mit mir | Bruderchenkommtanzmitmir.sib |
| 720 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | By the Waters of Babylon | BytheWatersofBabylon.sib |
| 721 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Cape Cod Girls | CapeCodGirls.sib |
| 722 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | C'est la mère Michel | CestlamereMichel.sib |
| 723 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Chairs to Mend | ChairstoMend.sib |
| 724 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Chiapanecas | Chiapanecas.sib |
| 725 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Chickaliloleelo | Chickaliloleelo.sib |
| 726 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Christ Was Born | ChristWasBorn.sib |
| 727 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Cock Robin | CockRobin.sib |
| 728 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Come Follow | ComeFollow.sib |
| 729 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Coquí (El) | CoqueiEl.sib |
| 730 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | The Cuckoo | TheCuckoo.sib |
| 731 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Dancing Day | DancingDay.sib |
| 732 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Dans le forêt lointaine | Dansleforetlointaine001.sib |
| 733 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Deck the Halls | DecktheHalls.sib |
| 734 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Dona Nobis Pacem | DonaNobisPacem.sib |
| 735 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Down by the Station | DownbytheStation.sib |
| 736 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Down in the Valley | DownintheValley.sib |
| 737 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Drill, Ye Tarriers | Drill,YeTarriers.sib |
| 738 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Drunken Sailor | DrunkenSailor.sib |
| 739 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Eensy-Weensy Spider | Eensy-WeensySpider.sib |
| 740 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ego Sum Pauper | EgoSumPauper.sib |
| 741 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | El puente de Londres va a caer | ElpuentedeLondresvaacaer.sib |
| 742 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Este puente va a caer | Estepuentevaacaer.sib |
| 743 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | The Farmer in the Dell | TheFarmerintheDell.sib |
| 744 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Father Grumble | FatherGrumble.sib |
| 745 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Frère Jacques | FrereJacques.sib |
| 746 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Frère Jacques Canon | FrereJacquesCanon.sib |
| 747 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Froh zu sein | Frohzusein.sib |
| 748 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ghost of John | GhostofJohn.sib |
| 749 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Glad och god | Gladochgod.sib |
| 750 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Greensleeves | Greensleeves.sib |
| 751 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Groundhog | Groundhog.sib |
| 752 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Haul Away Joe | HaulAwayJoe.sib |
| 753 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Here She Comes so Fresh and Fair | HereSheComessoFreshandFair.sib |
| 754 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Hermanito Jacinito (Frère Jacques) | HermanitoJacinitoFrereJacqu.sib |
| 755 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Herr, bleibe bei uns | Herr,bleibebeiuns.sib |
| 756 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Heut kommt der Hans zu mir | HeutkommtderHanszumir.sib |
| 757 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Hey-ho, Nobody Home! | Hey-ho,NobodyHome!.sib |
| 758 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Hine e hine | Hineehine.sib |
| 759 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Hine Ma Tov | HineMaTov.sib |
| 760 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Holly and the Ivy (The) | HollyandtheIvyThe.sib |
| 761 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Huitsi, huitsi araña | Huitsi,huitsiaraa.sib |
| 762 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Huron Carol | HuronCarol.sib |
| 763 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Hush. Little Baby | Hush.LittleBaby.sib |
| 764 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | I Love the Mountains | ILovetheMountains.sib |
| 765 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | I Saw Three Ships | ISawThreeShips.sib |
| 766 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | I'll Give My Love an Apple (version 1) | IllGiveMyLoveanAppleversion.sib |
| 767 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | I'll Give My Love an Apple (version 2) | IllGiveMyLoveanAppleversio0.sib |
| 768 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | I'm Not Strong, Sir | ImNotStrong,Sir.sib |
| 769 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Imse vimse spindel | Imsevimsespindel.sib |
| 770 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | In the Bleak Midwinter | IntheBleakMidwinter.sib |
| 771 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Jam on Gerry's Rocks (The) | JamonGerrysRocksThe.sib |
| 772 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Jim Along Josie | JimAlongJosie.sib |
| 773 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Keeper (The) | KeeperThe.sib |
| 774 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Komm, folge | Komm,folge.sib |
| 775 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Kumbaya | Kumbaya.sib |
| 776 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Land of the Silver Birch | LandoftheSilverBirch.sib |
| 777 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Let Simon's Beard Alone | LetSimonsBeardAlone.sib |
| 778 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Let Us Endeavor | LetUsEndeavor.sib |
| 779 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Little David, Play on Your Harp | LittleDavid,PlayonYourHarp.sib |
| 780 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Little Sally Water | LittleSallyWater.sib |
| 781 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | London Bridge | LondonBridge.sib |
| 782 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Lord, Have Mercy | Lord,HaveMercy.sib |
| 783 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ma come balli bene bimba | Macomeballibenebimba.sib |
| 784 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Make New Friends (Version 1) | MakeNewFriendsVersion1.sib |
| 785 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Make New Friends (Version 2) | MakeNewFriendsVersion2.sib |
| 786 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Man with a Wry Nose (A) | ManwithaWryNoseA.sib |
| 787 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Masters in this Hall | MastersinthisHall.sib |
| 788 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Mica, Mica, Parva Stella | Mica,Mica,ParvaStella.sib |
| 789 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Moosehead Lake | MooseheadLake.sib |
| 790 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Most Done Ling'ring Here | MostDoneLingringHere.sib |
| 791 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Music Alone Shall Live | MusicAloneShallLive.sib |
| 792 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Musici (Die) | MusiciDie.sib |
| 793 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | My Dame Hath a Lame Tame Crane | MyDameHathaLameTameCrane.sib |
| 794 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Needle's Eye | NeedlesEye.sib |
| 795 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | The North Wind Doth Blow | TheNorthWindDothBlow.sib |
| 796 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Now Thank We All Our God | NowThankWeAllOurGod.sib |
| 797 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Nun danket alle Gott | NundanketalleGott.sib |
| 798 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Oats, Peas, Beans & Barley | Oats,Peas,Beans&Barley.sib |
| 799 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Oh, wie wohl ist mir am Abend | Oh,wiewohlistmiramAbend.sib |
| 800 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Oh, How Lovely Is the Evening | Oh,HowLovelyIstheEvening.sib |
| 801 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ol' Joe Clark | OlJoeClark.sib |
| 802 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Old Betty Larkin | OldBettyLarkin.sib |
| 803 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Old MacDonald Had a Farm | OldMacDonaldHadaFarm.sib |
| 804 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Paw-Paw Patch | Paw-PawPatch.sib |
| 805 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Personent Hodie | PersonentHodie.sib |
| 806 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Pop Goes the Weasel | PopGoestheWeasel.sib |
| 807 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | ¿Pulgarcito, dónde estás? | Pulgarcito.sib |
| 808 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Rain, Rain, Go Away | Rain,Rain,GoAway.sib |
| 809 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Riddle Song (The) | RiddleSongThe.sib |
| 810 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Ring Around the Rosie | RingAroundtheRosie.sib |
| 811 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Roi d'Yvetot (Le) | RoidYvetotLe.sib |
| 812 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Rose Red | RoseRed.sib |
| 813 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Row, Row, Row Your Boat | Row,Row,RowYourBoat.sib |
| 814 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Sailing in the Boat | SailingintheBoat.sib |
| 815 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Sakura | Sakura.sib |
| 816 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Santa Lucia  | SantaLucia001.sib |
| 817 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Savka and Grishka | SavkaandGrishka.sib |
| 818 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Scarborough Fair | ScarboroughFair.sib |
| 819 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Shady Grove | ShadyGrove.sib |
| 820 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Shalom Chaverim | ShalomChaverim.sib |
| 821 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | She'll Be Comin' Around the Mountain | ShellBeCominAroundtheMounta.sib |
| 822 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | She's Like the Swallow | ShesLiketheSwallow.sib |
| 823 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Shenandoah | Shenandoah.sib |
| 824 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Short'nin' Bread | ShortninBread.sib |
| 825 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Si Cantemo | SiCantemo.sib |
| 826 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Skye Boat Song (Version 1) | SkyeBoatSongVersion1.sib |
| 827 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Skye Boat Song (Version 2) | SkyeBoatSongVersion2.sib |
| 828 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Song of the Volga Boatmen | SongoftheVolgaBoatmen.sib |
| 829 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Summer is A-coming In | SummerisA-comingIn.sib |
| 830 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Sur le pont d'Avignon | SurlepontdAvignon.sib |
| 831 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Sweetly the Swan Sings | SweetlytheSongSings.sib |
| 832 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tant' Rhody | TantRhody.sib |
| 833 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | This Little Light of Mine | ThisLittleLightofMine.sib |
| 834 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Threshing Song | ThreshingSong.sib |
| 835 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tideo (Version 1) | TideoVersion1.sib |
| 836 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tideo (Version 2) | TideoVersion2.sib |
| 837 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tideo (Version 3) | TideoVersion3.sib |
| 838 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tryggare kan ingen vara | Tryggarekaningenvara.sib |
| 839 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tum Balalaika | TumBalalaika.sib |
| 840 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Tumba, Tumba | Tumba,Tumba.sib |
| 841 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Twinkle, Twinkle, Little Star | Twinkle,Twinkle,LittleStar.sib |
| 842 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Uncle Joe (Version 1) | UncleJoeVersion1.sib |
| 843 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Uncle Joe (Version 2) | UncleJoeVersion2.sib |
| 844 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Vader Jacob (Frère Jacques) | VaderJacobFrereJacques.sib |
| 845 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Vent frais | Ventfrais.sib |
| 846 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Viva la musica | Vivalamusica.sib |
| 847 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Wade in the Water | WadeintheWater.sib |
| 848 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Wassail Song (The) | WassailSongThe.sib |
| 849 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Wayfarin' Stranger | WayfarinStranger.sib |
| 850 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | What Child Is This | WhatChildIsThis.sib |
| 851 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | When Johnny Comes Marching Home | WhenJohnnyComesMarchingHome.sib |
| 852 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Where Is Thumbkin? | WhereIsThumbkin.sib |
| 853 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Whose Pigs Be These? | WhosePigsBeThese.sib |
| 854 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Yankee Doodle (Version 1) | YankeeDoodle(Version1).sib |
| 855 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Yankee Doodle (Version 2) | YankeeDoodle(Version2).sib |
| 856 | 03 Selected Repertoire › 04 Songs for Teaching › 01 Melodies & Lyrics | Zeg moeder, waar is Jan? | ZegMoeder,waarisJan.sib |
| 857 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 01 SATB Choir | Hymn (Tallis) | HymnTallis.sib |
| 858 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 01 SATB Choir | 'Twas on the Night | TwasontheNight.sib |
| 859 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 02 SSATTB Choir | A Thousand Years | AThousandYears.sib |
| 860 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 03 Lead & TTBB Choir | Blood of the Lamb | BloodoftheLamb.sib |
| 861 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 04 Choir & Organ | Assumpta es Maria | AssumptaesMaria.sib |
| 862 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 04 Choir & Organ | Blessed be the God and Father | BlessedbetheGodandFather.sib |
| 863 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 05 Choir & Piano | Trees | Trees.sib |
| 864 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 06 Choir & Harp | Centering | Centering_1699.sib |
| 865 | 03 Selected Repertoire › 04 Songs for Teaching › 02 Orchestrated Songs › 07 Vocalists & Chamber Ensemble | Esta Noche (excerpt) | EstaNocheexcerpt.sib |
| 866 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | A Tisket, A Tasket (Version 1) | ATisket,ATasketVersion1.sib |
| 867 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | A Tisket, A Tasket (Version 2) | ATisket,ATasketVersion2.sib |
| 868 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Brüderchen, komm, tanz mit mir | Bruderchenkommtanzmitmir618.sib |
| 869 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Chiapanecas | Chiapanecas_1874.sib |
| 870 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Eensy-Weensy Spider | Eensy-WeensySpider_1875.sib |
| 871 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | El puente de Londres va a caer | ElpuentedeLondresvaacaer_62.sib |
| 872 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Este puente va a caer | Estepuentevaacaer_622.sib |
| 873 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | The Farmer in the Dell | TheFarmerintheDell_623.sib |
| 874 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Huitsi, huitsi araña | Huitsi,huitsiaraa_1876.sib |
| 875 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Imse vimse spindel | Imsevimsespindel_1875.sib |
| 876 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Jim Along Josie | JimAlongJosie_626.sib |
| 877 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Little Sally Water | LittleSallyWater_627.sib |
| 878 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | London Bridge | LondonBridge_628.sib |
| 879 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Needle's Eye | NeedlesEye_629.sib |
| 880 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Oats, Peas, Beans & Barley | Oats,Peas,Beans&Barley_630.sib |
| 881 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Old Betty Larkin | OldBettyLarkin_631.sib |
| 882 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Paw-Paw Patch | Paw-PawPatch_632.sib |
| 883 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Pop Goes the Weasel | PopGoestheWeasel_635.sib |
| 884 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | ¿Pulgarcito, dónde estás? | Pulgarcito636.sib |
| 885 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Ring Around the Rosie | RingAroundtheRosie_637.sib |
| 886 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Sailing in the Boat | SailingintheBoat_760.sib |
| 887 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Sur le pont d'Avignon | SurlepontdAvignon_638.sib |
| 888 | 03 Selected Repertoire › 04 Songs for Teaching › 03 Game or Dance Songs | Where Is Thumbkin? | WhereIsThumbkin_639.sib |
| 889 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | All the Pretty Little Horses | AllthePrettyLittleHorses_64.sib |
| 890 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | All Through the Night | AllThroughtheNight_641.sib |
| 891 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | Ar hyd y nos  | Arhydynos_642.sib |
| 892 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | Coqui (El) | CoqueiEl_643.sib |
| 893 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | Hine e hine | Hineehine_644.sib |
| 894 | 03 Selected Repertoire › 04 Songs for Teaching › 04 Lullabies | Hush, Little Baby | Hush.LittleBaby_645.sib |
| 895 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Angel Gabriel (The) | AngelGabrielThe_656.sib |
| 896 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Bellman's Carol (The); Bellman's Song | BellmansCarolThe_657.sib |
| 897 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Boar's Head Carol | BoarsHeadCarol_658.sib |
| 898 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Christ Was Born | ChristWasBorn_659.sib |
| 899 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Dancing Day | DancingDay_660.sib |
| 900 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Deck the Halls | DecktheHalls_1706.sib |
| 901 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Holly and the Ivy (The) | HollyandtheIvyThe_1708.sib |
| 902 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Huron Carol | HuronCarol_661.sib |
| 903 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | I Saw Three Ships | ISawThreeShips_1711.sib |
| 904 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | In the Bleak Midwinter | IntheBleakMidwinter_662.sib |
| 905 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Masters in this Hall | MastersinthisHall_663.sib |
| 906 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | Wassail Song (The) | WassailSongThe_1716.sib |
| 907 | 03 Selected Repertoire › 04 Songs for Teaching › 05 Carols | What Child Is This | WhatChildIsThis_664.sib |
| 908 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 01 Dutch | Vader Jacob (Frère Jacques) | VaderJacobFrereJacques_646.sib |
| 909 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 01 Dutch | Zeg moeder, waar is Jan? | ZegMoeder,waarisJan_647.sib |
| 910 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Ah! Si mon moine voulait danser | Ah!Simonmoinevoulaitdanser_.sib |
| 911 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Ah! Vous dirais-je, Maman | Ah!Vousdirais-je,Maman_649.sib |
| 912 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | C'est la mère Michel | CestlamereMichel650.sib |
| 913 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Dans le forêt lointaine | Dansleforetlointaine001651.sib |
| 914 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Frère Jacques | FrereJacques652.sib |
| 915 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Roi d'Yvetot (Le) | RoidYvetotLe_653.sib |
| 916 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Sur le pont d'Avignon | SurlepontdAvignon_654.sib |
| 917 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 02 French | Vent frais | Ventfrais_655.sib |
| 918 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Bruder Jakob (Frère Jacques) | BruderJakobFrereJacques665.sib |
| 919 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Brüderchen, komm, tanz mit mir | Bruderchenkommtanzmitmir677.sib |
| 920 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Froh zu sein | Frohzusein_667.sib |
| 921 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Herr, bleibe bei uns | Herr,bleibebeiuns_668.sib |
| 922 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Heut kommt der Hans zu mir | HeutkommtderHanszumir_669.sib |
| 923 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Komm, folge | Komm,folge_670.sib |
| 924 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Musici (Die) | MusiciDie_671.sib |
| 925 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Nun danket alle Gott | NundanketalleGott_672.sib |
| 926 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Oh, wie wohl ist mir am Abend | Oh,wiewohlistmiramAbend_673.sib |
| 927 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 03 German | Tant' Rhody | TantRhody_674.sib |
| 928 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 04 Hebrew | Hine Ma Tov | HineMaTov_675.sib |
| 929 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 04 Hebrew | Shalom Chaverim | ShalomChaverim_676.sib |
| 930 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 05 Italian | Ma come balli bene bimba | Macomeballibenebimba_677.sib |
| 931 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 05 Italian | Santa Lucia  | SantaLucia001678.sib |
| 932 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 05 Italian | Si Cantemo | SiCantemo_679.sib |
| 933 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 05 Italian | Viva la musica | Vivalamusica_680.sib |
| 934 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 06 Japanese | Bento-Uri | Bento-Uri_833.sib |
| 935 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 06 Japanese | Sakura | Sakura_681.sib |
| 936 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 07 Latin | Dona Nobis Pacem | DonaNobisPacem_682.sib |
| 937 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 07 Latin | Ego Sum Pauper | EgoSumPauper_683.sib |
| 938 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 07 Latin | Mica, Mica, Parva Stella | Mica,Mica,ParvaStella_684.sib |
| 939 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 07 Latin | Personent Hodie | PersonentHodie_685.sib |
| 940 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 08 Maori | Hine e hine | Hineehine_686.sib |
| 941 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 09 Russian | Brat Ivan (Frère Jacques) | BratIvanFrereJacques687.sib |
| 942 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 09 Russian | Savka and Grishka | SavkaandGrishka_688.sib |
| 943 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 09 Russian | Song of the Volga Boatmen | SongoftheVolgaBoatmen_689.sib |
| 944 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Asturias, patria querida | Asturias,patriaquerida_1874.sib |
| 945 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Chiapanecas | Chiapanecas_1875.sib |
| 946 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Coquí (El) | CoqueiEl_692.sib |
| 947 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | El puente de Londres va a caer | ElpuentedeLondresvaacaer_69.sib |
| 948 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Este puente va a caer | Estepuentevaacaer_694.sib |
| 949 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Hermanito Jacinito (Frère Jacques) | HermanitoJacinitoFrereJacq3.sib |
| 950 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | Huitsi, huitsi araña | Huitsi,huitsiaraa_1873.sib |
| 951 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 10 Spanish | ¿Pulgarcito, dónde estás? | Pulgarcito698.sib |
| 952 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 11 Swedish | Glad och god | Gladochgod_699.sib |
| 953 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 11 Swedish | Imse vimse spindel | Imsevimsespindel_1874.sib |
| 954 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 11 Swedish | Tryggare kan ingen vara | Tryggarekaningenvara_701.sib |
| 955 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 12 Welsh | Ar hyd y nos  | Arhydynos_702.sib |
| 956 | 03 Selected Repertoire › 04 Songs for Teaching › 06 Songs in World Languages › 13 Yiddish | Tum Balalaika | TumBalalaika_703.sib |
| 957 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | A Ram Sam Sam | ARamSamSam.sib |
| 958 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Bento-Uri | Bento-Uri_834.sib |
| 959 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Dans le forêt lointaine | Dansleforetlointaine001705.sib |
| 960 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Down by the Station | DownbytheStation_707.sib |
| 961 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Heut kommt der Hans zu mir | HeutkommtderHanszumir_708.sib |
| 962 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Hine Ma Tov | HineMaTov_709.sib |
| 963 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | I'm Not Strong, Sir | ImNotStrong,Sir_710.sib |
| 964 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Music Alone Shall Live | MusicAloneShallLive_711.sib |
| 965 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Musici (Die) | MusiciDie_706.sib |
| 966 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Row, Row, Row Your Boat | Row,Row,RowYourBoat_712.sib |
| 967 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 01 2-Voice Canons | Shalom Chaverim | ShalomChaverim_713.sib |
| 968 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Alleluia - Boyce | Alleluia-Boyce_714.sib |
| 969 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | By the Waters of Babylon | BytheWatersofBabylon_715.sib |
| 970 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Chairs to Mend | ChairstoMend_704.sib |
| 971 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Come Follow | ComeFollow_716.sib |
| 972 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Dona Nobis Pacem | DonaNobisPacem_717.sib |
| 973 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Ego Sum Pauper | EgoSumPauper_718.sib |
| 974 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Herr, bleibe bei uns | Herr,bleibebeiuns_719.sib |
| 975 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Komm, folge | Komm,folge_720.sib |
| 976 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Let Simon's Beard Alone | LetSimonsBeardAlone_721.sib |
| 977 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Man with a Wry Nose (A) | ManwithaWryNoseA_722.sib |
| 978 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Oh, wie wohl ist mir am Abend | Oh,wiewohlistmiramAbend_723.sib |
| 979 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Oh, How Lovely Is the Evening | Oh,HowLovelyIstheEvening_72.sib |
| 980 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Si Cantemo | SiCantemo_725.sib |
| 981 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Tumba, Tumba | Tumba,Tumba_727.sib |
| 982 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Viva la musica | Vivalamusica_728.sib |
| 983 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 02 3-Voice Canons | Summer Is A-coming In | SummerIsA-comingIn_1758.sib |
| 984 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | All Praise to Thee | AllPraisetoThee_729.sib |
| 985 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Are You Sleeping? | AreYouSleeping_730.sib |
| 986 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Brat Ivan (Frère Jacques) | BratIvanFrereJacques731.sib |
| 987 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Bruder Jakob (Frère Jacques) | BruderJakobFrereJacques732.sib |
| 988 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Frère Jacques Canon | FrereJacquesCanon733.sib |
| 989 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Froh zu sein | Frohzusein_734.sib |
| 990 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Glad och god | Gladochgod_735.sib |
| 991 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Hermanito Jacinito (Frère Jacques) | HermanitoJacinitoFrereJacq5.sib |
| 992 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Hey-ho, Nobody Home! | Hey-ho,NobodyHome!_737.sib |
| 993 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | I Love the Mountains | ILovetheMountains_738.sib |
| 994 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Let Us Endeavor | LetUsEndeavor_740.sib |
| 995 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Lord, Have Mercy | Lord,HaveMercy_741.sib |
| 996 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Make New Friends (Version 1) | MakeNewFriends(Ver1)_1755.sib |
| 997 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Make New Friends (Version 2) | MakeNewFriends(Version2).sib |
| 998 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Masters in this Hall | MastersinthisHall_743.sib |
| 999 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | My Dame Hath a Lame, Tame Crane | MyDameHathaLameTameCrane_74.sib |
| 1000 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Rose Red | RoseRed_1765.sib |
| 1001 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Sweetly the Swan Sings | SweetlytheSongSings_745.sib |
| 1002 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Threshing Song | ThreshingSong_746.sib |
| 1003 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Vader Jacob (Frère Jacques) | VaderJacobFrereJacques_747.sib |
| 1004 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Vent frais | Ventfrais_748.sib |
| 1005 | 03 Selected Repertoire › 05 Rounds and Canons Collection › 03 4-Voice Canons | Whose Pigs Be These? | WhosePigsBeThese_749.sib |
| 1006 | 03 Selected Repertoire › 06 Poetry for Lyrics | Adventure, Crapsey | 01Adventure,Crapsey.sib |
| 1007 | 03 Selected Repertoire › 06 Poetry for Lyrics | Afternoon on a Hill, Millay | 02AfternoononaHill,Millay.sib |
| 1008 | 03 Selected Repertoire › 06 Poetry for Lyrics | Autumn Tints, Blind | 03AutumnTints,Blind.sib |
| 1009 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Awful Day, ME | 04TheAwfulDay,ME.sib |
| 1010 | 03 Selected Repertoire › 06 Poetry for Lyrics | Beat! Beat! Drums! Whitman | 05Beat!Beat!Drums!Whitman.sib |
| 1011 | 03 Selected Repertoire › 06 Poetry for Lyrics | A Birthday, Rossetti | 06ABirthday,Rossetti.sib |
| 1012 | 03 Selected Repertoire › 06 Poetry for Lyrics | Fire and Ice, Frost | 07FireandIce,Frost.sib |
| 1013 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Firs, Tekahioniwake | 08TheFirs,Tekahioniwake.sib |
| 1014 | 03 Selected Repertoire › 06 Poetry for Lyrics | Fuzzy Wuzzy, Anon. | 09FuzzyWuzzy,Anon..sib |
| 1015 | 03 Selected Repertoire › 06 Poetry for Lyrics | Hare-Bell, Tekahionwake | 10Hare-Bell,Tekahionwake.sib |
| 1016 | 03 Selected Repertoire › 06 Poetry for Lyrics | 'Hope' is the thing..., Dickinson | 11HopeisthethingDickinson.sib |
| 1017 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Land of Nod, Stevenson | 12TheLandofNod,Stevenson.sib |
| 1018 | 03 Selected Repertoire › 06 Poetry for Lyrics | Loveliest of Trees, Housman | 13LoveliestofTrees,Housman.sib |
| 1019 | 03 Selected Repertoire › 06 Poetry for Lyrics | Malcolm’s Katie: A Love Story, Crawford | 14MalcolmsKatieALoveStoryCr.sib |
| 1020 | 03 Selected Repertoire › 06 Poetry for Lyrics | A Marriage Ring, Crabbe | 15AMarriageRing,Crabbe.sib |
| 1021 | 03 Selected Repertoire › 06 Poetry for Lyrics | Mathematics, Hilton | 16Mathematics,Hilton.sib |
| 1022 | 03 Selected Repertoire › 06 Poetry for Lyrics | Matin Song, Heywood | 17MatinSong,Heywood.sib |
| 1023 | 03 Selected Repertoire › 06 Poetry for Lyrics | Moods, Teasdale | 18Moods,Teasdale.sib |
| 1024 | 03 Selected Repertoire › 06 Poetry for Lyrics | My Country, Mackellar | 19MyCountry,Mackellar.sib |
| 1025 | 03 Selected Repertoire › 06 Poetry for Lyrics | My soul is awakened, A. Brontë | 20MysoulisawakenedBronte.sib |
| 1026 | 03 Selected Repertoire › 06 Poetry for Lyrics | New England Boy’s Song..., Child | 21NewEnglandBoysSongChild.sib |
| 1027 | 03 Selected Repertoire › 06 Poetry for Lyrics | Night, Montgomery | 22Night,Montgomery.sib |
| 1028 | 03 Selected Repertoire › 06 Poetry for Lyrics | November Night, Crapsey | 23NovemberNight,Crapsey.sib |
| 1029 | 03 Selected Repertoire › 06 Poetry for Lyrics | Old Man of Thermopylae, Lear | 24OldManofThermopylae,Lear.sib |
| 1030 | 03 Selected Repertoire › 06 Poetry for Lyrics | Psalm 100, KJ Bible | 25Psalm100,KJBible.sib |
| 1031 | 03 Selected Repertoire › 06 Poetry for Lyrics | Rain Music, J.S. Cotter, Jr. | 26RainMusic,J.S.Cotter,Jr..sib |
| 1032 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Rainbow, Wordsworth | 27TheRainbow,Wordsworth.sib |
| 1033 | 03 Selected Repertoire › 06 Poetry for Lyrics | Rivers of Canada, Carman | 28RiversofCanada,Carman.sib |
| 1034 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Road Not Taken, Frost | 29TheRoadNotTaken,Frost.sib |
| 1035 | 03 Selected Repertoire › 06 Poetry for Lyrics | Soneto de repente, Lope de Vega | 30Sonetoderepente,LopedeVeg.sib |
| 1036 | 03 Selected Repertoire › 06 Poetry for Lyrics | Spring (excerpt), Blake | 32Springexcerpt,Blake.sib |
| 1037 | 03 Selected Repertoire › 06 Poetry for Lyrics | Spring, Nashe | 31Spring,Nashe.sib |
| 1038 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Star, Taylor | 33TheStar,Taylor.sib |
| 1039 | 03 Selected Repertoire › 06 Poetry for Lyrics | Stopping by Woods..., Frost | 34StoppingbyWoods...,Frost.sib |
| 1040 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Sun Has Set, E. Brontë | 35TheSunHasSetBronte.sib |
| 1041 | 03 Selected Repertoire › 06 Poetry for Lyrics | Sympathy, Dunbar | 36Sympathy,Dunbar.sib |
| 1042 | 03 Selected Repertoire › 06 Poetry for Lyrics | To Fool or Knave, Jonson | 37ToFoolorKnave,Jonson.sib |
| 1043 | 03 Selected Repertoire › 06 Poetry for Lyrics | Transcience, Naidu | 38Transcience,Naidu.sib |
| 1044 | 03 Selected Repertoire › 06 Poetry for Lyrics | Up-Hill, Rossetti | 39Up-Hill,Rossetti.sib |
| 1045 | 03 Selected Repertoire › 06 Poetry for Lyrics | The Vine, Tekahionwake | 40TheVine,Tekahionwake.sib |
| 1046 | 03 Selected Repertoire › 07 Texts for Incidental Music | 01 I Wandered Lonely as a Cloud | 01IWanderedLonelyasaCloud.sib |
| 1047 | 03 Selected Repertoire › 07 Texts for Incidental Music | 02 If, Kipling | 02If,Kipling.sib |
| 1048 | 03 Selected Repertoire › 07 Texts for Incidental Music | 03 Macbeth IV, i, 5-22 Shakespeare | 03MacbethIV,i,5-22Shakespea.sib |
| 1049 | 03 Selected Repertoire › 07 Texts for Incidental Music | 04 Music, Benét | 04Music,Benet.sib |
| 1050 | 03 Selected Repertoire › 07 Texts for Incidental Music | 05 Portrait of a Baby (excerpt), Benét | 05PortraitofaBabyexcerptBen.sib |
| 1051 | 03 Selected Repertoire › 08 Rhythm Collection | 01 2/4 Rhythms RL1-4 | 0124RhythmsRL1-4.sib |
| 1052 | 03 Selected Repertoire › 08 Rhythm Collection | 02 3/4 Rhythms RL1-4 | 0234RhythmsRL1-4.sib |
| 1053 | 03 Selected Repertoire › 08 Rhythm Collection | 03 4/4 Rhythms RL 2-4 | 0344RhythmsRL2-4.sib |
| 1054 | 03 Selected Repertoire › 08 Rhythm Collection | 04 6/8 Rhythms RL 3-4 | 0468RhythmsRL3-4.sib |
| 1055 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 01 Elem/Primary School Scales, Basic | 01 Major Scale | 13MajorScaleIonianHeptatoni.sib |
| 1056 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 01 Elem/Primary School Scales, Basic | 02 Natural Minor | 02AeolianHeptatonic.sib |
| 1057 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 01 Elem/Primary School Scales, Basic | 03 Major Pentatonic | 03MajorPentatonic_364.sib |
| 1058 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 01 Elem/Primary School Scales, Basic | 04 Minor Pentatonic | 04MinorPentatonic.sib |
| 1059 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 01 Little Sally Water Scale-Childhd Chant | 01LilSallyWaterScale001.sib |
| 1060 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 02 Ring Around the Rosie Scale | 02RingAroundtheRosieScale00.sib |
| 1061 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 03 Major Pentatonic | 01aMajorPentatonic.sib |
| 1062 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 04 Suspended Pentatonic  | 02aSuspendedPentatonic001.sib |
| 1063 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 05 Minor Pentatonic | 05aMinorPentatonic001.sib |
| 1064 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 06 Row, Row Scale | 08Row,RowScale.sib |
| 1065 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 07 Haul Away Joe Scale | 10aHaulAwayJoeScale001.sib |
| 1066 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 08 North Wind Scale | 11NorthWindScale001.sib |
| 1067 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 09 Hon-kumoi-joshi | 14aHon-kumoi-joshi001.sib |
| 1068 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 10 Ionian Hexatonic | 02IonianHexatonic001.sib |
| 1069 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 11 Dorian Hexatonic | 03DorianHexatonic001.sib |
| 1070 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 12 Down in the Valley Scale | 12DownintheValleyScale.sib |
| 1071 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 13 Major Scale | 13MajorScaleIonianHeptaton6.sib |
| 1072 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 14 Dorian Heptatonic | 14DorianHeptatonic.sib |
| 1073 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 15 Mixolydian Heptatonic | 15MixolydianHeptatonic.sib |
| 1074 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 02 Elem/Primary School Scales, All | 16 Natural Minor | 16AeolianHeptatonic.sib |
| 1075 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 01 Little Sally Water Scale-Childhd Chant | 01LilSallyWaterScale369.sib |
| 1076 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 02 Ring Around the Rosie Scale | 02RingAroundtheRosieScale09.sib |
| 1077 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 03 Major Pentatonic | 03MajorPentatonic.sib |
| 1078 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 04 Suspended Pentatonic  | 04SuspendedPentatonic.sib |
| 1079 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 05 Minor Pentatonic | 05MinorPentatonic.sib |
| 1080 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 06 Row, Row Scale | 06Row,RowScale.sib |
| 1081 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 07 Haul Away Joe Scale | 07HaulAwayJoeScale.sib |
| 1082 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 08 North Wind Scale | 08NorthWindScale.sib |
| 1083 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 09 Hon-kumoi-joshi | 09Hon-kumoi-joshi.sib |
| 1084 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 10 Ionian Hexatonic | 10IonianHexatonic.sib |
| 1085 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 11 Dorian Hexatonic | 11DorianHexatonic.sib |
| 1086 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 12 Down in the Valley Scale | 12DownintheValleyScale_385.sib |
| 1087 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 13 Major Scale | 13MajorScaleIonianHeptaton9.sib |
| 1088 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 14 Dorian Heptatonic | 14DorianHeptatonic_388.sib |
| 1089 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 15 Mixolydian Heptatonic | 15MixolydianHeptatonic_391.sib |
| 1090 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 16 Natural Minor | 16AeolianHeptatonic_394.sib |
| 1091 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 17 Harmonic Minor  | 17HarmonicMinor_402.sib |
| 1092 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 18 Melodic Minor | 18MelodicMinor.sib |
| 1093 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 03 Secondary School Scales, Basic | 19 Chromatic Scale (Half Tone Scale) | 19ChromaticScale.sib |
| 1094 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 01 Little Sally Water Scale-Childhd Chant | 01LilSallyWaterScale368.sib |
| 1095 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 02 Ring Around the Rosie Scale | 02RingAroundtheRosieScale06.sib |
| 1096 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 03 Major Pentatonic | 03MajorPentatonic_365.sib |
| 1097 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 04 Suspended Pentatonic  | 04SuspendedPentatonic_367.sib |
| 1098 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 05 Minor Pentatonic | 05MinorPentatonic_371.sib |
| 1099 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 06 Row, Row Scale | 06Row,RowScale_373.sib |
| 1100 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 07 Haul Away Joe Scale | 07HaulAwayJoeScale_375.sib |
| 1101 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 08 North Wind Scale | 08NorthWindScale_377.sib |
| 1102 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 09 Hon-kumoi-joshi | 09Hon-kumoi-joshi_379.sib |
| 1103 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 10 Ionian Hexatonic | 10IonianHexatonic_381.sib |
| 1104 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 11 Dorian Hexatonic | 11DorianHexatonic_383.sib |
| 1105 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 12 Down in the Valley Scale | 12DownintheValleyScale_386.sib |
| 1106 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 13 Major Scale (Ionian Heptatonic) | 13MajorScaleIonianHeptaton5.sib |
| 1107 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 14 Dorian Heptatonic | 14DorianHeptatonic_389.sib |
| 1108 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 15 Phrygian Heptatonic | 15PhrygianHeptatonic.sib |
| 1109 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 16 Lydian Heptatonic | 16LydianHeptatonic_407.sib |
| 1110 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 17 Mixolydian Heptatonic | 15MixolydianHeptatonic_392.sib |
| 1111 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 18 Aeolian Heptatonic (Natural Minor) | 18AeolianHeptatonic.sib |
| 1112 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 19 Locrian Heptatonic | 19LocrianHeptatonic.sib |
| 1113 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 20 Harmonic Minor  | 20HarmonicMinor.sib |
| 1114 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 21 Melodic Minor | 21MelodicMinor.sib |
| 1115 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 22 Chromatic Scale (Half Tone Scale) | 22ChromaticScaleHalfToneSca.sib |
| 1116 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 23 Whole Tone Scale | 23WholeToneScale.sib |
| 1117 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 04 Secondary School Scales, All | 24 A Blues Scale | 24ABluesScale.sib |
| 1118 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Ionian | Ionian.sib |
| 1119 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Dorian | Dorian.sib |
| 1120 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Phrygian | Phrygian.sib |
| 1121 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Lydian | Lydian.sib |
| 1122 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Mixolydian | Mixolydian.sib |
| 1123 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Aeolian | Aeolian.sib |
| 1124 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 05 Church Modes | Locrian | Locrian_411.sib |
| 1125 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 01 Ionian Scales | 01IonianScales.sib |
| 1126 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 02 Dorian Scales | 02DorianScales.sib |
| 1127 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 03 Phrygian Scales | 03PhrygianScales.sib |
| 1128 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 04 Lydian Scales | 04LydianScales.sib |
| 1129 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 05 Mixolydian Scales | 06MixolydianScales.sib |
| 1130 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 06 Aeolian Scales | 07AeolianScales.sib |
| 1131 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 06 Church Modes & Variations | 07 Locrian Scales | 08LocrianScales.sib |
| 1132 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 07 All Creator Scales in One Score | All Worksheet Creator Scales | AllWorksheetCreatorScales_8.sib |
| 1133 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 08 Tritonic Scales (3 pitches) | 01 Little Sally Water Scale-Childhd Chant | 01LilSallyWaterScale.sib |
| 1134 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 08 Tritonic Scales (3 pitches) | 02 Threshing Song Scale | 02ThreshingSongScale.sib |
| 1135 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 09 Tetratonic Scales (4 pitches) | 01 Ama Lama Cooma Scale | AmaLamaCoomaScale.sib |
| 1136 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 09 Tetratonic Scales (4 pitches) | 02 Ring Around the Rosie Scale | 02RingAroundtheRosieScale.sib |
| 1137 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 01a Major Pentatonic | MajorPentatonic.sib |
| 1138 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 01b Major Pentatonic Mode 1 | 01bMajorPentatonicMode1.sib |
| 1139 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 02a Suspended Pentatonic  | 02aSuspendedPentatonic.sib |
| 1140 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 02b Major Pentatonic Mode 2 | 02bMajorPentatonicMode2.sib |
| 1141 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 03 Major Pentatonic Mode 3 | 03MajorPentatonicMode3.sib |
| 1142 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 04a Ritsu | 04aRitsu.sib |
| 1143 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 04b Major Pentatonic Mode 4 | 04bMajorPentatonicMode4.sib |
| 1144 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 05a Minor Pentatonic | 05aMinorPentatonic.sib |
| 1145 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 05b Min'yô | 05bMinyo.sib |
| 1146 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 05c Major Pentatonic Mode 5 | 05cMajorPentatonicMode5.sib |
| 1147 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 06 Dominant Pentatonic | 06DominantPentatonic.sib |
| 1148 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 07 Dominant Pentatonic Mode 4 | 07DominantPentatonicMode4.sib |
| 1149 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 08 Row, Row, Row Scale | 08Row,Row,RowScale.sib |
| 1150 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 09a Zeg moeder Scale | 09aZegMoederScale.sib |
| 1151 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 09b Row, Row Mode 4 | 09bRow,RowMode4.sib |
| 1152 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 10a Haul Away Joe Scale | 10aHaulAwayJoeScale.sib |
| 1153 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 10b Row, Row Mode 5 | 10bRow,RowMode5.sib |
| 1154 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 11 North Wind Scale | 11NorthWindScale.sib |
| 1155 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 12 Dorian Pentatonic | 12DorianPentatonic.sib |
| 1156 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 13 Hira-joshi | 13Hira-joshi.sib |
| 1157 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 14a Hon-kumoi-joshi | 14aHon-kumoi-joshi.sib |
| 1158 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 14b Miyako Bushi | 14bMiyakoBushi.sib |
| 1159 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 14c Hira-joshi Mode 4 | 14cHira-joshiMode4.sib |
| 1160 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 15a Kokin-joshi | 15aKokin-joshi.sib |
| 1161 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 15b In-sen | 15bIn-sen.sib |
| 1162 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 16 Ryûkû | 16Ryuku.sib |
| 1163 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 10 Pentatonic Scales (5 pitches) | 17 Altered Pentatonic | 17AlteredPentatonic.sib |
| 1164 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 01 A Blues Scale | 01ABluesScale.sib |
| 1165 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 02 A Blues Scale 2 | 02ABluesScale2.sib |
| 1166 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 03 Ionian Hexatonic | 02IonianHexatonic.sib |
| 1167 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 04 Dorian Hexatonic | 03DorianHexatonic.sib |
| 1168 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 05 Lydian Hexatonic | 04LydianHexatonic.sib |
| 1169 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 06 Mixolydian Hexatonic | 05MixolydianHexatonic.sib |
| 1170 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 07 Down in the Valley Scale | 06DownintheValleyScale.sib |
| 1171 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 08a Brown-Eye Rabbit Scale | 07aBrown-EyeRabbitScale.sib |
| 1172 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 08b Down in the Valley Mode 5 | 07bDownintheValleyMode5.sib |
| 1173 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 09 Kookaburra Scale | 08KookaburraScale.sib |
| 1174 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 10 Whole Tone Scale | WholeToneScale.sib |
| 1175 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 11 Major Augmented Scale | 10MajorAugmentedScale.sib |
| 1176 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 12 Prometheus (Liszt) | 11PrometheusLiszt.sib |
| 1177 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 13 Prometheus | 12Prometheus.sib |
| 1178 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 11 Hexatonic Scales (6 pitches) | 14 Prometheus Neapolitan | 13PrometheusNeapolitan.sib |
| 1179 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 01a Ionian | 01aIonian.sib |
| 1180 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 01b Major Scale | 01bMajorScale.sib |
| 1181 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 02 Dorian | 02Dorian.sib |
| 1182 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 03 Phrygian | 03Phrygian.sib |
| 1183 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 04 Lydian | 04Lydian.sib |
| 1184 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 05a Mixolydian | 05aMixolydian.sib |
| 1185 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 05b Dominant 7th Scale | 05bDominant7thScale.sib |
| 1186 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 06a Aeolian | 07aAeolian.sib |
| 1187 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 06b Minor Scale | 07bMinorScale.sib |
| 1188 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 06c Natural Minor Scale | 07cNaturalMinorScale.sib |
| 1189 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 06d Rock Minor Scale | 07dRockMinorScale.sib |
| 1190 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 07 Locrian | 08Locrian.sib |
| 1191 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 08 Hungarian Major | 09HungarianMajor.sib |
| 1192 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 09a Neapolitan Major | 10aNeapolitanMajor.sib |
| 1193 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 09b Phrygian Major | 10bPhrygianMajor.sib |
| 1194 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 10a Leading Whole Tone Scale | 11aLeadingWholeToneScale.sib |
| 1195 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 10b Neapolitan Major Mode2 | 10bNeapolitanMajorMode2.sib |
| 1196 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 11a Lydian Minor | 11aLydianMinor_563.sib |
| 1197 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 11b Neapolitan Major Mode 4 | 11bNeapolitanMajorMode4.sib |
| 1198 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 12a Major Locrian | 12aMajorLocrian.sib |
| 1199 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 12b Neapolitan Major Mode 5 | 12bNeapolitanMajorMode5.sib |
| 1200 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 13a Harmonic Major | 13aHarmonicMajor.sib |
| 1201 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 13b Major b6 Scale | 13bMajorb6Scale.sib |
| 1202 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 14a Dorian b5 | 14bDorianb5.sib |
| 1203 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 14b Harmonic Major Mode 2 | 14aHarmonicMajorMode2.sib |
| 1204 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 15a Phrygian b4 | 15bPhrygianb4.sib |
| 1205 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 15b Harmonic Major Mode 3 | 15aHarmonicMajorMode3.sib |
| 1206 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 16a Lydian Diminished | 16bLydiandiminished.sib |
| 1207 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 16b Harmonic Major Mode 4 | 16aHarmonicMajorMode4.sib |
| 1208 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 17a Harmonic Minor Inverse | 17bHarmonicMinorinverse.sib |
| 1209 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 17b Harmonic Major Mode 5 | 17aHarmonicMajorMode5.sib |
| 1210 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 18a Aeolian b1 | 18bAeolianb1.sib |
| 1211 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 18b Harmonic Major Mode 6 | 18aHarmonicMajorMode6.sib |
| 1212 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 19a Locrian bb7 | 19bLocrianbb7.sib |
| 1213 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 19b Harmonic Major Mode 7 | 19aHarmonicMajorMode7.sib |
| 1214 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 20 Double Harmonic Major | 20DoubleHarmonicMajor.sib |
| 1215 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 21a Double Harmonic Minor | 21bDoubleHarmonicMinor.sib |
| 1216 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 21b Hungarian Minor | 21cHungarianMinor.sib |
| 1217 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 21c Minor Gipsy | 21dMinorGipsy.sib |
| 1218 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 21d Double Harmonic Major Mode 4 | 21aDoubleHarmonicMajorMode4.sib |
| 1219 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 22a Minor Gipsy Inverse | 22bMinorGipsyinverse.sib |
| 1220 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 22b Double Harmonic Major Mode 5 | 22aDoubleHarmonicMajorMode5.sib |
| 1221 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 23 Harmonic Minor  | 23HarmonicMinor.sib |
| 1222 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 24a Locrian nat 6 | 24bLocriannat6.sib |
| 1223 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 24b Harmonic Minor Mode 2 | 24aHarmonicMinorMode2.sib |
| 1224 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 25a Ionian #5 | 25bIonian.sib |
| 1225 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 25b Harmonic Minor Mode 3 | 25aHarmonicMinorMode3.sib |
| 1226 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 26a Dorian #4 | 26bDorian.sib |
| 1227 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 26b Mi Sheberach | 26cMiSheberach.sib |
| 1228 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 26c Harmonic Minor Mode 4  | 26aHarmonicMinorMode4.sib |
| 1229 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27a Phrygian Dominant | 27bPhrygianDominant.sib |
| 1230 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27b Harmonic Major Inverse | 27cHarmonicMajorInverse.sib |
| 1231 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27c Spanish Major | 27dSpanishMajor.sib |
| 1232 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27d Dorico Flamenco | 27eDoricoFlamenco.sib |
| 1233 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27e Freygish | 27fFreygish.sib |
| 1234 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27f Ahava Rabboh | 27gAhavaRabboh.sib |
| 1235 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 27g Harmonic Minor Mode 5  | 27aHarmonicMinorMode5.sib |
| 1236 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 28a Lydian #2 | 28bLydian.sib |
| 1237 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 28b Harmonic Minor Mode 6 | 28aHarmonicMinorMode6.sib |
| 1238 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 29b Harmonic Minor Mode 7 | 29aHarmonicMinorMode7.sib |
| 1239 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 29a Super Locrian bb7 | 29bSuperLocrianbb7.sib |
| 1240 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 30a Melodic Minor | 30aMelodicMinor.sib |
| 1241 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 30b Jazz Melodic Minor | 30bJazzMelodicminor.sib |
| 1242 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 30c Minor-Major Scale | 30cMinor-Major.sib |
| 1243 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 31a Dorian b2 | 31bDorianb2.sib |
| 1244 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 31b Jazz Minor Inverse  | 31cJazzMinorInverse.sib |
| 1245 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 31c Phrygian-Mixolydian | 31dPhrygian-Mixolydian.sib |
| 1246 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 31d Jazz Melodic Minor Mode 2 | 31aJazzMelodicMinorMode2.sib |
| 1247 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 32a Lydian Augmented | 32bLydianAugmented.sib |
| 1248 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 32b Lydian #5 | 32cLydian.sib |
| 1249 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 32c Jazz Melodic Minor Mode 3 | 32aJazzMelodicMinorMode3.sib |
| 1250 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33a Lydian b7 | 33bLydianb7.sib |
| 1251 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33b Lydian Dominant | 33cLydianDominant.sib |
| 1252 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33c Bartok Scale | 33dBartok.sib |
| 1253 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33d Overtone Scale | 33eOvertoneScale.sib |
| 1254 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33e Acoustic Scale | 33fAcousticScale.sib |
| 1255 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 33f Jazz Melodic Minor Mode 4 | 33aJazzMelodicMinorMode4.sib |
| 1256 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 34a Mixolydian b6 | 34bMixolydianb6.sib |
| 1257 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 34b Major-Minor Scale | 34cMajor-Minor.sib |
| 1258 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 34c Jazz Melodic Minor Mode 5 | 34aJazzMelodicMinorMode5_54.sib |
| 1259 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 35a Locrian #2 | 35bLocrian.sib |
| 1260 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 35b Minor Locrian | 35cMinorLocrian.sib |
| 1261 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 35c Jazz Melodic Minor Mode 6 | 35aJazzMelodicMinorMode6.sib |
| 1262 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 36a Super Locrian | 36bSuperLocrian.sib |
| 1263 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 36b Diminished Whole Tone | 36cDiminishedWholeTone.sib |
| 1264 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 36c Altered Locrian b4 | 36dAlteredLocrianb4.sib |
| 1265 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 36d Altered Dominant | 36eAlteredDominant.sib |
| 1266 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 36e Jazz Melodic Minor Mode 7 | 36aJazzMelodicMinorMode7.sib |
| 1267 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 37 Neapolitan Minor | 37NeapolitanMinor.sib |
| 1268 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 38a Enigmatic Mode 1 | 38aEnigmaticMode1.sib |
| 1269 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 38b Verdi’s Enigmatic Ascending | 38bVerdisEnigmaticAscending.sib |
| 1270 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 39 Enigmatic Mode 2 | 39EnigmaticMode2.sib |
| 1271 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 12 Heptatonic Scales (7 pitches) | 40 Enigmatic Mode 3 | 40EnigmaticMode3_562.sib |
| 1272 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 01a Half-Whole Diminished | 01aHalf-WholeDiminished.sib |
| 1273 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 01b Diminished (H) | 01bDiminishedH.sib |
| 1274 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 01c Diminished Blues | 01cDiminishedBlues.sib |
| 1275 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 01d Dominant Diminished | 01dDominantDiminished.sib |
| 1276 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 02a Whole-Half Diminished | 02aWhole-HalfDiminished.sib |
| 1277 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 02b Diminished (W) | 02bDiminishedW.sib |
| 1278 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 03 Spanish Scale 8-Note | 03SpanishScale8-Note.sib |
| 1279 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 04a Major Bebop | 04aMajorBebop.sib |
| 1280 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 04b Altered Mixolydian | 04bAlteredMixolydian.sib |
| 1281 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 05a Bebop Jazz Minor | 05bBebopJazzMinor.sib |
| 1282 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 05b Bebop Melodic Minor | 05cBebopMelodicMinor.sib |
| 1283 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 05c Major Bebop Mode 7 | 05aMajorBebopMode7.sib |
| 1284 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 06a Dominant Bebop | 06aDominantBebop.sib |
| 1285 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 06b Bebop Dominant | 06bBebopDominant.sib |
| 1286 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 06c Mixolydian Bebop | 06cMixolydianBebop.sib |
| 1287 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 07a Phrygian-Locrian Mixed | 07bPhrygian-LocrianMixed.sib |
| 1288 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 07b Dominant Bebop Mode 3 | 07aDominantBebopMode3.sib |
| 1289 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 08a Bebop Dorian | 08bBebopDorian.sib |
| 1290 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 13 Octatonic Scales (8 pitches) | 08b Dominant Bebop Mode 5 | 08aDominantBebopMode5.sib |
| 1291 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 14 Twelve-tone Scales (12 pitches) | 01a Chromatic Scale | 01aChromaticScale.sib |
| 1292 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 14 Twelve-tone Scales (12 pitches) | 01b Half Tone Scale | 01bHalfToneScale.sib |
| 1293 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 15 Scales Commonly Used in Jazz All-in-1 | Scales Commonly Used in Jazz | ScalesCommonlyUsedinJazz.sib |
| 1294 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 01a Suspended Pentatonic  | 01aSuspendedPentatonic.sib |
| 1295 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 01b Major Pentatonic Mode 2 | 01bMajorPentatonicMode2.sib |
| 1296 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 02 Dominant Pentatonic Mode 4 | 02DominantPentatonicMode4.sib |
| 1297 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 03 Whole Tone Scale | 03WholeToneScale.sib |
| 1298 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 04 Dorian Heptatonic | 04DorianHeptatonic.sib |
| 1299 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 05a Neapolitan Major | 05aNeapolitanMajor.sib |
| 1300 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 05b Phrygian Major | 05bPhrygianMajor.sib |
| 1301 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 06 Double Harmonic Major | 06DoubleHarmonicMajor.sib |
| 1302 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 07a Jazz Melodic Minor Mode 5 | 07aJazzMelodicMinorMode5.sib |
| 1303 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 07b Major-Minor | 07bMajor-Minor.sib |
| 1304 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 08a Chromatic Scale | 08aChromaticScale.sib |
| 1305 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 01 Palindrome Scales | 08b Half Tone Scale | 08bHalfToneScale.sib |
| 1306 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 01 Major Augmented | 01MajorAugmented.sib |
| 1307 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 02 Prometheus (Liszt) | 02PrometheusLiszt.sib |
| 1308 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 03a Half-Whole Diminished | 03aHalf-WholeDiminished.sib |
| 1309 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 03b Diminished (H) | 03bDiminishedH.sib |
| 1310 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 03c Diminished Blues | 03cDiminishedBlues.sib |
| 1311 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 03d Dominant Diminished | 03dDominantDiminished.sib |
| 1312 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 04a Whole-Half Diminished | 04aWhole-HalfDiminished.sib |
| 1313 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 04b Diminished (W) | 04bDiminishedW.sib |
| 1314 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 05a Chromatic Scale | 05aChromaticScale.sib |
| 1315 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 16 Palindrome and Symmetrical Scales › 02 Symmetrical Scales | 05b Half Tone Scale | 05bHalfToneScale.sib |
| 1316 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 01 Threshing Song Scale | 01ThreshingSongScale.sib |
| 1317 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 02 Ring Around the Rosie Scale | 02RingAroundtheRosieScale01.sib |
| 1318 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 03 Major Pentatonic | 03MajorPentatonic_442.sib |
| 1319 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 04 Ritsu (Major Pentatonic Mode 4) | 04RitsuMajorPentatonicMode4.sib |
| 1320 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 05 Row, Row Scale | 05Row,RowScale.sib |
| 1321 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 06 Zeg moeder Scale (Row, Row Mode 4) | 06ZegMoederScaleRow,RowMode.sib |
| 1322 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 07 North Wind Scale | 07NorthWindScale.sib |
| 1323 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 08 Ryûkû | 08Ryuku.sib |
| 1324 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 09 Ionian Hexatonic | 09IonianHexatonic.sib |
| 1325 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 10 Lydian Hexatonic | 10LydianHexatonic.sib |
| 1326 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 11 Down in the Valley Scale | 11DownintheValleyScale.sib |
| 1327 | 04 Reference › 01 Encyclopedia of Scales & Modes › 01 Useful Scale Libraries › 17 C Scales Sharing Notes w C Major | 12 Kookaburra Scale | 12KookaburraScale.sib |
| 1328 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Acoustic Scale | AcousticScale.sib |
| 1329 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Aeolian | Aeolian_453.sib |
| 1330 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Aeolian b1 | Aeolianb1.sib |
| 1331 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ahava Rabboh | AhavaRabboh.sib |
| 1332 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Altered Dominant | AlteredDominant.sib |
| 1333 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Altered Locrian b4 | AlteredLocrianb4.sib |
| 1334 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Altered Mixolydian | AlteredMixolydian.sib |
| 1335 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Altered Pentatonic | AlteredPentatonic.sib |
| 1336 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ama Lama Cooma Scale | AmaLamaCoomaScale001.sib |
| 1337 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Bartok Scale | BartokScale.sib |
| 1338 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Bebop Dominant | BebopDominant.sib |
| 1339 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Bebop Dorian | BebopDorian.sib |
| 1340 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Bebop Jazz Minor | BebopJazzMinor.sib |
| 1341 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Bebop Melodic Minor | BebopMelodicMinor.sib |
| 1342 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | A Blues Scale | ABluesScale.sib |
| 1343 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | A Blues Scale 2 | ABluesScale2_1704.sib |
| 1344 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Brown-Eye Rabbit Scale | Brown-EyeRabbitScale.sib |
| 1345 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Chromatic Scale | ChromaticScale001.sib |
| 1346 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Diminished (H) | DiminishedH.sib |
| 1347 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Diminished (W) | DiminishedW.sib |
| 1348 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Diminished Blues | DiminishedBlues.sib |
| 1349 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant 7th Scale | Dominant7thScale.sib |
| 1350 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Bebop | DominantBebop.sib |
| 1351 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Bebop Mode 3 | DominantBebopMode3.sib |
| 1352 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Bebop Mode 5 | DominantBebopMode5.sib |
| 1353 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Diminished | DominantDiminished.sib |
| 1354 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Pentatonic | DominantPentatonic.sib |
| 1355 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dominant Pentatonic Mode 4 | DominantPentatonicMode4.sib |
| 1356 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian | Dorian_479.sib |
| 1357 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian #4 | Dorian_480.sib |
| 1358 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian b2 | Dorianb2.sib |
| 1359 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian b5 | Dorianb5.sib |
| 1360 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian Hexatonic | DorianHexatonic001.sib |
| 1361 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorian Pentatonic | DorianPentatonic.sib |
| 1362 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Dorico Flamenco | DoricoFlamenco.sib |
| 1363 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Double Harmonic Major Mode 4 | DoubleHarmonicMajorMode4.sib |
| 1364 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Double Harmonic Major Mode 5 | DoubleHarmonicMajorMode5.sib |
| 1365 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Double Harmonic Minor | DoubleHarmonicMinor.sib |
| 1366 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Down in the Valley Mode 5 | DownintheValleyMode5.sib |
| 1367 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Down in the Valley Scale | DownintheValleyScale.sib |
| 1368 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Enigmatic Mode 1 | EnigmaticMode1.sib |
| 1369 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Enigmatic Mode 2 | EnigmaticMode2.sib |
| 1370 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Enigmatic Mode 3 | EnigmaticMode3.sib |
| 1371 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Freygish | Freygish.sib |
| 1372 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Half Tone Scale | HalfToneScale.sib |
| 1373 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Half-Whole Diminished | Half-WholeDiminished.sib |
| 1374 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major | HarmonicMajor.sib |
| 1375 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Inverse | HarmonicMajorInverse.sib |
| 1376 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 2 | HarmonicMajorMode2.sib |
| 1377 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 3 | HarmonicMajorMode3.sib |
| 1378 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 4 | HarmonicMajorMode4.sib |
| 1379 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 5 | HarmonicMajorMode5.sib |
| 1380 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 6 | HarmonicMajorMode6.sib |
| 1381 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Major Mode 7 | HarmonicMajorMode7.sib |
| 1382 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor  | HarmonicMinor.sib |
| 1383 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Inverse | HarmonicMinorInverse.sib |
| 1384 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 2 | HarmonicMinorMode2.sib |
| 1385 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 3 | HarmonicMinorMode3.sib |
| 1386 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 4  | HarmonicMinorMode4.sib |
| 1387 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 5  | HarmonicMinorMode5.sib |
| 1388 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 6 | HarmonicMinorMode6.sib |
| 1389 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Harmonic Minor Mode 7 | HarmonicMinorMode7.sib |
| 1390 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Haul Away Joe Scale | HaulAwayJoeScale.sib |
| 1391 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Hira-joshi | Hira-joshi.sib |
| 1392 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Hira-joshi Mode 4 | Hira-joshiMode4.sib |
| 1393 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Hon-kumoi-joshi | Hon-kumoi-joshi.sib |
| 1394 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Hungarian Major | HungarianMajor.sib |
| 1395 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Hungarian Minor | HungarianMinor.sib |
| 1396 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | In-sen | In-sen.sib |
| 1397 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ionian | Ionian_519.sib |
| 1398 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ionian #5 | Ionian_520.sib |
| 1399 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ionian Hexatonic | IonianHexatonic.sib |
| 1400 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor | JazzMelodicMinor.sib |
| 1401 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 2 | JazzMelodicMinorMode2.sib |
| 1402 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 3 | JazzMelodicMinorMode3.sib |
| 1403 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 4 | JazzMelodicMinorMode4.sib |
| 1404 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 5 | JazzMelodicMinorMode5.sib |
| 1405 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 6 | JazzMelodicMinorMode6.sib |
| 1406 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Melodic Minor Mode 7 | JazzMelodicMinorMode7.sib |
| 1407 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Jazz Minor Inverse  | JazzMinorInverse.sib |
| 1408 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Kokin-joshi | Kokin-joshi.sib |
| 1409 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Kookaburra Scale | KookaburraScale.sib |
| 1410 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Leading Whole Tone | LeadingWholeTone.sib |
| 1411 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Little Sally Water Scale-Childhd Chant | LittleSallyWaterScale-Child.sib |
| 1412 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Locrian | Locrian_534.sib |
| 1413 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Locrian #2 | Locrian_535.sib |
| 1414 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Locrian bb7 | Locrianbb7.sib |
| 1415 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Locrian nat 6 | Locriannat6.sib |
| 1416 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian  | Lydian_538.sib |
| 1417 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian #2 | Lydian_539.sib |
| 1418 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian #5 | Lydian_540.sib |
| 1419 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian Augmented | LydianAugmented.sib |
| 1420 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian b7 | Lydianb7.sib |
| 1421 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian Diminished | LydianDiminished.sib |
| 1422 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian Dominant | LydianDominant.sib |
| 1423 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian Hexatonic | LydianHexatonic001.sib |
| 1424 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Lydian Minor | LydianMinor.sib |
| 1425 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Augmented Scale | MajorAugmentedScale.sib |
| 1426 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major b6 Scale | Majorb6Scale.sib |
| 1427 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Bebop | MajorBebop.sib |
| 1428 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Bebop Mode 7 | MajorBebopMode7.sib |
| 1429 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Locrian | MajorLocrian.sib |
| 1430 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic | MajorPentatonic001.sib |
| 1431 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic Mode 1 | MajorPentatonicMode1.sib |
| 1432 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic Mode 2 | MajorPentatonicMode2.sib |
| 1433 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic Mode 3 | MajorPentatonicMode3.sib |
| 1434 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic Mode 4 | MajorPentatonicMode4.sib |
| 1435 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Pentatonic Mode 5 | MajorPentatonicMode5.sib |
| 1436 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major Scale | MajorScale.sib |
| 1437 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Major-Minor Scale | Major-MinorScale.sib |
| 1438 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Melodic Minor | MelodicMinor.sib |
| 1439 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Mi Sheberach | MiSheberach.sib |
| 1440 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor Gypsy | MinorGypsy.sib |
| 1441 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor Gypsy Inverse | MinorGypsyInverse.sib |
| 1442 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor Locrian | MinorLocrian.sib |
| 1443 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor Pentatonic | MinorPentatonic.sib |
| 1444 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor Scale | MinorScale.sib |
| 1445 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Minor-Major Scale | Minor-MajorScale.sib |
| 1446 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Min'yô | Minyo.sib |
| 1447 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Mixolydian | Mixolydian_569.sib |
| 1448 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Mixolydian b6 | Mixolydianb6.sib |
| 1449 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Mixolydian Bebop | MixolydianBebop.sib |
| 1450 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Mixolydian Hexatonic | MixolydianHexatonic.sib |
| 1451 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Miyako Bushi | MiyakoBushi.sib |
| 1452 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Natural Minor Scale | NaturalMinorScale.sib |
| 1453 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Neapolitan Major | NeapolitanMajor.sib |
| 1454 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Neapolitan Major Mode2 | NeapolitanMajorMode2.sib |
| 1455 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Neapolitan Major Mode 4 | NeapolitanMajorMode4.sib |
| 1456 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Neapolitan Major Mode 5 | NeapolitanMajorMode5.sib |
| 1457 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Neapolitan Minor | NeapolitanMinor.sib |
| 1458 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | North Wind Scale | NorthWindScale.sib |
| 1459 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Overtone Scale | OvertoneScale.sib |
| 1460 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian | Phrygian_582.sib |
| 1461 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian b4 | Phrygianb4.sib |
| 1462 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian Dominant | PhrygianDominant.sib |
| 1463 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian Major | PhrygianMajor.sib |
| 1464 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian-Locrian Mixed | Phrygian-LocrianMixed.sib |
| 1465 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Phrygian-Mixolydian | Phrygian-Mixolydian.sib |
| 1466 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Prometheus | Prometheus.sib |
| 1467 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Prometheus (Liszt) | PrometheusLiszt.sib |
| 1468 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Prometheus Neapolitan | PrometheusNeapolitan.sib |
| 1469 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ring Around the Rosie Scale | RingAroundtheRosieScale.sib |
| 1470 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ritsu | Ritsu.sib |
| 1471 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Rock Minor Scale | RockMinorScale.sib |
| 1472 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Row, Row Mode 4 | 09bRow,RowMode4001.sib |
| 1473 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Row, Row Mode 5 | Row,RowMode5.sib |
| 1474 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Row, Row Scale | Row,RowScale.sib |
| 1475 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Ryûkû | Ryuku.sib |
| 1476 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Spanish Major | SpanishMajor.sib |
| 1477 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Spanish Scale 8-Note | SpanishScale8-Note.sib |
| 1478 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Super Locrian | SuperLocrian.sib |
| 1479 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Super Locrian bb7 | SuperLocrianbb7.sib |
| 1480 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Suspended Pentatonic  | SuspendedPentatonic.sib |
| 1481 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Threshing Song Scale | ThreshingSongScale_605.sib |
| 1482 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Verdi’s Enigmatic Ascending | VerdisEnigmaticAscending.sib |
| 1483 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Whole Tone Scale | WholeToneScale001.sib |
| 1484 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Whole-Half Diminished | Whole-HalfDiminished.sib |
| 1485 | 04 Reference › 01 Encyclopedia of Scales & Modes › 02 Separate Scales Used in Creator | Zeg moeder Scale | ZegMoederScale.sib |
| 1486 | 04 Reference › 02 Chord Library | 01 Chord Library -  Entire | 01ChordLibrary-Entire.sib |
| 1487 | 04 Reference › 02 Chord Library | 02 Chord Library - Triads & Power Chord | 02ChordLibrary-Triads&Power.sib |
| 1488 | 04 Reference › 02 Chord Library | 03 Chord Library - Add & Sus Chords | 03ChordLibrary-Add&SusChord.sib |
| 1489 | 04 Reference › 02 Chord Library | 04 Chord Library - 7 Chords | 04ChordLibrary-7Chords.sib |
| 1490 | 04 Reference › 02 Chord Library | 05 Chord Library - 9, 11, 13 Chords | 05ChordLibrary-9.11,13Chord.sib |
| 1491 | 04 Reference › 03 Instrumental & Vocal Ranges | 01 Barred Instruments - Orff  | 01BarredInstruments-Orff.sib |
| 1492 | 04 Reference › 03 Instrumental & Vocal Ranges | 02 Brass Ranges, Concert | 02BrassRanges,Concert.sib |
| 1493 | 04 Reference › 03 Instrumental & Vocal Ranges | 03 Brass Ranges, Transposed | 03BrassRanges,Transposed.sib |
| 1494 | 04 Reference › 03 Instrumental & Vocal Ranges | 04 Pitched Percussion Ranges | 04PitchedPercussionRanges.sib |
| 1495 | 04 Reference › 03 Instrumental & Vocal Ranges | 05 Recorder Ranges | 05RecorderRanges.sib |
| 1496 | 04 Reference › 03 Instrumental & Vocal Ranges | 06 String Ranges | 06StringRanges.sib |
| 1497 | 04 Reference › 03 Instrumental & Vocal Ranges | 07 Vocal Ranges | 07VocalRanges.sib |
| 1498 | 04 Reference › 03 Instrumental & Vocal Ranges | 08 Woodwind Ranges, Concert | 08WoodwindRanges,Concert.sib |
| 1499 | 04 Reference › 03 Instrumental & Vocal Ranges | 09 Woodwind Ranges, Transposed | 09WoodwindRanges,Transposed.sib |
| 1500 | 04 Reference › 04 US & British Music Terms Compared | 01 US & UK Notes & Rests | 01US&UKNotes&Rests.sib |
| 1501 | 04 Reference › 04 US & British Music Terms Compared | 02 US & UK Cadences | 02US&UKCadences.sib |
| 1502 | 04 Reference › 05 Keyboard Handouts | 01 Keyboard, 2 Octaves | 01Keyboard,2Octaves.sib |
| 1503 | 04 Reference › 05 Keyboard Handouts | 02 Keyboard, 1 Octave w Pitches Labeled | 02Keyboard,1OctavewPitchesL.sib |
| 1504 | 05 Posters, Flashcards & Games › 01 Posters › 01 Circle of Fifths & Relative Keys | 01 Circle of Fifths | 01CircleofFifths.sib |
| 1505 | 05 Posters, Flashcards & Games › 01 Posters › 01 Circle of Fifths & Relative Keys | 02 Circle of Relative Keys | 02CircleofRelativeKeys.sib |
| 1506 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 01 Treble Clef | 01TrebleClef.sib |
| 1507 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 02 Bass Clef | 02BassClef.sib |
| 1508 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 03 Alto Clef | 03AltoClef.sib |
| 1509 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 04 Tenor Clef (Instrumental) | 04TenorClefInstrumental.sib |
| 1510 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 05 Tenor Clef (Vocal) | 05TenorClefVocal.sib |
| 1511 | 05 Posters, Flashcards & Games › 01 Posters › 02 Clefs | 06 Unpitched Percussion Clef | 06UnpitchedPercussionClef.sib |
| 1512 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 01 Brass Instruments | 01BrassInstruments.sib |
| 1513 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 02 Drum Set/Kit Components | 02DrumSetKitComponents.sib |
| 1514 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 03 Keyboard Instruments | 03KeyboardInstruments.sib |
| 1515 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 04 Percussion Instruments, Pitched | 04PercussionInstruments,Pit.sib |
| 1516 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 05 Percussion Instruments, Unpitched | 05PercussionInstruments,Unp.sib |
| 1517 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 06 String Instruments | 06StringInstruments.sib |
| 1518 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 01 Instrument Families | 07 Woodwind Instruments | 07WoodwindInstruments.sib |
| 1519 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Afuche | Afuche.sib |
| 1520 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Antique Bells | AntiqueBells.sib |
| 1521 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Baritone Horn | BaritoneHorn.sib |
| 1522 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bass Drum, Concert | BassDrum,Concert.sib |
| 1523 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bass Drum for Drum Set | BassDrumforDrumSet.sib |
| 1524 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bass Drum, Marching | BassDrum,Marching.sib |
| 1525 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bassoon | Bassoon.sib |
| 1526 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bell Lyre | BellLyre.sib |
| 1527 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bongos | Bongos.sib |
| 1528 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Bugle | Bugle.sib |
| 1529 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cabasa or Cabaza | CabasaorCabaza.sib |
| 1530 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Castanets | Castanets.sib |
| 1531 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Celesta | Celesta.sib |
| 1532 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cello | Cello.sib |
| 1533 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Chimes | Chimes.sib |
| 1534 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Clarinet in Bb or A | ClarinetinBborA.sib |
| 1535 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Clarinet, Alto | Clarinet,Alto.sib |
| 1536 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Clarinet, Bass | Clarinet,Bass.sib |
| 1537 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Clarinet, Soprano | Clarinet,Soprano.sib |
| 1538 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Claves | Claves.sib |
| 1539 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Contrabass | Contrabass.sib |
| 1540 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cor Anglais | CorAnglais.sib |
| 1541 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cornet | Cornet.sib |
| 1542 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cowbell | Cowbell.sib |
| 1543 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Crotales | Crotales.sib |
| 1544 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cymbals, Crash | Cymbals,Crash.sib |
| 1545 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Cymbals, Suspended | Cymbals,Suspended.sib |
| 1546 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Double Bass | DoubleBass.sib |
| 1547 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Drum Kit | DrumKit.sib |
| 1548 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Drum Set | DrumSet.sib |
| 1549 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | English Horn | EnglishHorn.sib |
| 1550 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Ethnic Hand Drums | EthnicHandDrums.sib |
| 1551 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Euphonium | Euphonium.sib |
| 1552 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Flute | Flute.sib |
| 1553 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | French Horn | FrenchHorn.sib |
| 1554 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Gongs | Gongs.sib |
| 1555 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Glockenspiel | Glockenspiel.sib |
| 1556 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Guiro | Guiro.sib |
| 1557 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Guitar, Acoustic Electric Cutaway | Guitar,AcousticElectricCuta.sib |
| 1558 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Guitar, Classical Acoustic | Guitar,ClassicalAcoustic.sib |
| 1559 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Guitar, Jazz | Guitar,Jazz.sib |
| 1560 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Hand Cymbals | HandCymbals.sib |
| 1561 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Harp | Harp.sib |
| 1562 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Harpsichord | Harpsichord.sib |
| 1563 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Hi-hat Cymbals | Hi-hatCymbals.sib |
| 1564 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Kettledrums | Kettledrums.sib |
| 1565 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Kick Drum | KickDrum.sib |
| 1566 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Marimba | Marimba.sib |
| 1567 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Mellophone | Mellophone.sib |
| 1568 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Oboe | Oboe.sib |
| 1569 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Orchestral Bells | OrchestralBells.sib |
| 1570 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Organ | Organ.sib |
| 1571 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Piano | Piano.sib |
| 1572 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Piccolo | Piccolo.sib |
| 1573 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Quads | Quads.sib |
| 1574 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Recorder | Recorder.sib |
| 1575 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Roto-toms | Roto-toms.sib |
| 1576 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Saxophone, Alto | Saxophone,Alto.sib |
| 1577 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Saxophone, Baritone | Saxophone,Baritone.sib |
| 1578 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Saxophone, Soprano | Saxophone,Soprano.sib |
| 1579 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Saxophone, Tenor | Saxophone,Tenor.sib |
| 1580 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Side Drum | SideDrum.sib |
| 1581 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Sleigh Bells | SleighBells.sib |
| 1582 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Snare Drum, Concert | SnareDrum,Concert.sib |
| 1583 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Snare Drum, Marching | SnareDrum,Marching.sib |
| 1584 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Sousaphone | Sousaphone.sib |
| 1585 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | String Bass | StringBass.sib |
| 1586 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tambourine | Tambourine.sib |
| 1587 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tam-tam | Tam-tam.sib |
| 1588 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tenor Drum | TenorDrum.sib |
| 1589 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tenor Horn | TenorHorn.sib |
| 1590 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Timpani | Timpani.sib |
| 1591 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Toms | Toms.sib |
| 1592 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Triangle | Triangle.sib |
| 1593 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Trombone | Trombone.sib |
| 1594 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Trumpet | Trumpet.sib |
| 1595 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tuba | Tuba.sib |
| 1596 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Tubular Bells | TubularBells.sib |
| 1597 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Vibraphone | Vibraphone.sib |
| 1598 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Viola | Viola.sib |
| 1599 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Violin | Violin.sib |
| 1600 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Violoncello | Violoncello.sib |
| 1601 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Wagner Tuba | WagnerTuba.sib |
| 1602 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Woodblocks | Woodblocks.sib |
| 1603 | 05 Posters, Flashcards & Games › 01 Posters › 03 Instrumental Graphics › 02 Individual Instruments | Xylophone | Xylophone.sib |
| 1604 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 01 Atonal or Open | 01AtonalorOpen.sib |
| 1605 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 02 C Major, A minor | 02CMajor,Aminor.sib |
| 1606 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 03 F Major, D minor | 03FMajor,Dminor.sib |
| 1607 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 04 G Major, E minor | 04GMajor,Eminor.sib |
| 1608 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 05 Bb Major, G minor | 05BbMajor,Gminor.sib |
| 1609 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 06 D Major, B minor | 06DMajor,Bminor.sib |
| 1610 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 07 Eb Major, C minor | 07EbMajor,Cminor.sib |
| 1611 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 08 A Major, F# minor | 08AMajor,F.sib |
| 1612 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 09 Ab Major, F minor | 09AbMajor,Fminor.sib |
| 1613 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 10 E Major, C# minor | 10EMajor,C.sib |
| 1614 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 11 Db & C# Major, Bb & A# minor | 11Db&C.sib |
| 1615 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 12 B & Cb Major, G# & Ab minor | 12B&CbMajor,G.sib |
| 1616 | 05 Posters, Flashcards & Games › 01 Posters › 04 Key Signatures | 13 F# & Gb Major, D# & Eb minor | 13F.sib |
| 1617 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 01 Eighth Note, Beamed | 01EighthNote,Beamed.sib |
| 1618 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 02 Eighth Note (Flagged) | 02EighthNoteFlagged.sib |
| 1619 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 03 Eighth Note, Dotted | 03EighthNote,Dotted.sib |
| 1620 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 04 Eighth Note Triplet | 04EighthNoteTriplet.sib |
| 1621 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 05 Half Note | 05HalfNote.sib |
| 1622 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 06 Half Note, Dotted | 06HalfNote,Dotted.sib |
| 1623 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 07 Quarter Note | 07QuarterNote.sib |
| 1624 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 08 Quarter Note, Dotted | 08QuarterNote,Dotted.sib |
| 1625 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 09 Quarter Note Triplet | 09QuarterNoteTriplet.sib |
| 1626 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 10 Sixteenth Note (Flagged) | 10SixteenthNoteFlagged.sib |
| 1627 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 11 Sixteenth Note, Dotted | 11SixteenthNote,Dotted.sib |
| 1628 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 12 Thirty-second Note | 12Thirty-secondNote.sib |
| 1629 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 01 US Note Durations | 13 Whole Note | 13WholeNote.sib |
| 1630 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 01 Crotchet | 01Crotchet.sib |
| 1631 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 02 Crotchet, Dotted | 02Crotchet,Dotted.sib |
| 1632 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 03 Crotchet Triplet | 03CrotchetTriplet.sib |
| 1633 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 04 Demisemiquaver | 04Demisemiquaver.sib |
| 1634 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 05 Minim | 05Minim.sib |
| 1635 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 06 Minim, Dotted | 06Minim,Dotted.sib |
| 1636 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 07 Quavers, Beamed | 07Quavers,Beamed.sib |
| 1637 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 08 Quaver (Flagged) | 08QuaverFlagged.sib |
| 1638 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 09 Quaver, Dotted | 09Quaver,Dotted.sib |
| 1639 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 10 Quaver Triplet | 10QuaverTriplet.sib |
| 1640 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 11 Semibreve | 11Semibreve.sib |
| 1641 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 12 Semiquaver (Flagged) | 12SemiquaverFlagged.sib |
| 1642 | 05 Posters, Flashcards & Games › 01 Posters › 05 Notes › 02 UK Note Durations | 13 Semiquaver, Dotted | 13Semiquaver,Dotted.sib |
| 1643 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 01 Eighth Note Rest | 01EighthNoteRest.sib |
| 1644 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 02 Dotted Eighth Note Rest | 02DottedEighthNoteRest.sib |
| 1645 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 03 Eighth Note Triplet Rest | 03EighthNoteTripletRest.sib |
| 1646 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 05 Dotted Half Note Rest | 05DottedHalfNoteRest.sib |
| 1647 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 06 Quarter Note Rest | 06QuarterNoteRest.sib |
| 1648 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 07 Dotted Quarter Note Rest | 07DottedQuarterNoteRest.sib |
| 1649 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 08 Quarter Note Triplet Rest | 08QuarterNoteTripletRest.sib |
| 1650 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 09 Sixteenth Note Rest | 09SixteenthNoteRest.sib |
| 1651 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 04 Half Note Rest | 04HalfNoteRest.sib |
| 1652 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 10 Dotted Sixteenth Note Rest | 10DottedSixteenthNoteRest.sib |
| 1653 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 11 Thirty-second Note Rest | 11Thirty-secondNoteRest.sib |
| 1654 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 01 US Rest Durations | 12 Whole Note Rest or Bar Rest | 12WholeNoteRestorBarRest.sib |
| 1655 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 01 Crotchet Rest | 01CrotchetRest.sib |
| 1656 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 02 Dotted Crotchet Rest | 02DottedCrotchetRest.sib |
| 1657 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 03 Crotchet Triplet Rest | 03CrotchetTripletRest.sib |
| 1658 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 04 Demisemiquaver Rest | 04DemisemiquaverRest.sib |
| 1659 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 05 Minim Rest | 05MinimRest.sib |
| 1660 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 06 Dotted Minim Rest | 06DottedMinimRest.sib |
| 1661 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 07 Quaver Rest | 07QuaverRest.sib |
| 1662 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 08 Dotted Quaver Rest | 08DottedQuaverRest.sib |
| 1663 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 09 Quaver Triplet Rest | 09QuaverTripletRest.sib |
| 1664 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 10 Semibreve Rest or Bar Rest | 10SemibreveRestorBarRest.sib |
| 1665 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 11 Semiquaver Rest | 11SemiquaverRest.sib |
| 1666 | 05 Posters, Flashcards & Games › 01 Posters › 06 Rests › 02 UK Rest Durations | 12 Dotted Semiquaver Rest | 12DottedSemiquaverRest.sib |
| 1667 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 01 Mode vs. Transposition | 01Modevs.Transposition.sib |
| 1668 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 02 Major & Minor Scales | 02Major&MinorScales.sib |
| 1669 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 03 Major Pentatonic Modes on C | 03MajorPentatonicModesonC.sib |
| 1670 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 04 Major Pentatonic Modes on White Keys | 04MajorPentatonicModesonWhi.sib |
| 1671 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 05 Major Pentatonic Mode Patterns | 05MajorPentatonicModePatter.sib |
| 1672 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 06 Major Pentatonic Transposed | 06MajorPentatonicTransposed.sib |
| 1673 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 07 Minor Pentatonic Transposed | 07MinorPentatonicTransposed.sib |
| 1674 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 08 Church Modes on C | 08ChurchModesonC.sib |
| 1675 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 09 Church Modes on White Keys | 09ChurchModesonWhiteKeys.sib |
| 1676 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 10 Church Mode Patterns | 10ChurchModePatterns.sib |
| 1677 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 11 A Blues Scale Transposed | 11ABluesScaleTransposed.sib |
| 1678 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 12 Jazz Melodic Minor Modes | 12JazzMelodicMinorModes.sib |
| 1679 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 13 Jazz Melodic Minor Modes on C | 13JazzMelodicMinorModesonC.sib |
| 1680 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 14 Harmonic Minor Modes | 14HarmonicMinorModes.sib |
| 1681 | 05 Posters, Flashcards & Games › 01 Posters › 07 Scales | 15 Harmonic Minor Modes on C | 15HarmonicMinorModesonC.sib |
| 1682 | 05 Posters, Flashcards & Games › 01 Posters › 08 More Posters | 01 Accidentals | 01Accidentals.sib |
| 1683 | 05 Posters, Flashcards & Games › 01 Posters › 08 More Posters | 02 Pitches on Different Clefs | 02PitchesonDifferentClefs.sib |
| 1684 | 05 Posters, Flashcards & Games › 02 Flashcards | Articulation Flashcards | 01ArticulationFlashcards.sib |
| 1685 | 05 Posters, Flashcards & Games › 02 Flashcards | Clef Flashcards | 02ClefFlashcards.sib |
| 1686 | 05 Posters, Flashcards & Games › 02 Flashcards | Key Signature, Major Flashcards | 01MajorKeySigFlashcards.sib |
| 1687 | 05 Posters, Flashcards & Games › 02 Flashcards | Key Signature, Minor Flashcards | 02MinorKeySignatures.sib |
| 1688 | 05 Posters, Flashcards & Games › 02 Flashcards | Note Flashcards | 03NoteFlashcards.sib |
| 1689 | 05 Posters, Flashcards & Games › 02 Flashcards | Rest Flashcards | 04RestFlashcards.sib |
| 1690 | 05 Posters, Flashcards & Games › 02 Flashcards | Stick Notation Flashcards | 01StickNotationFlashcards.sib |
| 1691 | 05 Posters, Flashcards & Games › 03 Games | Bingo Symbols and Terms | 01BingoSymbolsandTerms.sib |
| 1692 | 05 Posters, Flashcards & Games › 03 Games | Bingo Instruments  | 02BingoInstruments.sib |
| 1693 | 05 Posters, Flashcards & Games › 03 Games | Draggem Symbols  | 01DraggemSymbols.sib |
| 1694 | 06 UK KS3 and GCSE Projects › 01 African Drumming KS3 | Teacher Notes | TeacherNotes.sib |
| 1695 | 06 UK KS3 and GCSE Projects › 01 African Drumming KS3 | Worksheet 1: Kpanlogo | Worksheet1Kpanlogo.sib |
| 1696 | 06 UK KS3 and GCSE Projects › 01 African Drumming KS3 | Worksheet 2: Agbadza | Worksheet2Agbadza.sib |
| 1697 | 06 UK KS3 and GCSE Projects › 01 African Drumming KS3 | Worksheet 3: Sikyi | Worksheet3Sikyi.sib |
| 1698 | 06 UK KS3 and GCSE Projects › 01 African Drumming KS3 | Appraising African Drumming | AppraisingAfricanDrumming.sib |
| 1699 | 06 UK KS3 and GCSE Projects › 02 Blues (12-bar) KS3 | Teacher Notes | TeacherNotes_32.sib |
| 1700 | 06 UK KS3 and GCSE Projects › 02 Blues (12-bar) KS3 | Worksheet 1: Improvising a Blues Melody | Worksheet1ImprovisingaBlues.sib |
| 1701 | 06 UK KS3 and GCSE Projects › 02 Blues (12-bar) KS3 | Worksheet 2: Develop Blue Mood into a Longer Piece | Worksheet2DevelopBlueMoodin.sib |
| 1702 | 06 UK KS3 and GCSE Projects › 02 Blues (12-bar) KS3 | Worksheet 3: Make an Arrangement of Blue Mood | Worksheet3MakeanArrangement.sib |
| 1703 | 06 UK KS3 and GCSE Projects › 03 Composing to Create a Specific Mood KS3/GCSE | Teacher Notes | TeacherNotes_36.sib |
| 1704 | 06 UK KS3 and GCSE Projects › 03 Composing to Create a Specific Mood KS3/GCSE | Worksheet 1: Film Music | Worksheet1FilmMusic.sib |
| 1705 | 06 UK KS3 and GCSE Projects › 03 Composing to Create a Specific Mood KS3/GCSE | Worksheet 2a: The Horseman | Worksheet2aTheHorseman.sib |
| 1706 | 06 UK KS3 and GCSE Projects › 03 Composing to Create a Specific Mood KS3/GCSE | Worksheet 2b: The Horseman | Worksheet2bTheHorseman.sib |
| 1707 | 06 UK KS3 and GCSE Projects › 04 Pop Songs (Reggae) KS3/GCSE | Teacher Notes | TeacherNotes_40.sib |
| 1708 | 06 UK KS3 and GCSE Projects › 04 Pop Songs (Reggae) KS3/GCSE | Worksheet 1: Improvise a Reggae Melody | Worksheet1ImproviseaReggaeM.sib |
| 1709 | 06 UK KS3 and GCSE Projects › 04 Pop Songs (Reggae) KS3/GCSE | Worksheet 2: GCSE Composition - Reggae | Worksheet2GCSEComposition-R.sib |
| 1710 | 06 UK KS3 and GCSE Projects › 05 Pop Songs (Dance Grooves) GCSE | Teacher Notes | TeacherNotes_43.sib |
| 1711 | 06 UK KS3 and GCSE Projects › 05 Pop Songs (Dance Grooves) GCSE | Worksheet 1: Dance Grooves | Worksheet1DanceGrooves.sib |
| 1712 | 06 UK KS3 and GCSE Projects › 05 Pop Songs (Dance Grooves) GCSE | Worksheet 2: Dance Grooves | Worksheet2DanceGrooves.sib |
| 1713 | 06 UK KS3 and GCSE Projects › 05 Pop Songs (Dance Grooves) GCSE | Worksheet 3: Lyrics, Melody and Structure | Worksheet3Lyrics,MelodyandS.sib |
| 1714 | 06 UK KS3 and GCSE Projects › 06 Serialism GCSE | Teacher Notes | TeacherNotes_56.sib |
| 1715 | 06 UK KS3 and GCSE Projects › 06 Serialism GCSE | Worksheet 1: Composing a serial melody | Worksheet1Composingaserialm.sib |
| 1716 | 06 UK KS3 and GCSE Projects › 06 Serialism GCSE | Worksheet 2: Manipulating the Note Row | Worksheet2ManipulatingtheNo.sib |
| 1717 | 06 UK KS3 and GCSE Projects › 06 Serialism GCSE | Worksheet 3: Extracting Harmony and Motifs | Worksheet3ExtractingHarmony.sib |
| 1718 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | Teacher Notes - Introduction | TeacherNotes-Introduction.sib |
| 1719 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 01a Teacher Notes - Composing a Bass Line | TeacherNotes-ComposingaBass.sib |
| 1720 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 01b Student Notes - Composing a Bass Line | StudentNotes-ComposingaBass.sib |
| 1721 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 01c Student Worksheet - Bass Line Template | StudentWorksheet-BassLineTe.sib |
| 1722 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 02a Teacher Notes - Composing a Melody | TeacherNotes-ComposingaBebo.sib |
| 1723 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 02b Student Notes - Composing a Melody | StudentNotes-ComposingaBebo.sib |
| 1724 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 02c Student Worksheet - Bebop Melody Template | 02cStudentWorksheet-BebopMe.sib |
| 1725 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 03a Teacher Notes - Arranging a Bebop Piece | 03aTeacherNotes-ArrangingaB.sib |
| 1726 | 06 UK KS3 and GCSE Projects › 07 Blues (Arranging) GCSE | 03b Student Worksheet - 'Bop The Changes' | 03bStudentWorksheet-BopTheC.sib |

# Textures (66)
Used for paper and desk backgrounds (Preferences > Textures, Reference p.199). Exact file names:

| # | Texture |
|---|---|
| 1 | Granite, blue |
| 2 | Granite, brown |
| 3 | Leather, black |
| 4 | Leather, blue |
| 5 | Leather, green |
| 6 | Leather, purple |
| 7 | Leather, red |
| 8 | Leaves |
| 9 | Marble, Bordeaux |
| 10 | Marble, black Empire |
| 11 | Marble, blue Empire |
| 12 | Marble, light blue |
| 13 | Marble, rosy |
| 14 | Paper, blue fine laid |
| 15 | Paper, blue linen |
| 16 | Paper, brown |
| 17 | Paper, coffee-stained |
| 18 | Paper, cream filter |
| 19 | Paper, cream fine laid |
| 20 | Paper, graph |
| 21 | Paper, green filter |
| 22 | Paper, green fine laid |
| 23 | Paper, green linen |
| 24 | Paper, green recycled |
| 25 | Paper, lilac crumpled |
| 26 | Paper, lilac linen |
| 27 | Paper, papyrus |
| 28 | Paper, parchment |
| 29 | Paper, white Japanese |
| 30 | Paper, white bricks |
| 31 | Paper, white coarse laid |
| 32 | Paper, white contour |
| 33 | Paper, white cotton |
| 34 | Paper, white crumpled |
| 35 | Paper, white filter |
| 36 | Paper, white fine laid |
| 37 | Paper, white recycled |
| 38 | Paper, white silk |
| 39 | Pebbles |
| 40 | Purple gradient |
| 41 | Sibelius First waves |
| 42 | Sibelius blue waves |
| 43 | Sibelius blue |
| 44 | Sibelius stripe |
| 45 | Slate, blue |
| 46 | Slate, red |
| 47 | Stone, Amarillo Eco |
| 48 | Stone, Crema Aurora |
| 49 | Tiger skin |
| 50 | Washi, green |
| 51 | Washi, orange |
| 52 | Washi, pink |
| 53 | Washi, purple |
| 54 | Washi, red |
| 55 | Wood, Afromosia |
| 56 | Wood, Etimoe |
| 57 | Wood, Louro Preto |
| 58 | Wood, Tamo ash |
| 59 | Wood, bark |
| 60 | Wood, beech |
| 61 | Wood, blue-stained oak |
| 62 | Wood, figured Anigre |
| 63 | Wood, lacewood |
| 64 | Wood, myrtle burl |
| 65 | Wood, redwood burl |
| 66 | Wood, white oak |

# Syllabification dictionaries (8)
Used to split lyrics into syllables (Reference "Splitting Words into Syllables", p.534). Header fields and counts are exact. "Rule lines" counts lines of the form *pattern: value*.

| File | Language | Id | Version | Encoding | Common words | Rule sections | Other header flags | Rule lines |
|---|---|---|---|---|---|---|---|---|
| Common.ssd | Common | COM |  | UTF-16LE |  | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes |  | 26 |
| English.ssd | English | ENG | 0.3 | UTF-8 | the, of, to, and, an, is, it, you, that, for, on, with, as, be, at, but, by, then, will, have | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes | Default=true | 200 |
| French.ssd | French | FRE | 0.11 | UTF-16LE | vous, avez, elle, je, nous, avons, avez, mon, amour, puis, quand, \â, \ê, \î, \ô, \û, \ï | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes | UseSyllabicSlurs=True; UseEMuetRule=True | 14 |
| German.ssd | German | GER | 0.18 | UTF-16LE | der, das, und, ins, im, ist, sind, sein, von, vom, den, dem, des, ein, eine, einer, mit, zu, zur, zum, für, auf, als, auch, aber, ich, mich, dich, sich | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes |  | 58 |
| Italian.ssd | Italian | ITA | 0.11 | UTF-16LE | voi, noi, questo, amore, allora, ed, esso, ma, quando, se, loro, lei, che, ciò | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes | UseSyllabicSlurs=True | 11 |
| Latin.ssd | Latin | LAT | 0.12 | UTF-16LE | kyrie, requiem, deus, domine, domini, cum, quo, rex, illa, ex, amen, gloria, nomine, agnus | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes |  | 52 |
| Portuguese.ssd | Portuguese | BPT | 0.11 | UTF-16LE | para, ele, onde, você, quando, então, se, você, feito, seu, \¡, \¿, \á, \â, \ã, \à, \ç, \é, \ê, \í, \ó, \ô, \õ, \ú | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes | UseSyllabicSlurs=True | 12 |
| Spanish.ssd | Spanish | SPA | 0.11 | UTF-16LE | él, los, dónde, ella, usted, cuando, entonces, tiene, usted, hace, el, suyo, \¡, \¿ | AlwaysEvaluate, ConsonantVowelPairs, VowelPairs, SuffixVowelPairs, OtherSuffixes, Exceptions, StartingGroups, StartingGroupShifts, Prefixes, Suffixes | UseSyllabicSlurs=True | 10 |

There is no Russian dictionary. Music Color Presets are covered by another part of this research.

# Takeaways for Piano Trainer
1. The arrange-style format (an ordered list of sections, each holding instruments with transposition and doubling children, plus voice and stream limits) is a ready-made data model for an "Arrange / reduce to piano" feature. The 3 "Keyboard reduction" and 4 "Solo with accompaniment" styles are the relevant ones.
2. Score Starter presets are just data (genre → style → instruments + key + tempo + time signature). Ship the equivalent as JSON with en/ru names.
3. Manuscript papers are grouped into 12 folders; "Piano", "Treble staff", "Bass staff" and "Blank" sit at the top level. Copy that: piano-first presets at the root.
4. House style = type × music font × text font. Model it as a combination of three choices, not a flat list.
5. The Worksheet Creator's tree (Elements of Music → Notes & Rests → Note Duration → …, with reading levels RL1–RL4 and US/UK terminology variants) is a good outline for exercise content in a piano trainer.
