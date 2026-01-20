document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const introOverlay = document.getElementById('intro-overlay');
    const mainContent = document.getElementById('main-content');
    const audioControl = document.getElementById('audio-control');
    const staticCanvas = document.getElementById('static-canvas');

    // --- STATIC NOISE EFFECT ---
    // Simple white noise generator on canvas
    if (staticCanvas) {
        const ctx = staticCanvas.getContext('2d');

        const resize = () => {
            staticCanvas.width = window.innerWidth;
            staticCanvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        const drawStatic = () => {
            const w = staticCanvas.width;
            const h = staticCanvas.height;
            const idata = ctx.createImageData(w, h);
            const buffer32 = new Uint32Array(idata.data.buffer);
            const len = buffer32.length;

            for (let i = 0; i < len; i++) {
                if (Math.random() < 0.1) { // 10% white pixels
                    buffer32[i] = 0xffffffff;
                } else {
                    buffer32[i] = 0x00000000; // Transparent
                }
            }
            ctx.putImageData(idata, 0, 0);
            requestAnimationFrame(drawStatic);
        };
        requestAnimationFrame(drawStatic);
    }

    if (window.initIntroParticles) {
        window.initIntroParticles();
    }

    // --- INTRO CLICK INTERACTION ---
    const navbar = document.getElementById('navbar');

    if (introOverlay) {
        introOverlay.addEventListener('click', () => {
            // 1. Start clean opacity-only fade
            introOverlay.style.opacity = '0';
            introOverlay.style.pointerEvents = 'none';

            // 2. After fade completes (~600ms)
            setTimeout(() => {
                introOverlay.style.display = 'none';

                // 3. Reveal core layout first
                if (mainContent) {
                    mainContent.classList.remove('hidden');
                    mainContent.style.display = 'block';
                    mainContent.style.opacity = '0';
                    // Trigger reflow then fade in
                    void mainContent.offsetWidth;
                    mainContent.style.transition = 'opacity 0.8s ease-in';
                    mainContent.style.opacity = '1';
                    mainContent.style.pointerEvents = 'auto';
                }

                // --- IMMEDIATE RIFT ACTIVATION ---
                if (window.initHeroEcho) window.initHeroEcho();

                if (navbar) {
                    navbar.classList.remove('hidden');
                    navbar.style.opacity = '1';
                }

                if (audioControl) {
                    audioControl.classList.remove('hidden');
                    audioControl.style.opacity = '1';
                }

                // 4. Staged Effect Loading (Wait for visibility)
                setTimeout(() => {
                    // Start atmosphere (particles, lightning, parallax)
                    if (window.initAtmosphere) window.initAtmosphere();

                    // Start audio (if enabled)
                    if (window.audioManager) {
                        window.audioManager.start();
                    }
                }, 400); // Effect delay to allow smooth frame before heavy work

                console.log("Main page visible, atmosphere loading staged.");
            }, 600);
        });
    } else {
        // Subpages: Show navbar immediately
        if (navbar) navbar.classList.remove('hidden');
        if (audioControl) {
            audioControl.classList.remove('hidden');
            audioControl.style.opacity = '1';
        }
    }

    // --- NAVBAR ACTIVE STATE ---
    const handleNavbarActiveState = () => {
        const navLinks = document.querySelectorAll('.nav-links a');
        const currentPath = window.location.pathname;

        // Normalize path: remove leading/trailing slashes and get filename
        const getCurrentPage = (path) => {
            const parts = path.split('/');
            let lastPart = parts.pop() || parts.pop() || 'index.html';
            return lastPart.split('#')[0].split('?')[0];
        };

        const currentPage = getCurrentPage(currentPath);

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href) {
                const linkPage = getCurrentPage(href);
                if (linkPage === currentPage || (currentPage === 'index.html' && linkPage === '')) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    };
    handleNavbarActiveState();

    // --- PAGE TRANSITIONS ---
    // 1. Fade in on load
    document.body.classList.add('page-visible');

    // 2. Intercept internal links for fade out
    const internalLinks = document.querySelectorAll('a[href]:not([target="_blank"]):not([href^="#"])');
    internalLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // Check if it's an internal link
            const isInternal = href && !href.includes('://') && !href.startsWith('mailto:') && !href.startsWith('tel:');

            if (isInternal) {
                e.preventDefault();
                document.body.classList.add('page-fade-out');

                // Navigate after fade out completes
                setTimeout(() => {
                    window.location.href = href;
                }, 350); // Matches CSS transition duration
            }
        });
    });

    // Note: Audio cannot autoplay without interaction. 
    // It will start when the user interacts with the page (e.g., clicking event cards).

    // --- CHRONOLOGICAL EVENT SORTING ---
    const sortTimelineEvents = () => {
        const dayContainer = document.querySelector('.day-container');
        if (!dayContainer) return;

        const eventNodes = Array.from(dayContainer.querySelectorAll('.event-node'));
        if (eventNodes.length === 0) return;

        const parseTime = (timeStr) => {
            if (!timeStr) return 9999; // Late sorting for unspecified times
            const [time, modifier] = timeStr.split(' ');
            let [hours, minutes] = time.split(':').map(Number);
            if (modifier === 'PM' && hours !== 12) hours += 12;
            if (modifier === 'AM' && hours === 12) hours = 0;
            return hours * 60 + (minutes || 0);
        };

        eventNodes.sort((a, b) => {
            const timeA = parseTime(a.querySelector('.event-time')?.textContent.trim());
            const timeB = parseTime(b.querySelector('.event-time')?.textContent.trim());
            return timeA - timeB;
        });

        // Re-append in sorted order and reflow layout
        eventNodes.forEach((node, index) => {
            dayContainer.appendChild(node);

            // Preserve center nodes specially (like Day 3 finale)
            if (node.classList.contains('center')) return;

            // Zig-zag reflow (Left, Right, Left, Right...)
            node.classList.remove('left', 'right');
            if (index % 2 === 0) {
                node.classList.add('left');
            } else {
                node.classList.add('right');
            }
        });
    };
    sortTimelineEvents();
});

// --- FAIL-SAFE EVENT CARD & MODAL SYSTEM ---
document.addEventListener('click', (e) => {
    const card = e.target.closest('.event-card');
    const closeBtn = e.target.closest('.modal-close');
    const overlay = e.target.classList.contains('modal-overlay') ? e.target : null;

    // 1. OPEN MODAL LOGIC
    if (card) {
        const eventId = card.getAttribute('data-event-id');
        if (!eventId) return;

        const targetModal = document.querySelector(`.modal-overlay[data-event-id="${eventId}"]`);
        if (targetModal) {
            // Remove active from any other card/modal first (safety)
            document.querySelectorAll('.event-card.active, .modal-overlay.open').forEach(el => {
                el.classList.remove('active', 'open');
            });

            // Activate new card and modal
            card.classList.add('active');
            targetModal.classList.add('open');
            document.body.classList.add('modal-open');

            // Duck Audio
            if (window.audioManager) {
                window.audioManager.duck();
            }
        }
    }

    // 2. CLOSE MODAL LOGIC
    if (closeBtn || overlay) {
        document.querySelectorAll('.modal-overlay.open, .event-card.active').forEach(el => {
            el.classList.remove('active', 'open');
        });
        document.body.classList.remove('modal-open');

        // Unduck Audio
        if (window.audioManager) {
            window.audioManager.unduck();
        }
    }
});
