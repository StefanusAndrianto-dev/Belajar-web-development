document.addEventListener("DOMContentLoaded", () => {
    // --- DYNAMIC STYLES ---
    const style = document.createElement('style');
    style.innerHTML = `
        /* Scroll Reveal Utility */
        .reveal {
            opacity: 0;
            transform: translateY(40px);
            transition: opacity 0.8s ease-out, transform 0.8s ease-out;
        }
        .reveal.active {
            opacity: 1;
            transform: translateY(0);
        }

        /* Custom Cursor */
        body {
            cursor: none; 
        }
        a, button, img {
            cursor: none;
        }
        
        .custom-cursor-dot,
        .custom-cursor-outline {
            position: fixed;
            top: 0;
            left: 0;
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transform: translate(-50%, -50%);
        }
        .custom-cursor-dot {
            width: 8px;
            height: 8px;
            background-color: #007bff;
            transition: transform 0.2s ease-out;
        }
        .custom-cursor-outline {
            width: 40px;
            height: 40px;
            border: 2px solid rgba(0, 123, 255, 0.5);
            transition: width 0.2s, height 0.2s, background-color 0.2s, transform 0.1s;
        }
        .custom-cursor-outline.hover {
            width: 60px;
            height: 60px;
            background-color: rgba(0, 123, 255, 0.1);
            border-color: rgba(0, 123, 255, 0.8);
        }

        /* Scroll Progress Bar */
        #progress-bar {
            position: fixed;
            top: 0;
            left: 0;
            height: 5px;
            background: linear-gradient(90deg, #007bff, #00d2ff);
            width: 0%;
            z-index: 10000;
            transition: width 0.1s;
            box-shadow: 0 2px 10px rgba(0, 210, 255, 0.5);
        }

        /* Click Sparkles */
        .sparkle {
            position: absolute;
            width: 6px;
            height: 6px;
            background-color: #ffd700;
            border-radius: 50%;
            pointer-events: none;
            animation: explode 0.6s ease-out forwards;
            z-index: 9998;
            box-shadow: 0 0 10px #ffd700;
        }
        @keyframes explode {
            0% { transform: scale(1) translate(0, 0); opacity: 1; }
            100% { transform: scale(0) translate(var(--dx), var(--dy)); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // --- 1. SCROLL REVEAL ANIMATION ---
    const revealElements = document.querySelectorAll('section, h2, aside, footer');
    revealElements.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach(el => observer.observe(el));

    // --- 2. CUSTOM CURSOR ---
    const cursorDot = document.createElement('div');
    cursorDot.classList.add('custom-cursor-dot');
    document.body.appendChild(cursorDot);

    const cursorOutline = document.createElement('div');
    cursorOutline.classList.add('custom-cursor-outline');
    document.body.appendChild(cursorOutline);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let outlineX = mouseX;
    let outlineY = mouseY;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        // Dot follows instantly
        cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    // Outline follows with a slight delay using requestAnimationFrame
    function animateCursor() {
        let dx = mouseX - outlineX;
        let dy = mouseY - outlineY;
        outlineX += dx * 0.15;
        outlineY += dy * 0.15;

        cursorOutline.style.transform = `translate(${outlineX}px, ${outlineY}px)`;
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Make cursor react to interactive elements
    const interactiveElements = document.querySelectorAll('a, button, img');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.classList.add('hover');
            cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) scale(1.5)`;
        });
        el.addEventListener('mouseleave', () => {
            cursorOutline.classList.remove('hover');
            cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) scale(1)`;
        });
    });

    // --- 3. SCROLL PROGRESS BAR ---
    const progressBar = document.createElement('div');
    progressBar.id = 'progress-bar';
    document.body.appendChild(progressBar);

    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercent = (scrollTop / scrollHeight) * 100;
        progressBar.style.width = scrollPercent + '%';
    });

    // --- 4. CLICK SPARKLES ---
    window.addEventListener('click', (e) => {
        // Don't spawn sparkles if clicking on a link directly (optional, but looks cool anyway)
        createSparkles(e.pageX, e.pageY);
    });

    function createSparkles(x, y) {
        const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4'];

        for (let i = 0; i < 12; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');

            // Randomly select a color
            const color = colors[Math.floor(Math.random() * colors.length)];
            sparkle.style.backgroundColor = color;
            sparkle.style.boxShadow = `0 0 10px ${color}`;

            // Set position
            sparkle.style.left = x + 'px';
            sparkle.style.top = y + 'px';

            // Random trajectory
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 60 + 20; // explode outwards
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            sparkle.style.setProperty('--dx', `${dx}px`);
            sparkle.style.setProperty('--dy', `${dy}px`);

            document.body.appendChild(sparkle);

            // Remove after animation completes
            setTimeout(() => {
                sparkle.remove();
            }, 600);
        }
    }
});
