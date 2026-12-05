import { useEffect, useRef, useState } from 'react'
import './scratch.css'

// Scratch-to-reveal wedding date with a flower-shower celebration.
const FLOWERS = ['🌸', '🌼', '🌺', '🏵️', '💮', '🌷']
const PETAL_COLORS = ['#F2A33A', '#E8590C', '#F7C948', '#D6336C', '#F783AC', '#FFD8A8']
const REVEAL_AT = 0.45 // share of the foil that must be scratched off

function celebrate(fromEl) {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const layer = document.createElement('div')
  layer.className = 'flower-layer'
  layer.setAttribute('aria-hidden', 'true')
  document.body.appendChild(layer)

  const r = fromEl.getBoundingClientRect()
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  const vw = window.innerWidth
  const vh = window.innerHeight
  const rand = (a, b) => a + Math.random() * (b - a)

  const make = (isEmoji) => {
    const el = document.createElement('span')
    if (isEmoji) {
      el.className = 'flower'
      el.textContent = FLOWERS[(Math.random() * FLOWERS.length) | 0]
      el.style.fontSize = rand(18, 34) + 'px'
    } else {
      el.className = 'petal'
      const s = rand(9, 16)
      el.style.width = s + 'px'
      el.style.height = s * 1.35 + 'px'
      el.style.background = PETAL_COLORS[(Math.random() * PETAL_COLORS.length) | 0]
    }
    layer.appendChild(el)
    return el
  }

  const count = reduce ? 18 : 70
  // 1) Burst outward from the card, then drift down.
  for (let i = 0; i < count; i++) {
    const el = make(i % 2 === 0)
    const ang = rand(0, Math.PI * 2)
    const dist = rand(80, Math.min(vw, vh) * 0.55)
    const bx = cx + Math.cos(ang) * dist
    const by = cy + Math.sin(ang) * dist * 0.8 - 60
    const fx = bx + rand(-80, 80)
    const fy = vh + 60
    const rot = rand(-540, 540)
    const dur = rand(2600, 4200)
    el.animate(
      [
        { transform: `translate(${cx}px, ${cy}px) scale(.2) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${bx}px, ${by}px) scale(1) rotate(${rot * 0.3}deg)`, opacity: 1, offset: 0.22 },
        { transform: `translate(${fx}px, ${fy}px) scale(.9) rotate(${rot}deg)`, opacity: 0.9 },
      ],
      { duration: dur, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }
    )
  }

  // 2) Gentle flower rain from the top.
  if (!reduce) {
    for (let i = 0; i < 45; i++) {
      const el = make(i % 3 === 0)
      const x = rand(0, vw)
      const delay = rand(300, 2200)
      const dur = rand(3200, 5200)
      const sway = rand(-90, 90)
      const rot = rand(-360, 360)
      el.style.opacity = 0
      el.animate(
        [
          { transform: `translate(${x}px, -40px) rotate(0deg)`, opacity: 0 },
          { transform: `translate(${x + sway}px, ${vh * 0.5}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${x - sway / 2}px, ${vh + 50}px) rotate(${rot}deg)`, opacity: 0.85 },
        ],
        { duration: dur, delay, easing: 'linear', fill: 'forwards' }
      )
    }
  }

  if (navigator.vibrate) try { navigator.vibrate([40, 60, 40]) } catch (e) {}
  setTimeout(() => layer.remove(), 8000)
}

export default function ScratchDate() {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const state = useRef({ drawing: false, last: null, done: false, moves: 0 })

  // Paint the gold foil whenever the card gets (or changes) a real size.
  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const paint = () => {
      if (state.current.done) return
      const { width, height } = wrap.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (canvas.width === Math.round(width * dpr) && canvas.height === Math.round(height * dpr)) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      const ctx = canvas.getContext('2d')
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      const g = ctx.createLinearGradient(0, 0, width, height)
      g.addColorStop(0, '#8E6C1E')
      g.addColorStop(0.25, '#E7C97A')
      g.addColorStop(0.5, '#C1962F')
      g.addColorStop(0.75, '#F3DE9C')
      g.addColorStop(1, '#9C7C38')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, width, height)
      // foil sparkle
      for (let i = 0; i < 140; i++) {
        ctx.fillStyle = `rgba(255,248,220,${Math.random() * 0.5})`
        ctx.beginPath()
        ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
      // inner border
      ctx.strokeStyle = 'rgba(255,246,220,.7)'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 4])
      ctx.strokeRect(6, 6, width - 12, height - 12)
      ctx.setLineDash([])
      // label
      ctx.fillStyle = '#4A131C'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const fs = Math.max(13, Math.min(18, width / 18))
      ctx.font = `600 ${fs}px Marcellus, Georgia, serif`
      ctx.fillText('✦  Scratch to reveal the date  ✦', width / 2, height / 2 - 6)
      ctx.font = `400 ${fs * 0.7}px Jost, sans-serif`
      ctx.fillStyle = 'rgba(74,19,28,.75)'
      ctx.fillText('Save the Date', width / 2, height / 2 + fs * 0.95)
    }
    paint()
    const ro = new ResizeObserver(paint)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])

  const point = (e) => {
    const r = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const scratch = (from, to) => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 34
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  const clearedShare = () => {
    const c = canvasRef.current
    const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let clear = 0, total = 0
    for (let i = 3; i < data.length; i += 4 * 16) { total++; if (data[i] === 0) clear++ }
    return total ? clear / total : 0
  }

  const reveal = () => {
    if (state.current.done) return
    state.current.done = true
    setRevealed(true)
    celebrate(wrapRef.current)
  }

  const onDown = (e) => {
    if (state.current.done) return
    e.preventDefault()
    canvasRef.current.setPointerCapture && canvasRef.current.setPointerCapture(e.pointerId)
    state.current.drawing = true
    const p = point(e)
    state.current.last = p
    scratch(p, { x: p.x + 0.1, y: p.y })
  }
  const onMove = (e) => {
    const s = state.current
    if (!s.drawing || s.done) return
    e.preventDefault()
    const p = point(e)
    scratch(s.last, p)
    s.last = p
    if (++s.moves % 8 === 0 && clearedShare() >= REVEAL_AT) reveal()
  }
  const onUp = () => {
    const s = state.current
    if (!s.drawing) return
    s.drawing = false
    if (!s.done && clearedShare() >= REVEAL_AT) reveal()
  }

  return (
    <div className={'scratch' + (revealed ? ' is-revealed' : '')}>
      <div className="scratch-card" ref={wrapRef}>
        <div className="scratch-date" aria-live="polite">
          <span className="scratch-date__day">Wednesday</span>
          <span className="scratch-date__main">27 January 2027</span>
        </div>
        <canvas
          ref={canvasRef}
          className="scratch-foil"
          role="button"
          tabIndex={0}
          aria-label="Scratch to reveal the wedding date (or press Enter)"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onUp}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal() } }}
        />
      </div>
      <p className="scratch-hint" aria-hidden="true">{revealed ? 'Mark your calendar ✦' : 'Use your finger to scratch'}</p>
    </div>
  )
}
