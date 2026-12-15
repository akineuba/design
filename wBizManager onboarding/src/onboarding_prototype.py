"""Builds the interactive onboarding prototype: one Design-canvas artboard
(project/Main.dc.html) with two swappable scenarios, Accounting setup and
VAT setup (slim-bar option), and animated transitions between scenes.

All page markup reuses the component library pieces in onb_kit.py. The page
state lives in tokens on the root element (pg-*, rail-*, dock-*, panel, k-*,
hl-*, set-*, r102250, vatrow); CSS transitions do the animation.

Run: python3 onboarding_prototype.py <out_root> <library_css_url> <logo_url>
"""
import datetime, json, pathlib, sys
from onb_kit import (ic, button, pill, switch_sm, kebab, BTN, TOOL, TH, TD, SEL, FIELD, LABEL, REQ,
                     MENUS, RAIL, ROW, ROW_OFF, tabs, page_title, toolbar)

W, FRAME_H, HEAD_H = 1440, 900, 152
H = FRAME_H + HEAD_H
NEXT = 'onClick="[[ next ]]"'
PREV = 'onClick="[[ prev ]]"'


# ---------------------------------------------------------------- small pieces
def code_cell(code, depth, kind):
    pad = ['pl-0', 'pl-4', 'pl-8', 'pl-12'][depth]
    if kind == 'posting':
        return f'<span class="flex items-center gap-2 {pad}"><span class="size-icon shrink-0"></span><span class="text-primary">{code}</span></span>'
    chev = 'chevron-up' if kind == 'open' else 'chevron-down'
    return (f'<span class="flex items-center gap-2 {pad}"><span class="inline-flex size-icon shrink-0 items-center justify-center '
            f'rounded-sm text-icon">{ic(chev)}</span><span class="font-medium text-fg-ink">{code}</span></span>')


def name_cell(name, kind, new=False):
    n = f'<span class="text-primary">{name}</span>' if kind == 'posting' else f'<span class="font-medium text-fg-ink">{name}</span>'
    return f'<span class="inline-flex items-center gap-2">{n}{pill("New", "info") if new else ""}</span>' if new else n


def table(heads, rows):
    th = ''.join(f'<th class="{TH} {"text-center" if h == "Action" else "text-left"}">{h}</th>' for h in heads)
    trs = ''
    for r in rows:
        cells = r['cells']
        tds = ''
        for i, c in enumerate(cells):
            align = 'py-1.5 text-center' if heads[i] == 'Action' else 'py-3 text-left'
            tds += f'<td class="{TD} {align} {r.get("tdcls", "")}"><div class="cw">{c}</div></td>'
        trs += f'<tr class="border-b border-line-subtle bg-surface {r.get("cls", "")}">{tds}</tr>'
    return (f'<div class="relative w-full"><table class="w-full border-collapse font-sans">'
            f'<thead class="bg-surface-page"><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div>')


def card(tb, tbl, foot=''):
    return f'<div class="w-full min-w-0 rounded-xl border border-line-subtle bg-surface">{tb}{tbl}{foot}</div>'


def coach(cid, title, text, foot, side, style=''):
    return f'''<div class="onb-coach {side} ck-{cid}" style="{style}"><p class="font-sans text-sm font-semibold text-fg-ink">{title}</p>
  <p class="font-sans text-13 text-fg">{text}</p>
  <div class="flex items-center justify-between gap-3 pt-1"><span class="font-sans text-xs text-fg-faint">{foot}</span>{button("Got it", "primary", "sm", attrs=NEXT)}</div></div>'''


def swap(a, b):
    """Two values in one spot: a before the 'set' token, b after."""
    return f'<span class="sw"><span class="sw-a">{a}</span><span class="sw-b">{b}</span></span>'


def sel(text, attn=None, after=None, extra=''):
    """Library Select. attn = mapping key ('ma'|'mv'): blue ring until the row is set, then shows `after`."""
    chev = ic('chevron-down', 'size-icon-sm', 'text-icon-muted')
    if attn:
        return (f'<button type="button" class="{SEL} onb-selw onb-attn m-{attn}">'
                f'<span class="truncate">{swap(f"<span class=text-fg-placeholder>{text}</span>", f"<span class=text-fg-strong>{after}</span>")}</span>{chev}</button>{extra}')
    tone = 'text-fg-placeholder' if text.startswith('Not set') else 'text-fg-strong'
    return f'<button type="button" class="{SEL} onb-selw"><span class="truncate {tone}">{text}</span>{chev}</button>{extra}'


# ---------------------------------------------------------------- frame chrome
def sidebar(logo, sb=False):
    rail_ids = {'Accounts': 'acc', 'Settings': 'set'}

    def rail_item(label, icon):
        if label == '-':
            return '<li class="mx-2 my-1 h-px shrink-0 bg-line"></li>'
        rid = rail_ids.get(label, 'x')
        return ('<li><button type="button" class="onb-ri ri-' + rid + ' relative flex h-nav-rail-item w-full flex-col items-center justify-center gap-0.5 '
                f'rounded-xl font-sans text-11 font-medium transition-colors text-fg-muted">{ic(icon, "size-icon-md")}'
                f'<span class="max-w-full truncate px-0.5">{label}</span></button></li>')
    top = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'top')
    bottom = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'bottom')

    def submenu(key, rail, item_on, item_on_cls):
        title, items = MENUS[rail]
        rows = ''
        for it in items:
            parent = it.endswith(' >')
            name = it[:-2] if parent else it
            cls = item_on_cls if name == item_on else ROW_OFF
            chev = ic('chevron-right', 'size-icon-xs', 'text-icon-muted') if parent else ''
            rows += (f'<li class="relative"><span class="{ROW}{cls}"><span class="flex min-w-0 flex-1 flex-col">'
                     f'<span class="truncate">{name}</span></span>{chev}</span></li>')
        return (f'<nav class="onb-sub sub-{key} flex w-nav-panel min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-line-subtle bg-surface-nav p-2" aria-label="{title}">'
                f'<h2 class="px-2 pt-1 font-sans text-15 font-semibold text-fg-ink">{title}</h2><ul class="flex flex-col gap-1.5">{rows}</ul></nav>')
    on = 'bg-primary-muted font-medium text-primary'
    out = f'''<aside class="flex h-full w-fit shrink-0 flex-col gap-3 bg-surface-sunken px-2 py-4">
  <div class="flex gap-2 px-1 items-center justify-between"><div class="min-w-0"><img src="{logo}" alt="wBizManager" class="h-6 w-auto block"></div>
    <button type="button" aria-label="Collapse menu" class="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-fg-strong text-fg-strong">{ic('chevron-left', 'size-icon-xs')}</button></div>
  <label class="flex h-control-xs items-center gap-2 rounded-lg border border-line-subtle bg-surface px-2.5">{ic('search', 'size-icon-sm', 'text-icon-muted')}
    <input type="search" placeholder="Find in menu" aria-label="Find in menu" class="h-full w-0 min-w-0 flex-1 bg-transparent font-sans text-13 text-fg-strong outline-hidden placeholder:text-fg-placeholder">
    <kbd class="rounded-sm border border-line px-1 font-sans text-11 text-fg-muted">/</kbd></label>
  <div class="flex min-h-0 flex-1 gap-1">
    <nav class="flex w-nav-rail shrink-0 flex-col gap-1" aria-label="Modules"><ul class="flex min-h-0 flex-1 flex-col gap-0.5">{top}</ul><ul class="flex flex-col gap-0.5">{bottom}</ul></nav>
    <div class="onb-subs">{submenu('acc', 'Accounts', 'Chart of Accounts', on)}{submenu('set', 'Settings', 'Taxes', on)}</div>
  </div>
</aside>'''
    if sb:  # Storybook: the collapse button works (rail only, mark for logo) and logos follow the theme
        out = out.replace('<div class="flex gap-2 px-1 items-center justify-between"><div class="min-w-0">'
                          f'<img src="{logo}" alt="wBizManager" class="h-6 w-auto block"></div>',
                          '<div class="onb-sbhead flex gap-2 px-1 items-center justify-between"><div class="onb-logos min-w-0">'
                          '<img src="__LOGO__" alt="wBizManager" class="onb-logo lg-l h-6 w-auto">'
                          '<img src="__LOGO_DARK__" alt="wBizManager" class="onb-logo lg-d h-6 w-auto">'
                          '<img src="__MARK__" alt="wBizManager" class="onb-mark lg-l h-6 w-auto">'
                          '<img src="__MARK_DARK__" alt="wBizManager" class="onb-mark lg-d h-6 w-auto"></div>')
        out = out.replace('<button type="button" aria-label="Collapse menu" class="inline-flex',
                          '<button type="button" data-act="collapse" aria-label="Collapse menu" aria-expanded="true" class="onb-collapse inline-flex hover:bg-surface-muted')
        out = out.replace('<label class="flex h-control-xs', '<label class="onb-search flex h-control-xs', 1)
    return out


def topbar(sb=False):
    def crumbs(key, items):
        out = ''
        for i, c in enumerate(items):
            sep = '<span>/</span>' if i else ''
            txt = f'<span class="truncate font-semibold text-primary">{c}</span>' if i == len(items) - 1 else f'<span class="truncate">{c}</span>'
            out += f'<li class="flex min-w-0 items-center gap-1.5">{sep}{txt}</li>'
        return f'<ol class="onb-crumb cr-{key} flex min-w-0 items-center gap-1.5 font-sans text-13 text-fg-muted">{out}</ol>'
    out = f'''<header class="flex h-topbar w-full shrink-0 items-center justify-between gap-6 border-b border-line-subtle bg-surface px-6">
  <nav class="onb-crumbs min-w-0" aria-label="Breadcrumb">{crumbs('coa', ['Accounting', 'Chart of Accounts'])}{crumbs('map', ['Accounting', 'Chart of Accounts', 'Statement Mapping'])}{crumbs('tax', ['Settings', 'Taxes'])}</nav>
  <div class="flex shrink-0 items-center gap-3">
    <button type="button" class="{BTN} h-control-2xs px-2.5 gap-1.5 text-13 border-transparent bg-transparent text-fg-muted">{ic('compass', 'size-icon-sm')}Tour</button>
    <button type="button" aria-label="Dark mode" class="inline-flex shrink-0 items-center justify-center text-fg-subtle rounded-lg size-control-2xs bg-surface-control">{ic('moon', 'size-icon-sm')}</button>
    <button type="button" aria-label="Notifications" class="inline-flex shrink-0 items-center justify-center text-fg-subtle rounded-lg relative size-control-2xs">{ic('bell', 'size-icon-sm')}
      <span class="absolute -right-1 -top-1 inline-flex h-badge min-w-badge items-center justify-center rounded-full bg-badge px-1 font-sans text-2xs font-bold text-fg-inverse">3</span></button>
    <button type="button" class="flex items-center gap-2 rounded-lg text-left">
      <span class="inline-flex size-avatar-topbar shrink-0 items-center justify-center rounded-full bg-avatar-neutral font-sans text-11 font-semibold text-fg-inverse">AO</span>
      <span class="flex flex-col"><span class="font-sans text-13 font-semibold leading-tight text-fg-ink">Ada Obi</span><span class="font-sans text-11 leading-tight text-fg-subtle">Super User</span></span>
      {ic('chevron-down', 'size-icon-xs', 'ml-1 text-fg-muted')}</button>
  </div>
</header>'''
    if sb:  # Storybook: theme toggle and the user menu work
        out = out.replace(f'''<button type="button" aria-label="Dark mode" class="inline-flex shrink-0 items-center justify-center text-fg-subtle rounded-lg size-control-2xs bg-surface-control">{ic('moon', 'size-icon-sm')}</button>''',
                          f'''<button type="button" data-act="theme" aria-label="Switch to dark theme" class="onb-theme inline-flex shrink-0 items-center justify-center text-fg-subtle transition-colors hover:text-fg-strong rounded-lg size-control-2xs bg-surface-control">'''
                          f'''{ic('moon', 'size-icon-sm', 'th-moon')}{ic('sun', 'size-icon-sm', 'th-sun')}</button>''')
        out = out.replace('<button type="button" class="flex items-center gap-2 rounded-lg text-left">',
                          '<div class="onb-user relative"><button type="button" data-act="profile" aria-haspopup="menu" aria-expanded="false" class="flex items-center gap-2 rounded-lg text-left">')
        out = out.replace(f"{ic('chevron-down', 'size-icon-xs', 'ml-1 text-fg-muted')}</button>\n  </div>",
                          f"{ic('chevron-down', 'size-icon-xs', 'onb-uchev ml-1 text-fg-muted')}</button>{user_menu()}</div>\n  </div>")
    return out


def user_menu():
    """The library's UserMenu, opened by the profile button in the top bar."""
    item = 'flex h-control-sm w-full items-center gap-3 rounded-md px-2.5 text-left font-sans text-sm transition-colors focus-visible:outline-hidden'
    def mi(label, icon, ext=False):
        e = ic('external-link', 'size-3.5', 'text-fg-subtle') if ext else ''
        return (f'<button type="button" role="menuitem" tabindex="-1" class="{item} text-fg hover:bg-surface-muted focus-visible:bg-surface-muted">'
                f'{ic(icon, "size-icon-sm", "text-icon-muted")}<span class="flex-1 truncate">{label}</span>{e}</button>')
    return f'''<div class="onb-umenu absolute right-0 top-full z-50 mt-2.5"><div role="menu" aria-label="Account menu for Ada Obi" class="w-user-menu overflow-hidden rounded-xl border border-line-subtle bg-surface shadow-md">
  <div class="flex items-center gap-3 px-4 pb-3 pt-4"><span class="inline-flex size-avatar-topbar shrink-0 items-center justify-center rounded-full bg-avatar-neutral font-sans text-11 font-semibold text-fg-inverse">AO</span>
    <div class="flex min-w-0 flex-col"><span class="truncate font-sans text-sm font-semibold text-fg-ink">Ada Obi</span><span class="truncate font-sans text-xs text-fg-muted">ada.obi@example.com</span></div></div>
  <div class="mx-4 mb-3 flex flex-col gap-2 rounded-lg bg-surface-muted px-3 py-2.5">
    <div class="flex items-center justify-between font-sans text-xs"><span class="text-fg-muted">Role</span><span class="font-medium text-fg-strong">Super User</span></div>
    <div class="flex items-center justify-between gap-3 font-sans text-xs"><span class="flex items-center gap-1.5 text-fg-muted">{ic('clock', 'size-3.5', 'text-success')}Session ends 16:01</span><span class="font-medium text-fg-strong">3h 36m left</span></div>
    <div role="progressbar" aria-label="Session time left" aria-valuemin="0" aria-valuemax="100" aria-valuenow="90" class="h-0.5 overflow-hidden rounded-full bg-line"><div class="h-full rounded-full bg-primary" style="width: 90%"></div></div>
  </div>
  <div role="group" class="flex flex-col border-t border-line-subtle p-1.5">{mi('View profile', 'user-round')}{mi('Manage account', 'circle-user-round', True)}{mi('Change password', 'key-round')}{mi('Settings', 'settings')}</div>
  <div role="group" class="flex flex-col border-t border-line-subtle p-1.5">{mi('Help &amp; support', 'life-buoy')}</div>
  <div class="border-t border-line-subtle p-1.5"><button type="button" role="menuitem" tabindex="-1" class="{item} text-error hover:bg-error-subtle focus-visible:bg-error-subtle">{ic('log-out', 'size-icon-sm')}Log out</button></div>
</div></div>'''


# ---------------------------------------------------------------- pages
COA_HEADS = ['Code', 'Name', 'Balance', 'Parent', 'Status', 'Action']


def coa_rows(data, new=(), hl=(), hlg='', rx=None, coach_at=None):
    rows = []
    for code, name, depth, kind, bal, parent in data:
        posting = kind == 'posting'
        nm = name_cell(name, kind, code in new)
        if coach_at and coach_at[0] == code:
            nm = f'<span class="onb-anchor">{nm}{coach_at[1]}</span>'
        cls = ''
        if code in hl:
            cls += f' hlrow hlg-{hlg}'
        if rx and code in rx:
            cls += f' rowx rx-{code}'
        rows.append({'cells': [code_cell(code, depth, kind), nm,
                               f'<span class="text-primary">{bal}</span>' if posting else '<span>-</span>',
                               f'<span class="font-medium text-fg-ink">{parent}</span>',
                               switch_sm() if posting else '', kebab() if depth else ''], 'cls': cls})
    return rows


def coa_page(key, rows, add_new):
    tb = toolbar(f'<button type="button" class="{TOOL}">{ic("list-filter")}Filters</button>'
                 + button('Import', icon='cloud-download') + button('Export', icon='cloud-upload'), add_new)
    return f'''<section class="pv pv-{key}"><div class="flex flex-col gap-6">{tabs(["Chart of accounts", "Journal", "Receive payment", "Budget"], "Chart of accounts")}
  <div class="flex flex-col gap-4">{page_title("Chart of Accounts")}</div>{card(tb, table(COA_HEADS, rows))}</div></section>'''


def empty_page():
    def option(icon, title, text, action, tone='secondary', rec=False, extra='', inner=''):
        tag = pill('Recommended', 'info') if rec else ''
        return f'''<div class="onb-opt {"rec" if rec else ""}">
  <div class="flex items-center justify-between"><span class="onb-tile">{ic(icon, "size-icon-sm")}</span>{tag}</div>
  <div class="flex flex-col gap-1"><h3 class="font-sans text-md font-semibold text-fg-ink">{title}</h3><p class="font-sans text-sm text-fg-muted">{text}</p></div>
  {extra}<div class="onb-optact">{button(action, tone, attrs=NEXT if rec else '')}</div>{inner}</div>'''
    starter = (f'<button type="button" class="{SEL}"><span class="truncate text-fg-strong">Distribution · 142 accounts</span>'
               f'{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button>')
    c = coach('a1', 'Most businesses start here', 'Pick the chart closest to your business and preview it first. Nothing is saved until you choose to use it.',
              'Step 1 of 7', 'up', 'top:calc(100% + 14px);left:0')
    body = f'''<div class="flex flex-col gap-6 px-6 py-5">
  <div class="flex flex-col gap-1.5"><h2 class="font-sans text-xl font-semibold text-fg-ink">Your chart of accounts is empty</h2>
    <p class="font-sans text-sm text-fg-muted">Every invoice, bill, payment and payroll run posts to these accounts. Choose how to start; you can edit everything afterwards.</p></div>
  <div class="onb-opts">
    {option("layers", "Use a starter chart", "A ready-made chart for your type of business, already grouped and mapped to your statements.", "Preview and use", "primary", True, starter, c)}
    {option("file-input", "Import your chart", "Bring your accounts over from Excel, QuickBooks, Sage or your accountant’s file.", "Import")}
    {option("pen-line", "Build from scratch", "Begin Setup creates the fixed top levels. You add every group and account yourself.", "Begin Setup")}
  </div></div>'''
    return f'''<section class="pv pv-empty"><div class="flex flex-col gap-6">{tabs(["Chart of accounts", "Journal", "Receive payment", "Budget"], "Chart of accounts")}
  <div class="flex flex-col gap-4">{page_title("Chart of Accounts")}</div><div class="w-full min-w-0 rounded-xl border border-line-subtle bg-surface">{body}</div></div></section>'''


def mapping_page(key, rows, mkey, coach_html):
    out = []
    for code, depth, kind, name, line, after, src, src_after, hl in rows:
        attn = line == 'Choose a line'
        s = sel(line, mkey if attn else None, after, coach_html if attn else '')
        if attn:
            s = f'<span class="onb-anchor block">{s}</span>'
        source = swap(f'<span class="text-primary">{src}</span>', src_after) if src_after else src
        out.append({'cells': [code_cell(code, depth, kind), name_cell(name, kind), s, source],
                    'cls': f'hlrow hlg-{mkey}' if hl else ''})
    stmt = (f'<div class="relative flex flex-col gap-1"><span class="{LABEL}">Statement:</span>'
            f'<button type="button" class="{SEL} w-field"><span class="truncate text-fg-strong">Statement of Financial Position</span>'
            f'{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button></div>')
    return f'''<section class="pv pv-{key}"><div class="flex flex-col gap-6"><div class="flex flex-col gap-4">{page_title("Statement Mapping", button("Back to Chart of Accounts", icon="chevron-left"))}</div>
  {card(toolbar(stmt, ''), table(['Code', 'Name', 'Statement line', 'Comes from'], out))}</div></section>'''


def taxes_page(add_attrs=NEXT):
    c = coach('v3', 'Add the tax here', 'Click <b>Add New</b>. The panel asks for four things, and the bar below keeps them in view.', 'Step 4 of 7', 'up r',
              'top:calc(100% + 14px);right:0')
    add = f'<span class="onb-anchor">{button("Add New", "primary", icon="plus", attrs=add_attrs)}{c}</span>'
    tb = toolbar(f'<button type="button" class="{TOOL}">{ic("list-filter")}Filters</button>', add)
    rows = [{'cells': ['<span class="inline-flex items-center gap-2"><span class="text-primary">VAT</span>' + pill('New', 'info') + '</span>',
                       '7.50', 'Sales tax', '201200 · VAT Payable', switch_sm(), kebab()], 'cls': 'rowx rx-vat hlrow hlg-tx'},
            {'cells': ['<span class="font-medium text-fg-ink">WHT (Services)</span>', '5.00', 'Withholding tax',
                       '201300 · WHT Payable', switch_sm(), kebab()]}]
    foot = ('<div class="flex flex-wrap items-center justify-end gap-6 rounded-b-xl bg-surface px-6 py-2.5">'
            f'<p class="font-sans text-xs text-fg-faint">{swap("Showing 1 to 1 of 1 entries", "Showing 1 to 2 of 2 entries")}</p></div>')
    heads = ['Tax Name', 'Rate (%)', 'Tax Type', 'Tax Payable Account', 'Status', 'Action']
    return f'''<section class="pv pv-taxes"><div class="flex flex-col gap-6"><div class="flex flex-col gap-4">{page_title("Taxes")}</div>{card(tb, table(heads, rows), foot)}</div></section>'''


def tax_panel():
    focus = SEL.replace('border-line', 'border-primary shadow-focus')
    c = coach('v4', 'Pick the account from step 2', 'Choose <b>201200 · VAT Payable</b>. VAT you charge on sales collects here until you file.',
              'Step 4 of 7', 'right', 'top:-6px;right:calc(100% + 44px)')
    return f'''<div class="onb-layer" role="dialog" aria-label="Create New Tax"><div class="flex h-full max-w-full flex-col bg-surface w-panel-sm shadow-dialog">
  <div class="flex items-start justify-between gap-4 px-7.5 pb-5 pt-7.5"><h2 class="font-sans text-xl font-semibold text-fg-black">Create New Tax</h2></div>
  <div class="flex min-h-0 flex-1 flex-col gap-5 px-7.5 pb-5">
    <div class="flex w-full flex-col gap-1"><label for="tx-name" class="{LABEL}">Tax Name:{REQ}</label><div class="{FIELD}"><input id="tx-name" class="h-full min-w-0 flex-1 bg-transparent font-sans text-sm text-fg-strong outline-hidden" value="VAT" readonly></div></div>
    <div class="grid grid-cols-2 gap-4">
      <div class="flex w-full flex-col gap-1"><label for="tx-rate" class="{LABEL}">Rate (%):{REQ}</label><div class="{FIELD}"><input id="tx-rate" class="h-full min-w-0 flex-1 bg-transparent font-sans text-sm text-fg-strong outline-hidden" value="7.5" readonly></div></div>
      <div class="relative flex w-full flex-col gap-1"><span class="{LABEL}">Tax Type:</span><button type="button" class="{SEL}"><span class="truncate text-fg-strong">Sales tax</span>{ic('chevron-down', 'size-icon-sm', 'text-icon-muted')}</button></div>
    </div>
    <div class="relative flex w-full flex-col gap-1"><span class="{LABEL}">Tax Payable Account:</span><button type="button" class="{focus}"><span class="truncate text-fg-strong">201200 · VAT Payable</span>{ic('chevron-down', 'size-icon-sm', 'text-icon-muted')}</button>{c}</div>
    <div class="flex items-start gap-3"><button type="button" role="switch" aria-checked="true" aria-label="Active" class="inline-flex shrink-0 items-center rounded-full p-0.5 h-switch-h w-switch-w bg-success"><span class="rounded-full bg-surface shadow-knob size-knob translate-x-5"></span></button>
      <div class="flex min-w-0 flex-col gap-0.5 pt-1"><span class="font-sans text-sm font-medium text-fg-strong">Active</span><p class="font-sans text-sm text-fg-muted">Inactive taxes are hidden on new invoices and bills.</p></div></div>
  </div>
  <div class="flex flex-wrap justify-end gap-5 px-7.5 pb-7.5 pt-2.5">{button('Cancel', 'danger', icon='circle-x', attrs=PREV)}{button('Save', 'primary', icon='circle-check', attrs=NEXT)}</div>
</div></div>'''


# ---------------------------------------------------------------- checklist panel
ACC_STEPS = [(1, 'Start your chart of accounts', 'build'), (2, 'Group your bank and cash accounts', 'build'),
             (3, 'Mark your retained earnings account', 'build'), (4, 'Map your financial statements', 'build'),
             (5, 'Map your cash flow', 'build'), (6, 'Enter opening balances', 'numbers'),
             (7, 'Reconcile your first bank statement', 'numbers')]
ACC_GROUPS = [('build', 'Build your chart of accounts'), ('numbers', 'Bring in your numbers')]
VAT_STEPS = [(1, 'Add a Tax Liabilities group', 'coa'), (2, 'Add your VAT Payable account', 'coa'),
             (3, 'Add your VAT Receivable account', 'coa'), (4, 'Create the VAT tax', 'set'),
             (5, 'Map VAT on your statements', 'back'), (6, 'Map VAT on your cash flow', 'back'),
             (7, 'Preview a test sale', 'back')]
VAT_GROUPS = [('coa', 'In Chart of Accounts'), ('set', 'In Settings › Taxes'), ('back', 'Back in Chart of Accounts')]

BODIES = {
    'a1': f'<p>Pick one of the three ways to start on this page.</p><div>{button("Show me where", "primary", "sm", icon="eye", attrs=NEXT)}</div>',
    'a2': f'<p>Your starter chart put them under <b>102100 Cash and Bank</b>. Check the two accounts are yours.</p><div>{button("Looks right", "primary", "sm", icon="check", attrs=NEXT)}</div>',
    'a4': f'<p><b>2 accounts</b> aren’t on a statement yet. Set their group, <b>102400 Prepayments and Deposits</b>, and they follow.</p><div>{button("Show the 2 accounts", "primary", "sm", icon="eye", attrs=NEXT)}</div>',
    'a5': f'<p>Next, put each account under the right cash flow activity.</p><div>{button("Open Cash Flow Mapping", "primary", "sm", icon="arrow-right", attrs=NEXT)}</div>',
    'v3': '<p>Add <b>102250 VAT Receivable</b> under 102200 Current Asset. It holds the VAT you can claim back.</p>',
    'v4': f'<p>Taxes live in <b>Settings › Taxes</b>, so this step happens there. This list comes with you.</p><div>{button("Go to Settings › Taxes", "primary", "sm", icon="arrow-right", attrs=NEXT)}</div>',
    'v5': f'<p>Give <b>201000 Tax Liabilities</b> a line on the Statement of Financial Position. VAT Payable follows.</p><div>{button("Show me where", "primary", "sm", icon="eye", attrs=NEXT)}</div>',
    'v6': f'<p>Put <b>201200 VAT Payable</b> under operating activities.</p><div>{button("Open Cash Flow Mapping", "primary", "sm", icon="arrow-right")}</div>',
}
DOCK_COACH = {'v4': coach('v2', 'Step 4 is in Settings', 'Your three VAT accounts are ready. The tax itself is created in <b>Settings › Taxes</b>.',
                          'Step 4 of 7', 'right', 'top:-2px;right:calc(100% + 26px)')}


def step_list(prefix, steps, groups):
    out = ''
    for key, label in groups:
        ss = [s for s in steps if s[2] == key]
        span = f'Step {ss[0][0]}' if len(ss) == 1 else f'Steps {ss[0][0]}–{ss[-1][0]}'
        items = ''
        for n, title, _ in ss:
            sid = f'{prefix}{n}'
            body = BODIES.get(sid, '')
            items += f'''<li class="onb-step [[ st.{sid} ]]">
  <div class="onb-row"><span class="onb-dot"><span class="onb-n">{n}</span><span class="onb-ck">{ic("check", "size-icon-xs")}</span></span><span class="onb-title">{title}</span></div>
  <div class="onb-body"><div><div class="onb-body-in">{body}</div></div></div>{DOCK_COACH.get(sid, '')}</li>'''
        out += f'''<section class="onb-group [[ gr.{prefix}{key} ]]"><p class="onb-glabel">{label}</p>
  <div class="onb-fold"><div><p class="onb-folded">{ic("circle-check", "size-icon-sm")}{span} done</p></div></div>
  <div class="onb-list"><div><ol class="onb-steps">{items}</ol></div></div></section>'''
    return out


def complete_block():
    checks = ''.join(f'<li class="onb-step done"><div class="onb-row"><span class="onb-dot"><span class="onb-ck">{ic("check", "size-icon-xs")}</span></span><span class="onb-title">{t}</span></div></li>'
                     for t in ('Trial balance balances (₦0.00 off)', 'Every posting account is on a statement', 'GTBank matches your bank statement'))
    nxt = ''.join(f'<li class="onb-next"><span>{t}</span>{ic("chevron-right", "size-icon-sm")}</li>' for t in ('Set up VAT', 'Send your first invoice', 'Add a budget'))
    return f'''<div class="onb-win"><div><div class="onb-win-in">
  <div class="flex gap-3 items-start"><span class="onb-tile ok">{ic("check", "size-icon-sm")}</span>
  <div class="flex flex-col gap-1"><p class="font-sans text-md font-semibold text-fg-ink">Accounting is ready</p>
  <p class="font-sans text-13 text-fg-muted">Invoices, bills, payments and payroll now post to the right accounts and show in your reports.</p></div></div>
  <section class="onb-group"><p class="onb-glabel">We checked your books</p><ol class="onb-steps">{checks}</ol></section>
  <section class="onb-group"><p class="onb-glabel">Up next, if you need them</p><ul class="onb-steps">{nxt}</ul></section>
  <div>{button("Done, hide the checklist", "primary", "sm")}</div></div></div></div>'''


def dock_sb():
    """Storybook's dock: the last step of each flow has a way on (back to the start)."""
    d = dock()
    for label, icon in (('Open Cash Flow Mapping', 'arrow-right'), ('Done, hide the checklist', None)):
        plain = button(label, 'primary', 'sm', icon=icon) if icon else button(label, 'primary', 'sm')
        linked = button(label, 'primary', 'sm', icon=icon, attrs=NEXT) if icon else button(label, 'primary', 'sm', attrs=NEXT)
        assert plain in d, label
        d = d.replace(plain, linked)
    for label, act, new in (('Shrink to a bar', 'dock-min', 'Minimise checklist'), ('Hide', 'dock-close', 'Close checklist')):
        old = f'<button type="button" class="onb-icobtn" aria-label="{label}">'
        assert old in d, label
        d = d.replace(old, f'<button type="button" class="onb-icobtn" data-act="{act}" aria-label="{new}" title="{new}">')
    return d


def sb_bar():
    """Storybook only: the slim bar a minimised checklist becomes, and the button a closed one
    leaves behind. Text and progress follow the scene."""
    return f'''<div class="onb-bar slim">
  <span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
  <div class="flex min-w-0 flex-1 flex-col" title="[[ barSub ]]"><span class="font-sans text-13 font-semibold text-fg-ink">[[ barTitle ]]</span><span class="truncate font-sans text-xs text-fg-muted">[[ barSub ]]</span></div>
  <div class="onb-minitrack"><i style="width: [[ pct ]]"></i></div>
  <button type="button" data-act="dock-open" class="{BTN} h-control-2xs px-2.5 gap-1.5 text-13 border-transparent bg-transparent text-primary">{ic("chevron-up", "size-icon-sm")}Show steps</button>
</div>
<button type="button" data-act="dock-open" class="sb-launch" aria-label="Open the setup checklist"><span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
  <span class="flex flex-col items-start"><span class="font-sans text-13 font-semibold text-fg-ink">[[ setupName ]]</span><span class="font-sans text-xs text-fg-muted">[[ progText ]]</span></span></button>'''


def dock():
    return f'''<aside class="onb-dock" aria-label="Setup checklist"><div class="onb-dock-in">
  <div class="onb-dhead">
    <span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
    <h2 class="flex-1 font-sans text-md font-semibold text-fg-ink"><span class="fa-only">Accounting setup</span><span class="fv-only">VAT setup</span></h2>
    <button type="button" class="onb-icobtn" aria-label="Shrink to a bar">{ic("chevron-down", "size-icon-sm")}</button>
    <button type="button" class="onb-icobtn" aria-label="Hide">{ic("x", "size-icon-sm")}</button>
  </div>
  <div class="onb-prog"><span>[[ progText ]]</span><div class="onb-track"><i style="width: [[ pct ]]"></i></div></div>
  <div class="onb-dbody">
    <div class="onb-lists"><div><div class="onb-lists-in">
      <div class="fa-only onb-flow">{step_list('a', ACC_STEPS, ACC_GROUPS)}</div>
      <div class="fv-only onb-flow">{step_list('v', VAT_STEPS, VAT_GROUPS)}</div>
    </div></div></div>
    {complete_block()}
  </div>
  <div class="onb-dfoot"><span class="fa-only">Need help? <span class="onb-link">Book a free setup call</span></span><span class="fv-only">Need help? <span class="onb-link">Read the VAT guide</span></span></div>
</div></aside>'''


def bar_and_card(sb=False):
    if sb:
        return sb_bar() + bar_and_card().split('</div>\n<div class="onb-bar card">', 1)[1].join(['<div class="onb-bar card">', ''])
    return f'''<div class="onb-bar slim">
  <span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
  <div class="flex min-w-0 flex-1 flex-col"><span class="font-sans text-13 font-semibold text-fg-ink">VAT setup · Step 4 of 7</span><span class="truncate font-sans text-xs text-fg-muted">Create the VAT tax</span></div>
  <div class="onb-minitrack"><i></i></div>
  <button type="button" class="{BTN} h-control-2xs px-2.5 gap-1.5 text-13 border-transparent bg-transparent text-primary">{ic("chevron-up", "size-icon-sm")}Show steps</button>
</div>
<div class="onb-bar card">
  <div class="flex items-start gap-3">
    <span class="onb-tile ok onb-pop">{ic("check", "size-icon-sm")}</span>
    <div class="flex min-w-0 flex-1 flex-col gap-0.5"><span class="font-sans text-sm font-semibold text-fg-ink">VAT 7.5% is saved</span>
      <span class="font-sans text-13 text-fg-muted">4 of 7 done. Step 5 is back in Chart of Accounts.</span></div>
  </div>
  <div class="flex justify-end gap-3">{button("Later", size="sm")}{button("Back to Chart of Accounts", "primary", "sm", icon="arrow-right", attrs=NEXT)}</div>
</div>'''


# ---------------------------------------------------------------- data
COA_ACC = [  # code, name, depth, kind, balance, parent
    ('100000', 'Balance Sheet', 0, 'open', '-', '-'),
    ('102000', 'Asset', 1, 'open', '-', 'Balance Sheet'),
    ('102100', 'Cash and Bank', 2, 'open', '-', 'Asset'),
    ('102110', 'GTBank Current Account', 3, 'posting', '4,250,000.00', 'Cash and Bank'),
    ('102120', 'Petty Cash', 3, 'posting', '150,000.00', 'Cash and Bank'),
    ('102300', 'Receivables', 2, 'shut', '-', 'Asset'),
    ('102400', 'Prepayments and Deposits', 2, 'shut', '-', 'Asset'),
    ('102500', 'Fixed Assets', 2, 'shut', '-', 'Asset'),
    ('200000', 'Liabilities', 1, 'shut', '-', 'Balance Sheet'),
    ('300000', 'Equity', 1, 'open', '-', 'Balance Sheet'),
    ('301000', 'Share Capital', 2, 'posting', '40,000,000.00', 'Equity'),
    ('302000', 'Retained Earnings', 2, 'posting', '0.00', 'Equity'),
]
COA_VAT = [
    ('100000', 'Balance Sheet', 0, 'open', '-', '-'),
    ('102000', 'Asset', 1, 'open', '-', 'Balance Sheet'),
    ('102200', 'Current Asset', 2, 'open', '-', 'Asset'),
    ('102250', 'VAT Receivable', 3, 'posting', '0.00', 'Current Asset'),
    ('102300', 'Cash and Cash Receivables', 3, 'shut', '-', 'Current Asset'),
    ('200000', 'Liabilities', 1, 'open', '-', 'Balance Sheet'),
    ('201000', 'Tax Liabilities', 2, 'open', '-', 'Liabilities'),
    ('201200', 'VAT Payable', 3, 'posting', '0.00', 'Tax Liabilities'),
    ('202000', 'Trade Payables', 2, 'shut', '-', 'Liabilities'),
    ('300000', 'Equity', 1, 'shut', '-', 'Balance Sheet'),
    ('400000', 'Income Statement', 0, 'shut', '-', '-'),
]
MAP_ACC = [  # code, depth, kind, name, line, line after, comes from, comes from after, highlighted
    ('102100', 0, 'open', 'Cash and Bank', 'Current assets', None, 'Set here', None, False),
    ('102110', 1, 'posting', 'GTBank Current Account', 'Not set (inherit)', None, 'From Cash and Bank', None, False),
    ('102300', 0, 'shut', 'Receivables', 'Current assets', None, 'Set here', None, False),
    ('102400', 0, 'open', 'Prepayments and Deposits', 'Choose a line', 'Current assets', 'Not placed yet', 'Set here', True),
    ('102410', 1, 'posting', 'Rent Prepaid', 'Not set (inherit)', None, 'Waits for its group', 'From Prepayments and…', True),
    ('102420', 1, 'posting', 'Security Deposits', 'Not set (inherit)', None, 'Waits for its group', 'From Prepayments and…', True),
    ('102500', 0, 'open', 'Fixed Assets', 'Non-current assets', None, 'Set here', None, False),
    ('102510', 1, 'posting', 'Motor Vehicles', 'Not set (inherit)', None, 'From Fixed Assets', None, False),
]
MAP_VAT = [
    ('102200', 0, 'open', 'Current Asset', 'Current assets', None, 'Set here', None, False),
    ('102250', 1, 'posting', 'VAT Receivable', 'Not set (inherit)', None, 'From Current Asset', None, False),
    ('201000', 0, 'open', 'Tax Liabilities', 'Choose a line', 'Current liabilities', 'Not placed yet', 'Set here', True),
    ('201200', 1, 'posting', 'VAT Payable', 'Not set (inherit)', None, 'Waits for its group', 'From Tax Liabilities', True),
    ('202000', 0, 'shut', 'Trade Payables', 'Current liabilities', None, 'Set here', None, False),
]

SCENES = {
    'acc': [
        dict(label='First visit', title='The checklist opens on its own',
             cap='The chart is empty, so the page offers three ways to start, and the checklist points at the recommended one.',
             cls='pg-empty rail-acc dock-open k-a1', done=0, cur=1),
        dict(label='Starter chart', title='Step 1 closes, step 2 opens',
             cap='Choosing the starter chart ticks step 1 off. The next step opens, and the accounts it is about light up on the page.',
             cls='pg-coa-acc rail-acc dock-open k-a2 hl-ca', done=1, cur=2),
        dict(label='Mapping', title='Two accounts still need a statement line',
             cap='Steps tick off from the real data. Two accounts are not on a statement yet, so the page highlights them in the same blue.',
             cls='pg-map-acc rail-acc dock-open k-a3 hl-ma', done=3, cur=4),
        dict(label='Group placed', title='Set the group, and step 4 is done',
             cap='Choosing a line for the group places both accounts. The highlight clears, step 4 closes and step 5 opens.',
             cls='pg-map-acc rail-acc dock-open set-ma', done=4, cur=5),
        dict(label='Complete', title='Accounting is ready',
             cap='Finishing shows three checks run on the real data, then a few optional next steps.',
             cls='pg-coa-acc rail-acc dock-open complete', done=7, cur=0),
    ],
    'vat': [
        dict(label='Step 3', title='Step 3: add the VAT Receivable account',
             cap='Steps 1 and 2 are done, and the accounts they added are highlighted on the page.',
             cls='pg-coa-vat rail-acc dock-open k-v1 hl-cv', done=2, cur=3),
        dict(label='Steps 1–3 done', title='Step 4 happens in Settings',
             cap='The new account appears, step 3 closes, the finished group folds away and step 4 opens with a way to Settings.',
             cls='pg-coa-vat rail-acc dock-open k-v2 hl-cv r102250', done=3, cur=4),
        dict(label='Settings', title='In Settings, the checklist shrinks to a bar',
             cap='The page changes to Settings › Taxes, and the checklist slides away into a bar so the page has room.',
             cls='pg-taxes rail-set dock-bar k-v3', done=3, cur=4),
        dict(label='New tax', title='Create New Tax opens as usual',
             cap='The side panel slides in over a dimmed page. The bar stays above the dim with the step in view.',
             cls='pg-taxes rail-set dock-bar panel k-v4', done=3, cur=4),
        dict(label='Saved', title='Saved: the bar becomes a way back',
             cap='The panel closes, VAT appears in the list, and the bar grows into a short card that leads back.',
             cls='pg-taxes rail-set dock-card vatrow hl-tx', done=4, cur=5),
        dict(label='Back', title='Back in Accounting, the checklist opens again',
             cap='Steps 1–4 are folded away and step 5 is open, pointing at the group to place.',
             cls='pg-map-vat rail-acc dock-open k-v6 hl-mv', done=4, cur=5),
        dict(label='Group placed', title='Step 5 closes, step 6 opens',
             cap='Placing Tax Liabilities takes VAT Payable with it. The highlight clears and the next step opens.',
             cls='pg-map-vat rail-acc dock-open set-mv', done=5, cur=6),
    ],
}
GROUPS_JS = {'a': {g: [s[0] for s in ACC_STEPS if s[2] == g] for g, _ in ACC_GROUPS},
             'v': {g: [s[0] for s in VAT_STEPS if s[2] == g] for g, _ in VAT_GROUPS}}


# ---------------------------------------------------------------- CSS
def css():
    pages = ['empty', 'coa-acc', 'map-acc', 'coa-vat', 'taxes', 'map-vat']
    page_on = ','.join(f'.pg-{p} .pv-{p}' for p in pages)
    crumb_on = '.pg-empty .cr-coa,.pg-coa-acc .cr-coa,.pg-coa-vat .cr-coa,.pg-map-acc .cr-map,.pg-map-vat .cr-map,.pg-taxes .cr-tax'
    coach_on = ','.join(f'.k-{c} .ck-{c}' for c in ('a1', 'a2', 'a3', 'v1', 'v2', 'v3', 'v4', 'v6'))
    hl = ['ca', 'ma', 'cv', 'mv', 'tx']
    hl_on = ','.join(f'.hl-{g} .hlg-{g} td' for g in hl)
    hl_first = ','.join(f'.hl-{g} .hlg-{g} td:first-child' for g in hl)
    cascade = ''.join(f'.pg-{p} .pv-{p} tbody tr:nth-child({i}){{animation-delay:{0.2 + i * 0.035:.3f}s}}'
                      for p in ('coa-acc', 'coa-vat', 'map-acc', 'map-vat') for i in range(1, 15))
    return f'''
body{{margin:0;background:var(--wbiz-color-surface-sunken)}}
.proto{{font-family:var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg);background:var(--wbiz-color-surface-sunken);display:flex;flex-direction:column;overflow:hidden}}
.proto p,.proto h1,.proto h2,.proto h3,.proto ol,.proto ul{{margin:0}}
.proto ol,.proto ul{{list-style:none;padding:0}}
.proto b{{font-weight:600;color:var(--wbiz-color-fg-ink)}}
.proto button{{font-family:inherit}}
@media (prefers-reduced-motion:reduce){{.proto *,.proto *::before{{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-delay:0s!important;transition-delay:0s!important}}}}

/* player */
.pl-head{{height:{HEAD_H}px;box-sizing:border-box;padding:20px 28px 16px;display:flex;flex-direction:column;gap:14px}}
.pl-row{{display:flex;align-items:flex-start;justify-content:space-between;gap:24px}}
.pl-eyebrow{{font-size:var(--wbiz-fontSize-xs);font-weight:600;color:var(--wbiz-color-primary);letter-spacing:.02em}}
.pl-title{{font-size:var(--wbiz-fontSize-lg);line-height:var(--wbiz-lineHeight-lg);font-weight:700;color:var(--wbiz-color-fg-ink);margin-top:2px!important}}
.pl-cap{{font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted);max-width:760px}}
.pl-ctrl{{display:flex;align-items:center;gap:16px;flex-shrink:0}}
.pl-seg{{display:inline-flex;padding:3px;border-radius:var(--wbiz-radius-lg);background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle)}}
.pl-seg button{{height:34px;padding:0 14px;border-radius:var(--wbiz-radius-md);font-size:var(--wbiz-fontSize-13);font-weight:500;color:var(--wbiz-color-fg-muted);transition:background-color .25s,color .25s,box-shadow .25s}}
.pl-seg button.on{{background:var(--wbiz-color-primary);color:var(--wbiz-color-fg-inverse);box-shadow:var(--wbiz-shadow-xs)}}
.pl-nav{{display:flex;align-items:center;gap:10px}}
.pl-count{{font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted);min-width:44px;text-align:center}}
.pl-nav button:disabled{{opacity:.4}}
.pl-chips{{display:flex;gap:6px;flex-wrap:wrap;list-style:none;margin:0;padding:0}}
.pl-lab{{white-space:nowrap}}
.pl-chip{{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 12px 0 6px;border-radius:var(--wbiz-radius-full);font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted);background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle);transition:all .25s}}
.pl-chip .pl-num{{width:20px;height:20px;border-radius:var(--wbiz-radius-full);display:inline-flex;align-items:center;justify-content:center;font-size:var(--wbiz-fontSize-11);font-weight:600;background:var(--wbiz-color-surface-track);color:var(--wbiz-color-fg-muted);transition:all .25s}}
.pl-chip.past .pl-num{{background:var(--wbiz-color-success);color:var(--wbiz-color-fg-inverse)}}
.pl-chip.on{{border-color:var(--wbiz-color-primary);color:var(--wbiz-color-primary);font-weight:500;background:var(--wbiz-color-primary-subtle)}}
.pl-chip.on .pl-num{{background:var(--wbiz-color-primary);color:var(--wbiz-color-fg-inverse)}}

/* frame */
.onb-frame{{position:relative;height:{FRAME_H}px;display:flex;overflow:hidden;background:var(--wbiz-color-surface-page);border-top:1px solid var(--wbiz-color-line-subtle)}}
.onb-frame input{{pointer-events:none}}
.onb-frame th:not(:first-child),.onb-frame td:not(:first-child){{padding-left:12px}}
.onb-frame th:not(:last-child),.onb-frame td:not(:last-child){{padding-right:12px}}
.onb-selw{{width:220px}}
.onb-anchor{{position:relative;display:inline-flex}}
.onb-anchor.block{{display:block;width:max-content}}
.onb-ri.ri-acc,.onb-ri.ri-set{{transition:background-color .35s,color .35s,box-shadow .35s}}
.rail-acc .ri-acc,.rail-set .ri-set{{background:var(--wbiz-color-surface);color:var(--wbiz-color-primary);box-shadow:var(--wbiz-shadow-xs)}}
.onb-subs{{display:grid;min-height:0}}
.onb-sub{{grid-area:1/1;opacity:0;transform:translateX(-10px);visibility:hidden;transition:opacity .3s,transform .4s cubic-bezier(.2,.8,.2,1),visibility 0s .4s}}
.rail-acc .sub-acc,.rail-set .sub-set{{opacity:1;transform:none;visibility:visible;transition-delay:.12s,.12s,0s}}
.onb-crumbs{{display:grid}}
.onb-crumb{{grid-area:1/1;opacity:0;transform:translateY(4px);transition:opacity .25s,transform .3s}}
{crumb_on}{{opacity:1;transform:none;transition-delay:.15s}}

/* page navigation */
.pvs{{position:relative;flex:1;min-width:0;overflow:hidden}}
.pv{{position:absolute;inset:0;padding:32px;opacity:0;transform:translateX(28px);visibility:hidden;transition:opacity .28s,transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s .45s}}
{page_on}{{opacity:1;transform:none;visibility:visible;transition-delay:.18s,.18s,0s}}
@keyframes rowin{{from{{opacity:0;transform:translateY(6px)}}to{{opacity:1;transform:none}}}}
.pv tbody tr{{animation:none}}
{','.join(f'.pg-{p} .pv-{p} tbody tr' for p in ('coa-acc', 'coa-vat', 'map-acc', 'map-vat'))}{{animation:rowin .45s cubic-bezier(.2,.8,.2,1) backwards}}
{cascade}

/* highlights: blue, like the current step */
.hlrow td{{transition:background-color .5s,box-shadow .5s}}
{hl_on}{{background-color:var(--wbiz-color-primary-subtle)}}
{hl_first}{{box-shadow:inset 3px 0 0 var(--wbiz-color-primary)}}

/* rows that appear */
.rowx td{{transition:height .45s cubic-bezier(.2,.8,.2,1),padding .45s cubic-bezier(.2,.8,.2,1),opacity .35s,background-color .5s,box-shadow .5s}}
.cw{{max-height:60px;transition:max-height .45s cubic-bezier(.2,.8,.2,1)}}
.proto:not(.r102250) .rx-102250 td,.proto:not(.vatrow) .rx-vat td{{height:0!important;padding-top:0!important;padding-bottom:0!important;opacity:0}}
.proto:not(.r102250) .rx-102250 .cw,.proto:not(.vatrow) .rx-vat .cw{{max-height:0;overflow:hidden}}
.proto:not(.r102250) tr.rx-102250,.proto:not(.vatrow) tr.rx-vat{{border-bottom-width:0}}
.r102250 .rx-102250 td,.vatrow .rx-vat td{{transition-delay:.25s}}

/* two values in one spot */
.sw{{display:inline-grid}}
.sw>span{{grid-area:1/1;transition:opacity .35s,transform .35s}}
.sw-b{{opacity:0;transform:translateY(4px)}}
.set-ma .sw .sw-a,.set-mv .sw .sw-a,.vatrow .sw .sw-a{{opacity:0;transform:translateY(-4px)}}
.set-ma .sw .sw-b,.set-mv .sw .sw-b,.vatrow .sw .sw-b{{opacity:1;transform:none;transition-delay:.15s}}
.onb-attn{{border-color:var(--wbiz-color-primary);box-shadow:var(--wbiz-shadow-focus);transition:border-color .4s,box-shadow .4s}}
.set-ma .onb-attn.m-ma,.set-mv .onb-attn.m-mv{{border-color:var(--wbiz-color-line);box-shadow:none}}

/* overlay + side panel */
.onb-dim{{position:absolute;inset:0;background:var(--wbiz-color-overlay);z-index:20;opacity:0;pointer-events:none;transition:opacity .35s}}
.panel .onb-dim{{opacity:1}}
.onb-layer{{position:absolute;top:0;bottom:0;right:0;z-index:30;display:flex;transform:translateX(105%);transition:transform .5s cubic-bezier(.2,.8,.2,1)}}
.panel .onb-layer{{transform:none;transition-delay:.05s}}

/* checklist panel */
.onb-dock{{width:360px;flex-shrink:0;position:relative;z-index:25;background:var(--wbiz-color-surface);border-left:1px solid var(--wbiz-color-line-subtle);transition:width .5s cubic-bezier(.4,0,.2,1),border-color .3s}}
.dock-bar .onb-dock,.dock-card .onb-dock{{width:0;overflow:hidden;border-left-color:transparent}}
.onb-dock-in{{width:360px;height:100%;display:flex;flex-direction:column;transition:opacity .3s,transform .5s cubic-bezier(.4,0,.2,1)}}
.dock-bar .onb-dock-in,.dock-card .onb-dock-in{{opacity:0;transform:translateX(48px)}}
.fa .fv-only,.fv .fa-only{{display:none}}
.onb-dhead{{display:flex;align-items:center;gap:10px;padding:20px 16px 12px 24px}}
.onb-tile{{width:32px;height:32px;border-radius:var(--wbiz-radius-lg);background:var(--wbiz-color-tile-blue-bg);color:var(--wbiz-color-tile-blue-fg);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}}
.onb-tile.ok{{background:var(--wbiz-color-tile-green-bg);color:var(--wbiz-color-tile-green-fg)}}
.onb-icobtn{{width:28px;height:28px;border-radius:var(--wbiz-radius-lg);display:inline-flex;align-items:center;justify-content:center;color:var(--wbiz-color-fg-muted);flex-shrink:0}}
.onb-prog{{display:flex;align-items:center;gap:12px;padding:0 24px 20px;font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted);white-space:nowrap}}
.onb-track{{flex:1;height:6px;border-radius:var(--wbiz-radius-full);background:var(--wbiz-color-surface-track);overflow:hidden}}
.onb-track i{{display:block;height:100%;border-radius:inherit;background:var(--wbiz-color-success);transition:width .7s cubic-bezier(.2,.8,.2,1) .2s}}
.onb-dbody{{flex:1;min-height:0;padding:4px 24px 16px;display:flex;flex-direction:column}}
.onb-lists,.onb-win,.onb-fold,.onb-list,.onb-body{{display:grid;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1)}}
.onb-lists{{grid-template-rows:1fr}}
.onb-win{{grid-template-rows:0fr}}
.complete .onb-lists{{grid-template-rows:0fr}}
.complete .onb-win{{grid-template-rows:1fr}}
.onb-win>div,.onb-fold>div,.onb-body>div{{min-height:0;overflow:hidden}}
.onb-lists>div{{min-height:0}}
.onb-list>div{{min-height:0}}
.onb-lists>div{{padding:6px 14px;margin:-6px -14px}}
.complete .onb-lists>div{{overflow:hidden}}
.onb-lists-in,.onb-flow,.onb-win-in{{display:flex;flex-direction:column;gap:22px}}
.onb-win-in{{transition:opacity .4s .25s;opacity:0}}
.complete .onb-win-in{{opacity:1}}
.onb-group{{display:flex;flex-direction:column;gap:10px}}
.onb-glabel{{font-size:var(--wbiz-fontSize-xs);font-weight:500;color:var(--wbiz-color-fg-muted)}}
.onb-fold{{grid-template-rows:0fr}}
.onb-list{{grid-template-rows:1fr}}
.onb-group.fold .onb-fold{{grid-template-rows:1fr;transition-delay:.25s}}
.onb-group.fold .onb-list{{grid-template-rows:0fr;transition-delay:.25s}}
.onb-group.fold .onb-list>div{{overflow:hidden}}
.onb-folded{{display:flex;align-items:center;gap:10px;font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted)}}
.onb-folded>span{{color:var(--wbiz-color-success-strong)}}
.onb-steps{{display:flex;flex-direction:column;gap:6px}}
.onb-step{{position:relative;margin:0 -12px;padding:0 12px;border:1px solid transparent;border-radius:var(--wbiz-radius-panel);transition:padding .45s cubic-bezier(.2,.8,.2,1),margin .45s cubic-bezier(.2,.8,.2,1),border-color .35s,box-shadow .45s,background-color .35s}}
.onb-row{{display:flex;align-items:center;gap:12px;min-height:32px}}
.onb-title{{font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted);transition:color .3s}}
.onb-dot{{position:relative;width:22px;height:22px;border-radius:var(--wbiz-radius-full);flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:var(--wbiz-fontSize-xs);font-weight:600;border:1.5px solid var(--wbiz-color-line);color:var(--wbiz-color-fg-placeholder);box-sizing:border-box;transition:background-color .35s,border-color .35s,color .35s}}
.onb-ck{{position:absolute;inset:0;display:inline-flex;align-items:center;justify-content:center;transform:scale(0);transition:transform .4s cubic-bezier(.34,1.56,.64,1)}}
.onb-n{{transition:opacity .2s}}
.onb-step.done .onb-dot{{background:var(--wbiz-color-success);border-color:var(--wbiz-color-success);color:var(--wbiz-color-fg-inverse)}}
.onb-step.done .onb-ck{{transform:scale(1);transition-delay:.1s}}
.onb-step.done .onb-n{{opacity:0}}
.onb-step.now .onb-dot{{background:var(--wbiz-color-primary);border-color:var(--wbiz-color-primary);color:var(--wbiz-color-fg-inverse)}}
/* the current step glows blue */
@keyframes glow{{0%,100%{{box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-primary) 45%,transparent)}}50%{{box-shadow:0 0 0 7px color-mix(in srgb,var(--wbiz-color-primary) 16%,transparent),0 10px 30px -8px color-mix(in srgb,var(--wbiz-color-primary) 55%,transparent)}}}}
.onb-step.now{{margin:2px -12px;padding:10px 12px 14px;border-color:var(--wbiz-color-primary);background:var(--wbiz-color-surface);box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-primary) 45%,transparent);transition-delay:.2s;animation:glow 2.2s ease-in-out .8s 2}}
.onb-step.now .onb-title{{font-weight:600;color:var(--wbiz-color-fg-ink)}}
.onb-body{{grid-template-rows:0fr}}
.onb-step.now .onb-body{{grid-template-rows:1fr;transition-delay:.2s}}
.onb-body-in{{display:flex;flex-direction:column;gap:12px;padding:8px 0 0 34px;font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg);opacity:0;transform:translateY(-4px);transition:opacity .25s,transform .3s}}
.onb-step.now .onb-body-in{{opacity:1;transform:none;transition-delay:.4s}}
.onb-win-in .onb-step{{margin:0;padding:0}}
.onb-next{{display:flex;align-items:center;justify-content:space-between;min-height:36px;padding:0 8px;margin:0 -8px;border-radius:var(--wbiz-radius-lg);font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-strong)}}
.onb-next>span:last-child{{color:var(--wbiz-color-icon-muted)}}
.onb-dfoot{{padding:16px 24px;border-top:1px solid var(--wbiz-color-line-subtle);font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted)}}
.onb-link{{color:var(--wbiz-color-primary)}}

/* first-visit start options */
.onb-opts{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}}
.onb-opt{{position:relative;display:flex;flex-direction:column;gap:14px;padding:20px;border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-panel);background:var(--wbiz-color-surface);min-height:270px;box-sizing:border-box}}
.onb-optact{{margin-top:auto}}
.onb-opt.rec{{border-color:var(--wbiz-color-primary);box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-primary) 45%,transparent)}}

/* slim bar and return card */
.onb-bar{{position:absolute;left:296px;bottom:24px;z-index:40;box-sizing:border-box;background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-panel);box-shadow:var(--wbiz-shadow-dialog);opacity:0;transform:translateY(24px) scale(.98);transform-origin:bottom left;pointer-events:none;visibility:hidden;transition:opacity .3s,transform .5s cubic-bezier(.2,.8,.2,1),visibility 0s .5s}}
.onb-bar.slim{{width:430px;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px}}
.onb-bar.card{{width:420px;display:flex;flex-direction:column;gap:16px;padding:16px}}
.dock-bar .onb-bar.slim,.dock-card .onb-bar.card{{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition-delay:.3s,.3s,0s}}
.onb-minitrack{{width:56px;height:6px;border-radius:var(--wbiz-radius-full);background:var(--wbiz-color-surface-track);overflow:hidden}}
.onb-minitrack i{{display:block;height:100%;width:42.9%;background:var(--wbiz-color-success);border-radius:inherit}}
@keyframes pop{{0%{{transform:scale(.4)}}60%{{transform:scale(1.15)}}100%{{transform:scale(1)}}}}
.dock-card .onb-pop{{animation:pop .5s cubic-bezier(.34,1.56,.64,1) .45s both}}

/* coach marks (white) */
.onb-coach{{position:absolute;z-index:45;width:288px;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-lg);box-shadow:var(--wbiz-shadow-dialog);text-align:left;white-space:normal;opacity:0;transform:translateY(6px) scale(.97);visibility:hidden;pointer-events:none;transition:opacity .22s,transform .3s,visibility 0s .3s}}
{coach_on}{{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .3s .7s,transform .45s cubic-bezier(.2,.8,.2,1) .7s,visibility 0s}}
.onb-coach::before{{content:"";position:absolute;width:12px;height:12px;background:var(--wbiz-color-surface);transform:rotate(45deg)}}
.onb-coach.right::before{{right:-7px;top:22px;border-top:1px solid var(--wbiz-color-line-subtle);border-right:1px solid var(--wbiz-color-line-subtle)}}
.onb-coach.left::before{{left:-7px;top:22px;border-bottom:1px solid var(--wbiz-color-line-subtle);border-left:1px solid var(--wbiz-color-line-subtle)}}
.onb-coach.up::before{{top:-7px;left:28px;border-top:1px solid var(--wbiz-color-line-subtle);border-left:1px solid var(--wbiz-color-line-subtle)}}
.onb-coach.up.r::before{{left:auto;right:28px}}
'''.replace('{{', '{ {').replace('}}', '} }')


# ---------------------------------------------------------------- page + logic
def header():
    chev_l, chev_r = 'chevron-left', 'chevron-right'
    return f'''  <header class="pl-head">
    <div class="pl-row">
      <div class="flex min-w-0 flex-col gap-1">
        <p class="pl-eyebrow">wBizManager onboarding · interactive prototype</p>
        <h1 class="pl-title">[[ title ]]</h1>
        <p class="pl-cap">[[ cap ]]</p>
      </div>
      <div class="pl-ctrl">
{{SEG}}        <div class="pl-nav">
          {button("Back", size="sm", icon=chev_l, attrs='onClick="[[ prev ]]" disabled="[[ atStart ]]"')}
          <span class="pl-count">[[ countText ]]</span>
          {button("Next", "primary", "sm", icon=chev_r, attrs='onClick="[[ next ]]" disabled="[[ atEnd ]]"')}
        </div>
      </div>
    </div>
    <ol class="pl-chips" aria-label="Scenes" data-chips>
{{CHIPS}}    </ol>
  </header>'''


def markup(logo, sb=False):
    coach_a2 = coach('a2', 'Your bank and cash accounts', 'The starter chart grouped them under <b>102100 Cash and Bank</b>. Add any others here.',
                     'Step 2 of 7', 'left', 'top:-18px;left:calc(100% + 16px)')
    coach_a3 = coach('a3', 'Set it once on the group', 'Choose <b>Current assets</b> for 102400 Prepayments and Deposits. Both accounts under it follow.',
                     'Step 4 of 7', 'up', 'top:calc(100% + 12px);left:0')
    coach_v1 = coach('v1', 'Add the account here', 'Click <b>Add New</b>, pick 102200 Current Asset as the parent, and name it <b>VAT Receivable</b>.',
                     'Step 3 of 7', 'up r', 'top:calc(100% + 14px);right:0')
    coach_v6 = coach('v6', 'Set it once on the group', 'Choose <b>Current liabilities</b> for 201000 Tax Liabilities. VAT Payable under it follows.',
                     'Step 5 of 7', 'up', 'top:calc(100% + 12px);left:0')
    # In Storybook, Add New only moves the flow on in the scene that asks for it.
    add_acc = 'onClick="[[ addAcc ]]"' if sb else NEXT
    add_vat = f'<span class="onb-anchor">{button("Add New", "primary", icon="plus", attrs=add_acc)}{coach_v1}</span>'
    pages = (empty_page()
             + coa_page('coa-acc', coa_rows(COA_ACC, hl=('102100', '102110', '102120'), hlg='ca', coach_at=('102100', coach_a2)),
                        button('Add New', 'primary', icon='plus'))
             + mapping_page('map-acc', MAP_ACC, 'ma', coach_a3)
             + coa_page('coa-vat', coa_rows(COA_VAT, new=('102250', '201000', '201200'), hl=('102250', '201000', '201200'), hlg='cv', rx=('102250',)), add_vat)
             + taxes_page('onClick="[[ addTax ]]"' if sb else NEXT)
             + mapping_page('map-vat', MAP_VAT, 'mv', coach_v6))
    chev_l, chev_r = 'chevron-left', 'chevron-right'
    head = header().replace('{SEG}', '' if sb else SEG).replace('{CHIPS}', '' if sb else CHIPS)
    if sb:  # Storybook: the screens only; scenes are picked in the sidebar
        head = ''
    return f'''<div class="proto [[ rootCls ]]" style="width: {W}px; height: {FRAME_H if sb else H}px">
{head}
  <div class="onb-frame">
    {sidebar(logo, sb)}
    <div class="flex min-w-0 flex-1 flex-col">
      {topbar(sb)}
      <div class="flex min-h-0 flex-1">
        <main class="pvs">{pages}</main>
        {dock_sb() if sb else dock()}
      </div>
    </div>
    <div class="onb-dim"></div>
    {tax_panel()}
    {bar_and_card(sb)}
  </div>
</div>'''


SEG = '''        <div class="pl-seg" role="group" aria-label="Scenario">
          <button type="button" class="[[ segAcc ]]" onClick="[[ pickAcc ]]">Accounting setup</button>
          <button type="button" class="[[ segVat ]]" onClick="[[ pickVat ]]">VAT setup</button>
        </div>
'''
CHIPS = '''      <sc-for list="[[ chips ]]" as="c" hint-placeholder-count="7"><li><button type="button" class="pl-chip [[ c.cls ]]" onClick="[[ c.pick ]]"><span class="pl-num">[[ c.num ]]</span><span class="pl-lab">[[ c.label ]]</span></button></li></sc-for>
'''


LOGIC = '''
var SCENES = %s;
var GROUPS = %s;
class Component extends DCLogic {
  go(flow, i) {
    var list = SCENES[flow];
    this.setState({ flow: flow, i: Math.max(0, Math.min(i, list.length - 1)) });
  }
  renderVals() {
    var s = this.state || {};
    var flow = s.flow || 'acc';
    var i = s.i || 0;
    var list = SCENES[flow];
    var sc = list[i];
    var self = this;
    var p = flow === 'acc' ? 'a' : 'v';
    var st = {};
    var gr = {};
    ['a', 'v'].forEach(function (q) {
      var n;
      for (n = 1; n <= 7; n++) {
        st[q + n] = q !== p ? 'todo' : (n <= sc.done ? 'done' : (n === sc.cur ? 'now' : 'todo'));
      }
      Object.keys(GROUPS[q]).forEach(function (g) {
        var all = q === p && GROUPS[q][g].every(function (k) { return k <= sc.done; });
        gr[q + g] = all ? 'fold' : '';
      });
    });
    var chips = list.map(function (c, j) {
      return { num: j + 1, label: c.label, cls: j === i ? 'on' : (j < i ? 'past' : ''), pick: function () { self.go(flow, j); } };
    });
    return {
      rootCls: (flow === 'acc' ? 'fa ' : 'fv ') + sc.cls,
      title: sc.title,
      cap: sc.cap,
      st: st,
      gr: gr,
      pct: (sc.done / 7 * 100).toFixed(1) + '%%',
      progText: sc.done + ' of 7 done',
      countText: (i + 1) + ' / ' + list.length,
      atStart: i === 0,
      atEnd: i === list.length - 1,
      next: function () { self.go(flow, i + 1); },
      prev: function () { self.go(flow, i - 1); },
      segAcc: flow === 'acc' ? 'on' : '',
      segVat: flow === 'vat' ? 'on' : '',
      pickAcc: function () { self.go('acc', 0); },
      pickVat: function () { self.go('vat', 0); },
      chips: chips
    };
  }
}
'''


def page(css_url, logo_url):
    body = markup(logo_url).replace('[[', '{{').replace(']]', '}}')
    logic = LOGIC % (json.dumps(SCENES, ensure_ascii=False), json.dumps(GROUPS_JS))
    props = json.dumps({'$preview': {'width': W, 'height': H}})
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>wBizManager onboarding prototype</title>
<script src="./support.js"></script>
<link rel="stylesheet" href="{css_url}">
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Roboto:wght@400;500;600;700&amp;display=swap">
<style>{css()}</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{props}'>
{logic}
</script>
</body>
</html>
'''


def export_storybook(out):
    """Writes the pieces the Storybook stories mount: frame.html, onboarding.css, scenes.json,
    plus copies of the library stylesheet and logo."""
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    (out / 'frame.html').write_text(markup('__LOGO__', sb=True).replace('[[', '{{').replace(']]', '}}')
                                  .replace('the bar below keeps', 'the bar at the top keeps'))  # Storybook pins the bar top right
    (out / 'onboarding.css').write_text(css())
    (out / 'scenes.json').write_text(json.dumps({'scenes': SCENES, 'groups': GROUPS_JS, 'titles': {'a': [t for _, t, _ in ACC_STEPS], 'v': [t for _, t, _ in VAT_STEPS]}}, ensure_ascii=False, indent=1))
    lib = pathlib.Path(__file__).parent / 'library'
    for name in ('wbiz-library.css', 'wbizmanager-logo.png', 'wbizmanager-logo-dark.png', 'wbizmanager-mark.png', 'wbizmanager-mark-dark.png'):
        (out / name).write_bytes((lib / name).read_bytes())
    print('wrote', out)


if __name__ == '__main__' and sys.argv[1:2] == ['--storybook']:
    export_storybook(sys.argv[2])
elif __name__ == '__main__':
    root, css_url, logo_url = pathlib.Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    (root / 'project').mkdir(parents=True, exist_ok=True)
    (root / 'project' / 'Main.dc.html').write_text(page(css_url, logo_url))
    idx = root / 'project' / 'canvas.json'
    if not idx.exists():
        now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
        idx.write_text(json.dumps({
            'v': 3, 'createdOnFiles': {'v': 1, 'at': now}, 'title': 'wBizManager onboarding prototype',
            'launch': {'view': 'focused', 'file': 'Main.dc.html'}, 'pages': [],
            'boards': {'Main.dc.html': {'x': 0, 'y': 0, 'w': W, 'h': H, 'title': 'Onboarding flows', 'is_interactive': True}},
            'order': ['Main.dc.html'], 'notes': {}, 'designSystems': []}, indent=1))
    print('built', root / 'project' / 'Main.dc.html')
