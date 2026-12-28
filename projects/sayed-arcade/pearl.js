// Distances are in game units. The visible runway scales with the screen.
export function pearlDash(beep) {
  const select = (s) => document.querySelector('#game ' + s)
  const canvas = select('canvas'),
    ctx = canvas.getContext('2d')
  const title = select('.game-title'),
    play = select('#play'),
    pause = select('#pause')
  const hud = select('.hud'),
    points = select('#points'),
    note = select('.instructions')
  const mascot = new Image()
  mascot.src = './mark.svg'
  let state = 'ready',
    score = 0,
    best = 0,
    floor,
    width,
    height,
    heroX,
    jump = 0,
    velocity = 0
  let obstacles = [],
    distance = 0,
    elapsed = 0,
    particles = [],
    next = 0,
    last = 0
  try {
    best = Number(localStorage.getItem('pearl-best')) || 0
  } catch {}
  function resize() {
    height = innerHeight
    width = innerWidth
    const ratio = Math.min(2, devicePixelRatio)
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const unit = Math.min(height / 415, width / 285)
    width /= unit
    height /= unit
    ctx.scale(unit, unit)
    ctx.imageSmoothingEnabled = false
    floor = Math.floor(height * 0.79)
    heroX = width * 0.17
  }
  resize()
  function status(value) {
    state = value
    const live = state === 'running'
    document.body.classList.toggle('playing', live)
    title.hidden = live
    hud.hidden = !live
    if (live) {
      last = performance.now()
      note.textContent = 'Tap or press space to jump'
      return
    }
    title.querySelector('h2').textContent = {
      ready: 'Pearl Dash',
      won: 'You win!',
      lost: 'Game over',
      paused: 'Paused',
    }[state]
    title.querySelector('p').textContent =
      state === 'ready' ? 'Jump over crates. Catch 10 pearls.' : score + ' / 10 pearls  ·  Best ' + best
    play.textContent = state === 'ready' ? 'Play game' : state === 'paused' ? 'Resume' : 'Play again'
    note.textContent = 'Tap or press space to jump'
  }
  function start() {
    if (state !== 'paused') {
      obstacles = []
      particles = []
      score = distance = elapsed = velocity = jump = 0
      next = width * 0.86
      points.textContent = '00 / 10'
    }
    status('running')
    beep('start')
  }
  function leap() {
    if (state !== 'running' || jump > 0) return
    velocity = 335
    jump = 0.1
    beep('jump')
  }
  function tick(dt) {
    elapsed += dt
    const speed = Math.min(240, width * 0.52) + score * 3
    distance += speed * dt
    velocity -= 845 * dt
    jump = Math.max(0, jump + velocity * dt)
    if (!jump) velocity = 0
    // Each pearl marks a safe jump over one crate.
    while (next - distance < width) {
      obstacles.push({ x: next, got: false })
      next += speed * (1.26 + Math.random() * 0.64)
    }
    obstacles = obstacles.filter((o) => o.x > distance - 45)
    for (const o of obstacles) {
      const dx = o.x - distance - heroX
      if (Math.abs(dx) < 17 && jump < 18) {
        status('lost')
        beep('lose')
        return
      }
      if (!o.got && Math.abs(dx) < 22 && jump > 37) {
        score++
        o.got = true
        beep('coin')
        points.textContent = String(score).padStart(2, '0') + ' / 10'
        if (score > best) {
          best = score
          try {
            localStorage.setItem('pearl-best', String(best))
          } catch {}
        }
        for (let k = 0; k < 14; k++)
          particles.push({
            x: heroX + dx,
            y: floor - 74,
            vx: Math.random() * 150 - 75,
            vy: -120 * Math.random(),
            life: 0.5,
          })
        if (score === 10) {
          status('won')
          beep('start')
          return
        }
      }
    }
    particles = particles.filter((p) => p.life > 0)
    for (const p of particles) {
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 270 * dt
    }
  }
  function draw(time, animate) {
    if (state === 'running') {
      let dt = Math.min(0.08, (time - last) / 1000)
      last = time
      while (dt > 0 && state === 'running') {
        tick(Math.min(1 / 90, dt))
        dt -= 1 / 90
      }
    }
    const t = animate ? time / 1000 : 0
    ctx.clearRect(0, 0, width, height)
    function rect(x, y, w, h, c) {
      ctx.fillStyle = c
      ctx.fillRect(Math.floor(x), Math.floor(y), w, h)
    }
    for (let i = 0; i < 46; i++)
      rect(
        width * ((i * 0.3187) % 1) + Math.sin(t + i) * 8,
        height * (0.81 + 0.19 * ((i * 0.359) % 1)),
        (i % 12) + 2,
        1,
        '#ffb25580',
      )
    // Pixel pier, posts and reflections.
    for (let x = -distance % 60; x < width; x += 60) {
      rect(x, floor, 60, 12, '#391937')
      rect(x, floor, 58, 3, '#ffae67')
      rect(x, floor + 3, 59, 3, '#bc5a49')
      rect(x + 5, floor + 10, 9, 21, '#391937')
      rect(x + 6, floor + 13, 2, 17, '#9c4345')
      rect(x + 3 + Math.sin(t * 4 + x) * 2, floor + 32, 14, 2, '#4c214199')
    }
    for (const o of obstacles) {
      const x = o.x - distance
      rect(x - 10, floor - 21, 21, 21, '#321635')
      rect(x - 8, floor - 19, 17, 17, '#ce5942')
      rect(x - 6, floor - 17, 13, 13, '#773246')
      for (let j = 0; j < 7; j++) {
        rect(x - 6 + j * 2, floor - 17 + j * 2, 2, 2, '#fa9964')
        rect(x + 6 - j * 2, floor - 17 + j * 2, 2, 2, '#f79365')
      }
      if (!o.got) {
        const y = floor - 75 + Math.sin(t * 4) * 2
        rect(x - 5, y - 7, 10, 14, '#56234a')
        rect(x - 7, y - 5, 14, 10, '#56234a')
        rect(x - 4, y - 6, 8, 12, '#d7b5fa')
        rect(x - 6, y - 4, 12, 8, '#e9cbff')
        rect(x - 4, y - 4, 6, 6, '#fffde8')
        rect(x + 8, y - 8, 3, 1, 'white')
        rect(x + 9, y - 9, 1, 3, 'white')
      }
    }
    for (const p of particles) rect(p.x, p.y, 2, 2, '#ffefbd')
    if (mascot.naturalWidth) {
      const bounce = jump ? 0 : Math.abs(Math.sin(state === 'running' ? elapsed * 13 : t * 3)) * 3
      ctx.drawImage(mascot, Math.round(heroX - 16), Math.round(floor - jump - 27 - bounce), 32, 28)
    }
  }
  function suspend() {
    if (state === 'running') status('paused')
  }
  play.onclick = start
  pause.onclick = suspend
  canvas.onpointerdown = leap
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
  })
  window.addEventListener('blur', suspend)
  return {
    draw,
    suspend,
    resize,
    get running() {
      return state === 'running'
    },
    space() {
      if (state === 'running') leap()
      else start()
    },
  }
}
