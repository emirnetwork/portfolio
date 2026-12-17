// Arka plandaki uzay teması: yıldızlar canvas'a çiziliyor,
// fare yaklaşınca imleçten kaçıp sonra yavaşça yerlerine dönüyorlar.
// Yıldızlar sayfanın kendisine bağlı: sayfayı kaydırınca içerikle birlikte yukarı kayıyorlar,
// ekranla beraber gelmiyorlar. Bir de çok yavaş süzülüyorlar ki arka plan canlı dursun.

const canvas = document.getElementById('space')
const ctx = canvas.getContext('2d')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const settings = {
    density: 0.00068,   // piksel başına yıldız sayısı (ekran büyüdükçe yıldız artar)
    repelRadius: 70,   // imlecin yıldızları ittiği alanın yarıçapı
    repelForce: 12,      // itme gücü
    returnSpeed: 0.04,  // yıldızın eski yerine dönme hızı
    friction: 0.3,      // hareketin yavaşlama oranı
    driftSpeed: 0.08,   // yıldızların kendi kendine süzülme hızı (0 yaparsan durur)
}

// Paletteki renkler: Alice Blue, Pale Sky, Powder Blue ve az sayıda Bright Marine
const colors = ['#D8E1E9', '#D8E1E9', '#C5D5EA', '#B3C5D7', '#3D93D1']

let stars = []
let width = 0
let height = 0
let pageHeight = 0
const mouse = { x: -9999, y: -9999 }

function random(min, max) {
    return Math.random() * (max - min) + min
}

// Sayfanın toplam yüksekliği (yıldızlar bütün sayfaya yayılıyor)
function getPageHeight() {
    return Math.max(document.documentElement.scrollHeight, window.innerHeight)
}

function createStars() {
    pageHeight = getPageHeight()
    const count = Math.round(width * pageHeight * settings.density)

    stars = Array.from({ length: count }, () => {
        // x ve y sayfa koordinatı, ekran koordinatı değil
        const x = random(0, width)
        const y = random(0, pageHeight)
        const angle = random(0, Math.PI * 2)
        const speed = random(0.3, 1) * settings.driftSpeed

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
            driftX: Math.cos(angle) * speed,
            driftY: Math.sin(angle) * speed,
        }
    })
}

function resize() {
    const oldWidth = width
    const oldPageHeight = pageHeight

    // Retina ekranlarda bulanık görünmesin diye piksel oranını hesaba katıyorum
    const ratio = window.devicePixelRatio || 1
    width = window.innerWidth
    height = window.innerHeight

    canvas.width = width * ratio
    canvas.height = height * ratio
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

    // Telefonda kaydırırken adres çubuğu gizlenince de resize olur.
    // Sadece genişlik ya da sayfa boyu değiştiyse yıldızları yeniden diz, yoksa yerlerinde kalsınlar.
    if (width !== oldWidth || Math.abs(getPageHeight() - oldPageHeight) > 200) createStars()
}

// Yıldız sayfanın kenarından çıkınca öbür kenardan geri girsin
function wrap(value, max) {
    if (value < 0) return value + max
    if (value > max) return value - max
    return value
}

function updateStar(star) {
    // Yavaşça süzülme: yıldızın "evi" de hafifçe hareket ediyor
    star.homeX = wrap(star.homeX + star.driftX, width)
    star.homeY = wrap(star.homeY + star.driftY, pageHeight)

    // Ev kenardan öbür tarafa geçtiyse yıldızı da ışınla, ekranın karşısına uçmasın
    if (Math.abs(star.homeX - star.x) > width / 2) star.x = star.homeX
    if (Math.abs(star.homeY - star.y) > pageHeight / 2) star.y = star.homeY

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

function drawStar(star, scrollY) {
    // Sayfa koordinatını ekrana çevir, ekran dışındakileri hiç çizme
    const screenY = star.y - scrollY
    if (screenY < -5 || screenY > height + 5) return

    ctx.globalAlpha = 0.45 + Math.sin(star.twinkle) * 0.35
    ctx.fillStyle = star.color
    ctx.beginPath()
    ctx.arc(star.x, screenY, star.size, 0, Math.PI * 2)
    ctx.fill()
}

function draw() {
    ctx.clearRect(0, 0, width, height)
    const scrollY = window.scrollY

    for (const star of stars) {
        if (!prefersReducedMotion) updateStar(star)
        drawStar(star, scrollY)
    }

    ctx.globalAlpha = 1

    if (!prefersReducedMotion) requestAnimationFrame(draw)
}

// Fare konumunu da sayfa koordinatı olarak tut (kaydırınca kaymasın)
let clientY = -9999

window.addEventListener('mousemove', e => {
    mouse.x = e.clientX
    clientY = e.clientY
    mouse.y = clientY + window.scrollY
})

window.addEventListener('scroll', () => {
    if (clientY !== -9999) mouse.y = clientY + window.scrollY
    if (prefersReducedMotion) draw()
}, { passive: true })

// İmleç sayfadan çıkınca yıldızlar yerine dönsün
document.addEventListener('mouseleave', () => {
    mouse.x = -9999
    mouse.y = -9999
    clientY = -9999
})

window.addEventListener('resize', () => {
    resize()
    if (prefersReducedMotion) draw()
})

// GitHub repoları sonradan yüklenince sayfa uzar, yıldızlar yeni alana da yayılsın
if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(document.body)
}

resize()
draw()
