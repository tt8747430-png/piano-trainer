import re
exec(open(CANVAS + '/calm_kit.py').read())

RED = '#B3261E'
FILTERI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M4 7h10M18 7h2M4 17h4M12 17h8"></path><circle cx="16" cy="7" r="2"></circle><circle cx="10" cy="17" r="2"></circle></svg>'
GEARI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
ARCHIVE = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><rect x="3" y="4" width="18" height="5" rx="1.5"></rect><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"></path></svg>'
PENCIL = f'<svg viewBox="0 0 24 24" width="18" height="18" {I}><path d="M4 20h4L19 9l-4-4L4 16z"></path></svg>'
CHECK = f'<svg viewBox="0 0 24 24" width="16" height="16" {I}><path d="m5 12 5 5 9-10"></path></svg>'
CLOSE = f'<svg viewBox="0 0 24 24" width="24" height="24" {I}><path d="M6 6l12 12M18 6 6 18"></path></svg>'
CHEV_D = f'<svg viewBox="0 0 24 24" width="16" height="16" {I}><path d="m6 9 6 6 6-6"></path></svg>'
KEYSI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M8 5v8M12 5v14M16 5v8"></path></svg>'
INSTP = '<path d="M18.5 8c-1.4 0-2.6-.8-3.2-2A6.87 6.87 0 0 0 2 9v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8.5C22 9.6 20.4 8 18.5 8"></path><path d="M2 14h20"></path><path d="M6 14v4"></path><path d="M10 14v4"></path><path d="M14 14v4"></path><path d="M18 14v4"></path>'
INSTI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}>{INSTP}</svg>'
SPEAKER = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"></path><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>'
GRIP = f'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' + ''.join(f'<circle cx="{x}" cy="{y}" r="1.5"></circle>' for x in (9, 15) for y in (6, 12, 18)) + '</svg>'
SERIF = "'Iowan Old Style', 'Palatino', Georgia, serif"

R41PRE = r'''
// a segmented control's items
const seg = (opts, cur, pick) => opts.map((l) => ({ l, on: l === cur, bg: l === cur ? '#FEFDFB' : 'transparent', sh: l === cur ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: l === cur ? 600 : 500, pick: () => pick(l) }));
const chipsOf = (opts, cur, pick) => opts.map((l) => ({ l, bg: l === cur ? '#332921' : '#EEE9E2', fg: l === cur ? '#FEFDFB' : '#332921', pick: () => pick(l) }));
const ROOTS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const OCT = [['C'], ['C♯', 'D♭'], ['D'], ['D♯', 'E♭'], ['E'], ['F'], ['F♯', 'G♭'], ['G'], ['G♯', 'A♭'], ['A'], ['A♯', 'B♭'], ['B']];
const octGrid = (cur, pick) => { const v = { 'E♯': 'F', 'B♯': 'C', 'F♭': 'E', 'C♭': 'B' }[cur] || cur; const h = (l, black) => ({ l, on: l === v, bg: l === v ? '#332921' : 'transparent', fg: l === v ? '#FEFDFB' : black ? '#FFFFFF' : '#332921', pick: () => pick(l) }); return OCT.map((ns) => { const black = ns.length > 1; return { split: black, cbg: black ? '#332C28' : '#FEFDFB', cbd: black ? '#332C28' : '#908479', fs: black ? 14 : 16, a: h(ns[0], black), b: h(ns[1] || '', black) }; }); };
const listOf = (opts, cur, pick) => opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return { l, on: v === cur, pick: () => pick(v) }; });
const rootGrid = (cur, pick, names = ROOTS) => { const all = names.map((r, i) => ({ l: r, on: i === cur, bg: i === cur ? '#FEFDFB' : 'transparent', sh: i === cur ? '0 1px 3px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.12)' : 'none', fw: i === cur ? 700 : 500, pick: () => pick(i) })); return { a: all.slice(0, 6), b: all.slice(6) }; };
const sheetOf = (st, set) => ({ sheet: st.sheet || '', closeSheet: () => set({ sheet: null }), open: (n) => () => set({ sheet: n }), isSheet: (n) => st.sheet === n });
'''

GLASSFX = f'background: {GLASS}; -webkit-backdrop-filter: blur(24px) saturate(1.8); backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 0 0 1px {LINE}, {FLOAT}'
GLASSMENUFX = GLASSFX.replace(GLASS, GLASSMENU, 1)
GLASSST = f'flex: none; width: 44px; height: 44px; box-sizing: border-box; border-radius: 22px; border: 0; {GLASSFX}; color: {INK}; display: flex; align-items: center; justify-content: center; text-decoration: none; padding: 0'
PENI = f'<svg viewBox="0 0 24 24" width="18" height="18" {I}><path d="M21.17 6.81a1 1 0 0 0-3.99-3.98L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"></path></svg>'
VERSIONS = (('Original', 'Melody, chords and words'), ('My version', 'With a piano accompaniment'))
VER_DEFAULT = 'My version'
def VERSW(on, other_href, label=None, live=False):
    sfx = 'Laptop.dc.html' if 'Laptop' in other_href else '.dc.html'
    shown = label or VER_DEFAULT
    st = f'width: 100%; min-height: 56px; box-sizing: border-box; padding: 8px 12px; border: 0; background: transparent; font: inherit; text-align: left; cursor: pointer; border-radius: 10px; display: flex; align-items: center; gap: 12px; text-decoration: none; color: {INK}'
    chip = f'<span style="flex: none; height: 20px; padding: 0 6px; border-radius: 6px; background: #EEE9E2; color: {SOFT}; font-size: 12px; font-weight: 600; display: inline-flex; align-items: center">Default</span>'
    body = lambda name, sub, d, chk: (f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600">{name}{d}</span>'
                                      f'<span style="font-size: 13px; color: {SOFT}">{sub}</span></span><span style="flex: none; width: 16px; display: flex; color: {INK}">{chk}</span>')
    act = f'min-height: 40px; box-sizing: border-box; padding: 0 12px; border: 0; background: transparent; font: inherit; font-size: 15px; text-align: left; cursor: pointer; border-radius: 10px; display: flex; align-items: center; width: 100%; color: {INK}'
    if live:
        rows = ('<sc-for list="{{verRows}}" as="v" hint-placeholder-count="2"><button type="button" role="menuitemradio" aria-checked="{{v.on}}" onClick="{{v.pick}}" style="' + st + '">'
                + body('{{v.name}}', '{{v.sub}}', f'<sc-if value="{{{{v.isDef}}}}" hint-placeholder-val="{{{{false}}}}">{chip}</sc-if>', f'<sc-if value="{{{{v.cur}}}}" hint-placeholder-val="{{{{false}}}}">{CHECK}</sc-if>') + '</button></sc-for>')
        acts = (f'<div role="separator" style="height: 1px; margin: 6px 6px; background: {LINE}"></div>'
                + ''.join(f'<button type="button" role="menuitem" onClick="{{{{{h}}}}}" style="{act}{c}">{l}</button>' for l, h, c in (
                    ('New version', 'actNewVer', ''), ('Rename…', 'actRename', ''), ('Set as default', 'actSetDef', '; color: {{setDefFg}}'), ('Delete version', 'actDelVer', '; color: {{delVerFg}}'))))
        txt = '{{verName}}'
    else:
        rows = ''.join((f'<span role="menuitemradio" aria-checked="true" style="{st}">' if n == shown else f'<a role="menuitemradio" aria-checked="false" href="{other_href.replace("Player", "Editor") if on == "edit" else other_href}" style="{st}">')
                       + body(n, sub, chip if n == VER_DEFAULT else '', CHECK if n == shown else '') + ('</span>' if n == shown else '</a>') for n, sub in VERSIONS)
        acts = ''
        txt = shown
    menu = (f'<div role="menu" aria-label="Versions" style="position: absolute; z-index: 61; top: 52px; left: 0; width: 320px; box-sizing: border-box; padding: 6px; border-radius: 16px; background: {PAGE}; box-shadow: 0 0 0 1px {LINE}, {FLOAT}; display: flex; flex-direction: column; text-align: left; font-weight: 400">{rows}{acts}</div>')
    summary = (f'<summary aria-label="Version: {txt}" data-tip="Versions" style="list-style: none; height: 44px; box-sizing: border-box; min-width: 148px; padding: 0 12px 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 6px; cursor: pointer; font-size: 15px; font-weight: 600; color: {INK}; white-space: nowrap">'
               f'{txt}<span aria-hidden="true" style="display: flex; color: {SOFT}">{CHEV_D}</span></summary>')
    det = '<details class="vsw" ref="{{verRef}}" style="position: relative">' if live else '<details class="vsw" style="position: relative">'
    return (f'<div role="group" aria-label="Version" style="flex: none; position: relative; border-radius: 22px; {GLASSFX}; pointer-events: auto">'
            f'<style>details.vsw > summary::-webkit-details-marker {{ display: none }}</style>{det}{summary}{menu}</details></div>')
def EDITB(on, other_href):
    edit = on == 'edit'
    tip = 'Stop editing · E' if edit else 'Edit · E'
    look = 'background: #E8DFD3; box-shadow: 0 0 0 1px ' + LINE if edit else GLASSFX
    st = f'flex: none; height: 44px; box-sizing: border-box; border-radius: 22px; {look}; color: {INK}; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 15px; font-weight: 500; text-decoration: none; white-space: nowrap; position: relative; pointer-events: auto'
    if 'Laptop' in other_href:
        return f'<a href="{other_href}" aria-label="Edit" aria-pressed="{"true" if edit else "false"}" data-tip="{tip}" style="{st}; padding: 0 16px 0 12px">{PENI}Edit</a>'
    return f'<a href="{other_href}" aria-label="Edit" aria-pressed="{"true" if edit else "false"}" data-tip="{tip}" style="{st}; width: 44px">{PENI}</a>'
_LI = lambda d: f'<svg viewBox="0 0 24 24" width="22" height="22" {I}>{d}</svg>'
NOTATIONI = _LI('<path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle>')
LAYOUTI = _LI('<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18M9 21V9"></path>')
GAUGEI = _LI('<path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path>')
WAVESI = _LI('<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"></path>')
AUDIOI = _LI('<path d="M11 5 6 9H2v6h4l5 4V5Z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"></path>')
SEARCHI = _LI('<circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>')
KBDI = _LI('<rect x="2" y="6" width="20" height="12" rx="2"></rect><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"></path>')
SOLOS = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"></circle><text x="12" y="16.4" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">S</text></svg>'
MUTEI = _LI('<path d="M11 5 6 9H2v6h4l5 4V5Z"></path><path d="m22 9-6 6M16 9l6 6"></path>')
HALFMUTEI = _LI('<path d="M11 5 6 9H2v6h4l5 4V5Z"></path><path d="M16 9a5 5 0 0 1 0 6"></path>')
def MUTEB(d):
    return (f'<button type="button" aria-label="{{{{p.muteL}}}}" data-tip="{{{{p.muteTip}}}}" aria-pressed="{{{{p.mute}}}}" onClick="{{{{p.doMute}}}}" style="flex: none; width: {d}px; height: {d}px; border: 0; border-radius: {d // 2}px; background: {{{{p.muteBg}}}}; color: {{{{p.muteFg}}}}; display: flex; align-items: center; justify-content: center; cursor: pointer">'
            f'<sc-if value="{{{{p.muteHalf}}}}" hint-placeholder-val="{{{{false}}}}">{HALFMUTEI}</sc-if><sc-if value="{{{{p.muteFull}}}}" hint-placeholder-val="{{{{true}}}}">{MUTEI}</sc-if></button>')
GRIPI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.5"></circle><circle cx="15" cy="6" r="1.5"></circle><circle cx="9" cy="12" r="1.5"></circle><circle cx="15" cy="12" r="1.5"></circle><circle cx="9" cy="18" r="1.5"></circle><circle cx="15" cy="18" r="1.5"></circle></svg>'
FOLDI = _LI('<path d="m11 17-5-5 5-5M18 17l-5-5 5-5"></path>')
def _RAILBTN(label, icon, k, tip, act=None):
    sel = '' if act else f' role="tab" aria-selected="{{{{rail{k}On}}}}"'
    tipa = f' data-tip="{tip}"' if tip != label else ''
    return (f'<button type="button"{sel}{tipa} onClick="{{{{{act or "pick" + k}}}}}" style="width: 76px; min-height: 64px; border-radius: 12px; border: 0; padding: 6px 0; background: transparent; color: {INK}; font: inherit; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer">'
            f'<span style="width: 40px; height: 32px; border-radius: 10px; background: {{{{rail{k}Bg}}}}; display: flex; align-items: center; justify-content: center">{icon}</span>'
            f'<span style="font-size: 12px; font-weight: {{{{rail{k}W}}}}; line-height: 1.2">{label}</span></button>')
_PHEAD = lambda t, bleed=0, fold='foldPanel': (f'<header style="flex: none; height: 64px; box-sizing: border-box; {f"margin: 0 -{bleed}px; " if bleed else ""}padding: 0 8px 0 16px; display: flex; align-items: center; gap: 8px; box-shadow: inset 0 -1px 0 {LINE}">'
                    f'<h2 style="flex: 1; margin: 0; font-size: 17px; font-weight: 600">{t}</h2>'
                    f'<button type="button" aria-label="Fold the panel" data-tip="Fold" onClick="{{{{{fold}}}}}" style="width: 44px; height: 44px; padding: 0; border: 0; border-radius: 22px; background: transparent; color: {SOFT}; display: flex; align-items: center; justify-content: center; cursor: pointer">{FOLDI}</button></header>')
MODEBAR_P = 'height: 60px; box-sizing: border-box; padding: 8px 16px; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; justify-items: start; align-items: center; gap: 8px'
MODEBAR_L = 'height: 72px; box-sizing: border-box; padding: 12px 24px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px'
def TOP(back='', title='', right='', backlabel='Back', left='', n=0, pad='0 12px'):
    b = left or (f'<a href="{back}" aria-label="{backlabel}" data-tip="{backlabel}" style="{GLASSST}">{CHEV_L}</a>' if back else '')
    t = f'<span data-bar-title style="flex: 0 1 auto; min-width: 0; margin-left: {8 if b else 4}px; font-size: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{title}</span>' if title else ''
    return f'<header data-float style="position: relative; flex: none; height: 56px; display: flex; align-items: center; padding: {pad}">{b}{t}<span style="flex: 1"></span><div style="display: flex; align-items: center; gap: 8px">{right}</div></header>'
def LPAD(h):
    h = h.replace('padding: 0 12px', 'padding: 0 28px 0 40px', 1)
    h = h.replace('margin-left: 8px; font-size: 17px; font-weight: 600;', 'margin-left: 12px; font-size: 30px; font-weight: 700; letter-spacing: -0.01em;', 1).replace('margin-left: 4px; font-size: 17px; font-weight: 600;', 'margin-left: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.01em;', 1)
    return h
def IB(label, svg, act='', href='', pressed=''):
    if href: return f'<a href="{href}" aria-label="{label}" data-tip="{label}" style="{GLASSST}">{svg}</a>'
    return f'<button type="button" aria-label="{label}" data-tip="{label}" {("onClick=\"{{" + act + "}}\"") if act else ""} {("aria-pressed=\"{{" + pressed + "}}\"") if pressed else ""} style="{GLASSST}">{svg}</button>'
TBST = f'flex: none; height: 44px; box-sizing: border-box; padding: 0 16px; border-radius: 22px; border: 0; {GLASSFX}; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 8px; white-space: nowrap'
def TB(label, act):
    return f'<button type="button" onClick="{{{{{act}}}}}" style="{TBST}">{label}</button>'
LEARNEDT = f'<button type="button" aria-pressed="{{{{learned}}}}" onClick="{{{{toggleLearned}}}}" style="{TBST}; background: {{{{learnedBg}}}}; border-color: {{{{learnedLine}}}}; color: {{{{learnedFg}}}}"><sc-if value="{{{{learned}}}}" hint-placeholder-val="{{{{false}}}}">{CHECK}</sc-if>Learned</button>'
def CLOSEB(href='', act='', label='Close'):
    return IB(label, CLOSE, act, href)
GEAR = lambda: IB('Settings', GEARI, 'openSet')
DOTS = lambda: IB('More', MORE, 'openMore')

def TITLEBAR(title, right='', back='', backlabel='Back', soft='', wrap=False):
    b = f'<a href="{back}" aria-label="{backlabel}" data-tip="{backlabel}" style="{GLASSST}; margin-left: -4px">{CHEV_L}</a>' if back else ''
    fs = 26 if soft else 24 if wrap else 28
    s = f'<span style="flex: none; font-size: {fs}px; font-weight: 700; letter-spacing: -0.01em; color: {LINE}; white-space: nowrap">{soft}</span>' if soft else ''
    return (f'<header data-float style="flex: none; min-height: 60px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 0 12px 4px 16px">{b}'
            f'<h1 data-bar-title style="margin: 0; min-width: 0; flex: {"none" if soft else "0 1 auto"}; font-size: {fs}px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; ' + ('display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-wrap: balance' if wrap else 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis') + f'">{title}</h1>{s}'
            f'<span style="flex: 1"></span><div style="flex: none; display: flex; align-items: center; gap: 8px">{right}</div></header>')
def LTITLEBAR(title, right='', back='', backact=''):
    b = (f'<a href="{back}" aria-label="Back" data-tip="Back" style="{GLASSST}">{CHEV_L}</a>' if back else
         f'<button type="button" onClick="{{{{{backact}}}}}" aria-label="Back" data-tip="Back" style="{GLASSST}; border: 0; cursor: pointer">{CHEV_L}</button>' if backact else '')
    return f'<header style="flex: none; height: 56px; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; padding: 0 28px 0 {40 if (back or backact) else 56}px">{b}<h1 style="margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.01em">{title}</h1><span style="flex: 1"></span>{right}</header>'
LPLACEBAR = lambda title, right='': f'<header style="flex: none; height: 88px; display: flex; align-items: center; gap: 8px; padding: 0 28px 0 56px"><h1 style="margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.01em">{title}</h1><span style="flex: 1"></span>{right}</header>'
def LPLACEBAR(title, count='', acts='', search=''):
    c = f'<span style="flex: none; font-size: 17px; color: {SOFT}; font-variant-numeric: tabular-nums">{count}</span>' if count else ''
    return (f'<header data-placebar style="flex: none; height: 88px; display: flex; align-items: center; gap: 12px; padding: 0 56px">'
            f'<h1 style="margin: 0; min-width: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{title}</h1>{c}<span style="flex: 1"></span>'
            f'<div style="flex: none; display: flex; align-items: center; gap: 8px">{acts}</div>{search}</header>')
KB = {'search': 'type="search" enterkeyhint="search" autocapitalize="off"',
      'title': 'type="text" autocapitalize="words" enterkeyhint="done"',
      'text': 'type="text" autocapitalize="sentences" enterkeyhint="done"',
      'name': 'type="text" autocomplete="name" autocapitalize="words"',
      'username': 'type="text" autocomplete="username" autocapitalize="off" spellcheck="false"',
      'email': 'type="email" autocomplete="email" autocapitalize="off" spellcheck="false"',
      'person': 'type="text" autocapitalize="off" spellcheck="false" enterkeyhint="done"',
      'url': 'type="url" autocapitalize="off" spellcheck="false" enterkeyhint="go"',
      'code': 'type="text" autocapitalize="characters" autocorrect="off" spellcheck="false"',
      'current-password': 'autocomplete="current-password"', 'new-password': 'autocomplete="new-password"'}
def PSEARCH(ph, val='q', act='setQ'):
    return (SEARCHBOX().replace('flex: none;', 'flex: none; width: 320px;', 1)
            + f'<input {KB["search"]} value="{{{{{val}}}}}" onInput="{{{{{act}}}}}" placeholder="{ph}" aria-label="{ph}" style="flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font: inherit; font-size: 16px; color: {INK}"></label>')
LCOL = lambda inner, w: f'<main class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 0 56px 48px; display: flex"><div style="width: min({w}px, 100%); display: flex; flex-direction: column; gap: 16px">{inner}</div></main>'
INFOI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></svg>'
def INFOB(label, act, on):
    return f'<button type="button" aria-label="{label}" data-tip="{label}" aria-expanded="{{{{{on}}}}}" onClick="{{{{{act}}}}}" style="flex: none; width: 44px; height: 44px; margin: -12px; border: 0; background: transparent; color: {SOFT}; display: flex; align-items: center; justify-content: center">{ICON(INFOI, 20)}</button>'
def INFOTIP(on, close, label, body, pos='left: 0; top: 32px'):
    return (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{{close}}}}}" style="position: fixed; inset: 0; z-index: 60"></div>'
            f'<div role="dialog" aria-label="{label}" style="position: absolute; {pos}; z-index: 61; width: 300px; max-width: calc(100vw - 32px); box-sizing: border-box; padding: 16px; border-radius: 16px; background: {SHEET}; color: {INK}; box-shadow: 0 0 0 1px {LINE}, {SHADOW}; font-size: 15px; line-height: 1.45; text-wrap: pretty; display: flex; flex-direction: column; gap: 12px">{body}</div></sc-if>')
def SUBJECT(name, sub, size=40, align='left'):
    return f'<div style="flex: none; display: flex; flex-direction: column; gap: 4px; text-align: {align}"><h1 style="margin: 0; font-size: {size}px; line-height: 1.05; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap">{name}</h1><p style="margin: 0; font-size: 15px; color: {SOFT}">{sub}</p></div>'
H2 = lambda t, right='': f'<div style="display: flex; align-items: baseline; justify-content: space-between; margin: 16px 0 -4px"><h2 style="margin: 0; font-family: {FONT}; font-size: 20px; font-weight: 700">{t}</h2>{right}</div>'
SEARCHBOX = lambda grow=False: f'<label style="{"flex: 1; min-width: 0" if grow else "flex: none"}; height: 44px; box-sizing: border-box; border-radius: 12px; background: {FILL}; display: flex; align-items: center; gap: 8px; padding: 0 12px; color: {SOFT}">{SEARCH}'
CAPS = lambda t, inset=16: f'<h3 style="margin: 0 0 0 {inset}px; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: {SOFT}">{t}</h3>'

def SEGC(lst, h=32, fs=14, fill=False):
    return f'<div role="radiogroup" style="flex: {'1' if fill else 'none'}; display: flex; gap: 2px; padding: 2px; border-radius: 12px; background: {FILL}"><sc-for list="{{{{{lst}}}}}" as="o" hint-placeholder-count="3"><button type="button" role="radio" aria-checked="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="flex: 1; min-width: 0; height: 44px; padding: 0 12px; border: 0; border-radius: 10px; background: {{{{o.bg}}}}; box-shadow: {{{{o.sh}}}}; color: {INK}; font: inherit; font-size: {fs}px; font-weight: {{{{o.fw}}}}; white-space: nowrap">{{{{o.l}}}}</button></sc-for></div>'
def CHIPS(lst, wrap=False, bleed=True):
    lay = 'flex-wrap: wrap; row-gap: 0; margin: -4px 0' if wrap else 'overflow-x: auto; margin: -4px -16px; padding: 0 16px' if bleed else 'overflow-x: auto; margin: -4px 0; padding: 0'
    return f'<div class="nos" role="radiogroup" style="flex: none; display: flex; gap: 8px; {lay}"><sc-for list="{{{{{lst}}}}}" as="p" hint-placeholder-count="4"><button type="button" onClick="{{{{p.pick}}}}" style="flex: none; min-width: 44px; height: 44px; padding: 0 16px; border: solid transparent; border-width: 4px 0; background-clip: padding-box; border-radius: 22px; background-color: {{{{p.bg}}}}; color: {{{{p.fg}}}}; font: inherit; font-size: 14px; font-weight: 600">{{{{p.l}}}}</button></sc-for></div>'
KCHIPS = CHIPS
LABELLED = lambda t, ctrl: f'<div style="display: flex; flex-direction: column; gap: 8px">{CAPS(t)}{ctrl}</div>'
WCHIPS = lambda lst: CHIPS(lst, wrap=True)
STEP_MINUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"></path></svg>'
STEP_PLUS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5v14"></path></svg>'
def STEPPER(val, dn, up, w=64, dis=False, less='Less', more='More'):
    b = lambda a, s, l: f'<button type="button" class="stp" aria-label="{l}" onClick="{{{{{a}}}}}"{f' disabled="{{{{{a}Dis}}}}"' if dis else ''} style="width: 44px; height: 44px; border: 0; background: transparent; color: {INK}; font: inherit; display: inline-flex; align-items: center; justify-content: center">{s}</button>'
    return f'<div style="flex: none; display: flex; align-items: center; border-radius: 12px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}">{b(dn, STEP_MINUS, less)}<span style="min-width: {w}px; text-align: center; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums">{{{{{val}}}}}</span>{b(up, STEP_PLUS, more)}</div>'
def TOGGLE(on, face=False):
    return f'<span {"aria-hidden=\"true\"" if face else f"role=\"switch\" aria-checked=\"{{{{{on}}}}}\""} style="flex: none; width: 51px; height: 31px; border-radius: 16px; background: {{{{{on}Bg}}}}; box-shadow: inset 0 0 0 1px rgba(51,41,33,.12); position: relative"><span style="position: absolute; top: 2px; left: {{{{{on}X}}}}px; width: 27px; height: 27px; border-radius: 14px; background: {SHEET}; box-shadow: 0 2px 4px rgba(51,41,33,.2)"></span></span>'
def GROUP(*rows, bg=FILL):
    out = []
    for i, r in enumerate(rows):
        sep = f'box-shadow: inset 0 -1px 0 {FILL};' if i < len(rows) - 1 else ''
        k = r[0]
        lab = f'<span style="flex: 1; min-width: 0; font-size: 16px">{r[1]}</span>'
        base = f'min-height: 48px; box-sizing: border-box; display: flex; align-items: center; gap: 12px; padding: 6px 12px 6px 16px; {sep}'
        if k == 'link':
            lab = f'<span style="flex: none; font-size: 16px">{r[1]}</span>'
            val = f'<span style="flex: 1; min-width: 0; font-size: 16px; color: {SOFT}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-align: right">{r[2]}</span>' if r[2] else '<span style="flex: 1"></span>'
            tgt = r[3] if len(r) > 3 else ''
            if tgt.endswith('.html') or tgt == '#':
                out.append(f'<a href="{tgt}" style="{base} color: {INK}; text-decoration: none">{lab}{val}<span style="color: {SOFT}; display: flex">{CHEV_R}</span></a>')
            else:
                out.append(f'<button type="button" {("onClick=\"{{" + tgt + "}}\"") if tgt else ""} style="{base} width: 100%; border: 0; background: transparent; color: {INK}; font: inherit; text-align: left">{lab}{val}<span style="color: {SOFT}; display: flex">{CHEV_R}</span></button>')
        elif k == 'seg': out.append(f'<div style="{base.replace("align-items: center; gap: 12px; padding: 6px 12px 6px 16px", "flex-direction: column; align-items: stretch; gap: 8px; padding: 12px 12px 12px 16px")}"><span style="font-size: 16px">{r[1]}</span>{SEGC(r[2], 44, 14)}</div>')
        elif k == 'step': out.append(f'<div style="{base}">{lab}{STEPPER(*r[2:5], dis=len(r) > 6 and r[6], **(r[7] if len(r) > 7 else {}))}</div>')
        elif k == 'segr': out.append(f'<div style="{base.replace("padding: 6px 12px 6px 16px", "padding: 4px 12px 4px 16px")}">{lab}<div style="flex: none; width: {r[3] if len(r) > 3 else 360}px">{SEGC(r[2], 44, 14)}</div></div>')
        elif k == 'toggle' and len(r) > 4: out.append(f'<button type="button" role="switch" aria-checked="{{{{{r[2]}}}}}" aria-disabled="{{{{{r[4]}Dis}}}}" data-tip="{{{{{r[4]}Why}}}}" onClick="{{{{{r[3]}}}}}" style="{base} width: 100%; border: 0; background: transparent; color: {INK}; font: inherit; text-align: left; opacity: {{{{{r[4]}Op}}}}">{lab}{TOGGLE(r[2], face=True)}</button>')
        elif k == 'toggle': out.append(f'<button type="button" role="switch" aria-checked="{{{{{r[2]}}}}}" onClick="{{{{{r[3]}}}}}" style="{base} width: 100%; border: 0; background: transparent; color: {INK}; font: inherit; text-align: left">{lab}{TOGGLE(r[2], face=True)}</button>')
        elif k == 'val': out.append(f'<div style="{base}">{lab}<span style="font-size: 16px; color: {SOFT}; font-variant-numeric: tabular-nums">{r[2]}</span></div>')
        elif k == 'action': out.append(f'<button type="button" onClick="{{{{{r[2]}}}}}" style="{base} width: 100%; border: 0; background: transparent; color: {r[3] if len(r) > 3 else LINK}; font: inherit; font-size: 16px; text-align: left">{r[1]}</button>')
        elif k == 'raw': out.append(f'<div style="{sep}">{r[1]}</div>')
    if bg == SHEET:
        return f'<div data-group style="flex: none; border-radius: 14px; background: {bg}; box-shadow: 0 0 0 1px {LINE}; overflow: hidden">{"".join(out)}</div>'
    return f'<div data-group style="flex: none; border-radius: 12px; background: {bg}; overflow: hidden">{"".join(out)}</div>'
def BTN(label, act='', href='', kind='primary', h=50, grow=True, fg=INK, attrs=''):
    h = 44 if h < 47 else 50
    bg = {'primary': ACCENT, 'quiet': FILL, 'plain': 'transparent'}[kind]
    st = f'{"flex: 1;" if grow else "flex: none;"} min-width: 0; height: {h}px; min-height: {h}px; padding: 0 20px; border: 0; border-radius: {h // 2}px; background: {bg}; color: {fg}; font: inherit; font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; white-space: nowrap'
    return f'<a href="{href}" style="{st}">{label}</a>' if href else f'<button {attrs}type="button" {("onClick=\"{{" + act + "}}\"") if act else ""} style="{st}">{label}</button>'
def PLAYBTN(size=52, glyph=(22, 20)):
    return f'<button type="button" aria-label="{{{{playLabel}}}}" aria-pressed="{{{{playing}}}}" onClick="{{{{togglePlay}}}}" style="flex: none; width: {size}px; height: {size}px; border: 0; border-radius: {size // 2}px; background: {ACCENT}; color: {INK}; display: flex; align-items: center; justify-content: center"><sc-if value="{{{{playing}}}}" hint-placeholder-val="{{{{false}}}}">{STOP.replace('"20"', f'"{glyph[1]}"')}</sc-if><sc-if value="{{{{notPlaying}}}}" hint-placeholder-val="{{{{true}}}}">{PLAY.replace('"22"', f'"{glyph[0]}"')}</sc-if></button>'
def DOCK(inner, bottom=34, pad=8, w=None):
    place = 'left: 16px; right: 16px;' if w is None else 'left: 50%; transform: translateX(-50%);' + ('' if w == 'auto' else f' width: {w}px;')
    return f'<div role="toolbar" style="position: absolute; {place} {bottom if isinstance(bottom, str) else f'bottom: {bottom}px'}; z-index: 40; height: 68px; box-sizing: border-box; padding: 0 {pad}px; border-radius: 34px; background: {GLASS}; backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 0 0 1px {LINE}, {FLOAT}; display: flex; align-items: center; gap: 8px">{inner}</div>'
def DOCK_L(inner, w=560):
    return f'<div style="flex: none; display: flex; justify-content: center"><div role="toolbar" style="width: {w}px; height: 68px; box-sizing: border-box; padding: 0 8px; border-radius: 34px; background: {GLASS}; backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 0 0 1px {LINE}, {FLOAT}; display: flex; align-items: center; gap: 8px">{inner}</div></div>'
def CARD(inner, pad='16px', extra=''):
    return f'<div style="border-radius: 14px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}; padding: {pad}; {extra}">{inner}</div>'
def OCTGRID(lst, label='Root'):
    half = lambda k, extra='': (f'<button type="button" role="radio" aria-checked="{{{{c.{k}.on}}}}" onClick="{{{{c.{k}.pick}}}}" '
                                f'style="flex: 1; min-width: 0; padding: 0; border: 0;{extra} background: {{{{c.{k}.bg}}}}; color: {{{{c.{k}.fg}}}}; font: inherit; font-size: {{{{c.fs}}}}px; font-weight: 600; white-space: nowrap">{{{{c.{k}.l}}}}</button>')
    return (f'<div role="radiogroup" aria-label="{label}" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px">'
            f'<sc-for list="{{{{{lst}}}}}" as="c" hint-placeholder-count="12"><div style="display: flex; min-height: 52px; box-sizing: border-box; overflow: hidden; border-radius: 12px; border: 1px solid {{{{c.cbd}}}}; background: {{{{c.cbg}}}}">'
            + half('a') + f'<sc-if value="{{{{c.split}}}}" hint-placeholder-val="{{{{false}}}}">' + half('b', ' border-left: 1px solid rgba(255,255,255,.25);') + '</sc-if></div></sc-for></div>')
def LISTPICK(lst, label):
    return (f'<div role="listbox" aria-label="{label}" style="display: flex; flex-direction: column; gap: 2px">'
            f'<sc-for list="{{{{{lst}}}}}" as="o" hint-placeholder-count="6"><div role="option" aria-selected="{{{{o.on}}}}" tabindex="0" onClick="{{{{o.pick}}}}" '
            f'style="min-height: 44px; box-sizing: border-box; padding: 0 12px; border-radius: 12px; display: flex; align-items: center; gap: 12px; font-size: 16px; color: {INK}; cursor: default">'
            f'<span style="flex: 1; min-width: 0">{{{{o.l}}}}</span><sc-if value="{{{{o.on}}}}" hint-placeholder-val="{{{{false}}}}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#332921" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></sc-if></div></sc-for></div>')
def ROOTGRID(lst='roots'):
    def track(half):
        return (f'<div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 2px; padding: 3px; border-radius: 14px; background: {FILL}">'
                f'<sc-for list="{{{{{lst}.{half}}}}}" as="r" hint-placeholder-count="6"><button type="button" role="radio" aria-checked="{{{{r.on}}}}" onClick="{{{{r.pick}}}}" '
                f'style="height: 44px; min-width: 0; padding: 0; border: 0; border-radius: 10px; background: {{{{r.bg}}}}; box-shadow: {{{{r.sh}}}}; color: {INK}; font: inherit; font-size: 17px; font-weight: {{{{r.fw}}}}">{{{{r.l}}}}</button></sc-for></div>')
    return f'<div role="radiogroup" aria-label="Root" style="display: flex; flex-direction: column; gap: 8px">{track("a")}{track("b")}</div>'
def _BSHEET(cond, title, body, done='Done', close='closeSheet', head=None):
    return f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><style>[role=dialog].nos > * {{ flex-shrink: 0 }}</style><div onClick="{{{{{close}}}}}" style="position: absolute; inset: 0; z-index: 60; background: rgba(51,41,33,.32)"></div><section role="dialog" aria-modal="true" aria-label="{title}" style="position: absolute; left: 0; right: 0; bottom: 0; z-index: 61; max-height: 86%; box-sizing: border-box; overflow-y: auto; border-radius: 22px 22px 0 0; background: {PAGE}; padding: 6px 16px 40px; display: flex; flex-direction: column; gap: 16px" class="nos"><div style="align-self: center; width: 36px; height: 5px; border-radius: 3px; background: {LINE}"></div><div style="position: relative; display: flex; align-items: center; justify-content: center; min-height: 36px"><h2 style="margin: 0; font-size: 17px; font-weight: 600">{head or title}</h2><button type="button" onClick="{{{{{close}}}}}" style="position: absolute; right: 0; height: 44px; padding: 0 4px; border: 0; background: transparent; color: {LINK}; font: inherit; font-size: 17px; font-weight: 600">{done}</button></div>{body}</section></sc-if>'
def BSHEET(cond, title, body, done='Done', tall=False, back='', maxh='', close='closeSheet', head=None, minh='', foot=None, z=60):
    t = _BSHEET(cond, title, body, done or '', close, head)
    shown = head or title
    if back:
        for tag in ('h2 style="margin: 0; font-size: 17px; font-weight: 600"', 'span style="font-size: 17px; font-weight: 600"'):
            mark = f'<{tag}>{shown}</'
            if mark in t:
                t = t.replace(mark, f'<span style="position: absolute; left: 0; display: flex">{back}</span>' + mark, 1)
                break
    if maxh:
        t = t.replace('max-height: 86%', 'max-height: ' + maxh, 1)
    if tall:
        t = t.replace('max-height: 86%;', 'height: 86%;', 1)
    if minh:
        t = t.replace('z-index: 61;', f'z-index: 61; min-height: min({minh}, 86%);', 1)
    if foot:
        bottom, pad, strip = foot
        t = t.replace('<section role="dialog"', f'<div onClick="{{{{{close}}}}}" style="position: absolute; left: 0; right: 0; bottom: 0; height: {strip}; z-index: 60; background: rgba(51,41,33,.32)"></div><section role="dialog"', 1)
        t = (t.replace('position: absolute; inset: 0; z-index: 60;', f'position: absolute; inset: 0 0 {bottom}; z-index: 60;', 1)
              .replace('position: absolute; left: 0; right: 0; bottom: 0; z-index: 61;', f'position: absolute; left: 0; right: 0; bottom: {bottom}; z-index: 61;', 1)
              .replace('padding: 6px 16px 40px;', f'padding: 6px 16px {pad};', 1)
              .replace('max-height: 86%', f'max-height: min(86%, calc(100% - {bottom} - 218px))', 1))
    if z != 60:
        t = t.replace('z-index: 61;', f'z-index: {z + 1};').replace('z-index: 60;', f'z-index: {z};')
    return re.sub(r'<button[^>]*>' + '</button>', '', t, count=1) if done is None else t
_WXI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>'
def THINGWIN(lap, on, close, title, body, back='', pad='32', shown='true', side=248):
    if not lap:
        return (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{{shown}}}}}"><div onClick="{{{{{close}}}}}" style="position: absolute; inset: 0; z-index: 60; background: rgba(51,41,33,.32)"></div>'
                f'<section role="dialog" aria-modal="true" aria-label="{title}" style="position: absolute; left: 0; right: 0; bottom: 0; z-index: 61; height: 86%; box-sizing: border-box; border-radius: 22px 22px 0 0; background: {PAGE}; display: flex; flex-direction: column">'
                f'<div style="flex: none; padding: 6px 16px 8px; display: flex; flex-direction: column; gap: 10px"><div style="align-self: center; width: 36px; height: 5px; border-radius: 3px; background: {LINE}"></div>'
                f'<div style="display: grid; grid-template-columns: minmax(56px, 1fr) auto minmax(56px, 1fr); align-items: center; min-height: 44px"><div>{back}</div><span style="font-size: 17px; font-weight: 600">{title}</span><button type="button" onClick="{{{{{close}}}}}" style="justify-self: end; height: 44px; padding: 0 4px; border: 0; background: transparent; color: {LINK}; font: inherit; font-size: 17px; font-weight: 600">Done</button></div></div>'
                f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 4px 16px 40px; display: flex; flex-direction: column; gap: 16px">{body}</div></section></sc-if>')
    return (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{{shown}}}}}"><div onClick="{{{{{close}}}}}" style="position: absolute; top: 0; bottom: 0; left: -{side}px; right: 0; z-index: 60; background: rgba(51, 41, 33, 0.32)"></div>'
            f'<div role="dialog" aria-modal="true" aria-label="{title}" style="position: absolute; z-index: 61; left: 50%; top: 50%; transform: translate(calc(-50% - {side // 2}px), -50%); width: 720px; height: min(720px, calc(100% - 96px)); border-radius: 22px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}, 0 24px 64px rgba(51, 41, 33, 0.28); display: flex; flex-direction: column; overflow: hidden">'
            f'<header style="flex: none; height: 56px; display: flex; align-items: center; gap: 4px; padding: 0 8px 0 {pad}px; box-shadow: inset 0 -1px 0 {LINE}">{back}<h1 style="flex: 1; margin: 0; font-size: 17px; font-weight: 600">{title}</h1>'
            f'<button type="button" onClick="{{{{{close}}}}}" aria-label="Close" data-tip="Close" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; display: flex; align-items: center; justify-content: center; color: {INK}">{_WXI}</button></header>'
            f'<main class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 20px 32px 32px; display: flex; flex-direction: column; gap: 16px">{body}</main></div></sc-if>')
MENUSEP = f'<div role="separator" style="height: 1px; margin: 6px 12px; background: {LINE}"></div>'
def ROWMENU(cond, label, items, posvar='menuPos', w=240, close='closeSheet'):
    out, seen_red = [], False
    for t in items:
        kind, l = t[0], t[1]
        if kind == 'sep':
            out.append(MENUSEP)
            continue
        if kind == 'html':
            out.append(l)
            continue
        col = t[3] if kind == 'action' and len(t) > 3 and t[3] else INK
        if col == RED and not seen_red and out:
            out.append(MENUSEP)
            seen_red = seen_red or col == RED
        st = f'width: 100%; height: 44px; box-sizing: border-box; border: 0; border-radius: 10px; background: transparent; padding: 0 12px; display: flex; align-items: center; color: {col}; font: inherit; font-size: 16px; text-align: left; text-decoration: none'
        out.append(f'<a role="menuitem" href="{t[3]}" style="{st}">{l}</a>' if kind == 'link' else f'<button type="button" role="menuitem" onClick="{{{{{t[2]}}}}}" style="{st}">{l}</button>')
    return MENUSHELL(cond, label, ''.join(out), posvar, w, close)
SELMENU = lambda: ROWMENU('selOn', 'Select', [('action', 'All of the staff', 'selAll'), ('action', 'More', 'selMore'), ('sep', ''), ('action', 'Top note', 'selTop'), ('action', 'Bottom note', 'selBottom'), ('sep', ''), ('action', 'Voice 1', 'selV1'), ('action', 'Voice 2', 'selV2'), ('sep', ''), ('action', 'Dynamics only', 'selDyn'), ('action', 'Slurs only', 'selSlur'), ('action', 'Articulations only', 'selArtic'), ('action', 'Text only', 'selText'), ('action', 'Pedal only', 'selPed')], 'selPos', 220)
def MENUSHELL(cond, label, body, posvar='menuPos', w=240, close='closeSheet'):
    return (f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{{close}}}}}" style="position: absolute; inset: 0; z-index: 60"></div>'
            f'<div role="menu" aria-label="{label}" style="position: absolute; {{{{{posvar}}}}}; z-index: 61; width: {w}px; box-sizing: border-box; padding: 6px; border-radius: 16px; {GLASSMENUFX}; display: flex; flex-direction: column; transform-origin: top right">{body}</div></sc-if>')
def POPOVER(cond, title, body, pos='right: 40px; top: 64px', w=380, back='', h='', head=None):
    m = re.search(r'(?:top|bottom): (\d+)px', pos)
    mh = min(760, 904 - int(m.group(1)) - 16) if m else 760
    out = (f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><style>[role=dialog].nos > * {{ flex-shrink: 0 }}</style><div onClick="{{{{closeSheet}}}}" style="position: absolute; inset: 0; z-index: 60"></div><div role="dialog" aria-label="{title}" style="position: absolute; {pos}; z-index: 61; width: {w}px; {('height: ' + h) if h else f'max-height: {mh}px'}; overflow-y: auto; box-sizing: border-box; border-radius: 16px; background: {PAGE}; padding: 16px 16px; box-shadow: 0 0 0 1px {LINE}, {SHADOW}; display: flex; flex-direction: column; gap: 12px" class="nos"><h2 style="margin: 0; font-size: 17px; font-weight: 600">{head or title}</h2>{body}</div></sc-if>')
    return out.replace(f'<h2 style="margin: 0; font-size: 17px; font-weight: 600">{head or title}</h2>', f'<div style="position: relative; display: flex; align-items: center; justify-content: center; min-height: 44px">{back}<h2 style="margin: 0; font-size: 17px; font-weight: 600">{head or title}</h2></div>', 1) if back else out


def ADDKEYS(script, keys, before=''):
    at = '    return { ...common(st, set),'
    if at not in script: raise ValueError('ADDKEYS: the script has no ' + at.strip())
    return script.replace(at, before + at + ' ' + keys, 1)

def js(body):
    return 'class Component extends DCLogic {\n  renderVals() {\n    const st = this.state || {}; const set = (o) => this.setState(o && "toastT" in o ? { ...o, toastS: "sheet" in o ? o.sheet : ((this.state || {}).sheet ?? null) } : o);\n' + R41PRE + '\n' + body + '\n  }\n}\n'

def detail(stem, title, script, phone_body, laptop_main, laptop_aside, sheets_phone='', pops_laptop='', section='Practice'):
    phone(stem, title + ', phone', phone_body, script, sheets_phone)
    laptop(stem + 'Laptop' if stem != 'Main' else 'Laptop', title + ', laptop', laptop_main, laptop_aside, script, pops_laptop, section)
EDITR = lambda: TB('{{pubL}}', 'publishNow') + TB('Done', 'done')
def LTOP(back='', right='', title=''):
    return LPAD(TOP(back, title, right))

exec(open(CANVAS + '/calm_parts.py').read())
PEACH, SKY, SAGE, HONEY, LILAC = '#F3D2C8', '#D3E5F2', '#DCE9D6', '#F6E7C8', '#E4DCF1'
_TI = 'viewBox="0 0 24 24" width="25" height="25" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
_BG = '#FBF8F4'
TAB_ICONS = {
    'Learn': '<path fill="currentColor" d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"></path><path fill="none" d="M22 10v6"></path><path fill="currentColor" d="M6 12.9V16a6 3 0 0 0 12 0v-3.1l-4.4 2a3.8 3.8 0 0 1-3.2 0z" stroke="none"></path>',
    'Songs': '<path fill="none" stroke-width="2" d="M9 18V5l12-2v13"></path><circle fill="currentColor" cx="6" cy="18" r="3"></circle><circle fill="currentColor" cx="18" cy="16" r="3"></circle>',
    'Practice': f'<path fill="currentColor" d="M9.17 5.01a3 3 0 0 1 5.66 0L19.58 19.7A1 1 0 0 1 18.62 21H5.37a1 1 0 0 1-.95-1.3z"></path><path fill="none" stroke="{_BG}" stroke-width="1.7" d="M12 17 15.5 13.5"></path><path fill="none" stroke-width="1.7" d="m15.5 13.5 3.1-3.1"></path><circle fill="currentColor" cx="20" cy="9" r="2.1" stroke="none"></circle><path fill="none" stroke="{_BG}" stroke-width="1.6" d="M8.2 18h7.6"></path>',
    'Profile': '<circle fill="currentColor" cx="12" cy="8" r="5" stroke="none"></circle><path fill="currentColor" stroke="none" d="M3.5 21a8.5 7.5 0 0 1 17 0z"></path>',
}
def TABBAR(cur):
    items = [('Learn', 'Learn.dc.html'), ('Songs', 'Songs.dc.html'), ('Practice', 'Main.dc.html'), ('Profile', 'Profile.dc.html')]
    def one(l, h):
        on = l == cur
        svg = f'<svg {_TI}>{TAB_ICONS[l]}</svg>'
        return (f'<a href="{h}" {("aria-current=\"page\"") if on else ""} style="flex: 1 1 0; min-width: 0; height: 52px; border-radius: 26px; '
                f'display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; text-decoration: none; '
                f'color: {INK if on else "#685E56"}; background: {FILL if on else "transparent"}">{svg}'
                f'<span style="font-size: 12px; font-weight: {700 if on else 500}; line-height: 1">{l}</span></a>')
    a = ''.join(one(l, h) for l, h in items)
    edge = ''
    short = ('<style data-tabshort>[data-menuroot] { container-type: size } @container (max-height: 520px) { nav[aria-label="Main"] { left: 50% !important; right: auto !important; '
             'translate: -50% 0; width: 440px; height: 52px !important; bottom: 24px !important } nav[aria-label="Main"] > a { flex-direction: row !important; height: 40px !important; gap: 6px !important } '
             'button[aria-label="New"][aria-haspopup] { bottom: 22px !important } ul[role="menu"][aria-label="New"] { bottom: 94px !important } }</style>')
    return edge + short + f'<nav aria-label="Main" style="position: absolute; left: 16px; right: 16px; bottom: 30px; z-index: 40; height: 64px; box-sizing: border-box; padding: 6px; border-radius: 32px; background: {GLASS}; backdrop-filter: blur(24px) saturate(1.8); box-shadow: 0 0 0 1px {LINE}, {FLOAT}; display: flex; gap: 2px">{a}</nav>'

def pic(kind, s=44):
    bg = {'cards': LILAC, 'keys': PEACH, 'staff': SKY, 'arc': SAGE, 'roman': HONEY, 'roll': LILAC, 'chips': HONEY, 'drill': SAGE, 'quiz': PEACH, 'metro': FILL, 'needle': FILL, 'lens': FILL, 'circle': FILL, 'chart': HONEY, 'swing': SKY, 'sixdim': LILAC}[kind]
    g = {
      'cards': f'<rect x="9" y="9" width="20" height="26" rx="4" transform="rotate(-12 19 22)" fill="#FEFDFB" opacity=".7"></rect><rect x="16" y="10" width="20" height="26" rx="4" fill="#FEFDFB" stroke="{INK}" stroke-width=".8"></rect><text x="26" y="27" text-anchor="middle" font-family="Georgia, serif" font-size="10" font-weight="700" fill="{INK}">G7</text>',
      'keys': ''.join(f'<rect x="{6+i*5}" y="12" width="4.6" height="20" rx="1" fill="{"#E19E8C" if i in (1,3,5) else "#FEFDFB"}"></rect>' for i in range(7)) + ''.join(f'<rect x="{9.5+i*5}" y="12" width="3" height="12" fill="{INK}"></rect>' for i in (0,1,3,4,5)),
      'staff': ''.join(f'<path d="M6 {14+i*4}H38" stroke="{INK}" stroke-width=".7"></path>' for i in range(5)) + ''.join(f'<ellipse cx="{11+i*5}" cy="{32-i*2.2}" rx="2.2" ry="1.7" fill="{INK}"></ellipse>' for i in range(6)),
      'arc': f'<ellipse cx="13" cy="30" rx="3" ry="2.3" fill="{INK}"></ellipse><ellipse cx="31" cy="18" rx="3" ry="2.3" fill="{INK}"></ellipse><path d="M14 26Q22 6 30 14" fill="none" stroke="{INK}" stroke-width="1.4"></path>',
      'roman': f'<text x="22" y="27" text-anchor="middle" font-size="10.5" font-weight="700" word-spacing="2.5" fill="{INK}">I IV V</text>',
      'roll': ''.join(f'<rect x="{6+i*8}" y="{28 - (i%2)*8}" width="6" height="3.5" rx="1.5" fill="{INK}"></rect>' for i in range(4)) + f'<rect x="6" y="34" width="30" height="3.5" rx="1.5" fill="#8C7AB8"></rect>',
      'chips': ''.join(f'<rect x="{5+i*12}" y="15" width="10" height="14" rx="3" fill="#FEFDFB"></rect><text x="{10+i*12}" y="25.5" text-anchor="middle" font-size="7" font-weight="700" fill="{INK}">{c}</text>' for i, c in enumerate('CGF')),
      'drill': ''.join(f'<ellipse cx="{8+i*4.4}" cy="{30-[0,2,3,4,5,4,3,2][i]*2.4}" rx="1.8" ry="1.4" fill="{INK}"></ellipse>' for i in range(8)) + f'<path d="M9.6 30V17M40 30V17" stroke="{INK}" stroke-width=".6"></path>',
      'quiz': f'<text x="22" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="{INK}">Dm?</text>',
      'metro': f'<path d="M15 34 19 10h6l4 24z" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"></path><path d="M22 28 29 13" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"></path>',
      'needle': f'<path d="M9 30A14 14 0 0 1 35 30" fill="none" stroke="{INK}" stroke-width="1.4"></path><path d="M22 31 25 15" stroke="#C26A2E" stroke-width="2" stroke-linecap="round"></path><circle cx="22" cy="31" r="2" fill="{INK}"></circle>',
      'lens': ''.join(f'<rect x="{7+i*5}" y="20" width="4.6" height="16" rx="1" fill="#FEFDFB"></rect>' for i in range(6)) + f'<circle cx="25" cy="17" r="7" fill="none" stroke="{INK}" stroke-width="1.6"></circle><path d="m30 22 5 5" stroke="{INK}" stroke-width="1.8" stroke-linecap="round"></path>',
      'circle': f'<circle cx="22" cy="22" r="14" fill="#FEFDFB" stroke="{INK}" stroke-width="1.2"></circle><circle cx="22" cy="22" r="7" fill="none" stroke="{INK}" stroke-width=".8"></circle><path d="M22 8 29 9.9 22 15z" fill="{ACCENT}" stroke="{INK}" stroke-width=".6"></path>',
      'swing': ''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.6" ry="2" transform="rotate(-20 {x} {y})" fill="{INK}"></ellipse><path d="M{x+2.4} {y}V{y-13}" stroke="{INK}" stroke-width="1"></path>' for x, y in ((9, 31), (17, 28), (27, 31), (35, 26))) + f'<path d="M11.4 18H19.4M29.4 18H37.4" stroke="{INK}" stroke-width="2.2"></path><text x="22" y="40.5" text-anchor="middle" font-size="6.5" font-weight="700" fill="{INK}">3</text>',
      'sixdim': f'<text x="22" y="28.5" text-anchor="middle" font-size="15" font-weight="700" fill="{INK}">6°</text>',
      'chart': ''.join(f'<rect x="{6+(i%3)*11}" y="{12+(i//3)*11}" width="10" height="10" rx="2" fill="#FEFDFB"></rect>' for i in range(6)),
    }[kind]
    return f'<svg viewBox="0 0 44 44" width="{s}" height="{s}" aria-hidden="true" style="flex: none; border-radius: {s*0.23:.0f}px; background: {bg}">{g}</svg>'

def _track(lst, n, label):
    return (f'<div role="radiogroup" aria-label="{label}" style="display: grid; grid-template-columns: repeat({n}, minmax(0, 1fr)); gap: 2px; padding: 3px; border-radius: 14px; background: {FILL}"><sc-for list="{{{{roots.{lst}}}}}" as="r" hint-placeholder-count="{n}"><button type="button" role="radio" aria-checked="{{{{r.on}}}}" aria-label="{{{{r.aria}}}}" onClick="{{{{r.pick}}}}" style="height: 48px; min-width: 0; padding: 0; border: 0; border-radius: 11px; background: {{{{r.bg}}}}; box-shadow: {{{{r.sh}}}}; color: {INK}; font: inherit; font-size: 19px; font-weight: {{{{r.fw}}}}">{{{{r.l}}}}</button></sc-for></div>')
HINT = (f'<sc-if value="{{{{rootHint.on}}}}" hint-placeholder-val="{{{{true}}}}"><div aria-hidden="true" style="position: relative; height: 34px; margin-top: -4px">'
        f'<span style="position: absolute; top: 0; {{{{rootHint.tip}}}}; width: 12px; height: 12px; background: {INK}; transform: translateY(2px) rotate(45deg); border-radius: 2px"></span>'
        f'<span style="position: absolute; top: 6px; {{{{rootHint.box}}}}; height: 26px; padding: 0 12px; border-radius: 13px; background: {INK}; color: #FEFDFB; font-size: 13px; font-weight: 600; line-height: 26px; white-space: nowrap">{{{{rootHint.t}}}}</span></div></sc-if>')
NOTEPICK = '<div style="display: flex; flex-direction: column; gap: 4px">' + _track('a', 7, 'Root') + HINT + '</div>'

_LI = lambda d: f'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
NEWICON = {
  'New song': _LI('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  'Record': _LI('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>'),
  'New folder': _LI('<path d="M12 10v6M9 13h6"/><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>'),
  'Import': _LI('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 12v6M15 15l-3-3-3 3"/>'),
  'New playlist': _LI('<path d="M11 12H3"/><path d="M16 6H3"/><path d="M16 18H3"/><path d="M18 9v6"/><path d="M21 12h-6"/>'),
  'New group': _LI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  'New lesson': _LI('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
  'New course': _LI('<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>'),
}
_NEWPLUS = _LI('<path d="M5 12h14M12 5v14"/>').replace('width="20" height="20"', 'width="26" height="26"')
_NEWX = _LI('<path d="M18 6 6 18M6 6l12 12"/>').replace('width="20" height="20"', 'width="24" height="24"')
def _newitem(label, go):
    face = (f'<span style="flex: none; width: 36px; height: 36px; border-radius: 10px; background: {FILL}; display: flex; align-items: center; justify-content: center">{NEWICON.get(label, _NEWPLUS.replace("26", "20"))}</span>{label}')
    st = f'width: 100%; min-height: 48px; box-sizing: border-box; padding: 0 16px 0 8px; border: 0; border-radius: 10px; background: transparent; display: flex; align-items: center; gap: 12px; font: inherit; font-size: 16px; font-weight: 500; color: {INK}; text-align: left; text-decoration: none'
    if go.endswith('.dc.html') or go == '#':
        return f'<li><a role="menuitem" href="{go}" style="{st}">{face}</a></li>'
    return f'<li><button type="button" role="menuitem" onClick="{{{{{go}}}}}" style="{st}">{face}</button></li>'
def NEWDIAL(items, bottom, on='dialOn', off='noDial', toggle='openDial', close='closeSheet', bg=None, ring=''):
    card = (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{{close}}}}}" style="position: absolute; inset: 0; z-index: 29; background: rgba(247,243,238,.6)"></div>'
            f'<ul role="menu" aria-label="New" style="position: absolute; right: 16px; bottom: {bottom + 72}px; transform-origin: bottom right; z-index: 31; min-width: 200px; margin: 0; box-sizing: border-box; list-style: none; display: flex; flex-direction: column; gap: 2px; padding: 6px; border-radius: 16px; {GLASSFX}">'
            + ''.join(_newitem(l, g) for l, g in items) + '</ul></sc-if>')
    return card + (f'<button type="button" aria-label="New" data-tip="New" aria-haspopup="menu" aria-expanded="{{{{{on}}}}}" onClick="{{{{{toggle}}}}}" style="position: absolute; right: 16px; bottom: {bottom}px; z-index: 31; width: 56px; height: 56px; border: 0; border-radius: 28px; background: {bg or ACCENT}; color: {INK}; box-shadow: {FLOAT}{ring}; display: flex; align-items: center; justify-content: center">'
                   f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}">{_NEWX}</sc-if><sc-if value="{{{{{off}}}}}" hint-placeholder-val="{{{{true}}}}">{_NEWPLUS}</sc-if></button>')
def NEWFAB(label, act, bottom):
    return (f'<button type="button" aria-label="{label}" data-tip="{label}" onClick="{{{{{act}}}}}" style="position: absolute; right: 16px; bottom: {bottom}px; z-index: 31; width: 56px; height: 56px; border: 0; border-radius: 28px; background: {ACCENT}; color: {INK}; box-shadow: {FLOAT}; display: flex; align-items: center; justify-content: center">{_NEWPLUS}</button>')
def NEWMENU(items):
    return f'<ul role="menu" aria-label="New" style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px">' + ''.join(_newitem(l, g) for l, g in items) + '</ul>'
def SHOWSTATES(lst='states'):
    return f'<div aria-label="Canvas: show a state" style="display: none"><sc-for list="{{{{{lst}}}}}" as="p" hint-placeholder-count="3"><button type="button" onClick="{{{{p.pick}}}}" style="background: {{{{p.bg}}}}">{{{{p.l}}}}</button></sc-for></div>'

_EI = lambda d: f'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
EMPTYICON = {
    '⌁': _EI('<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M2 8.82a15 15 0 0 1 4.17-2.65"/><path d="M10.66 5c4.01-.36 8.14.9 11.34 3.76"/><path d="M16.85 11.25a10 10 0 0 1 2.22 1.68"/><path d="M5 13a10 10 0 0 1 5.24-2.76"/><path d="m2 2 20 20"/>'),
    '!': _EI('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
    '♪': _EI('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    '?': _EI('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'),
    '◎': _EI('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    '⌫': _EI('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
    '✎': _EI('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>'),
    '…': _EI('<path d="M21 12a9 9 0 1 1-6.219-8.56"/>'),
    '⌕': _EI('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>'),
}
EMPTY_T = lambda t: t[:-1] if t.endswith('.') and not t.endswith('..') else t
SPIN_STYLE = '<style>@keyframes pt-spin { to { rotate: 360deg } } @media (prefers-reduced-motion: reduce) { [data-spin] { animation: none !important } }</style>'

def WAIT_SPIN(size=16, color='currentColor'):
    return (f'{SPIN_STYLE}<svg data-spin aria-hidden="true" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex: none; animation: pt-spin 0.8s linear infinite">'
            '<path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>')

def MARK(busy, idle, color):
    return (f'<span aria-hidden="true" style="flex: none; width: 16px; height: 16px; display: flex; align-items: center; justify-content: center">'
            f'<sc-if value="{{{{{busy}}}}}" hint-placeholder-val="{{{{false}}}}">{WAIT_SPIN(16, SOFT)}</sc-if>'
            f'<sc-if value="{{{{{idle}}}}}" hint-placeholder-val="{{{{true}}}}"><span style="width: 8px; height: 8px; border-radius: 4px; background: {color}"></span></sc-if></span>')

def EMPTY(cond, icon, t, b, btns=''):
    acts = f'<div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 8px">{btns}</div>' if btns else ''
    return (f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><div style="display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 56px 20px; text-align: center">'
            f'<span style="width: 72px; height: 72px; border-radius: 18px; background: {HONEY}; color: {INK}; display: flex; align-items: center; justify-content: center">{WAIT_SPIN(26) if icon == '…' else EMPTYICON.get(icon, icon)}</span>'
            f'<span style="font-size: 18px; font-weight: 700; text-wrap: balance">{EMPTY_T(t)}</span><span style="font-size: 15px; line-height: 1.45; color: {SOFT}; max-width: 340px; text-wrap: pretty">{b}</span>{acts}</div></sc-if>')

def TOAST(bottom, undo='undo', z=50, laptop=False, always=False, hint='false', on='toastOn', left='50%', retry=None):
    pos = (f'left: {left}; transform: translateX(-50%); width: 460px; bottom: {bottom}px' if laptop
           else f'left: 16px; right: 16px; bottom: {bottom}px')
    btn = (f'<button type="button" onClick="{{{{{undo}}}}}" style="height: 44px; padding: 0 12px; border: 0; '
           f'background: transparent; color: {ACCENT}; font: inherit; font-size: 15px; font-weight: 700">Undo</button>')
    if not always:
        btn = f'<sc-if value="{{{{toastUndo}}}}" hint-placeholder-val="{{{{{hint}}}}}">{btn}</sc-if>'
    if retry:
        btn += (f'<sc-if value="{{{{toastRetry}}}}" hint-placeholder-val="{{{{false}}}}"><button type="button" onClick="{{{{{retry}}}}}" '
                f'style="height: 44px; padding: 0 12px; border: 0; background: transparent; color: {ACCENT}; font: inherit; '
                f'font-size: 15px; font-weight: 700; white-space: nowrap">Try again</button></sc-if>')
    return (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}"><div role="status" style="position: absolute; '
            f'{pos}; z-index: {z}; min-height: 52px; box-sizing: border-box; border-radius: 14px; background: {INK}; '
            f'color: {SHEET}; display: flex; align-items: center; gap: 8px; padding: 4px 4px 4px 16px; font-size: 15px">'
            f'<span style="flex: 1; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden">{{{{toastT}}}}</span>{btn}</div></sc-if>')

DIALOGBOX = lambda inner, w=372, close='closeSheet', label='': (f'<div onClick="{{{{{close}}}}}" style="position: absolute; inset: 0; z-index: 70; background: rgba(51,41,33,.32)"></div><div role="dialog" aria-modal="true"' + (f' aria-label="{label}"' if label else '') + f' style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 71; width: {w}px; max-width: calc(100% - 48px); box-sizing: border-box; border-radius: 22px; background: {PAGE}; padding: 20px; box-shadow: 0 0 0 1px {LINE}, {SHADOW}; display: flex; flex-direction: column; gap: 12px">{inner}</div>')
def ASK(cond, t, b, ok, go, danger=True, cancel='closeSheet', keep='Cancel', field='', ok_bg=None, ok_ink='#FFFFFF', ok_attrs=''):
    bg = ok_bg or ('#B3261E' if danger else INK)
    return (f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{{cancel}}}}}" style="position: absolute; inset: 0; z-index: 70; background: rgba(51,41,33,.32)"></div><div role="alertdialog" aria-label="{t}" style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 71; width: 372px; max-width: calc(100% - 48px); box-sizing: border-box; border-radius: 22px; background: {PAGE}; padding: 20px; box-shadow: 0 0 0 1px {LINE}, {SHADOW}; display: flex; flex-direction: column; gap: 8px">'
            f'<span style="font-size: 18px; font-weight: 700; text-wrap: balance">{t}</span><span style="font-size: 15px; line-height: 1.45; color: {SOFT}">{b}</span>{field}<div style="display: flex; gap: 8px; margin-top: 8px"><button type="button" onClick="{{{{{cancel}}}}}" style="flex: 1; height: 44px; border: 0; border-radius: 22px; background: {FILL}; color: {INK}; font: inherit; font-size: 16px; font-weight: 700">{keep}</button>'
            f'<button type="button" onClick="{{{{{go}}}}}"{ok_attrs} style="flex: 1; height: 44px; border: 0; border-radius: 22px; background: {bg}; color: {ok_ink}; font: inherit; font-size: 16px; font-weight: 700; white-space: nowrap">{ok}</button></div></div></sc-if>')
PREVPILL = lambda pos, on='prevOn', ex='exitPrev': (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}"><div role="status" style="position: absolute; {pos}; z-index: 55; height: 52px; box-sizing: border-box; padding: 0 4px 0 18px; border-radius: 26px; background: {INK}; color: {SHEET}; display: flex; align-items: center; gap: 12px; white-space: nowrap; font-size: 15px; font-weight: 600; box-shadow: {SHADOW}">'
                        f'Previewing as learner<button type="button" onClick="{{{{{ex}}}}}" style="height: 44px; padding: 0 16px; border: 0; border-radius: 22px; background: {ACCENT}; color: {INK}; font: inherit; font-size: 15px; font-weight: 700">Exit</button></div></sc-if>')

KBPAGE_CSS = '''<style data-kbpage>[data-menuroot] { container-type: size } @container (max-height: 520px) { .kbpage { overflow-y: auto } .kbpage > main { flex: none !important; overflow: visible !important } }</style>'''
KBPAGE_OPEN = '<div class="kbpage" style="flex: 1; min-height: 0; display: flex; flex-direction: column">'

LINKI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg>'

PG_W, PG_H, PG_M, PG_K = 794, 1123, 65, 26.5 / 32
SECNAME = lambda: f'<button type="button" aria-label="Section: Verse" aria-haspopup="menu" data-tip="Section" onClick="{{{{openSec}}}}" style="position: relative; border: 0; padding: 18px 10px; margin: -18px -10px; background: transparent; font: inherit; color: inherit; cursor: pointer">Verse</button>'
LINELABEL = lambda px, margin, edit=False: (f'<div style="margin: {margin}; font-family: {SERIF}; font-size: {px}px; font-weight: 700; color: {INK}">{SECNAME() if edit else "Verse"} <span style="font-weight: 400"><svg role="img" aria-label="quarter note" viewBox="0 0 8 16" width="{px * 7 / 13:.0f}" height="{px * 14 / 13:.0f}" style="vertical-align: -2px"><ellipse cx="3.4" cy="13" rx="3.3" ry="2.3" transform="rotate(-20 3.4 13)" fill="{INK}"/><rect x="5.8" y="0" width="1" height="12.6" fill="{INK}"/></svg> = 80</span></div>')
def TEXTBOXES(geo):
    W, H = geo['w'], geo['h']; ch = geo['chords']; B = '#356890'
    wid = lambda c: 9.6 * len(c[1].rstrip('0123456789')) + 5.4 * (len(c[1]) - len(c[1].rstrip('0123456789')))
    frame = lambda x, c, fill='none': f'<rect x="{x - 2.5:.1f}" y="{c[3] - 13:.1f}" width="{wid(c) + 5:.1f}" height="17" rx="1.5" fill="{fill}" stroke="{B}" stroke-width="1.5" vector-effect="non-scaling-stroke"></rect>'
    text = lambda x, c: f'<text x="{x:.1f}" y="{c[3]:.1f}" font-size="15" font-weight="700" font-family="{SERIF}" fill="{INK}">' + re.sub(r'(\d+)', r'<tspan font-size="9.5" dy="-5">\1</tspan>', c[1]) + '</text>'
    svg = lambda inner: f'<svg aria-hidden="true" viewBox="0 0 {W:.0f} {H:.0f}" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none">{inner}</svg>'
    chosen = next((c for c in ch if c[0] == 3), ch[0])
    c = next(c for c in ch if c[0] == 2); bar = next(g for g in geo['bars'] if g[0] == 2)
    nx = bar[1] + (bar[2] - bar[1]) * 0.71; x = nx - wid(c) / 2
    dash = 'stroke="' + B + '" stroke-width="1" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"'
    drag = (f'<rect x="{c[2] - 2.5:.1f}" y="{c[3] - 13:.1f}" width="{wid(c) + 5:.1f}" height="17" rx="1.5" fill="rgba(53,104,144,.12)"></rect>'
            f'<path d="M0 {c[3] + 1:.1f}H{W:.0f}" {dash}></path><path d="M{nx:.1f} {c[3] - 18:.1f}V{c[3] + 40:.1f}" {dash}></path>'
            + frame(x, c, SHEET) + text(x, c))
    tip = (f'<span aria-hidden="true" style="position: absolute; left: {(x - 2.5) / W * 100:.3f}%; top: {(c[3] - 13) / H * 100:.3f}%; transform: translateY(calc(-100% - 6px)); padding: 2px 6px; border-radius: 6px; background: {INK}; color: #FBF8F3; font: 600 11px/1.3 Instrument Sans, system-ui; white-space: nowrap; pointer-events: none">Bar {c[0]}, beat 3</span>')
    typed = (f'<sc-if value="{{{{chordTypeOn}}}}" hint-placeholder-val="{{{{false}}}}">{svg(frame(chosen[2], (chosen[0], chosen[1] + 'maj7', chosen[2], chosen[3]), SHEET) + text(chosen[2], (chosen[0], chosen[1] + 'maj7', chosen[2], chosen[3])) + f'<path d="M{chosen[2] + wid((0, chosen[1] + "maj7")) - 2:.1f} {chosen[3] - 12:.1f}V{chosen[3] + 2:.1f}" stroke="{INK}" stroke-width="1" vector-effect="non-scaling-stroke"></path>')}'
             f'<div role="listbox" aria-label="Suggested chords" style="position: absolute; left: calc({chosen[2] / W * 100:.3f}% - 9px); top: calc({(chosen[3] + 4) / H * 100:.3f}% + 6px); width: 224px; zoom: 0.72; padding: 4px; border-radius: 14px; background: {SHEET}; box-shadow: 0 0 0 1px rgba(51,41,33,.06), 0 8px 24px -8px rgba(51,41,33,.28); display: flex; flex-direction: column">'
             + ''.join(f'<div role="option" aria-selected="{"true" if i == 0 else "false"}" style="height: 36px; padding: 0 10px; border-radius: 10px; background: {"rgba(51,41,33,.08)" if i == 0 else "transparent"}; display: flex; align-items: center; justify-content: space-between; gap: 12px"><span style="font: 700 15px/1 {SERIF}; color: {INK}">{c}</span><span style="font: 400 12px/1 Instrument Sans, system-ui; color: {SOFT}">{n}</span></div>' for i, (c, n) in enumerate([('Cmaj7', 'C E G B'), ('C', 'C E G'), ('C7', 'C E G B♭'), ('Cm7', 'C E♭ G B♭'), ('C6', 'C E G A')]))
             + f'<div aria-hidden="true" style="height: 1px; margin: 4px 10px; background: {LINE}"></div>'
             + f'<div role="option" style="height: 36px; padding: 0 10px; border-radius: 10px; display: flex; align-items: center; gap: 10px; font: 400 14px/1 Instrument Sans, system-ui; color: {SOFT}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"></path><path d="m14 7 3 3"></path></svg>Build a chord…</div>'
             + '</div></sc-if>')
    cell = lambda t, on=False, w='36px': f'<span style="height: 36px; min-width: {w}; padding: 0 6px; box-sizing: border-box; border-radius: 10px; background: {"rgba(51,41,33,.08)" if on else "transparent"}; display: flex; align-items: center; justify-content: center; font: 700 15px/1 {SERIF}; color: {INK}">{t}</span>'
    tab = lambda t, on=False: f'<span style="height: 36px; padding: 0 10px; display: flex; align-items: center; font: {"600" if on else "400"} 14px/1 Instrument Sans, system-ui; color: {INK if on else SOFT}; box-shadow: {"inset 0 -2px 0 " + INK if on else "none"}">{t}</span>'
    build = (f'<sc-if value="{{{{chordBuildOn}}}}" hint-placeholder-val="{{{{false}}}}">{svg(frame(chosen[2], chosen, SHEET) + text(chosen[2], chosen))}'
             f'<div aria-label="Build a chord" style="position: absolute; zoom: 0.72; left: calc({chosen[2] / W * 100:.3f}% - 9px); top: calc({(chosen[3] + 4) / H * 100:.3f}% + 6px); width: 288px; padding: 4px; border-radius: 14px; background: {SHEET}; box-shadow: 0 0 0 1px rgba(51,41,33,.06), 0 8px 24px -8px rgba(51,41,33,.28); display: flex; flex-direction: column; gap: 4px">'
             f'<div role="tablist" style="display: flex; gap: 4px; padding: 0 6px; box-shadow: inset 0 -1px 0 {LINE}">{tab("Root", True)}{tab("Quality")}{tab("Bass")}</div>'
             f'<div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; padding: 4px 2px 0">' + ''.join(cell(l, l == 'C') for l in 'CDEFGAB') + '</div>'
             f'<div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; padding: 0 2px">' + cell('♭') + cell('♮', True) + cell('♯') + '</div>'
             f'<div style="display: flex; justify-content: flex-end; padding: 4px 2px 2px; border-top: 1px solid {LINE}"><span style="height: 36px; padding: 0 14px; border-radius: 10px; background: #EDC684; display: flex; align-items: center; font: 600 14px/1 Instrument Sans, system-ui; color: {INK}">Add</span></div></div></sc-if>')
    return (build + typed + f'<sc-if value="{{{{chordBoxOn}}}}" hint-placeholder-val="{{{{false}}}}">{svg(frame(chosen[2], chosen))}</sc-if>'
            f'<sc-if value="{{{{chordDragOn}}}}" hint-placeholder-val="{{{{false}}}}">{svg(drag)}{tip}</sc-if>')
def A4PAGE(credit='', sel=(3, 0), piano=True, pick=None, head=False):
    cw = PG_W - 2 * PG_M
    return (f'<article aria-label="Page 1" style="flex: none; position: relative; width: {PG_W}px; height: {PG_H}px; box-sizing: border-box; padding: {PG_M}px {PG_M}px 0; background: {SHEET}; box-shadow: 0 0 0 1px rgba(51,41,33,.06), 0 2px 4px rgba(51,41,33,.06), 0 12px 32px -16px rgba(51,41,33,.28); display: flex; flex-direction: column">'
            f'<h2 style="margin: 0; text-align: center; font-family: {SERIF}; font-size: 30px; font-weight: 400; line-height: 1.1; color: {INK}">Amazing Grace</h2>'
            f'<div style="margin: 16px 0 0; display: flex; justify-content: space-between; gap: 24px; font-family: {SERIF}; font-size: 13px; color: {INK}"><span>Words: John Newton</span><span style="text-align: right">Music: New Britain (American folk tune)' + (f'<br><i style="color: {SOFT}">{credit}</i>' if credit else '') + f'</span></div>'
            + LINELABEL(13, '16px 0 0', head is True) +
            f'<div style="position: relative; margin: -8px 0 0">' + score_grand(cw / PG_K, [[0, 1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], sel=sel, size=1.0, piano=piano, arc=head is True).replace(ACCENT, '#85B8DC') + (PICKLAYER(GEO['last'], pick) if pick else '') + (PLAYHEAD(GEO['last'], head == 'grips') if head else '') + (TEXTBOXES(GEO['last']) if head is True else '') + '</div>'
            f'<p style="position: absolute; left: 0; right: 0; bottom: 32px; margin: 0; text-align: center; font-family: {SERIF}; font-size: 11px; color: {SOFT}">Public domain</p></article>')


BAND = '#332921'
ONB = '#FEFDFB'
ONB_SOFT = 'rgba(254,253,251,.72)'
ONB_RING = 'inset 0 0 0 1.5px rgba(254,253,251,.55)'
PHRASE = lambda b: max(1, (b - 1) // 4 + 1)
def PLAYHEAD(geo, grips=False):
    W, H = geo['w'], geo['h']; pc = lambda v, d: f'{v / d * 100:.3f}%'; out = []
    for b, x0, x1, y0, y1 in geo['bars']:
        out.append(f'<span aria-hidden="true" data-lb="{b}" style="position: absolute; left: {pc(x0, W)}; top: {pc(y0, H)}; width: {pc(x1 - x0, W)}; height: {pc(y1 - y0, H)}; border-radius: 4px; background: {{{{lpB{b}}}}}; pointer-events: none"></span>')
    for b, x0, x1, y0, y1 in (geo['bars'] if grips else ()):
        for e, x in (('a', x0), ('b', x1)):
            out.append(f'<span role="slider" tabindex="0" data-edge="{e}" aria-label="Loop {"start" if e == "a" else "end"}" aria-valuemin="1" aria-valuemax="12" aria-valuenow="{{{{loop{e.upper()}}}}}" aria-valuetext="Bar {{{{loop{e.upper()}}}}}" data-tip="Drag to change the loop" onPointerDown="{{{{loopGrip}}}}" onPointerMove="{{{{loopGrip}}}}" onKeyDown="{{{{loopGripKey}}}}" style="position: absolute; display: {{{{lg{e.upper()}{b}}}}}; left: calc({pc(x, W)} - {8 if e == "a" else 36}px); top: {pc(y0, H)}; height: {pc(y1 - y0, H)}; width: 44px; cursor: ew-resize; touch-action: none; z-index: 2"><span aria-hidden="true" style="position: absolute; left: {6 if e == "a" else 34}px; top: 0; bottom: 0; width: 4px; border-radius: 2px; background: #A8551F"></span></span>')
    for b, x0, x1, y0, y1 in geo['bars']:
        out.append(f'<span aria-hidden="true" data-ph style="position: absolute; display: {{{{phB{b}}}}}; left: calc({pc(x0, W)} + {pc(x1 - x0, W)} * {{{{phF}}}} - 1px); top: {pc(y0 + 18, H)}; height: {pc(y1 - y0 - 24, H)}; width: 2px; border-radius: 1px; background: #85B8DC; pointer-events: none"></span>')
    return ''.join(out)
PLAYHEAD_KEYS = ("phF: atStart ? 0.3 : (beat - 1 + 0.3) / 3, ...Object.fromEntries(Array.from({ length: 13 }, (_, b) => ['phB' + b,"
                 " (playing || !atStart) && (atStart ? b === 0 : bar === b) ? 'block' : 'none'])),"
                 " ...Object.fromEntries(Array.from({ length: 13 }, (_, b) => ['lpB' + b, loop && b >= loopA && b <= loopB ? 'rgba(237,198,132,.38)' : 'transparent'])),"
                 " ...Object.fromEntries(Array.from({ length: 13 }, (_, b) => [['lgA' + b, loop && b === loopA ? 'block' : 'none'], ['lgB' + b, loop && b === loopB ? 'block' : 'none']]).flat()),")
LOOPGRIP_KEYS = ("loopGrip: (e) => { if (e.type === 'pointermove' && !e.buttons) return; if (e.type === 'pointerdown') { if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId); return; }"
                 " const edge = e.currentTarget.dataset.edge, wash = [...e.currentTarget.parentElement.querySelectorAll('[data-lb]')]; let best = null, d = 1e9;"
                 " for (const w of wash) { const r = w.getBoundingClientRect(); if (!r.width) continue; const dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0, dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0, k = dy * 4 + dx; if (k < d) { d = k; best = +w.dataset.lb; } }"
                 " if (best === null || best < 1) return; if (edge === 'a') this.setState({ loopA: Math.min(best, loopB) }); else this.setState({ loopB: Math.max(best, loopA) }); },"
                 " loopGripKey: (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); if (e.currentTarget.dataset.edge === 'a') this.setState({ loopA: Math.max(1, Math.min(loopB, loopA + d)) }); else this.setState({ loopB: Math.min(12, Math.max(loopA, loopB + d)) }); },")
PHFOLLOW = ("requestAnimationFrame(() => { const l = [...document.querySelectorAll('[data-ph]')].find((e) => e.style.display === 'block' && e.offsetParent); if (!l) return;"
            " let s = l.parentElement; const can = (e) => { const c = getComputedStyle(e); return (/auto|scroll/.test(c.overflowY) && e.scrollHeight > e.clientHeight) || (/auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth); };"
            " while (s && !can(s)) s = s.parentElement; if (!s) return; const r = l.getBoundingClientRect(), q = s.getBoundingClientRect();"
            " const x = Math.max(q.left + 1, Math.min(q.right - 1, r.left)), mine = (y) => s.contains(document.elementFromPoint(x, y)); let top = q.top + 1, bot = q.bottom - 1;"
            " while (top < bot && !mine(top)) top += 4; while (bot > top && !mine(bot)) bot -= 4;"
            " const dx = r.left < q.left + 24 || r.right > q.right - 24 ? r.left - (q.left + q.width / 2) : 0; const dy = r.top < top || r.bottom > bot ? r.top - top - 24 : 0;"
            " if (dx || dy) s.scrollBy({ left: dx, top: dy, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });")
EDPLAYHEAD_KEYS = ("...(() => { const n = st.edPos ?? 0, b = 3 + Math.floor(n / 3); return { phF: (n % 3 + 0.3) / 3,"
                   " ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['phB' + i, (st.edPlaying || n > 0) && i === b ? 'block' : 'none'])),"
                   " ...Object.fromEntries(Array.from({ length: 13 }, (_, i) => ['lpB' + i, st.edLoop && i === 3 ? 'rgba(237,198,132,.38)' : 'transparent'])) }; })(),")
def SZ(svg, n):
    import re as _re
    out, k = _re.subn(r'width="\d+" height="\d+"', f'width="{n}" height="{n}"', svg, count=1)
    assert k, svg[:80]
    return out
def PICKLAYER(geo, mode='pick'):
    W, H = geo['w'], geo['h']; pc = lambda v, d: f'{v / d * 100:.3f}%'; out = []
    for b, x0, x1, y0, y1 in geo['bars']:
        box = f'left: {pc(x0, W)}; top: {pc(y0, H)}; width: {pc(x1 - x0, W)}; height: {pc(y1 - y0, H)}'
        if mode == 'hist':
            out.append(f'<span aria-hidden="true" style="position: absolute; {box}; border-radius: 4px; background: {{{{hb{b}}}}}; pointer-events: none"></span>')
            continue
        p = PHRASE(b)
        out.append(f'<button type="button" data-pk aria-label="Phrase {p}, bar {b}" onClick="{{{{pickP{p}}}}}" style="position: absolute; {box}; padding: 0; border: 0; border-radius: 4px; background: {{{{bandP{p}}}}}; box-shadow: {{{{bandC{b}}}}}; cursor: pointer"></button>')
    if mode == 'pick':
        for b, ch, x, y in geo['chords']:
            w = 18 + 9 * len(ch)
            box = f'left: calc({pc(x, W)} - 6px); top: calc({pc(y, H)} - 24px); width: {w}px; height: 32px'
            out.append(f'<button type="button" data-pk aria-label="Chord {ch}, bar {b}" aria-pressed="{{{{chOn{b}}}}}" data-tip="{ch} · bar {b}" onClick="{{{{pickC{b}}}}}" style="position: absolute; {box}; padding: 0; border: 0; border-radius: 8px; background: {{{{chBg{b}}}}}; cursor: pointer">'
                       f'<sc-if value="{{{{own{b}}}}}" hint-placeholder-val="{{{{false}}}}"><span aria-hidden="true" style="position: absolute; left: 50%; bottom: -4px; width: 6px; height: 6px; margin-left: -3px; border-radius: 3px; background: #C98A1E"></span></sc-if></button>')
        for p in sorted({PHRASE(b) for b, *_ in geo['bars']}):
            b0 = next(g for g in geo['bars'] if PHRASE(g[0]) == p and g[0] > 0)
            out.append(f'<sc-if value="{{{{ownP{p}}}}}" hint-placeholder-val="{{{{false}}}}"><span aria-hidden="true" data-tip="Phrase {p} has its own accompaniment" style="position: absolute; left: calc({pc(b0[1], W)} + 4px); top: calc({pc(b0[3], H)} + 2px); width: 6px; height: 6px; border-radius: 3px; background: #C98A1E"></span></sc-if>')
    return f'<div class="pick" style="position: absolute; inset: 0">{"".join(out)}</div>'
PICKCSS = '<style data-pick>.pick [data-pk]:hover { outline: 2px solid rgba(133,184,220,.55); outline-offset: -2px } .pick [data-pk]:focus-visible { outline: 3px solid #356890; outline-offset: 1px }</style>'
CHORDS_AT = {b: ch for b, (ch, _m, _p) in enumerate(GBARS) if ch}
def PICKJS(S, SET, TOAST):
    CH = repr({str(k): v for k, v in CHORDS_AT.items()})
    return (f"const CHN = {CH}; const PH = (b) => 'p' + Math.max(1, Math.floor((b - 1) / 4) + 1); const SELK = {S}.selK ?? null; const OV = {S}.ovr ?? {{}};"
            " const CB = SELK && SELK[0] === 'c' ? +SELK.slice(1) : null; const PK = CB !== null ? PH(CB) : (SELK && SELK[0] === 'p' ? SELK : null);"
            f" const LV = {S}.scLv && (({S}.scLv === 'chord' && CB !== null) || ({S}.scLv === 'phrase' && PK) || {S}.scLv === 'song') ? {S}.scLv : (CB !== null ? 'chord' : PK ? 'phrase' : 'song');"
            " const SCK = LV === 'chord' ? 'c' + CB : LV === 'phrase' ? PK : 'song';"
            " const SCN = SCK === 'song' ? 'Whole song' : SCK[0] === 'p' ? 'Phrase ' + SCK.slice(1) : 'Bar ' + CB + ' · ' + CHN[CB];"
            " const CHAIN = (k) => k[0] === 'c' ? [k, PH(+k.slice(1)), 'song'] : k[0] === 'p' ? [k, 'song'] : ['song'];"
            " const acc = (f, d) => { for (const c of CHAIN(SCK)) if (OV[c] && OV[c][f] !== undefined) return OV[c][f]; return d; };"
            f" const HIST0 = [{{ id: 'h4', t: 'Today at 13:42', what: ['+4 notes'], bars: [5, 6], ov: {{}} }}, {{ id: 'h3', t: '7 Nov 2026, 15:11', what: ['Voicing: Block'], bars: [], ov: {{ song: {{ voice: 'Block' }} }} }}, {{ id: 'h2', t: '4 Nov 2026, 17:16', what: ['+49 notes', '−37 notes'], bars: [1, 2, 3, 4, 9, 10, 11, 12], ov: {{}} }}, {{ id: 'h1', t: '3 Nov 2026, 17:45', what: ['Created'], bars: [], ov: {{}} }}];"
            f" const HIST = {S}.hist ?? HIST0;"
            f" const setAcc = (f, v, label, more) => {{ const nv = {{ ...OV, [SCK]: {{ ...(OV[SCK] || {{}}), [f]: v }} }}; const bars = SCK === 'song' ? [] : SCK[0] === 'c' ? [CB] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((b) => PH(b) === SCK); {SET}({{ ...(more || {{}}), ovr: nv, undoOv: OV, undoHist: HIST, hist: [{{ id: 'h' + Date.now(), t: 'Just now', what: [SCN + ': ' + label], bars, ov: nv }}, ...HIST], " + TOAST("SCN + ': ' + label") + " }); };")
def PICKKEYS(S, SET):
    bars = range(0, 13); ph = sorted({PHRASE(b) for b in bars})
    k = []
    for p in ph:
        k.append(f"pickP{p}: () => {SET}({{ selK: SELK === 'p{p}' ? null : 'p{p}', scLv: null, open: 'none', rail: 'song' }}), bandP{p}: (PK === 'p{p}' && LV !== 'song') ? 'rgba(133,184,220,.16)' : 'transparent', ownP{p}: !!OV['p{p}'],")
    for b in bars:
        k.append(f"bandC{b}: CB === {b} && LV === 'chord' ? 'inset 0 0 0 2px rgba(133,184,220,.55)' : 'none',")
    for b in CHORDS_AT:
        k.append(f"pickC{b}: (e) => {{ e && e.stopPropagation && e.stopPropagation(); {SET}({{ selK: SELK === 'c{b}' ? null : 'c{b}', scLv: null, open: 'none', rail: 'song' }}); }}, chOn{b}: SELK === 'c{b}' ? 'true' : 'false', chBg{b}: SELK === 'c{b}' ? 'rgba(133,184,220,.45)' : 'transparent', own{b}: !!OV['c{b}'],")
    k.append("accScopes: [['chord', CB !== null ? 'Bar ' + CB + ' · ' + CHN[CB] : null], ['phrase', PK ? 'Phrase ' + PK.slice(1) : null], ['song', 'Whole song']].filter((x) => x[1]).map(([id, l]) => ({ l, on: LV === id ? 'true' : 'false', bg: LV === id ? '#FEFDFB' : 'transparent', sh: LV === id ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: LV === id ? 600 : 500, pick: () => " + SET + "({ scLv: id }) })),")
    k.append("accPicked: SELK !== null, accWhole: SELK === null, accOwn: SCK !== 'song' && !!OV[SCK], accResetL: SCK[0] === 'c' ? 'Use the phrase’s accompaniment' : 'Use the song’s accompaniment',")
    k.append(f"accReset: () => {{ const nv = {{ ...OV }}; delete nv[SCK]; {SET}({{ ovr: nv, undoOv: OV, undoHist: HIST, hist: [{{ id: 'h' + Date.now(), t: 'Just now', what: [SCN + ': as before'], bars: [], ov: nv }}, ...HIST], sTo: SCN + ' follows ' + (SCK[0] === 'c' ? 'its phrase' : 'the song') + ' again', sUndo: true }}); }}, clearPick: () => {SET}({{ selK: null, scLv: null }}),")
    return ' '.join(k)

CLOCKI = _LI('<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>')
HISTBTN = (f'<button type="button" data-hist aria-label="Version history: saved {{{{histAgo}}}}" data-tip="Version history" onClick="{{{{openHist}}}}" style="flex: none; height: 40px; box-sizing: border-box; padding: 0 16px 0 12px; border: 0; border-radius: 20px; background: transparent; box-shadow: {ONB_RING}; color: {ONB}; font: inherit; font-size: 14px; font-weight: 500; display: flex; align-items: center; gap: 8px; white-space: nowrap; cursor: pointer">'
           f'{CLOCKI.replace("width=\"20\" height=\"20\"", "width=\"18\" height=\"18\"")}<span data-wide>Saved {{{{histAgo}}}}</span></button>')
def HISTVIEW():
    row = (f'<button type="button" role="option" aria-selected="{{{{h.on}}}}" onClick="{{{{h.pick}}}}" style="width: 100%; box-sizing: border-box; padding: 12px 16px; border: 0; border-bottom: 1px solid {LINE}; background: {{{{h.bg}}}}; color: {INK}; font: inherit; text-align: left; display: flex; flex-direction: column; gap: 6px; cursor: pointer">'
           f'<span style="display: flex; align-items: baseline; gap: 8px"><span style="flex: 1; font-size: 15px; font-weight: 600">{{{{h.t}}}}</span><sc-if value="{{{{h.cur}}}}" hint-placeholder-val="{{{{false}}}}"><span style="font-size: 13px; color: {SOFT}">Current</span></sc-if></span>'
           f'<span style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{{{h.what}}}}" as="w" hint-placeholder-count="1"><span style="height: 24px; padding: 0 8px; border-radius: 12px; background: {FILL}; font-size: 13px; display: flex; align-items: center; font-variant-numeric: tabular-nums">{{{{w}}}}</span></sc-for></span></button>')
    band = (f'<header data-band style="flex: none; height: 64px; box-sizing: border-box; padding: 0 16px 0 12px; display: flex; align-items: center; gap: 12px; background: {BAND}; color: {ONB}">'
            f'<button type="button" onClick="{{{{closeHist}}}}" data-tip="Close version history · Esc" style="flex: none; height: 40px; padding: 0 16px 0 12px; border: 0; border-radius: 20px; background: {ONB}; color: {BAND}; font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; gap: 6px; cursor: pointer"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg>Close version history</button>'
            f'<h1 style="margin: 0 0 0 4px; font-size: 17px; font-weight: 600; white-space: nowrap">{{{{histT}}}}</h1>'
            f'<span style="flex: 1"></span>'
            f'<sc-if value="{{{{histOld}}}}" hint-placeholder-val="{{{{true}}}}"><button type="button" onClick="{{{{histRestore}}}}" style="flex: none; height: 40px; padding: 0 16px; border: 0; border-radius: 20px; background: {ACCENT}; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer">Restore this version</button></sc-if></header>')
    page = (f'<main class="nos" style="flex: 1; min-width: 0; overflow-y: auto; background: {FILL}; display: flex; justify-content: center; padding: 24px 0 48px">'
            f'<div style="zoom: 1.5">{A4PAGE("", None, pick="hist")}</div></main>')
    side = (f'<aside aria-label="Version history" style="flex: none; width: 352px; display: flex; flex-direction: column; background: {SHEET}; box-shadow: inset 1px 0 0 {LINE}">'
            f'<h2 style="flex: none; margin: 0; height: 64px; box-sizing: border-box; padding: 0 16px; display: flex; align-items: center; font-size: 17px; font-weight: 600; box-shadow: inset 0 -1px 0 {LINE}">Version history</h2>'
            f'<div role="listbox" aria-label="Saved moments" class="nos" style="flex: 1; min-height: 0; overflow-y: auto"><sc-for list="{{{{histRows}}}}" as="h" hint-placeholder-count="4">{row}</sc-for></div></aside>')
    return (f'<sc-if value="{{{{histOn}}}}" hint-placeholder-val="{{{{false}}}}"><section role="dialog" aria-modal="true" aria-label="Version history" style="position: absolute; inset: 0; z-index: 66; display: flex; flex-direction: column; background: {PAGE}">'
            f'{band}<div style="flex: 1; min-height: 0; display: flex">{page}{side}</div></section></sc-if>')
def HISTKEYS(S, SET, TOAST, HIST='HIST', restore='{}'):
    hb = ' '.join(f"hb{b}: HSEL.bars.includes({b}) ? 'rgba(237,198,132,.38)' : 'transparent'," for b in range(13))
    return ("...(() => { const H = " + HIST + "; const HSEL = H.find((h) => h.id === " + S + ".histSel) ?? H[0]; return { histOn: !!" + S + ".hist_on, openHist: () => " + SET + "({ hist_on: true, histSel: H[0].id, hdPop: null }), closeHist: () => " + SET + "({ hist_on: false }), "
            "histAgo: H[0].t === 'Just now' ? 'just now' : 'today at 13:42', histAgoV: H[0].t === 'Just now' ? 'Just now' : 'Today at 13:42', histT: HSEL.t, histOld: HSEL.id !== H[0].id, "
            "histRows: H.map((h, i) => ({ t: h.t, what: h.what, cur: i === 0, on: h.id === HSEL.id ? 'true' : 'false', bg: h.id === HSEL.id ? '#F6E7C8' : 'transparent', pick: () => " + SET + "({ histSel: h.id }) })), "
            + hb + " histRestore: () => " + SET + "({ ...(" + restore + ")(HSEL), hist_on: false, undoHist: H, hist: [{ id: 'h' + Date.now(), t: 'Just now', what: ['Restored ' + HSEL.t], bars: HSEL.bars, ov: HSEL.ov }, ...H], " + TOAST("'Restored the version of ' + HSEL.t") + " }) }; })(),")
def THINGPAGE(on, close, title, body, lap):
    pad = '24px' if lap else '16px'
    return (f'<sc-if value="{{{{{on}}}}}" hint-placeholder-val="{{{{false}}}}"><section role="dialog" aria-modal="true" aria-label="{title}" style="position: absolute; inset: {0 if lap else 62}px 0 0; z-index: 61; background: {PAGE}; color: {INK}; display: flex; flex-direction: column">'
            f'<header style="flex: none; height: {72 if lap else 60}px; box-sizing: border-box; padding: 8px {pad}; display: grid; grid-template-columns: minmax(44px, 1fr) auto minmax(44px, 1fr); align-items: center">'
            f'<button type="button" onClick="{{{{{close}}}}}" aria-label="Back" data-tip="Back · Esc" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">{CHEV_L}</button>'
            f'<h1 style="margin: 0; font-size: 17px; font-weight: 600">{title}</h1><span></span></header>'
            f'<main class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 8px {pad} 48px"><div style="width: min(560px, 100%); margin: 0 auto; display: flex; flex-direction: column; gap: 16px">{body}</div></main></section></sc-if>')

_SMROW = 'min-height: 40px; box-sizing: border-box; padding: 0 10px 0 6px; display: flex; align-items: center; gap: 8px; width: 100%; border: 0; border-radius: 10px; background: transparent; color: #332921; font: inherit; font-size: 15px; text-align: left; text-decoration: none; cursor: pointer'
_SMBOX = f'position: absolute; z-index: 70; box-sizing: border-box; padding: 6px; border-radius: 16px; {GLASSFX}'
_SMSEP = f'<div role="separator" style="height: 1px; margin: 6px 6px; background: {LINE}"></div>'
_SMSLOT = lambda inner='': f'<span aria-hidden="true" style="flex: none; width: 20px; display: flex; justify-content: center; color: #332921">{inner}</span>'
PLUSI_S = f'<svg viewBox="0 0 24 24" width="16" height="16" {I}><path d="M12 5v14M5 12h14"></path></svg>'
def SONGMENU(takes_href, extra=(), phone=False):
    it = lambda lab, act, fg='#332921', tail='': f'<button type="button" role="menuitem" onClick="{{{{{act}}}}}" style="{_SMROW}; color: {fg}">{_SMSLOT()}<span style="flex: 1">{lab}</span>{tail}</button>'
    vrow = (f'<sc-for list="{{{{verRows}}}}" as="v" hint-placeholder-count="2"><button type="button" role="menuitemradio" aria-checked="{{{{v.on}}}}" onClick="{{{{v.pick}}}}" style="{_SMROW}">'
            + _SMSLOT(f'<sc-if value="{{{{v.cur}}}}" hint-placeholder-val="{{{{false}}}}">{CHECK}</sc-if>')
            + f'<span style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: {{{{v.fw}}}}">{{{{v.name}}}}</span>'
            + f'<sc-if value="{{{{v.isDef}}}}" hint-placeholder-val="{{{{false}}}}"><span style="flex: none; font-size: 13px; color: {SOFT}">Default</span></sc-if></button></sc-for>')
    exp = (f'<sc-if value="{{{{expOn}}}}" hint-placeholder-val="{{{{false}}}}"><div role="menu" aria-label="Export" style="{_SMBOX}; ' + ('left: 24px; top: calc({{expTop}}px + 92px)' if phone else 'left: calc(100% + 4px); top: {{expTop}}px') + '; width: 252px">'
           + ''.join(f'<button type="button" role="menuitem" onClick="{{{{{a}}}}}" style="{_SMROW}; padding-left: 16px">{l}</button>' for l, a in EXPORT_LIST) + '</div></sc-if>')
    rows = (''
            + f'<a role="menuitem" href="{takes_href}" style="{_SMROW}">{_SMSLOT()}<span style="flex: 1">Recordings</span><span style="color: {SOFT}; font-variant-numeric: tabular-nums">3</span></a>'
            + _SMSEP + it('Duplicate', 'actDup') + it('Share link', 'actShare') + it('Export', 'toggleExp', '#332921; background: {{expBg}}', f'<span aria-hidden="true" style="display: flex; color: {SOFT}">{CHEV_R}</span>') + it('Print', 'actPrint')
            + ''.join(_SMSEP + ''.join(it(*r) for r in grp) for grp in extra))
    return (f'<div style="position: relative; {"flex: none; min-width: 0" if phone else "flex: 0 1 auto; min-width: 120px; max-width: 320px"}; pointer-events: auto">'
            f'<button type="button" aria-haspopup="menu" aria-expanded="{{{{smOn}}}}" onClick="{{{{toggleSm}}}}" data-tip="The song’s menu" style="height: 48px; max-width: 100%; padding: 0 8px 0 12px; border: 0; border-radius: 12px; background: {{{{smBg}}}}; color: {ONB}; font: inherit; text-align: left; display: flex; align-items: center; gap: 8px; cursor: pointer">'
            f'<span style="min-width: 0; display: flex; flex-direction: column"><h1 style="margin: 0; font-size: 17px; font-weight: 600; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Amazing Grace</h1>'
            f'<span style="font-size: 13px; line-height: 16px; color: {ONB_SOFT}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{verName}}}}</span></span>'
            f'<span aria-hidden="true" style="flex: none; display: flex; color: {ONB_SOFT}">{CHEV_D}</span></button>'
            f'<sc-if value="{{{{smOn}}}}" hint-placeholder-val="{{{{false}}}}"><div role="menu" aria-label="Amazing Grace" style="{_SMBOX}; left: 0; top: 52px; width: 288px">{rows}{exp}</div></sc-if></div>')

def SONGMENU_KEYS(S, SET, TOAST, DEF='mine', close_others=''):
    t = lambda m, u=False: TOAST(m, u)
    mA = t("'New version with accompaniment'")
    m0 = t("'New version from ' + VC.name")
    m1 = t("TG.name + ' opens first now'")
    m2 = t("TG.name + ' deleted'", True)
    m3 = t("'Renamed to ' + n")
    m4 = t("'Link copied'")
    m7 = t("'Exported as MusicXML'")
    m8 = t("'Exported as compressed MusicXML'")
    m9 = t("'Exported as MIDI'")
    mW = t("'Audio saved'")
    mS = t("'Exported as graphics'")
    mF = t("'Exported as a PDF'")
    mPt = t("'Exported the parts'")
    m2u = t("'Exported as 2-up'")
    mBk = t("'Exported as a booklet'")
    mL = t("'Exported as text'")
    mP = t("'Exported as an image'")
    return (f"...(() => {{ const VS = {S}.vers ?? [{{ id: 'orig', name: 'Original', piano: false }}, {{ id: 'h0', name: 'Walking bass', piano: false, chords: true }}, {{ id: 'h1', name: 'Secondary dominants', piano: false, chords: true }}, {{ id: 'h2', name: '2–5 into each chord', piano: false, chords: true }}, {{ id: 'h3', name: 'Line cliché', piano: false, chords: true }}, {{ id: 'h4', name: 'Minor 2–5–1', piano: false, chords: true }}, {{ id: 'h5', name: 'Building chorus', piano: false, chords: true }}, {{ id: 'mine', name: 'My version', piano: true }}]; "
            f"const VD = {S}.verDef ?? '{DEF}'; const VCID = VS.some((v) => v.id === {S}.verCur) ? {S}.verCur : VD; const VC = VS.find((v) => v.id === VCID) ?? VS[0]; const TG = VS.find((v) => v.id === ({S}.verMenu ?? {S}.renId)) ?? VC; const shut = {{ sm: false, exp: false, verMenu: null{close_others} }}; "
            f"return {{ smOn: !!{S}.sm, smBg: {S}.sm ? 'rgba(254,253,251,.16)' : 'transparent', toggleSm: () => {SET}({{ sm: !{S}.sm, exp: false }}), "
            f"verName: VC.name, isPiano: !!VC.piano, isLead: !VC.piano, expOn: !!{S}.exp, expBg: {S}.exp ? '#F3EEE8' : 'transparent', expTop: 99, toggleExp: () => {SET}({{ exp: !{S}.exp }}), "
            f"verRows: VS.map((v, i) => ({{ name: v.name, sub: v.chords ? 'New chords' : v.piano ? 'With accompaniment' : 'Melody, chords and words', line: i ? '{LINE}' : 'transparent', isDef: v.id === VD, cur: v.id === VCID, fw: v.id === VCID ? 600 : 400, on: v.id === VCID ? 'true' : 'false', pick: () => {SET}({{ ...shut, verCur: v.id, pat: v.piano ? 'p1' : 'none' }}), menuOn: {S}.verMenu === v.id, menuX: {S}.verMenu === v.id ? 'true' : 'false', menu: () => {SET}({{ verMenu: {S}.verMenu === v.id ? null : v.id }}), canDef: v.id !== VD, canDel: !v.chords && VS.length > 1 }})), "
            f"canSetDef: VCID !== VD, canDelVer: !TG.chords && VS.length > 1, "
            f"actNewVer: () => {{ const id = 'v' + Date.now(); {SET}({{ ...shut, vers: [...VS, {{ ...VC, id, name: VC.name + ' 2' }}], verCur: id, {m0} }}); }}, "
            f"actNewAcc: () => {{ const id = 'a' + Date.now(); {SET}({{ ...shut, vers: [...VS, {{ id, name: VC.name + ' with accompaniment', piano: true }}], verCur: id, pat: 'p1', {mA} }}); }}, "
            f"actRename: () => {SET}({{ ...shut, ren: true, renId: TG.id, renName: TG.name }}), "
            f"actSetDef: () => {{ if (TG.id !== VD) {SET}({{ ...shut, verDef: TG.id, {m1} }}); }}, "
            f"actDelVer: () => {{ if (TG.chords || VS.length < 2) return; const rest = VS.filter((v) => v.id !== TG.id); const nd = VD === TG.id ? rest[0].id : VD; {SET}({{ ...shut, undoVer: {{ vers: VS, verCur: VCID, verDef: VD }}, vers: rest, verDef: nd, verCur: TG.id === VCID ? nd : VCID, {m2} }}); }}, "
            f"renOn: !!{S}.ren, renName: {S}.renName ?? TG.name, typeRen: (e) => {SET}({{ renName: e.target.value }}), renCancel: () => {SET}({{ ren: false, renId: null }}), "
            f"renBg: ({S}.renName ?? TG.name).trim() ? '#EDC684' : 'rgba(237,198,132,.5)', renFg: ({S}.renName ?? TG.name).trim() ? '#332921' : 'rgba(51,41,33,.5)', renDis: !({S}.renName ?? TG.name).trim(), "
            f"renSave: () => {{ const n = ({S}.renName ?? TG.name).trim(); if (!n) return; {SET}({{ vers: VS.map((v) => (v.id === TG.id ? {{ ...v, name: n }} : v)), ren: false, renId: null, {m3} }}); }}, "
            f"actDup: () => {SET}({{ ...shut, {t("'Amazing Grace (copy) added to your songs'", True)} }}), actShare: () => {SET}({{ ...shut, {m4} }}), actPrint: () => {SET}({{ ...shut }}), "
            f"expXml: () => {SET}({{ ...shut, {m7} }}), expMxl: () => {SET}({{ ...shut, {m8} }}), expMidi: () => {SET}({{ ...shut, {m9} }}), expLyrics: () => {SET}({{ ...shut, {mL} }}), expWav: () => {SET}({{ ...shut, {mW} }}), expPdf: () => {SET}({{ ...shut, {mF} }}), expParts: () => {SET}({{ ...shut, {mPt} }}), exp2up: () => {SET}({{ ...shut, {m2u} }}), expBooklet: () => {SET}({{ ...shut, {mBk} }}), expSvg: () => {SET}({{ ...shut, {mS} }}), expPng: () => {SET}({{ ...shut, {mP} }}) }}; }})(),")

MENUI = f'<svg viewBox="0 0 24 24" width="24" height="24" {I}><path d="M4 7h16M4 12h16M4 17h16"></path></svg>'
ARROWLI = f'<svg viewBox="0 0 24 24" width="24" height="24" {I}><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>'
_PB = 'flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 22px; background: transparent; color: ' + INK + '; display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer'
def PHTRANSPORT(play_off='', loop_name='Loop'):
    b = lambda lab, tip, inner, act, extra='', look='': f'<button type="button" aria-label="{lab}" data-tip="{tip}" onClick="{{{{{act}}}}}"{extra} style="{_PB}{look}">{inner}</button>'
    off = f' class="ibd" disabled="{{{{{play_off}}}}}"' if play_off else ''
    start = b('Go to start', 'Go to start', '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="2.5" height="14" rx="1"></rect><path d="M19 6.3v11.4a1 1 0 0 1-1.5.86L9.4 13.3a1.5 1.5 0 0 1 0-2.6l8.1-5.26A1 1 0 0 1 19 6.3z"></path></svg>', 'hdStart', off)
    play = b('{{hdPlayTip}}', '{{hdPlayTip}}', '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="{{hdPlayD}}"></path></svg>', 'hdPlay', off)
    loop = b(loop_name, '{{hdLoopTip}}', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path></svg>', 'hdLoop', off, '; color: {{hdLoopPh}}')
    spk = b('Playback options', 'Playback options', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"></path></svg>', 'hdOpts', ' aria-haspopup="dialog" aria-expanded="{{hdOptsX}}"', '; color: {{hdOptsPh}}')
    return (f'<div role="toolbar" aria-label="Transport" style="flex: none; height: 46px; box-sizing: border-box; padding: 0 1px; border-radius: 23px; box-shadow: inset 0 0 0 1px {LINE}; display: flex; align-items: center">'
            f'{start}{play}{loop}{spk}</div>')
EYEOFFI = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20"></path></svg>'
def PARTSECTION(inst=None):
    eye = SZ(EYEI, 24)
    sb = (f'<button type="button" aria-label="Solo {{{{c.name}}}}" data-tip="Solo" aria-pressed="{{{{c.solo}}}}" onClick="{{{{c.doSolo}}}}" style="{_PB}; color: {{{{c.soloFg}}}}">'
          '<span aria-hidden="true" style="width: 24px; height: 24px; box-sizing: border-box; border-radius: 12px; border: 2px solid currentColor; background: {{c.soloBg}}; color: {{c.soloTx}}; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; line-height: 1">S</span></button>')
    vb = (f'<button type="button" aria-label="{{{{c.eyeL}}}}" data-tip="{{{{c.eyeL}}}}" aria-pressed="{{{{c.on}}}}" aria-disabled="{{{{c.last}}}}" data-tip-dis="{{{{c.eyeL}}}}: the last staff shown" onClick="{{{{c.pick}}}}" style="{_PB}; color: {{{{c.eyeFg}}}}">'
          f'<sc-if value="{{{{c.shown}}}}" hint-placeholder-val="{{{{true}}}}">{eye}</sc-if><sc-if value="{{{{c.hidden}}}}" hint-placeholder-val="{{{{false}}}}">{EYEOFFI}</sc-if></button>')
    glyph = (f'<span aria-hidden="true" style="flex: none; width: 24px; display: flex; color: {{{{c.nameFg}}}}"><sc-if value="{{{{c.isVoice}}}}" hint-placeholder-val="{{{{false}}}}">{SZ(MICI, 24)}</sc-if>'
             f'<sc-if value="{{{{c.isKeys}}}}" hint-placeholder-val="{{{{true}}}}">{SZ(KEYSI, 24)}</sc-if></span>')
    card = (f'<div style="min-height: 60px; box-sizing: border-box; padding: 0 6px 0 16px; {_CARD}; display: flex; align-items: center; gap: 12px">{glyph}'
            f'<span style="flex: 1; min-width: 0; font-size: 16px; color: {{{{c.nameFg}}}}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{c.name}}}}</span>{sb}{vb}</div>')
    allrow = (f'<button type="button" role="switch" aria-checked="{{{{phAllOn}}}}" onClick="{{{{phAll}}}}" style="width: 100%; min-height: 44px; padding: 0; border: 0; background: transparent; color: {INK}; font: inherit; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer">'
              f'<span style="flex: 1; min-width: 0; font-size: 16px">All parts</span>{TOGGLE("phAllOn", face=True)}</button>')
    foot = FROW('Inst', 'Edit instruments', '', inst) if inst else ''
    body = (f'{allrow}<div style="display: flex; flex-direction: column; gap: 8px"><sc-for list="{{{{phPartRows}}}}" as="c" hint-placeholder-count="2">{card}</sc-for></div>'
            + (f'<div style="{_CARD}; overflow: hidden">{foot}</div>' if foot else ''))
    return FOLD('Parts', SZ(INSTI, 20), 'Parts', body)
def PARTKEYS(S, SET, parts, solo='solo'):
    P = repr([list(x) for x in parts]); N = repr([n for _, n in parts])
    return (f"...((H, SO) => {{ const shownN = {N}.filter((m) => !H.includes(m)).length; return {{ phPartRows: {P}.map(([id, n]) => {{ const on = !H.includes(n); const last = on && shownN === 1; const so = SO === id; "
            f"return {{ name: n, isVoice: n !== 'Piano', isKeys: n === 'Piano', on: on ? 'true' : 'false', shown: on, hidden: !on, last: last ? 'true' : 'false', eyeL: on ? 'Hide ' + n : 'Show ' + n, eyeFg: last ? '#B4AAA0' : on ? '#332921' : '#685E56', nameFg: on ? '#332921' : '#685E56', "
            f"solo: so ? 'true' : 'false', soloFg: '#332921', soloBg: so ? '#332921' : 'transparent', soloTx: so ? '#FEFDFB' : '#332921', doSolo: () => ({SET})({{ {solo}: so ? null : id }}), "
            f"pick: () => {{ if (last) return; ({SET})({{ hide: on ? [...H, n] : H.filter((m) => m !== n) }}); }} }}; }}), "
            f"phAllOn: H.length ? 'false' : 'true', phAllOnBg: H.length ? '#DAD1C8' : '#44684A', phAllOnX: H.length ? 2 : 22, phAll: () => ({SET})({{ hide: H.length ? [] : {N}.slice(1) }}), "
            f"pianoShown: !H.includes('Piano'), pianoHidden: H.includes('Piano') }}; }})({S}.hide || [], {S}.{solo} ?? null),")
def PHBAND(back_href, keys, over=False):
    x = (f'<a href="{back_href}" aria-label="Back" data-tip="Back · Esc" style="{_PB}; text-decoration: none">{ARROWLI}</a>'
         f'<button type="button" aria-label="View" data-tip="View" aria-haspopup="dialog" aria-expanded="{{{{phViewX}}}}" onClick="{{{{phView}}}}" style="{_PB}; color: {{{{phViewFg}}}}">{SZ(VIEWI, 24)}</button>')
    m = f'<button type="button" aria-label="Menu" data-tip="Menu" aria-haspopup="dialog" aria-expanded="{{{{phMenuX}}}}" onClick="{{{{phMenu}}}}" style="{_PB}; color: {{{{phMenuFg}}}}">{MENUI}</button>'
    pos = 'position: absolute; z-index: 48; left: 0; right: 0; top: 0; padding-top: 62px' if over else 'flex: none; position: relative; z-index: 20'
    return (f'<header data-band style="box-sizing: border-box; padding: 0 8px; {pos}; background: linear-gradient({LINE}, {LINE}) 8px 100% / calc(100% - 16px) 1px no-repeat, {SHEET}; color: {INK}">'
            f'<div style="height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 4px">{x}{PHTRANSPORT()}{keys}{m}</div></header>')
KEYSI24 = SZ(KEYSI, 24)
PHKEYSBTN = (f'<button type="button" aria-label="Piano keys" data-tip="Piano keys" aria-haspopup="dialog" aria-expanded="{{{{hdKeysOn}}}}" onClick="{{{{hdKeys}}}}" style="{_PB}; color: {{{{hdKeysPh}}}}">'
             + KEYSI24 + '</button>')
def PHMODE(mode, practice_href, edit_href):
    seg = lambda lab, ic, href, sel: (f'<a href="{href}" role="tab" aria-selected="{"true" if sel else "false"}" style="flex: 1; height: 44px; border-radius: 10px; background: {SHEET if sel else "transparent"}; '
                                      f'box-shadow: {"0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)" if sel else "none"}; color: {INK}; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 15px; font-weight: {600 if sel else 500}">{ic}{lab}</a>')
    return (f'<div role="tablist" aria-label="Mode" style="display: flex; gap: 2px; padding: 2px; border-radius: 12px; background: {FILL}">'
            + seg('Practice', MUSICI, practice_href, mode == 'play') + seg('Edit', PENI, edit_href, mode == 'edit') + '</div>')
_FI = lambda d: f'<svg viewBox="0 0 24 24" width="24" height="24" {I}>{d}</svg>'
FICONS = {
    'Song': _FI('<path d="m12 2 10 5-10 5L2 7l10-5Z"></path><path d="m2 12 10 5 10-5"></path><path d="m2 17 10 5 10-5"></path>'),
    'View': _FI('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle>'),
    'Tr': _FI('<path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16"></path>'),
    'Ann': _FI('<path d="m9 11-6 6v3h9l3-3"></path><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"></path>'),
    'Inst': _FI(INSTP),
    'Lay': _FI('<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18M9 21V9"></path>'),
    'Aud': _FI('<path d="M11 5 6 9H2v6h4l5 4V5Z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"></path>'),
    'Cred': _FI('<circle cx="12" cy="12" r="10"></circle><path d="m12 7 1.5 3 3.3.5-2.4 2.3.6 3.3L12 14.5l-3 1.6.6-3.3-2.4-2.3 3.3-.5z"></path>'),
    'Midi': _FI('<path d="M4 9a2 2 0 0 1-2-2V5h6v2a2 2 0 0 1-2 2Z"></path><path d="M3 5V3M7 5V3M19 15V6.5a3.5 3.5 0 0 0-7 0v11a3.5 3.5 0 0 1-7 0V9"></path><path d="M18 21v-2M22 21v-2M20 15a2 2 0 0 1 2 2v2h-6v-2a2 2 0 0 1 2-2Z"></path>'),
    'Rec': _FI('<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"></path><path d="M19 11a7 7 0 0 1-14 0M12 18v3"></path>'),
    'Share': _FI('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path>'),
    'Exp': _FI('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"></path>'),
    'Imp': _FI('<path d="M12 15V3M7 8l5-5 5 5M5 21h14"></path>'),
    'Print': _FI('<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8" rx="1"></rect>'),
    'Acc': _FI('<path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle>'),
    'Dup': _FI('<rect x="8" y="8" width="13" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path>'),
    'Hist': _FI('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5M12 7v5l4 2"></path>'),
    'Pub': _FI('<circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"></path>'),
    'Disc': _FI('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"></path>'),
    'Mode': _FI('<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2"></path>'),
    'Hands': _FI('<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"></path><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"></path>'),
    'Met': _FI('<path d="M9 3h6l4 18H5z"></path><path d="M7.5 15h9"></path><path d="m12 15 5-9"></path>'),
    'Speed': _FI('<path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path>'),
    'Kb': _FI('<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M8 5v8M12 5v14M16 5v8"></path>'),
    'Lab': _FI('<path d="M4 7V4h16v3M9 20h6M12 4v16"></path>'),
}
_ARROWR = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M5 12h14M12 5l7 7-7 7"></path></svg>'
def FROW(icon, label, value, target, colour=INK, page=True, line=False, h=56, fs=17):
    inner = (f'<span aria-hidden="true" style="flex: none; display: flex; color: {colour}">{FICONS.get(icon, icon)}</span><span style="flex: 1; min-width: 0; font-size: {fs}px; color: {colour}">{label}</span>'
             + (f'<span style="flex: none; font-size: 15px; color: {SOFT}; font-variant-numeric: tabular-nums">{value}</span>' if value else '')
             + (f'<span aria-hidden="true" style="flex: none; display: flex; color: {colour}">{_ARROWR}</span>' if page else ''))
    st = f'min-height: {h}px; box-sizing: border-box; width: 100%; padding: 0 12px; border: 0;{" border-top: 1px solid " + LINE + ";" if line else ""} border-radius: 0; background: transparent; font: inherit; text-align: left; text-decoration: none; display: flex; align-items: center; gap: 16px; cursor: pointer'
    if target.endswith('.html'):
        return f'<a href="{target}" style="{st}">{inner}</a>'
    return f'<button type="button" onClick="{{{{{target}}}}}" style="{st}">{inner}</button>'
def FROWS(items, lines=True, h=48, fs=17):
    return '<div style="display: flex; flex-direction: column">' + ''.join(FROW(*it[:6], line=lines and i > 0, h=h, fs=fs) for i, it in enumerate(items)) + '</div>'
def PHROWS(html):
    for a, b in (('width: 40px; height: 40px; border: 0; border-radius: 20px', 'width: 44px; height: 44px; border: 0; border-radius: 22px'),
                 ('min-height: 44px', 'min-height: 48px'), ('font-size: 15px', 'font-size: 16px'),
                 ('padding: 0 8px 0 12px', 'padding: 0 6px 0 16px'), ('padding: 10px 12px 12px', 'padding: 10px 16px 12px'), ('padding: 0 8px 0 12px', 'padding: 0 8px 0 16px'), ('padding: 0 12px', 'padding: 0 16px')):
        html = html.replace(a, b)
    return html
def FSHEET(cond, title, body, close='closeSheet', back=None, **_):
    return THINGPAGE(cond, back or close, title, PHROWS(body), False)
def FRADIO(name):
    return (f'<div role="radiogroup" style="display: flex; flex-direction: column; overflow: hidden; {_CARD}"><div style="display: flex; flex-direction: column; margin-top: -1px"><sc-for list="{{{{{name}Opts}}}}" as="o" hint-placeholder-count="3">'
            f'<button type="button" role="radio" aria-checked="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 16px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: {INK}; font: inherit; font-size: 16px; text-align: left; display: flex; align-items: center; gap: 12px; cursor: pointer">'
            f'<span style="flex: 1">{{{{o.l}}}}</span><span aria-hidden="true" style="display: flex; color: {INK}"><sc-if value="{{{{o.cur}}}}" hint-placeholder-val="{{{{false}}}}">{CHECK.replace("width=\"16\" height=\"16\"", "width=\"22\" height=\"22\"")}</sc-if></span></button></sc-for></div></div>')
EXPORT_LIST = (('Printable PDF (.pdf)', 'expPdf'), ('Parts (.pdf)', 'expParts'), ('2-up (.pdf)', 'exp2up'), ('Booklet (.pdf)', 'expBooklet'), ('MusicXML', 'expXml'), ('Compressed MusicXML (.mxl)', 'expMxl'), ('MIDI', 'expMidi'), ('Lyrics (.txt)', 'expLyrics'), ('Audio (.wav)', 'expWav'), ('Audio with click (.wav)', 'expWav'), ('Graphics (.svg)', 'expSvg'), ('Image (.png)', 'expPng'))
EXPROWS = lambda: GROUP(*(('action', l, a, INK) for l, a in EXPORT_LIST), bg=SHEET)
def PHMENU(places, takes_href, mode_html='', head='', rows=(), foot='', inst=None, title='Amazing Grace', song=(), hide=('Tr', 'Cred', 'View'), loss=(), pub=()):
    acts = list(song) + [('Rec', 'Recordings', '3', takes_href), ('Dup', 'Duplicate', '', 'phDup', INK, False), ('Share', 'Share link', '', 'phShare', INK, False), ('Exp', 'Export', '', 'phExp'), ('Print', 'Print', '', 'phPrint', INK, False)]
    places = [(pid, 'Versions' if pid == 'Song' else lab, val, (body + PARTSECTION(inst)) if pid == 'View' else body, act) for pid, lab, val, body, act in places]
    items = [(pid, lab, val, act or f'ph{pid}') for pid, lab, val, body, act in places if pid not in hide] + acts[:-3] + list(rows)
    panel = (f'<sc-if value="{{{{phMenuOn}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{phClose}}}}" style="position: absolute; inset: 0; z-index: 60"></div>'
             f'<nav aria-label="{title}" class="nos" style="position: absolute; z-index: 61; top: 120px; right: 8px; left: 24px; max-height: calc(100% - 170px); overflow-y: auto; box-sizing: border-box; padding: 12px 8px; border-radius: 22px; background: {PAGE}; box-shadow: 0 0 0 1px rgba(51,41,33,.06), 0 18px 48px -12px rgba(51,41,33,.38); display: flex; flex-direction: column; gap: 8px">'
             + f'<p style="margin: 0; padding: 4px 12px 0; text-align: center; font-size: 17px; font-weight: 600; line-height: 22px; color: {INK}">{title}</p>' + head + (f'<div style="padding: 0 4px 4px">{mode_html}</div>' if mode_html else '') + FROWS(items, lines=False, h=48) + f'<div role="separator" style="flex: none; height: 1px; margin: 4px 12px; background: {LINE}"></div>' + FROWS(acts[-3:], lines=False, h=48)
             + ''.join(f'<div role="separator" style="flex: none; height: 1px; margin: 4px 12px; background: {LINE}"></div>' + FROWS(g, lines=False, h=48) for g in (pub, loss) if g) + foot + '</nav></sc-if>')
    out = panel
    for pid, lab, val, body, act in places:
        if not act:
            out += FSHEET(f'ph{pid}On', lab, body, close='phClose', back={'View': None}.get(pid, 'phToMenu'))
    return out + FSHEET('phExpOn', 'Export', EXPROWS(), close='phClose', back='phToMenu')
def PHHIST():
    row = (f'<button type="button" role="option" aria-selected="{{{{h.on}}}}" onClick="{{{{h.pick}}}}" style="width: 100%; box-sizing: border-box; padding: 12px 16px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: {{{{h.bg}}}}; color: {INK}; font: inherit; text-align: left; display: flex; flex-direction: column; gap: 6px; cursor: pointer">'
           f'<span style="display: flex; align-items: baseline; gap: 8px"><span style="flex: 1; font-size: 16px; font-weight: 600">{{{{h.t}}}}</span><sc-if value="{{{{h.cur}}}}" hint-placeholder-val="{{{{false}}}}"><span style="font-size: 13px; color: {SOFT}">Current</span></sc-if></span>'
           f'<span style="display: flex; flex-wrap: wrap; gap: 4px"><sc-for list="{{{{h.what}}}}" as="w" hint-placeholder-count="1"><span style="height: 24px; padding: 0 8px; border-radius: 12px; background: {FILL}; font-size: 13px; display: flex; align-items: center; font-variant-numeric: tabular-nums">{{{{w}}}}</span></sc-for></span></button>')
    body = (f'<div role="listbox" aria-label="Saved moments" style="display: flex; flex-direction: column; overflow: hidden; {_CARD}"><sc-for list="{{{{histRows}}}}" as="h" hint-placeholder-count="4">{row}</sc-for></div>'
            f'<sc-if value="{{{{histOld}}}}" hint-placeholder-val="{{{{false}}}}"><button type="button" onClick="{{{{histRestore}}}}" style="height: 48px; border: 0; border-radius: 24px; background: {ACCENT}; color: {INK}; font: inherit; font-size: 16px; font-weight: 600; cursor: pointer">Restore this version</button></sc-if>')
    return FSHEET('histOn', 'Version history', body, close='closeHist', back='phHistBack')
def PHACTS(SET, shut, TOAST, menu):
    t = lambda m, u=False: TOAST(m, u)
    return (f"phToMenu: () => ({SET})({{ {menu}, hdPop: null }}), hdMidiBack: () => ({SET})({{ hdPop: null, {menu} }}), phDup: () => ({SET})({{ {shut}, {t("'Amazing Grace (copy) added to your songs'", True)} }}), phShare: () => ({SET})({{ {shut}, {t("'Link copied'")} }}), phPrint: () => ({SET})({{ {shut} }}), "
            f"phMidiGo: () => ({SET})({{ {shut}, hdPop: 'midi' }}), phKeysGo: () => ({SET})({{ {shut}, hdPop: 'keys' }}), phTrGo: () => ({SET})({{ {shut}, hdPop: 'tr' }}), phOptsGo: () => ({SET})({{ {shut}, hdPop: 'opts' }}), ")
def PHKEYS(S, SET, ids, TOAST):
    return ("...(() => { const P = " + S + ".ph ?? null; const o = { phMenu: () => (" + SET + ")({ ph: P === 'menu' ? null : 'menu', hdPop: null }), phMenuOn: P === 'menu', phMenuX: P === 'menu' ? 'true' : 'false', "
            "phMenuFg: P === 'menu' ? '#A8551F' : '#332921', phClose: () => (" + SET + ")({ ph: null }), " + PHACTS(SET, 'ph: null', TOAST, "ph: 'menu'") + "}; for (const id of " + repr(list(ids) + ['Exp']) + ") { o['ph' + id + 'On'] = P === id; o['ph' + id] = () => (" + SET + ")({ ph: P === id ? null : id, hdPop: null }); } o.phViewX = P === 'View' ? 'true' : 'false'; o.phViewFg = P === 'View' ? '#A8551F' : '#332921'; return o; })(),")

_DLGB = lambda l, h, bg: f'<button type="button" onClick="{{{{{h}}}}}" style="height: 44px; padding: 0 18px; border: 0; border-radius: 22px; background: {bg}; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer">{l}</button>'
DLGFOOT = lambda cancel, save: f'<div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px">' + _DLGB('Cancel', cancel, 'transparent') + _DLGB('Save', save, ACCENT) + '</div>'

_MSEG = 'height: 40px; box-sizing: border-box; padding: 0 16px 0 12px; border-radius: 20px; display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; text-decoration: none; white-space: nowrap'
MUSICI = f'<svg viewBox="0 0 24 24" width="18" height="18" {I}><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>'
def MODESW(on, practice_href, edit_href, compact=False):
    seg = lambda lab, ic, href, sel, key: (f'<a href="{href}" role="tab" aria-selected="{"true" if sel else "false"}"' + (f' aria-label="{lab}"' if compact else '') + f' data-tip="{lab} · {key}" style="flex: none; height: {44 if compact else 40}px; box-sizing: border-box; padding: 0 {12 if compact else 16}px; border-radius: {22 if compact else 20}px; '
                                          f'background: {ONB if sel else "transparent"}; color: {BAND if sel else ONB}; text-decoration: none; display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600">{ic}' + ('' if compact else f'<span>{lab}</span>') + '</a>')
    return (f'<div role="tablist" aria-label="Mode" style="flex: none; height: {44 if compact else 40}px; box-sizing: border-box; padding: 0; border-radius: {22 if compact else 20}px; box-shadow: {ONB_RING}; display: flex; align-items: center; gap: 2px; pointer-events: auto">'
            + seg('Practice', MUSICI, practice_href, on == 'play', 'P') + seg('Edit', PENI, edit_href, on == 'edit', 'E') + '</div>')

HDRPILL = f'flex: none; height: 48px; box-sizing: border-box; padding: 4px; border-radius: 24px; {GLASSFX}; display: flex; align-items: center; gap: 2px; pointer-events: auto'
HDRSEP = f'<span aria-hidden="true" style="flex: none; width: 1px; height: 20px; margin: 0 4px; background: {LINE}"></span>'

METI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M9 3h6l4 18H5z"></path><path d="M7.5 15h9"></path><path d="m12 15 5-9"></path></svg>'
_HB = 'flex: none; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 20px; display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer'
CABLEI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1"></path><path d="M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9"></path><path d="M21 21v-2h-4"></path><path d="M3 5h4V3"></path><path d="M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3"></path></svg>'
MIXI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"></path></svg>'
def HDRTRANSPORT(phone=False, play_off='', key_word='Transpose', loop_name='Loop', loop_key=' · L', met_more=' · press to change'):
    hb = _HB.replace('width: 40px; height: 40px; padding: 0; border: 0; border-radius: 20px', 'width: 44px; height: 44px; padding: 0; border: 0; border-radius: 22px') if phone else _HB
    b = lambda lab, tip, inner, act, look, extra='': f'<button type="button" aria-label="{lab}" data-tip="{tip}" onClick="{{{{{act}}}}}"{extra} style="{hb}; {look}">{inner}</button>'
    filled = f'background: {ONB}; color: {BAND}'
    lit = lambda k: f'background: {ONB}; color: {{{{{k}Ph}}}}'
    off = f' class="ibd" disabled="{{{{{play_off}}}}}"' if play_off else ''
    start = b('Go to start', 'Go to start · ⌃Space', '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="2.5" height="14" rx="1"></rect><path d="M19 6.3v11.4a1 1 0 0 1-1.5.86L9.4 13.3a1.5 1.5 0 0 1 0-2.6l8.1-5.26A1 1 0 0 1 19 6.3z"></path></svg>', 'hdStart', filled, off)
    play = (f'<div role="group" aria-label="Play" style="flex: none; display: flex; align-items: center; gap: 2px">'
            + b('{{hdPlayTip}}', '{{hdPlayTip}} · Space', '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="{{hdPlayD}}"></path></svg>', 'hdPlay', f'background: #EDC684; color: {BAND}', off)
            + f'<button type="button" aria-label="Playback options" data-tip="Playback options" aria-haspopup="dialog" aria-expanded="{{{{hdOptsX}}}}" onClick="{{{{hdOpts}}}}" style="flex: none; width: 24px; height: 40px; padding: 0; border: 0; border-radius: 12px; background: {{{{hdOptsBg}}}}; color: {ONB}; display: flex; align-items: center; justify-content: center; cursor: pointer">{CHEV_D}</button></div>')
    met = b('{{hdMetTip}}', '{{hdMetTip}}' + met_more, SZ(METI, 18) + '<sc-if value="{{hdMetOff}}" hint-placeholder-val="{{true}}"><span aria-hidden="true" style="position: absolute; width: 22px; height: 1.5px; border-radius: 1px; background: currentColor; transform: rotate(-45deg)"></span></sc-if>', 'hdMet', filled)
    loop = b(loop_name, '{{hdLoopTip}}' + loop_key, '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"></path><path d="M3 11v-1a4 4 0 0 1 4-4h14"></path><path d="m7 22-4-4 4-4"></path><path d="M21 13v1a4 4 0 0 1-4 4H3"></path></svg>', 'hdLoop', lit('hdLoop'), ' aria-pressed="{{hdLoopOn}}"' + off)
    tr = (f'<button type="button" aria-label="{{{{hdKeyL}}}}, {key_word}" data-tip="{key_word} · T" aria-haspopup="dialog" aria-expanded="{{{{hdTrX}}}}" onClick="{{{{hdTr}}}}" style="flex: none; height: 40px; padding: 0 12px 0 16px; border: 0; border-radius: 20px; background: {ONB}; color: {BAND}; font: inherit; font-size: 14px; font-weight: 600; white-space: nowrap; display: flex; align-items: center; gap: 4px; cursor: pointer">'
          f'{{{{hdKeyL}}}}<span aria-hidden="true" style="display: flex">{CHEV_D}</span></button>')
    midi = b('MIDI keyboard', 'MIDI keyboard', CABLEI, 'hdMidi', f'background: {{{{hdMidiBg}}}}; color: {ONB}', ' aria-haspopup="dialog" aria-expanded="{{hdMidiX}}"')
    if phone:
        play1 = b('{{hdPlayTip}}', '{{hdPlayTip}} · Space', '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="{{hdPlayD}}"></path></svg>', 'hdPlay', f'background: #EDC684; color: {BAND}')
        return f'<div role="toolbar" aria-label="Transport" style="flex: none; display: flex; align-items: center; gap: 2px">{start}{play1}{met}{loop}</div>'
    return f'<div role="toolbar" aria-label="Transport" style="flex: none; display: flex; align-items: center; gap: 8px">{start}{play}{met}{loop}{tr}{midi}</div>'

BANDNARROW = '<style>@container band (max-width: 1279px) { [data-band] [data-wide] { display: none } [data-band] [data-hist] { width: 40px; padding: 0; justify-content: center } }</style>'
def BANDHDR(close_href, mode, practice_href, edit_href, right='', over=False, song=()):
    x = (f'<a href="{close_href}" aria-label="Close" data-tip="Close · Esc" style="flex: none; width: 40px; height: 40px; border-radius: 20px; color: {ONB}; display: flex; align-items: center; justify-content: center">'
         '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg></a>')
    return (f'<header data-band style="{"position: absolute; z-index: 48; left: 0; right: 0; top: 0" if over else "flex: none; position: relative; z-index: 20"}; container: band / inline-size; height: 64px; box-sizing: border-box; padding: 0 16px 0 12px; display: flex; align-items: center; gap: 12px; background: {BAND}; color: {ONB}">'
            f'{BANDNARROW}{x}{SONGMENU("RecordingsLaptop.dc.html", extra=song)}{HDRTRANSPORT()}{MODESW(mode, practice_href, edit_href)}<span style="flex: 1"></span>{right}</header>')

_HPOP = f'position: absolute; z-index: 61; box-sizing: border-box; border-radius: 16px; background: {PAGE}; padding: 12px 12px 8px; box-shadow: 0 0 0 1px {LINE}, {SHADOW}; display: flex; flex-direction: column; gap: 4px'
_HCAP = lambda t: f'<h3 style="margin: 0; font-size: 15px; font-weight: 600">{t}</h3>'
def _HPOPOVER(cond, title, body, pos, w, phone=False, back=None):
    if phone:
        return BSHEET(cond, title, f'<div style="display: flex; flex-direction: column; overflow: hidden; padding-inline: 12px; {_CARD}">{body}</div>', done=None, close='hdClose', back=DRAWERBACK(back) if back else '')
    return (f'<sc-if value="{{{{{cond}}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{hdClose}}}}" style="position: absolute; inset: 0; z-index: 60"></div>'
            f'<section role="dialog" aria-label="{title}" style="{_HPOP}; {pos}; width: {w}px"><h2 style="margin: 0; padding: 4px 0 4px; font-size: 15px; font-weight: 600">{title}</h2>{body}</section></sc-if>')
def _HVOLROW(i):
    ib = lambda lab, act, on, svg: f'<button type="button" aria-label="{lab} {{{{p.name}}}}" data-tip="{lab}" aria-pressed="{{{{p.{on}}}}}" onClick="{{{{p.{act}}}}}" style="flex: none; width: 44px; height: 44px; border: 0; border-radius: 22px; background: {{{{p.{on}Bg}}}}; color: {{{{p.{on}Fg}}}}; display: flex; align-items: center; justify-content: center; cursor: pointer">{svg}</button>'
    return (f'<div style="display: flex; flex-direction: column"><div style="min-height: 44px; display: flex; align-items: center; gap: 4px"><span style="flex: 1; font-size: 15px; font-weight: 600">{{{{p.name}}}}</span>'
            + ib('Solo', 'doSolo', 'solo', SOLOS)
            + MUTEB(44) + '</div>'
            + f'<div style="display: flex; align-items: center; gap: 12px"><input type="range" min="0" max="100" step="5" value="{{{{p.v}}}}" onChange="{{{{p.setV}}}}" aria-label="{{{{p.name}}}} volume" style="flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: {INK}"><span style="width: 40px; text-align: right; font-size: 14px; font-variant-numeric: tabular-nums">{{{{p.v}}}}%</span></div></div>')
def TRROWS(big=False):
    qb2 = lambda lab, act, svg: f'<button type="button" aria-label="{lab}" onClick="{{{{{act}}}}}" disabled="{{{{{act}Dis}}}}" style="flex: none; width: 40px; height: 40px; border: 0; border-radius: 20px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">{svg}</button>'
    semis = (f'<div style="min-height: 44px; display: flex; align-items: center; gap: 4px; padding: 0 8px 0 12px"><span style="flex: 1; font-size: 15px">Semitones</span>' + qb2('Down a semitone', 'hdTrDown', STEP_MINUS)
             + f'<span style="min-width: 44px; text-align: center; font-size: 15px; font-variant-numeric: tabular-nums">{{{{hdTrL}}}}</span>' + qb2('Up a semitone', 'hdTrUp', STEP_PLUS) + '</div>')
    inset, fs = (16, 16) if big else (12, 15)
    keyrow = f'<div style="min-height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 {inset}px; box-shadow: inset 0 1px 0 {LINE}"><span style="flex: 1; font-size: {fs}px">Key</span><span style="font-size: {fs}px; color: {SOFT}">{{{{hdKeyL}}}}</span></div>'
    back = (f'<sc-if value="{{{{hdTrMoved}}}}" hint-placeholder-val="{{{{false}}}}"><button type="button" onClick="{{{{hdTrReset}}}}" style="width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 {inset}px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: #356A8C; font: inherit; font-size: {fs}px; text-align: left; cursor: pointer">Back to G major</button></sc-if>')
    if not big:
        return f'<div style="display: flex; flex-direction: column; margin: 0 -12px">{semis}{keyrow}{back}</div>'
    semis = (f'<div style="min-height: 56px; display: flex; align-items: center; gap: 12px; padding: 6px 6px 6px 16px"><span style="flex: 1; font-size: 16px">Semitones</span>'
             + STEPPER('hdTrL', 'hdTrDown', 'hdTrUp', w=56, dis=True, less='Down a semitone', more='Up a semitone') + '</div>')
    return f'<div style="display: flex; flex-direction: column; overflow: hidden; {_CARD}">{semis}{keyrow}{back}</div>'
DRAWERBACK = lambda act: f'<button type="button" aria-label="Back" data-tip="Back" onClick="{{{{{act}}}}}" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">{CHEV_L}</button>'
def _DRAWERSEG(label, lst, first=False):
    line = '' if first else f'; box-shadow: inset 0 1px 0 {LINE}'
    return (f'<div role="group" aria-label="{label}" style="display: flex; flex-direction: column; gap: 8px; padding: 12px 12px 12px 16px{line}">'
            f'<span style="font-size: 16px">{label}</span>{SEGC(lst, fill=True)}</div>')
def OPTSDRAWER(practice, speed):
    step = (f'<div style="min-height: 56px; display: flex; align-items: center; gap: 12px; padding: 6px 6px 6px 16px">'
            f'<span style="flex: 1; font-size: 16px">Playback speed</span>' + STEPPER('hdSpeedL', 'hdSlower', 'hdFaster', w=56, dis=True, less='Slower', more='Faster') + '</div>')
    segs = ((_DRAWERSEG('Mode', 'selModeOpts') + _DRAWERSEG('Hands', 'selHandsOpts')) if practice else '') + _DRAWERSEG('Metronome', 'selMetOpts')
    aud = FROWS([('Aud', 'Audio', '{{hdRoomL}}', 'hdGoAud')], fs=16)
    big = lambda row: row.replace('min-height: 44px;', 'min-height: 56px;', 1).replace('padding: 0 8px 0 12px;', 'padding: 0 8px 0 16px;', 1).replace('font-size: 15px">', 'font-size: 16px">', 1)
    feel = big(SELROW('Espressivo', 'selEsp')) + big(SELROW('Rubato', 'selRub'))
    bigsw = lambda row: row.replace('min-height: 44px; box-sizing: border-box; padding: 0 12px;', 'min-height: 56px; box-sizing: border-box; padding: 0 16px;', 1).replace('font-size: 15px; display: flex', 'font-size: 16px; display: flex', 1)
    reps = bigsw(SWITCHROW('Balance voices', 'hdBalOn', 'hdBal', 'hdBalTr', 'hdBalKn')) + bigsw(SWITCHROW('Play repeats', 'hdRepOn', 'hdRep', 'hdRepTr', 'hdRepKn')) + bigsw(SWITCHROW('Repeats after D.C. and D.S.', 'hdAgainOn', 'hdAgain', 'hdAgainTr', 'hdAgainKn')) + (f'<div style="min-height: 56px; display: flex; align-items: center; gap: 12px; padding: 6px 6px 6px 16px; box-shadow: inset 0 1px 0 {LINE}"><span style="flex: 1; font-size: 16px">Gap after final barlines</span>' + STEPPER('hdGapL', 'hdGapDn', 'hdGapUp', w=56, less='Shorter', more='Longer') + '</div>') + bigsw(SWITCHROW('Low-CPU playback', 'hdLowOn', 'hdLow', 'hdLowTr', 'hdLowKn')) + NOTESOFF(big=True)
    return (f'<div style="display: flex; flex-direction: column; overflow: hidden; {_CARD}">{step}{segs}{feel}{reps}</div>'
            f'<div style="overflow: hidden; {_CARD}">{aud}</div>')
def NOTESOFF(big=False):
    return (f'<button type="button" onClick="{{{{hdNotesOff}}}}" style="width: 100%; min-height: {56 if big else 44}px; box-sizing: border-box; padding: 0 {16 if big else 12}px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: {INK}; font: inherit; font-size: {16 if big else 15}px; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer">'
            f'<span style="flex: 1; min-width: 0">All notes off</span>' + ('' if big else f'<kbd style="font: inherit; font-size: 13px; color: {SOFT}">⇧O</kbd>') + '</button>')
def HDRPOPS(practice, opts_left, tr_left, midi_left, keys_right=None, phone=False):
    rows = lambda *r: f'<div style="display: flex; flex-direction: column; margin: 0 -12px">{"".join(r)}</div>'
    qb = lambda lab, act, svg: f'<button type="button" aria-label="{lab}" onClick="{{{{{act}}}}}" disabled="{{{{{act}Dis}}}}" style="flex: none; width: 40px; height: 40px; border: 0; border-radius: 20px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">{svg}</button>'
    speed = (f'<div style="min-height: 44px; display: flex; align-items: center; gap: 4px; padding: 0 8px 0 12px;' + (f' box-shadow: inset 0 1px 0 {LINE}' if practice else '') + '">'
             f'<span style="flex: 1; font-size: 15px">Playback speed</span>' + qb('Slower', 'hdSlower', STEP_MINUS)
             + f'<span style="min-width: 44px; text-align: center; font-size: 15px; font-variant-numeric: tabular-nums">{{{{hdSpeedL}}}}</span>' + qb('Faster', 'hdFaster', STEP_PLUS) + '</div>')
    met = SELROW('Metronome', 'selMet', practice) if phone else ''
    if phone and not practice:
        speed = speed.replace('padding: 0 8px 0 12px;', f'padding: 0 8px 0 12px; box-shadow: inset 0 1px 0 {LINE}', 1)
    if phone:
        opts = rows(*((SELROW('Mode', 'selMode', False), SELROW('Hands', 'selHands')) if practice else ()), met, speed)
    else:
        opts = rows(speed.replace(f' box-shadow: inset 0 1px 0 {LINE}', '', 1), *((SELROW('Mode', 'selMode'), SELROW('Hands', 'selHands')) if practice else ()), SELROW('Espressivo', 'selEsp'), SELROW('Rubato', 'selRub'), SWITCHROW('Balance voices', 'hdBalOn', 'hdBal', 'hdBalTr', 'hdBalKn'), SWITCHROW('Play repeats', 'hdRepOn', 'hdRep', 'hdRepTr', 'hdRepKn'), SWITCHROW('Repeats after D.C. and D.S.', 'hdAgainOn', 'hdAgain', 'hdAgainTr', 'hdAgainKn'), (f'<div style="min-height: 44px; display: flex; align-items: center; gap: 4px; padding: 0 8px 0 12px; box-shadow: inset 0 1px 0 {LINE}"><span style="flex: 1; font-size: 15px">Gap after final barlines</span>' + qb('Shorter', 'hdGapDn', STEP_MINUS) + f'<span style="min-width: 44px; text-align: center; font-size: 15px; font-variant-numeric: tabular-nums">{{{{hdGapL}}}}</span>' + qb('Longer', 'hdGapUp', STEP_PLUS) + '</div>'), SWITCHROW('Low-CPU playback', 'hdLowOn', 'hdLow', 'hdLowTr', 'hdLowKn'), NOTESOFF())
    if phone:
        out = BSHEET('hdOptsMain', 'Playback options', OPTSDRAWER(practice, speed), done=None, close='hdClose')
        out += BSHEET('hdSubAudOn', 'Audio', AUDPANEL(phone=True), done=None, close='hdClose', back=DRAWERBACK('hdSubBack'))
    else:
        out = _HPOPOVER('hdOptsOn', 'Playback options', opts, f'left: {opts_left}px; top: 65px', 320, phone)
    snd = SWITCHROW('Sound from the app', 'hdSndOn', 'hdSnd', 'hdSndTr', 'hdSndKn')
    none = (f'<div style="padding: 10px 12px 12px; box-shadow: inset 0 1px 0 {LINE}; font-size: 15px; line-height: 1.4; color: {SOFT}">'
            'Plug in a keyboard by USB or pair it by Bluetooth, then press a key.</div>')
    rec = (f'<button type="button" aria-pressed="{{{{hdRecOn}}}}" onClick="{{{{hdRec}}}}" style="width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 8px 0 12px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 10px; text-align: left; cursor: pointer">'
           f'<span aria-hidden="true" style="flex: none; width: 12px; height: 12px; border-radius: {{{{hdRecR}}}}; background: #D2483A"></span><span style="flex: 1">{{{{hdRecL}}}}</span>' + ('' if phone else f'<span style="font-size: 13px; color: {SOFT}">R</span>') + '</button>')
    rec += (f'<button type="button" onClick="{{{{hdRetro}}}}" style="width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 8px 0 10px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 8px; text-align: left; cursor: pointer">'
            f'<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex: none"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg><span style="flex: 1">Retrospective record</span>' + ('' if phone else f'<span style="font-size: 13px; color: {SOFT}">⌘⌥R</span>') + '</button>')
    out += (BSHEET('hdTrOn', 'Transpose', TRROWS(True), done=None, close='hdClose') if phone
            else _HPOPOVER('hdTrOn', 'Transpose', TRROWS(), f'left: {tr_left}px; top: 65px', 300))
    out += _HPOPOVER('hdMidiOn', 'MIDI keyboard', rows(SELROW('Keyboard', 'selMidi', False),
        f'<sc-if value="{{{{hdMidiAny}}}}" hint-placeholder-val="{{{{true}}}}">' + snd + rec + '</sc-if>',
        f'<sc-if value="{{{{hdMidiNone}}}}" hint-placeholder-val="{{{{false}}}}">' + none + '</sc-if>'), f'left: {midi_left}px; top: 65px', 320, phone, back='hdMidiBack')
    if keys_right is not None:
        if phone:
            out += BSHEET('hdKeysMain', 'Piano keys', f'<div style="display: flex; flex-direction: column; overflow: hidden; {_CARD}">' + _DRAWERSEG('Piano', 'selKbOpts', first=True) + _DRAWERSEG('Labels', 'selLabOpts') + '</div>', done=None, close='hdClose')
        else:
            out += _HPOPOVER('hdKeysOn', 'Piano keys', rows(SELROW('Piano', 'selKb', False), SELROW('Labels', 'selLab')), f'right: {keys_right}px; top: 65px', 320, phone)
    return out
TAPI = _LI('<path d="M22 14a8 8 0 0 1-8 8"></path><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"></path><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"></path><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"></path><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"></path>')
MICI = _LI('<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"></path><path d="M19 11a7 7 0 0 1-14 0M12 18v3"></path>')
_ACARD = f'box-sizing: border-box; border-radius: 14px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}; padding: 4px 8px 4px 16px; display: flex; flex-direction: column'
def _ALEVEL(lab, val, setv):
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding-right: 8px"><input type="range" min="0" max="100" step="5" value="{{{{{val}}}}}" onChange="{{{{{setv}}}}}" aria-label="{lab} volume" style="flex: 1; min-width: 0; height: 40px; margin: 0; accent-color: {INK}">'
            f'<span style="flex: none; width: 40px; text-align: right; font-size: 14px; font-variant-numeric: tabular-nums">{{{{{val}}}}}%</span></div>')
def _APAN():
    return (f'<div style="display: flex; align-items: center; gap: 12px; padding-right: 8px"><span style="flex: none; width: 28px; font-size: 13px; color: {SOFT}">Pan</span><input type="range" min="-100" max="100" step="10" value="{{{{p.pan}}}}" onChange="{{{{p.setPan}}}}" aria-label="{{{{p.name}}}} pan" aria-valuetext="{{{{p.panL}}}}" style="flex: 1; min-width: 0; height: 40px; margin: 0; accent-color: {INK}">'
            f'<span style="flex: none; width: 40px; text-align: right; font-size: 14px; font-variant-numeric: tabular-nums">{{{{p.panL}}}}</span></div>')
_LT_BPM = [96, 98, 100, 97, 94, 92, 90, 93, 96, 99, 102, 104, 103, 100, 97, 95, 92, 88, 86, 90, 94, 96, 98, 97, 96, 95, 94, 92, 90, 86, 82, 78]
def _ltgraph():
    x0, x1, top, mid, bot = 32, 300, 8, 40, 72
    lo, hi = 72, 120
    y = lambda bpm: bot - (bpm - lo) / (hi - lo) * (bot - top)
    step = (x1 - x0) / (len(_LT_BPM) - 1)
    pts = ' '.join(f'{x0 + i * step:.1f},{y(b):.1f}' for i, b in enumerate(_LT_BPM))
    bars = ''.join(f'<line x1="{x0 + i * 4 * step:.1f}" x2="{x0 + i * 4 * step:.1f}" y1="{top}" y2="{bot}" stroke="{LINE}" stroke-width="1"/>' for i in range(8))
    nums = ''.join(f'<text x="{x0 + i * 4 * step:.1f}" y="88" font-size="12" fill="{SOFT}">{i + 1}</text>' for i in (0, 3, 7))
    axis = ''.join(f'<text x="0" y="{y(b) + 4:.1f}" font-size="12" fill="{SOFT}" style="font-variant-numeric: tabular-nums">{b}</text>' for b in (120, 96, 72))
    return (f'<div style="border-top: 1px solid {LINE}; padding: 12px 16px 8px"><svg role="img" aria-label="Recorded tempo, bars 1 to 8, written 96" viewBox="0 0 300 92" style="display: block; width: 100%; height: auto; overflow: visible">'
            f'{bars}<line x1="{x0}" x2="{x1}" y1="{y(96):.1f}" y2="{y(96):.1f}" stroke="{SOFT}" stroke-width="1" stroke-dasharray="3 3"/>'
            f'<polyline points="{pts}" fill="none" stroke="{INK}" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/>{axis}{nums}</svg></div>')
LTGRAPH = _ltgraph()
def AUDPANEL(phone=False):
    d = 44 if phone else 40
    ib = lambda lab, act, on, svg: f'<button type="button" aria-label="{lab} {{{{p.name}}}}" data-tip="{lab}" aria-pressed="{{{{p.{on}}}}}" onClick="{{{{p.{act}}}}}" style="flex: none; width: {d}px; height: {d}px; border: 0; border-radius: {d // 2}px; background: {{{{p.{on}Bg}}}}; color: {{{{p.{on}Fg}}}}; display: flex; align-items: center; justify-content: center; cursor: pointer">{svg}</button>'
    room = f'<section aria-label="Room" style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 15px; font-weight: 600">Room</h3>{SEGC("hdRooms", 36, 14, True)}</section>'
    tune = f'<div style="min-height: 48px; display: flex; align-items: center; gap: 12px"><span style="flex: 1; min-width: 0; font-size: 15px">Concert pitch</span>' + STEPPER('hdTuneL', 'hdTuneDn', 'hdTuneUp', 96, less='Lower', more='Higher') + '</div>'
    tuning = f'<section aria-label="Tuning" style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 15px; font-weight: 600">Tuning</h3>{tune}</section>'
    live = (f'<div style="{_ACARD}; padding: 0">' + SWITCHROW('Play live tempo', 'hdLtOn', 'hdLt', 'hdLtTr', 'hdLtKn', line=False)
            + f'<sc-if value="{{{{hdLtSome}}}}" hint-placeholder-val="{{{{false}}}}">{LTGRAPH}</sc-if></div>'
            + f'<div style="{_ACARD}; padding: 0">' + SWITCHROW('Count-in', 'hdLtCntOn', 'hdLtCnt', 'hdLtCntTr', 'hdLtCntKn', line=False) + f'<div style="box-shadow: inset 0 1px 0 {LINE}; padding: 8px 12px 12px; display: flex; flex-direction: column; gap: 8px"><div style="font-size: 15px">Tap points</div>' + SEGC('hdLtPts', 36, 14, True) + '</div>' + SWITCHROW('Beat multiples', 'hdLtMulOn', 'hdLtMul', 'hdLtMulTr', 'hdLtMulKn')
            + f'<div style="box-shadow: inset 0 1px 0 {LINE}; padding: 8px 12px 4px"><div style="font-size: 15px">Sensitivity</div><div style="display: flex; align-items: center; gap: 12px"><span style="flex: none; font-size: 13px; color: {SOFT}">Smooth</span><input type="range" min="0" max="100" step="10" value="{{{{hdLtSens}}}}" onChange="{{{{hdLtSensSet}}}}" aria-label="Sensitivity" aria-valuetext="{{{{hdLtSensL}}}}" style="flex: 1; min-width: 0; height: 40px; margin: 0; accent-color: {INK}"><span style="flex: none; font-size: 13px; color: {SOFT}">Follow</span></div></div></div>'
            + '<div style="display: flex; gap: 8px">' + BTN('{{hdLtRecL}}', 'hdLtRec', kind='quiet', h=44) + BTN('Clear', 'hdLtClr', kind='quiet', h=44, attrs='disabled="{{hdLtNone}}" ') + '</div>')
    livesec = f'<section aria-label="Live tempo" style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 15px; font-weight: 600">Live tempo</h3>{live}</section>'
    master = (f'<div style="{_ACARD}"><div style="min-height: 44px; display: flex; align-items: center"><span style="flex: 1; font-size: 15px; font-weight: 600">Master volume</span></div>'
              + _ALEVEL('Master', 'hdVolM', 'hdSetVolM') + '</div>')
    part = (f'<div style="{_ACARD}"><div style="min-height: 44px; display: flex; align-items: center; gap: 4px"><span aria-hidden="true" style="flex: none; display: flex; margin-right: 8px; color: {SOFT}"><sc-if value="{{{{p.isVoice}}}}" hint-placeholder-val="{{{{false}}}}">{MICI}</sc-if><sc-if value="{{{{p.isKeys}}}}" hint-placeholder-val="{{{{true}}}}">{SZ(KEYSI, 20)}</sc-if></span>'
            f'<span style="flex: 1; min-width: 0; font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{p.name}}}}</span>'
            + (f'<button type="button" aria-label="Test sound {{{{p.name}}}}" data-tip="Test sound" onClick="{{{{hdTest}}}}" style="flex: none; width: {d}px; height: {d}px; border: 0; border-radius: {d // 2}px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center; cursor: pointer">' + PLAY.replace('width="22" height="22"', 'width="18" height="18"') + '</button>') + ib('Solo', 'doSolo', 'solo', SOLOS) + MUTEB(d) + '</div>' + _ALEVEL('{{p.name}}', 'p.v', 'p.setV') + _APAN() + '</div>')
    parts = f'<section aria-label="Volume" style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; font-size: 15px; font-weight: 600">Volume</h3>{master}<sc-for list="{{{{hdParts}}}}" as="p" hint-placeholder-count="2">{part}</sc-for></section>'
    if phone:
        return f'<div style="display: flex; flex-direction: column; gap: 24px; padding: 4px 0 0">{room}{tuning}{livesec}{parts}</div>'
    return ('<div style="display: flex; flex-direction: column">' + FOLD('Room', WAVESI, 'Room', SEGC('hdRooms', 36, 14, True), first=True)
            + FOLD('Tune', GAUGEI, 'Tuning', tune)
            + FOLD('Live', TAPI, 'Live tempo', live)
            + FOLD('Vol', AUDIOI, 'Volume', master + f'<sc-for list="{{{{hdParts}}}}" as="p" hint-placeholder-count="2">{part}</sc-for>') + '</div>')
HDRKEYSBTN = (f'<button type="button" aria-label="Piano keys" data-tip="Piano keys · K" aria-haspopup="dialog" aria-expanded="{{{{hdKeysOn}}}}" onClick="{{{{hdKeys}}}}" style="{_HB}">'
              + SZ(KEYSI, 20) + '</button>').replace(f'style="{_HB}"', f'style="{_HB}; background: {{{{hdKeysBg}}}}; color: {ONB}"', 1)
def HDRKEYS(S, SET, TOAST, play, playing, loop, loop_on, loop_tip, parts):
    P = repr([list(x) for x in parts])
    return ('...(() => { const S = ' + S + ', SET = ' + SET + '; const pop = S.hdPop ?? null; const sub = pop ? (S.hdSub ?? null) : null; const shut = { hdPop: null, hdSub: null };'
            " const tg = (k) => () => SET({ hdPop: pop === k ? null : k, hdSub: null }); const SUBS = {}; for (const k of ['Mode', 'Hands', 'Aud', 'Met', 'Speed']) { SUBS['hdSub' + k + 'On'] = sub === k; SUBS['hdGo' + k] = () => SET({ hdSub: k }); }"
            " const sg = (list, cur, pick) => list.map(([id, l]) => ({ l, on: id === cur ? 'true' : 'false', bg: id === cur ? '#FEFDFB' : 'transparent', sh: id === cur ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: id === cur ? 600 : 500, pick: () => pick(id) }));"
            " const sp = S.speed ?? 100; const met = S.metro ? 'on' : (S.countBars ?? 1) ? 'count' : 'off'; const NEXT = { count: 'on', on: 'off', off: 'count' }; const MN = { count: 'Metronome: count-in', on: 'Metronome: on', off: 'Metronome: off' };"
            " const hands = (S.showR ?? 'show') === 'hide' ? 'lh' : (S.showL ?? 'show') === 'hide' ? 'rh' : 'both'; const rec = !!S.rec; const solo = S.solo ?? null; const mute = S.mute ?? []; const half = S.half ?? [];"
            " const kb = S.keys === false ? 'off' : (S.kbStyle ?? '3d'); const tr = S.trans ?? 0; const KEYS = ['G major', 'A♭ major', 'A major', 'B♭ major', 'B major', 'C major', 'D♭ major', 'D major', 'E♭ major', 'E major', 'F major', 'F♯ major'];"
            " const tune = S.tune ?? 440; return { ...SUBS, hdTuneL: 'A = ' + tune + ' Hz', hdTuneDn: () => SET({ tune: Math.max(415, tune - 1) }), hdTuneUp: () => SET({ tune: Math.min(466, tune + 1) }), hdLtOn: (S.lt && S.ltOn !== false) ? 'true' : 'false', hdLtTr: (S.lt && S.ltOn !== false) ? '#44684A' : '#DAD1C8', hdLtKn: (S.lt && S.ltOn !== false) ? 22 : 2, hdLt: () => S.lt && SET({ ltOn: S.ltOn === false }), hdLtNone: S.lt ? null : 'true', hdLtSome: !!S.lt, hdTest: () => {}, hdGapL: (S.gap ?? 2) + ' s', hdGapDn: () => SET({ gap: Math.max(0, (S.gap ?? 2) - 0.5) }), hdGapUp: () => SET({ gap: Math.min(10, (S.gap ?? 2) + 0.5) }), hdGapDnDis: (S.gap ?? 2) <= 0 ? 'true' : null, hdGapUpDis: (S.gap ?? 2) >= 10 ? 'true' : null, hdNotesOff: () => SET({ " + TOAST("'All notes off'") + " }), hdLtPts: [['beat', 'Beat'], ['half', 'Half bar'], ['bar', 'Bar']].map(([id, l]) => { const on = (S.ltPts ?? 'beat') === id; return { l, on: on ? 'true' : 'false', bg: on ? '#FEFDFB' : 'transparent', sh: on ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: on ? 600 : 500, pick: () => SET({ ltPts: id }) }; }), hdLtCntOn: S.ltCnt === false ? 'false' : 'true', hdLtCntTr: S.ltCnt === false ? '#DAD1C8' : '#44684A', hdLtCntKn: S.ltCnt === false ? 2 : 22, hdLtCnt: () => SET({ ltCnt: S.ltCnt === false }), hdLtMulOn: S.ltMul === false ? 'false' : 'true', hdLtMulTr: S.ltMul === false ? '#DAD1C8' : '#44684A', hdLtMulKn: S.ltMul === false ? 2 : 22, hdLtMul: () => SET({ ltMul: S.ltMul === false }), hdLtSens: S.ltSens ?? 50, hdLtSensL: (S.ltSens ?? 50) + '%', hdLtSensSet: (e) => SET({ ltSens: Number(e.target.value) }), hdLtRecL: S.ltRec ? 'Stop' : 'Record', hdLtRec: () => SET(S.ltRec ? { ltRec: false, lt: true, ltOn: true, " + TOAST("'Live tempo kept · bars 1–8'") + " } : { ltRec: true, " + TOAST("'Tap Space on each beat'") + " }), hdLtClr: () => SET({ lt: false, " + TOAST("'Live tempo cleared'") + " }), hdSubBack: () => SET({ hdSub: null }), hdOptsMain: pop === 'opts' && !sub, hdKeysMain: pop === 'keys' && !sub, hdClose: () => SET(shut), hdStart: () => SET({ bar: 1, beat: 1, ...shut }), hdPlay: " + play + ", hdPlayTip: (" + playing + ") ? 'Pause' : 'Play',"
            " hdPlayD: (" + playing + ") ? 'M7 4h4v16H7zM13 4h4v16h-4z' : 'M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z',"
            " hdOpts: tg('opts'), hdOptsOn: pop === 'opts', hdOptsX: pop === 'opts' ? 'true' : 'false',"
            " hdMet: () => { const n = NEXT[met]; SET({ metro: n === 'on', countBars: n === 'off' ? 0 : 1, " + TOAST("MN[n]") + " }); }, hdMetTip: MN[met], hdMetOff: met === 'off', "
            " hdLoop: " + loop + ", hdLoopOn: (" + loop_on + ") ? 'true' : 'false', hdLoopPh: (" + loop_on + ") ? '#A8551F' : '#332921', hdLoopTip: " + loop_tip + ","
            " hdTr: tg('tr'), hdTrOn: pop === 'tr', hdTrX: pop === 'tr' ? 'true' : 'false', hdTrL: (tr > 0 ? '+' : tr < 0 ? '−' : '') + Math.abs(tr), hdKeyL: KEYS[((tr % 12) + 12) % 12], hdTrUp: () => SET({ trans: Math.min(11, tr + 1) }), hdTrDown: () => SET({ trans: Math.max(-11, tr - 1) }), hdTrUpDis: tr >= 11, hdTrDownDis: tr <= -11, hdTrMoved: tr !== 0, hdTrReset: () => SET({ trans: 0 }), hdMidi: tg('midi'), hdMidiAny: (S.midiDev ?? 'fp30') !== 'none', hdMidiNone: (S.midiDev ?? 'fp30') === 'none', hdSnd: () => SET({ midiSnd: !S.midiSnd }), hdSndOn: S.midiSnd ? 'true' : 'false', hdSndTr: S.midiSnd ? '#44684A' : '#DAD1C8', hdSndKn: S.midiSnd ? 22 : 2, hdBal: () => SET({ noBalance: !S.noBalance }), hdBalOn: S.noBalance ? 'false' : 'true', hdBalTr: S.noBalance ? '#DAD1C8' : '#44684A', hdBalKn: S.noBalance ? 2 : 22, hdRep: () => SET({ noRepeats: !S.noRepeats }), hdAgain: () => SET({ again: !S.again }), hdLow: () => SET({ lowCpu: !S.lowCpu }), hdLowOn: S.lowCpu ? 'true' : 'false', hdLowTr: S.lowCpu ? '#44684A' : '#DAD1C8', hdLowKn: S.lowCpu ? 22 : 2, hdAgainOn: S.again ? 'true' : 'false', hdAgainTr: S.again ? '#44684A' : '#DAD1C8', hdAgainKn: S.again ? 22 : 2, hdRepOn: S.noRepeats ? 'false' : 'true', hdRepTr: S.noRepeats ? '#DAD1C8' : '#44684A', hdRepKn: S.noRepeats ? 2 : 22, hdMidiOn: pop === 'midi', hdMidiX: pop === 'midi' ? 'true' : 'false', hdMidiBg: pop === 'midi' ? 'rgba(254,253,251,.16)' : 'transparent', hdOptsBg: pop === 'opts' ? 'rgba(254,253,251,.16)' : 'transparent', hdKeys: tg('keys'), hdKeysOn: pop === 'keys', hdKeysBg: pop === 'keys' ? 'rgba(254,253,251,.16)' : 'transparent', hdKeysPh: pop === 'keys' || kb !== 'off' ? '#A8551F' : '#332921', hdOptsPh: pop === 'opts' ? '#A8551F' : '#332921',"
            " hdRooms: ['Off', 'Studio', 'Hall', 'Cathedral'].map((l) => { const on = (S.room ?? 'Off') === l; return { l, on: on ? 'true' : 'false', bg: on ? '#FEFDFB' : 'transparent', sh: on ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: on ? 600 : 500, pick: () => SET({ room: l }) }; }),"
            " hdRec: () => SET({ rec: !rec, " + TOAST("rec ? 'Recording stopped · Recording 4 kept' : 'Recording · play on your keyboard'") + " }), hdRetro: () => SET({ " + TOAST("'Recording 4 kept · what you just played'") + " }), hdRecOn: rec ? 'true' : 'false', hdRecL: rec ? 'Stop recording' : 'Record', hdRecR: rec ? '2px' : '6px',"
            " hdSpeedL: (sp / 100).toFixed(1) + '×', hdSlower: () => SET({ speed: Math.max(20, sp - 10) }), hdFaster: () => SET({ speed: Math.min(200, sp + 10) }), hdSlowerDis: sp <= 20, hdFasterDis: sp >= 200,"
            " hdVolM: S.volM ?? 100, hdRoomL: (S.volM ?? 100) + '%', hdSetVolM: (e) => SET({ volM: Number(e.target.value) }),"
            " hdParts: " + P + ".map(([id, name]) => { const so = solo === id, mu = mute.includes(id), hf = half.includes(id); const v = S['vol' + id] ?? 100; const pan = S['pan' + id] ?? 0; return { name, isVoice: id === 'V', isKeys: id !== 'V', v, setV: (e) => SET({ ['vol' + id]: Number(e.target.value) }), pan, panL: pan === 0 ? 'C' : (pan < 0 ? 'L ' : 'R ') + Math.abs(pan), setPan: (e) => SET({ ['pan' + id]: Number(e.target.value) }),"
            " solo: so ? 'true' : 'false', soloBg: so ? '#332921' : 'transparent', soloFg: so ? '#FEFDFB' : '#332921', mute: mu ? 'true' : hf ? 'mixed' : 'false', muteBg: mu ? '#332921' : hf ? '#EEE9E2' : 'transparent', muteFg: mu ? '#FEFDFB' : '#332921', muteHalf: hf, muteFull: !hf, muteL: (mu ? 'Unmute ' : hf ? 'Mute ' : 'Half mute ') + name, muteTip: mu ? 'Muted · press to unmute' : hf ? 'Half muted · press to mute' : 'Half mute, then mute',"
            " doSolo: () => SET({ solo: so ? null : id }), doMute: () => SET(mu ? { mute: mute.filter((m) => m !== id) } : hf ? { half: half.filter((m) => m !== id), mute: [...mute, id] } : { half: [...half, id] }) }; }) }; })(), "
            + SELKEYS(S, '(' + SET + ')', [('selMode', [('play', 'Listen'), ('wait', 'Wait')], f"({S}.mode === 'wait' ? 'wait' : 'play')", f"(id) => ({SET})({{ mode: id }})"),
                                       ('selHands', [('both', 'Both hands'), ('rh', 'Right hand'), ('lh', 'Left hand')], f"(({S}.showR ?? 'show') === 'hide' ? 'lh' : ({S}.showL ?? 'show') === 'hide' ? 'rh' : 'both')", f"(id) => ({SET})({{ showR: id === 'lh' ? 'hide' : 'show', showL: id === 'rh' ? 'hide' : 'show' }})"),
                                       ('selEsp', [('meccanico', 'Meccanico'), ('senza', 'Senza espressivo'), ('poco', 'Poco espressivo'), ('espressivo', 'Espressivo'), ('molto', 'Molto espressivo')], f"({S}.esp ?? 'espressivo')", f"(id) => ({SET})({{ esp: id }})"),
                                       ('selRub', [('meccanico', 'Meccanico'), ('senza', 'Senza rubato'), ('poco', 'Poco rubato'), ('rubato', 'Rubato'), ('piu', 'Più rubato'), ('molto', 'Molto rubato')], f"({S}.rub ?? 'meccanico')", f"(id) => ({SET})({{ rub: id }})"),
                                       ('selKb', [('3d', '3D'), ('2d', '2D'), ('off', 'Off')], f"({S}.keys === false ? 'off' : ({S}.kbStyle ?? '3d'))", f"(id) => ({SET})(id === 'off' ? {{ keys: false }} : {{ keys: true, kbStyle: id }})"),
                                       ('selLab', [('none', 'None'), ('c', 'C only'), ('all', 'All notes')], f"({S}.kbLabels ?? 'c')", f"(id) => ({SET})({{ kbLabels: id }})"),
                                       ('selMidi', [('fp30', 'Roland FP-30X'), ('none', 'None')], f"({S}.midiDev ?? 'fp30')", f"(id) => ({SET})({{ midiDev: id }})"),
                                       ('selSpeed', [(50, '0.5×'), (75, '0.75×'), (100, '1.0×')], f"({S}.speed ?? 100)", f"(id) => ({SET})({{ speed: id }})"),
                                       ('selMet', [('count', 'Count-in'), ('on', 'On'), ('off', 'Off')], f"({S}.metro ? 'on' : ({S}.countBars ?? 1) ? 'count' : 'off')", f"(id) => ({SET})({{ metro: id === 'on', countBars: id === 'off' ? 0 : 1 }})")]))

_VSLOT = lambda inner='': f'<span aria-hidden="true" style="flex: none; width: 24px; display: flex; justify-content: center; color: {INK}">{inner}</span>'
_VPROW = f'min-height: 52px; box-sizing: border-box; padding: 4px 4px 4px 12px; border: 0; background: transparent; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 16px; width: 100%; text-align: left; cursor: pointer'
def VERPANEL():
    mi = lambda lab, act, fg=INK: f'<button type="button" role="menuitem" onClick="{{{{{act}}}}}" style="{_SMROW}; color: {fg}">{_SMSLOT("")}<span style="flex: 1">{lab}</span></button>'
    menu = (f'<sc-if value="{{{{v.menuOn}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{v.menu}}}}" style="position: fixed; inset: 0; z-index: 69"></div>'
            f'<div role="menu" aria-label="{{{{v.name}}}}" style="{_SMBOX}; right: 4px; top: 48px; width: 220px">' + mi('Rename…', 'actRename')
            + '<sc-if value="{{v.canDef}}" hint-placeholder-val="{{true}}">' + mi('Set as default', 'actSetDef') + '</sc-if>'
            + '<sc-if value="{{v.canDel}}" hint-placeholder-val="{{true}}">' + _SMSEP + mi('Delete version', 'actDelVer', RED) + '</sc-if></div></sc-if>')
    vrow = (f'<sc-for list="{{{{verRows}}}}" as="v" hint-placeholder-count="2"><div style="position: relative; display: flex; align-items: center; box-shadow: inset 0 1px 0 {{{{v.line}}}}">'
            f'<button type="button" role="radio" aria-checked="{{{{v.on}}}}" onClick="{{{{v.pick}}}}" style="{_VPROW}; flex: 1; min-width: 0; padding-right: 0">'
            + _VSLOT(f'<sc-if value="{{{{v.cur}}}}" hint-placeholder-val="{{{{false}}}}">{CHECK}</sc-if>')
            + f'<span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-weight: {{{{v.fw}}}}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{v.name}}}}</span><span style="font-size: 13px; color: {SOFT}">{{{{v.sub}}}}</span></span>'
            + f'<sc-if value="{{{{v.isDef}}}}" hint-placeholder-val="{{{{false}}}}"><span style="flex: none; font-size: 13px; color: {SOFT}">Default</span></sc-if></button>'
            + f'<button type="button" aria-label="{{{{v.name}}}}: more" aria-haspopup="menu" aria-expanded="{{{{v.menuX}}}}" onClick="{{{{v.menu}}}}" style="flex: none; width: 44px; height: 44px; margin-right: 4px; border: 0; border-radius: 22px; background: transparent; color: {SOFT}; display: flex; align-items: center; justify-content: center; cursor: pointer">{MORE.replace('width="24" height="24"', 'width="20" height="20"')}</button>'
            + menu + '</div></sc-for>')
    add = lambda lab, act: f'<button type="button" onClick="{{{{{act}}}}}" style="{_VPROW}; min-height: 44px; box-shadow: inset 0 1px 0 {LINE}">{_VSLOT(PLUSI_S)}<span style="flex: 1">{lab}</span></button>'
    body = (f'<div role="radiogroup" aria-label="Versions" style="border-radius: 12px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}">{vrow}'
            + add('New version', 'actNewVer') + '<sc-if value="{{isLead}}" hint-placeholder-val="{{false}}">' + add('New version with accompaniment', 'actNewAcc') + '</sc-if></div>')
    return body

LAYERSI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="m12 2 10 5-10 5L2 7l10-5Z"></path><path d="m2 12 10 5 10-5"></path><path d="m2 17 10 5 10-5"></path></svg>'
PIANOI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M8 4v9M12 4v9M16 4v9M8 13v7M12 13v7M16 13v7"></path></svg>'
EYEI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
SLIDERSI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"></path></svg>'
def FOLD(fid, icon, title, body, extra='', first=False):
    chev = f'<span aria-hidden="true" style="display: flex; color: {SOFT}; transform: rotate({{{{f{fid}R}}}}); transition: transform .2s cubic-bezier(0.22, 1, 0.36, 1)">{CHEV_D}</span>'
    return (f'<section aria-label="{title}" style="flex: none; display: flex; flex-direction: column;' + ('' if first else f' border-top: 1px solid {LINE}') + '">'
            f'<div style="min-height: 56px; display: flex; align-items: center; gap: 4px">'
            f'<button type="button" aria-expanded="{{{{f{fid}X}}}}" onClick="{{{{f{fid}Tg}}}}" style="flex: 1; min-width: 0; height: 56px; padding: 0; border: 0; background: transparent; color: {INK}; font: inherit; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer">'
            f'<span aria-hidden="true" style="flex: none; display: flex; color: {SOFT}">{icon}</span><h3 style="flex: 1; min-width: 0; margin: 0; font-size: 16px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{title}</h3></button>'
            f'{extra}<button type="button" tabindex="-1" aria-hidden="true" onClick="{{{{f{fid}Tg}}}}" style="flex: none; width: 32px; height: 40px; padding: 0; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer">{chev}</button></div>'
            f'<sc-if value="{{{{f{fid}On}}}}" hint-placeholder-val="{{{{true}}}}"><div style="display: flex; flex-direction: column; gap: 12px; padding: 0 0 24px">{body}</div></sc-if></section>')
def FOLDKEYS(S, SET, ids):
    return ("...(() => { const F = " + S + ".fold ?? {}; const o = {}; for (const id of " + repr(list(ids)) + ") { const on = F[id] ?? true;"
            " o['f' + id + 'On'] = on; o['f' + id + 'X'] = on ? 'true' : 'false'; o['f' + id + 'R'] = on ? '0deg' : '-90deg';"
            " o['f' + id + 'Tg'] = () => (" + SET + ")({ fold: { ...F, [id]: !on } }); } return o; })(),")
_CARD = f'border-radius: 12px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}'
def SWITCHROW(lab, on, act, track, knob, line=True):
    return (f'<button type="button" role="switch" aria-checked="{{{{{on}}}}}" onClick="{{{{{act}}}}}" style="width: 100%; min-height: 44px; box-sizing: border-box; padding: 0 12px; border: 0;'
            + (f' box-shadow: inset 0 1px 0 {LINE};' if line else '') + f' background: transparent; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer">'
            f'<span style="flex: 1; min-width: 0">{lab}</span><span aria-hidden="true" style="flex: none; width: 51px; height: 31px; border-radius: 16px; background: {{{{{track}}}}}; box-shadow: inset 0 0 0 1px rgba(51,41,33,.12); position: relative">'
            f'<span style="position: absolute; top: 2px; left: {{{{{knob}}}}}px; width: 27px; height: 27px; border-radius: 14px; background: {SHEET}; box-shadow: 0 2px 4px rgba(51,41,33,.2)"></span></span></button>')
_TH = lambda inner: f'<svg viewBox="0 0 120 52" width="100%" height="52" aria-hidden="true" style="display: block; color: {SOFT}">{inner}</svg>'
_THUMBS = {
    'isSheet': _TH(''.join(f'<path d="M10 {y}h100" stroke="currentColor" stroke-width="1" opacity=".55"></path>' for y in (12, 18, 24, 30, 36))
                   + '<ellipse cx="34" cy="27" rx="4" ry="3" fill="currentColor"></ellipse><path d="M38 27V9" stroke="currentColor" stroke-width="1.4"></path>'
                   + '<ellipse cx="58" cy="21" rx="4" ry="3" fill="currentColor"></ellipse><path d="M62 21V5" stroke="currentColor" stroke-width="1.4"></path>'
                   + '<ellipse cx="82" cy="30" rx="4" ry="3" fill="currentColor"></ellipse><path d="M86 30V13" stroke="currentColor" stroke-width="1.4"></path><path d="M100 12v24" stroke="currentColor" stroke-width="1.2"></path>'),
    'isDia': _TH('<rect x="12" y="8" width="44" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"></rect>'
                 + ''.join(f'<rect x="{17 + i * 7}" y="8" width="4" height="17" fill="currentColor"></rect>' for i in (0, 1, 3, 4, 5))
                 + '<rect x="64" y="8" width="44" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"></rect>'
                 + ''.join(f'<rect x="{69 + i * 7}" y="8" width="4" height="17" fill="currentColor"></rect>' for i in (0, 1, 3, 4, 5))
                 + '<text x="34" y="50" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">G</text><text x="86" y="50" font-size="10" font-weight="600" text-anchor="middle" fill="currentColor">C</text>'),
    'isGrid': _TH(''.join(f'<rect x="{10 + c * 26}" y="{6 + r * 22}" width="22" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.1"></rect>' for r in (0, 1) for c in range(4))
                  + ''.join(f'<text x="{21 + c * 26}" y="{19 + r * 22}" font-size="9" font-weight="600" text-anchor="middle" fill="currentColor">{ch}</text>' for (r, c), ch in zip([(0, 0), (0, 1), (0, 2), (0, 3), (1, 0), (1, 1), (1, 2), (1, 3)], 'GGCGGGDD')) ),
    'isLyr': _TH(''.join(f'<text x="{x}" y="{y}" font-size="8" font-weight="700" fill="currentColor">{ch}</text>' for x, y, ch in ((12, 12, 'G'), (52, 12, 'C'), (88, 12, 'G'), (20, 34, 'D'), (70, 34, 'G')))
                 + '<rect x="12" y="16" width="96" height="5" rx="2.5" fill="currentColor" opacity=".55"></rect><rect x="12" y="38" width="76" height="5" rx="2.5" fill="currentColor" opacity=".55"></rect>'),
}
VIEWI = _LI('<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M3 9h18M8 13h8M8 16h5"></path>')
def VIEWPANEL(links=False, inset=True):
    thumbs = ''.join(f'<sc-if value="{{{{v.{k}}}}}" hint-placeholder-val="{{{{false}}}}">{svg}</sc-if>' for k, svg in _THUMBS.items())
    cards = (f'<div role="radiogroup" aria-label="View" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">'
             f'<sc-for list="{{{{viewCards}}}}" as="v" hint-placeholder-count="4"><button type="button" role="radio" aria-checked="{{{{v.on}}}}" onClick="{{{{v.pick}}}}" '
             f'style="min-height: 96px; box-sizing: border-box; padding: 10px 10px 8px; border: 0; border-radius: 12px; background: {SHEET}; box-shadow: {{{{v.ring}}}}; color: {INK}; font: inherit; display: flex; flex-direction: column; gap: 6px; cursor: pointer">'
             f'{thumbs}<span style="font-size: 15px; font-weight: {{{{v.fw}}}}; text-align: left">{{{{v.label}}}}</span></button></sc-for></div>')
    if links:
        b0 = cards.index('<button type="button" role="radio"'); b1 = cards.index('</button>', b0) + len('</button>'); btn = cards[b0:b1]
        a = (btn.replace('<button type="button" role="radio" aria-checked="{{v.on}}" onClick="{{v.pick}}"', '<a href="{{v.href}}"', 1)[:-len('</button>')] + '</a>').replace('border: 0;', 'border: 0; text-decoration: none;', 1)
        cards = cards[:b0] + '<sc-if value="{{v.isHere}}" hint-placeholder-val="{{true}}">' + btn + '</sc-if><sc-if value="{{v.isAway}}" hint-placeholder-val="{{false}}">' + a + '</sc-if>' + cards[b1:]
    segh = lambda lab, name: (f'<div style="display: flex; flex-direction: column; gap: 8px"><h4 style="margin: 0; font-size: 13px; font-weight: 600; color: {SOFT}">{lab}</h4>'
                              + SEGC(name + 'Seg', 36, 14, True) + '</div>')
    sheet = (segh('Layout', 'selLayout') +
             f'<div style="display: flex; flex-direction: column; gap: 8px"><h4 style="margin: 0; font-size: 13px; font-weight: 600; color: {SOFT}">On the page</h4><div style="{_CARD}">'
             f'<sc-for list="{{{{showChips}}}}" as="c" hint-placeholder-count="6">' + SWITCHROW('{{c.name}}', 'c.on', 'c.pick', 'c.track', 'c.knob').replace(f'box-shadow: inset 0 1px 0 {LINE};', 'border-top: {{c.sep}};') + '</sc-for></div></div>'
             + f'<sc-if value="{{{{hasHear}}}}" hint-placeholder-val="{{{{false}}}}"><div style="display: flex; flex-direction: column; gap: 8px"><h4 style="margin: 0; font-size: 13px; font-weight: 600; color: {SOFT}">While editing</h4><div style="{_CARD}">'
             f'<sc-for list="{{{{hearChips}}}}" as="c" hint-placeholder-count="2">' + SWITCHROW('{{c.name}}', 'c.on', 'c.pick', 'c.track', 'c.knob').replace(f'box-shadow: inset 0 1px 0 {LINE};', 'border-top: {{c.sep}};') + '</sc-for></div></div></sc-if>')
    dia = f'<div style="{_CARD}">' + SWITCHROW('Beat strip', 'dStripSw.on', 'dStripSw.flip', 'dStripSw.track', 'dStripSw.knob', False) + SWITCHROW('Lyrics line', 'dLineSw.on', 'dLineSw.flip', 'dLineSw.track', 'dLineSw.knob') + '</div>'
    grid = segh('Bars per row', 'selPerRow')
    lyr = (segh('Text size', 'selText') + f'<div style="{_CARD}">' + SWITCHROW('Chord diagrams', 'lSumSw.on', 'lSumSw.flip', 'lSumSw.track', 'lSumSw.knob', False)
           + SWITCHROW('Beat strip', 'lStripSw.on', 'lStripSw.flip', 'lStripSw.track', 'lStripSw.knob') + '</div>')
    opts = ''.join(f'<sc-if value="{{{{{k}}}}}" hint-placeholder-val="{{{{{d}}}}}">{b}</sc-if>' for k, d, b in (('isSheet', 'true', sheet), ('isDiagrams', 'false', dia), ('isGrid', 'false', grid), ('isLyrics', 'false', lyr)))
    return (f'<div class="nos" style="flex: 1; min-height: 0; overflow-y: auto; padding: 0 {16 if inset else 0}px; display: flex; flex-direction: column">'
            + FOLD('View', EYEI, 'Views', cards, first=True) + FOLD('Opts', SLIDERSI, '{{viewName}} options', opts) + '</div>')
def SELFROM(S, SET, name, expr):
    return (f"...((L) => ({{ {name}V: (L.find((o) => o.on === 'true') || {{ name: '' }}).name, {name}On: {S}.selPop === '{name}', {name}X: {S}.selPop === '{name}' ? 'true' : 'false', {name}Bg: {S}.selPop === '{name}' ? '#EEE9E2' : 'transparent', "
            f"{name}Seg: L.map((o) => ({{ l: o.name, on: o.on, bg: o.on === 'true' ? '#FEFDFB' : 'transparent', sh: o.on === 'true' ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: o.on === 'true' ? 600 : 500, pick: o.pick }})), "
            f"{name}Tg: () => ({SET})({{ selPop: {S}.selPop === '{name}' ? null : '{name}' }}), {name}Opts: L.map((o) => ({{ l: o.name, cur: o.on === 'true', on: o.on, pick: () => {{ o.pick(); ({SET})({{ selPop: null }}); }} }})) }}))({expr}),")

CHEV_UD = '<svg viewBox="0 0 12 18" width="10" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex: none; align-self: center; opacity: .55"><path d="m2.500 6.500 3.500-3.500 3.500 3.500M2.500 11.500l3.500 3.500 3.500-3.500"></path></svg>'
def SELROW(label, name, line=True):
    return (f'<div style="position: relative; min-height: 44px; display: flex; align-items: center; gap: 12px; padding: 0 8px 0 12px;' + (f' box-shadow: inset 0 1px 0 {LINE}' if line else '') + '">'
            f'<span style="flex: 1; min-width: 0; font-size: 15px">{label}</span>'
            f'<button type="button" aria-haspopup="listbox" aria-expanded="{{{{{name}X}}}}" aria-label="{label}: {{{{{name}V}}}}" onClick="{{{{{name}Tg}}}}" style="flex: none; height: 40px; padding: 0 8px 0 12px; border: 0; border-radius: 12px; background: {{{{{name}Bg}}}}; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 4px; cursor: pointer">{{{{{name}V}}}}<span aria-hidden="true" style="display: flex; color: {SOFT}">{CHEV_UD}</span></button>'
            f'<sc-if value="{{{{{name}On}}}}" hint-placeholder-val="{{{{false}}}}"><div onClick="{{{{{name}Tg}}}}" style="position: fixed; inset: 0; z-index: 69"></div><div role="listbox" aria-label="{label}" style="{_SMBOX}; right: 4px; top: 42px; width: 200px">'
            f'<sc-for list="{{{{{name}Opts}}}}" as="o" hint-placeholder-count="3"><button type="button" role="option" aria-selected="{{{{o.on}}}}" onClick="{{{{o.pick}}}}" style="{_SMROW}">{_SMSLOT(f"<sc-if value=\"{{{{o.cur}}}}\" hint-placeholder-val=\"{{{{false}}}}\">{CHECK}</sc-if>")}<span style="flex: 1">{{{{o.l}}}}</span></button></sc-for></div></sc-if></div>')
def SELKEYS(S, SET, specs):
    out = []
    for name, opts, cur, pick in specs:
        L = repr([list(x) for x in opts])
        out.append(f"...((c) => ({{ {name}V: ({L}.find((o) => o[0] === c) || [0, ''])[1], {name}On: {S}.selPop === '{name}', {name}X: {S}.selPop === '{name}' ? 'true' : 'false', {name}Bg: {S}.selPop === '{name}' ? '#EEE9E2' : 'transparent', "
                   f"{name}Tg: () => {SET}({{ selPop: {S}.selPop === '{name}' ? null : '{name}' }}), {name}Opts: {L}.map(([id, l]) => ({{ l, cur: id === c, on: id === c ? 'true' : 'false', bg: id === c ? '#FEFDFB' : 'transparent', sh: id === c ? '0 1px 2px rgba(51,41,33,.18), 0 0 0 0.5px rgba(51,41,33,.08)' : 'none', fw: id === c ? 600 : 500, pick: () => {{ ({pick})(id); {SET}({{ selPop: null }}); }} }})) }}))({cur}),")
    return ' '.join(out)

def ACCPANEL():
    link = (f'<button type="button" onClick="{{{{openPattern}}}}" style="min-height: 44px; box-sizing: border-box; padding: 0 12px; border: 0; background: transparent; color: {INK}; font: inherit; font-size: 15px; display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; cursor: pointer">'
            f'<span style="flex: 1">Pattern</span><span style="display: flex; align-items: center; gap: 4px; min-width: 0; color: {SOFT}"><span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{{{{patternName}}}}</span><span style="display: flex">{CHEV_R}</span></span></button>')
    reset = (f'<sc-if value="{{{{accOwn}}}}" hint-placeholder-val="{{{{false}}}}"><button type="button" onClick="{{{{accReset}}}}" style="min-height: 44px; box-sizing: border-box; padding: 0 12px; border: 0; box-shadow: inset 0 1px 0 {LINE}; background: transparent; color: #356890; font: inherit; font-size: 15px; width: 100%; text-align: left; cursor: pointer">{{{{accResetL}}}}</button></sc-if>')
    body = SEGC('accScopes', 36, 14, True) + f'<div style="{_CARD}">' + link + SELROW('First chord’s inversion', 'selInv') + SELROW('Voicing', 'selVoice') + reset + '</div>'
    head = (f'<h3 style="margin: 0"><button type="button" aria-expanded="{{{{fAccX}}}}" onClick="{{{{fAccTg}}}}" style="width: 100%; min-height: 44px; margin: -6px 0 -10px; padding: 0; border: 0; background: transparent; color: {INK}; font: inherit; font-size: 15px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; cursor: pointer">Accompaniment'
            f'<span style="color: {SOFT}; display: flex; transform: rotate({{{{fAccR}}}}); transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1)">{CHEV_D}</span></button></h3>')
    return ('<sc-if value="{{isPiano}}" hint-placeholder-val="{{true}}"><section aria-label="Accompaniment" style="display: flex; flex-direction: column; gap: 8px">' + head
            + '<sc-if value="{{fAccOn}}" hint-placeholder-val="{{true}}"><div style="display: flex; flex-direction: column; gap: 8px">' + body + '</div></sc-if></section></sc-if>')

DELI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M21 5H9l-7 7 7 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z"></path><path d="m17 9-6 6M11 9l6 6"></path></svg>'
SELI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><path d="M5 3a2 2 0 0 0-2 2M19 3a2 2 0 0 1 2 2M5 21a2 2 0 0 1-2-2M9 3h1M9 21h1M14 3h1M3 9v1M21 9v1M3 14v1"></path><path d="m12 12 4 10 1.7-5.3L23 15l-11-3Z"></path></svg>'
COPYI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><rect x="8" y="8" width="13" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg>'
CUTI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"></path></svg>'
PASTEI = f'<svg viewBox="0 0 24 24" width="22" height="22" {I}><rect x="8" y="2" width="8" height="4" rx="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path></svg>'
WHY = {'undoDis': 'nothing to undo', 'redoDis': 'nothing to redo', 'zinDis': 'at the largest size', 'zoutDis': 'at the smallest size'}
TBTN = lambda lab, svg, act, tip, dis=None, col=INK: (f'<button type="button" aria-label="{lab}" data-tip="{tip}"' + (f' aria-disabled="{{{{{dis}}}}}" data-tip-dis="{lab}: {WHY[dis]}"' if dis else '') +
    f' onClick="{{{{{act}}}}}" style="flex: none; position: relative; width: 44px; height: 44px; border: 0; padding: 0; border-radius: 12px; background: transparent; color: {col}; display: flex; align-items: center; justify-content: center">{svg}</button>')
DISABLED_CSS = '<style data-dis>[aria-disabled="true"] { cursor: not-allowed } [aria-disabled="true"] svg { opacity: .5 } [aria-disabled="true"][data-tip-dis]:hover::after { content: attr(data-tip-dis) }</style>'
ACTS_P = (DISABLED_CSS + f'<div role="toolbar" aria-label="Edit" style="flex: none; position: relative; z-index: 19; height: 56px; box-sizing: border-box; padding: 0 12px; display: flex; align-items: center; justify-content: space-between; background: {SHEET}; color: {SOFT}; box-shadow: 0 2px 6px rgba(51,41,33,.08)">'
          + TBTN('Delete', DELI, 'delNote', 'Delete', col=SOFT) + TBTN('Undo', UNDO, 'undo', 'Undo', 'undoDis', col=SOFT) + TBTN('Redo', REDO, 'redo', 'Redo', 'redoDis', col=SOFT) + TBTN('Copy', COPYI, 'copied', 'Copy', col=SOFT) + TBTN('Cut', CUTI, 'cut', 'Cut', col=SOFT) + TBTN('Paste', PASTEI, 'pasted', 'Paste', col=SOFT) + '</div>')
TSEP = f'<span aria-hidden="true" style="flex: none; width: 1px; height: 24px; margin: 0 4px; background: {LINE}"></span>'
CLIP = TBTN('Delete', DELI, 'delNote', 'Delete · ⌫') + TSEP + TBTN('Undo', UNDO, 'undo', 'Undo · ⌘Z', 'undoDis') + TBTN('Redo', REDO, 'redo', 'Redo · ⇧⌘Z', 'redoDis') + TSEP + TBTN('Copy', COPYI, 'copied', 'Copy · ⌘C') + TBTN('Cut', CUTI, 'cut', 'Cut · ⌘X') + TBTN('Paste', PASTEI, 'pasted', 'Paste · ⌘V')

SELB = TBTN('Select', SELI, 'openSel', 'Select')
CLIP_SEL = CLIP + SELB
ACTS_SEL = ACTS_P.removesuffix('</div>') + TBTN('Select', SELI, 'openSel', 'Select', col=SOFT) + '</div>'
_EO = 'cubic-bezier(.22,1,.36,1)'
PE_MOTION = ('<style data-motion>@keyframes pe-pop { from { opacity: 0; scale: .96 } } @keyframes pe-push { from { translate: 100% 0 } } '
             '@keyframes pe-fade { from { opacity: 0 } } @keyframes pe-toast { from { opacity: 0; translate: 0 12px } } '
             f'[role=menu] {{ animation: pe-pop 160ms {_EO}; transform-origin: top left }} '
             f'[role=menu][style*="right: 4px"], [role=listbox][style*="right: 4px"] {{ animation: pe-pop 160ms {_EO}; transform-origin: top right }} '
             f'nav[style*="right: 8px"] {{ animation: pe-pop 180ms {_EO}; transform-origin: top right }} '
             f'section[role=dialog][style*="border-radius: 16px"] {{ animation: pe-pop 180ms {_EO}; transform-origin: top center }} '
             f'[role=dialog][style*="translateX(-50%)"] {{ animation: pe-pop 200ms {_EO}; transform-origin: center }} '
             f'section[role=dialog][style*="inset: 62px 0"], section[role=dialog][style*="inset: 0"] {{ animation: pe-push 300ms {_EO} }} '
             f'[style*="rgba(51,41,33,.32)"], [style*="rgba(51, 41, 33, 0.32)"] {{ animation: pe-fade 200ms ease-out }} '
             f'[role=status] {{ animation: pe-toast 220ms {_EO} }} '
             f'[role=tabpanel] > * {{ animation: pe-fade 200ms {_EO} }} '
             '@media (prefers-reduced-motion: reduce) { [data-dc-tpl], [role], [role=tabpanel] > * { animation: none !important } [style*="transition"] { transition: none !important } }</style>')

XI = f'<svg viewBox="0 0 24 24" width="20" height="20" {I}><path d="M18 6 6 18M6 6l12 12"></path></svg>'
_PIF = lambda c, inner, h='false': f'<sc-if value="{{{{{c}}}}}" hint-placeholder-val="{{{{{h}}}}}">{inner}</sc-if>'
_SACT = lambda icon, t, k: f'<button type="button" onClick="{{{{closeSheet}}}}" style="min-height: 48px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; color: {INK}; font: inherit; display: flex; align-items: center; gap: 12px; text-align: left; cursor: pointer"><span style="flex: none; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; color: {SOFT}">{icon}</span><span style="flex: 1; font-size: 15px">{t}</span><kbd style="font: inherit; font-size: 13px; color: {SOFT}">{k}</kbd></button>'
SEARCHCARD_F = lambda sugg, more=(): (_PIF('searchOn', f'<div onClick="{{{{closeSheet}}}}" style="position: absolute; inset: 0; z-index: 60; background: rgba(51,41,33,.32)"></div>'
              f'<section role="dialog" aria-modal="true" aria-label="Search for an act" style="position: absolute; z-index: 61; left: 50%; top: 200px; width: 584px; transform: translateX(-50%); border-radius: 22px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}, 0 24px 48px -12px rgba(51,41,33,.35); display: flex; flex-direction: column">'
              f'<label style="height: 60px; padding: 0 20px; display: flex; align-items: center; gap: 12px; box-shadow: inset 0 -1px 0 {LINE}"><span style="display: flex; color: {SOFT}">{SEARCHI}</span><input type="search" autofocus aria-label="Search for an act" placeholder="Search for an act or a tool" enterkeyhint="search" autocapitalize="off" autocomplete="off" spellcheck="false" style="flex: 1; min-width: 0; height: 44px; border: 0; background: transparent; font: inherit; font-size: 17px; color: {INK}; outline: none"></label>'
              f'<div style="padding: 8px 8px 12px; display: flex; flex-direction: column"><span style="padding: 8px 12px; font-size: 13px; font-weight: 600; color: {SOFT}">Suggested</span>'
              + ''.join(_SACT(*a) for a in sugg)
              + (f'<span style="padding: 16px 12px 8px; font-size: 13px; font-weight: 600; color: {SOFT}">Shortcuts</span>' + ''.join(_SACT(*a) for a in more) if more else '') + '</div>'
              f'<div style="height: 44px; padding: 0 20px; display: flex; align-items: center; gap: 16px; font-size: 13px; color: {SOFT}; box-shadow: inset 0 1px 0 {LINE}"><span>↑↓ to choose</span><span>Enter to do</span><span>Esc to close</span></div></section>'))
_KROW = lambda t, k: f'<div style="min-height: 40px; display: flex; align-items: center; justify-content: space-between; gap: 16px; box-shadow: inset 0 -1px 0 {FILL}"><span style="font-size: 15px">{t}</span><kbd style="font: inherit; font-size: 14px; color: {SOFT}">{k}</kbd></div>'
_KGRP = lambda head, *rows: f'<div style="break-inside: avoid; padding-top: 16px"><h3 style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: {SOFT}">{head}</h3>' + ''.join(_KROW(t, k) for t, k in rows) + '</div>'
KEYSCARD_F = lambda cols, w: (_PIF('keysOn2', f'<div onClick="{{{{closeSheet}}}}" style="position: absolute; inset: 0; z-index: 60; background: rgba(51,41,33,.32)"></div>'
            f'<section role="dialog" aria-modal="true" aria-label="Shortcuts" style="position: absolute; z-index: 61; left: 50%; top: 120px; width: {w}px; transform: translateX(-50%); border-radius: 22px; background: {SHEET}; box-shadow: 0 0 0 1px {LINE}, 0 24px 48px -12px rgba(51,41,33,.35); display: flex; flex-direction: column">'
            f'<header style="height: 64px; padding: 0 8px 0 24px; display: flex; align-items: center; box-shadow: inset 0 -1px 0 {LINE}"><h2 style="flex: 1; margin: 0; font-size: 17px; font-weight: 600">Shortcuts</h2><button type="button" aria-label="Close" data-tip="Close · Esc" onClick="{{{{closeSheet}}}}" style="width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; color: {INK}; display: flex; align-items: center; justify-content: center">{XI}</button></header>'
            f'<div style="padding: 4px 24px 24px; display: grid; grid-template-columns: repeat({len(cols)}, 1fr); gap: 0 32px">' + ''.join('<div>' + ''.join(_KGRP(h, *rows) for h, rows in col) + '</div>' for col in cols)
            + '</div></section>'))

PE_FOCUS = ('<style data-focus>:focus-visible { outline: 3px solid #356890; outline-offset: 2px } '
            '[style*="width: 76px"]:focus-visible, [style*="width: 100%"]:focus-visible { outline-offset: -3px } '
            '@media (hover: hover) { [role=toolbar] button:not([aria-disabled="true"]):hover { filter: brightness(.96) } }</style>')

PE_KEYSCROLL = ("<script data-keyscroll>(() => { const go = () => document.querySelectorAll('[data-keyscroll]:not([data-done])').forEach((e) => { if (e.clientWidth) { e.scrollLeft = Number(e.dataset.keyscroll); e.dataset.done = '1'; } });"
                " new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true, attributes: true }); })();</script>")
PE_ESC = """<script data-esc>document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  const z = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) { const v = parseInt(getComputedStyle(n).zIndex, 10); if (v > 0) return v; } return 0; };
  const covers = [...document.querySelectorAll('div:empty')].filter((d) => { const s = getComputedStyle(d); const r = d.getBoundingClientRect(); return /fixed|absolute/.test(s.position) && s.pointerEvents !== 'none' && r.width >= 320 && r.height >= 320 && z(d) >= 20 && shown(d); });
  const pick = covers.sort((a, b) => z(b) - z(a))[0]
    || [...document.querySelectorAll('[data-tip*="Esc"]')].filter(shown).pop()
    || [...document.querySelectorAll('[role=dialog] [aria-label="Back"], [role=dialog] [aria-label="Close"]')].filter(shown).pop();
  if (pick) { e.preventDefault(); pick.click(); }
});
// a modal layer takes the focus as it opens (its [autofocus] field, else its first control) and gives it back to the
// control that opened it as it closes (WAI-ARIA APG, Dialog (Modal)); autofocus alone works only on a page's load
(() => { let opener = null; const shown = (el) => el.getBoundingClientRect().width > 0;
  new MutationObserver(() => {
    const d = [...document.querySelectorAll('[role=dialog][aria-modal=true], [role=alertdialog]')].filter(shown).pop();
    if (d && !d.contains(document.activeElement)) { opener = opener || document.activeElement; const f = d.querySelector('[autofocus]') || d.querySelector('input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])'); if (f) f.focus({ preventScroll: true }); }
    else if (!d && opener) { if (document.contains(opener)) opener.focus({ preventScroll: true }); opener = null; }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();</script>"""

