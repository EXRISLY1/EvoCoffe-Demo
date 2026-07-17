document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- 1. Lenis Smooth Scroll ---
    const lenis = new Lenis({
        duration: 1.5, // Even slower and more luxurious
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
    });
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0, 0);

    // --- 2. Elegant Preloader Sequence ---
    lenis.stop();
    document.body.style.overflow = "hidden";
    
    // Split text for preloader
    const preloaderText = document.querySelector(".preloader-text");
    if(preloaderText) {
        const text = preloaderText.innerText;
        preloaderText.innerHTML = "";
        text.split("").forEach(char => {
            const span = document.createElement("span");
            span.innerText = char;
            span.style.display = "inline-block";
            span.style.opacity = "0";
            span.style.transform = "translateY(20px)";
            preloaderText.appendChild(span);
        });
    }

    const preloaderTL = gsap.timeline({
        onComplete: () => {
            lenis.start();
            document.body.style.overflow = "";
            document.querySelector('.preloader').style.display = "none";
            initPageAnimations();
        }
    });

    preloaderTL
        .to(".preloader-text span", { opacity: 1, y: 0, duration: 1, stagger: 0.05, ease: "power4.out", delay: 0.2 })
        .to(".preloader-line", { width: "100%", duration: 1, ease: "power2.inOut" }, "-=0.5")
        .to(".preloader", { y: "-100%", duration: 1.2, ease: "power4.inOut", delay: 0.8 });

    // --- 3. Main Page Animations ---
    function initPageAnimations() {
        // Split text initialization
        document.querySelectorAll(".split-text").forEach(el => {
            if(el.classList.contains('preloader-text')) return;
            const words = el.innerText.split(" ");
            el.innerHTML = "";
            words.forEach(word => {
                const wrap = document.createElement("span");
                wrap.style.display = "inline-block";
                wrap.style.overflow = "hidden";
                wrap.style.marginRight = "10px";
                const inner = document.createElement("span");
                inner.innerText = word;
                inner.classList.add("split-char");
                wrap.appendChild(inner);
                el.appendChild(wrap);
            });
            
            gsap.to(el.querySelectorAll(".split-char"), {
                y: "0%", opacity: 1, duration: 1.5, stagger: 0.05, ease: "power4.out",
                scrollTrigger: { trigger: el, start: "top 90%" }
            });
        });

        // Fade up elements
        gsap.utils.toArray(".fade-up").forEach(el => {
            gsap.to(el, {
                y: 0, opacity: 1, duration: 1.2, ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 85%" }
            });
        });

        // Image Reveal (Masonry Gallery)
        gsap.utils.toArray(".img-reveal").forEach(el => {
            gsap.to(el, {
                clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "power4.inOut",
                scrollTrigger: { trigger: el, start: "top 85%" }
            });
        });

        // Parallax Effects
        gsap.utils.toArray(".parallax-bg").forEach(bg => {
            gsap.to(bg, {
                yPercent: 30, ease: "none",
                scrollTrigger: { trigger: bg.parentElement, start: "top bottom", end: "bottom top", scrub: true }
            });
        });

        gsap.utils.toArray(".parallax-img").forEach(img => {
            gsap.to(img, {
                yPercent: -20, ease: "none",
                scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
            });
        });

        // Animated Counters
        document.querySelectorAll(".counter").forEach(counter => {
            ScrollTrigger.create({
                trigger: counter,
                start: "top 85%",
                once: true,
                onEnter: () => {
                    const target = parseFloat(counter.getAttribute("data-target"));
                    const isDecimal = counter.getAttribute("data-decimal") === "true";
                    gsap.to(counter, {
                        innerHTML: target,
                        duration: 3,
                        ease: "power2.out",
                        snap: isDecimal ? { innerHTML: 0.1 } : { innerHTML: 1 },
                        onUpdate: function() {
                            counter.innerHTML = isDecimal ? Number(this.targets()[0].innerHTML).toFixed(1) : Math.round(this.targets()[0].innerHTML);
                        }
                    });
                }
            });
        });
    }

    // --- 4. Custom Cursor & Magnetic Interactions ---
    if (window.innerWidth > 768) {
        const dot = document.querySelector(".cursor-dot");
        const outline = document.querySelector(".cursor-outline");

        window.addEventListener("mousemove", (e) => {
            gsap.to(dot, { x: e.clientX, y: e.clientY, duration: 0.1 });
            gsap.to(outline, { x: e.clientX, y: e.clientY, duration: 0.4, ease: "power3.out" });
        });

        const hoverElements = document.querySelectorAll("a, button, .magnetic-btn, .menu-card, .feat-card, .masonry-item, .review-glass-card");
        hoverElements.forEach(el => {
            el.addEventListener("mouseenter", () => outline.classList.add("cursor-hover"));
            el.addEventListener("mouseleave", () => outline.classList.remove("cursor-hover"));
        });

        document.querySelectorAll(".magnetic-btn").forEach(btn => {
            btn.addEventListener("mousemove", (e) => {
                const rect = btn.getBoundingClientRect();
                const h = rect.width / 2;
                gsap.to(btn, { x: (e.clientX - rect.left - h) * 0.4, y: (e.clientY - rect.top - h) * 0.4, duration: 0.4 });
            });
            btn.addEventListener("mouseleave", () => {
                gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
            });
        });
    }

    // --- 5. Navbar & Mobile Menu ---
    const navbar = document.querySelector(".navbar");
    window.addEventListener("scroll", () => {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
    });

    const menuToggle = document.querySelector(".menu-toggle");
    const mobileMenu = document.querySelector(".mobile-menu");
    const closeMenu = document.querySelector(".mobile-menu-close");
    const mobileLinks = document.querySelectorAll(".mobile-nav-links a");

    if(menuToggle && mobileMenu) {
        menuToggle.addEventListener("click", () => gsap.to(mobileMenu, { y: 0, duration: 0.8, ease: "power4.out" }));
        const hideMenu = () => gsap.to(mobileMenu, { y: "-100%", duration: 0.8, ease: "power4.in" });
        closeMenu.addEventListener("click", hideMenu);
        mobileLinks.forEach(link => link.addEventListener("click", hideMenu));
    }
});
