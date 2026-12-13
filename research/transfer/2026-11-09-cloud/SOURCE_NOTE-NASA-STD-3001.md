# Source note: NASA-STD-3001 Volume 2, Crew Interfaces

Official source: https://www.nasa.gov/reference/10-0-crew-interfaces-vol-2/

Retrieved: 2026-11-09

## Directly inspected requirements

- V2 10022 requires timely positive indication that a crew-initiated control input was accepted. NASA lists physical position, detent, audible click and an integral light among possible forms.
- V2 10032 requires associated controls and displays to be grouped together.
- V2 10034 requires the direction of control movement to agree with the displayed change; its example pairs rightward or clockwise movement with increase.
- V2 10078 requires detent controls where discrete steps are necessary and notes that detent feedback is commonly auditory or haptic.
- V2 10079 requires stops at functional range limits so an operator does not continue past the endpoint.

## Programme adaptation

For a small interval timer, test a dial that increases clockwise or rightward, settles only at five-minute values, changes its visible arc at the accepted step, optionally produces one haptic or auditory tick and stops rather than wrapping at five and sixty minutes. Expose the control programmatically as `Duration`, with the current value in minutes and adjustable increment/decrement actions. Keyboard and switch routes must reach the same values.

## Counter-boundary and evidence limit

NASA also requires labels for many crew-interface items. This standard therefore does not support removing visible words as a general rule. It addresses safety-critical spaceflight systems, not consumer apps, and it does not establish discovery, icon comprehension, preferred step size or the effectiveness of simulated resistance on a flat display. The adaptation remains a testable hypothesis until consumer and disabled-participant evidence is added.
