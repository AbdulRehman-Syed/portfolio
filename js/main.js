document.addEventListener('DOMContentLoaded', function () {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle ? themeToggle.querySelector('i') : null;
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (themeToggle) themeToggle.setAttribute('aria-pressed', savedTheme === 'light' ? 'true' : 'false');

    if (themeIcon) {
        if (savedTheme === 'light') {
            themeIcon.classList.remove('fa-moon');
            themeIcon.classList.add('fa-sun');
        } else {
            themeIcon.classList.remove('fa-sun');
            themeIcon.classList.add('fa-moon');
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            if (themeIcon) {
                if (newTheme === 'light') {
                    themeIcon.classList.remove('fa-moon');
                    themeIcon.classList.add('fa-sun');
                } else {
                    themeIcon.classList.remove('fa-sun');
                    themeIcon.classList.add('fa-moon');
                }
            }
            themeToggle.setAttribute('aria-pressed', newTheme === 'light' ? 'true' : 'false');
        });
    }

    document.querySelectorAll('.circular-progress').forEach(cp => {
        const svgCircle = cp.querySelector('.progress-value');
        if (svgCircle) {
            const r = svgCircle.getAttribute('r') || 52;
            const radius = Number(r);
            const circumference = 2 * Math.PI * radius;
            svgCircle.style.strokeDasharray = circumference;
            svgCircle.style.strokeDashoffset = circumference;
            cp._circumference = circumference;
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                let cpEl = null;
                if (entry.target.classList.contains('circular-progress')) {
                    cpEl = entry.target;
                } else {
                    cpEl = entry.target.querySelector && entry.target.querySelector('.circular-progress');
                }

                if (cpEl) {
                    const progress = Number(cpEl.dataset.progress) || 0;
                    const circumference = cpEl._circumference || (2 * Math.PI * 52);
                    const offset = circumference - (progress / 100) * circumference;
                    const svg = cpEl.querySelector('.progress-value');
                    if (svg) {
                        svg.style.transition = 'stroke-dashoffset 1.2s ease';
                        svg.style.strokeDashoffset = offset;
                    }
                }
            }
        });
    }, {
        threshold: 0.12
    });

    document.querySelectorAll('.animate').forEach(element => {
        observer.observe(element);
    });
    document.querySelectorAll('.circular-progress').forEach(element => {
        observer.observe(element);
    });


    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = elementPosition - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });


    const header = document.querySelector('header');
    window.addEventListener('scroll', function () {
        if (!header) return;
        if (window.scrollY > 100) {
            header.style.background = 'var(--glass-bg)';
            header.style.backdropFilter = 'blur(10px)';
            header.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'transparent';
            header.style.backdropFilter = 'none';
            header.style.boxShadow = 'none';
        }

        const sections = document.querySelectorAll('section[id]');
        let currentSectionId = null;
        sections.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= 120 && rect.bottom >= 120) {
                currentSectionId = sec.id;
            }
        });
        if (currentSectionId) {
            document.querySelectorAll('.nav-links a').forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === `#${currentSectionId}`);
            });
        } else {
            document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        }
    });

    const currentYearElement = document.getElementById('currentYear');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

});
