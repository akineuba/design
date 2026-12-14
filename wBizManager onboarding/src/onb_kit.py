"""Shared kit for the onboarding flow prototypes.

Every page element is the wBizmanager component library's own markup and
utility classes (library/wbiz-library.css, copied from the library build) and
its Lucide icons (library/lucide-icons.json). The only new pieces are the
onboarding parts (checklist panel, slim bar, coach mark), styled in ONB_CSS
with --wbiz-* tokens only.

Flows: vat_setup_flow.py, accounting_setup_checklist.py. Run each to build.
"""
import base64, json, pathlib

SRC = pathlib.Path(__file__).resolve().parent
LIB = SRC / 'library'
ICONS = json.loads((LIB / 'lucide-icons.json').read_text())
LOGO = 'data:image/png;base64,' + base64.b64encode((LIB / 'wbizmanager-logo.png').read_bytes()).decode()

W, H, DOCK = 1600, 940, 360


def ic(name, size='size-icon', extra=''):
    svg = ICONS['lucide-' + name]
    return f'<span class="{size} shrink-0 inline-flex {extra}" aria-hidden="true">{svg}</span>'


# ---------------------------------------------------------------- buttons
BTN = ('relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border font-sans '
       'font-medium transition-colors duration-150 focus-visible:outline-hidden focus-visible:shadow-focus '
       'disabled:cursor-not-allowed aria-busy:cursor-wait')
SIZE = {'md': 'h-control-md px-4 py-2.5 gap-2 text-sm', 'sm': 'h-control-sm px-3 gap-2 text-sm'}
TONE = {
    'primary': 'border-primary bg-primary text-fg-inverse shadow-xs hover:border-primary-hover hover:bg-primary-hover',
    'secondary': 'border-line bg-surface text-fg hover:bg-surface-muted',
    'danger': 'border-error bg-surface text-error hover:bg-error-subtle',
}


def button(label, tone='secondary', size='md', icon=None, extra='', attrs=''):
    i = ''
    if icon:
        i = f'<span class="inline-flex shrink-0 items-center justify-center {"size-icon" if size == "md" else "size-icon-sm"}" aria-hidden="true">{ICONS["lucide-" + icon]}</span>'
    return f'<button type="button" {attrs} class="{BTN} {SIZE[size]} {TONE[tone]} {extra}">{i}{label}</button>'


def pill(text, tone):
    return (f'<span class="inline-flex h-pill max-w-full items-center whitespace-nowrap rounded-md px-2.5 font-data text-xs '
            f'font-semibold bg-status-{tone}-bg text-status-{tone}-fg"><span class="truncate">{text}</span></span>')


def switch_sm(on=True):
    return ('<button type="button" role="switch" aria-checked="true" class="inline-flex shrink-0 items-center rounded-full p-0.5 '
            'transition-colors duration-200 h-switch-sm-h w-switch-sm-w focus-visible:outline-hidden focus-visible:shadow-focus '
            f'{"bg-success" if on else "bg-switch-off"}"><span class="rounded-full bg-surface shadow-knob transition-transform '
            f'duration-200 size-knob-sm {"translate-x-3.5" if on else ""}"></span></button>')


def kebab():
    return ('<span class="flex justify-center"><button type="button" class="inline-flex size-control-xs items-center justify-center '
            'rounded-lg text-fg-muted transition-colors hover:bg-surface-muted">' + ic('ellipsis-vertical') + '</button></span>')


# ---------------------------------------------------------------- frame
RAIL = [('Home', 'house', 'top'), ('Approvals', 'clipboard-check', 'top'), ('-', '', 'top'),
        ('Accounts', 'calculator', 'top'), ('Sales', 'shopping-cart', 'top'), ('Purchases', 'shopping-bag', 'top'),
        ('Reports', 'file-chart-column', 'top'), ('Inventory', 'package', 'top'), ('Projects', 'boxes', 'top'),
        ('Commercial', 'building-complex', 'top'), ('HR', 'circle-user-round', 'top'),
        ('Settings', 'settings', 'bottom'), ('Help', 'life-buoy', 'bottom')]
RAIL_ON = 'bg-surface text-primary shadow-xs'
RAIL_OFF = 'text-fg-muted hover:bg-surface-muted hover:text-fg-strong'
ROW = ('flex min-h-nav-row w-full items-center gap-2 rounded-lg px-2 py-1 text-left font-sans text-13 transition-colors '
       'focus-visible:outline-hidden focus-visible:shadow-focus ')
ROW_ON = 'bg-primary-muted font-medium text-primary'
ROW_OFF = 'text-fg hover:bg-surface-muted'

MENUS = {
    'Accounts': ('Accounting', ['Chart of Accounts', 'Journal', 'Journal Templates', 'Fixed Assets >', 'Budgets',
                                'Bank Reconciliation', 'Period Closing', 'Approvals']),
    'Settings': ('Settings', ['Admin Center', 'Company Profile', 'Document Templates', 'Approval Settings >',
                              'Posting Settings >', 'Currency Setup', 'Dimension Setup', 'Default Account', 'Taxes',
                              'Credit Note Reasons', 'Inventory Settings', 'Opening Balance', 'HR Settings >',
                              'Master Data', 'Project Settings', 'Budget Enforcement', 'Markup Settings',
                              'Number Series', 'Receipt Settings']),
}


def sidebar(rail_on, item_on):
    def rail_item(label, icon):
        if label == '-':
            return '<li class="mx-2 my-1 h-px shrink-0 bg-line"></li>'
        cls = RAIL_ON if label == rail_on else RAIL_OFF
        return ('<li><button type="button" class="relative flex h-nav-rail-item w-full flex-col items-center justify-center gap-0.5 '
                f'rounded-xl font-sans text-11 font-medium transition-colors {cls}">{ic(icon, "size-icon-md")}'
                f'<span class="max-w-full truncate px-0.5">{label}</span></button></li>')
    top = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'top')
    bottom = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'bottom')
    title, items = MENUS[rail_on]
    rows = ''
    for it in items:
        parent = it.endswith(' >')
        name = it[:-2] if parent else it
        cls = ROW_ON if name == item_on else ROW_OFF
        chev = ic('chevron-right', 'size-icon-xs', 'text-icon-muted') if parent else ''
        rows += (f'<li class="group/row relative"><a class="{ROW}{cls}"><span class="flex min-w-0 flex-1 flex-col">'
                 f'<span class="truncate">{name}</span></span>{chev}</a></li>')
    return f'''<aside class="flex h-full w-fit shrink-0 flex-col gap-3 bg-surface-sunken px-2 py-4">
  <div class="flex gap-2 px-1 items-center justify-between"><div class="min-w-0"><img src="{LOGO}" alt="wBizManager" class="h-6 w-auto block"></div>
    <button type="button" class="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-fg-strong text-fg-strong">{ic('chevron-left', 'size-icon-xs')}</button></div>
  <label class="flex h-control-xs items-center gap-2 rounded-lg border border-line-subtle bg-surface px-2.5">{ic('search', 'size-icon-sm', 'text-icon-muted')}
    <input type="search" placeholder="Find in menu" class="h-full w-0 min-w-0 flex-1 bg-transparent font-sans text-13 text-fg-strong outline-hidden placeholder:text-fg-placeholder">
    <kbd class="rounded-sm border border-line px-1 font-sans text-11 text-fg-muted">/</kbd></label>
  <div class="flex min-h-0 flex-1 gap-1">
    <nav class="flex w-nav-rail shrink-0 flex-col gap-1"><ul class="flex min-h-0 flex-1 flex-col gap-0.5">{top}</ul><ul class="flex flex-col gap-0.5">{bottom}</ul></nav>
    <nav class="flex w-nav-panel min-w-0 flex-col gap-3 overflow-y-auto rounded-xl border border-line-subtle bg-surface-nav p-2">
      <h2 class="px-2 pt-1 font-sans text-15 font-semibold text-fg-ink">{title}</h2><ul class="flex flex-col gap-1.5">{rows}</ul></nav>
  </div>
</aside>'''


def topbar(crumbs):
    parts = ''
    for i, c in enumerate(crumbs):
        sep = '<span>/</span>' if i else ''
        txt = (f'<span class="truncate font-semibold text-primary">{c}</span>' if i == len(crumbs) - 1
               else f'<a class="truncate rounded-sm hover:text-fg-strong">{c}</a>')
        parts += f'<li class="flex min-w-0 items-center gap-1.5">{sep}{txt}</li>'
    return f'''<header class="flex h-topbar w-full shrink-0 items-center justify-between gap-6 border-b border-line-subtle bg-surface px-6">
  <nav class="min-w-0"><ol class="flex min-w-0 items-center gap-1.5 font-sans text-13 text-fg-muted">{parts}</ol></nav>
  <div class="flex shrink-0 items-center gap-3">
    <button type="button" class="{BTN} h-control-2xs px-2.5 gap-1.5 text-13 border-transparent bg-transparent text-fg-muted">{ic('compass', 'size-icon-sm')}Tour</button>
    <button type="button" class="inline-flex shrink-0 items-center justify-center text-fg-subtle rounded-lg size-control-2xs bg-surface-control">{ic('moon', 'size-icon-sm')}</button>
    <button type="button" class="inline-flex shrink-0 items-center justify-center text-fg-subtle rounded-lg relative size-control-2xs">{ic('bell', 'size-icon-sm')}
      <span class="absolute -right-1 -top-1 inline-flex h-badge min-w-badge items-center justify-center rounded-full bg-badge px-1 font-sans text-2xs font-bold text-fg-inverse">3</span></button>
    <button type="button" class="flex items-center gap-2 rounded-lg text-left">
      <span class="inline-flex size-avatar-topbar shrink-0 items-center justify-center rounded-full bg-avatar-neutral font-sans text-11 font-semibold text-fg-inverse">AO</span>
      <span class="flex flex-col"><span class="font-sans text-13 font-semibold leading-tight text-fg-ink">Ada Obi</span><span class="font-sans text-11 leading-tight text-fg-subtle">Super User</span></span>
      {ic('chevron-down', 'size-icon-xs', 'ml-1 text-fg-muted')}</button>
  </div>
</header>'''


def tabs(items, on):
    out = ''
    for t in items:
        cls = 'border-primary font-semibold text-primary' if t == on else 'border-transparent font-medium text-fg-muted hover:text-fg'
        out += (f'<button role="tab" type="button" class="h-tab shrink-0 whitespace-nowrap border-b-2 px-5 py-2.5 font-data text-13 '
                f'transition-colors {cls}"><span class="inline-flex items-center gap-1.5">{t}</span></button>')
    return f'<div role="tablist" class="flex max-w-full shrink-0 overflow-x-auto">{out}</div>'


def page_title(title, right=''):
    return (f'<div class="flex flex-wrap items-center justify-between gap-4"><div class="flex min-w-0 flex-col gap-1.5">'
            f'<h1 class="font-data text-28 font-bold text-fg-strong">{title}</h1></div>{right}</div>')


TOOL = 'inline-flex h-control-md items-center gap-2 rounded-lg px-4 font-sans text-sm transition-colors bg-surface text-fg hover:bg-surface-muted'


def card(toolbar, table, footer=''):
    return f'<div class="w-full min-w-0 rounded-xl border border-line-subtle bg-surface">{toolbar}{table}{footer}</div>'


def toolbar(left, right):
    return f'<div class="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle px-6 py-5"><div class="flex flex-wrap items-center gap-2">{left}</div>{right}</div>'


TH = 'h-row-head whitespace-nowrap border-b border-line-subtle py-3 text-xs font-medium text-fg-muted px-4 first:pl-6 last:pr-6'
TD = 'whitespace-nowrap text-sm px-4 first:pl-6 last:pr-6 h-row text-fg-muted'


def table(heads, rows):
    th = ''.join(f'<th class="{TH} {"text-center" if h == "Action" else "text-left"}">{h}</th>' for h in heads)
    trs = ''
    for r in rows:
        cells, attrs = r['cells'], r.get('attrs', '')
        tds = ''.join(f'<td class="{TD} {"py-1.5 text-center" if i == len(cells) - 1 and heads[-1] == "Action" else "py-3 text-left"}">{c}</td>'
                      for i, c in enumerate(cells))
        trs += f'<tr class="border-b border-line-subtle {r.get("bg", "bg-surface")}" {attrs}>{tds}</tr>'
    return (f'<div class="relative w-full overflow-x-auto"><table class="w-full border-collapse font-sans">'
            f'<thead class="bg-surface-page"><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div>')


# ---------------------------------------------------------------- chart of accounts
def code_cell(code, depth, kind):
    pad = ['pl-0', 'pl-4', 'pl-8', 'pl-12'][depth]
    if kind == 'posting':
        return (f'<span class="flex items-center gap-2 {pad}"><span class="size-icon shrink-0"></span>'
                f'<a class="text-primary hover:underline">{code}</a></span>')
    chev = 'chevron-up' if kind == 'open' else 'chevron-down'
    return (f'<span class="flex items-center gap-2 {pad}"><button type="button" class="inline-flex size-icon shrink-0 items-center '
            f'justify-center rounded-sm text-icon">{ic(chev)}</button><span class="font-medium text-fg-ink">{code}</span></span>')


def coa_rows(data, new=()):
    """data: (code, name, depth, kind, balance, balance/income, parent); kind open|shut|posting."""
    rows = []
    for code, name, depth, kind, bal, typ, parent in data:
        posting = kind == 'posting'
        name_html = f'<a class="text-primary hover:underline">{name}</a>' if posting else f'<span class="font-medium text-fg-ink">{name}</span>'
        if code in new:
            name_html = f'<span class="inline-flex items-center gap-2">{name_html}{pill("New", "info")}</span>'
        rows.append({
            'cells': [code_cell(code, depth, kind), name_html,
                      f'<span class="text-primary">{bal}</span>' if posting else '<span>-</span>',
                      typ, f'<span class="font-medium text-fg-ink">{parent}</span>',
                      switch_sm() if posting else '', kebab() if depth else ''],
            'bg': 'bg-primary-subtle onb-hl' if code in new else 'bg-surface',
            'attrs': f'data-code="{code}"'})
    return rows


def coa_page(data, new=(), toolbar_right=None):
    tb = toolbar(f'<button type="button" class="{TOOL}">{ic("list-filter")}Filters</button>'
                 + button('Import', icon='cloud-download') + button('Export', icon='cloud-upload'),
                 toolbar_right if toolbar_right is not None else button('Add New', 'primary', icon='plus'))
    t = table(['Code', 'Name', 'Balance', 'Balance/Income', 'Parent', 'Status', 'Action'], coa_rows(data, new))
    return f'''<div class="flex flex-col gap-6">{tabs(["Chart of accounts", "Journal", "Receive payment", "Budget"], "Chart of accounts")}
  <div class="flex flex-col gap-4">{page_title("Chart of Accounts")}</div>{card(tb, t)}</div>'''


# ---------------------------------------------------------------- settings > taxes
def taxes_page(with_vat):
    tb = toolbar(f'<button type="button" class="{TOOL}">{ic("list-filter")}Filters</button>', button('Add New', 'primary', icon='plus'))
    heads = ['Tax Name', 'Rate (%)', 'Tax Type', 'Tax Payable Account', 'Status', 'Action']
    rows = [{'cells': ['<span class="font-medium text-fg-ink">WHT (Services)</span>', '5.00', 'Withholding tax',
                       '201300 · WHT Payable', switch_sm(), kebab()]}]
    if with_vat:
        rows.insert(0, {'cells': ['<span class="inline-flex items-center gap-2"><a class="text-primary hover:underline">VAT</a>' + pill('New', 'info') + '</span>',
                                  '7.50', 'Sales tax', '201200 · VAT Payable', switch_sm(), kebab()], 'bg': 'bg-primary-subtle onb-hl'})
    n = len(rows)
    foot = (f'<div class="flex flex-wrap items-center justify-end gap-6 rounded-b-xl bg-surface px-6 py-2.5">'
            f'<p class="font-sans text-xs text-fg-faint">Showing 1 to {n} of {n} entries</p></div>')
    return f'''<div class="flex flex-col gap-6"><div class="flex flex-col gap-4">{page_title("Taxes")}</div>{card(tb, table(heads, rows), foot)}</div>'''


FIELD = ('flex w-full min-w-0 items-center gap-2 rounded-lg border transition-[border-color,box-shadow] duration-150 h-control-md '
         'px-4 border-line bg-surface')
SEL = ('flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border text-left font-sans text-sm outline-hidden '
       'transition-[border-color,box-shadow] duration-150 h-control-md px-3.5 border-line bg-surface')
LABEL = 'font-data text-sm text-fg-black'
REQ = '<span class="ml-0.5 text-error" aria-hidden="true">*</span>'


def new_tax_panel(focus_account=True):
    acct_cls = SEL.replace('border-line', 'border-primary shadow-focus') if focus_account else SEL
    return f'''<div class="flex h-full max-w-full flex-col bg-surface w-panel-sm shadow-dialog">
  <div class="flex items-start justify-between gap-4 px-7.5 pb-5 pt-7.5"><div class="flex min-w-0 flex-col gap-1"><h2 class="font-sans text-xl font-semibold text-fg-black">Create New Tax</h2></div></div>
  <div class="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-7.5 pb-5">
    <div class="flex w-full flex-col gap-1"><label class="{LABEL}">Tax Name:{REQ}</label><div class="{FIELD}"><input class="h-full min-w-0 flex-1 bg-transparent font-sans text-sm text-fg-strong outline-hidden" value="VAT"></div></div>
    <div class="grid grid-cols-2 gap-4">
      <div class="flex w-full flex-col gap-1"><label class="{LABEL}">Rate (%):{REQ}</label><div class="{FIELD}"><input class="h-full min-w-0 flex-1 bg-transparent font-sans text-sm text-fg-strong outline-hidden" value="7.5"></div></div>
      <div class="relative flex w-full flex-col gap-1"><span class="{LABEL}">Tax Type:</span><button type="button" class="{SEL}"><span class="truncate text-fg-strong">Sales tax</span>{ic('chevron-down', 'size-icon-sm', 'text-icon-muted')}</button></div>
    </div>
    <div class="relative flex w-full flex-col gap-1" data-anchor="account"><span class="{LABEL}">Tax Payable Account:</span><button type="button" class="{acct_cls}"><span class="truncate text-fg-strong">201200 · VAT Payable</span>{ic('chevron-down', 'size-icon-sm', 'text-icon-muted')}</button></div>
    <div class="flex items-start gap-3"><button type="button" role="switch" aria-checked="true" class="inline-flex shrink-0 items-center rounded-full p-0.5 h-switch-h w-switch-w bg-success"><span class="rounded-full bg-surface shadow-knob size-knob translate-x-5"></span></button>
      <div class="flex min-w-0 flex-col gap-0.5 pt-1"><label class="font-sans text-sm font-medium text-fg-strong">Active</label><p class="font-sans text-sm text-fg-muted">Inactive taxes are hidden on new invoices and bills.</p></div></div>
  </div>
  <div class="flex flex-wrap justify-end gap-5 px-7.5 pb-7.5 pt-2.5">{button('Cancel', 'danger', icon='circle-x')}{button('Save', 'primary', icon='circle-check')}</div>
</div>'''


# ---------------------------------------------------------------- statement mapping
def mapping_page(rows):
    """rows: (code, depth, kind, name, line, state, comes_from, highlighted); state ''|inherit|attn."""
    def sel(text, state=''):
        cls = SEL
        if state == 'attn':
            cls = SEL.replace('border-line', 'border-primary shadow-focus')
        txt = 'text-fg-placeholder' if state in ('attn', 'inherit') else 'text-fg-strong'
        anchor = ' data-anchor="map"' if state == 'attn' else ''
        return f'<button type="button"{anchor} class="{cls} w-field"><span class="truncate {txt}">{text}</span>{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button>'
    heads = ['Code', 'Name', 'Statement line', 'Comes from']
    out = []
    for code, depth, kind, name, line, state, source, hl in rows:
        nm = f'<a class="text-primary hover:underline">{name}</a>' if kind == 'posting' else f'<span class="font-medium text-fg-ink">{name}</span>'
        src = f'<span class="text-primary">{source}</span>' if state == 'attn' else source
        out.append({'cells': [code_cell(code, depth, kind), nm, sel(line, state), src], 'bg': 'bg-primary-subtle onb-hl' if hl else 'bg-surface'})
    rows = out
    stmt = (f'<div class="relative flex flex-col gap-1"><span class="{LABEL}">Statement:</span>'
            f'<button type="button" class="{SEL} w-field"><span class="truncate text-fg-strong">Statement of Financial Position</span>'
            f'{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button></div>')
    tb = toolbar(stmt, '')
    return f'''<div class="flex flex-col gap-6"><div class="flex flex-col gap-4">{page_title("Statement Mapping", button("Back to Chart of Accounts", icon="chevron-left"))}</div>{card(tb, table(heads, rows))}</div>'''


# ---------------------------------------------------------------- onboarding pieces
# A flow is a dict: title, steps [(n, title, group)], groups [(key, label)], help (footer html)


def dot(state, n):
    if state == 'done':
        return f'<span class="onb-dot done">{ic("check", "size-icon-xs")}</span>'
    return f'<span class="onb-dot {state}">{n}</span>'


def dock_shell(flow, done, body, shadow=False):
    total = len(flow['steps'])
    return f'''<aside class="onb-dock {"lifted" if shadow else ""}">
  <div class="onb-dhead">
    <span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
    <h2 class="flex-1 font-sans text-md font-semibold text-fg-ink">{flow["title"]}</h2>
    <button type="button" class="onb-icobtn" title="Shrink to a bar">{ic("chevron-down", "size-icon-sm")}</button>
    <button type="button" class="onb-icobtn" title="Hide">{ic("x", "size-icon-sm")}</button>
  </div>
  <div class="onb-prog"><span>{done} of {total} done</span><div class="onb-track"><i style="width:{done / total * 100:.1f}%"></i></div></div>
  <div class="onb-dbody">{body}</div>
  <div class="onb-dfoot">{flow["help"]}</div>
</aside>'''


def dock(flow, done, current, body='', shadow=False):
    """Checklist panel: plain rows, finished groups folded to one line,
    and one card (the current step) that glows blue."""
    groups = ''
    for key, label in flow['groups']:
        steps = [s for s in flow['steps'] if s[2] == key]
        nums = [s[0] for s in steps]
        if all(n <= done for n in nums):
            span = f'Step {nums[0]}' if len(nums) == 1 else f'Steps {nums[0]}–{nums[-1]}'
            groups += (f'<section class="onb-group"><p class="onb-glabel">{label}</p>'
                       f'<p class="onb-folded">{ic("circle-check", "size-icon-sm")}{span} done</p></section>')
            continue
        rows = ''
        for n, title, _ in steps:
            if n == current:
                rows += (f'<li class="onb-now" data-anchor="now"><div class="onb-row">{dot("now", n)}<span class="onb-title">{title}</span></div>'
                         f'<div class="onb-nowbody">{body}</div></li>')
            else:
                state = 'done' if n <= done else 'todo'
                rows += f'<li class="onb-row {state}">{dot(state, n)}<span class="onb-title">{title}</span></li>'
        groups += f'<section class="onb-group"><p class="onb-glabel">{label}</p><ol class="onb-steps">{rows}</ol></section>'
    return dock_shell(flow, done, groups, shadow)


def coach(title, text, foot, anchor, side):
    """White coach mark. Placed next to [data-anchor=anchor] by PLACE_JS.
    side: 'right' = coach sits left of the target, arrow on its right edge; 'up' = below the target."""
    return f'''<div class="onb-coach {side}" data-for="{anchor}"><p class="font-sans text-sm font-semibold text-fg-ink">{title}</p>
  <p class="font-sans text-13 text-fg">{text}</p>
  <div class="flex items-center justify-between gap-3 pt-1"><span class="font-sans text-xs text-fg-faint">{foot}</span>{button("Got it", "primary", "sm")}</div></div>'''


def slim_bar(flow, current, label, left):
    return f'''<div class="onb-bar" style="left:{left}px">
  <span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
  <div class="flex min-w-0 flex-1 flex-col"><span class="font-sans text-13 font-semibold text-fg-ink">{flow["title"]} · Step {current} of {len(flow["steps"])}</span><span class="truncate font-sans text-xs text-fg-muted">{label}</span></div>
  <button type="button" class="{BTN} h-control-2xs px-2.5 gap-1.5 text-13 border-transparent bg-transparent text-primary">{ic("chevron-up", "size-icon-sm")}Show steps</button>
</div>'''


def return_card(title, text, action, left):
    return f'''<div class="onb-bar open" style="left:{left}px">
  <div class="flex items-start gap-3">
    <span class="onb-tile ok">{ic("check", "size-icon-sm")}</span>
    <div class="flex min-w-0 flex-1 flex-col gap-0.5"><span class="font-sans text-sm font-semibold text-fg-ink">{title}</span>
      <span class="font-sans text-13 text-fg-muted">{text}</span></div>
  </div>
  <div class="flex justify-end gap-3">{button("Later", size="sm")}{button(action, "primary", "sm", icon="arrow-right")}</div>
</div>'''


PLACE_JS = """
document.querySelectorAll('.onb-coach[data-for]').forEach(function (c) {
  var f = c.closest('.onb-frame'), t = f.querySelector('[data-anchor="' + c.dataset.for + '"]');
  var fr = f.getBoundingClientRect(), r = t.getBoundingClientRect();
  if (c.classList.contains('up')) { c.style.top = (r.bottom - fr.top + 12) + 'px'; c.style.left = (r.left - fr.left) + 'px'; }
  else { c.style.top = (r.top + r.height / 2 - fr.top - 28) + 'px'; c.style.right = (fr.right - r.left + 14) + 'px'; }
});
"""


# ---------------------------------------------------------------- screens
def frame(rail, item, crumbs, main, *, dock_html='', overlay='', layer='', extra=''):
    return f'''<div class="onb-frame flex overflow-hidden bg-surface-page" style="width:{W}px;height:{H}px">
  {sidebar(rail, item)}
  <div class="flex min-w-0 flex-1 flex-col">
    {topbar(crumbs)}
    <div class="flex min-h-0 flex-1">
      <main class="relative min-w-0 flex-1 overflow-hidden p-8">{main}</main>
      {dock_html}
    </div>
  </div>
  {overlay}{layer}{extra}
</div>'''


ASIDE_W = 264  # rail + submenu + padding, measured in build


ONB_CSS = '''
body{margin:0;background:var(--wbiz-color-surface-sunken);font-family:var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg)}
.onb-doc{padding:40px 48px 80px;display:flex;flex-direction:column;gap:56px;align-items:flex-start}
.onb-doc>header h1{font-size:var(--wbiz-fontSize-xl);font-weight:700;color:var(--wbiz-color-fg-ink);margin:0 0 6px}
.onb-doc>header p{font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted);margin:0;max-width:880px}
.onb-cap{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}
.onb-cap h2{margin:0;font-size:var(--wbiz-fontSize-md);font-weight:600;color:var(--wbiz-color-fg-ink)}
.onb-cap p{margin:0;font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted)}
.onb-frame{position:relative;border-radius:var(--wbiz-radius-panel);box-shadow:var(--wbiz-shadow-md)}
.onb-frame input{pointer-events:none}
.onb-dim{position:absolute;background:var(--wbiz-color-overlay);z-index:20}
.onb-layer{position:absolute;top:0;bottom:0;z-index:30;display:flex}
/* highlighted rows on the page: blue, same as the current step */
.onb-hl td:first-child{box-shadow:inset 3px 0 0 var(--wbiz-color-primary)}

/* checklist panel */
.onb-dock{width:360px;flex-shrink:0;display:flex;flex-direction:column;background:var(--wbiz-color-surface);border-left:1px solid var(--wbiz-color-line-subtle);position:relative;z-index:25}
.onb-dock.lifted{box-shadow:var(--wbiz-shadow-dialog)}
.onb-dhead{display:flex;align-items:center;gap:10px;padding:20px 16px 12px 24px}
.onb-tile{width:32px;height:32px;border-radius:var(--wbiz-radius-lg);background:var(--wbiz-color-tile-blue-bg);color:var(--wbiz-color-tile-blue-fg);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.onb-tile.ok{background:var(--wbiz-color-tile-green-bg);color:var(--wbiz-color-tile-green-fg)}
.onb-icobtn{width:28px;height:28px;border-radius:var(--wbiz-radius-lg);display:inline-flex;align-items:center;justify-content:center;color:var(--wbiz-color-fg-muted);flex-shrink:0}
.onb-icobtn:hover{background:var(--wbiz-color-surface-muted)}
.onb-prog{display:flex;align-items:center;gap:12px;padding:0 24px 20px;font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted);white-space:nowrap}
.onb-track{flex:1;height:6px;border-radius:var(--wbiz-radius-full);background:var(--wbiz-color-surface-track);overflow:hidden}
.onb-track i{display:block;height:100%;border-radius:inherit;background:var(--wbiz-color-success)}
.onb-dbody{flex:1;min-height:0;overflow:hidden;padding:4px 24px 16px;display:flex;flex-direction:column;gap:22px}
.onb-group{display:flex;flex-direction:column;gap:10px}
.onb-glabel{margin:0;font-size:var(--wbiz-fontSize-xs);font-weight:500;color:var(--wbiz-color-fg-muted)}
.onb-folded{margin:0;display:flex;align-items:center;gap:10px;font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted)}
.onb-folded>span{color:var(--wbiz-color-success-strong)}
.onb-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.onb-row{display:flex;align-items:center;gap:12px;min-height:32px}
.onb-title{font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-muted)}
.onb-dot{width:22px;height:22px;border-radius:var(--wbiz-radius-full);flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:var(--wbiz-fontSize-xs);font-weight:600}
.onb-dot.todo{border:1.5px solid var(--wbiz-color-line);color:var(--wbiz-color-fg-placeholder)}
.onb-dot.done{background:var(--wbiz-color-success);color:var(--wbiz-color-fg-inverse)}
.onb-dot.now{background:var(--wbiz-color-primary);color:var(--wbiz-color-fg-inverse)}
/* the current step glows blue */
.onb-now{margin:2px -12px;padding:10px 12px 14px;border:1px solid var(--wbiz-color-primary);border-radius:var(--wbiz-radius-panel);background:var(--wbiz-color-surface);
  box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-primary) 45%,transparent)}
.onb-now .onb-title{font-weight:600;color:var(--wbiz-color-fg-ink)}
.onb-nowbody{display:flex;flex-direction:column;gap:12px;padding:4px 0 0 34px;font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg)}
.onb-nowbody:empty{display:none}
.onb-nowbody p{margin:0}
.onb-nowbody b{font-weight:600;color:var(--wbiz-color-fg-ink)}
.onb-dfoot{padding:16px 24px;border-top:1px solid var(--wbiz-color-line-subtle);font-size:var(--wbiz-fontSize-13);color:var(--wbiz-color-fg-muted)}
.onb-dfoot a{color:var(--wbiz-color-primary)}

/* complete state */
.onb-win{display:flex;gap:12px;align-items:flex-start;padding-bottom:4px}
.onb-win p{margin:0}
.onb-next{display:flex;align-items:center;justify-content:space-between;min-height:36px;padding:0 8px;margin:0 -8px;border-radius:var(--wbiz-radius-lg);font-size:var(--wbiz-fontSize-sm);color:var(--wbiz-color-fg-strong)}
.onb-next>span:last-child{color:var(--wbiz-color-icon-muted)}
.onb-next:hover{background:var(--wbiz-color-surface-muted)}

/* first-visit start options; the recommended one glows like the current step */
.onb-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.onb-opt{display:flex;flex-direction:column;gap:14px;padding:20px;border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-panel);background:var(--wbiz-color-surface);min-height:250px}
.onb-opt p,.onb-opt h3{margin:0}
.onb-optact{margin-top:auto}
.onb-opt.rec{border-color:var(--wbiz-color-primary);box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-primary) 45%,transparent)}

/* slim bar / return card */
.onb-bar{position:absolute;bottom:24px;z-index:40;width:400px;display:flex;align-items:center;gap:12px;padding:10px 10px 10px 12px;background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-panel);box-shadow:var(--wbiz-shadow-dialog)}
.onb-bar.open{flex-direction:column;align-items:stretch;gap:16px;padding:16px}

/* coach mark (white) */
.onb-coach{position:absolute;z-index:45;width:288px;display:flex;flex-direction:column;gap:6px;padding:14px 16px;background:var(--wbiz-color-surface);border:1px solid var(--wbiz-color-line-subtle);border-radius:var(--wbiz-radius-lg);box-shadow:var(--wbiz-shadow-dialog)}
.onb-coach p{margin:0}
.onb-coach b{font-weight:600;color:var(--wbiz-color-fg-ink)}
.onb-coach::before{content:"";position:absolute;width:12px;height:12px;background:var(--wbiz-color-surface);transform:rotate(45deg)}
.onb-coach.right::before{right:-7px;top:22px;border-top:1px solid var(--wbiz-color-line-subtle);border-right:1px solid var(--wbiz-color-line-subtle)}
.onb-coach.up::before{top:-7px;left:28px;border-top:1px solid var(--wbiz-color-line-subtle);border-left:1px solid var(--wbiz-color-line-subtle)}
'''


def build(screens, out_name, title, heading, intro):
    sections = ''
    for sid, cap, note, html in screens:
        sections += f'<section id="{sid}" class="onb-screen"><div class="onb-cap"><h2>{cap}</h2><p>{note}</p></div>{html}</section>\n'
    css = (LIB / 'wbiz-library.css').read_text()
    page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;600;700&display=swap">
<style>{css}</style>
<style>{ONB_CSS}</style></head>
<body><div class="onb-doc">
<header><h1>{heading}</h1>
<p>{intro}</p></header>
{sections}</div><script>{PLACE_JS}</script></body></html>'''
    out = SRC.parent / out_name
    out.write_text(page)
    print('built', out.name, len(page))
