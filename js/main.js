/* ==========================================
   BotStore - Main JavaScript
   Smooth Animations, Transitions & 3D Effects
   (Fixed Typo + Added Scroll Progress Bar + Testimonial Slider)
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. PAGE LOAD ANIMATION (Masuk Perlahan)
    const wrapper = document.getElementById('page-wrapper');
    if (wrapper) {
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'translateY(40px)';
        wrapper.style.filter = 'blur(10px)';
        
        setTimeout(() => {
            wrapper.style.transition = 'opacity 1s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 1s cubic-bezier(0.25, 0.46, 0.45, 0.94), filter 1s ease';
            wrapper.style.opacity = '1';
            wrapper.style.transform = 'translateY(0)';
            wrapper.style.filter = 'blur(0)';
        }, 100);
    }

    // 2. PAGE EXIT TRANSITION (Keluar Perlahan)
    document.body.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (!link) return;
        
        const href = link.getAttribute('href');
        const isExternal = href && !href.startsWith('#') && !href.startsWith('javascript') && 
                           !href.startsWith('mailto') && !href.startsWith('tel') && !link.hasAttribute('target');
        
        if (isExternal) {
            const wrapper = document.getElementById('page-wrapper');
            if (wrapper) {
                e.preventDefault();
                wrapper.style.transition = 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out, filter 0.8s ease-in-out';
                wrapper.style.opacity = '0';
                wrapper.style.transform = 'translateY(-30px) scale(0.95)';
                wrapper.style.filter = 'blur(8px)';
                
                setTimeout(() => window.location.href = href, 800);
            }
        }
    });

    // 3. SMOOTH SCROLL FOR HASH LINKS
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    // 4. SCROLL REVEAL ANIMATION
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal-hidden').forEach(el => observer.observe(el));

    // 5. NAVBAR SCROLL EFFECT & PROGRESS BAR
    const navbar = document.querySelector('.navbar');
    const progressBar = document.getElementById('progressBar');

    window.addEventListener('scroll', () => {
        if (progressBar) {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const progress = (scrollTop / scrollHeight) * 100;
            progressBar.style.width = progress + '%';
        }

        if (navbar) {
            if (window.scrollY > 50) {
                navbar.style.background = 'rgba(10, 15, 28, 0.85)';
                navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
            } else {
                navbar.style.background = 'rgba(10, 15, 28, 0.4)';
                navbar.style.boxShadow = 'none';
            }
        }
    });

    // 6. ACTIVE NAV LINK HIGHLIGHT
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= (sectionTop - 200)) current = section.getAttribute('id');
        });
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}` || link.getAttribute('href') === `index.html#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 7. BACK TO TOP BUTTON
    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            backToTopBtn.classList.toggle('show', window.scrollY > 300);
        });
        backToTopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            backToTopBtn.style.transform = 'scale(0.85)';
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setTimeout(() => backToTopBtn.style.transform = '', 300);
        });
    }

    // 8. COPY TO CLIPBOARD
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

    // 9. 3D GLASS TILT EFFECT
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
            card.classList.add('is-resetting');
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`;
            card.style.boxShadow = '';
            setTimeout(() => card.classList.remove('is-resetting'), 500);
        });
    });

    // ==========================================
    // TESTIMONIAL SLIDER LOGIC (BARU DITAMBAHKAN)
    // ==========================================
    const track = document.getElementById('testimonialTrack');
    if (track) {
        const slides = document.querySelectorAll('.testimonial-slide');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const dotsContainer = document.getElementById('sliderDots');
        
        let currentIndex = 0;
        const totalSlides = slides.length;
        let autoPlayInterval;

        // Buat dots otomatis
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

        // Support Swipe di HP
        let touchStartX = 0;
        track.addEventListener('touchstart', e => touchStartX = e.changedTouches[0].screenX);
        track.addEventListener('touchend', e => {
            const diff = e.changedTouches[0].screenX - touchStartX;
            if (diff < -50) nextSlide();
            if (diff > 50) prevSlide();
        });

        startAutoPlay();
    }

});