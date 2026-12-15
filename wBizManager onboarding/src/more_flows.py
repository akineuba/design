"""Three more onboarding scenarios for the Storybook, outside Accounting:

- Import and fix setup  -> Inventory › Items: import the item list, match columns, fix 3 rows.
- Branching setup       -> Human Resources › Payroll Management: answers add or remove steps.
- Waiting on others     -> Human Resources › Expense Management: a step waits for a manager and Finance.

Each flow is its own 1440×900 screen (frame-<id>.html) bound to scene state by the Storybook
player, like the Accounting and VAT flows. The screens reuse the component library's markup
(onb_kit.py, plus SidePanel, StageProgress, FileUpload, Checkbox, StatusPill, SummaryCard, Alert,
Avatar and NotificationsPanel copied from the library build). Scene state lives in tokens on the
root element; flows.css turns tokens into what shows, and CSS transitions animate the change.

Run: python3 more_flows.py --storybook <out_dir>
"""
import json, pathlib, re, sys
from onb_kit import ic, button, pill, switch_sm, kebab, BTN, TOOL, SEL, FIELD, LABEL, REQ, RAIL, ROW, ROW_OFF, tabs, toolbar
from onboarding_prototype import topbar as acc_topbar, coach, table, card, NEXT, PREV

W, H = 1440, 900


# ---------------------------------------------------------------- navigation (library NavMenu data)
NAV = {
    'inv': ('Inventory', None, ['Items', 'Stock Update', 'Item Journal', 'Transfers', 'Stock Count', 'Item Ledger Entries',
                                'Cost Layers', 'Inventory Inquiry', 'Inventory Reports', 'Barcode Scanning',
                                'Movement Monitoring', 'Requisitions', 'Labels', 'Printing', 'Devices']),
    'pay': ('Payroll Management', 'Human Resources', ['Dashboard', 'Salary Setup', 'Salary Additions', 'Salary Deductions',
                                                       'Flexible Deductions', 'Recurring Benefits', 'Tax Config', 'Payroll Runs',
                                                       'Inclusions & Exclusions', 'Pending Payrolls']),
    'loan': ('Loan Management', 'Human Resources', ['Dashboard', 'Applications', 'Approvals (Step 1)', 'Approvals (Step 2)',
                                                     'Apply for Loan', 'My Loans', 'Loan Types', 'Disbursements', 'History', 'Reports']),
    'exp': ('Expense Management', 'Human Resources', ['Dashboard', 'New Claim', 'New Requisition', 'My Expenses', 'My Advances',
                                                       'Team Expenses', 'Approval Inbox', 'Finance Workspace', 'Policies',
                                                       'Settings', 'Reports']),
}
RAIL_KEYS = {'Home': 'home', 'Inventory': 'inv', 'HR': 'hr', 'Settings': 'set', 'Accounts': 'acc'}


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace('&', 'and')).strip('-')


def sidebar(panels):
    """Library NavMenu (Storybook version: collapse works, logos follow the theme). panels: NAV keys."""
    def rail_item(label, icon):
        if label == '-':
            return '<li class="mx-2 my-1 h-px shrink-0 bg-line"></li>'
        rid = RAIL_KEYS.get(label, 'x')
        return (f'<li><button type="button" class="onb-ri ri-{rid} relative flex h-nav-rail-item w-full flex-col items-center justify-center gap-0.5 '
                f'rounded-xl font-sans text-11 font-medium transition-colors text-fg-muted">{ic(icon, "size-icon-md")}'
                f'<span class="max-w-full truncate px-0.5">{label}</span></button></li>')
    top = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'top')
    bottom = ''.join(rail_item(l, i) for l, i, p in RAIL if p == 'bottom')
    subs = ''
    for key in panels:
        title, back, items = NAV[key]
        rows = ''.join(f'<li class="relative"><span class="nr nr-{key}-{slug(it)} {ROW}{ROW_OFF}"><span class="flex min-w-0 flex-1 flex-col">'
                       f'<span class="truncate">{it}</span></span></span></li>' for it in items)
        backlink = (f'<span class="-mb-1.5 inline-flex items-center gap-1 self-start rounded-md px-1.5 font-sans text-xs text-fg-muted">'
                    f'{ic("chevron-left", "size-icon-xs")}{back}</span>') if back else ''
        subs += (f'<nav class="onb-sub sub-{key} flex w-nav-panel min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-line-subtle bg-surface-nav p-2" aria-label="{title}">'
                 f'{backlink}<h2 class="px-2 pt-1 font-sans text-15 font-semibold text-fg-ink">{title}</h2><ul class="flex flex-col gap-1.5">{rows}</ul></nav>')
    return f'''<aside class="flex h-full w-fit shrink-0 flex-col gap-3 bg-surface-sunken px-2 py-4">
  <div class="onb-sbhead flex gap-2 px-1 items-center justify-between"><div class="onb-logos min-w-0"><img src="__LOGO__" alt="wBizManager" class="onb-logo lg-l h-6 w-auto"><img src="__LOGO_DARK__" alt="wBizManager" class="onb-logo lg-d h-6 w-auto"><img src="__MARK__" alt="wBizManager" class="onb-mark lg-l h-6 w-auto"><img src="__MARK_DARK__" alt="wBizManager" class="onb-mark lg-d h-6 w-auto"></div>
    <button type="button" data-act="collapse" aria-label="Collapse menu" aria-expanded="true" class="onb-collapse inline-flex hover:bg-surface-muted size-6 shrink-0 items-center justify-center rounded-md border border-fg-strong text-fg-strong">{ic('chevron-left', 'size-icon-xs')}</button></div>
  <label class="onb-search flex h-control-xs items-center gap-2 rounded-lg border border-line-subtle bg-surface px-2.5">{ic('search', 'size-icon-sm', 'text-icon-muted')}
    <input type="search" placeholder="Find in menu" aria-label="Find in menu" class="h-full w-0 min-w-0 flex-1 bg-transparent font-sans text-13 text-fg-strong outline-hidden placeholder:text-fg-placeholder">
    <kbd class="rounded-sm border border-line px-1 font-sans text-11 text-fg-muted">/</kbd></label>
  <div class="flex min-h-0 flex-1 gap-1">
    <nav class="flex w-nav-rail shrink-0 flex-col gap-1" aria-label="Modules"><ul class="flex min-h-0 flex-1 flex-col gap-0.5">{top}</ul><ul class="flex flex-col gap-0.5">{bottom}</ul></nav>
    <div class="onb-subs">{subs}</div>
  </div>
</aside>'''


def topbar(crumbs, notif=False):
    """The Accounting flows' top bar (theme toggle and user menu work), with these breadcrumbs.
    notif: the bell opens the library NotificationsPanel and its badge follows the scene."""
    def trail(key, items):
        out = ''
        for i, c in enumerate(items):
            sep = '<span>/</span>' if i else ''
            txt = f'<span class="truncate font-semibold text-primary">{c}</span>' if i == len(items) - 1 else f'<span class="truncate">{c}</span>'
            out += f'<li class="flex min-w-0 items-center gap-1.5">{sep}{txt}</li>'
        return f'<ol class="onb-crumb cr-{key} flex min-w-0 items-center gap-1.5 font-sans text-13 text-fg-muted">{out}</ol>'
    out = acc_topbar(True)
    out, n = re.subn(r'<nav class="onb-crumbs min-w-0" aria-label="Breadcrumb">.*?</nav>',
                     '<nav class="onb-crumbs min-w-0" aria-label="Breadcrumb">' + ''.join(trail(k, v) for k, v in crumbs.items()) + '</nav>', out, flags=re.S)
    assert n == 1
    if notif:
        bell = re.search(r'<button type="button" aria-label="Notifications".*?</button>', out, flags=re.S).group(0)
        mine = (f'<div class="relative"><button type="button" data-act="notif" aria-label="Notifications" aria-haspopup="dialog" aria-expanded="false" '
                f'class="inline-flex shrink-0 items-center justify-center text-fg-subtle transition-colors hover:text-fg-strong rounded-lg relative size-control-2xs">{ic("bell", "size-icon-sm")}'
                '<span class="onb-badge absolute -right-1 -top-1 inline-flex h-badge min-w-badge items-center justify-center rounded-full bg-badge px-1 font-sans text-2xs font-bold text-fg-inverse">[[ bell ]]</span></button>'
                f'{notifications()}</div>')
        out = out.replace(bell, mine)
    return out


# ---------------------------------------------------------------- library pieces
TERTIARY = 'border-transparent bg-transparent text-fg-muted hover:bg-surface-muted hover:text-fg'


def page_header(title, desc='', actions=''):
    d = f'<p class="font-data text-sm text-fg-muted">{desc}</p>' if desc else ''
    a = f'<div class="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>' if actions else ''
    return (f'<div class="flex flex-col gap-4"><div class="flex flex-wrap items-center justify-between gap-4"><div class="flex min-w-0 flex-col gap-1.5">'
            f'<h1 class="font-data text-28 font-bold text-fg-strong">{title}</h1>{d}</div>{a}</div></div>')


def summary(label, value, icon, color, hint):
    return (f'<div class="flex min-w-0 items-center gap-4 rounded-xl border border-line-subtle bg-surface p-5">'
            f'<span class="inline-flex size-tile shrink-0 items-center justify-center rounded-xl bg-tile-{color}-bg text-tile-{color}-fg" aria-hidden="true">{ic(icon)}</span>'
            f'<div class="flex min-w-0 flex-col gap-1"><span class="truncate font-sans text-sm font-medium text-fg-muted">{label}</span>'
            f'<span class="truncate font-sans text-xl font-bold text-fg-ink">{value}</span><span class="truncate font-sans text-13 text-fg-muted">{hint}</span></div></div>')


def summaries(*cards):
    return f'<div class="mf-grid4">{"".join(cards)}</div>'


ALERT = {'info': ('border-primary bg-primary-subtle', 'info', 'text-primary'),
         'success': ('border-success bg-success-subtle', 'circle-check', 'text-success-strong'),
         'warning': ('border-warning bg-status-warning-bg', 'triangle-alert', 'text-warning'),
         'error': ('border-error bg-error-subtle', 'circle-alert', 'text-error')}


def alert(tone, title, body=''):
    box, icon, fg = ALERT[tone]
    b = f'<div class="font-sans text-sm text-fg">{body}</div>' if body else ''
    return (f'<div role="status" class="flex flex-wrap items-start gap-3 rounded-lg border px-4 py-3 {box}">{ic(icon, "size-icon", "mt-0.5 " + fg)}'
            f'<div class="flex min-w-0 flex-1 flex-col gap-1"><p class="font-sans text-sm font-semibold text-fg-ink">{title}</p>{b}</div></div>')


def avatar(name, size='sm'):
    ini = ''.join(w[0] for w in (name.split()[0], name.split()[-1])).upper()
    s = 'size-avatar-sm text-11' if size == 'sm' else 'size-avatar text-13'
    return (f'<span role="img" aria-label="{name}" class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-sans font-semibold '
            f'text-fg-inverse bg-avatar {s}"><span aria-hidden="true">{ini}</span></span>')


def person(name, desc):
    return (f'<span class="inline-flex min-w-0 items-center gap-3">{avatar(name)}<span class="flex min-w-0 flex-col">'
            f'<span class="truncate font-sans text-sm font-medium text-fg-ink">{name}</span><span class="truncate font-sans text-xs text-fg-muted">{desc}</span></span></span>')


def stage_progress(key, labels, descs=None):
    """Library StageProgress (horizontal). The current stage comes from the scene: token stg-<n>."""
    out = ''
    for n, label in enumerate(labels, 1):
        line = '' if n == len(labels) else '<span aria-hidden="true" class="sg-line absolute left-1/2 top-3 h-0.5 w-full"></span>'
        d = f'<span class="font-sans text-xs text-fg-muted">{descs[n - 1]}</span>' if descs else ''
        out += (f'<li class="sg sg-{n} relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center">{line}'
                f'<span class="sg-dot relative z-0 inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 font-sans text-xs font-semibold">'
                f'<span class="sg-n">{n}</span><span class="sg-ck">{ic("check", "size-icon-xs")}</span></span>'
                f'<span class="flex min-w-0 flex-col gap-0.5 px-2"><span class="sg-lab font-sans text-sm">{label}</span>{d}</span></li>')
    return f'<ol aria-label="Progress" class="stp stp-{key} flex w-full items-start">{out}</ol>'


def file_chip(name, size, cls=''):
    return (f'<li class="flex items-center gap-3 rounded-lg border border-line-subtle bg-surface px-3 py-2 {cls}">{ic("file", "size-icon", "text-icon-muted")}'
            f'<span class="min-w-0 flex-1 truncate font-sans text-sm text-fg-strong">{name}</span><span class="shrink-0 font-sans text-xs text-fg-muted">{size}</span>'
            f'<span class="inline-flex size-6 items-center justify-center rounded-md text-fg-muted">{ic("x", "size-icon-sm")}</span></li>')


def file_upload(label, hint, files='', extra=''):
    lab = f'<span class="{LABEL}">{label}</span>' if label else ''
    return f'''<div class="flex w-full flex-col gap-2">{lab}
  <div class="mf-anchor"><div class="mf-drop relative flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-5 text-center transition-colors border-line bg-surface-page">
    <span class="inline-flex size-control-md items-center justify-center rounded-full bg-primary-muted text-primary" aria-hidden="true">{ic("upload")}</span>
    <p class="font-sans text-sm text-fg">Drag files here or <span class="font-medium text-primary">browse</span></p>
    <p class="font-sans text-xs text-fg-muted">{hint}</p></div>{extra}</div>
  {f'<ul class="flex flex-col gap-2" aria-label="Attached files">{files}</ul>' if files else ''}</div>'''


def checkbox(key, label, hint):
    tick = ('<svg viewBox="0 0 20 20" class="pointer-events-none absolute inset-0 text-fg-inverse" aria-hidden="true">'
            '<path d="m5.5 10.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>')
    return (f'<button type="button" role="checkbox" aria-checked="false" data-act="ans" data-k="{key}" class="mf-cbrow cb-{key} flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left">'
            f'<span class="mf-cb relative inline-flex size-checkbox shrink-0 rounded-md border border-line bg-surface">{tick}</span>'
            f'<span class="flex min-w-0 flex-col"><span class="font-sans text-sm text-fg-black">{label}</span><span class="font-sans text-xs text-fg-muted">{hint}</span></span></button>')


def field(label, value, req=False, w=''):
    return (f'<div class="flex w-full flex-col gap-1 {w}"><span class="{LABEL}">{label}{REQ if req else ""}</span>'
            f'<div class="{FIELD}"><span class="min-w-0 flex-1 truncate font-sans text-sm text-fg-strong">{value}</span></div></div>')


def select(label, value, extra_cls='', placeholder=False):
    tone = 'text-fg-placeholder' if placeholder else 'text-fg-strong'
    lab = f'<span class="{LABEL}">{label}</span>' if label else ''
    return (f'<div class="relative flex w-full flex-col gap-1">{lab}<button type="button" class="{SEL} {extra_cls}">'
            f'<span class="truncate {tone}">{value}</span>{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button></div>')


def swap(tok, a, b):
    """a before the scene has token <tok>, b after; they cross-fade."""
    return f'<span class="mf-sw sw-{tok}"><span class="sw-a">{a}</span><span class="sw-b">{b}</span></span>'


def multi(states):
    """One spot, one value per token: {token: html}; shows the one whose token the scene has."""
    return '<span class="mf-ms">' + ''.join(f'<span class="ms ms-{t}">{h}</span>' for t, h in states.items()) + '</span>'


def page(key, inner):
    return f'<section class="pv pv-{key}"><div class="flex flex-col gap-6">{inner}</div></section>'


def empty_card(icon, title, text, action=''):
    return (f'<div class="flex flex-col items-center gap-3 rounded-xl border border-line-subtle bg-surface mf-empty text-center">'
            f'<span class="onb-tile">{ic(icon, "size-icon-sm")}</span><div class="flex flex-col gap-1"><p class="font-sans text-md font-semibold text-fg-ink">{title}</p>'
            f'<p class="font-sans text-sm text-fg-muted">{text}</p></div>{action}</div>')


def list_card(heads, rows, foot=None, tb=True):
    t = toolbar(f'<button type="button" class="{TOOL}">{ic("list-filter")}Filters</button>' + button('Export', icon='cloud-upload'), '') if tb else ''
    f = (f'<div class="flex flex-wrap items-center justify-end gap-6 rounded-b-xl bg-surface px-6 py-2.5"><p class="font-sans text-xs text-fg-faint">{foot}</p></div>'
         if foot else '')
    return card(t, table(heads, rows), f)


def anchored(html, coach_html, block=False):
    return f'<span class="onb-anchor{" block" if block else ""}">{html}{coach_html}</span>'


def notifications():
    """Library NotificationsPanel; the two new items arrive with the scene (tokens n-1, n-2)."""
    def item(tone, title, body, time, source, cls='', unread=False):
        icon, color = {'success': ('circle-check', 'green'), 'info': ('info', 'blue'), 'warning': ('triangle-alert', 'amber')}[tone]
        dot = '<span class="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>' if unread else ''
        return (f'<li class="{cls}"><div class="mf-ap"><div><span class="flex w-full gap-3 px-4 py-2.5 text-left">'
                f'<span class="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-tile-{color}-bg text-tile-{color}-fg" aria-hidden="true">{ic(icon, "size-4")}</span>'
                f'<span class="flex min-w-0 flex-1 flex-col gap-0.5"><span class="flex items-center gap-2"><span class="min-w-0 flex-1 truncate font-sans text-sm text-fg-ink {"font-semibold" if unread else "font-medium"}">{title}</span>{dot}</span>'
                f'<span class="line-clamp-2 font-sans text-xs text-fg-muted">{body}</span><span class="font-sans text-xs text-fg-subtle">{time} · {source}</span></span></span></div></div></li>')
    tab = ('<div role="tablist" class="flex max-w-full shrink-0 overflow-x-auto border-b border-line-subtle px-1">'
           '<span role="tab" class="h-tab shrink-0 whitespace-nowrap border-b-2 px-5 py-2.5 font-data text-13 border-primary font-semibold text-primary">All</span>'
           '<span role="tab" class="h-tab shrink-0 whitespace-nowrap border-b-2 px-5 py-2.5 font-data text-13 border-transparent font-medium text-fg-muted">'
           '<span class="inline-flex items-center gap-1.5">Unread<span class="rounded-full px-1.5 font-sans text-11 font-medium bg-surface-muted text-fg-muted">[[ unread ]]</span></span></span></div>')
    return f'''<section role="dialog" aria-label="Notifications" class="onb-ntf absolute right-0 top-full z-50 mt-2.5 flex w-notifications-panel flex-col overflow-hidden rounded-xl border border-line-subtle bg-surface shadow-md">
  <div class="flex items-center justify-between gap-3 px-4 pb-1 pt-3"><h2 class="font-sans text-md font-semibold text-fg-ink">Notifications</h2>
    <div class="flex items-center gap-1"><span class="{BTN} h-control-sm px-3 gap-2 text-sm {TERTIARY}">{ic("check-check", "size-icon-sm")}Mark all read</span><span class="{BTN} size-control-sm {TERTIARY}">{ic("settings", "size-icon-sm")}</span></div></div>
  {tab}
  <div role="tabpanel"><div role="group" aria-label="Today"><div class="bg-surface px-4 pb-1 pt-3 font-sans text-xs font-medium text-fg-subtle">Today</div><ul class="flex flex-col pb-1">
    {item("success", "Finance paid your claim EXP-0042", "Ngozi Eze paid ₦18,500 to your GTBank account. The receipt is saved with the claim.", "11:20 AM", "Expenses", "ap-n2", True)}
    {item("success", "Tunde Bakare approved EXP-0042", "Taxi to Northwind Foods, ₦18,500. It has gone to Finance to pay.", "10:02 AM", "Expenses", "ap-n1", True)}
    {item("warning", "November payroll is waiting for your approval", "HR approved the run for 54 employees. Review and approve it before 25 Nov to pay on time.", "9:42 AM", "Payroll")}
    {item("success", "Invoice INV-0142 was paid", "Northwind Foods paid ₦1,250,000 by bank transfer.", "8:05 AM", "Sales")}
  </ul></div></div>
  <div class="flex items-center justify-between border-t border-line-subtle px-2 py-2"><span class="{BTN} h-control-sm px-3 gap-2 text-sm {TERTIARY}">{ic("trash", "size-icon-sm")}Clear read</span>
    <span class="inline-flex h-control-sm items-center gap-1.5 rounded-lg px-3 font-sans text-sm font-medium text-primary">View all{ic("arrow-right", "size-4")}</span></div>
</section>'''


# ---------------------------------------------------------------- checklist panel
def dock(fid, title, steps, groups, bodies, done_html, foot):
    lists = ''
    for gid, label in groups:
        items = ''
        for s in [s for s in steps if s['group'] == gid]:
            sid = s['id']
            items += f'''<li class="onb-step mf-step [[ st.{sid} ]]"><div class="mf-stin">
  <div class="onb-row"><span class="onb-dot"><span class="onb-n">[[ num.{sid} ]]</span><span class="onb-ck">{ic("check", "size-icon-xs")}</span><span class="mf-wt">{ic("clock", "size-icon-xs")}</span></span><span class="onb-title">{s["title"]}</span></div>
  <div class="onb-body"><div><div class="onb-body-in">{bodies.get(sid, "")}</div></div></div></div></li>'''
        lists += f'''<section class="onb-group mf-group [[ gr.{gid} ]]"><div class="mf-gin"><p class="onb-glabel">{label}</p>
  <div class="onb-fold"><div><p class="onb-folded">{ic("circle-check", "size-icon-sm")}[[ gspan.{gid} ]]</p></div></div>
  <div class="onb-list"><div><ol class="onb-steps">{items}</ol></div></div></div></section>'''
    return f'''<aside class="onb-dock" aria-label="Setup checklist"><div class="onb-dock-in">
  <div class="onb-dhead"><span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
    <h2 class="flex-1 font-sans text-md font-semibold text-fg-ink">{title}</h2>
    <button type="button" class="onb-icobtn" aria-label="Shrink to a bar">{ic("chevron-down", "size-icon-sm")}</button>
    <button type="button" class="onb-icobtn" aria-label="Hide">{ic("x", "size-icon-sm")}</button></div>
  <div class="onb-prog"><span>[[ progText ]]</span><div class="onb-track"><i style="width: [[ pct ]]"></i></div></div>
  <div class="onb-dbody"><div class="onb-lists"><div><div class="onb-lists-in"><div class="onb-flow">{lists}</div></div></div></div>{done_html}</div>
  <div class="onb-dfoot">{foot}</div>
</div></aside>'''


def complete(title, text, checks, nxt):
    c = ''.join(f'<li class="onb-step done"><div class="onb-row"><span class="onb-dot"><span class="onb-ck">{ic("check", "size-icon-xs")}</span></span><span class="onb-title">{t}</span></div></li>' for t in checks)
    n = ''.join(f'<li class="onb-next"><span>{t}</span>{ic("chevron-right", "size-icon-sm")}</li>' for t in nxt)
    return f'''<div class="onb-win"><div><div class="onb-win-in">
  <div class="flex gap-3 items-start"><span class="onb-tile ok">{ic("check", "size-icon-sm")}</span>
  <div class="flex flex-col gap-1"><p class="font-sans text-md font-semibold text-fg-ink">{title}</p><p class="font-sans text-13 text-fg-muted">{text}</p></div></div>
  <section class="onb-group"><p class="onb-glabel">We checked</p><ol class="onb-steps">{c}</ol></section>
  <section class="onb-group"><p class="onb-glabel">Up next, if you need them</p><ul class="onb-steps">{n}</ul></section>
  <div>{button("Done, hide the checklist", "primary", "sm", attrs=NEXT)}</div></div></div></div>'''


def body(text, action=None, icon='arrow-right'):
    b = f'<div>{button(action, "primary", "sm", icon=icon, attrs=NEXT)}</div>' if action else ''
    return f'<p>{text}</p>{b}'


def frame(fid, panels, crumbs, pages, dock_html, layer='', notif=False):
    return f'''<div class="proto [[ rootCls ]]" style="width: {W}px; height: {H}px">
  <div class="onb-frame">
    {sidebar(panels)}
    <div class="flex min-w-0 flex-1 flex-col">
      {topbar(crumbs, notif)}
      <div class="flex min-h-0 flex-1">
        <main class="pvs">{pages}</main>
        {dock_html}
      </div>
    </div>
    <div class="onb-dim"></div>
    {layer}
  </div>
</div>'''


def side_panel(title, desc, inner, size='lg'):
    return f'''<div class="onb-layer" role="dialog" aria-label="{title}"><div class="flex h-full max-w-full flex-col bg-surface w-panel-{size} shadow-dialog">
  <div class="flex items-start justify-between gap-4 px-7.5 pb-5 pt-7.5"><div class="flex min-w-0 flex-col gap-1"><h2 class="font-sans text-xl font-semibold text-fg-black">{title}</h2>
    <p class="font-sans text-sm text-fg-muted">{desc}</p></div></div>
  {inner}
</div></div>'''


def views(items):
    """Views that cross-fade in one spot: [(id, html)]; token v-<id> shows one."""
    return '<div class="mf-vws">' + ''.join(f'<div class="mf-vw vw-{v}">{h}</div>' for v, h in items) + '</div>'


def panel_foot(left, right):
    return f'<div class="flex flex-wrap justify-end gap-5 px-7.5 pb-7.5 pt-2.5">{left}{right}</div>'


# ================================================================ 1. Import and fix: Inventory items
INV_STEPS = [dict(id='up', title='Upload your item list', group='items'), dict(id='map', title='Match your columns', group='items'),
             dict(id='fix', title='Fix the rows that need attention', group='items'), dict(id='imp', title='Import your items', group='items'),
             dict(id='stock', title='Check your stock levels', group='check')]
INV_GROUPS = [('items', 'Bring in your items'), ('check', 'Check your stock')]
INV_BODIES = {
    'up': body('Bring in your whole item list at once, from Excel or CSV.', 'Import your list'),
    'map': '<p>We matched most columns for you. <b>One</b> needs a quick choice.</p>',
    'fix': '<p><b>3 rows</b> need a fix before they can come in. The other 117 are ready.</p>',
    'imp': body('All 120 rows are ready. Bring them in together.', 'Import 120 items', 'download'),
    'stock': body('See what you have, where it is, and what is running low.', 'Open Inventory Inquiry'),
}
ITEMS = [  # no, description, category, unit, cost, price, qty, fixed?
    ('BEV-0101', 'Malt drink 33cl', 'Beverages', 'Bottle', '420.00', '600.00', '1,240', False),
    ('BEV-0112', 'Malt drink 50cl', 'Beverages', 'Bottle', '560.00', '800.00', '860', True),
    ('BEV-0130', 'Table water 75cl', 'Beverages', 'Bottle', '150.00', '250.00', '3,400', False),
    ('SNK-0402', 'Plantain chips 100g', 'Snacks', 'Pack', '310.00', '500.00', '920', False),
    ('SNK-0410', 'Chin chin 250g', 'Snacks', 'Carton', '9,600.00', '14,400.00', '48', True),
    ('FRZ-0021', 'Frozen chicken 1kg', 'Frozen', 'Pack', '3,900.00', '5,200.00', '210', True),
    ('HSH-0205', 'Dish soap 500ml', 'Household', 'Bottle', '720.00', '1,100.00', '384', False),
    ('HSH-0230', 'Tissue roll, 12 pack', 'Household', 'Pack', '2,850.00', '3,900.00', '156', False),
]


def inv_frame():
    c1 = coach('i1', 'Start with your spreadsheet', 'Import brings in every item at once. Excel and CSV both work, and nothing is saved until you check it.',
               'Step 1 of 5', 'up r', 'top:calc(100% + 14px);right:0')
    imp = anchored(button('Import', icon='upload', attrs=NEXT), c1)
    head = page_header('Items', 'Everything you buy, make or sell.', imp + button('Add New', 'primary', icon='plus'))
    empty = page('inv-empty', head + empty_card('package', 'No items yet', 'Import your item list, or add items one at a time.'))
    rows = []
    for no, desc, cat, unit, cost, price, qty, fixed in ITEMS:
        rows.append({'cells': [f'<span class="text-primary">{no}</span>', f'<span class="inline-flex items-center gap-2"><span class="font-medium text-fg-ink">{desc}</span>{pill("New", "info")}</span>',
                               cat, price, qty, switch_sm(), kebab()],
                     'cls': 'hlrow hlg-it' if fixed else ''})
    items = page('inv-items', page_header('Items', 'Everything you buy, make or sell.', button('Import', icon='upload') + button('Add New', 'primary', icon='plus'))
                 + list_card(['Item No.', 'Description', 'Category', 'Unit Price', 'On Hand', 'Status', 'Action'], rows, 'Showing 1 to 8 of 120 entries'))
    inq_rows = [('BEV-0130', 'Table water 75cl', 'Ikeja store', '3,400', '600', '510,000.00', False),
                ('BEV-0101', 'Malt drink 33cl', 'Ikeja store', '1,240', '400', '520,800.00', False),
                ('SNK-0410', 'Chin chin 250g', 'Ikeja store', '48', '60', '460,800.00', True),
                ('FRZ-0021', 'Frozen chicken 1kg', 'Cold room', '210', '250', '819,000.00', True),
                ('HSH-0230', 'Tissue roll, 12 pack', 'Ikeja store', '156', '120', '444,600.00', False),
                ('SNK-0402', 'Plantain chips 100g', 'Ikeja store', '920', '1,000', '285,200.00', True)]
    irows = [{'cells': [f'<span class="text-primary">{a}</span>', f'<span class="font-medium text-fg-ink">{b}</span>', c, d, e,
                        pill('Low stock', 'warning') if low else pill('In stock', 'success')], 'cls': 'hlrow hlg-lo' if low else ''}
             for a, b, c, d, e, f, low in inq_rows]
    inquiry = page('inv-inq', page_header('Inventory Inquiry', 'What you have, where it is, and what it is worth.')
                   + summaries(summary('Items', '120', 'package', 'blue', 'All imported today'), summary('Stock value', '₦18,420,500', 'wallet', 'green', 'At unit cost'),
                               summary('Locations', '2', 'boxes', 'teal', 'Ikeja store, Cold room'), summary('Below reorder level', '6', 'triangle-alert', 'amber', 'Worth reordering this week'))
                   + list_card(['Item No.', 'Description', 'Location', 'On Hand', 'Reorder Level', 'Stock'], irows, 'Showing 1 to 6 of 120 entries', tb=False))

    # import side panel: upload -> match -> review
    c2 = coach('i2', 'Drop your spreadsheet here', 'Keep the column names in the first row. We read the rest and show you what we found.',
               'Step 1 of 5', 'right', 'top:-4px;right:calc(100% + 20px)')
    up = f'''<div class="mf-pbody">{file_upload("Item list", "Excel or CSV, up to 10 MB", extra=c2)}
  {alert("info", "Not sure how to lay it out?", 'Download the <span class="font-medium text-primary">item list template</span>. It has every column wBizManager reads.')}</div>
  {panel_foot(button("Cancel", "danger", icon="circle-x"), button("Next", "primary", icon="arrow-right", attrs=NEXT))}'''
    match_rows = [('SKU', 'BEV-0101', 'Item No.'), ('Item name', 'Malt drink 33cl', 'Description'), ('Group', 'Beverages', 'Item Category'),
                  ('UOM', 'Bottle', 'Base Unit of Measure'), ('Cost', '420', 'Unit Cost'), ('Price', '600', 'Unit Price'), ('Qty', '1240', 'Opening Quantity')]
    mrows = ''.join(f'<tr class="border-b border-line-subtle"><td class="py-1.5 pr-3"><span class="flex flex-col"><span class="font-sans text-sm font-medium text-fg-ink">{a}</span>'
                    f'<span class="font-sans text-xs text-fg-muted">e.g. {b}</span></span></td><td class="py-1.5">{select("", c, "mf-sm")}</td></tr>' for a, b, c in match_rows)
    c3 = coach('i3', 'One column needs you', 'We could not tell what <b>Shelf</b> is. Choose <b>Location</b> so stock lands in the right store.',
               'Step 2 of 5', 'up r', 'top:calc(100% + 14px);right:0')
    shelf_sel = (f'<button type="button" class="{SEL} mf-sm onb-attn mf-attn a-set-shelf">{swap("set-shelf", "<span class=text-fg-placeholder>Choose a field</span>", "<span class=text-fg-strong>Location</span>")}'
                 f'{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button>')
    mrows = (f'<tr class="hlrow hlg-sh border-b border-line-subtle"><td class="py-1.5 pr-3"><span class="flex flex-col"><span class="font-sans text-sm font-medium text-fg-ink">Shelf</span>'
              f'<span class="font-sans text-xs text-fg-muted">e.g. Ikeja store</span></span></td><td class="py-1.5"><span class="mf-anchor">{shelf_sel}{c3}</span></td></tr>') + mrows
    match = f'''<div class="mf-pbody">{file_chip("items-list.xlsx", "48 KB · 120 rows")}
  <div class="mf-status">{swap("set-shelf", f'<span class="inline-flex items-center gap-2">{ic("info", "size-icon-sm", "text-primary")}We matched 7 of 8 columns. Check the one left.</span>', f'<span class="inline-flex items-center gap-2">{ic("circle-check", "size-icon-sm", "text-success-strong")}All 8 columns are matched. Next, we check every row.</span>')}</div>
  <table class="mf-maptbl w-full border-collapse"><thead><tr><th class="{LABEL} pb-2 text-left font-medium">Column in your file</th><th class="{LABEL} pb-2 text-left font-medium">wBizManager field</th></tr></thead><tbody>{mrows}</tbody></table></div>
  {panel_foot(button("Back", icon="chevron-left", attrs='onClick="[[ prev ]]"'), button("Next", "primary", icon="arrow-right", attrs=NEXT))}'''

    def problem(cid, row, item, problem_txt, label, before, after, coach_html=''):
        fix = (f'<div class="mf-fixrow"><span class="{LABEL}">{label}</span><div class="{SEL} mf-sm mf-fixsel">'
               f'{swap("fixed", f"<span class=text-fg-placeholder>{before}</span>", f"<span class=text-fg-strong>{after}</span>")}{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</div></div>')
        return f'''<div class="mf-prob hlc-rv relative flex flex-col gap-2.5 rounded-lg border border-line-subtle bg-surface px-4 py-3">
  <div class="flex items-start justify-between gap-3"><div class="flex min-w-0 flex-col gap-0.5"><span class="font-sans text-xs text-fg-muted">Row {row}</span>
    <span class="font-sans text-sm font-semibold text-fg-ink">{item}</span><span class="font-sans text-13 text-fg">{problem_txt}</span></div>
    {swap("fixed", pill("Needs a fix", "error"), pill("Fixed", "success"))}</div>{fix}{coach_html}</div>'''
    c4 = coach('i4', 'Fix them right here', 'Each row says what is wrong. Pick the fix and it is checked again straight away.',
               'Step 3 of 5', 'right', 'top:0;right:calc(100% + 20px)')
    c5 = coach('i5', 'All 120 rows are ready', 'Nothing is in wBizManager yet. Import brings them in together.', 'Step 4 of 5', 'right',
               'bottom:-8px;right:calc(100% + 20px)')
    review = f'''<div class="mf-pbody">
  <div>{swap("fixed", alert("warning", "3 rows need attention", "117 rows are ready. Fix these 3 and import all 120."), alert("success", "All 120 rows are ready", "3 rows fixed. Nothing was skipped."))}</div>
  {problem('a', 14, 'BEV-0102 · Malt drink 50cl', 'Item No. <b>BEV-0102</b> is already used on row 9.', 'New Item No.', 'Enter a new number', 'BEV-0112', c4)}
  {problem('b', 37, 'SNK-0410 · Chin chin 250g', 'Unit <b>ctn</b> is not set up.', 'Unit of measure', 'Choose a unit', 'Carton (CTN)')}
  {problem('c', 88, 'FRZ-0021 · Frozen chicken 1kg', 'Category <b>Frozen</b> has no posting group.', 'Posting group', 'Choose a posting group', 'Finished Goods')}</div>
  {panel_foot(button("Back", icon="chevron-left", attrs='onClick="[[ prev ]]"'), anchored(button(swap("fixed", "Import 117 items", "Import 120 items"), "primary", icon="download", extra="mf-impbtn", attrs=NEXT), c5))}'''
    panel = side_panel('Import items', 'Bring in your item list from Excel or CSV.',
                       f'<div class="px-7.5 pb-5">{stage_progress("imp", ["Upload", "Match columns", "Review", "Import"])}</div>'
                       + views([('up', up), ('map', match), ('rev', review)]))
    d = dock('inv', 'Inventory setup', INV_STEPS, INV_GROUPS, INV_BODIES,
             complete('Inventory is ready', '120 items are in, with stock in 2 locations.',
                      ['120 items imported, none skipped', 'Every item has a posting group', 'Stock value matches your file'],
                      ['Set reorder levels', 'Print shelf labels', 'Do your first stock count']),
             'Need help? <span class="onb-link">Download the item list template</span>')
    return frame('inv', ['inv'], {'items': ['Inventory', 'Items'], 'inq': ['Inventory', 'Inventory Inquiry']},
                 empty + items + inquiry, d, panel)


INV_BASE = 'rail-inv nav-inv '
INV = dict(id='inv', steps=INV_STEPS, groups=[dict(id=g, label=l) for g, l in INV_GROUPS], scenes=[
    dict(label='First visit', at='up', cls=INV_BASE + 'pg-inv-empty at-inv-items k-i1'),
    dict(label='Upload', at='up', cls=INV_BASE + 'pg-inv-empty at-inv-items panel v-up stg-1 k-i2'),
    dict(label='Match columns', at='map', cls=INV_BASE + 'pg-inv-empty at-inv-items panel v-map stg-2 k-i3 hl-sh'),
    dict(label='Column matched', at='fix', cls=INV_BASE + 'pg-inv-empty at-inv-items panel v-map stg-2 set-shelf'),
    dict(label='Review', at='fix', cls=INV_BASE + 'pg-inv-empty at-inv-items panel v-rev stg-3 set-shelf k-i4 hl-rv'),
    dict(label='Fixed', at='imp', cls=INV_BASE + 'pg-inv-empty at-inv-items panel v-rev stg-4 set-shelf fixed k-i5'),
    dict(label='Imported', at='stock', cls=INV_BASE + 'pg-inv-items at-inv-items hl-it'),
    dict(label='Complete', complete=True, cls=INV_BASE + 'pg-inv-inq at-inv-inventory-inquiry hl-lo'),
])


# ================================================================ 2. Branching: Payroll
PAY_STEPS = [dict(id='q', title='Tell us what you pay', group='ask'), dict(id='grades', title='Set up salary grades', group='pay'),
             dict(id='allow', title='Add allowances', group='pay', opt='allow'), dict(id='pen', title='Add pension', group='pay', opt='pen'),
             dict(id='hmo', title='Add health cover', group='pay', opt='hmo'), dict(id='loan', title='Set up staff loans', group='pay', opt='loan'),
             dict(id='tax', title='Check PAYE tax', group='run'), dict(id='run', title='Run a test payroll', group='run')]
PAY_GROUPS = [('ask', 'About your staff'), ('pay', 'Pay and deductions'), ('run', 'Tax and first run')]
PAY_OPTS = [('allow', 'Allowances', 'Housing, transport and other fixed extras'), ('pen', 'Pension', 'Contributions from staff and from you'),
            ('hmo', 'Health insurance (HMO)', 'A monthly amount per person'), ('loan', 'Staff loans', 'Repaid from salary')]
PAY_BODIES = {
    'q': (f'<p>Tick what applies to your staff. <b>Each answer adds a step</b> below; untick it and the step goes away.</p>'
          f'<div class="mf-cbs flex flex-col gap-1">{"".join(checkbox(k, l, h) for k, l, h in PAY_OPTS)}</div>'
          f'<div class="flex items-center gap-3">{button("Continue", "primary", "sm", icon="arrow-right", attrs=NEXT)}<span class="font-sans text-xs text-fg-muted">None apply? Just continue.</span></div>'),
    'grades': '<p>Add a grade for each pay level. Everyone in a grade gets the same basic pay.</p>',
    'allow': '<p>Housing and transport are paid on top of basic pay, on every run.</p>',
    'pen': '<p>8% from staff and 10% from you, worked out on every run.</p>',
    'hmo': '<p>A fixed amount per person each month, paid by the company.</p>',
    'loan': '<p>Repayments come off salary on each run until the loan is cleared.</p>',
    'tax': '<p>PAYE is worked out from each person’s state and this year’s rates.</p>',
    'run': body('A test run shows every payslip. Nothing is paid.', 'Generate a test run', 'arrow-right'),
}


def pay_list_page(key, title, desc, heads, rows, hlg, coach_html, add='Add New'):
    rows = [{'cells': r, 'cls': f'hlrow hlg-{hlg}'} for r in rows]
    act = anchored(button(add, 'primary', icon='plus'), coach_html)
    return page(key, tabs([title, 'History'], title) + page_header(title, desc, act) + list_card(heads, rows, f'Showing 1 to {len(rows)} of {len(rows)} entries'))


def pay_frame():
    def cpay(cid, t, x, n):
        return coach(cid, t, x, f'Step {n}', 'up r', 'top:calc(100% + 14px);right:0')
    on = lambda: switch_sm()
    dash = page('pay-dash', page_header('Payroll Dashboard', 'Pay, deductions and runs at a glance.')
                + summaries(summary('Employees', '24', 'users', 'blue', 'All active'), summary('Gross pay — June', '—', 'wallet', 'green', 'No runs yet'),
                            summary('Deductions — June', '—', 'hand-coins', 'amber', 'No runs yet'), summary('Next pay date', '25 Jun', 'calendar', 'teal', 'Set in Payroll Runs'))
                + empty_card('wallet', 'Set up payroll to see your costs here', 'The checklist on the right takes about 15 minutes.'))
    grades = pay_list_page('pay-grades', 'Salary Setup', 'Grades set basic pay once for everyone at that level.', ['Grade', 'Basic Pay (monthly)', 'Staff', 'Status', 'Action'],
                           [['<span class="font-medium text-fg-ink">Grade 1 · Officer</span>', '180,000.00', '12', on(), kebab()],
                            ['<span class="font-medium text-fg-ink">Grade 2 · Senior Officer</span>', '280,000.00', '8', on(), kebab()],
                            ['<span class="font-medium text-fg-ink">Grade 3 · Manager</span>', '450,000.00', '4', on(), kebab()]],
                           'pg', cpay('p2', 'Your grades are in', 'Every one of your 24 staff now sits in a grade. Add more grades here any time.', '[[ stepOf ]]'))
    add = pay_list_page('pay-add', 'Salary Additions', 'Paid on top of basic pay, on every run.', ['Name', 'Worked Out As', 'Amount', 'Taxable', 'Status', 'Action'],
                        [['<span class="font-medium text-fg-ink">Housing allowance</span>', '% of basic pay', '20%', 'Yes', on(), kebab()],
                         ['<span class="font-medium text-fg-ink">Transport allowance</span>', 'Fixed amount', '30,000.00', 'Yes', on(), kebab()]],
                        'pa', cpay('p3', 'Added because you ticked Allowances', 'Untick it in step 1 and this step leaves the checklist.', '[[ stepOf ]]'))
    ded = pay_list_page('pay-ded', 'Salary Deductions', 'Taken off pay before it is paid out.', ['Name', 'Worked Out On', 'Rate', 'Paid By', 'Status', 'Action'],
                        [['<span class="font-medium text-fg-ink">Pension (staff)</span>', 'Basic, housing and transport', '8%', 'Employee', on(), kebab()],
                         ['<span class="font-medium text-fg-ink">Pension (employer)</span>', 'Basic, housing and transport', '10%', 'Company', on(), kebab()]],
                        'pd', cpay('p4', 'Added because you ticked Pension', 'Both shares are worked out on every run and sent to each person’s pension fund.', '[[ stepOf ]]'))
    ben = pay_list_page('pay-ben', 'Recurring Benefits', 'Paid by the company for each person, every month.', ['Name', 'Amount (monthly)', 'Paid By', 'Taxable', 'Status', 'Action'],
                        [['<span class="font-medium text-fg-ink">HMO cover · Standard plan</span>', '15,000.00', 'Company', 'No', on(), kebab()]],
                        'pb', cpay('p5', 'Added because you ticked Health insurance', 'One plan for everyone to start. Add plans per grade later.', '[[ stepOf ]]'))
    loan = page('pay-loan', tabs(['Loan Types', 'History'], 'Loan Types') + page_header('Loan Types', 'The kinds of loan staff can apply for.',
                anchored(button('Add New', 'primary', icon='plus'), cpay('p6', 'Added because you ticked Staff loans', 'Loans live in Loan Management. Repayments show up on each payroll run.', '[[ stepOf ]]')))
                + list_card(['Name', 'Up To', 'Repay Over', 'Interest', 'Repaid From Salary', 'Status', 'Action'],
                            [{'cells': ['<span class="font-medium text-fg-ink">Staff loan</span>', '500,000.00', '12 months', '0%', 'Yes', on(), kebab()], 'cls': 'hlrow hlg-pl'}],
                            'Showing 1 to 1 of 1 entries'))
    taxbody = f'''<div class="mf-form flex flex-col gap-5 rounded-xl border border-line-subtle bg-surface p-6">
  <div class="grid grid-cols-2 gap-4">{select("Tax rules", "Nigeria PAYE · 2026 rates")}{select("Default state of residence", "Lagos")}</div>
  <div class="flex flex-col gap-4">
    <div class="flex items-start gap-3">{switch_sm()}<div class="flex flex-col gap-0.5"><span class="font-sans text-sm font-medium text-fg-strong">Take pension off before tax</span><span class="font-sans text-sm text-fg-muted">Staff pension is not taxed.</span></div></div>
    <div class="flex items-start gap-3">{switch_sm()}<div class="flex flex-col gap-0.5"><span class="font-sans text-sm font-medium text-fg-strong">Use each person’s own state</span><span class="font-sans text-sm text-fg-muted">From Employee Records. Lagos is used when it is missing.</span></div></div></div>
  <div class="flex justify-end">{anchored(button("Save", "primary", icon="circle-check"), cpay("p7", "Check, then save", "These rules apply to every run. The defaults suit most companies in Lagos.", "[[ stepOf ]]"))}</div></div>'''
    tax = page('pay-tax', page_header('Tax Config', 'How PAYE is worked out on each run.') + taxbody)
    run_row = {'cells': ['<span class="flex flex-col"><span class="font-medium text-fg-ink">June 2026</span><span class="text-xs text-fg-muted">Test run · Monthly staff</span></span>',
                         '15 Jun 2026', '24', '8,160,000.00', '<span class="font-semibold text-fg-ink">6,512,400.00</span>', pill('Test', 'info')], 'cls': 'rowx rx-run hlrow hlg-pr'}
    empty_row = {'cells': ['<span class="text-fg-muted">No payroll runs yet</span>', '', '', '', '', ''], 'cls': 'rowx rx-norun'}
    runs = page('pay-runs', tabs(['Payroll Runs', 'History', 'Summary'], 'Payroll Runs')
                + page_header('Payroll Runs', 'Generate payroll, take it through approval and mark it paid.',
                              anchored(button('Generate payroll', 'primary', icon='plus', attrs=NEXT),
                                       cpay('p8', 'Try it with a test run', 'Every payslip is worked out with your setup. Nothing is paid or posted.', '[[ stepOf ]]')))
                + summaries(summary('Net pay — June', multi({'r-norun': '—', 'r-run': '₦6,512,400'}), 'banknote', 'green', 'Test run'),
                            summary('Gross pay — June', multi({'r-norun': '—', 'r-run': '₦8,160,000'}), 'wallet', 'blue', 'Before deductions'),
                            summary('Deductions — June', multi({'r-norun': '—', 'r-run': '₦1,647,600'}), 'hand-coins', 'amber', 'PAYE, pension and loans'),
                            summary('Staff paid', multi({'r-norun': '—', 'r-run': '24'}), 'users', 'teal', 'Everyone with a grade'))
                + list_card(['Period / Template', 'Generated', 'Staff', 'Gross Pay', 'Net Pay', 'Status'], [run_row, empty_row], None))
    d = dock('pay', 'Payroll setup', PAY_STEPS, PAY_GROUPS, PAY_BODIES,
             complete('Payroll is ready', 'The test run for 24 staff worked. Approve a real run when you are ready.',
                      ['24 staff have a grade', 'Every addition and deduction has an account', 'Test run: ₦6,512,400 net pay'],
                      ['Approve June payroll', 'Email payslips to staff', 'Add a new joiner']),
             'Need help? <span class="onb-link">Book a payroll setup call</span>')
    return frame('pay', ['pay', 'loan'], {'pay': ['Human Resources', 'Payroll Management', '[[ crumb ]]'],
                                         'loan': ['Human Resources', 'Loan Management', 'Loan Types']},
                 dash + grades + add + ded + ben + loan + tax + runs, d)


PB = 'rail-hr '
PAY = dict(id='pay', steps=PAY_STEPS, groups=[dict(id=g, label=l) for g, l in PAY_GROUPS], autotick=['allow', 'pen', 'loan'], scenes=[
    dict(label='Questions', at='q', crumb='Dashboard', cls=PB + 'nav-pay pg-pay-dash at-pay-dashboard', autotick=True),
    dict(label='Salary grades', at='grades', crumb='Salary Setup', cls=PB + 'nav-pay pg-pay-grades at-pay-salary-setup k-p2 hl-pg'),
    dict(label='Allowances', at='allow', need='allow', crumb='Salary Additions', cls=PB + 'nav-pay pg-pay-add at-pay-salary-additions k-p3 hl-pa'),
    dict(label='Pension', at='pen', need='pen', crumb='Salary Deductions', cls=PB + 'nav-pay pg-pay-ded at-pay-salary-deductions k-p4 hl-pd'),
    dict(label='Health cover', at='hmo', need='hmo', crumb='Recurring Benefits', cls=PB + 'nav-pay pg-pay-ben at-pay-recurring-benefits k-p5 hl-pb'),
    dict(label='Staff loans', at='loan', need='loan', crumb='Loan Types', cls=PB + 'nav-loan pg-pay-loan at-loan-loan-types k-p6 hl-pl'),
    dict(label='PAYE', at='tax', crumb='Tax Config', cls=PB + 'nav-pay pg-pay-tax at-pay-tax-config k-p7'),
    dict(label='Test run', at='run', crumb='Payroll Runs', cls=PB + 'nav-pay pg-pay-runs at-pay-payroll-runs k-p8 r-norun'),
    dict(label='Complete', complete=True, crumb='Payroll Runs', cls=PB + 'nav-pay pg-pay-runs at-pay-payroll-runs r-run hl-pr'),
])


# ================================================================ 3. Waiting on others: Expense claims
EXP_STEPS = [dict(id='policy', title='Set your spending limits', group='rules'), dict(id='flow', title='Choose who approves', group='rules'),
             dict(id='claim', title='Send a test claim', group='try'), dict(id='mgr', title='Your manager approves', group='try'),
             dict(id='paid', title='Finance pays it', group='try')]
EXP_GROUPS = [('rules', 'Set the rules'), ('try', 'Try a real claim')]


def waiting(name, role, when, note):
    return (f'<div class="flex items-center justify-between gap-3 rounded-lg bg-surface-muted px-3 py-2.5">{person(name, role)}'
            f'<span class="inline-flex items-center gap-1.5 font-sans text-xs text-fg-muted">{ic("clock", "size-3.5", "text-warning")}{when}</span></div>'
            f'<p>{note}</p><div class="flex items-center gap-2">{button("Remind", size="sm", icon="send")}</div>')


EXP_BODIES = {
    'policy': body('Limits catch problems before a claim reaches anyone.', 'Open Policies'),
    'flow': '<p>Claims go to the person’s line manager, then to Finance to pay.</p>',
    'claim': '<p>Send yourself a small claim to see the whole trip, start to finish.</p>',
    'mgr': waiting('Tunde Bakare', 'Your line manager', 'Sent just now', 'You can carry on with other work. We will tell you when he answers.'),
    'paid': waiting('Ngozi Eze', 'Finance', 'Sent 10:02 AM', 'Finance pays approved claims every weekday at noon.'),
}


def exp_frame():
    def cexp(cid, t, x, n, side='up r', style='top:calc(100% + 14px);right:0'):
        return coach(cid, t, x, f'Step {n} of 5', side, style)
    dash = page('exp-dash', page_header('Expense Dashboard', 'Claims, advances and what is waiting on whom.')
                + summaries(summary('Claims this month', '0', 'receipt-text', 'blue', 'None yet'), summary('Waiting for approval', '0', 'clock', 'amber', 'None yet'),
                            summary('Paid this month', '₦0', 'banknote', 'green', 'None yet'), summary('Advances out', '₦0', 'hand-coins', 'teal', 'None yet'))
                + empty_card('receipt-text', 'No claims yet', 'Set your limits and approvers, then send a test claim to see how it works.'))
    pol_rows = [('Travel', '50,000.00 per trip', 'Over 5,000.00', 'Line manager'), ('Meals', '10,000.00 per day', 'Over 5,000.00', 'Line manager'),
                ('Fuel', '40,000.00 per month', 'Always', 'Line manager'), ('Office supplies', '25,000.00 per claim', 'Always', 'Finance')]
    prow = [{'cells': [f'<span class="font-medium text-fg-ink">{a}</span>', b, c, d, switch_sm(), kebab()], 'cls': 'hlrow hlg-ep'} for a, b, c, d in pol_rows]
    pol = page('exp-pol', page_header('Policies', 'What staff can claim, and when a receipt is needed.',
                                      anchored(button('Add New', 'primary', icon='plus'), cexp('e1', 'Start from these limits', 'We added common limits for a company your size. Change any of them now or later.', 1)))
               + list_card(['Category', 'Limit', 'Receipt Needed', 'First Approver', 'Status', 'Action'], prow, 'Showing 1 to 4 of 4 entries'))
    chain = stage_progress('flow', ['Staff member sends', 'Line manager approves', 'Finance pays'],
                           ['Any of your 24 staff', 'From Employee Records', 'Ngozi Eze, or anyone in Finance'])
    settings = page('exp-set', page_header('Settings', 'How claims move from the person who spends to the person who pays.')
                    + f'''<div class="relative flex flex-col gap-6 rounded-xl border border-line-subtle bg-surface p-6">
  <div class="flex items-center justify-between"><h3 class="font-sans text-md font-semibold text-fg-ink">Approval flow</h3>{button("Edit", size="sm", icon="square-pen")}</div>
  <div class="mf-anchor">{chain}{cexp("e2", "Two people, in this order", "Each claim waits for the line manager, then for Finance. Both get a notification.", 2, "up", "top:calc(100% + 14px);left:calc(50% - 144px)")}</div>
  <div class="grid grid-cols-2 gap-4"><div class="flex items-center justify-between rounded-lg border border-line-subtle px-4 py-3">{person("Tunde Bakare", "Line manager · Sales team")}{pill("Approver", "info")}</div>
    <div class="flex items-center justify-between rounded-lg border border-line-subtle px-4 py-3">{person("Ngozi Eze", "Finance")}{pill("Pays claims", "success")}</div></div>
  <div class="flex items-start gap-3">{switch_sm()}<div class="flex flex-col gap-0.5"><span class="font-sans text-sm font-medium text-fg-strong">Remind approvers after 2 days</span><span class="font-sans text-sm text-fg-muted">A claim nobody answers gets a nudge by email.</span></div></div></div>''')
    newc = page('exp-new', page_header('New Claim', 'Ask to be paid back for something you bought for work.')
                + f'''<div class="flex flex-col gap-5 rounded-xl border border-line-subtle bg-surface p-6">
  <div class="grid grid-cols-2 gap-4">{select("Category", "Travel")}{field("Amount (₦)", "18,500.00", True)}</div>
  <div class="grid grid-cols-2 gap-4">{field("Date spent", "12 Jun 2026", True)}{field("What was it for?", "Taxi to Northwind Foods for the June review")}</div>
  {file_upload("Receipt", "A photo or PDF, up to 10 MB", file_chip("taxi-receipt.jpg", "220 KB"))}
  {alert("info", "Goes to Tunde Bakare, then Finance", "Within your Travel limit of ₦50,000 per trip.")}
  <div class="flex justify-end gap-5">{button("Cancel", "danger", icon="circle-x")}{anchored(button("Send claim", "primary", icon="send", attrs=NEXT), cexp("e3", "Send it to yourself", "It follows the real approval flow, so you see what your staff will see.", 3))}</div></div>''')
    status = multi({'st-wait': pill('Waiting for Tunde', 'warning'), 'st-appr': pill('Waiting for Finance', 'info'), 'st-paid': pill('Paid', 'success')})
    stage = multi({'st-wait': 'Line manager', 'st-appr': 'Finance', 'st-paid': 'Done'})
    c4 = coach('e4', 'It is with Tunde now', 'Claims wait here until he answers. You will get a notification, and the checklist moves on by itself.',
               'Step 4 of 5', 'up r', 'top:calc(100% + 14px);right:-12px')
    mine_rows = [{'cells': ['<span class="text-primary">EXP-0042</span>', '12 Jun 2026', 'Travel', '18,500.00', stage, f'<span class="onb-anchor">{status}{c4}</span>'], 'cls': 'hlrow hlg-em rowx rx-claim'},
                 {'cells': ['<span class="text-fg-muted">EXP-0039</span>', '28 May 2026', 'Meals', '6,200.00', 'Done', pill('Paid', 'success')], 'cls': ''}]
    mine = page('exp-mine', page_header('My Expenses', 'Claims you have sent, and where each one is.', button('New Claim', 'primary', icon='plus'))
                + list_card(['Claim', 'Date', 'Category', 'Amount (₦)', 'With', 'Status'], mine_rows, 'Showing 1 to 2 of 2 entries'))
    c5 = coach('e5', 'Answers come to you', 'Tunde approved it from his phone. Now it waits for Finance, the last step.', 'Step 5 of 5', 'right',
               'top:20px;right:calc(100% + 16px)')
    d = dock('exp', 'Expense setup', EXP_STEPS, EXP_GROUPS, EXP_BODIES,
             complete('Expenses are ready', 'Your test claim went all the way: sent, approved and paid.',
                      ['Limits set for 4 categories', 'Every claim has 2 approvers', 'Test claim paid in under a day'],
                      ['Invite your staff', 'Set up cash advances', 'Turn on mileage claims']),
             'Need help? <span class="onb-link">How expense approvals work</span>')
    fr = frame('exp', ['exp'], {'exp': ['Human Resources', 'Expense Management', '[[ crumb ]]']}, dash + pol + settings + newc + mine, d, notif=True)
    return fr.replace('<section role="dialog" aria-label="Notifications" class="onb-ntf', c5.replace('class="onb-coach', 'class="onb-coach mf-ntfcoach', 1)
                      + '<section role="dialog" aria-label="Notifications" class="onb-ntf', 1)


EB = 'rail-hr nav-exp '
EXP = dict(id='exp', steps=EXP_STEPS, groups=[dict(id=g, label=l) for g, l in EXP_GROUPS], scenes=[
    dict(label='First visit', at='policy', crumb='Dashboard', bell='3', unread='3', cls=EB + 'pg-exp-dash at-exp-dashboard'),
    dict(label='Limits', at='policy', crumb='Policies', bell='3', unread='3', cls=EB + 'pg-exp-pol at-exp-policies k-e1 hl-ep'),
    dict(label='Approvers', at='flow', crumb='Settings', bell='3', unread='3', cls=EB + 'pg-exp-set at-exp-settings k-e2 stg-1'),
    dict(label='Test claim', at='claim', crumb='New Claim', bell='3', unread='3', cls=EB + 'pg-exp-new at-exp-new-claim k-e3'),
    dict(label='Waiting', at='mgr', wait=True, crumb='My Expenses', bell='3', unread='3', cls=EB + 'pg-exp-mine at-exp-my-expenses r-claim st-wait hl-em k-e4'),
    dict(label='Approved', at='paid', wait=True, crumb='My Expenses', bell='4', unread='4', cls=EB + 'pg-exp-mine at-exp-my-expenses r-claim st-appr ntf ping r-n1 k-e5'),
    dict(label='Paid', complete=True, crumb='My Expenses', bell='5', unread='5', cls=EB + 'pg-exp-mine at-exp-my-expenses r-claim st-paid ping r-n1 r-n2 hl-em'),
])

# ================================================================ 4. First login: welcome
WEL_STEPS = [dict(id='hi', title='Welcome', group='w'), dict(id='biz', title='Your business', group='w'), dict(id='mods', title='What you need', group='w'),
             dict(id='team', title='Your team', group='w'), dict(id='plan', title='Your plan', group='w')]
MODS = [('acc', 'calculator', 'Keep the books', 'Accounts, opening balances and reports', True),
        ('sales', 'shopping-cart', 'Send invoices and get paid', 'Customers, quotes, invoices and receipts', True),
        ('inv', 'package', 'Track your stock', 'Items, stores, stock counts and reorder levels', True),
        ('pur', 'shopping-bag', 'Buy from suppliers', 'Suppliers, purchase orders and bills', False),
        ('pay', 'wallet', 'Pay your staff', 'Salary grades, PAYE, pension and payslips', False),
        ('exp', 'receipt-text', 'Staff expense claims', 'Claims, advances and who approves them', False)]
PLAN = [('acc', 'calculator', 'Set up your books', 'Accounting › Chart of Accounts', '20 min', 'You picked Keep the books'),
        ('vat', 'landmark', 'Turn on VAT', 'Settings › Tax', '5 min', 'You charge VAT'),
        ('sales', 'shopping-cart', 'Add customers and send a first invoice', 'Sales › Customers', '10 min', 'You picked Send invoices'),
        ('inv', 'package', 'Bring in your items', 'Inventory › Items', '10 min', 'You picked Track your stock'),
        ('pur', 'shopping-bag', 'Add your suppliers', 'Purchases › Suppliers', '10 min', 'You picked Buy from suppliers'),
        ('pay', 'wallet', 'Set up payroll', 'Human Resources › Payroll', '15 min', 'You picked Pay your staff'),
        ('exp', 'receipt-text', 'Set up expense claims', 'Human Resources › Expenses', '10 min', 'You picked Expense claims')]
TEAM = [('Tunde Bakare', 'tunde.bakare@northwindfoods.ng', 'Sales Manager'), ('Ngozi Eze', 'ngozi.eze@northwindfoods.ng', 'Finance'),
        ('Kemi Adeyemi', 'kemi.adeyemi@northwindfoods.ng', 'Accountant')]
LAST = 'onClick="[[ last ]]"'


def tile(icon, color='blue', size=''):
    return (f'<span class="inline-flex {"wl-t9 rounded-lg" if size else "size-tile rounded-xl"} shrink-0 items-center justify-center bg-tile-{color}-bg text-tile-{color}-fg" aria-hidden="true">{ic(icon, "size-icon-sm" if size else "size-icon")}</span>')


def chip(label, on=False):
    return f'<span class="wl-chip{" on" if on else ""}">{label}</span>'


def radio_card(title, text, on=False):
    return (f'<div class="wl-opt{" on" if on else ""}"><span class="wl-radio" aria-hidden="true"></span><span class="flex min-w-0 flex-col gap-0.5">'
            f'<span class="font-sans text-sm font-medium text-fg-ink">{title}</span><span class="font-sans text-13 text-fg-muted">{text}</span></span></div>')


def mod_card(key, icon, title, text, sug):
    tick = ('<svg viewBox="0 0 20 20" class="pointer-events-none absolute inset-0 text-fg-inverse" aria-hidden="true">'
            '<path d="m5.5 10.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>')
    badge = pill('Suggested', 'info') if sug else ''
    return (f'<button type="button" role="checkbox" aria-checked="false" data-act="ans" data-k="{key}" class="wl-mod cb-{key}">'
            f'<span class="flex items-start justify-between gap-3">{tile(icon)}<span class="flex items-center gap-2">{badge}'
            f'<span class="mf-cb relative inline-flex size-checkbox shrink-0 rounded-md border border-line bg-surface">{tick}</span></span></span>'
            f'<span class="flex flex-col gap-1 text-left"><span class="font-sans text-md font-semibold text-fg-ink">{title}</span>'
            f'<span class="font-sans text-13 text-fg-muted">{text}</span></span></button>')


def plan_rows(home=False):
    out = ''
    for k, icon, title, where, mins, why in PLAN:
        right = f'<span class="font-sans text-13 text-fg-muted">{mins}</span>'
        sub = where if home else f'{where} · {why}'
        out += (f'<li class="wl-pl pl-{k}"><div class="wl-plin"><div class="wl-plrow"><span class="wl-num"></span>{tile(icon, "blue", "size-9")}'
                f'<span class="flex min-w-0 flex-1 flex-col gap-0.5"><span class="truncate font-sans text-sm font-semibold text-fg-ink">{title}</span>'
                f'<span class="truncate font-sans text-xs text-fg-muted">{sub}</span></span>{right}</div></div></li>')
    return f'<ol class="wl-plan{" home" if home else ""}">{out}</ol>'


def wl_head(n, title, text):
    return (f'<div class="flex flex-col gap-2"><span class="font-sans text-13 font-medium text-primary">Step {n} of 4</span>'
            f'<h1 class="font-data text-28 font-bold text-fg-strong">{title}</h1><p class="font-sans text-md text-fg-muted">{text}</p></div>')


def wl_foot(right, note=''):
    n = f'<span class="font-sans text-13 text-fg-muted">{note}</span>' if note else ''
    return f'<div class="wl-foot">{button("Back", icon="chevron-left", attrs=PREV)}<div class="flex items-center gap-4">{n}{right}</div></div>'


def wel_frame():
    theme = re.search(r'<button[^>]*data-act="theme".*?</button>', acc_topbar(True), re.S).group(0)
    logos = ('<div class="onb-logos"><img src="__LOGO__" alt="wBizManager" class="onb-logo lg-l h-7 w-auto"><img src="__LOGO_DARK__" alt="wBizManager" class="onb-logo lg-d h-7 w-auto"></div>')
    top = (f'<header class="wl-top">{logos}<div class="wl-stp">{stage_progress("wel", ["Your business", "What you need", "Your team", "Your plan"])}</div>'
           f'<div class="flex items-center justify-end gap-3">{theme}<span class="wl-skip">{button("Skip for now", extra="wl-tert", attrs=LAST)}</span></div></header>')
    # 0 welcome
    nxt = ''.join(f'<li class="flex items-center gap-3">{tile(i, c, "size-9")}<span class="flex flex-col"><span class="font-sans text-sm font-semibold text-fg-ink">{t}</span>'
                  f'<span class="font-sans text-13 text-fg-muted">{x}</span></span></li>'
                  for i, c, t, x in [('building-complex', 'blue', 'Tell us about your business', 'Name, industry, size and VAT'),
                                     ('layout-grid', 'teal', 'Pick what you need first', 'Everything else stays in the menu'),
                                     ('users', 'amber', 'Invite your team', 'Optional, and you can do it later'),
                                     ('list-ordered', 'green', 'Get your setup plan', 'Short checklists, in a sensible order')])
    mini = ''.join(f'<li class="wl-mrow{" now" if j == 0 else ""}"><span class="wl-mdot">{j + 1}</span><span class="flex-1">{t}</span><span class="font-sans text-xs font-normal text-fg-muted">{m}</span></li>'
                   for j, (t, m) in enumerate([('Set up your books', '20 min'), ('Turn on VAT', '5 min'), ('Bring in your items', '10 min'), ('Add customers', '10 min')]))
    hero = f'''<div class="wl-hero"><div class="wl-intro">
  <div class="flex flex-col gap-3"><span class="inline-flex items-center gap-2 self-start rounded-full bg-primary-muted px-3 py-1 font-sans text-13 font-medium text-primary">{ic("star", "size-icon-xs")}Northwind Foods Ltd is ready</span>
    <h1 class="wl-h1 font-data font-bold text-fg-strong">Welcome to wBizManager, Ada</h1>
    <p class="font-sans text-md text-fg-muted">You are the first person here from Northwind Foods. Answer a few quick questions and we will open the right places for you. It takes about 2 minutes.</p></div>
  <ul class="flex flex-col gap-4">{nxt}</ul>
  <div class="flex items-center gap-4">{button("Get started", "primary", icon="arrow-right", attrs=NEXT)}{button("Skip, take me to Home", extra="wl-tert", attrs=LAST)}</div></div>
  <div class="wl-art" aria-hidden="true"><div class="wl-card wl-c1"><div class="flex items-center gap-3"><span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
    <span class="font-sans text-md font-semibold text-fg-ink">Your setup plan</span></div><div class="onb-track"><i style="width:25%"></i></div><ol class="flex flex-col gap-2">{mini}</ol></div>
    <div class="wl-card wl-c2">{person("Tunde Bakare", "Joined your team")}{pill("Joined", "success")}</div>
    <div class="wl-card wl-c3">{tile("trending-up", "green", "size-9")}<span class="flex flex-col"><span class="font-sans text-xs text-fg-muted">Sales this month</span><span class="font-sans text-lg font-bold text-fg-ink">₦4,820,000</span></span></div></div></div>'''
    # 1 business
    biz = f'''<div class="wl-col">{wl_head(1, "Tell us about your business", "We use this to suggest a plan. You can change all of it later in Settings.")}
  <div class="flex flex-col gap-6">
    <div class="grid grid-cols-2 gap-4">{field("Business name", "Northwind Foods Ltd", True)}{select("Industry", "Food and drink distribution")}</div>
    <div class="flex flex-col gap-2"><span class="{LABEL}">How many people work here?</span><div class="flex flex-wrap gap-2">{chip("Just me")}{chip("2–10")}{chip("11–50", True)}{chip("51–200")}{chip("More than 200")}</div></div>
    <div class="flex flex-col gap-2"><span class="{LABEL}">Do you charge VAT?</span><div class="grid grid-cols-2 gap-3">{radio_card("Yes, we are VAT-registered", "We add VAT to your plan, at 7.5%", True)}{radio_card("Not yet", "Turn it on any time in Settings")}</div></div>
    <div class="grid grid-cols-2 gap-4">{select("Currency", "Nigerian Naira (₦)")}{select("Financial year starts", "January")}</div></div>
  {wl_foot(button("Continue", "primary", icon="arrow-right", attrs=NEXT))}</div>'''
    # 2 modules
    mods = f'''<div class="wl-col wide">{wl_head(2, "What do you want to do first?", "Pick as many as you like. We suggested three that most distributors start with.")}
  <div class="wl-mods">{"".join(mod_card(*m) for m in MODS)}</div>
  {wl_foot(button("Continue", "primary", icon="arrow-right", attrs=NEXT), note="Everything else stays in the menu.")}</div>'''
    # 3 team
    rows = ''.join(f'<li class="wl-inv">{avatar(n, "md")}<div class="{FIELD} flex-1"><span class="min-w-0 flex-1 truncate font-sans text-sm text-fg-strong">{e}</span></div>'
                   f'<div class="wl-role">{select("", r)}</div><span class="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-fg-muted">{ic("x", "size-icon-sm")}</span></li>'
                   for n, e, r in TEAM)
    team = f'''<div class="wl-col">{wl_head(3, "Who else will use wBizManager?", "Invite the people who will help you set up. Each gets an email to join.")}
  <div class="flex flex-col gap-3"><div class="wl-inv wl-invh"><span class="w-10 shrink-0"></span><span class="{LABEL} flex-1">Email</span><span class="{LABEL} wl-role">Role</span><span class="w-8 shrink-0"></span></div>
    <ul class="flex flex-col gap-3">{rows}</ul>
    <span class="wl-add inline-flex items-center gap-2 self-start font-sans text-sm font-medium text-primary">{ic("circle-plus", "size-icon-sm")}Add another person</span></div>
  {alert("info", "Roles decide what people can see", "Finance sees money but not payroll. Change roles any time in Settings › Users.")}
  {wl_foot(button("Skip for now", extra="wl-tert", attrs=NEXT) + button("Send 3 invites", "primary", icon="send", attrs=NEXT))}</div>'''
    # 4 plan
    plan = f'''<div class="wl-col wide">{wl_head(4, "Your setup plan is ready", "Built from your answers. Do them in this order, or start anywhere.")}
  <div class="wl-plangrid"><div class="rounded-xl border border-line-subtle bg-surface p-2">{plan_rows()}</div>
    <div class="flex flex-col gap-3 rounded-xl bg-surface-muted p-5"><span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
      <p class="font-sans text-sm font-semibold text-fg-ink">How setup works</p>
      <p class="font-sans text-13 text-fg">Each setup has a short checklist that sits beside the page you are on, and shows you where to click.</p>
      <p class="font-sans text-13 text-fg">Leave any time. We keep your place, and your plan waits for you on Home.</p></div></div>
  {wl_foot(button("Go to Home", attrs=NEXT) + button("Start with your books", "primary", icon="arrow-right", attrs=NEXT))}</div>'''
    wl = (f'<div class="wl">{top}<div class="wl-body">' + views([('wel0', hero), ('wel1', biz), ('wel2', mods), ('wel3', team), ('wel4', plan)]) + '</div></div>')
    # Home, after the welcome
    invited = ''.join(f'<li class="flex items-center justify-between gap-3">{person(n, r)}{pill("Invited", "info")}</li>' for n, e, r in TEAM)
    home = page('wel-home', page_header('Good morning, Ada', 'Here is where Northwind Foods Ltd stands today.')
                + f'''<div class="wl-homegrid">
  <div class="flex flex-col gap-4 rounded-xl border border-line-subtle bg-surface p-6"><div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3"><span class="onb-tile">{ic("clipboard-list", "size-icon-sm")}</span>
    <h2 class="font-sans text-md font-semibold text-fg-ink">Your setup plan</h2></div>{button("Start with your books", "primary", "sm", icon="arrow-right", attrs=NEXT)}</div>{plan_rows(True)}</div>
  <div class="flex flex-col gap-6"><div class="flex flex-col gap-4 rounded-xl border border-line-subtle bg-surface p-5"><p class="font-sans text-sm font-semibold text-fg-ink">Your team</p><ul class="flex flex-col gap-3">{invited}</ul></div>
    <div class="flex flex-col gap-2 rounded-xl bg-surface-muted p-5"><p class="font-sans text-sm font-semibold text-fg-ink">Need a hand?</p><p class="font-sans text-13 text-fg">Book a free 30-minute setup call with our team.</p>
      <span class="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-primary">Book a call{ic("arrow-right", "size-4")}</span></div></div></div>''')
    return frame('wel', [], {'wel': ['Home']}, home, '', wl)


WEL = dict(id='wel', steps=WEL_STEPS, groups=[dict(id='w', label='')], defaults=['acc', 'sales', 'inv'], autotick=['pay', 'exp'], scenes=[
    dict(label='Welcome', at='hi', cls='wl-on v-wel0'),
    dict(label='Your business', at='biz', cls='wl-on v-wel1 stg-1'),
    dict(label='What you need', at='mods', cls='wl-on v-wel2 stg-2', autotick=True),
    dict(label='Your team', at='team', cls='wl-on v-wel3 stg-3'),
    dict(label='Your plan', at='plan', cls='wl-on v-wel4 stg-4'),
    dict(label='Home', complete=True, cls='rail-home pg-wel-home'),
])

FLOWS = [INV, PAY, EXP, WEL]


# ---------------------------------------------------------------- CSS
def css():
    pages, crumbs, rails, navs, ats, coaches, hls, rows, sws, mss, vws = (set() for _ in range(11))
    crumb_of = {'wel-home': 'wel', 'inv-empty': 'items', 'inv-items': 'items', 'inv-inq': 'inq', 'pay-loan': 'loan'}
    for f in FLOWS:
        for sc in f['scenes']:
            for t in sc['cls'].split():
                pre, _, rest = t.partition('-')
                {'pg': pages, 'rail': rails, 'nav': navs, 'at': ats, 'k': coaches, 'hl': hls, 'r': rows, 'v': vws}.get(pre, set()).add(rest)
    for p in pages:
        crumbs.add((p, crumb_of.get(p, p.split('-')[0])))
    out = []
    A = out.append
    A('.mf-grid4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.mf-grid4>div{padding:16px 20px}')
    A('.mf-empty{padding:56px 24px}.mf-anchor{position:relative;display:block}')
    A('.mf-sm{height:var(--wbiz-size-control-sm)}.mf-status{font:500 13px/1.4 var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg)}')
    A('.mf-fixrow{display:grid;grid-template-columns:150px minmax(0,1fr);align-items:center;gap:12px}')
    A(','.join(f'.pg-{p} .pv-{p}' for p in sorted(pages)) + '{opacity:1;transform:none;visibility:visible;transition-delay:.18s,.18s,0s}')
    A(','.join(f'.pg-{p} .pv-{p} tbody tr' for p in sorted(pages)) + '{animation:rowin .45s cubic-bezier(.2,.8,.2,1) backwards}')
    A(''.join(f'.pg-{p} .pv-{p} tbody tr:nth-child({i}){{animation-delay:{0.2 + i * 0.035:.3f}s}}' for p in sorted(pages) for i in range(1, 10)))
    A(','.join(f'.pg-{p} .cr-{c}' for p, c in sorted(crumbs)) + '{opacity:1;transform:none;transition-delay:.15s}')
    A('.onb-ri{transition:background-color .35s,color .35s,box-shadow .35s}')
    A(','.join(f'.rail-{r} .ri-{r}' for r in sorted(rails)) + '{background:var(--wbiz-color-surface);color:var(--wbiz-color-primary);box-shadow:var(--wbiz-shadow-xs)}')
    A(','.join(f'.nav-{n} .sub-{n}' for n in sorted(navs)) + '{opacity:1;transform:none;visibility:visible;transition-delay:.12s,.12s,0s}')
    A('.nr{transition:background-color .3s,color .3s}')
    A(','.join(f'.at-{a} .nr-{a}' for a in sorted(ats)) + '{background:var(--wbiz-color-primary-muted);color:var(--wbiz-color-primary);font-weight:500}')
    A(','.join(f'.k-{c} .ck-{c}' for c in sorted(coaches)) + '{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .3s .7s,transform .45s cubic-bezier(.2,.8,.2,1) .7s,visibility 0s}')
    A(','.join(f'.hl-{g} .hlg-{g} td' for g in sorted(hls)) + '{background-color:var(--wbiz-color-primary-subtle)}')
    A(','.join(f'.hl-{g} .hlg-{g} td:first-child' for g in sorted(hls)) + '{box-shadow:inset 3px 0 0 var(--wbiz-color-primary)}')
    A('.mf-prob{transition:border-color .4s,background-color .4s,box-shadow .4s}')
    A('.hl-rv .hlc-rv{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-subtle)}')
    # rows / blocks that appear
    A('.rowx td{transition:height .45s cubic-bezier(.2,.8,.2,1),padding .45s cubic-bezier(.2,.8,.2,1),opacity .35s,background-color .5s,box-shadow .5s}')
    for r in sorted(rows | {'run', 'norun', 'claim', 'n1', 'n2'}):
        A(f'.proto:not(.r-{r}) .rx-{r} td{{height:0!important;padding-top:0!important;padding-bottom:0!important;opacity:0}}'
          f'.proto:not(.r-{r}) .rx-{r} .cw{{max-height:0;overflow:hidden}}.proto:not(.r-{r}) tr.rx-{r}{{border-bottom-width:0}}'
          f'.r-{r} .rx-{r} td{{transition-delay:.25s}}'
          f'.proto:not(.r-{r}) .ap-{r} .mf-ap{{grid-template-rows:0fr;opacity:0}}')
    A('.mf-ap{display:grid;grid-template-rows:1fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1),opacity .35s .1s}.mf-ap>div{min-height:0;overflow:hidden}')
    # swaps
    A('.mf-sw{display:inline-grid}.mf-sw>span{grid-area:1/1;transition:opacity .35s,transform .35s}.mf-sw .sw-b{opacity:0;transform:translateY(4px);pointer-events:none}')
    A('div>.mf-sw,.mf-pbody .mf-sw{display:grid}')
    for t in ('set-shelf', 'fixed'):
        A(f'.{t} .sw-{t} .sw-a{{opacity:0;transform:translateY(-4px);pointer-events:none}}.{t} .sw-{t} .sw-b{{opacity:1;transform:none;pointer-events:auto;transition-delay:.15s}}')
    A('.mf-ms{display:inline-grid}.mf-ms>.ms{grid-area:1/1;opacity:0;transform:translateY(4px);transition:opacity .35s,transform .35s}')
    A(','.join(f'.{t} .ms-{t}' for t in ('st-wait', 'st-appr', 'st-paid', 'r-run', 'r-norun')) + '{opacity:1;transform:none;transition-delay:.2s}')
    A('.mf-attn{border-color:var(--wbiz-color-primary);box-shadow:var(--wbiz-shadow-focus);transition:border-color .4s,box-shadow .4s}.set-shelf .a-set-shelf{border-color:var(--wbiz-color-line);box-shadow:none}')
    A('.mf-fixsel{transition:border-color .4s}.mf-prob .mf-fixsel{border-color:var(--wbiz-color-primary)}.fixed .mf-prob .mf-fixsel{border-color:var(--wbiz-color-line)}')
    # side panel views
    A('.onb-layer>div{position:relative}.mf-vws{display:grid;flex:1;min-height:0}')
    A('.mf-vw{grid-area:1/1;display:flex;flex-direction:column;min-height:0;opacity:0;visibility:hidden;transform:translateX(24px);transition:opacity .3s,transform .45s cubic-bezier(.2,.8,.2,1),visibility 0s .45s}')
    A(','.join(f'.v-{v} .vw-{v}' for v in sorted(vws)) + '{opacity:1;visibility:visible;transform:none;transition-delay:.15s,.15s,0s}')
    A('.mf-pbody{flex:1;min-height:0;display:flex;flex-direction:column;gap:20px;padding:0 30px 20px}')
    A('.mf-maptbl td{vertical-align:middle}.mf-maptbl td:first-child{width:44%}.mf-maptbl tr.hlrow td{transition:background-color .5s,box-shadow .5s}.mf-maptbl td:first-child{padding-left:8px}')
    A('.mf-impbtn{transition:box-shadow .4s}.fixed .mf-impbtn{box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-primary) 18%,transparent)}')
    A('.mf-drop{transition:border-color .3s,background-color .3s}.k-i2 .mf-drop{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-subtle)}')
    # stage progress (library colours)
    A('.sg-line{background:var(--wbiz-color-line);transition:background-color .4s .1s}.sg-dot{border-color:var(--wbiz-color-line);background:var(--wbiz-color-surface);color:var(--wbiz-color-fg-placeholder);transition:background-color .35s,border-color .35s,color .35s}')
    A('.sg-lab{color:var(--wbiz-color-fg-muted);transition:color .3s}.sg-ck{display:none}')
    for c in range(1, 5):
        done = [n for n in range(1, c)]
        if done:
            A(','.join(f'.stg-{c} .sg-{n} .sg-dot' for n in done) + '{border-color:var(--wbiz-color-success);background:var(--wbiz-color-success);color:var(--wbiz-color-fg-inverse)}')
            A(','.join(f'.stg-{c} .sg-{n} .sg-n' for n in done) + '{display:none}' + ','.join(f'.stg-{c} .sg-{n} .sg-ck' for n in done) + '{display:inline-flex;animation:sbpop .35s cubic-bezier(.34,1.56,.64,1)}')
            A(','.join(f'.stg-{c} .sg-{n} .sg-line' for n in done) + '{background:var(--wbiz-color-success)}')
            A(','.join(f'.stg-{c} .sg-{n} .sg-lab' for n in done) + '{color:var(--wbiz-color-fg-ink)}')
        A(f'.stg-{c} .sg-{c} .sg-dot{{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-muted);color:var(--wbiz-color-primary)}}.stg-{c} .sg-{c} .sg-lab{{font-weight:600;color:var(--wbiz-color-primary)}}')
    # checklist: steps that come and go, a step that waits on someone
    A('.mf-step{display:grid;grid-template-rows:1fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1),opacity .3s,padding .45s cubic-bezier(.2,.8,.2,1),margin .45s cubic-bezier(.2,.8,.2,1),border-color .35s,box-shadow .45s,background-color .35s}')
    A('.mf-stin{min-height:0}.mf-step.hide{grid-template-rows:0fr;opacity:0;margin-top:-6px;border-width:0}.mf-step.hide .mf-stin{overflow:hidden}')
    A('.mf-step:not(.hide){animation:mfin .45s cubic-bezier(.2,.8,.2,1)}@keyframes mfin{from{opacity:0;transform:translateY(-4px)}}')
    A('.mf-group{display:grid;grid-template-rows:1fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1),opacity .3s}.mf-gin{min-height:0;display:flex;flex-direction:column;gap:10px}')
    A('.mf-group.gone{grid-template-rows:0fr;opacity:0;margin-top:-22px}.mf-group.gone .mf-gin{overflow:hidden}')
    A('.mf-wt{position:absolute;inset:0;display:inline-flex;align-items:center;justify-content:center;transform:scale(0);transition:transform .4s cubic-bezier(.34,1.56,.64,1)}')
    A('.onb-step.wait .onb-dot{background:var(--wbiz-color-warning);border-color:var(--wbiz-color-warning)}.onb-step.wait .onb-n{opacity:0}.onb-step.wait .mf-wt{transform:scale(1)}')
    A('@keyframes waitglow{0%,100%{box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-warning) 14%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-warning) 45%,transparent)}50%{box-shadow:0 0 0 7px color-mix(in srgb,var(--wbiz-color-warning) 20%,transparent),0 10px 30px -8px color-mix(in srgb,var(--wbiz-color-warning) 55%,transparent)}}')
    A('.onb-step.now.wait{border-color:var(--wbiz-color-warning);box-shadow:0 0 0 4px color-mix(in srgb,var(--wbiz-color-warning) 14%,transparent),0 8px 24px -8px color-mix(in srgb,var(--wbiz-color-warning) 45%,transparent);animation:waitglow 2.4s ease-in-out .8s infinite}')
    A('.onb-body-in .mf-cbs{margin:0 -8px}')
    # answers (library Checkbox look)
    A('.mf-cbrow{transition:background-color .2s}.mf-cbrow:hover{background:var(--wbiz-color-surface-muted)}.mf-cb{transition:background-color .2s,border-color .2s}.mf-cb svg{opacity:0;transform:scale(.6);transition:opacity .2s,transform .25s cubic-bezier(.34,1.56,.64,1)}')
    for k, *_ in PAY_OPTS + MODS:
        A(f'.ans-{k} .cb-{k} .mf-cb{{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary)}}.ans-{k} .cb-{k} .mf-cb svg{{opacity:1;transform:none}}')
    # notifications
    A('.onb-ntf{opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transform-origin:top right;transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1),visibility 0s .25s}')
    A('.ntf .onb-ntf,.sb-ntf .onb-ntf{opacity:1;visibility:visible;transform:none;transition:opacity .25s .35s,transform .35s cubic-bezier(.2,.8,.2,1) .35s,visibility 0s}')
    A('.sb-ntfoff .onb-ntf{opacity:0;visibility:hidden;transform:translateY(-6px) scale(.98);transition:opacity .2s,transform .25s,visibility 0s .25s}')
    A('@keyframes ping{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}.ping .onb-badge{animation:ping .5s cubic-bezier(.34,1.56,.64,1) .3s}')
    A('.mf-ntfcoach{top:44px!important;right:calc(var(--wbiz-size-notifications-panel) + 16px)!important}')
    A('.proto:not(.ntf) .mf-ntfcoach,.sb-ntfoff .mf-ntfcoach{opacity:0!important;visibility:hidden!important}')
    A('.mf-form .onb-anchor{display:inline-flex}')
    # first-login welcome
    A('.wl{position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;background:var(--wbiz-color-surface-page);transition:opacity .5s,visibility 0s .5s}')
    A('.proto:not(.wl-on) .wl{opacity:0;visibility:hidden}.wl-on .wl{transition:opacity .4s,visibility 0s}')
    A('.wl-top{display:grid;grid-template-columns:240px minmax(0,1fr) 240px;align-items:center;gap:24px;height:76px;padding:0 32px;border-bottom:1px solid var(--wbiz-color-line-subtle);background:var(--wbiz-color-surface)}')
    A('.wl-top .onb-logos img{display:none}.proto:not([data-theme=dark]) .wl-top .lg-l,.proto[data-theme=dark] .wl-top .lg-d{display:block}')
    A('.wl-stp{max-width:620px;width:100%;justify-self:center;transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}.v-wel0 .wl-stp{opacity:0;transform:translateY(-6px)}')
    A('.wl-skip{transition:opacity .3s}.v-wel0 .wl-skip,.v-wel4 .wl-skip{opacity:0;pointer-events:none}')
    A('.wl-tert{border-color:transparent!important;background:transparent!important;color:var(--wbiz-color-fg-muted)!important;box-shadow:none!important}.wl-tert:hover{background:var(--wbiz-color-surface-muted)!important}')
    A('.wl-body{position:relative;flex:1;min-height:0;display:flex}.wl-body>.mf-vws{flex:1}')
    A('.wl .mf-vw{overflow:auto;align-items:center;justify-content:center;padding:40px 32px}')
    A('.wl-col{width:640px;max-width:100%;display:flex;flex-direction:column;gap:32px}.wl-col.wide{width:920px}')
    A('.wl-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:24px;border-top:1px solid var(--wbiz-color-line-subtle)}.wl-foot>div{display:flex;gap:12px}')
    A('.wl-chip{display:inline-flex;align-items:center;height:36px;padding:0 16px;border-radius:999px;border:1px solid var(--wbiz-color-line);background:var(--wbiz-color-surface);font:400 14px/1 var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg)}')
    A('.wl-chip.on{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-muted);color:var(--wbiz-color-primary);font-weight:500}')
    A('.wl-opt{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:12px;border:1px solid var(--wbiz-color-line);background:var(--wbiz-color-surface)}.wl-opt.on{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-subtle)}')
    A('.wl-radio{width:18px;height:18px;margin-top:1px;flex:none;border-radius:999px;border:1.5px solid var(--wbiz-color-line);background:var(--wbiz-color-surface)}.wl-opt.on .wl-radio{border:5px solid var(--wbiz-color-primary)}')
    A('.wl-mods{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}')
    A('.wl-mod{display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:14px;border:1px solid var(--wbiz-color-line-subtle);background:var(--wbiz-color-surface);cursor:pointer;transition:border-color .25s,background-color .25s,box-shadow .25s,transform .2s}')
    A('.wl-mod:hover{border-color:var(--wbiz-color-line);transform:translateY(-1px)}')
    A(','.join(f'.ans-{k} .cb-{k}.wl-mod' for k, *_ in MODS) + '{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary-subtle);box-shadow:0 0 0 3px color-mix(in srgb,var(--wbiz-color-primary) 12%,transparent)}')
    A('.wl-plan{counter-reset:pl;display:flex;flex-direction:column}')
    A('.wl-pl{display:grid;grid-template-rows:1fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.2,1),opacity .3s}.wl-plin{min-height:0;overflow:hidden}.wl-plrow{display:flex;align-items:center;gap:14px;padding:10px 14px}')
    A('.wl-pl+.wl-pl .wl-plrow{border-top:1px solid var(--wbiz-color-line-subtle)}.wl-plan.home .wl-plrow{padding:12px 4px}.wl-t9{width:36px;height:36px}.wl-top .onb-logos img{height:30px;width:auto}')
    A('.wl-num{counter-increment:pl;width:20px;flex:none;text-align:center;font:600 13px/1 var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg-muted)}.wl-num::before{content:counter(pl)}')
    A(''.join(f'.proto:not(.ans-{k}) .pl-{k}{{grid-template-rows:0fr;opacity:0}}.proto:not(.ans-{k}) .pl-{k} .wl-num{{counter-increment:none}}.proto:not(.ans-{k}) .pl-{k} .wl-plrow{{border-top-width:0}}' for k, *_ in MODS))
    A('.wl-plangrid{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:24px;align-items:start}.wl-homegrid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}')
    A('.wl-hero{width:100%;max-width:1200px;display:grid;grid-template-columns:minmax(0,1fr) 500px;gap:72px;align-items:center}.wl-intro{display:flex;flex-direction:column;gap:32px;max-width:600px}')
    A('.wl-h1{font-size:40px;line-height:48px}')
    A('.wl-art{position:relative;height:540px;border-radius:24px;background:linear-gradient(160deg,var(--wbiz-color-primary-subtle),var(--wbiz-color-primary-muted))}')
    A('.wl-card{position:absolute;display:flex;gap:12px;border-radius:16px;border:1px solid var(--wbiz-color-line-subtle);background:var(--wbiz-color-surface);box-shadow:var(--wbiz-shadow-md);padding:16px 18px}')
    A('.wl-c1{left:44px;right:44px;top:56px;flex-direction:column;gap:14px;padding:20px}.wl-c2{left:-32px;bottom:132px;align-items:center;gap:28px}.wl-c3{right:-28px;bottom:44px;align-items:center}')
    A('.v-wel0 .wl-card{animation:wlfloat .7s cubic-bezier(.2,.8,.2,1) backwards}.v-wel0 .wl-c1{animation-delay:.25s}.v-wel0 .wl-c2{animation-delay:.5s}.v-wel0 .wl-c3{animation-delay:.7s}@keyframes wlfloat{from{opacity:0;transform:translateY(16px)}}')
    A('.wl-mrow{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;font:500 14px/1.3 var(--wbiz-fontFamily-sans);color:var(--wbiz-color-fg-ink)}.wl-mrow.now{background:var(--wbiz-color-primary-subtle);box-shadow:inset 0 0 0 1px var(--wbiz-color-primary)}')
    A('.wl-mdot{display:inline-flex;width:22px;height:22px;flex:none;align-items:center;justify-content:center;border-radius:999px;border:1.5px solid var(--wbiz-color-line);font-size:12px;color:var(--wbiz-color-fg-muted)}.wl-mrow.now .wl-mdot{border-color:var(--wbiz-color-primary);background:var(--wbiz-color-primary);color:var(--wbiz-color-fg-inverse)}')
    A('.wl-inv{display:flex;align-items:center;gap:12px}.wl-role{width:190px;flex:none}.wl-add{margin-left:52px}')
    return '\n'.join(out) + '\n'


# ---------------------------------------------------------------- export
def export_storybook(out):
    out = pathlib.Path(out)
    out.mkdir(parents=True, exist_ok=True)
    for fid, fn in (('inv', inv_frame), ('pay', pay_frame), ('exp', exp_frame), ('wel', wel_frame)):
        (out / f'frame-{fid}.html').write_text(fn().replace('[[', '{{').replace(']]', '}}'))
    (out / 'flows.css').write_text(css())
    (out / 'flows.json').write_text(json.dumps({f['id']: f for f in FLOWS}, ensure_ascii=False, indent=1))
    print('wrote', out, '(inv, pay, exp, wel)')


if __name__ == '__main__' and sys.argv[1:2] == ['--storybook']:
    export_storybook(sys.argv[2])
