$(document).ready(function() {
    $('a.abstract').click(function() {
        $(this).parent().parent().find(".abstract.hidden").toggleClass('open');
    });
    $('a.bibtex').click(function() {
        $(this).parent().parent().find(".bibtex.hidden").toggleClass('open');
    });
    $('.navbar-nav').find('a').removeClass('waves-effect waves-light');
});

const headings = document.querySelectorAll('h2[id],h3[id]');
for (const heading of headings) {
    if (heading.closest('.banner-overlay, .glow-box') || heading.querySelector('.heading-anchor')) {
        continue;
    }
    const isPhotoSection = Boolean(heading.closest('.photo-section'));
    const linkIcon = document.createElement('a');
    linkIcon.className = 'heading-anchor';
    if (isPhotoSection) {
        const sharePath = `/photography/${heading.id}/`;
        linkIcon.setAttribute('href', sharePath);
        linkIcon.setAttribute('aria-label', 'Copy shareable link with preview');
        linkIcon.setAttribute('title', 'Copy shareable link');
        linkIcon.textContent = '#';
        linkIcon.addEventListener('click', (e) => {
            e.preventDefault();
            const shareUrl = `${window.location.origin}${sharePath}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
            }
            history.replaceState(null, '', `#${heading.id}`);
            linkIcon.textContent = 'Copied!';
            linkIcon.classList.add('is-copied');
            setTimeout(() => {
                linkIcon.textContent = '#';
                linkIcon.classList.remove('is-copied');
            }, 1800);
        });
    } else {
        linkIcon.setAttribute('href', `#${heading.id}`);
        linkIcon.setAttribute('aria-label', 'Link to section');
        linkIcon.textContent = '#';
    }
    heading.appendChild(linkIcon);
}



async function renderPDF(viewer, url) {
    // Load the PDF document
    const pdf = await pdfjsLib.getDocument(url).promise;

    // Get device pixel ratio
    const devicePixelRatio = window.devicePixelRatio || 1;

    // Iterate through all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        // Create a container for each page
        const pageContainer = document.createElement('div');
        pageContainer.className = 'pdf-page';
        pageContainer.style.position = 'relative'; // Ensure the container is relative
        viewer.appendChild(pageContainer);

        // Create a canvas for rendering
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        pageContainer.appendChild(canvas);

        // Calculate scale based on container width
        const viewport = page.getViewport({ scale: 1 });
        const scale = viewer.clientWidth / viewport.width; // Fit width of the container
        const scaledViewport = page.getViewport({ scale: scale });

        // Set canvas size for high-resolution rendering
        canvas.width = scaledViewport.width * devicePixelRatio;
        canvas.height = scaledViewport.height * devicePixelRatio;

        // Style canvas to match the container dimensions
        canvas.style.width = `${scaledViewport.width}px`;
        canvas.style.height = `${scaledViewport.height}px`;

        // Render the page with high resolution
        const renderContext = {
            canvasContext: context,
            viewport: scaledViewport,
            transform: [devicePixelRatio, 0, 0, devicePixelRatio, 0, 0],
        };

        await page.render(renderContext).promise;

        // Get annotations (links)
        const annotations = await page.getAnnotations();

        // Overlay links on the current page
        annotations.forEach((annotation) => {
            if (annotation.subtype === 'Link' && annotation.url) {
                const link = document.createElement('a');
                let targetUrl = annotation.url;
                // Rewrite outdated links embedded in the CV PDF
                if (targetUrl.startsWith('http://localhost:4000/projects/daydreamer')) {
                    targetUrl = '/daydreamer/';
                } else if (/^https?:\/\/github\.com\/alescontrela(\/|$)/i.test(targetUrl)) {
                    targetUrl = targetUrl.replace(/^https?:\/\/github\.com\/alescontrela/i, 'https://github.com/escontra');
                }
                link.href = targetUrl;
                link.target = '_blank'; // Open in a new tab
                link.rel = 'noopener noreferrer';
                link.style.position = 'absolute';
        
                // Calculate link position
                const PADDING = 1;
                const [x1, y1, x2, y2] = annotation.rect;
                const left = x1 * scale - PADDING;
                const top = (viewport.height - y2) * scale - PADDING;
                const width = (x2 - x1) * scale + 2 * PADDING;
                const height = (y2 - y1) * scale + 2 * PADDING;

                link.style.left = `${left}px`;
                link.style.top = `${top}px`;
                link.style.width = `${width}px`;
                link.style.height = `${height}px`;
        
                // Add a border for the rectangle
                link.style.border = '1px solid rgba(79, 70, 229, 0.65)';
                link.style.backgroundColor = 'rgba(79, 70, 229, 0.10)';
                link.style.borderRadius = '2px';
                link.style.boxSizing = 'border-box';
                link.style.zIndex = '10';

                // Append the link to the current page container
                pageContainer.appendChild(link);
            }
        });
        
    }

    // Add auto-scroll functionality
    let scrollDirection = 1; // 1 for down, -1 for up
    const scrollSpeed = 1.5; // Pixels per interval
    const intervalTime = 30; // Interval time in milliseconds
    let autoScrollInterval;

    function startAutoScroll() {
        autoScrollInterval = setInterval(() => {
            viewer.scrollTop += scrollSpeed * scrollDirection;

            // Reverse direction if reaching the top or bottom
            if (viewer.scrollTop + viewer.clientHeight >= viewer.scrollHeight) {
                scrollDirection = -1;
            } else if (viewer.scrollTop <= 0) {
                scrollDirection = 1;
            }
        }, intervalTime);
    }

    function stopAutoScroll() {
        clearInterval(autoScrollInterval);
    }

    // Start auto-scroll
    startAutoScroll();

    // Stop auto-scroll on user interaction
    viewer.addEventListener('mousemove', stopAutoScroll);
    viewer.addEventListener('wheel', stopAutoScroll, { passive: true });
    viewer.addEventListener('click', stopAutoScroll);
    viewer.addEventListener('keydown', stopAutoScroll);
    viewer.addEventListener('keyup', stopAutoScroll);

    // Detect touch and scroll events for mobile
    viewer.addEventListener('touchstart', stopAutoScroll);
    viewer.addEventListener('touchmove', stopAutoScroll);
    viewer.addEventListener('touchend', stopAutoScroll);
}



document.addEventListener("DOMContentLoaded", function () {
    const viewer = document.getElementById('pdf-viewer');
    if (viewer) {
        const pdfjsLib = window['pdfjs-dist/build/pdf'];
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        renderPDF(viewer, '/assets/pdf/aescontrela_cv.pdf');
    }
});


function initializeHlsVideo(videoId, videoUrl) {
    document.addEventListener('DOMContentLoaded', function () {
        const video = document.getElementById(videoId);
        if (video) {
            // console.log('Loading video for ID:', videoId, 'from URL:', videoUrl);
            if (Hls.isSupported()) {
                const hls = new Hls();
                hls.loadSource(videoUrl);
                hls.attachMedia(video);
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                // Fallback for Safari and other browsers with native HLS support
                video.src = videoUrl;
            } else {
                console.error('HLS is not supported in this browser.');
            }
        } 
    });
}

initializeHlsVideo('sf-downtown-timelapse', 'https://customer-6oi7pn4r8flcv44j.cloudflarestream.com/03ead00ff2152e3e8ca365fcd75752dc/manifest/video.m3u8');
initializeHlsVideo('tsuchinshan-atlas', 'https://customer-6oi7pn4r8flcv44j.cloudflarestream.com/363e9bc48a8d7845c4e4c4718a84e6bc/manifest/video.m3u8');
initializeHlsVideo('milky-way-point-arena', 'https://customer-6oi7pn4r8flcv44j.cloudflarestream.com/e9a2902833dbb704963d3c8a3e8c0621/manifest/video.m3u8');

document.addEventListener("DOMContentLoaded", function () {
    const egg = document.getElementById('viper-easter-egg');
    if (egg) {
        console.log(`
             ____
            / . .\\
Hi.         \\  ---<
             \\  /
   __________/ /
-=:___________/
`);
    }

    initPhotoCarousels();
});

function initPhotoCarousels() {
    const carousels = document.querySelectorAll('[data-photo-carousel]');
    if (!carousels.length) return;

    const PREV_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>';
    const NEXT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>';
    const FS_ENTER_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>';
    const FS_EXIT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>';

    const scheduleIdle = window.requestIdleCallback
        ? (cb) => window.requestIdleCallback(cb, { timeout: 1500 })
        : (cb) => setTimeout(cb, 200);

    carousels.forEach((carousel) => {
        const track = carousel.querySelector('.photo-carousel-track');
        const slides = Array.from(carousel.querySelectorAll('.photo-carousel-slide'));
        const images = slides.map((s) => s.querySelector('img'));
        if (!track || !slides.length) return;

        let currentIndex = 0;
        let isFullscreen = false;
        let scrollLockTimer = 0;
        let isProgrammaticScroll = false;

        // Build Prev / Next / Fullscreen controls & dots
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'photo-carousel-btn photo-carousel-prev';
        prevBtn.setAttribute('aria-label', 'Previous photo');
        prevBtn.innerHTML = PREV_ICON;

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'photo-carousel-btn photo-carousel-next';
        nextBtn.setAttribute('aria-label', 'Next photo');
        nextBtn.innerHTML = NEXT_ICON;

        const fsBtn = document.createElement('button');
        fsBtn.type = 'button';
        fsBtn.className = 'photo-carousel-btn photo-carousel-fullscreen';
        fsBtn.setAttribute('aria-label', 'View fullscreen');
        fsBtn.innerHTML = FS_ENTER_ICON;

        const counterEl = document.createElement('div');
        counterEl.className = 'photo-carousel-counter';
        counterEl.setAttribute('aria-live', 'polite');
        counterEl.textContent = `1 / ${slides.length}`;

        const dotsWrap = document.createElement('div');
        dotsWrap.className = 'photo-carousel-dots';
        dotsWrap.setAttribute('role', 'tablist');

        const dots = slides.map((_, idx) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'photo-carousel-dot' + (idx === 0 ? ' is-active' : '');
            dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
            dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
            dot.addEventListener('click', () => goTo(idx));
            dotsWrap.appendChild(dot);
            return dot;
        });

        carousel.appendChild(prevBtn);
        carousel.appendChild(nextBtn);
        carousel.appendChild(fsBtn);
        carousel.appendChild(counterEl);
        carousel.appendChild(dotsWrap);

        function loadSlide(idx, highPriority) {
            const normalized = ((idx % slides.length) + slides.length) % slides.length;
            const img = images[normalized];
            if (!img || img.dataset.loadingStarted) return;
            img.dataset.loadingStarted = '1';
            if (highPriority) {
                img.setAttribute('fetchpriority', 'high');
            }
            const markLoaded = () => {
                if (typeof img.decode === 'function') {
                    img.decode().catch(() => {}).finally(() => img.classList.add('is-loaded'));
                } else {
                    img.classList.add('is-loaded');
                }
            };
            if (img.getAttribute('src')) {
                if (img.complete && img.naturalWidth > 0) {
                    markLoaded();
                } else {
                    img.addEventListener('load', markLoaded, { once: true });
                    img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
                }
                return;
            }
            const src = img.dataset.src;
            if (!src) {
                img.classList.add('is-loaded');
                return;
            }
            img.addEventListener('load', markLoaded, { once: true });
            img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
            img.src = src;
            if (img.complete && img.naturalWidth > 0) {
                markLoaded();
            }
        }

        function preloadAround(idx) {
            loadSlide(idx, true);
            loadSlide(idx + 1, false);
            loadSlide(idx + 2, false);
            loadSlide(idx - 1, false);
        }

        function setActiveDot(idx) {
            if (idx === currentIndex) return;
            currentIndex = idx;
            counterEl.textContent = `${idx + 1} / ${slides.length}`;
            dots.forEach((dot, i) => {
                const active = i === idx;
                dot.classList.toggle('is-active', active);
                dot.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            preloadAround(idx);
        }

        function goTo(idx, instant) {
            const prevIndex = currentIndex;
            const target = ((idx % slides.length) + slides.length) % slides.length;
            const isWrapJump = Math.abs(target - prevIndex) > 1 && (prevIndex === 0 || prevIndex === slides.length - 1);
            const useInstant = Boolean(instant || isWrapJump);
            preloadAround(target);
            setActiveDot(target);
            if (useInstant) {
                isProgrammaticScroll = false;
                clearTimeout(scrollLockTimer);
                track.scrollLeft = target * track.clientWidth;
            } else {
                isProgrammaticScroll = true;
                clearTimeout(scrollLockTimer);
                scrollLockTimer = setTimeout(() => {
                    isProgrammaticScroll = false;
                }, 600);
                track.scrollTo({
                    left: target * track.clientWidth,
                    behavior: 'smooth',
                });
            }
        }

        prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
        nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

        function setFullscreen(enabled) {
            if (isFullscreen === enabled) return;
            isFullscreen = enabled;
            carousel.classList.toggle('is-fullscreen', enabled);
            document.documentElement.classList.toggle('photo-carousel-fullscreen-open', enabled);
            document.body.classList.toggle('photo-carousel-fullscreen-open', enabled);
            fsBtn.innerHTML = enabled ? FS_EXIT_ICON : FS_ENTER_ICON;
            fsBtn.setAttribute('aria-label', enabled ? 'Exit fullscreen' : 'View fullscreen');
            requestAnimationFrame(() => goTo(currentIndex, true));
        }

        fsBtn.addEventListener('click', () => setFullscreen(!isFullscreen));

        // Keyboard navigation when focused or in fullscreen
        track.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                goTo(currentIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goTo(currentIndex - 1);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!isFullscreen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                setFullscreen(false);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goTo(currentIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goTo(currentIndex - 1);
            }
        });

        // Sync active dot smoothly on native scroll
        let scrollRaf = 0;
        track.addEventListener('scroll', () => {
            if (isProgrammaticScroll || scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = 0;
                if (isProgrammaticScroll) return;
                const width = track.clientWidth;
                if (width > 0) {
                    const idx = Math.round(track.scrollLeft / width);
                    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
                    setActiveDot(clamped);
                }
            });
        }, { passive: true });

        track.addEventListener('scrollend', () => {
            isProgrammaticScroll = false;
            clearTimeout(scrollLockTimer);
        }, { passive: true });

        // Lightweight mouse drag-to-swipe (leaves touch & trackpad 100% native)
        let mouseDown = false;
        let dragStartX = 0;
        let dragStartScroll = 0;

        track.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            mouseDown = true;
            dragStartX = e.clientX;
            dragStartScroll = track.scrollLeft;
            track.classList.add('is-dragging');
            track.setPointerCapture(e.pointerId);
        });

        track.addEventListener('pointermove', (e) => {
            if (!mouseDown) return;
            const dx = e.clientX - dragStartX;
            track.scrollLeft = dragStartScroll - dx;
        });

        function finishMouseDrag(e) {
            if (!mouseDown) return;
            mouseDown = false;
            track.classList.remove('is-dragging');
            const dx = e.clientX - dragStartX;
            const threshold = Math.min(80, track.clientWidth * 0.15);
            let target = currentIndex;
            if (dx < -threshold && currentIndex < slides.length - 1) {
                target = currentIndex + 1;
            } else if (dx > threshold && currentIndex > 0) {
                target = currentIndex - 1;
            } else if (track.clientWidth > 0) {
                target = Math.round(track.scrollLeft / track.clientWidth);
            }
            goTo(target);
        }

        track.addEventListener('pointerup', finishMouseDrag);
        track.addEventListener('pointercancel', finishMouseDrag);

        window.addEventListener('resize', () => {
            goTo(currentIndex, true);
        });

        // Priority-load initial + neighbor slides immediately, then warm the rest when idle
        preloadAround(0);

        let bgIndex = 0;
        function preloadNextIdle() {
            while (bgIndex < slides.length && images[bgIndex] && images[bgIndex].dataset.loadingStarted) {
                bgIndex++;
            }
            if (bgIndex >= slides.length) return;
            loadSlide(bgIndex, false);
            bgIndex++;
            scheduleIdle(preloadNextIdle);
        }

        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver((entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    io.disconnect();
                    scheduleIdle(preloadNextIdle);
                }
            }, { rootMargin: '200px' });
            io.observe(carousel);
        } else {
            scheduleIdle(preloadNextIdle);
        }
    });
}