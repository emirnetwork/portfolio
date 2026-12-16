// Arka plandaki uzay teması: yıldızlar canvas'a çiziliyor,
// fare yaklaşınca imleçten kaçıp sonra yavaşça yerlerine dönüyorlar.

const canvas = document.getElementById('space')
const ctx = canvas.getContext('2d')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const settings = {
    density: 0.00018,   // piksel başına yıldız sayısı (ekran büyüdükçe yıldız artar)
    repelRadius: 70,   // imlecin yıldızları ittiği alanın yarıçapı
    repelForce: 10,      // itme gücü
    returnSpeed: 0.04,  // yıldızın eski yerine dönme hızı
    friction: 0.3,      // hareketin yavaşlama oranı
}

// Paletteki renkler: Alice Blue, Pale Sky, Powder Blue ve az sayıda Bright Marine
const colors = ['#D8E1E9', '#D8E1E9', '#C5D5EA', '#B3C5D7', '#3D93D1']

let stars = []
let width = 0
let height = 0
const mouse = { x: -9999, y: -9999 }

function random(min, max) {
    return Math.random() * (max - min) + min
}

function createStars() {
    const count = Math.round(width * height * settings.density)

    stars = Array.from({ length: count }, () => {
        const x = random(0, width)
        const y = random(0, height)

        return {
            x, y,
            homeX: x,
            homeY: y,
            vx: 0,
            vy: 0,
            size: random(0.4, 1.8),
            color: colors[Math.floor(Math.random() * colors.length)],
            twinkle: random(0, Math.PI * 2),
            twinkleSpeed: random(0.005, 0.03),
        }
    })
}

function resize() {
    // Retina ekranlarda bulanık görünmesin diye piksel oranını hesaba katıyorum
    const ratio = window.devicePixelRatio || 1
    width = window.innerWidth
    height = window.innerHeight

    canvas.width = width * ratio
    canvas.height = height * ratio
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

    createStars()
}

function updateStar(star) {
    const dx = star.x - mouse.x
    const dy = star.y - mouse.y
    const distance = Math.hypot(dx, dy)

    // İmleç yakınsa yıldızı ters yöne it
    if (distance < settings.repelRadius && distance > 0) {
        const force = (1 - distance / settings.repelRadius) * settings.repelForce
        star.vx += (dx / distance) * force
        star.vy += (dy / distance) * force
    }

    // Yıldızı yavaşça kendi yerine çek
    star.vx += (star.homeX - star.x) * settings.returnSpeed
    star.vy += (star.homeY - star.y) * settings.returnSpeed

    star.vx *= settings.friction
    star.vy *= settings.friction
    star.x += star.vx
    star.y += star.vy

    star.twinkle += star.twinkleSpeed
}

function drawStar(star) {
    ctx.globalAlpha = 0.45 + Math.sin(star.twinkle) * 0.35
    ctx.fillStyle = star.color
    ctx.beginPath()
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
    ctx.fill()
}

function draw() {
    ctx.clearRect(0, 0, width, height)

    for (const star of stars) {
        if (!prefersReducedMotion) updateStar(star)
        drawStar(star)
    }

    ctx.globalAlpha = 1

    if (!prefersReducedMotion) requestAnimationFrame(draw)
}

window.addEventListener('mousemove', e => {
    mouse.x = e.clientX
    mouse.y = e.clientY
})

// İmleç sayfadan çıkınca yıldızlar yerine dönsün
document.addEventListener('mouseleave', () => {
    mouse.x = -9999
    mouse.y = -9999
})

window.addEventListener('resize', () => {
    resize()
    if (prefersReducedMotion) draw()
})

resize()
draw()
