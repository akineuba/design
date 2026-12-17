## When to use
On the check-in page, to answer one question first: **am I inside the site's geofence?** The map shows the dashed fence, the person's pin and two chips (site, status). Put **LocationAccuracy** underneath for the GPS accuracy and the address.

## Status
| Status | Chip | When |
|---|---|---|
| `inside` | Green "In geofence" | Office check-in inside the fence. |
| `outside` | Rose "Outside · 240 m away" | Office check-in beyond the fence. Show a Callout with **Request override** under it. |
| `remote` | Grey "Location recorded" | Home or Client site. No fence; the location is only attached to the record. |

## Rules
- The street plan is drawn from tokens (light and dark). It is a picture, not an interactive map; zoom only scales it.
- Coordinates are optional. Show the address; most people never need the numbers.
- Accuracy: Good ≤ 50 m, Fair ≤ 100 m, Poor above. Poor readings get a **Refresh** in the card header, not extra text.
- While a position is being found, pass `locating`: the pin pulses where it was last seen, the person chip hides and the status chip reads "Locating…". Show skeletons in place of LocationAccuracy until the reading lands, then the pin glides to its new spot.
