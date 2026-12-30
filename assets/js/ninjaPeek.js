(() => {
    const canvas = document.querySelector('.navNinja');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let timer, frame, lastPosition = -1;
    const clear = () => {
        ctx.setTransform(3, 0, 0, 3, 0, 0);
        ctx.clearRect(0, 0, 48, 34);
    };
    const line = (points, width = 2.3) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.strokeStyle = '#161413';
        ctx.lineWidth = width;
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.stroke();
    };
    function draw(reveal, lean) {
        clear();
        ctx.save();
        ctx.translate(24, -30 + reveal * 30);
        // A tiny upside-down ninja hanging onto the top edge of the screen.
        line([[0, -7], [lean, 8], [lean, 17]], 3);
        line([[lean, 6], [-10, 10], [-13, 1]]);
        line([[lean, 6], [10, 10], [13, 1]]);
        ctx.beginPath(); ctx.arc(lean, 23, 5.8, 0, Math.PI * 2);
        ctx.fillStyle = '#161413'; ctx.fill();
        ctx.restore();
    }
    const ease = t => t * t * (3 - 2 * t);
    function schedule(delay = 10000 + Math.random() * 15000) {
        if (document.hidden || motion.matches) return;
        timer = setTimeout(() => {
            // Pick a new horizontal position for each appearance, including on phones.
            let position = Math.random() * 80 + 10;
            if (Math.abs(position - lastPosition) < 12) position = ((position - 10 + 40) % 80) + 10;
            lastPosition = position;
            canvas.style.right = `clamp(12px, ${position}%, calc(100% - 60px))`;
            const started = performance.now();
            function tick(now) {
                const t = (now - started) / 1000;
                const reveal = t < .35 ? ease(t / .35) : t > 1.8 ? 1 - ease(Math.min(1, (t - 1.8) / .35)) : 1;
                const lean = t > .35 && t < 1.8 ? Math.sin((t - .35) * Math.PI * 2 / 1.45) * 4 : 0;
                draw(reveal, lean);
                if (t < 2.15) frame = requestAnimationFrame(tick);
                else { clear(); schedule(); }
            }
            frame = requestAnimationFrame(tick);
        }, delay);
    }
    function reset() {
        clearTimeout(timer); cancelAnimationFrame(frame); clear();
        schedule(5000 + Math.random() * 3000);
    }
    document.addEventListener('visibilitychange', reset);
    motion.addEventListener('change', reset);
    reset();
})();
