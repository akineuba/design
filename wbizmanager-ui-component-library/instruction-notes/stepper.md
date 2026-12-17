## When to use
- **Multi-step create flows**: Run payroll (Pay period → Employees → Review → Approve), onboarding, loan applications. People can click back to a finished step.
- **A record's stage** under a DetailHeader: Draft → Submitted → Approved → Posted.

## Rules
- 3–6 steps with short labels. `meta` shows who acted and when, or what the step needs.
- Finished steps are green with a tick, the current step is blue, upcoming steps are outlined, and a rejected step is rose with a ×.
- For a dated history with comments, use ProgressTimeline in a side card or SidePanel instead.
