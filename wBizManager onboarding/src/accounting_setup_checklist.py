"""Builds ../accounting-setup-checklist.html: the Accounting setup checklist
(first visit, partway through, complete) on the wBizmanager component library.

Run: python3 accounting_setup_checklist.py
"""
from onb_kit import *

FLOW = {
    'title': 'Accounting setup',
    'steps': [(1, 'Start your chart of accounts', 'build'), (2, 'Group your bank and cash accounts', 'build'),
              (3, 'Mark your retained earnings account', 'build'), (4, 'Map your financial statements', 'build'),
              (5, 'Map your cash flow', 'build'), (6, 'Enter opening balances', 'numbers'),
              (7, 'Reconcile your first bank statement', 'numbers')],
    'groups': [('build', 'Build your chart of accounts'), ('numbers', 'Bring in your numbers')],
    'help': 'Need help? <a>Book a free setup call</a>',
}

COA_DONE = [  # code, name, depth, kind, balance, balance/income, parent
    ('100000', 'Balance Sheet', 0, 'open', '-', 'Balance Sheet', '-'),
    ('102000', 'Asset', 1, 'open', '-', 'Balance Sheet', 'Balance Sheet'),
    ('102100', 'Cash and Bank', 2, 'open', '-', 'Balance Sheet', 'Asset'),
    ('102110', 'GTBank Current Account', 3, 'posting', '4,250,000.00', 'Balance Sheet', 'Cash and Bank'),
    ('102120', 'Petty Cash', 3, 'posting', '150,000.00', 'Balance Sheet', 'Cash and Bank'),
    ('102300', 'Receivables', 2, 'shut', '-', 'Balance Sheet', 'Asset'),
    ('102400', 'Prepayments and Deposits', 2, 'shut', '-', 'Balance Sheet', 'Asset'),
    ('102500', 'Fixed Assets', 2, 'shut', '-', 'Balance Sheet', 'Asset'),
    ('200000', 'Liabilities', 1, 'shut', '-', 'Balance Sheet', 'Balance Sheet'),
    ('300000', 'Equity', 1, 'open', '-', 'Balance Sheet', 'Balance Sheet'),
    ('301000', 'Share Capital', 2, 'posting', '40,000,000.00', 'Balance Sheet', 'Equity'),
    ('302000', 'Retained Earnings', 2, 'posting', '0.00', 'Balance Sheet', 'Equity'),
    ('400000', 'Income Statement', 0, 'shut', '-', 'Income', '-'),
]

MAPPING = [  # code, depth, kind, name, statement line, state, comes from, highlighted
    ('102100', 0, 'open', 'Cash and Bank', 'Current assets', '', 'Set here', False),
    ('102110', 1, 'posting', 'GTBank Current Account', 'Not set (inherit)', 'inherit', 'From Cash and Bank', False),
    ('102300', 0, 'shut', 'Receivables', 'Current assets', '', 'Set here', False),
    ('102400', 0, 'open', 'Prepayments and Deposits', 'Choose a line', 'attn', 'Not placed yet', True),
    ('102410', 1, 'posting', 'Rent Prepaid', 'Not set (inherit)', 'inherit', 'Waits for its group', True),
    ('102420', 1, 'posting', 'Security Deposits', 'Not set (inherit)', 'inherit', 'Waits for its group', True),
    ('102500', 0, 'open', 'Fixed Assets', 'Non-current assets', '', 'Set here', False),
    ('102510', 1, 'posting', 'Motor Vehicles', 'Not set (inherit)', 'inherit', 'From Fixed Assets', False),
]


def empty_chart():
    def option(icon, title, text, action, tone='secondary', rec=False, extra=''):
        tag = pill('Recommended', 'info') if rec else ''
        return f'''<div class="onb-opt {"rec" if rec else ""}" {'data-anchor="rec"' if rec else ''}>
  <div class="flex items-center justify-between"><span class="onb-tile">{ic(icon, "size-icon-sm")}</span>{tag}</div>
  <div class="flex flex-col gap-1"><h3 class="font-sans text-md font-semibold text-fg-ink">{title}</h3><p class="font-sans text-sm text-fg-muted">{text}</p></div>
  {extra}<div class="onb-optact">{button(action, tone, icon=None)}</div></div>'''
    starter = (f'<button type="button" class="{SEL}"><span class="truncate text-fg-strong">Distribution · 142 accounts</span>'
               f'{ic("chevron-down", "size-icon-sm", "text-icon-muted")}</button>')
    body = f'''<div class="flex flex-col gap-6 px-6 py-5">
  <div class="flex flex-col gap-1.5"><h2 class="font-sans text-xl font-semibold text-fg-ink">Your chart of accounts is empty</h2>
    <p class="font-sans text-sm text-fg-muted">Every invoice, bill, payment and payroll run posts to these accounts. Choose how to start; you can edit everything afterwards.</p></div>
  <div class="onb-opts">
    {option("layers", "Use a starter chart", "A ready-made chart for your type of business, already grouped and mapped to your statements.", "Preview and use", "primary", True, starter)}
    {option("file-input", "Import your chart", "Bring your accounts over from Excel, QuickBooks, Sage or your accountant’s file.", "Import")}
    {option("pen-line", "Build from scratch", "Begin Setup creates the fixed top levels. You add every group and account yourself.", "Begin Setup")}
  </div></div>'''
    return f'''<div class="flex flex-col gap-6">{tabs(["Chart of accounts", "Journal", "Receive payment", "Budget"], "Chart of accounts")}
  <div class="flex flex-col gap-4">{page_title("Chart of Accounts")}</div><div class="w-full min-w-0 rounded-xl border border-line-subtle bg-surface">{body}</div></div>'''


def complete_dock():
    checks = ''.join(f'<li class="onb-row done">{dot("done", "")}<span class="onb-title">{t}</span></li>' for t in (
        'Trial balance balances (₦0.00 off)', 'Every posting account is on a statement', 'GTBank matches your bank statement'))
    nxt = ''.join(f'<li class="onb-next"><span>{t}</span>{ic("chevron-right", "size-icon-sm")}</li>' for t in (
        'Set up VAT', 'Send your first invoice', 'Add a budget'))
    body = f'''<div class="onb-win">
  <span class="onb-tile ok">{ic("check", "size-icon-sm")}</span>
  <div class="flex flex-col gap-1"><p class="font-sans text-md font-semibold text-fg-ink">Accounting is ready</p>
  <p class="font-sans text-13 text-fg-muted">Invoices, bills, payments and payroll now post to the right accounts and show in your reports.</p></div></div>
<section class="onb-group"><p class="onb-glabel">We checked your books</p><ol class="onb-steps">{checks}</ol></section>
<section class="onb-group"><p class="onb-glabel">Up next, if you need them</p><ul class="onb-steps">{nxt}</ul></section>
<div>{button("Done, hide the checklist", "primary", "sm")}</div>'''
    return dock_shell(FLOW, 7, body)


def screens():
    S = []
    S.append(('s1', '1 · First visit to Accounting',
              'The chart is empty, so the page offers three ways to start. The checklist opens on its own with step 1 current.',
              frame('Accounts', 'Chart of Accounts', ['Accounting', 'Chart of Accounts'], empty_chart(),
                    dock_html=dock(FLOW, 0, 1, f'<p>Pick one of the three ways to start on this page.</p><div>{button("Show me where", "primary", "sm", icon="eye")}</div>'),
                    extra=coach('Most businesses start here', 'Pick the chart closest to your business and preview it first. Nothing is saved until you choose to use it.',
                                'Step 1 of 7', 'rec', 'up'))))
    S.append(('s2', '2 · Partway through setup',
              'Steps tick off from the real data. Step 4 knows two accounts aren’t on a statement yet, and the page highlights them in the same blue.',
              frame('Accounts', 'Chart of Accounts', ['Accounting', 'Chart of Accounts', 'Statement Mapping'], mapping_page(MAPPING),
                    dock_html=dock(FLOW, 3, 4, f'<p><b>2 accounts</b> aren’t on a statement yet. Both sit under <b>102400 Prepayments and Deposits</b>, so set the group and they follow.</p>'
                                              f'<div>{button("Show the 2 accounts", "primary", "sm", icon="eye")}</div>'),
                    extra=coach('Set it once on the group', 'Choose <b>Current assets</b> for 102400 Prepayments and Deposits. Both accounts under it follow, and so will any you add later.',
                                'Step 4 of 7', 'map', 'up'))))
    S.append(('s3', '3 · Setup complete',
              'Finishing shows three checks run on the real data, then a few optional next steps. After this the checklist hides for good.',
              frame('Accounts', 'Chart of Accounts', ['Accounting', 'Chart of Accounts'], coa_page(COA_DONE),
                    dock_html=complete_dock())))
    return S


if __name__ == '__main__':
    build(screens(), 'accounting-setup-checklist.html', 'Accounting setup checklist · wBizManager onboarding',
          'Accounting setup checklist',
          'A checklist panel that opens on first visit to Accounting, ticks steps off from the real data, and ends by checking the books. '
          'Page parts are from the wBizmanager component library.')
