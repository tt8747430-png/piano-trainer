# Sibelius 26.8 — engraving

How Sibelius engraves by default: every House Style option with its factory value, and every item in every notation gallery.

| File | What | Size |
|---|---|---|
| `ENGRAVING_RULES.md` | **Start here.** All 23 Engraving Rules pages: 387 controls, each with exact UI label, group, control type, documented default and factory value. Also Document Setup (19 page sizes, staff size 7 mm, margins), Note Spacing Rule (28 fields), Magnetic Layout (109 object types with traits), Layout tab (72 ScoreOptions), Multiple Part Appearance (35), Extract Parts defaults, and all 401 internal option keys (appendices) | ~1.5k lines |
| `engraving-rules.json` | The same data, machine-readable (`pages[].options[]`, `documentSetup`, `noteSpacingRule`, `magneticLayout`, `layout`, `partAppearance`, `unmappedInternalOptions`, `optionsCoverage`) | 0.5 MB |
| `NOTATIONS.md` | Galleries, one row per item: 26 clefs; 130 line styles; 944 symbols in 37 categories; 31 noteheads; 16 articulations + 4 jazz + 6 tremolo; 31 key signatures; 13 barlines; bar number/rehearsal mark/page number formats; 100 text styles; 20 Word Menus (1,645 words); Playback Dictionary (141 system + 256 staff entries); 16 swing styles; 84 playing-technique words | ~4.2k lines |
| `notations.json` | The same, machine-readable | 1.1 MB |

## Where the data comes from (exact)
- **Factory values.** Sibelius embeds a default score in `MacOS/Sibelius` as a zlib Qt resource (UTF-16 text "SIF" format, `SifFileVersion "10690020"`). It holds the full default house style, Standard Opus (Times). We inflated it and parsed it with Node, outside the repo.
- **UI labels.** Taken from the Qt Designer `.ui` dialog resources and `.qm` catalogues embedded in the binary, e.g. `HS_NOTE_DIALOG`, `SPACINGTABLEDIALOG`, `AUTOLAYOUTDIALOG`.
- **Manual.** "Reference p.N" is the PDF page marker of *Sibelius Reference*. The printed page number is N − 56.
- **Not decoded.** House style `.lib` files are encrypted or compressed (≈ 8 bits/byte, no zlib stream), so the factory score is the only source of default values. The other 21 house styles' values were not recovered.

## Units
- Distances are 1/32 staff space. This is verified: Note Spacing Rule crotchet = 112 raw = 3.5 spaces, matching Reference p.741.
- Sizes are in percent.
- Slur and tie shoulder is raw/8192 (inferred).
- Text size is raw × 7/32 mm at a 7 mm staff (inferred; see NOTATIONS.md).

## Exact vs inferred
- **Exact:** labels, raw values and the documented defaults.
- **Inferred**, marked per row in the `Conf.` column: which internal key belongs to which UI label (paired by widget order and name, then checked against units and manual values), enum meanings, and inverted checkboxes.
- 18 controls have no matching key among the 401 `Music.Options` keys. They are shown as "not found in SIF".
- 62 internal keys have no UI control. They are listed in Appendix A.

## Limits
- The algorithms themselves (spacing, beaming slopes, collision avoidance) are compiled code. Only the inputs they use are documented here.
- Lyrics, Cues and Hairpin options sit on the Text / Notes / Lines pages, as in the UI. There are no separate pages for them.
- Generator scripts are kept in the session scratchpad and are not part of the repo.
