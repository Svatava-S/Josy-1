document.addEventListener("DOMContentLoaded", () => {
    const enterBtn = document.getElementById('enter-btn');
    const introScreen = document.getElementById('intro-screen');
    const letterContainer = document.getElementById('letter-container');
    const scrollPrompt = document.getElementById('scroll-prompt');

    // 1. Handle the Entry Sequence
    enterBtn.addEventListener('click', () => {
        // Fade out the intro screen
        introScreen.classList.add('fade-out');
        
        // Wait for fade out, then unlock the letter
        setTimeout(() => {
            introScreen.style.display = 'none';
            letterContainer.classList.remove('hidden');
            
            // Allow scrolling on body once letter is shown
            document.body.style.overflowY = 'auto'; 
            
            // Trigger a reflow to ensure the CSS transition works
            void letterContainer.offsetWidth; 
            letterContainer.classList.add('visible');
            
            initCanvas(); // Start ambient background
        }, 2000); // Matches the CSS transition time
    });

    // 2. Intersection Observer for Scroll Reveals
    const revealOptions = {
        root: null,
        rootMargin: "0px",
        threshold: 0.2 // Reduced threshold for smoother entry on mobile
    };

    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Hide the scroll prompt once they reach the first block
                if (scrollPrompt && !scrollPrompt.classList.contains('fade-out')) {
                    scrollPrompt.classList.add('fade-out');
                }
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
    
    document.querySelectorAll('.reveal-block').forEach(block => {
        revealObserver.observe(block);
    });

    // 3. Ambient Canvas Effect (Subtle, slow-moving soft pink particles)
    function initCanvas() {
        const canvas = document.getElementById('ambient-canvas');
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 2 + 0.5; // Slightly larger for softness
                this.speedY = Math.random() * 0.2 + 0.05; // Very slow drift upward
                this.opacity = Math.random() * 0.4 + 0.1; // Softer opacity
            }
            update() {
                this.y -= this.speedY;
                // Gently re-spools particles to the bottom when they leave the top
                if (this.y < 0) {
                    this.y = height;
                    this.x = Math.random() * width;
                }
            }
            draw() {
                // UPDATED COLOR: Very soft pale pink
                ctx.fillStyle = `rgba(235, 210, 215, ${this.opacity})`; 
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Create particles (slightly fewer for a gentler feel)
        for (let i = 0; i < 40; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animate);
        }

        animate();
    }
});