
import os
import re
from xml.sax.saxutils import escape
import xml.etree.ElementTree as ET

from common import TEMPLATE

HOUSE_MSS = os.path.join(TEMPLATE, 'house.mss')


def house():
    return {el.tag: el.text or '' for el in ET.parse(HOUSE_MSS).getroot().find('Style')}


def values(spec=None):
    v = house()
    if not spec:
        return v
    if spec.get('spatium'):
        v['spatium'] = spec['spatium']
    if spec.get('lyrics_font'):
        face, bold = spec['lyrics_font']
        for side in ('Odd', 'Even'):
            v[f'lyrics{side}FontFace'] = face
            v[f'lyrics{side}FontStyle'] = '1' if bold else '0'
    if spec.get('system_spread'):
        v['maxSystemSpread'] = spec['system_spread']
    if spec.get('lyrics_gap'):
        v['lyricsMinDistance'] = spec['lyrics_gap']
    if spec.get('title_size'):
        v['titleFontSize'] = spec['title_size']
    if spec.get('header_font'):
        v['titleFontFace'] = spec['header_font']
    if spec.get('credits_size'):
        v['composerFontSize'] = v['lyricistFontSize'] = spec['credits_size']
    if spec.get('credits_font'):
        face, bold = spec['credits_font']
        for what in ('composer', 'lyricist'):
            v[f'{what}FontFace'] = face
            v[f'{what}FontStyle'] = '1' if bold else '0'
    if spec.get('lyrics_size'):
        v['lyricsOddFontSize'] = v['lyricsEvenFontSize'] = spec['lyrics_size']
    if spec.get('line_hyphens'):
        v['lyricsShowDashIfSyllableOnFirstNote'] = '1'
    if spec.get('no_courtesy_times'):
        v['genCourtesyTimesig'] = '0'
    if spec.get('changes_after_repeats'):
        v['changesBeforeBarlineRepeats'] = '0'
    if spec.get('bar_numbers') == 'none':
        v['showMeasureNumber'] = '0'
    elif spec.get('bar_numbers'):
        v['measureNumberSystem'] = '0'
        v['measureNumberInterval'] = '1' if spec['bar_numbers'] == 'every' else spec['bar_numbers']
    if spec.get('bar_number_style'):
        v['measureNumberFontSize'], v['measureNumberFontStyle'] = spec['bar_number_style']
    if spec.get('numbers_font'):
        v['measureNumberFontFace'] = v['footerFontFace'] = spec['numbers_font']
    if spec.get('texts_font'):
        v['staffTextFontFace'] = spec['texts_font']
    if spec.get('texts_size'):
        v['staffTextFontSize'] = spec['texts_size']
    if spec.get('triplet_brackets'):
        v['tupletBracketType'] = '1'
    if spec.get('footer_font'):
        v['footerFontFace'] = spec['footer_font']
    if spec.get('no_page_numbers'):
        v['showHeader'] = '0'
    if spec.get('footer'):
        v['showFooter'] = '1'
        for side in ('odd', 'even'):
            text = spec['footer'].replace(' // ', '\n')
            if spec.get('footer_first'):
                text = ('' if side == 'even' else text) if '<' in text else '$C'
            if spec.get('footer_even') and side == 'odd':
                text = ''
            v[f'{side}FooterC'], v[f'{side}FooterL'] = ('', text) if spec.get('footer_left') else (text, '')
            v[f'{side}FooterR'] = ''
        if '$P' in spec['footer']:
            v['pageNumberFontStyle'] = '0'
            v['pageNumberFontFace'] = v['footerFontFace'] = spec.get('footer_font') or 'Arial'
            v['pageNumberFontSize'] = '10'
    if spec.get('page_of_pages'):
        v['showHeader'] = '0'
        v['showFooter'] = '1'
        v['footerFirstPage'] = '1'
        v['footerOddEven'] = '1'
        v['oddFooterR'] = v['evenFooterL'] = '$P / $n'
        v['footerFontStyle'] = v['pageNumberFontStyle'] = '0'
        v['pageNumberFontFace'] = spec.get('footer_font') or 'Arial'
        v['pageNumberFontSize'] = '10'
    if spec.get('multirests'):
        v['createMultiMeasureRests'] = '1'
        v['minEmptyMeasures'] = str(spec['multirests'])
    if spec.get('hide_empty') or spec.get('solo') or spec.get('split_staff') or spec.get('split_lower'):
        v['hideEmptyStaves'] = '1'
        v['dontHideStavesInFirstSystem'] = '0' if spec.get('solo') or spec.get('split_staff') or \
            spec.get('split_lower') or \
            spec.get('hide_empty') == 'all' else '1'
    return v


def apply(data, spec=None):
    text = data.decode('utf-8')
    for k, v in values(spec).items():
        v = escape(str(v))
        text, n = re.subn(rf'<{k}>[^<]*</{k}>', lambda m: f'<{k}>{v}</{k}>', text)
        if not n:
            text = text.replace('</Style>', f'  <{k}>{v}</{k}>\n    </Style>')
    return text.encode('utf-8')
