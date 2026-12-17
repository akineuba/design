## Pick the most specific field
| Data | Field |
|---|---|
| Names, codes, references | Input |
| Email / URL | Input `type="email"` / `"url"` with a Mail / Link icon |
| Phone | PhoneInput |
| Password, PIN | PasswordInput |
| Count, days, hours, % | NumberInput (with `unit`; `stepper` for quantities) |
| Money | MoneyInput |
| One date / a period | DatePicker / DateRangePicker |
| Time | Input `type="time"` |
| One of 2–5 | RadioGroup |
| One of many | Select (searchable after 7 options; `onAddNew` for records) |
| Several of many | MultiSelect |
| Yes / no setting | Switch (applies at once) or Checkbox (submitted with the form) |
| Plain notes | Textarea |
| Customer-facing formatted text | RichTextField |
| Files | FileUpload |
| Document lines | LineItems |

## Rules for every field
- Label above (12px medium), required fields get a red asterisk, and the hint goes under the field. Errors replace the hint and say how to fix the problem.
- Height 32px, 8px radius, 1px border, blue focus ring. Disabled fields are grey. In view mode, show a DescriptionList rather than disabled fields.
- Two short fields can share a row (2-column grid); long text fields take the full width.
