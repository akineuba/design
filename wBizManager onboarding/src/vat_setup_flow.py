"""Builds ../vat-setup-flow.html: the VAT setup checklist flow. Steps 1-3 are in
Chart of Accounts, step 4 in Settings > Taxes, steps 5-7 back in Accounting.
Screens 2 and 3 come in two options: A keeps the checklist docked, B shrinks it
to a bar.

Run: python3 vat_setup_flow.py
"""
from onb_kit import *

FLOW = {
    'title': 'VAT setup',
    'steps': [(1, 'Add a Tax Liabilities group', 'coa'), (2, 'Add your VAT Payable account', 'coa'),
              (3, 'Add your VAT Receivable account', 'coa'), (4, 'Create the VAT tax', 'set'),
              (5, 'Map VAT on your statements', 'back'), (6, 'Map VAT on your cash flow', 'back'),
              (7, 'Preview a test sale', 'back')],
    'groups': [('coa', 'In Chart of Accounts'), ('set', 'In Settings › Taxes'), ('back', 'Back in Chart of Accounts')],
    'help': 'Need help? <a>Read the VAT guide</a>',
}

COA = [  # code, name, depth, kind, balance, balance/income, parent
    ('100000', 'Balance Sheet', 0, 'open', '-', 'Balance Sheet', '-'),
    ('102000', 'Asset', 1, 'open', '-', 'Balance Sheet', 'Balance Sheet'),
    ('102200', 'Current Asset', 2, 'open', '-', 'Balance Sheet', 'Asset'),
    ('102250', 'VAT Receivable', 3, 'posting', '0.00', 'Balance Sheet', 'Current Asset'),
    ('102300', 'Cash and Cash Receivables', 3, 'shut', '-', 'Balance Sheet', 'Current Asset'),
    ('200000', 'Liabilities', 1, 'open', '-', 'Balance Sheet', 'Balance Sheet'),
    ('201000', 'Tax Liabilities', 2, 'open', '-', 'Balance Sheet', 'Liabilities'),
    ('201200', 'VAT Payable', 3, 'posting', '0.00', 'Balance Sheet', 'Tax Liabilities'),
    ('202000', 'Trade Payables', 2, 'shut', '-', 'Balance Sheet', 'Liabilities'),
    ('300000', 'Equity', 1, 'shut', '-', 'Balance Sheet', 'Balance Sheet'),
    ('400000', 'Income Statement', 0, 'shut', '-', 'Income', '-'),
]

MAPPING = [  # code, depth, kind, name, statement line, state, comes from, highlighted
    ('102200', 0, 'open', 'Current Asset', 'Current assets', '', 'Set here', False),
    ('102250', 1, 'posting', 'VAT Receivable', 'Not set (inherit)', 'inherit', 'From Current Asset', False),
    ('201000', 0, 'open', 'Tax Liabilities', 'Choose a line', 'attn', 'Not placed yet', True),
    ('201200', 1, 'posting', 'VAT Payable', 'Not set (inherit)', 'inherit', 'From Tax Liabilities', True),
    ('202000', 0, 'shut', 'Trade Payables', 'Current liabilities', '', 'Set here', False),
]


def step4_body_coa():
    return f'''<p>Taxes live in <b>Settings › Taxes</b>, so this step happens there. This list comes with you.</p>
<div>{button("Go to Settings › Taxes", "primary", "sm", icon="arrow-right")}</div>'''


def step4_body_settings():
    return '<p>Click <b>Add New</b> and enter <b>VAT</b>, <b>7.5</b>, <b>Sales tax</b>, then the account <b>201200 · VAT Payable</b>.</p>'


def step5_body_return():
    return f'''<p>VAT 7.5% is saved. Step 5 is back in Chart of Accounts.</p>
<div>{button("Back to Chart of Accounts", "primary", "sm", icon="arrow-right")}</div>'''


def step5_body():
    return '<p>Give <b>201000 Tax Liabilities</b> a line on the Statement of Financial Position. VAT Payable follows.</p>'


def screens():
    S = []
    S.append(('v1', '1 · Steps 1–3 done; step 4 happens in Settings',
              'Both options. Steps are grouped by where they happen, so the trip to Settings is clear before it starts.',
              frame('Accounts', 'Chart of Accounts', ['Accounting', 'Chart of Accounts'], coa_page(COA, new=('102250', '201000', '201200')),
                    dock_html=dock(FLOW, 3, 4, step4_body_coa()),
                    extra=coach('Step 4 is in Settings', 'Your three VAT accounts are ready. The tax itself is created in <b>Settings › Taxes</b>.', 'Step 4 of 7', 'now', 'right'))))
    ov_a = (f'<div class="onb-dim" style="left:0;top:0;bottom:0;right:{DOCK}px"></div>'
            f'<div class="onb-dim" style="right:0;top:0;width:{DOCK}px;height:52px"></div>')
    tip = ('Pick the account from step 2', 'Choose <b>201200 · VAT Payable</b>. VAT you charge on sales collects here until you file.')
    S.append(('v2a', '2A · Option A: the panel stays docked in Settings',
              'Create New Tax opens to the left of the checklist, which stays undimmed so the values to enter stay in view. Two right-hand layers break the library’s one-layer rule.',
              frame('Settings', 'Taxes', ['Settings', 'Taxes'], taxes_page(False),
                    dock_html=dock(FLOW, 3, 4, step4_body_settings(), shadow=True), overlay=ov_a,
                    layer=f'<div class="onb-layer" style="right:{DOCK}px">{new_tax_panel()}</div>',
                    extra=coach(*tip, 'Step 4 of 7', 'account', 'right'))))
    S.append(('v2b', '2B · Option B: the panel shrinks to a slim bar',
              'The library side panel works as usual (full height, right edge). The checklist waits as a bar at the bottom-left, above the dim.',
              frame('Settings', 'Taxes', ['Settings', 'Taxes'], taxes_page(False),
                    overlay='<div class="onb-dim" style="inset:0"></div>',
                    layer=f'<div class="onb-layer" style="right:0">{new_tax_panel()}</div>',
                    extra=coach(*tip, 'Step 4 of 7', 'account', 'right') + slim_bar(FLOW, 4, 'Create the VAT tax', ASIDE_W + 32))))
    S.append(('v3a', '3A · Option A: saved, the panel shows the way back',
              'The checklist notices the new VAT tax and ticks step 4. Step 5 is now current, and its button leads back.',
              frame('Settings', 'Taxes', ['Settings', 'Taxes'], taxes_page(True), dock_html=dock(FLOW, 4, 5, step5_body_return()))))
    S.append(('v3b', '3B · Option B: saved, the bar opens into a return card',
              'Same check; the bar grows into a short card. Later shrinks it back to the bar.',
              frame('Settings', 'Taxes', ['Settings', 'Taxes'], taxes_page(True), extra=return_card('VAT 7.5% is saved', '4 of 7 done. Step 5 is back in Chart of Accounts.', 'Back to Chart of Accounts', ASIDE_W + 32))))
    S.append(('v4', '4 · Back in Accounting: steps 5–7',
              'Both options. The panel is full size again and steps 1–4 are folded away.',
              frame('Accounts', 'Chart of Accounts', ['Accounting', 'Chart of Accounts', 'Statement Mapping'], mapping_page(MAPPING),
                    dock_html=dock(FLOW, 4, 5, step5_body()),
                    extra=coach('Set it once on the group', 'Choose <b>Current liabilities</b> for 201000 Tax Liabilities. VAT Payable under it follows.', 'Step 5 of 7', 'map', 'up'))))
    return S


if __name__ == '__main__':
    build(screens(), 'vat-setup-flow.html', 'VAT setup flow · wBizManager onboarding',
          'VAT setup: a checklist that leaves the page and comes back',
          'Steps 1–3 happen in Chart of Accounts, step 4 in Settings › Taxes, and steps 5–7 back in Accounting. '
          'Screens 2 and 3 are shown in both options: A keeps the checklist docked, B shrinks it to a bar. '
          'Page parts are from the wBizmanager component library.')
