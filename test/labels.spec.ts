import {expect, test} from 'vitest'
import {labelFit} from '~/scenes/labels'

// A label is sized in world units; close to the camera it would grow without
// bound (trip place names covered the header). labelFit is the factor that
// caps its on-screen height.
const FOV = 45

test('a far label keeps its world size', () => {
  expect(labelFit(1, 200, FOV, 900, 28)).toBe(1)
})

test('a near label is shrunk to the pixel cap', () => {
  const fit = labelFit(1, 2, FOV, 900, 28)
  expect(fit).toBeLessThan(1)
  const px = (1 * fit * 900) / (2 * 2 * Math.tan((FOV * Math.PI) / 360))
  expect(px).toBeCloseTo(28, 5)
})

test('a label at or behind the camera plane is left alone', () => {
  expect(labelFit(1, 0, FOV, 900, 28)).toBe(1)
})
