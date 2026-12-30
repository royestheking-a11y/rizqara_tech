// The moving light in the greetings: fireworks, petals, confetti, and the sparks when a greeting goes away.
type Spark = { x: number; y: number; vx: number; vy: number; life: number; age: number; size: number; colour: string; drag: number; pull: number; twinkle?: boolean };
type Rocket = { x: number; y: number; vy: number; top: number; style: number };
type Flake = { x: number; y: number; vy: number; sway: number; phase: number; turn: number; spin: number; size: number; colour: string };

const TAU = Math.PI * 2;
const between = (low: number, high: number) => low + Math.random() * (high - low);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const lights = [['#ffd27a', '#fff3d6'], ['#ff9d8c', '#ffe3dc'], ['#ff6f7d', '#ffd1d5'], ['#ffe9b0', '#ffffff'], ['#f7a8c4', '#fff0f6']];

/** Fits the canvas to its box on sharp screens and calls `frame` until the returned function is used. */
function run(canvas: HTMLCanvasElement, frame: (pen: CanvasRenderingContext2D, width: number, height: number, step: number, time: number) => void) {
    const pen = canvas.getContext('2d');
    if (!pen) return () => {};
    let width = 0, height = 0, handle = 0, before = 0, time = 0;
    const fit = () => {
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth; height = canvas.clientHeight;
        canvas.width = width * scale; canvas.height = height * scale;
        pen.setTransform(scale, 0, 0, scale, 0, 0);
    };
    fit();
    const watch = new ResizeObserver(fit); watch.observe(canvas);
    const loop = (now: number) => {
        // A hidden tab stops this loop; the cap keeps things from jumping when it comes back.
        const step = Math.min(before ? (now - before) / 1000 : 0, .04);
        before = now; time += step;
        frame(pen, width, height, step, time);
        handle = requestAnimationFrame(loop);
    };
    handle = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(handle); watch.disconnect(); };
}

function moveSparks(pen: CanvasRenderingContext2D, sparks: Spark[], step: number) {
    pen.lineCap = 'round';
    for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        spark.age += step;
        if (spark.age >= spark.life) { sparks.splice(i, 1); continue; }
        const [x, y] = [spark.x, spark.y], slow = Math.pow(spark.drag, step * 60);
        spark.vx *= slow; spark.vy = spark.vy * slow + spark.pull * step;
        spark.x += spark.vx * step; spark.y += spark.vy * step;
        const left = 1 - spark.age / spark.life;
        pen.globalAlpha = Math.min(1, left * 1.5) * (spark.twinkle && left < .5 ? between(.25, 1) : 1);
        pen.strokeStyle = spark.colour; pen.lineWidth = spark.size * (.45 + left * .55);
        pen.beginPath(); pen.moveTo(x, y); pen.lineTo(spark.x + .01, spark.y); pen.stroke();
    }
    pen.globalAlpha = 1;
}

export function fireworks(canvas: HTMLCanvasElement) {
    const sparks: Spark[] = [], rockets: Rocket[] = [];
    const flashes: { x: number; y: number; age: number; reach: number; colour: string }[] = [];
    let next = .15, count = 0;
    const burst = (x: number, y: number, style: number, reach: number) => {
        const [main, pale] = pick(lights), amount = style === 1 ? 54 : style === 2 ? 74 : 92;
        for (let i = 0; i < amount; i++) {
            const angle = i / amount * TAU + between(-.04, .04);
            // A round shell, a thin ring, or a gold willow that hangs and falls.
            const speed = reach * (style === 1 ? between(.94, 1.02) : Math.sqrt(Math.random()) * 1.08);
            sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: style === 2 ? between(1.7, 2.6) : between(1, 1.75), size: style === 2 ? 1.7 : between(1.7, 2.7),
                colour: style === 2 ? pick(['#ffd27a', '#ffe6b0']) : Math.random() < .3 ? pale : main, drag: style === 2 ? .958 : .95, pull: style === 2 ? 62 : 38, twinkle: style !== 1 });
        }
        flashes.push({ x, y, age: 0, reach: reach * .55, colour: main });
    };
    return run(canvas, (pen, width, height, step, time) => {
        // Old light fades out instead of being wiped, which leaves soft trails.
        pen.globalCompositeOperation = 'destination-out'; pen.fillStyle = `rgba(0,0,0,${1 - Math.pow(.86, step * 60)})`; pen.fillRect(0, 0, width, height);
        pen.globalCompositeOperation = 'lighter';
        if (time > next) {
            const side = count % 2 ? between(.62, .92) : between(.08, .38);
            rockets.push({ x: width * (count % 5 === 4 ? between(.4, .6) : side), y: height * .92, vy: -height * between(1.05, 1.25), top: height * between(.14, .4), style: count % 3 });
            next = time + (count < 3 ? .36 : between(.42, .78)); count++;
        }
        for (let i = rockets.length - 1; i >= 0; i--) {
            const rocket = rockets[i];
            rocket.y += rocket.vy * step; rocket.vy *= Math.pow(.988, step * 60);
            sparks.push({ x: rocket.x + between(-1, 1), y: rocket.y, vx: between(-7, 7), vy: between(15, 50), age: 0, life: between(.25, .5), size: 1.5, colour: '#ffdca0', drag: .96, pull: 30 });
            if (rocket.y <= rocket.top || rocket.vy > -height * .2) { burst(rocket.x, rocket.y, rocket.style, Math.min(width * .62, height) * between(.75, 1)); rockets.splice(i, 1); }
        }
        // Each burst lights the sky softly for a moment.
        for (let i = flashes.length - 1; i >= 0; i--) {
            const flash = flashes[i]; flash.age += step;
            if (flash.age > .32) { flashes.splice(i, 1); continue; }
            const glow = pen.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.reach);
            glow.addColorStop(0, flash.colour); glow.addColorStop(1, 'transparent');
            pen.globalAlpha = .13 * (1 - flash.age / .32); pen.fillStyle = glow;
            pen.beginPath(); pen.arc(flash.x, flash.y, flash.reach, 0, TAU); pen.fill();
        }
        moveSparks(pen, sparks, step);
    });
}

/** Petals or confetti drifting down. */
function falling(canvas: HTMLCanvasElement, amount: number, make: () => Omit<Flake, 'x' | 'y'>, draw: (pen: CanvasRenderingContext2D, flake: Flake) => void) {
    let flakes: Flake[] = [];
    return run(canvas, (pen, width, height, step, time) => {
        if (!flakes.length && width) flakes = Array.from({ length: amount }, () => ({ ...make(), x: between(0, width), y: between(-height, height * .8) }));
        pen.clearRect(0, 0, width, height);
        for (const flake of flakes) {
            flake.y += flake.vy * step; flake.turn += flake.spin * step;
            if (flake.y > height + 16) { flake.y = -16; flake.x = between(0, width); }
            pen.save(); pen.translate(flake.x + Math.sin(time * .9 + flake.phase) * flake.sway, flake.y); pen.rotate(flake.turn);
            pen.scale(1, Math.cos(time * 1.7 + flake.phase) * .7 + .3); pen.fillStyle = flake.colour;
            draw(pen, flake); pen.restore();
        }
    });
}
export const petals = (canvas: HTMLCanvasElement) => falling(canvas, 20, () => ({ vy: between(16, 36), sway: between(12, 34), phase: between(0, TAU), turn: between(0, TAU), spin: between(-.7, .7), size: between(5, 9), colour: pick(['#c8202f', '#e2414c', '#a31320']) }),
    (pen, { size }) => { pen.beginPath(); pen.moveTo(-size, 0); pen.bezierCurveTo(-size * .4, -size, size * .7, -size * .8, size, 0); pen.bezierCurveTo(size * .6, size * .7, -size * .5, size * .8, -size, 0); pen.fill(); });
export const confetti = (canvas: HTMLCanvasElement) => falling(canvas, 60, () => ({ vy: between(34, 78), sway: between(8, 26), phase: between(0, TAU), turn: between(0, TAU), spin: between(-2, 2), size: between(4, 7.5), colour: pick(['#7a1420', '#c2404b', '#f0a79b', '#e9a92f', '#ffd27a', '#fff']) }),
    (pen, { size, phase }) => { if (phase > 4.4) { pen.beginPath(); pen.arc(0, 0, size * .55, 0, TAU); pen.fill(); } else pen.fillRect(-size, -size * .45, size * 2, size * .9); });

/** The greeting breaks into small lights that float up and fade. */
export function dissolve(canvas: HTMLCanvasElement, box: DOMRect, colours: string[]) {
    const sparks: Spark[] = Array.from({ length: 260 }, () => {
        const x = between(box.left, box.right), y = between(box.top, box.bottom);
        return { x, y, vx: (x - box.left - box.width / 2) * between(.15, .7), vy: between(-130, -15), age: -between(0, .28), life: between(.55, 1.15), size: between(2, 5.4), colour: pick(colours), drag: .975, pull: -28 };
    });
    return run(canvas, (pen, width, height, step) => { pen.clearRect(0, 0, width, height); moveSparks(pen, sparks, step); });
}
