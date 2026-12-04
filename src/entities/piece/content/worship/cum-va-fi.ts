import { definePiece } from '../../model/types'

const verse = [
  'G-D/F# Em-D Cmaj7 Cmaj7',
  'Am7 Am7 D D',
  'G-D/F# Em7-D/F# Cmaj7 Cmaj7',
  'Am7 Am7 B7 B7',
]
const chorus = ['Em Am D G', 'C Am B7 Em', 'Em Am D G', 'C Am B7 Em']

export default definePiece({
  id: 'cum-va-fi',
  kind: 'song',
  title: 'Cum va fi în cerul Tău, Părinte?',
  titleEn: 'What Will Your Heaven Be Like, Father?',
  titleRu: 'Каким будет небо Твоё, Отче?',
  credits: [{ role: 'words-and-music', names: 'Iemima Ianoș' }],
  note: {
    en: 'As Eben Ezer Timișoara sing it: verse 1, the chorus twice, an interlude, verse 2, the chorus twice.',
    ru: 'Как поёт церковь «Эбен-Эзер» в Тимишоаре: 1-й куплет, дважды припев, проигрыш, 2-й куплет, дважды припев.',
  },
  key: 'G',
  meter: '4/4',
  tempo: 123,
  pattern: 'ballad',
  sections: [
    { kind: 'intro', lines: ['G-D/F# Em-D C C', 'Am Am Dsus4 D'] },
    { kind: 'verse', n: 1, lines: verse },
    { kind: 'chorus', pattern: 'r2', lines: chorus },
    { kind: 'chorus', pattern: 'r2', lines: chorus },
    { kind: 'interlude', lines: ['Am D G C', 'Am B7 Em Em-D'] },
    { kind: 'verse', n: 2, lines: verse },
    { kind: 'chorus', pattern: 'r2', lines: chorus },
    {
      kind: 'chorus',
      last: true,
      pattern: 'r2',
      lines: chorus,
    },
    { kind: 'ending', lines: ['Em |.'] },
  ],
  staves: [
    {
      notes:
        'B4/1 B4/.5 A4/1.5 A4/.5 G4/1.5 G4/.5 F#4/1.5 F#4/1 | E4/8 | C4/1.5 D4/1.5 E4/5 | D4/1.5 E4/1.5 F#4/5 | B4/1 B4/.5 A4/1.5 A4/.5 G4/1.5 G4/.5 F#4/1 F#4/1 D4/.5 | E4/7.5 C4/.5 | C4/1 D4/.5 D4/1.5 E4/.5 E4/4 D4/.5 | D4/1 E4/.5 E4/1.5 F#4/.5 F#4/4 D4/.5 | B4/1 B4/.5 A4/1.5 A4/.5 G4/2 F#4/.5 A4/1.5 G4/.5 | E4/7.5 C4/.5 | C4/1 D4/.5 D4/1.5 E4/.5 E4/4 B3/.5 | D#4/1 E4/.5 E4/1.5 F#4/.5 F#4/4.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | G4/1 A4/2.5 E4/.5 | B4/.5 A4/3 F#4/.5 | G4/1 D4/.5 B3/.5 D4/.5 E4/1.5 | r/.5 E4/.5 G4/.5 B4/.5 D5/.5 C5/.5 B4/.5 A4/.5 | B4/.5 G4/1.5 A4/1 F#4/1 | E4/1 F#4/.5 E4/.5 D#4/.5 B3/.5 A3/.5 F#3/.5 | E3/4 | E4/2 F#4/2 | B4/1 B4/.5 A4/1.5 A4/.5 G4/1.5 G4/.5 F#4/1 F#4/1 D4/.5 | E4/7.5 B3/.5 | C4/1 D4/.5 D4/1.5 E4/.5 E4/4 D4/.5 | D4/1 E4/.5 E4/1.5 F#4/.5 F#4/4.5 | B4/1 B4/.5 A4/1.5 A4/.5 G4/1.5 G4/.5 F#4/1 F#4/1 D4/.5 | E4/7.5 B3/.5 | C4/1 D4/.5 D4/1.5 E4/.5 E4/4 E4/.5 | D#4/1 E4/.5 E4/1.5 F#4/.5 F#4/4.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/1 B4/1 A4/.5 G4/.5 E4/.5 C5/2.5 C5/.5 B4/.5 A4/.5 G4/.5 | D4/1 A4/1 G4/.5 F#4/.5 D4/.5 B4/2.5 G4/.5 F#4/.5 E4/.5 D4/.5 | C4/1 G4/1 F#4/.5 E4/.5 C4/.5 A4/2.5 A4/.5 G4/.5 F#4/.5 E4/.5 | B3/1 A4/1 G4/.5 F#4/.5 E4/.5 E4/2.5 B4/.5 A4/.5 G4/.5 F#4/.5 | E4/4',
    },
  ],
  lyrics: [
    '~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ Cum va fi în ce- rul Tău, Pă- rin- te, Cu sla- vă îm- bră- cat, pe tron în- co- ro- nat, Cu străzi de‿a- ur și po- doa- be sfin- te? Mi-e dor de a- cea zi în ca- re‿o să re- vii! Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ Câr- ma vie- ții noas- tre ești, I- su- se, Chiar când plo- uă cum- plit! Me- reu ne-ai în- so- țit: Nor pe timp de zi și foc în noap- te; Me- reu ne-ai în- dru- mat spre lo- cul mi- nu- nat! Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși_',
  ],
})
