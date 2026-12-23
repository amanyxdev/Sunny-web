// Original desktop PC, with +Z facing the viewer.
export function pcParts() {
  const parts = []
  const box = (size, position, radius = .03, reflectance = 1) => parts.push({ size, position, radius, reflectance })

  // Desktop chassis and recessed drive bays.
  box([2.75, .48, 1.88], [0, -.88, -.18], .09)
  box([2.64, .33, .08], [0, -.88, .79], .035, .85)
  box([.83, .18, .035], [.55, -.84, .84], .02, .42)
  box([.64, .035, .018], [.55, -.82, .866], .006, .06)
  box([.14, .045, .025], [.87, -.91, .865], .012, .75)
  box([.18, .13, .035], [-1.02, -.87, .843], .025, .65)
  for (let i = 0; i < 7; i++) box([.025, .19, .025], [-.78 + i * .07, -.87, .843], .004, .24)

  // CRT pedestal, deep rear housing, thick rounded bezel and glass.
  box([1.3, .13, .98], [0, -.58, -.27], .08)
  box([.68, .23, .64], [0, -.42, -.27], .07)
  box([2.12, 1.62, 1.42], [0, .47, -.40], .22, .86)
  box([2.34, 1.80, .46], [0, .48, .27], .15)
  box([1.94, 1.43, .07], [0, .55, .51], .13, .32)
  parts.push({ size: [1.76, 1.25, .13], position: [0, .55, .55], radius: .11, reflectance: .30, screen: true })
  box([.25, .055, .025], [-.82, -.24, .515], .012, .55)
  box([.07, .07, .03], [.89, -.24, .515], .02, 1)
  for (let i = 0; i < 8; i++) box([.025, .12, .32], [-.7 + i * .2, 1.27, -.52], .008, .22)

  // Keyboard deck and real raised keycaps, including a number pad.
  box([3.05, .17, 1.03], [0, -1.07, 1.67], .065, .40)
  for (let row = 0; row < 5; row++) {
    const z = 1.28 + row * .19
    for (let col = 0; col < 12; col++) {
      if (row === 4 && col >= 3 && col <= 7) continue
      box([.175, .095, .15], [-1.37 + col * .201, -.94 - row * .012, z], .019, .98)
    }
    for (let col = 0; col < 3; col++) box([.15, .095, .15], [.99 + col * .18, -.94 - row * .012, z], .017, .98)
  }
  box([.98, .095, .15], [-.365, -.988, 2.04], .022, .98)
  return parts
}
