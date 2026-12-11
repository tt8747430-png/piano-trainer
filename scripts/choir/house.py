"""The house style (template/house.mss) put into a made score's style and each part's, with what the song's sheet
asks of it in match.txt."""

import os
import re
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
    if spec.get('no_page_numbers'):
        # a sheet that numbers no page (song 18)
        v['showHeader'] = '0'
    if spec.get('footer'):
        v['showFooter'] = '1'
        for side in ('odd', 'even'):
            v[f'{side}FooterC'] = spec['footer'].replace(' // ', '\n')  # ` // `: a new line (song 100)
            v[f'{side}FooterL'] = ''
            v[f'{side}FooterR'] = ''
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
        text, n = re.subn(rf'<{k}>[^<]*</{k}>', f'<{k}>{v}</{k}>', text)
        if not n:
            text = text.replace('</Style>', f'  <{k}>{v}</{k}>\n    </Style>')
    return text.encode('utf-8')
