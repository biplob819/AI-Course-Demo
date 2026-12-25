import { useEffect, useRef } from 'react'
import './Celebration.css'

const CONFETTI_COLORS = ['#4f8cff', '#9b5cff', '#ff5cc8', '#ffffff', '#b9cdff', '#ff9ee0']
const BULB_COUNT = 18
const CONFETTI_SECONDS = 9

const random = (min, max) => min + Math.random() * (max - min)
const pick = (list) => list[Math.floor(Math.random() * list.length)]

// Late in the year we greet the coming year, otherwise the current one.
function newYear(today = new Date()) {
  return today.getMonth() >= 6 ? today.getFullYear() + 1 : today.getFullYear()
}

// Draws snow, confetti and fireworks. Returns a function that stops it.
function startShow(canvas) {
  const ctx = canvas.getContext('2d')
  let width, height, frame
  let confetti = []
  let sparks = []
  let elapsed = 0
  let nextCannon = 0
  let nextFirework = 0.4
  let last = performance.now()

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)

  const snow = Array.from({ length: 90 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: random(1, 3),
    speed: random(0.03, 0.08),
    sway: random(0, 6),
  }))

  function fireCannons() {
    const power = Math.min(height * 1.35, 1150)
    for (const side of [0, 1]) {
      for (let i = 0; i < 45; i++) {
        const angle = random(0.95, 1.45)
        const speed = random(0.5, 1) * power
        confetti.push({
          x: side * width,
          y: height * 0.95,
          vx: Math.cos(angle) * speed * (side ? -1 : 1),
          vy: -Math.sin(angle) * speed,
          w: random(6, 11),
          h: random(8, 15),
          spin: random(0, 6),
          spinSpeed: random(-9, 9),
          color: pick(CONFETTI_COLORS),
        })
      }
    }
  }

  function launchFirework() {
    const x = random(0.12, 0.88) * width
    const y = random(0.1, 0.4) * height
    const color = pick(CONFETTI_COLORS)
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2
      const speed = random(90, 210)
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color })
    }
  }

  function draw(now) {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    elapsed += dt
    ctx.clearRect(0, 0, width, height)

    if (elapsed < CONFETTI_SECONDS && elapsed >= nextCannon) {
      fireCannons()
      nextCannon += 1.6
    }
    if (elapsed >= nextFirework) {
      launchFirework()
      nextFirework += random(0.9, 1.7)
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
    for (const flake of snow) {
      flake.y = (flake.y + flake.speed * dt) % 1
      const x = flake.x * width + Math.sin(elapsed + flake.sway) * 14
      ctx.beginPath()
      ctx.arc(x, flake.y * height, flake.size, 0, Math.PI * 2)
      ctx.fill()
    }

    sparks = sparks.filter((spark) => spark.life > 0)
    for (const spark of sparks) {
      spark.life -= dt * 0.75
      spark.vx *= 1 - 1.2 * dt
      spark.vy = spark.vy * (1 - 1.2 * dt) + 60 * dt
      spark.x += spark.vx * dt
      spark.y += spark.vy * dt
      ctx.globalAlpha = Math.max(spark.life, 0)
      ctx.fillStyle = spark.color
      ctx.beginPath()
      ctx.arc(spark.x, spark.y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    confetti = confetti.filter((piece) => piece.y < height + 30)
    for (const piece of confetti) {
      piece.vx *= 1 - 0.7 * dt
      piece.vy = Math.min(piece.vy + 620 * dt, 190)
      piece.x += piece.vx * dt
      piece.y += piece.vy * dt
      piece.spin += piece.spinSpeed * dt
      ctx.save()
      ctx.translate(piece.x, piece.y)
      ctx.rotate(piece.spin)
      ctx.scale(1, Math.cos(piece.spin * 1.4))
      ctx.fillStyle = piece.color
      ctx.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h)
      ctx.restore()
    }

    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
  }
}

function Tree({ x, y, scale }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-5" y="-12" width="10" height="16" fill="#3b2a24" />
      <path d="M0-120 26-76H14L38-42H22L48-8H-48L-22-42H-38L-14-76H-26Z" fill="#145249" />
      <path d="M0-120 26-76H14L38-42H22L48-8H0Z" fill="#0d3d38" />
      <circle cx="-12" cy="-60" r="4" fill="#ff5cc8" />
      <circle cx="12" cy="-48" r="4" fill="#ffffff" />
      <circle cx="-20" cy="-22" r="4" fill="#4f8cff" />
      <circle cx="22" cy="-20" r="4" fill="#9b5cff" />
      <path d="m0-136 4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1Z" fill="#ffffff" />
    </g>
  )
}

function Celebration({ name, onClose }) {
  const dialogRef = useRef(null)
  const canvasRef = useRef(null)

  // showModal keeps keyboard focus inside and lets Esc close it.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  // People who ask their device for less motion get the scene without animation.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return startShow(canvasRef.current)
  }, [])

  return (
    <dialog ref={dialogRef} className="celebration" aria-labelledby="celebration-title" onClose={onClose}>
      <svg className="hills" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 190Q220 90 480 170T900 140T1200 180V320H0Z" fill="#3a1d6e" />
        <Tree x={250} y={215} scale={0.8} />
        <Tree x={345} y={228} scale={1.05} />
        <Tree x={475} y={232} scale={0.7} />
        <Tree x={730} y={256} scale={0.95} />
        <Tree x={860} y={262} scale={1.1} />
        <Tree x={960} y={262} scale={0.75} />
        <path d="M0 240Q300 170 620 235T1200 215V320H0Z" fill="#e6e0ff" />
        <path d="M0 285Q360 225 720 280T1200 265V320H0Z" fill="#ffffff" />
      </svg>

      <canvas ref={canvasRef} className="show" aria-hidden="true" />

      <div className="lights" aria-hidden="true">
        {Array.from({ length: BULB_COUNT }, (_, index) => (
          <span key={index} className="bulb" />
        ))}
      </div>

      <div className="wish">
        <p className="wish-year">{newYear()}</p>
        <h2 id="celebration-title">Happy New Year, {name}!</h2>
        <p>Wishing you a cosy holiday and a bright year ahead.</p>
        <button type="button" onClick={() => dialogRef.current.close()}>
          Back to Sahaay
        </button>
      </div>
    </dialog>
  )
}

export default Celebration
