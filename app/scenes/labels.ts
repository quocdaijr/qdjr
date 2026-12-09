import * as THREE from 'three'

export interface LabelOptions {
  /** Cap on the label's on-screen height in CSS pixels: near the camera it shrinks instead of covering the page. */
  maxPx?: number
}

/**
 * The factor (≤ 1) that keeps a label `height` world units tall, `distance`
 * in front of a camera with vertical `fovDeg`, at most `maxPx` tall on a
 * viewport `viewportPx` high. 1 when it already fits or sits on/behind the camera plane.
 */
export function labelFit(height: number, distance: number, fovDeg: number, viewportPx: number, maxPx: number): number {
  if (distance <= 0) return 1
  const px = (height * viewportPx) / (2 * distance * Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2))
  return px > maxPx ? maxPx / px : 1
}

/** A camera-facing mono text label `height` world units tall; null without a 2D canvas (tests, SSR). */
export function monoLabel(text: string, color: string, height: number, {maxPx}: LabelOptions = {}): THREE.Sprite | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const font = '500 44px "JetBrains Mono", ui-monospace, monospace'
  ctx.font = font
  canvas.width = Math.ceil(ctx.measureText(text).width) + 16
  canvas.height = 64
  ctx.font = font
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 8, 34)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: texture, transparent: true, depthWrite: false}))
  const base = new THREE.Vector3((height * canvas.width) / canvas.height, height, 1)
  sprite.scale.copy(base)
  if (maxPx) clampOnScreen(sprite, base, height, maxPx)
  return sprite
}

// Rescales the sprite every frame it is drawn, then refreshes its matrix so
// the new size applies to this frame rather than the next.
function clampOnScreen(sprite: THREE.Sprite, base: THREE.Vector3, height: number, maxPx: number) {
  const at = new THREE.Vector3()
  const eye = new THREE.Vector3()
  const size = new THREE.Vector2()
  sprite.onBeforeRender = (renderer, _scene, camera) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return
    const distance = eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(sprite.getWorldPosition(at))
    const fit = labelFit(height, distance, camera.fov, renderer.getSize(size).y, maxPx)
    sprite.scale.copy(base).multiplyScalar(fit)
    sprite.updateMatrixWorld()
  }
}
