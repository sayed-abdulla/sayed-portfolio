// Extrude a pixel silhouette, then sort its faces back-to-front each frame.
const outlines = {
  heart: [
    [0, 2],
    [1, 2],
    [1, 1],
    [2, 1],
    [2, 0],
    [5, 0],
    [5, 1],
    [6, 1],
    [6, 2],
    [7, 2],
    [7, 1],
    [8, 1],
    [8, 0],
    [11, 0],
    [11, 1],
    [12, 1],
    [12, 2],
    [13, 2],
    [13, 6],
    [12, 6],
    [12, 7],
    [11, 7],
    [11, 8],
    [10, 8],
    [10, 9],
    [9, 9],
    [9, 10],
    [8, 10],
    [8, 11],
    [7, 11],
    [7, 12],
    [6, 12],
    [6, 11],
    [5, 11],
    [5, 10],
    [4, 10],
    [4, 9],
    [3, 9],
    [3, 8],
    [2, 8],
    [2, 7],
    [1, 7],
    [1, 6],
    [0, 6],
  ],
  coin: [
    [0, 3],
    [1, 3],
    [1, 2],
    [2, 2],
    [2, 1],
    [3, 1],
    [3, 0],
    [8, 0],
    [8, 1],
    [9, 1],
    [9, 2],
    [10, 2],
    [10, 3],
    [11, 3],
    [11, 9],
    [10, 9],
    [10, 10],
    [9, 10],
    [9, 11],
    [8, 11],
    [8, 12],
    [3, 12],
    [3, 11],
    [2, 11],
    [2, 10],
    [1, 10],
    [1, 9],
    [0, 9],
  ],
}
function toy(node) {
  const canvas = node.appendChild(document.createElement('canvas'))
  const heart = node.dataset.shape === 'heart',
    points = outlines[node.dataset.shape]
  canvas.width = canvas.height = 300
  const ctx = canvas.getContext('2d')
  let spin = -10000
  node.addEventListener('click', () => {
    spin = performance.now()
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('i'),
        angle = (Math.PI * i) / 6
      s.style.cssText =
        'position:absolute;top:48%;left:48%;width:6%;height:6%;background:' +
        (i % 2 ? '#ff6324' : '#ffc02c')
      node.appendChild(s)
      s.animate(
        [
          { transform: 'translate(0,0)' },
          {
            transform:
              'translate(' +
              1800 * Math.sin(angle) +
              '%,' +
              1800 * Math.cos(angle) +
              '%) rotate(120deg)',
            opacity: 0,
          },
        ],
        { duration: 530, easing: 'ease-out' },
      ).onfinish = () => s.remove()
    }
  })
  return (time, motion) => {
    if (!node.offsetWidth) return
    const t = motion ? time / 1000 : 0
    const yaw =
      (heart ? -0.43 : 0.55) +
      0.23 * Math.sin(t * 1.7) +
      (motion ? Math.pow(Math.max(0, 1 - (time - spin) / 930), 2) * Math.PI * 2 : 0)
    const pitch = -0.22 + 0.11 * Math.cos(t * 1.25)
    const roll = (heart ? 0.2 : -0.27) + 0.06 * Math.cos(t)
    const project = ([i, j], z) => {
      const x = i - (heart ? 6.5 : 5.5),
        y = j - 6
      const a = x * Math.cos(yaw) + z * Math.sin(yaw),
        b = z * Math.cos(yaw) - x * Math.sin(yaw)
      const c = y * Math.cos(pitch) - b * Math.sin(pitch),
        d = y * Math.sin(pitch) + b * Math.cos(pitch)
      const k = 17.2 / (1 - d * 0.014)
      return [
        150 + (a * Math.cos(roll) - c * Math.sin(roll)) * k,
        145 + (c * Math.cos(roll) + a * Math.sin(roll)) * k + Math.sin(t * 2) * 11,
        d,
      ]
    }
    ctx.clearRect(0, 0, 300, 300)
    const poly = (p, color, edge = color, stroke = 1) => {
      ctx.beginPath()
      for (const [x, y] of p) ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fillStyle = color
      ctx.fill()
      ctx.lineWidth = stroke
      ctx.lineJoin = 'round'
      ctx.strokeStyle = edge
      ctx.stroke()
    }
    const sides = points.map((a, i) => {
      const b = points[(i + 1) % points.length]
      const p = [project(a, -1.3), project(b, -1.3), project(b, 1.3), project(a, 1.3)]
      const shade = b[0] > a[0] ? 0 : b[0] < a[0] ? 1 : b[1] > a[1] ? 2 : 3
      return {
        p,
        z: p[0][2] + p[2][2],
        fill: (heart
          ? ['#ff9c61', '#a31f07', '#d5350a', '#ae1d06']
          : ['#fff58b', '#b86100', '#db8400', '#e99301'])[shade],
      }
    })
    const z = Math.cos(yaw) > 0 ? 1.3 : -1.3
    const front = points.map((a) => project(a, z))
    const grad = ctx.createLinearGradient(90, 28, 180, 258)
    grad.addColorStop(0, heart ? '#ff793f' : '#fff36b')
    grad.addColorStop(0.45, heart ? '#ff4614' : '#ffd022')
    grad.addColorStop(1, heart ? '#e92c04' : '#ff9900')
    sides.sort((a, b) => a.z - b.z).forEach(({ p, fill }) => poly(p, fill, '#44180025', 1.4))
    poly(front, grad, heart ? '#ff9361' : '#fff085', 2)
    const decal = (points, c) =>
      poly(
        points.map((p) => project(p, z)),
        c,
      )
    if (heart) {
      decal(
        [
          [1, 3],
          [2, 3],
          [2, 2],
          [3, 2],
          [3, 1],
          [4, 1],
          [4, 2],
          [3, 2],
          [3, 3],
          [2, 3],
          [2, 4],
          [1, 4],
        ],
        '#fff1c6',
      )
      decal(
        [
          [2, 5],
          [3, 5],
          [3, 6],
          [2, 6],
        ],
        '#ffab74',
      )
      decal(
        [
          [8, 1],
          [10, 1],
          [10, 2],
          [8, 2],
        ],
        '#ffb482',
      )
    } else {
      const rim = points.map(([x, y]) => [5.5 + (x - 5.5) * 0.74, 6 + (y - 6) * 0.77])
      poly(
        rim.map((p) => project(p, z)),
        '#ffb609',
        '#e58304',
        6,
      )
      decal(
        [
          [4, 3],
          [7, 3],
          [7, 9],
          [4, 9],
        ],
        '#e38200',
      )
      decal(
        [
          [4, 3],
          [6, 3],
          [6, 8.6],
          [4, 8.6],
        ],
        '#ffed5f',
      )
      decal(
        [
          [2, 2],
          [3, 2],
          [3, 1],
          [5, 1],
          [5, 2],
          [3, 2],
          [3, 3],
          [2, 3],
        ],
        '#fffbd5',
      )
    }
  }
}

// The small eye layer has its own sclera, iris, reflection and eyelids.
function portrait() {
  const canvas = document.querySelector('#eyes'),
    ctx = canvas.getContext('2d')
  const focus = [0, 0],
    aim = [0, 0]
  let blinkAt = performance.now() + 3200
  document.addEventListener('pointermove', (e) => {
    const box = canvas.getBoundingClientRect()
    if (!box.width) return
    aim[0] = Math.tanh((e.clientX - box.x - box.width / 2) / (innerWidth * 0.3))
    aim[1] = Math.tanh((e.clientY - box.y - box.height / 2) / (innerHeight * 0.4))
  })
  document.documentElement.addEventListener('pointerleave', () => aim.fill(0))
  function eye(x, y, angle, dir, open) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(dir, 1)
    const lid = new Path2D('M-44 0 C-38 -26 32 -29 44 13 Q6 25 -22 17 Q-39 14 -44 0 Z')
    ctx.clip(lid)
    const white = ctx.createRadialGradient(0, 6, 8, 0, 0, 47)
    white.addColorStop(0, '#f2dbca')
    white.addColorStop(0.7, '#d8bfaf')
    white.addColorStop(1, '#753b28')
    ctx.fillStyle = white
    ctx.fillRect(-50, -30, 100, 60)
    ctx.save()
    ctx.translate(4 + focus[0] * dir * 16, -2 + focus[1] * 9)
    const iris = ctx.createRadialGradient(1, 3, 7, 0, 0, 23)
    iris.addColorStop(0, '#1c0d05')
    iris.addColorStop(0.77, '#54290f')
    iris.addColorStop(1, '#100905')
    function circle(x, y, r, c) {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
    circle(0, 0, 23, iris)
    circle(0, -2, 13, '#0c0706')
    circle(-6 * dir, -8, 4, '#fff9efba')
    circle(1 * dir, -9, 1.7, '#fff9ef88')
    ctx.restore()
    const shadow = ctx.createLinearGradient(0, -18, 0, 18)
    shadow.addColorStop(0, '#1d0b05e8')
    shadow.addColorStop(0.38, '#230c0520')
    shadow.addColorStop(1, '#0000')
    ctx.fillStyle = shadow
    ctx.fillRect(-50, -30, 100, 60)
    const bottom = 24 - open * 51
    ctx.fillStyle = '#ac5c37'
    ctx.strokeStyle = '#391609'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(-49, -40)
    ctx.lineTo(-46, -5)
    ctx.quadraticCurveTo(-20, bottom * 1.36, 4, bottom)
    ctx.quadraticCurveTo(36, bottom, 47, 14)
    ctx.lineTo(50, -40)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  return (time) => {
    for (let i = 0; i < 2; i++) focus[i] += (aim[i] - focus[i]) * 0.14
    if (time > blinkAt + 180) blinkAt = time + 3700 + Math.random() * 3000
    const open = Math.min(1, Math.abs(time - blinkAt - 85) / 85)
    ctx.clearRect(0, 0, 310, 100)
    if (open === 1 && Math.abs(focus[0]) + Math.abs(focus[1]) < 0.025) return
    eye(70, 56, -0.05, 1, open)
    eye(240, 41, -0.06, -1, open)
  }
}
export function makeStage() {
  const shapes = [...document.querySelectorAll('.loot')].map(toy),
    eyes = portrait()
  const sky = document.querySelector('#space'),
    pen = sky.getContext('2d')
  const stars = Array.from({ length: 165 }, () => [Math.random(), Math.random(), Math.random() * 6])
  const drift = (time) => {
    if (sky.width !== innerWidth || sky.height !== innerHeight) {
      sky.width = innerWidth
      sky.height = innerHeight
    }
    pen.clearRect(0, 0, sky.width, sky.height)
    for (const [x, y, n] of stars) {
      const px = x * sky.width,
        py = ((y + time / 120000) % 1) * sky.height,
        r = n > 5.6 ? 2 : 1
      pen.globalAlpha =
        (0.53 + Math.sin(time / 750 + n * 3) * 0.4) *
        (x > 0.12 && x < 0.88 && y > 0.2 && y < 0.8 ? 0.28 : 1)
      pen.fillStyle = n > 5.6 ? '#ff7b41' : '#ffecc3'
      pen.fillRect(px, py, r, r)
      if (n > 5.6) {
        pen.fillRect(px - 4, py, 10, 2)
        pen.fillRect(px, py - 4, 2, 10)
      }
    }
  }
  return (time, motion, home, about, contact) => {
    if (home) {
      if (motion) eyes(time)
      else document.querySelector('#eyes').getContext('2d').clearRect(0, 0, 310, 100)
      shapes[0](time, motion)
      shapes[1](time, motion)
    }
    if (about) drift(motion ? time : 0)
    if (contact) shapes[2](time, motion)
  }
}
