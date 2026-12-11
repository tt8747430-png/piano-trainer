"""The house style (template/house.mss) put into a made score's style and each part's, with what the song's sheet
asks of it in match.txt."""

import os
import re
from xml.sax.saxutils import escape
import xml.etree.ElementTree as ET

from common import TEMPLATE

HOUSE_MSS = os.path.join(TEMPLATE, 'house.mss')


def house():
    """The template's values, by name."""
    return {el.tag: el.text or '' for el in ET.parse(HOUSE_MSS).getroot().find('Style')}


def values(spec=None):
    """The house values, with the song's own: its staff space and words' size where the house size cannot keep its
    pages, every bar numbered, a footer, empty staves hidden."""
    v = house()
    if not spec:
        return v
    if spec.get('spatium'):
        v['spatium'] = spec['spatium']
    if spec.get('lyrics_font'):
        # the words in the sheet's face, bold where it prints them bold (song 56)
        face, bold = spec['lyrics_font']
        for side in ('Odd', 'Even'):
            v[f'lyrics{side}FontFace'] = face
            v[f'lyrics{side}FontStyle'] = '1' if bold else '0'
    if spec.get('system_spread'):
        # the most room the page spreads between systems, in spaces (the house's 24), where the sheet keeps its
        # systems closer and leaves the foot of the page empty (song 85)
        v['maxSystemSpread'] = spec['system_spread']
    if spec.get('lyrics_gap'):
        # the least room between two syllables in spaces (the house's 1), where the sheet sets its words closer and
        # fits more bars to a line (song 75's bar 31)
        v['lyricsMinDistance'] = spec['lyrics_gap']
    if spec.get('title_size'):
        # the title at the sheet's size in points (song 56)
        v['titleFontSize'] = spec['title_size']
    if spec.get('header_font'):
        # the title in the sheet's face (song 56)
        v['titleFontFace'] = spec['header_font']
    if spec.get('credits_size'):
        # the composer and the words' author at the sheet's size in points (song 56)
        v['composerFontSize'] = v['lyricistFontSize'] = spec['credits_size']
    if spec.get('credits_font'):
        # the composer and the words' author in the sheet's face, bold where it prints them bold (song 56)
        face, bold = spec['credits_font']
        for what in ('composer', 'lyricist'):
            v[f'{what}FontFace'] = face
            v[f'{what}FontStyle'] = '1' if bold else '0'
    if spec.get('lyrics_size'):
        v['lyricsOddFontSize'] = v['lyricsEvenFontSize'] = spec['lyrics_size']
    if spec.get('line_hyphens'):
        v['lyricsShowDashIfSyllableOnFirstNote'] = '1'
    if spec.get('no_courtesy_times'):
        # no time signature at a line's end before a change on the next line (song 7, bar 90)
        v['genCourtesyTimesig'] = '0'
    if spec.get('changes_after_repeats'):
        # a change of time after the repeat's closing barline (song 7, bar 107)
        v['changesBeforeBarlineRepeats'] = '0'
    if spec.get('bar_numbers') == 'none':
        # a sheet that numbers no bar (men's 13)
        v['showMeasureNumber'] = '0'
    elif spec.get('bar_numbers'):
        # `every`, or every n-th bar (song 67 numbers the even bars)
        v['measureNumberSystem'] = '0'
        v['measureNumberInterval'] = '1' if spec['bar_numbers'] == 'every' else spec['bar_numbers']
    if spec.get('bar_number_style'):
        v['measureNumberFontSize'], v['measureNumberFontStyle'] = spec['bar_number_style']
    if spec.get('numbers_font'):
        # the sheet's bar numbers and footer in its own font (song 16)
        v['measureNumberFontFace'] = v['footerFontFace'] = spec['numbers_font']
    if spec.get('texts_font'):
        # the sheet's texts over and under the staves (voice names, "Cor mut cu A", the tempo) in its own font (song 19)
        v['staffTextFontFace'] = spec['texts_font']
    if spec.get('texts_size'):
        # the sheet's texts at its size (song 27)
        v['staffTextFontSize'] = spec['texts_size']
    if spec.get('triplet_brackets'):
        # a bracket over every triplet, beamed ones too, as the sheet prints them (song 39)
        v['tupletBracketType'] = '1'
    if spec.get('footer_font'):
        # the footer in the sheet's face (song 56)
        v['footerFontFace'] = spec['footer_font']
    if spec.get('no_page_numbers'):
        # a sheet that numbers no page (song 18)
        v['showHeader'] = '0'
    if spec.get('footer'):
        v['showFooter'] = '1'
        for side in ('odd', 'even'):
            # `footer-first`: on the first page alone, as the copyright line MuseScore prints there (`$C`, song 56)
            text = spec['footer'].replace(' // ', '\n')
            if spec.get('footer_first'):
                # a footer in <b> and <i> prints its markup through `$C`, so it is the odd pages' alone, the first
                # page of a song of two (song 56)
                text = ('' if side == 'even' else text) if '<' in text else '$C'
            if spec.get('footer_even') and side == 'odd':
                # `footer-even`: on the even pages alone, the second page of a song of two (song 75)
                text = ''
            # `footer-left`: at the page's left, as the sheet prints it (song 56)
            v[f'{side}FooterC'], v[f'{side}FooterL'] = ('', text) if spec.get('footer_left') else (text, '')
            v[f'{side}FooterR'] = ''
        if '$P' in spec['footer']:
            # page numbers in the footer's line, in its plain face, not MuseScore's bold serif page number style
            # (song 85's "Doamne, ce furtună !   1 / 2")
            v['pageNumberFontStyle'] = '0'
            v['pageNumberFontFace'] = v['footerFontFace'] = spec.get('footer_font') or 'Arial'
            v['pageNumberFontSize'] = '10'
    if spec.get('page_of_pages'):
        # "1 / 2" at the foot's outer corner of every page, as a MuseScore print numbers them (song 75)
        v['showHeader'] = '0'
        v['showFooter'] = '1'
        v['footerFirstPage'] = '1'
        v['footerOddEven'] = '1'
        v['oddFooterR'] = v['evenFooterL'] = '$P / $n'
        # MuseScore sets the numbers in its page number style, bold serif: the sheet's are the footer's plain face
        v['footerFontStyle'] = v['pageNumberFontStyle'] = '0'
        v['pageNumberFontFace'] = spec.get('footer_font') or 'Arial'
        v['pageNumberFontSize'] = '10'
    if spec.get('multirests'):
        v['createMultiMeasureRests'] = '1'
        v['minEmptyMeasures'] = str(spec['multirests'])
    if spec.get('hide_empty') or spec.get('solo') or spec.get('split_staff') or spec.get('split_lower'):
        v['hideEmptyStaves'] = '1'
        # a solo staff (or an upper staff split in two) is hidden in the first line too, where it rests (song 43)
        v['dontHideStavesInFirstSystem'] = '0' if spec.get('solo') or spec.get('split_staff') or \
            spec.get('split_lower') or \
            spec.get('hide_empty') == 'all' else '1'
    return v


def apply(data, spec=None):
    """A style file (.mss) made the house's."""
    text = data.decode('utf-8')
    for k, v in values(spec).items():
        # escaped, as MuseScore saves a footer's <b> and <i> (song 56)
        v = escape(str(v))
        text, n = re.subn(rf'<{k}>[^<]*</{k}>', lambda m: f'<{k}>{v}</{k}>', text)
        if not n:
            text = text.replace('</Style>', f'  <{k}>{v}</{k}>\n    </Style>')
    return text.encode('utf-8')
