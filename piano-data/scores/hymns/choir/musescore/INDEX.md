# The choir's songs: what each one has

Every song in this folder, with the files it has and the state of its full MuseScore score. The goal for each 
song is one MuseScore file with a separate part for each voice (Soprano, Alto, Tenor, Bass; for the men's choir 
Tenor 1, Tenor 2, Baritone, Bass), the words under every part, and piano as its sound. Written by 
`python3 scripts/choir index` from the files; run it again after a change.

That file is `<song> (SATB).mscz` in a mixed choir song's folder and `<song> (TTBB).mscz` in a men's, made by 
`python3 scripts/choir build` (see `scripts/choir/README.md`). It is set in the house style 
(`template/house.mss`) and corrected inside: each staff named for the voices it holds, every instrument 
playing piano, each voice in the octave it sings (many files write the men an octave high; a plain treble 
staff of men takes the tenor clef, so the page looks the same), and a part for every voice saved in the file, 
tied to its voice of the score, with the words under it. A song with no full score but a one-voice file for 
every voice gets a two-staff score put together from those files. A song matched to its printed sheet 
(its `match.txt`, see `MATCHING.md`) has its words, notes, marks and line breaks as printed. A song with only 
a PDF, a full score left unfinished, or no file for some voice has its voices written in from the sheet.

Columns: **Score** the full MuseScore score (how many); **Shape** its staves, voices per staff and bars, and 
"chords" where two voices are written as one chord; **Words** lyrics in the score; **Parts** separate voice parts 
saved in it; **Voice files** separate MuseScore files per voice; **PDF**, **XML** (MusicXML), **Img** counts; 
**Sound** piano when every instrument plays piano.


## Summary

| Choir | Songs | Done | To do | To check | Single voices only, no full score | No MuseScore | No folder (in the book only) | Unreadable |
| --- | --: | --: | --: | --: | --: | --: | --: | --: |
| Mixed choir | 116 | 103 | 7 | 0 | 6 | 0 | 0 | 0 |
| Men's choir | 41 | 21 | 0 | 0 | 3 | 17 | 0 | 0 |

## Mixed choir (`Cântări corul mixt/`)

| Nr | Song | State | Score | Shape | Words | Parts | Voice files | PDF | XML | Img | Sound |
| --: | --- | --- | :-: | --- | :-: | --- | --- | --: | --: | --: | --- |
| 1 | Binecuvântat să fie Domnul | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 2 | Glas de trâmbiți a sunat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 3 | La Calvar | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 4 | Ce poate fi mai minunat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 5 | Mărire Ție, Isuse | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 6 | Du-mă la izvorul | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 7 | Nu nouă Doamne | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 8 | De-atâția ani | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 9 | Eram jos în păcat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 10 | Rătăceam în păcat și pierzare | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 11 | Ce nume minunat | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 12 | Crucea-i ascultarea | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 13 | Trece Isus pe-aici | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 14 | Când Duhul Sfânt S-a coborât | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 15 | Cântați pe Isus cu iubire | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 16 | Te iubesc Isuse | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 17 | Îmi ridic ochii spre munți | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 18 | Cineva se-ngrijește de mine | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 19 | Luceafărul Maranata | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 20 | Dumnezeu e steagul meu | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 21 | Fă viața mea | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 22 | Să-ngenunchezi | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 23 | O chemare vine din întunecimi | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 24 | Grație a lui Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 25 | Isuse pentru mine | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 26 | Sub crucea Ta | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 27 | Tatăl nostru | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 28 | Deșteptare, strigă glasul Domnului | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 29 | Vine-o zi | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 30 | Laudă astăzi pe Domnul | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 31 | Stai pe loc și te gândește | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 32 | Purtam in suflet dor de vesnicii | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 33 | Când vrei să vii | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 34 | Ascultați imnul slăvirii | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 35 | Doamne binecuvântă | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 36 | O, izvor al fericirii | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 37 | Nu te teme | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 38 | Mărețul har | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 39 | Cânta-voi Domnului | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 40 | Cat mai aproape de Tine | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 41 | Psalmul 139 | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 42 | Zace-n rece mormânt | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 43 | A înviat Hristos | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 1 |  | – |
| 44 | Psalmul 86 | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 1 |  | – |
| 45 | Un rob | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 46 | Să n-ai teamă | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 47 | M-a aflat al meu Păstor | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 48 | O, Doamne sfânt Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 49 | Cum sa-Ti multumesc | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 50 | Bine e in Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 51 | Cant Aleluia | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 52 | Cânt Aleluia Domnului | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 1 |  | – |
| 53 | El e Iehova | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 54 | Domn al Domnilor | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 55 | Oare-atunci când vine Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 56 | Dor de cer | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 57 | Doi ochi senini | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 58 | Doamne am adus copilul | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 59 | Domn peste pamant | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 60 | De-ai luat pe umeri crucea | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 61 | Voi cânta iubirea Sa | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 62 | Ca cerbul după ape | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 63 | Un cor îngeresc | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 64 | Mila ai de mine Doamne | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 65 | Cantati marire lui Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 66 | O, frunte-nsangerata | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 67 | Fiti tari | Done: as printed (matched to its PDF) | – | – | – | – | – | 3 | 1 |  | – |
| 68 | Poate fi in orice clipa | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 69 | N-am sa uit Isuse Doamne | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 70 | Doamne Isuse ai indurare | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 | 2 | – |
| 71 | Noi suntem frati | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 72 | Toata viata Doamne | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 73 | Sfant esti, sfant esti | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 | 1 | – |
| 74 | O Tatal nostru Te rugam | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 75 | Vorbind cu El | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 76 | Singur in noaptea rece | Done: as printed (matched to its PDF) | – | – | – | – | – | 4 | 1 | 2 | – |
| 77 | Cand spun Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 78 | Nu te-ngrijora | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 79 | Slava Ta o cânt Isuse (1 subfolders) | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 80 | La masa iubirii | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 | 2 | – |
| 81 | Din Tine am venit iubire | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 82 | Mai este har - Ce har, ce har | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 1 |  | – |
| 83 | Tată din ceruri | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 | 1 | – |
| 84 | Doamne bun ascultă | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 4 | 1 | 3 | – |
| 85 | Doamne ce furtună | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 | 2 | – |
| 86 | Celui Inviat Marire! | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 87 | Tu Cel înviat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 88 | Isus e viu! | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 89 | Aleluia (Craciun, Paste) | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 90 | Ma iubesti tu | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 91 | Isus, minunat si indurat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 92 | Hristos a inviat | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 93 | La crucea Ta | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 94 | Curand vei reveni | Done: as printed (matched to its PDF) | – | – | – | – | Alto | 2 | 1 |  | – |
| 95 | Biruitori, biruitori | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 96 | Eu nu ma tem | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 97 | ÎN FAȚA TRONULUI DE SUS (1 subfolders) | Done: as printed (matched to its PDF) | – | – | – | – | – | 3 | 1 |  | – |
| 98 | Ce bucurie am in Isus | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
| 99 | Așteptăm ceruri noi | Done: as printed (matched to its PDF) | – | – | – | – | – | 2 | 1 |  | – |
| 100 | Privim spre mielul (1 subfolders) | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 2 |  | – |
| 102 | Stau și mă-ntreb dacă eu sunt lumină (1 subfolders) | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 2 |  | – |
| 103 | Am fost acolo | Done: as printed (matched to its PDF) | – | – | – | – | – | 1 | 1 |  | – |
|  | Casatorie/Cantarea cantarilor (1 subfolders) | To do: its file leaves whole voices out; write them in from the PDF | – | – | – | – | – | 1 | 4 |  | – |
|  | Casatorie/Domnul nostru cel bun | Done: as printed (matched to its PDF) | – | – | – | – | Soprano, Alto, Tenor, Bass | 1 |  |  | – |
|  | Casatorie/Har ceresc | Done: as printed (matched to its PDF) | 1 | 2 staves, voices 2/2, 18 bars, `Har ceresc.mscz` | no | – | Soprano, Alto, Tenor, Bass | 1 |  |  | piano |
|  | Casatorie/O Doamne Te rugam (1 subfolders) | Done: as printed (matched to its PDF) | – | – | – | – | Soprano, Alto, Tenor, Bass | 3 |  |  | – |
|  | Colinde/(11.)Slava Lui Dumnezeu (1 subfolders) | Single voices only, no full score | – | – | – | – | Soprano, Alto, Tenor, Bass | 1 |  |  | – |
|  | Colinde/Aleluia | Single voices only, no full score | – | – | – | – | Alto | 2 |  |  | – |
|  | Colinde/Bucurați-vă de vestea bună | Single voices only, no full score | – | – | – | – | Alto | 2 |  |  | – |
|  | Colinde/O noapte sfanta, binecuvantata | Single voices only, no full score | – | – | – | – | Alto | 1 |  |  | – |
|  | Colinde/O, noapte preasfințită | Single voices only, no full score | – | – | – | – | Alto | 2 |  |  | – |
|  | Colinde vocea alt | Single voices only, no full score | – | – | – | – | Alto | 4 |  |  | – |
|  | Pasti/Celui inviat marire | Done: a part per voice | 2 | 2 staves, voices 2/2, 25 bars, `Celui inviat marire.mscz` | yes | – | Soprano, Alto, Tenor, Bass | 2 |  | 2 | piano |
|  | Pasti/Hristos a inviat Aleluia | Done: a part per voice (no words in any of its files) | 2 | 2 staves, voices 2/2, 79 bars, `Hristos a inviat, Aleluia! - toate vocile.mscz` | no | – | Soprano, Alto, Tenor, Bass, All voices | 1 |  |  | piano |
|  | Pasti/Isus e viu | Done: a part per voice | 1 | 2 staves, voices 2/2, 46 bars, `Isus e viu.mscz` | yes | – | Soprano, Alto, Tenor, Bass | 2 |  |  | piano |
|  | Sprijin mi.e Hristos | Done: a part per voice (no words in any of its files) | 3 | 2 staves, voices 2/1, 28 bars, `Kopie Toate vocile(1).mscz`, 113 chords | no | – | Soprano, Alto, Tenor, Bass, All voices | 1 | 1 |  | piano |

## Men's choir (`Cântări corul bărbătesc/`)

| Nr | Song | State | Score | Shape | Words | Parts | Voice files | PDF | XML | Img | Sound |
| --: | --- | --- | :-: | --- | :-: | --- | --- | --: | --: | --: | --- |
| 1 | Dacă ne-adunăm în Domnul | Done: a part per voice | 1 | 2 staves, voices 2/2, 16 bars, `1. Dacă ne-adunăm în Domnul.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 | 1 | piano |
| 2 | E plin de miraje pământul | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 3 | Vino la cruce | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 4 | Suntem mântuiți | Done: a part per voice (no words in any of its files) | 1 | 2 staves, voices 2/2, 25 bars, `4. Suntem mântuiți.mscz` | no | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 |  | piano |
| 5 | Sprijin în clipa grea | Single voices only, no full score | – | – | – | – | Baritone, Bass | 1 |  |  | – |
| 6 | Când pace noi spunem | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 7 | Domnului voi cânta - Psalmul 9 (1 subfolders) | Done: a part per voice | 1 | 2 staves, voices 2/2, 16 bars, `7. Psalmul 9 - Domnului voi cânta.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 8 | Văd doar cenușă | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 9 | Din lanțul morții (1 subfolders) | Done: a part per voice | 1 | 2 staves, voices 2/2, 17 bars, `9. Din lanțul morții.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 10 | Sunt un pribeag | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 11 | Lasă-L pe Isus azi în barca ta | Done: a part per voice | 2 | 2 staves, voices 2/2, 39 bars, `11. Lasă-L pe Isus azi în barca ta.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass, All voices | 2 | 1 |  | piano |
| 12 | Mă gândesc ades la Tine | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 13 | Ești pacea mea | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 14 | Departe ești încă (1 subfolders) | Done: a part per voice (no words in any of its files) | 1 | 2 staves, voices 2/2, 27 bars, `14. Departe ești încă.mscz` | no | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 |  | piano |
| 15 | Nimic nu sunt (1 subfolders) | Done: a part per voice | 2 | 2 staves, voices 2/2, 17 bars, `15. Nimic nu sunt.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 16 | Doamne eu la cruce vin | Done: a part per voice | – | – | – | – | Tenor 2, Baritone, Bass | 1 | 1 | 1 | – |
| 17 | Răscumpărat din grea robie | Single voices only, no full score | – | – | – | – | Baritone | 1 |  |  | – |
| 18 | Unde vei fi | Single voices only, no full score | – | – | – | – | Tenor 2 | 1 |  |  | – |
| 19 | Viata aceasta pe pamant (1 subfolders) | Done: a part per voice | – | – | – | – | Tenor 2, Baritone, Bass | 1 | 1 |  | – |
| 20 | Exista Dumnezeu | Done: a part per voice | – | – | – | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | – |
| 21 | Cu Domnul să mergem | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 22 | Prin har mântuit | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 23 | Cand eram ratacit | Done: a part per voice | – | – | – | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 |  | – |
| 24 | Dar a-nviat | Done: a part per voice | 4 | 2 staves, voices 2/2, 32 bars, `Dar a-nviat.mscz`, 2 chords | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 | 1 | piano |
| 25 | Când privesc marea lucrare | Done: a part per voice (no words in any of its files) | 1 | 2 staves, voices 2/2, 17 bars, `25. Când privesc marea lucrare.mscz` | no | Piano, Piano, Piano 1, Piano 1 | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 26 | Ma va ridica (4 subfolders) | Done: a part per voice | 14 | 2 staves, voices 2/2, 57 bars, `Ma va ridica.mscz`, 5 chords | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 6 | 1 | 3 | piano |
| 28 | Vino acasa degrab | Done: a part per voice | 2 | 2 staves, voices 2/2, 64 bars, `Vino acasa degrab.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 | 2 | piano |
| 29 | Înălțați cântări de bucurie | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 30 | Eu stau pe stâncă | Done: a part per voice (no words in any of its files) | 1 | 2 staves, voices 2/2, 19 bars, `30. Eu stau pe stâncă.mscz` | no | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 32 | Pe baricadele credinței | Done: a part per voice (no words in any of its files) | 1 | 2 staves, voices 2/2, 32 bars, `032. Pe baricadele credintei - toate vocile.mscz` | no | – | Tenor 1, Tenor 2, Baritone, Bass, All voices | 1 | 1 |  | piano |
| 33 | Prin furtuni | Done: a part per voice | 1 | 2 staves, voices 2/2, 32 bars, `Prin furtuni.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 2 | 1 |  | piano |
| 34 | De ce mai plangi cand sunt aici cu tine? | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 35 | Biruitor, spre biruinta! | No MuseScore | – | – | – | – | – | 1 |  |  | – |
| 36 | Mare bucurie, mormântu-i gol! | Done: a part per voice | 1 | 2 staves, voices 2/2, 23 bars, `36.Mare bucurie, mormântu-i gol!.mscz` | yes | – | – | 1 | 1 |  | other |
| 37 | Minunat e Isus! (1 subfolders) | No MuseScore | – | – | – | – | – | 2 | 2 |  | – |
| 38 | Pentru ce să mă frământ (1 subfolders) | Done: a part per voice | 1 | 2 staves, voices 2/2, 17 bars, `pentru-ce-sa-ma-framint.mscz`, 84 chords | yes | – | – |  | 2 | 1 | other |
|  | E sarbatoare | No MuseScore | – | – | – | – | – |  |  |  | – |
|  | O, Te privim, Isuse | No MuseScore | – | – | – | – | – | 1 |  | 2 | – |
|  | Sus pe boltă | No MuseScore | – | – | – | – | – | 1 |  |  | – |
|  | În această zi de sărbătoare (1 subfolders) | Done: a part per voice | 2 | 2 staves, voices 2/2, 38 bars, `În această zi de sărbătoare.mscz` | yes | – | Tenor 1, Tenor 2, Baritone, Bass | 1 | 1 |  | piano |
|  | Îngeri mii în ceruri cântă | No MuseScore | – | – | – | – | – | 1 |  |  | – |
