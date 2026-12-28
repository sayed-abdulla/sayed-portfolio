import { makeStage } from './toys.js'
import { pearlDash } from './pearl.js'

const $ = (s) => document.querySelector(s)
const sections = [...document.querySelectorAll('main section')]
const names = ['Home', 'About', 'Work', 'Play', 'Contact']
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => x * x * (3 - 2 * x)
const phase = (x, a, b) => ease(clamp((x - a) / (b - a)))
const pad = (n) => String(n).padStart(2, '0')
const chapters = [0, 1.6, 3.2, 7.1, 8.7]
const length = chapters.at(-1)
const demo = 'https://sayed-abdulla.github.io/'
const projects = [
  {
    name: 'Zentry',
    type: 'Web',
    still: 'zentry-poster.webp',
    video: '../../media/previews/zentry.mp4',
    info: 'A cinematic website recreation built with React, GSAP and scroll-driven video.',
    href: '../zentry/index.html',
    action: 'Open demo',
  },
  {
    name: 'Sahel',
    type: 'Mobile',
    still: 'sahel.jpg',
    video: './art/sahel-preview.mp4',
    info: 'Credit cards, loans and insurance in one app for over 70,000 customers in Bahrain.',
    href: '../../media/sahel-trailer.mp4',
    action: 'Watch trailer',
  },
  {
    name: 'Cynic',
    type: 'Game',
    still: 'cynic-1.webp',
    info: 'A 2.5D Unity platformer with fast combat and special abilities. See how to play.',
    href: './art/instructions-cynic.webp',
    action: 'View controls',
  },
  {
    name: 'Plastico Bahrain',
    type: 'Web',
    still: 'plastico-preview.webp',
    info: 'A bilingual site for a Bahraini manufacturer. Explore a 3D pipe assembly and product catalogue.',
    href: demo + 'plastico-bahrain/',
    action: 'Open site',
  },
]
const avatar = $('#character'),
  screen = $('#start'),
  menu = $('#menu'),
  video = $('#movie')
const transport = $('.transport'),
  shelf = $('#shelf')
const stage = makeStage()
const game = pearlDash(beep)
let sound,
  enabled = false
// Short synthesized UI effects, only after opt-in.
function beep(event = 'tick') {
  if (!enabled) return
  const [start, end, duration] = {
    tick: [480, 380, 0.07],
    coin: [980, 1710, 0.18],
    start: [290, 1140, 0.2],
    jump: [205, 680, 0.14],
    lose: [320, 63, 0.36],
  }[event]
  const o = sound.createOscillator(),
    gain = sound.createGain(),
    t = sound.currentTime
  o.type = 'square'
  o.frequency.setValueAtTime(start, t)
  o.frequency.exponentialRampToValueAtTime(end, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.036, t + 0.007)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  o.connect(gain).connect(sound.destination)
  o.start(t)
  o.stop(t + duration)
}
$('#sound').onclick = () => {
  sound ??= new AudioContext()
  void sound.resume()
  enabled = !enabled
  $('#sound').setAttribute('aria-pressed', String(enabled))
  $('#sound').lastChild.nodeValue = enabled ? 'Sound on' : 'Sound off'
  beep('coin')
}
document.querySelectorAll('.loot').forEach((b) => b.addEventListener('click', () => beep('coin')))

let chosen = -1,
  chapter = -1,
  unit,
  zoom,
  shiftX,
  shiftY,
  progress = 0,
  target = null
let needsPaint = true,
  autoTimer,
  motionStart,
  startY,
  duration,
  lastDraw = 0
let runVideo = false,
  paused = false
// Keep each word on its own reveal beat, without breaking text selection.
const copy = $('.profile h2')
const wordNodes = []
const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
while (walker.nextNode()) wordNodes.push(walker.currentNode)
for (const node of wordNodes) {
  const bits = node.textContent.split(/(\s+)/).map((part) => {
    if (!part.trim()) return part
    const word = document.createElement('span')
    word.textContent = part
    return word
  })
  node.replaceWith(...bits)
}
const words = [...copy.querySelectorAll('span')]
const pos = (i) => chapters[2] + 0.76 * i
const currentProject = (p) =>
  Math.min(projects.length - 1, Math.max(0, Math.round((p - chapters[2]) / 0.76)))
function to(y) {
  clearTimeout(autoTimer)
  const destination = Math.round(y * unit)
  if (reduced.matches) {
    target = null
    scrollTo(0, destination)
    needsPaint = true
    return
  }
  startY = scrollY
  motionStart = performance.now()
  duration = Math.min(1400, 320 + (Math.abs(destination - startY) / unit) * 360)
  target = destination
}
function go(i) {
  if (menu.open) menu.close()
  if (game.running) game.suspend()
  beep(chapter === 0 && i > 0 ? 'start' : 'tick')
  to(chapters[(i + names.length) % names.length])
}
function choose(i) {
  beep()
  to(pos((i + projects.length) % projects.length))
}
names.forEach((name, i) => {
  const b = document.createElement('button')
  b.dataset.go = i
  b.innerHTML = name + '<span>' + pad(i + 1) + '</span>'
  $('#menu nav').append(b)
})
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(Number(b.dataset.go))))
const hint = $('.hint').firstChild
const originalHint = hint.nodeValue
for (const control of document.querySelectorAll('.hardware,#start')) {
  const change = () => {
    hint.nodeValue = control.dataset.hint
  }
  const reset = () => {
    hint.nodeValue = originalHint
  }
  control.addEventListener('pointerenter', change)
  control.addEventListener('pointerleave', reset)
  control.addEventListener('focus', change)
  control.addEventListener('blur', reset)
}
$('#next').onclick = $('#scroll').onclick = () => go(chapter + 1)
$('#prev').onclick = () => go(chapter - 1)
$('#open').onclick = $('.meter').onclick = () => {
  game.suspend()
  beep()
  menu.showModal()
}
$('#close').onclick = () => menu.close()
menu.onclick = (e) => {
  const box = menu.getBoundingClientRect()
  if (
    e.target === menu &&
    (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
  )
    menu.close()
}
menu.addEventListener('close', () => (document.body.style.overflow = ''))
menu.addEventListener('toggle', () => {
  if (menu.open) document.body.style.overflow = 'hidden'
})
$('#copy').onclick = async () => {
  const email = $('.email a')
  try {
    await navigator.clipboard.writeText(email.textContent)
    $('output').textContent = 'Copied!'
    beep('coin')
  } catch {
    const range = new Range()
    range.selectNodeContents(email)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    $('output').textContent = 'Email selected'
  }
  setTimeout(() => ($('output').textContent = ''), 2200)
}
projects.forEach((p, i) => {
  const node = document.createElement('button')
  node.innerHTML = '<img src="./art/' + p.still + '" alt="">' + p.name + '<small>' + p.type + '</small>'
  node.onclick = () => choose(i)
  shelf.append(node)
})
$('.back').onclick = () => choose(chosen - 1)
$('.forward').onclick = () => choose(chosen + 1)
function playback() {
  runVideo = chapter === 2 && !!projects[chosen]?.video && !document.hidden && !menu.open && !paused
  if (runVideo)
    void video.play().catch((e) => {
      if (e.name !== 'AbortError') transport.hidden = true
    })
  else video.pause()
  transport.textContent = runVideo ? 'Ⅱ' : '▶'
  transport.setAttribute('aria-label', runVideo ? 'Pause video' : 'Play video')
}
transport.onclick = () => {
  paused = !paused
  playback()
}
document.addEventListener('visibilitychange', playback)
menu.addEventListener('toggle', playback)
function project(i) {
  chosen = i
  const p = projects[i]
  ;[...shelf.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i))
  $('#channel').textContent = 'CH ' + pad(i + 1)
  $('#still').src = './art/' + p.still
  $('#still').alt = p.name + ' project preview'
  $('#monitor').classList.toggle('portrait', p.type === 'Mobile')
  $('.notes p').textContent = p.info
  $('.notes a').href = p.href
  $('.notes span').textContent = p.action
  paused = reduced.matches
  video.hidden = true
  video.pause()
  video.removeAttribute('src')
  video.poster = $('#still').src
  if (p.video) video.src = p.video
  video.load()
  video.onplaying = () => {
    video.hidden = false
  }
  video.onerror = () => {
    transport.hidden = true
    video.hidden = true
  }
  transport.hidden = !p.video
  playback()
  if (!reduced.matches)
    $('#monitor').animate(
      [
        { filter: 'brightness(1.9)', clipPath: 'inset(45% 0)' },
        { filter: 'brightness(1)', clipPath: 'inset(0)' },
      ],
      { duration: 250 },
    )
}
function measure() {
  // Use an untransformed LCD to align the zoom even after rotating the phone.
  avatar.style.transform = ''
  const box = screen.getBoundingClientRect()
  zoom = Math.max(innerWidth / box.width, innerHeight / box.height) * 1.12
  shiftX = innerWidth / 2 - box.x - box.width / 2
  shiftY = innerHeight / 2 - box.y - box.height / 2
  const h = document.documentElement.clientHeight
  const resized = unit && unit !== h
  unit = h
  document.body.style.setProperty('--length', Math.ceil(length * unit) + 'px')
  if (resized) {
    target = null
    scrollTo(0, Math.round(progress * unit))
  }
  game.resize()
  needsPaint = true
}
// A stepped edge brings in the next stage like a row of game tiles.
function wipe(node, value) {
  if (value <= 0 || value >= 1 || reduced.matches) {
    node.style.clipPath = ''
    return
  }
  const n = Math.ceil(innerWidth / Math.max(26, innerHeight / 19))
  const edge = ['0% 100%']
  for (let j = 0; j < n; j++) {
    const y = Math.round(
      100 * clamp(1.32 * (1 - value) - 0.32 * ((0.6 * j) / n + (0.4 * ((j * 7) % 11)) / 11)),
    )
    edge.push((100 * j) / n + '% ' + y + '%', (100 * (j + 1)) / n + '% ' + y + '%')
  }
  node.style.clipPath = 'polygon(' + edge.join(',') + ',100% 100%)'
}
function scene(i, amount) {
  const node = sections[i]
  node.style.visibility = amount > 0 ? 'visible' : 'hidden'
  node.style.opacity = amount
  node.inert = i !== chapter
}
function paint() {
  needsPaint = false
  const p = (progress = scrollY / unit)
  const idx = p < 1.09 ? 0 : p < 2.55 ? 1 : p < 6.44 ? 2 : p < 8.04 ? 3 : 4
  if (chapter !== idx) {
    chapter = idx
    document.body.dataset.scene = idx
    document.body.classList.toggle('dark', idx === 1)
    $('.meter').innerHTML = '<span>' + pad(idx + 1) + '</span> ' + names[idx]
    $('#scroll b').textContent = [
      'Scroll to play',
      'See projects',
      'Play game',
      'Get in touch',
      'Back to top',
    ][idx]
    $('#scroll span').style.transform = idx === 4 ? 'rotate(180deg)' : ''
    ;[...$('#menu nav').children].forEach((b, i) =>
      i === idx ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'),
    )
    if (idx !== 3) game.suspend()
    if (idx !== 2) playback()
  }
  const z = phase(p, 0.02, 1.28),
    inside = phase(p, 1.03, 1.25)
  const library = phase(p, 2.08, 2.97),
    play = phase(p, 5.89, 6.91),
    end = phase(p, 7.53, 8.54)
  scene(0, p < 1.4 ? 1 : 0)
  if (p < 1.4) {
    avatar.style.transform = reduced.matches
      ? ''
      : 'translate(' + shiftX * z + 'px,' + shiftY * z + 'px) scale(' + Math.pow(zoom, z) + ')'
    document
      .querySelectorAll('#home > :not(#character)')
      .forEach((node) => (node.style.opacity = 1 - phase(p, 0, 0.48)))
    $('.boot').style.opacity = 1 - phase(p, 0.58, 1.04)
  }
  const still = reduced.matches
  scene(1, library < 1 ? inside : 0)
  if (inside && library < 1) {
    const reveal = phase(p, 1.14, 1.59) * (words.length + 2)
    words.forEach((w, i) => (w.style.opacity = still ? 1 : 0.22 + 0.78 * clamp((reveal - i) / 2)))
    $('.profile .actions').style.opacity = still ? 1 : phase(p, 1.35, 1.57)
    $('.profile').style.transform = still ? '' : 'translateY(' + (1 - phase(p, 1.12, 1.58)) * 5 + 'vh)'
  }
  scene(2, play < 1 ? (still ? library : Number(library > 0)) : 0)
  wipe(sections[2], library)
  if (chapter === 2 && chosen !== currentProject(p)) project(currentProject(p))
  else if (
    chapter === 2 &&
    !runVideo &&
    !paused &&
    projects[chosen]?.video &&
    !document.hidden &&
    !menu.open
  )
    playback()
  scene(3, end < 1 ? (still ? play : Number(play > 0)) : 0)
  wipe(sections[3], play)
  scene(4, still ? end : Number(end > 0))
  wipe(sections[4], end)
}
function draw(time) {
  if (target !== null) {
    const part = clamp((time - motionStart) / duration)
    scrollTo(0, startY + (target - startY) * ease(part))
    if (part === 1) target = null
    needsPaint = true
  }
  const dirty = needsPaint
  if (dirty) paint()
  if (game.running || dirty || (!reduced.matches && time - lastDraw > 30)) {
    lastDraw = time
    stage(time, !reduced.matches, progress < 1.39, progress > 1.07 && progress < 2.97, progress > 7.53)
    if (progress > 5.89 && progress < 8.54) game.draw(time, !reduced.matches)
  }
  requestAnimationFrame(draw)
}
let direction = 0,
  touching = false,
  lastScroll = scrollY
function settle() {
  if (target !== null || menu.open || game.running || touching) return
  // Only settle the transitions. Free scrolling still selects the cartridges.
  if (progress >= 2.98 && progress <= 5.89) return
  const stops = [...chapters.slice(0, 3), pos(projects.length - 1), ...chapters.slice(3)]
  const closest =
    direction > 0
      ? (stops.find((s) => s >= progress - 0.075) ?? length)
      : (stops.reverse().find((s) => s <= progress + 0.075) ?? 0)
  if (Math.abs(progress - closest) > 0.004) to(closest)
}
window.addEventListener(
  'scroll',
  () => {
    needsPaint = true
    clearTimeout(autoTimer)
    if (target === null) {
      if (Math.abs(scrollY - lastScroll) > 1) direction = Math.sign(scrollY - lastScroll)
      autoTimer = setTimeout(settle, 290)
    }
    lastScroll = scrollY
  },
  { passive: true },
)
function interrupt() {
  target = null
  clearTimeout(autoTimer)
  autoTimer = setTimeout(settle, 340)
}
window.addEventListener('wheel', interrupt, { passive: true })
window.addEventListener(
  'touchstart',
  () => {
    touching = true
    interrupt()
  },
  { passive: true },
)
function release() {
  touching = false
  clearTimeout(autoTimer)
  if (target === null) autoTimer = setTimeout(settle, 300)
}
window.addEventListener('touchend', release, { passive: true })
window.addEventListener('touchcancel', release, { passive: true })
window.addEventListener('resize', measure)
addEventListener('keydown', (e) => {
  if (menu.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (chapter === 3 && game.running) {
    if (['Space', 'ArrowUp'].includes(e.code)) {
      e.preventDefault()
      if (!e.repeat) game.space()
    }
    if (e.key === 'Escape') game.suspend()
    return
  }
  if (e.code === 'Space' && e.target.closest('a,button')) return
  if (
    [
      'ArrowDown',
      'ArrowUp',
      'ArrowRight',
      'ArrowLeft',
      'Home',
      'End',
      'Space',
      'PageDown',
      'PageUp',
    ].includes(e.code)
  ) {
    e.preventDefault()
    if (e.repeat) return
    if (e.code === 'Space' && chapter === 3) return game.space()
    if (e.key === 'Home' || e.key === 'End') return go(e.key === 'Home' ? 0 : 4)
    const step = ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 1
    if (chapter === 2 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) choose(chosen + step)
    else go(chapter + step)
  } else if (chapter === 0 && e.key === 'Enter' && e.target === document.body) go(1)
})
reduced.addEventListener('change', () => {
  paused = reduced.matches
  if (chapter === 2) playback()
  needsPaint = true
})
measure()
paint()
requestAnimationFrame(draw)
