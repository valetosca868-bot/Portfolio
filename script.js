// ========================================
// VALENTINA DEV - PORTFOLIO SCRIPTS
// ========================================

// --- Current language ---
let currentLang = 'es';

// --- i18n Functions ---
function setLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;

    // Update <html lang> and document title
    document.documentElement.lang = lang;
    document.title = translations[lang]['page.title'];

    // Update all [data-i18n] → innerHTML
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang][key] !== undefined) {
            // For <option> elements, update textContent to preserve value
            if (el.tagName === 'OPTION') {
                el.textContent = translations[lang][key];
            } else {
                el.innerHTML = translations[lang][key];
            }
        }
    });

    // Update [data-i18n-placeholder] → placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang][key] !== undefined) {
            el.placeholder = translations[lang][key];
        }
    });

    // Update [data-i18n-aria] → aria-label
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (translations[lang][key] !== undefined) {
            el.setAttribute('aria-label', translations[lang][key]);
        }
    });

    // Update [data-i18n-alt] → alt
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
        const key = el.getAttribute('data-i18n-alt');
        if (translations[lang][key] !== undefined) {
            el.alt = translations[lang][key];
        }
    });

    // Update toggle buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    // Rebuild carousel dots with translated aria-labels
    if (window.rebuildCarouselDots) {
        window.rebuildCarouselDots();
    }

    // Persist
    localStorage.setItem('portfolio-lang', lang);
}

function initLanguage() {
    const saved = localStorage.getItem('portfolio-lang');
    if (saved && translations[saved]) {
        setLanguage(saved);
    }
}

// --- Language toggle event listeners ---
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        setLanguage(btn.getAttribute('data-lang'));
    });
});

// --- Loader ---
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
        document.body.style.overflow = 'auto';
        initRevealAnimations();
        initLanguage();
    }, 1800);
});

document.body.style.overflow = 'hidden';

// --- Custom Cursor (GPU-accelerated) ---
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
    }, { passive: true });

    function animateFollower() {
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;
        follower.style.transform = `translate(${followerX - 18}px, ${followerY - 18}px)`;
        requestAnimationFrame(animateFollower);
    }
    animateFollower();
}

// --- Navigation ---
const nav = document.getElementById('nav');
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

// Throttled scroll handler
let ticking = false;
let lastScrollY = 0;

function onScroll() {
    lastScrollY = window.scrollY;
    if (!ticking) {
        requestAnimationFrame(() => {
            updateOnScroll(lastScrollY);
            ticking = false;
        });
        ticking = true;
    }
}

function updateOnScroll(scrollY) {
    // Nav
    if (scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }

    // Active nav link
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 200;
        if (scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });

    // Parallax orbs
    const orbs = document.querySelectorAll('.hero-orb');
    orbs.forEach((orb, i) => {
        const speed = (i + 1) * 0.04;
        orb.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
    });
}

window.addEventListener('scroll', onScroll, { passive: true });

// Mobile menu
navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
});

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('open');
    });
});

// --- Reveal Animations with better stagger ---
function initRevealAnimations() {
    const reveals = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
        // Collect all newly visible entries
        const visibleEntries = entries.filter(e => e.isIntersecting);

        visibleEntries.forEach((entry, index) => {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 100);
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
}

// --- Counter Animation ---
function animateCounters() {
    const counters = document.querySelectorAll('.hero-stat-number');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-count'));
                const duration = 2000;
                const start = performance.now();

                function update(currentTime) {
                    const elapsed = currentTime - start;
                    const progress = Math.min(elapsed / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    counter.textContent = Math.round(eased * target);
                    if (progress < 1) requestAnimationFrame(update);
                }

                requestAnimationFrame(update);
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

animateCounters();

// --- Portfolio Carousel ---
(function initCarousel() {
    const track = document.getElementById('carousel-track');
    const slides = track ? track.querySelectorAll('.carousel-slide') : [];
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    let slidesPerView = window.innerWidth > 768 ? 2 : 1;
    let maxIndex = Math.max(0, slides.length - slidesPerView);

    // Generate dots
    function buildDots() {
        dotsContainer.innerHTML = '';
        const totalDots = maxIndex + 1;
        const dotLabel = translations[currentLang]['js.carousel_dot'];
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('button');
            dot.classList.add('carousel-dot');
            if (i === currentIndex) dot.classList.add('active');
            dot.setAttribute('aria-label', `${dotLabel} ${i + 1}`);
            dot.addEventListener('click', () => goTo(i));
            dotsContainer.appendChild(dot);
        }
    }

    // Expose buildDots for language switching
    window.rebuildCarouselDots = buildDots;

    function updateDots() {
        const dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
        });
    }

    function goTo(index) {
        currentIndex = Math.max(0, Math.min(index, maxIndex));
        const slide = slides[0];
        const gap = 32;
        const slideWidth = slide.offsetWidth + gap;
        track.style.transform = `translate3d(${-currentIndex * slideWidth}px, 0, 0)`;
        updateDots();
    }

    // Button handlers
    prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

    // Drag / swipe support
    let isDragging = false;
    let startX = 0;
    let currentTranslate = 0;

    function getTranslateX() {
        const style = window.getComputedStyle(track);
        const matrix = new DOMMatrix(style.transform);
        return matrix.m41;
    }

    track.addEventListener('mousedown', (e) => {
        isDragging = true;
        startX = e.clientX;
        currentTranslate = getTranslateX();
        track.classList.add('dragging');
    }, { passive: true });

    track.addEventListener('touchstart', (e) => {
        isDragging = true;
        startX = e.touches[0].clientX;
        currentTranslate = getTranslateX();
        track.classList.add('dragging');
    }, { passive: true });

    function onMove(clientX) {
        if (!isDragging) return;
        const diff = clientX - startX;
        track.style.transform = `translate3d(${currentTranslate + diff}px, 0, 0)`;
    }

    document.addEventListener('mousemove', (e) => onMove(e.clientX), { passive: true });
    document.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });

    function onEnd(clientX) {
        if (!isDragging) return;
        isDragging = false;
        track.classList.remove('dragging');
        const diff = clientX - startX;
        const threshold = slides[0].offsetWidth * 0.2;

        if (diff < -threshold) {
            goTo(currentIndex + 1);
        } else if (diff > threshold) {
            goTo(currentIndex - 1);
        } else {
            goTo(currentIndex);
        }
    }

    document.addEventListener('mouseup', (e) => onEnd(e.clientX));
    document.addEventListener('touchend', (e) => onEnd(e.changedTouches[0].clientX));

    // Recalculate on resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            slidesPerView = window.innerWidth > 768 ? 2 : 1;
            maxIndex = Math.max(0, slides.length - slidesPerView);
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            buildDots();
            goTo(currentIndex);
        }, 200);
    });

    // Keyboard navigation
    document.getElementById('carousel').addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
        if (e.key === 'ArrowRight') goTo(currentIndex + 1);
    });

    buildDots();
})();

// --- Contact Form ---
const contactForm = document.getElementById('contact-form');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    const t = translations[currentLang];

    btn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin">
            <path d="M21 12a9 9 0 11-6.219-8.56"/>
        </svg>
        ${t['js.sending']}
    `;
    btn.disabled = true;

    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData);

    const projectLabels = {
        web: 'Sitio Web',
        ecommerce: 'E-commerce',
        app: 'Aplicación Web',
        redesign: 'Rediseño',
        other: 'Otro'
    };

    const json = JSON.stringify({
        access_key: data.access_key,
        subject: `💼 Nuevo contacto: ${data.name}`,
        from_name: `Portfolio - ${data.name}`,
        replyto: data.email,
        botcheck: data.botcheck,
        "Nombre": data.name,
        "Email": data.email,
        "Tipo de proyecto": projectLabels[data.project] || data.project || 'No especificado',
        "Mensaje": data.message
    });

    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json
    })
    .then(response => response.json())
    .then(data => {
        btn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            ${t['js.sent']}
        `;
        btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
        contactForm.reset();
    })
    .catch(error => {
        btn.innerHTML = `${t['js.error'] || 'Error, intenta de nuevo'}`;
        btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    })
    .finally(() => {
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
            btn.disabled = false;
        }, 3000);
    });
});

// --- Smooth Scroll ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offset = 80;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

// --- Active sections ---
const sections = document.querySelectorAll('section[id]');

// --- Injected keyframes ---
const style = document.createElement('style');
style.textContent = `
    .spin { animation: spin 1s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;
document.head.appendChild(style);

// --- Tilt effect (desktop, GPU-accelerated) - only service cards ---
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const cards = document.querySelectorAll('.service-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 25;
            const rotateY = (centerX - x) / 25;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0, -4px, 0)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            card.style.transform = '';
            setTimeout(() => { card.style.transition = ''; }, 500);
        });
    });
}
