import { useEffect, useRef } from 'react'
import './Snowfall.css'

const random = (min, max) => min + Math.random() * (max - min)

// Three depths: far flakes are small, faint and slow; near ones are big,
// bright, quicker, and some are drawn as six-armed crystals.
const LAYERS = [
  { share: 0.5, size: [0.8, 1.6], speed: [18, 34], alpha: 0.35, drift: 0.4 },
  { share: 0.35, size: [1.6, 2.8], speed: [34, 60], alpha: 0.6, drift: 0.7 },
  { share: 0.15, size: [3, 5.5], speed: [60, 95], alpha: 0.85, drift: 1 },
]

function makeFlake(width, height, layer, anywhere) {
  return {
    layer,
    x: random(0, width),
    y: anywhere ? random(0, height) : random(-40, -10),
    size: random(...layer.size),
    speed: random(...layer.speed),
    sway: random(0, Math.PI * 2),
    swaySpeed: random(0.4, 1.2),
    spin: random(0, Math.PI),
    crystal: layer === LAYERS[2] && Math.random() < 0.55,
  }
}

function drawCrystal(ctx, x, y, size, angle) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.lineWidth = Math.max(size / 4, 0.8)
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let arm = 0; arm < 6; arm += 1) {
    ctx.rotate(Math.PI / 3)
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -size * 1.6)
    ctx.moveTo(0, -size)
    ctx.lineTo(size * 0.45, -size * 1.35)
    ctx.moveTo(0, -size)
    ctx.lineTo(-size * 0.45, -size * 1.35)
  }
  ctx.stroke()
  ctx.restore()
}

// Starts the snow on a canvas. Returns a function that stops it.
function startSnow(canvas) {
  const ctx = canvas.getContext('2d')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let width = 0
  let height = 0
  let flakes = []
  let wind = 0
  let windTarget = 0
  let frame = 0
  let last = performance.now()
  let colour = '255, 255, 255'

  // Snow takes its colour from the theme; re-read it when the theme changes.
  function readColour() {
    colour =
      getComputedStyle(document.documentElement).getPropertyValue('--snow').trim() ||
      '255, 255, 255'
  }
  const themeWatcher = new MutationObserver(readColour)

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

    // About one flake per 9,000 px², fewer on small screens.
    const total = Math.round(Math.min(220, (width * height) / 9000))
    flakes = LAYERS.flatMap((layer) =>
      Array.from({ length: Math.round(total * layer.share) }, () =>
        makeFlake(width, height, layer, true),
      ),
    )
  }

  // The mouse acts as a gentle breeze: snow drifts the way it points.
  function handlePointer(event) {
    windTarget = ((event.clientX / width) * 2 - 1) * 40
  }

  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    wind += (windTarget - wind) * Math.min(dt * 1.5, 1)

    ctx.clearRect(0, 0, width, height)

    for (const flake of flakes) {
      const { layer } = flake
      if (!still) {
        flake.y += flake.speed * dt
        flake.sway += flake.swaySpeed * dt
        flake.spin += dt * 0.6
        flake.x += (Math.sin(flake.sway) * 18 + wind) * layer.drift * dt
      }
      if (flake.y > height + 20) Object.assign(flake, makeFlake(width, height, layer, false))
      if (flake.x > width + 20) flake.x = -20
      if (flake.x < -20) flake.x = width + 20

      ctx.globalAlpha = layer.alpha
      if (flake.crystal) {
        ctx.strokeStyle = `rgb(${colour})`
        drawCrystal(ctx, flake.x, flake.y, flake.size, flake.spin)
      } else {
        ctx.fillStyle = `rgb(${colour})`
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1

    // With reduced motion, draw one still frame and stop.
    if (!still) frame = requestAnimationFrame(draw)
  }

  readColour()
  themeWatcher.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  resize()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', handlePointer)
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    themeWatcher.disconnect()
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', handlePointer)
  }
}

export default function Snowfall() {
  const canvasRef = useRef(null)
  useEffect(() => startSnow(canvasRef.current), [])
  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />
}
