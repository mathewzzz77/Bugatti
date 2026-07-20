/* ==========================================================================
   BUGATTI HYPERCAR — SMOOTH CINEMATIC CAR FLY-THROUGH PARALLAX ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Custom Luxury Cursor & Magnetic Physics ---
    const cursor = document.getElementById('custom-cursor');
    const cursorText = document.getElementById('cursor-text');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function updateCursor() {
        if (!cursor) return;
        cursorX += (mouseX - cursorX) * 0.18;
        cursorY += (mouseY - cursorY) * 0.18;
        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;

        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Magnetic hover attraction
    const magneticEls = document.querySelectorAll('[data-magnetic]');
    magneticEls.forEach((el) => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const relX = e.clientX - rect.left - rect.width / 2;
            const relY = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate3d(${relX * 0.25}px, ${relY * 0.25}px, 0)`;
            if (cursor) cursor.classList.add('magnetic');
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate3d(0, 0, 0)`;
            if (cursor) cursor.classList.remove('magnetic');
        });
    });


    // --- 2. Interactive 3D Tilt Cards Controller ---
    const tiltCards = [];

    document.querySelectorAll('[data-tilt]').forEach((card) => {
        const cardObj = {
            element: card,
            rect: card.getBoundingClientRect(),
            targetRotX: 0,
            targetRotY: 0,
            currentRotX: 0,
            currentRotY: 0,
            isHovered: false,
            innerLayers: card.querySelectorAll('[data-layer-depth]'),
            glare: card.querySelector('.card-glare'),
            scrollSpeed: parseFloat(card.getAttribute('data-scroll-speed')) || 0,
            hasSkew: card.hasAttribute('data-scroll-skew')
        };

        card.addEventListener('mouseenter', () => {
            cardObj.isHovered = true;
            cardObj.rect = card.getBoundingClientRect();
            if (cursor) {
                cursor.classList.add('active');
                if (cursorText) cursorText.textContent = 'EXPLORE';
            }
        });

        card.addEventListener('mousemove', (e) => {
            if (!cardObj.isHovered) return;
            const x = e.clientX - cardObj.rect.left;
            const y = e.clientY - cardObj.rect.top;

            const normX = (x / cardObj.rect.width) - 0.5;
            const normY = (y / cardObj.rect.height) - 0.5;

            cardObj.targetRotY = normX * 22;
            cardObj.targetRotX = -normY * 22;

            if (cardObj.glare) {
                const glareX = (x / cardObj.rect.width) * 100;
                const glareY = (y / cardObj.rect.height) * 100;
                cardObj.glare.style.background = `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.2) 0%, transparent 60%)`;
            }
        });

        card.addEventListener('mouseleave', () => {
            cardObj.isHovered = false;
            cardObj.targetRotX = 0;
            cardObj.targetRotY = 0;
            if (cursor) cursor.classList.remove('active');
        });

        tiltCards.push(cardObj);
    });


    // --- 3. Hero Card Controller ---
    const heroCard = document.getElementById('hero-3d-card');
    let heroObj = null;

    if (heroCard) {
        heroObj = {
            element: heroCard,
            targetRotX: 0,
            targetRotY: 0,
            currentRotX: 0,
            currentRotY: 0,
            innerLayers: heroCard.querySelectorAll('[data-layer-depth]'),
            scrollSpeed: parseFloat(heroCard.getAttribute('data-scroll-speed')) || 0.35,
            hasSkew: heroCard.hasAttribute('data-scroll-skew')
        };

        window.addEventListener('mousemove', (e) => {
            const normX = (e.clientX / window.innerWidth) - 0.5;
            const normY = (e.clientY / window.innerHeight) - 0.5;

            heroObj.targetRotY = normX * 18;
            heroObj.targetRotX = -normY * 18;
        });
    }


    // --- 4. SCROLL PARALLAX TARGETS ---
    const progressBar = document.getElementById('scroll-progress');
    const pctText = document.getElementById('scroll-pct');
    const progressCircle = document.getElementById('progress-circle');
    const scrollTopBtn = document.getElementById('scroll-top-btn');

    const scrollSpeedEls = Array.from(document.querySelectorAll('[data-scroll-speed]')).filter(
        el => !el.hasAttribute('data-tilt') && el.id !== 'hero-3d-card'
    );
    const scrollHorizontalEls = document.querySelectorAll('[data-scroll-horizontal]');
    const scrollBgEls = document.querySelectorAll('[data-scroll-bg]');
    const scrollZoomEls = document.querySelectorAll('[data-scroll-zoom]');
    const marqueeTrack1 = document.getElementById('marquee-track-1');
    const marqueeTrack2 = document.getElementById('marquee-track-2');

    // 3D Car Fly-Through Stage Elements
    const carZoomSection = document.getElementById('car-zoom');
    const carWrapper = document.getElementById('car-flythrough-wrapper');
    const headlampGlow = document.querySelector('.car-headlamp-glow');
    const zoomTextLeft = document.getElementById('zoom-text-left');
    const zoomTextRight = document.getElementById('zoom-text-right');

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Scroll Velocity Tracking
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let currentSkew = 0;


    // --- 5. ANIMATED NUMBER COUNTERUP ---
    const counters = document.querySelectorAll('.counter-num[data-count]');
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const targetNum = parseFloat(el.getAttribute('data-count'));
                const decimals = parseInt(el.getAttribute('data-decimals')) || 0;
                const duration = 2000;
                let startTime = null;

                function animateCount(timestamp) {
                    if (!startTime) startTime = timestamp;
                    const progress = Math.min((timestamp - startTime) / duration, 1);
                    const easeOutQuad = 1 - (1 - progress) * (1 - progress);
                    const currentVal = easeOutQuad * targetNum;

                    el.textContent = currentVal.toFixed(decimals);

                    if (progress < 1) {
                        requestAnimationFrame(animateCount);
                    } else {
                        el.textContent = targetNum.toFixed(decimals);
                    }
                }

                requestAnimationFrame(animateCount);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.3 });

    counters.forEach(c => counterObserver.observe(c));


    // --- 6. MAIN UNIFIED PARALLAX RENDER LOOP ---
    function renderParallaxFrame() {
        const scrollY = window.scrollY;
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollFraction = totalHeight > 0 ? scrollY / totalHeight : 0;
        const pct = Math.min(100, Math.max(0, Math.round(scrollFraction * 100)));

        scrollVelocity = scrollY - lastScrollY;
        lastScrollY = scrollY;
        const targetSkew = Math.max(-5, Math.min(5, scrollVelocity * 0.05));
        currentSkew += (targetSkew - currentSkew) * 0.1;

        if (progressBar) progressBar.style.width = pct + '%';
        if (pctText) pctText.textContent = pct + '%';

        if (progressCircle) {
            const circumference = 144.5;
            const strokeOffset = circumference - (scrollFraction * circumference);
            progressCircle.style.strokeDashoffset = strokeOffset;
        }

        // --- STICKY 3D CAR FLY-THROUGH STAGE (SMOOTH CINEMATIC PACING) ---
        if (carZoomSection && carWrapper) {
            const secTop = carZoomSection.offsetTop;
            const secHeight = carZoomSection.offsetHeight;
            const scrollDistance = secHeight - window.innerHeight;

            if (scrollDistance > 0) {
                let progress = (scrollY - secTop) / scrollDistance;
                progress = Math.max(0, Math.min(1, progress));

                let scale, opacity, translateZ;

                if (progress <= 0.2) {
                    const p = progress / 0.2;
                    scale = 0.55 + (p * 0.10); // Scale 0.55 -> 0.65
                    opacity = Math.min(1.0, p * 2.0);
                    translateZ = -100 + (p * 100);
                } else if (progress <= 0.85) {
                    const p = (progress - 0.2) / 0.65;
                    scale = 0.65 + (p * 1.25); // Gradual smooth zoom 0.65 -> 1.90
                    opacity = 1.0;
                    translateZ = p * 400;
                } else {
                    const p = (progress - 0.85) / 0.15;
                    scale = 1.90 + (p * 0.25);
                    opacity = 1.0 - (p * 0.8);
                    translateZ = 400 + (p * 50);
                }

                carWrapper.style.transform = `translate3d(0, 0, ${translateZ.toFixed(2)}px) scale(${scale.toFixed(4)})`;
                carWrapper.style.opacity = opacity.toFixed(3);

                if (headlampGlow) {
                    const glowOpacity = progress <= 0.85 ? Math.sin((progress / 0.85) * Math.PI) * 0.9 : (1 - (progress - 0.85) / 0.15);
                    headlampGlow.style.opacity = Math.max(0, glowOpacity).toFixed(2);
                }

                if (zoomTextLeft) {
                    const sideShift = progress <= 0.2 ? 0 : -(progress - 0.2) * 220;
                    zoomTextLeft.style.transform = `translate3d(${sideShift.toFixed(2)}px, 0, 0)`;
                    const textOpacity = progress <= 0.1 ? progress / 0.1 : (progress > 0.8 ? 1 - (progress - 0.8) / 0.2 : 1.0);
                    zoomTextLeft.style.opacity = Math.max(0, textOpacity).toFixed(2);
                }
                if (zoomTextRight) {
                    const sideShift = progress <= 0.2 ? 0 : (progress - 0.2) * 220;
                    zoomTextRight.style.transform = `translate3d(${sideShift.toFixed(2)}px, 0, 0)`;
                    const textOpacity = progress <= 0.1 ? progress / 0.1 : (progress > 0.8 ? 1 - (progress - 0.8) / 0.2 : 1.0);
                    zoomTextRight.style.opacity = Math.max(0, textOpacity).toFixed(2);
                }
            }
        }

        // A. Render 3D Tilt Cards WITH Section-Relative Scroll Offset & Inertia Skew
        tiltCards.forEach((c) => {
            c.currentRotX += (c.targetRotX - c.currentRotX) * 0.12;
            c.currentRotY += (c.targetRotY - c.currentRotY) * 0.12;

            let scrollMoveY = 0;
            if (c.scrollSpeed !== 0) {
                const parentSec = c.element.closest('section');
                if (parentSec) {
                    const secTop = parentSec.offsetTop;
                    scrollMoveY = (scrollY - secTop) * -c.scrollSpeed * 0.25;
                }
            }

            const skewStr = c.hasSkew ? `skewY(${currentSkew.toFixed(2)}deg)` : '';
            c.element.style.transform = `translate3d(0, ${scrollMoveY.toFixed(2)}px, 0) rotateX(${c.currentRotX.toFixed(2)}deg) rotateY(${c.currentRotY.toFixed(2)}deg) ${skewStr}`;

            c.innerLayers.forEach((layer) => {
                const depth = parseFloat(layer.getAttribute('data-layer-depth')) || 0.5;
                const layerX = (c.currentRotY * depth * 1.6).toFixed(2);
                const layerY = (-c.currentRotX * depth * 1.6).toFixed(2);
                const layerZ = (depth * 45).toFixed(2);

                layer.style.transform = `translate3d(${layerX}px, ${layerY}px, ${layerZ}px)`;
            });
        });

        // B. Render Hero Card
        if (heroObj) {
            heroObj.currentRotX += (heroObj.targetRotX - heroObj.currentRotX) * 0.08;
            heroObj.currentRotY += (heroObj.targetRotY - heroObj.currentRotY) * 0.08;

            const heroScrollY = scrollY * heroObj.scrollSpeed * -0.6;
            const skewStr = heroObj.hasSkew ? `skewY(${currentSkew.toFixed(2)}deg)` : '';

            heroObj.element.style.transform = `translate3d(0, ${heroScrollY.toFixed(2)}px, 0) rotateX(${heroObj.currentRotX.toFixed(2)}deg) rotateY(${heroObj.currentRotY.toFixed(2)}deg) ${skewStr}`;

            heroObj.innerLayers.forEach((layer) => {
                const depth = parseFloat(layer.getAttribute('data-layer-depth')) || 0.5;
                const shiftX = (heroObj.currentRotY * depth * 2.2).toFixed(2);
                const shiftY = (-heroObj.currentRotX * depth * 2.2).toFixed(2);
                const shiftZ = (depth * 60).toFixed(2);

                layer.style.transform = `translate3d(${shiftX}px, ${shiftY}px, ${shiftZ}px)`;
            });
        }

        // C. Standard Vertical Scroll Parallax Elements (Section-Relative)
        scrollSpeedEls.forEach((el) => {
            const speed = parseFloat(el.getAttribute('data-scroll-speed')) || 0;
            const parentSec = el.closest('section');
            if (parentSec) {
                const secTop = parentSec.offsetTop;
                const moveY = (scrollY - secTop) * -speed * 0.25;
                el.style.transform = `translate3d(0, ${moveY.toFixed(2)}px, 0)`;
            }
        });

        // D. Horizontal Scroll Parallax Watermarks (Section-Relative)
        scrollHorizontalEls.forEach((el) => {
            const factor = parseFloat(el.getAttribute('data-scroll-horizontal')) || 0;
            const parentSec = el.closest('section');
            if (parentSec) {
                const secTop = parentSec.offsetTop;
                const moveX = (scrollY - secTop) * factor * 0.25;
                el.style.transform = `translate3d(${moveX.toFixed(2)}px, 0, 0)`;
            }
        });

        // E. Hardware Accelerated Image Parallax inside stages
        scrollBgEls.forEach((img) => {
            const factor = parseFloat(img.getAttribute('data-scroll-bg')) || -0.25;
            const parentSec = img.closest('section');
            if (parentSec) {
                const secTop = parentSec.offsetTop;
                const offset = (scrollY - secTop) * factor;
                img.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
            }
        });

        // F. Hero Background Parallax Zoom
        scrollZoomEls.forEach((bg) => {
            const zoomFactor = parseFloat(bg.getAttribute('data-scroll-zoom')) || 1.2;
            const scale = 1 + (scrollY * 0.0004 * zoomFactor);
            const translateY = scrollY * 0.25;
            bg.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
        });

        // G. Dual Marquee Scroll Shifts
        if (marqueeTrack1) {
            const shift1 = -scrollY * 0.85;
            marqueeTrack1.style.transform = `translate3d(${shift1.toFixed(2)}px, 0, 0)`;
        }
        if (marqueeTrack2) {
            const shift2 = scrollY * 0.85;
            marqueeTrack2.style.transform = `translate3d(${shift2.toFixed(2)}px, 0, 0)`;
        }

        requestAnimationFrame(renderParallaxFrame);
    }

    renderParallaxFrame();
});
