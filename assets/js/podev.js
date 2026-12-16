// İletişim bilgileri: buraya yazdığın bilgiler sitede otomatik görünür.
// Boş bırakılan alanların ikonları gizli kalır.
const contact = {
    email: 'emirylmz344@gmail.com',
    linkedin: 'https://www.linkedin.com/in/emir-yilmaz-204635255/',
    instagram: 'https://www.instagram.com/emiir.js/',
}

// GitHub kullanıcı adı ve listelenecek repo sayısı
const githubUser = 'emirnetwork'
const repoLimit = 6

// Dile göre Font Awesome ikonu
const languageIcons = {
    Python: 'fa-brands fa-python',
    JavaScript: 'fa-brands fa-js',
    TypeScript: 'fa-brands fa-js',
    Vue: 'fa-brands fa-vuejs',
    HTML: 'fa-brands fa-html5',
    CSS: 'fa-brands fa-css3-alt',
    'C#': 'fa-solid fa-hashtag',
    Java: 'fa-brands fa-java',
    Shell: 'fa-solid fa-terminal',
    Dockerfile: 'fa-brands fa-docker',
}

// E-posta, LinkedIn ve Instagram bağlantılarını doldurup görünür yap
function setupContactLinks() {
    const links = {
        email: contact.email ? 'mailto:' + contact.email : '',
        linkedin: contact.linkedin,
        instagram: contact.instagram,
    }

    for (const [name, href] of Object.entries(links)) {
        if (!href) continue

        document.querySelectorAll(`.${name}-link`).forEach(item => {
            item.querySelector('a').href = href
            item.hidden = false
        })
    }
}

// Kullanıcıdan gelen metni HTML'e güvenli şekilde koymak için
function escapeHtml(text) {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('tr-TR', { year: 'numeric', month: 'long' })
}

// Tek bir repo kartının HTML'i (projeler bölümündeki kartlarla aynı yapı)
function repoCard(repo) {
    const icon = languageIcons[repo.language] || 'fa-solid fa-code'
    const description = repo.description ? escapeHtml(repo.description) : 'Açıklama eklenmemiş.'

    return `
        <li>
            <a href="${repo.html_url}" class="card repo-card" target="_blank" rel="noopener">
                <span class="tag tag-blue"><i class="${icon}"></i> ${escapeHtml(repo.language || 'Repo')}</span>
                <h3>${escapeHtml(repo.name)}</h3>
                <p class="meta">Güncellendi: ${formatDate(repo.pushed_at)}</p>
                <p>${description}</p>
                <div class="repo-stats">
                    <span><i class="fa-regular fa-star"></i> ${repo.stargazers_count}</span>
                    <span><i class="fa-solid fa-code-fork"></i> ${repo.forks_count}</span>
                </div>
            </a>
        </li>`
}

// Repolar sayfa açılınca GitHub API'den çekiliyor, yeni bir repo açtığında
// siteyi güncellemene gerek yok.
async function loadRepos() {
    const info = document.getElementById('repo-info')
    const list = document.getElementById('repo-list')

    try {
        const response = await fetch(`https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=100`)
        if (!response.ok) throw new Error(response.status)

        const repos = await response.json()

        // Fork ve arşivlenmiş repoları çıkarıp en son güncellenenleri göster
        const visible = repos
            .filter(repo => !repo.fork && !repo.archived)
            .slice(0, repoLimit)

        if (!visible.length) {
            info.textContent = 'Henüz herkese açık bir repo yok.'
            return
        }

        list.innerHTML = visible.map(repoCard).join('')
        info.hidden = true

        if (window.observeReveal) list.querySelectorAll('li').forEach(window.observeReveal)
    } catch (error) {
        info.innerHTML = `Repolar şu an yüklenemedi. <a href="https://github.com/${githubUser}" target="_blank" rel="noopener">GitHub profilime git</a>`
    }
}

// Başlık animasyonu: önce "Merhaba! 👋" yazılıp silinir, sonra "Ben Emir Yılmaz." yazılır.
// HTML'de son hali zaten yazılı, böylece Google ve JS'i kapalı olanlar da ismi görür.
const typed = document.getElementById('typed')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Emoji gibi çok parçalı karakterler bölünmesin diye Array.from kullanıyorum
async function typeText(parts, speed = 90) {
    for (const part of parts) {
        const span = document.createElement('span')
        if (part.className) span.className = part.className
        typed.appendChild(span)

        for (const char of Array.from(part.text)) {
            span.textContent += char
            await wait(speed)
        }
    }
}

async function deleteText(speed = 50) {
    while (typed.lastChild) {
        const span = typed.lastChild
        const chars = Array.from(span.textContent)

        if (!chars.length) {
            span.remove()
            continue
        }

        chars.pop()
        span.textContent = chars.join('')
        await wait(speed)
    }
}

// Başlık sürekli döner: "Merhaba! 👋" -> "Ben Emir Yılmaz." -> tekrar
async function playIntro() {
    // Hareket azaltma ayarı açık olan ziyaretçilerde animasyonu atla
    if (reduceMotion) return

    await wait(400)

    while (true) {
        await deleteText()
        await wait(300)

        await typeText([
            { text: 'Merhaba! ' },
            { text: '👋', className: 'wave' },
        ])
        await wait(1600)

        await deleteText()
        await wait(300)

        await typeText([
            { text: 'Ben Emir Yılmaz' },
            { text: '.', className: 'dot' },
        ])
        await wait(3500)
    }
}

// Apple tarzı kayarak gelme efekti: bölümler ekrana girerken aşağıdan yukarı süzülür
function setupReveal() {
    const items = document.querySelectorAll('.split-left, .section-head, .split-right > :not(ol):not(ul), .card-list > li, .goal-list > li, .timeline > li, .contact > *')

    if (reduceMotion || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return

            const el = entry.target
            el.classList.add('visible')
            observer.unobserve(el)

            // Animasyon bitince sınıfları kaldır, kartların hover efekti normal çalışsın
            setTimeout(() => {
                el.classList.remove('reveal', 'visible')
                el.style.transitionDelay = ''
            }, 1400)
        })
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' })

    items.forEach(item => {
        item.classList.add('reveal')
        // Aynı listedeki kartlar sırayla gelsin diye küçük bir gecikme
        const index = Array.from(item.parentElement.children).indexOf(item)
        item.style.transitionDelay = `${Math.min(index, 4) * 0.08}s`
        observer.observe(item)
    })

    // GitHub repoları sonradan yüklendiği için onları da izlemeye al
    window.observeReveal = el => {
        el.classList.add('reveal')
        observer.observe(el)
    }
}

document.getElementById('year').textContent = new Date().getFullYear()
setupContactLinks()
setupReveal()
loadRepos()
playIntro()
