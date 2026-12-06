/* ==========================================================
   GZY ENERJİ — Etkileşimler (bağımlılıksız)
   ========================================================== */

const WHATSAPP_NUMBER = '905510080594';
const EMAIL = 'vdttgzy@gmail.com';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileNav();
    initActiveSection();
    initReveal();
    initCounters();
    initReferenceFilter();
    initServiceShortcuts();
    initContactForm();
    initToTop();

    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});

/* ---------- Header shadow on scroll ---------- */
function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    update();
    window.addEventListener('scroll', update, { passive: true });
}

/* ---------- Mobile navigation ---------- */
function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const panel = document.getElementById('mobile-nav');
    if (!toggle || !panel) return;

    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
        panel.hidden = !open;
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

/* ---------- Highlight current section in nav ---------- */
function initActiveSection() {
    const links = document.querySelectorAll('.nav-link[data-section]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map([...links].map((l) => [l.dataset.section, l]));
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((l) => l.classList.remove('is-active'));
            map.get(entry.target.id)?.classList.add('is-active');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    map.forEach((_, id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
    });
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const groups = [
        '.section-head', '.service-card', '.process-step', '.ref-card',
        '.about-media', '.about-copy', '.faq-intro', '.faq details',
        '.contact-info', '.form'
    ];
    const els = document.querySelectorAll(groups.join(','));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.add('is-visible');
                observer.unobserve(el);
                // Hand transitions back to the component (hover effects) once revealed
                setTimeout(() => {
                    el.classList.remove('reveal', 'is-visible');
                    el.style.transitionDelay = '';
                }, 1000);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach((el) => {
        // Stagger siblings inside the same grid
        const siblings = [...el.parentElement.children];
        const i = siblings.indexOf(el) % 3;
        el.style.transitionDelay = `${i * 80}ms`;
        el.classList.add('reveal');
        observer.observe(el);
    });
}

/* ---------- Animated counters ---------- */
function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length || prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const animate = (el) => {
        const target = parseInt(el.dataset.count, 10);
        const duration = 1600;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased);
            if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = '0';
        requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animate(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.6 });

    counters.forEach((c) => observer.observe(c));
}

/* ---------- Reference filter ---------- */
function initReferenceFilter() {
    const buttons = document.querySelectorAll('.filter');
    const cards = document.querySelectorAll('.ref-card');
    if (!buttons.length) return;

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            buttons.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('is-active', active);
                b.setAttribute('aria-pressed', String(active));
            });
            cards.forEach((card) => {
                const show = filter === 'all' || card.dataset.cat === filter;
                card.classList.toggle('is-hidden', !show);
            });
        });
    });
}

/* ---------- "Teklif isteyin" → preselect service in the form ---------- */
function initServiceShortcuts() {
    const select = document.getElementById('service');
    if (!select) return;
    document.querySelectorAll('[data-service]').forEach((link) => {
        link.addEventListener('click', () => {
            select.value = link.dataset.service;
            setTimeout(() => document.getElementById('name')?.focus({ preventScroll: true }), 600);
        });
    });
}

/* ---------- Contact form ---------- */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const status = document.getElementById('form-status');
    const consent = form.querySelector('#consent');
    const consentError = form.querySelector('.consent-error');
    const phoneInput = form.querySelector('#phone');

    // Light phone formatting: 05XX XXX XX XX
    phoneInput.addEventListener('input', () => {
        const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
        const parts = [digits.slice(0, 4), digits.slice(4, 7), digits.slice(7, 9), digits.slice(9, 11)].filter(Boolean);
        phoneInput.value = parts.join(' ');
    });

    const rules = {
        name: (v) => v.trim().length >= 3 || 'Lütfen adınızı ve soyadınızı yazın.',
        phone: (v) => /^0?5\d{9}$/.test(v.replace(/\D/g, '')) || 'Geçerli bir cep telefonu girin (05XX XXX XX XX).',
        email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Geçerli bir e-posta adresi girin.',
        message: (v) => v.trim().length >= 10 || 'Lütfen ihtiyacınızı en az birkaç kelimeyle açıklayın.'
    };

    const validateField = (input) => {
        const rule = rules[input.name];
        if (!rule) return true;
        const result = rule(input.value);
        const field = input.closest('.field');
        const error = field.querySelector('.field-error');
        const ok = result === true;
        field.classList.toggle('has-error', !ok);
        input.setAttribute('aria-invalid', String(!ok));
        error.textContent = ok ? '' : result;
        return ok;
    };

    Object.keys(rules).forEach((name) => {
        const input = form.elements[name];
        input.addEventListener('blur', () => { if (input.value) validateField(input); });
        input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) validateField(input); });
    });
    consent.addEventListener('change', () => { if (consent.checked) consentError.textContent = ''; });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        status.textContent = '';
        status.className = 'form-status';

        const fieldsOk = Object.keys(rules).map((n) => validateField(form.elements[n])).every(Boolean);
        const consentOk = consent.checked;
        consentError.textContent = consentOk ? '' : 'Devam etmek için KVKK metnini onaylayın.';

        if (!fieldsOk || !consentOk) {
            form.querySelector('[aria-invalid="true"], #consent:not(:checked)')?.focus();
            return;
        }

        const data = new FormData(form);
        const service = form.elements.service.selectedOptions[0]?.value ? form.elements.service.selectedOptions[0].text : 'Belirtilmedi';
        const lines = [
            'Merhaba, GZY Enerji web sitesinden teklif talebi:',
            '',
            `Ad Soyad: ${data.get('name').trim()}`,
            `Telefon: ${data.get('phone').trim()}`,
            data.get('email') ? `E-posta: ${data.get('email').trim()}` : null,
            `Hizmet: ${service}`,
            '',
            `Mesaj: ${data.get('message').trim()}`
        ].filter((l) => l !== null).join('\n');

        const channel = e.submitter?.dataset.channel || 'whatsapp';
        if (channel === 'email') {
            const subject = `Teklif Talebi – ${service}`;
            window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
        } else {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`, '_blank', 'noopener');
        }

        status.textContent = channel === 'email'
            ? 'E-posta uygulamanız açıldı. Gönder\'e bastığınızda talebiniz bize ulaşacak.'
            : 'WhatsApp açıldı. Mesajı gönderdiğinizde talebiniz bize ulaşacak.';
        status.classList.add('is-success');
    });
}

/* ---------- Back to top ---------- */
function initToTop() {
    const btn = document.getElementById('to-top');
    if (!btn) return;
    const update = () => btn.classList.toggle('is-visible', window.scrollY > 800);
    update();
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
}
