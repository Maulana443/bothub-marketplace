/* ==========================================
   BotStore - Main JavaScript (Optimized)
   Perbaikan performa untuk mobile:
   - Throttle scroll events
   - Tilt effect disabled on touch devices
   - Gabung scroll listeners
   - Hapus setTimeout animasi
   ========================================== */
'use strict';

(function() {
    // Helper: throttle dengan requestAnimationFrame
    function throttleScroll(callback) {
        let ticking = false;
        return function() {
            if (!ticking) {
                requestAnimationFrame(() => {
                    callback();
                    ticking = false;
                });
                ticking = true;
            }
        };
    }

    // Cek apakah perangkat support touch (mobile)
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    document.addEventListener('DOMContentLoaded', () => {

        // --- 1. PAGE LOAD ANIMATION (tanpa setTimeout) ---
        const wrapper = document.getElementById('page-wrapper');
        if (wrapper) {
            // Langsung beri transisi via CSS, biarkan browser handle
            wrapper.style.opacity = '0';
            wrapper.style.transform = 'translateY(40px)';
            wrapper.style.filter = 'blur(10px)';
            // Force reflow sekali, lalu animasi di frame berikutnya
            void wrapper.offsetHeight;
            wrapper.style.transition = 'opacity 1s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94), filter 1s ease';
            wrapper.style.opacity = '1';
            wrapper.style.transform = 'translateY(0)';
            wrapper.style.filter = 'blur(0)';
        }

        // --- 2. PAGE EXIT TRANSITION (tetap sama, aman) ---
        document.body.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            const href = link.getAttribute('href');
            const isExternal = href && !href.startsWith('#') && !href.startsWith('javascript') && 
                               !href.startsWith('mailto') && !href.startsWith('tel') && !link.hasAttribute('target');
            if (isExternal && wrapper) {
                e.preventDefault();
                wrapper.style.transition = 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out, filter 0.8s ease-in-out';
                wrapper.style.opacity = '0';
                wrapper.style.transform = 'translateY(-30px) scale(0.95)';
                wrapper.style.filter = 'blur(8px)';
                setTimeout(() => window.location.href = href, 800);
            }
        });

        // --- 3. SMOOTH SCROLL FOR HASH LINKS ---
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // --- 4. SCROLL REVEAL ANIMATION (Intersection Observer sudah efisien) ---
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        document.querySelectorAll('.reveal-hidden').forEach(el => observer.observe(el));

        // --- 5. GABUNG SEMUA SCROLL LISTENER (navbar, progress bar, active link) ---
        const navbar = document.querySelector('.navbar');
        const progressBar = document.getElementById('progressBar');
        const sections = Array.from(document.querySelectorAll('section[id]'));
        const navLinks = document.querySelectorAll('.nav-link');

        function handleScroll() {
            const scrollY = window.scrollY;
            // Progress bar
            if (progressBar) {
                const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                const progress = (scrollY / scrollHeight) * 100;
                progressBar.style.width = progress + '%';
            }
            // Navbar style
            if (navbar) {
                if (scrollY > 50) {
                    navbar.style.background = 'rgba(10, 15, 28, 0.85)';
                    navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
                } else {
                    navbar.style.background = 'rgba(10, 15, 28, 0.4)';
                    navbar.style.boxShadow = 'none';
                }
            }
            // Active nav link highlight
            let current = '';
            for (let section of sections) {
                const sectionTop = section.offsetTop;
                if (scrollY >= (sectionTop - 200)) current = section.getAttribute('id');
            }
            navLinks.forEach(link => {
                const href = link.getAttribute('href');
                link.classList.remove('active');
                if (href === `#${current}` || href === `index.html#${current}`) {
                    link.classList.add('active');
                }
            });
        }

        // Throttle scroll dengan requestAnimationFrame
        window.addEventListener('scroll', throttleScroll(handleScroll), { passive: true });
        // Panggil sekali untuk set nilai awal
        handleScroll();

        // --- 6. BACK TO TOP BUTTON ---
        const backToTopBtn = document.querySelector('.back-to-top');
        if (backToTopBtn) {
            function toggleBackToTop() {
                backToTopBtn.classList.toggle('show', window.scrollY > 300);
            }
            window.addEventListener('scroll', throttleScroll(toggleBackToTop), { passive: true });
            toggleBackToTop();

            backToTopBtn.addEventListener('click', (e) => {
                e.preventDefault();
                backToTopBtn.style.transform = 'scale(0.85)';
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => backToTopBtn.style.transform = '', 300);
            });
        }

        // --- 7. COPY TO CLIPBOARD ---
        document.querySelectorAll('.copy-btn').forEach(el => {
            el.addEventListener('click', () => {
                const text = el.getAttribute('data-copy');
                if (text) {
                    navigator.clipboard.writeText(text).then(() => {
                        const original = el.textContent;
                        el.textContent = '✅ Tersalin!';
                        setTimeout(() => el.textContent = original, 2000);
                    }).catch(() => {});
                }
            });
        });

        // --- 8. 3D TILT EFFECT (Disabled on Touch Devices) ---
        if (!isTouchDevice) {
            const cards = document.querySelectorAll('.product-card, .product-card-pro');
            cards.forEach(card => {
                const glare = document.createElement('div');
                glare.className = 'card-glare';
                card.appendChild(glare);

                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;

                    const rotateX = ((y - centerY) / centerY) * -12;
                    const rotateY = ((x - centerX) / centerX) * 12;

                    card.style.setProperty('--glare-x', `${x}px`);
                    card.style.setProperty('--glare-y', `${y}px`);
                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                    card.style.boxShadow = `0 20px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)`;
                });

                card.addEventListener('mouseleave', () => {
                    card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
                    card.style.boxShadow = '';
                });
            });
        }

        // --- 9. TESTIMONIAL SLIDER (tetap sama, sudah efisien) ---
        const track = document.getElementById('testimonialTrack');
        if (track) {
            const slides = document.querySelectorAll('.testimonial-slide');
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            const dotsContainer = document.getElementById('sliderDots');
            
            let currentIndex = 0;
            const totalSlides = slides.length;
            let autoPlayInterval;

            // Buat dots
            slides.forEach((_, i) => {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (i === 0) dot.classList.add('active');
                dot.addEventListener('click', () => goToSlide(i));
                dotsContainer.appendChild(dot);
            });
            const dots = document.querySelectorAll('.dot');

            function updateSlider() {
                track.style.transform = `translateX(-${currentIndex * 100}%)`;
                dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
            }

            function goToSlide(index) {
                currentIndex = (index + totalSlides) % totalSlides;
                updateSlider();
                resetAutoPlay();
            }

            function nextSlide() { goToSlide(currentIndex + 1); }
            function prevSlide() { goToSlide(currentIndex - 1); }

            function startAutoPlay() { autoPlayInterval = setInterval(nextSlide, 5000); }
            function resetAutoPlay() { clearInterval(autoPlayInterval); startAutoPlay(); }

            if (prevBtn && nextBtn) {
                prevBtn.addEventListener('click', prevSlide);
                nextBtn.addEventListener('click', nextSlide);
            }

            // Swipe support
            let touchStartX = 0;
            track.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX, { passive: true });
            track.addEventListener('touchend', e => {
                const diff = e.changedTouches[0].screenX - touchStartX;
                if (diff < -50) nextSlide();
                if (diff > 50) prevSlide();
            });

            startAutoPlay();
        }
    });
})();