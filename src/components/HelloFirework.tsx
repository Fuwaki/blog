import { useEffect, useRef } from 'react';
import './hello-firework.css';

type Props = {
	/** 高度（px）。 */
	height?: number;
	/** 自动开场烟花的延迟（毫秒）。 */
	autoDelay?: number;
};

interface Particle {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	hue: number;
	sat: number;
	light: number;
	size: number;
	gravity: number;
	trail: { x: number; y: number }[];
}

interface Rocket {
	x: number;
	y: number;
	targetY: number;
	speed: number;
	hue: number;
	trail: { x: number; y: number }[];
}

/** 几组好看的配色：hue 基准值。 */
const PALETTE_HUES: number[] = [30, 0, 200, 280, 150];

function pickHue(): number {
	return PALETTE_HUES[Math.floor(Math.random() * PALETTE_HUES.length)];
}

/**
 * HelloFirework —— canvas 版小烟花。
 *
 * 火箭上升 → 到顶点绽放 → 彩色颗粒带拖尾 + 重力下落渐隐。
 * 点击画布任意位置发一枚；进入页面后会自动放一发。
 * 纯前端、零依赖；尊重 prefers-reduced-motion。
 */
export default function HelloFirework({
	height = 260,
	autoDelay = 400,
}: Props) {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const reduced = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;

		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const resize = () => {
			const rect = canvas.getBoundingClientRect();
			canvas.width = Math.round(rect.width * dpr);
			canvas.height = Math.round(rect.height * dpr);
			// 统一以 CSS 逻辑像素为坐标系，鼠标点击坐标即可直接使用
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		};
		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		const rockets: Rocket[] = [];
		const particles: Particle[] = [];
		let raf = 0;

		const launch = (x: number) => {
			const h = canvas.height / dpr;
			const targetY = h * (0.2 + Math.random() * 0.25);
			rockets.push({
				x,
				y: h,
				targetY,
				speed: 5 + Math.random() * 2.5,
				hue: Math.floor(Math.random() * 360),
				trail: [],
			});
		};

		const explode = (x: number, y: number) => {
			const count = 46;
			const hue = pickHue();
			for (let i = 0; i < count; i++) {
				const angle = (Math.PI * 2 * i) / count;
				const speed = 1.4 + Math.random() * 3.6;
				particles.push({
					x,
					y,
					vx: Math.cos(angle) * speed,
					vy: Math.sin(angle) * speed,
					life: 0,
					maxLife: 90 + Math.random() * 40,
					hue: hue + Math.random() * 40,
					sat: 85 + Math.random() * 15,
					light: 55 + Math.random() * 20,
					size: 1.2 + Math.random() * 1.8,
					gravity: 0.045,
					trail: [],
				});
			}
		};

		const step = () => {
			const w = canvas.width / dpr;
			const h = canvas.height / dpr;
			ctx.clearRect(0, 0, w, h);

			// —— 火箭 ——
			for (let i = rockets.length - 1; i >= 0; i--) {
				const r = rockets[i];
				r.trail.push({ x: r.x, y: r.y });
				if (r.trail.length > 10) r.trail.shift();
				r.y -= r.speed;
				r.x += Math.sin(r.y * 0.05) * 0.5;
				if (r.y <= r.targetY) {
					explode(r.x, r.y);
					rockets.splice(i, 1);
					continue;
				}
				for (let t = 0; t < r.trail.length; t++) {
					const p = r.trail[t];
					const a = (t / r.trail.length) * 0.55;
					ctx.beginPath();
					ctx.arc(p.x, p.y, 1.7 * (t / r.trail.length) + 0.4, 0, Math.PI * 2);
					ctx.fillStyle = `hsla(${r.hue}, 90%, 70%, ${a})`;
					ctx.fill();
				}
				ctx.beginPath();
				ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
				ctx.fillStyle = `hsl(${r.hue}, 95%, 82%)`;
				ctx.fill();
			}

			// —— 粒子 ——
			for (let i = particles.length - 1; i >= 0; i--) {
				const p = particles[i];
				p.life++;
				p.vx *= 0.985;
				p.vy = p.vy * 0.985 + p.gravity;
				p.x += p.vx;
				p.y += p.vy;
				p.trail.push({ x: p.x, y: p.y });
				if (p.trail.length > 6) p.trail.shift();

				const t = p.life / p.maxLife;
				if (t >= 1) {
					particles.splice(i, 1);
					continue;
				}
				const alpha = 1 - t;
				for (let k = 0; k < p.trail.length; k++) {
					const tp = p.trail[k];
					const ta = alpha * (k / p.trail.length) * 0.7;
					ctx.beginPath();
					ctx.arc(tp.x, tp.y, p.size * (k / p.trail.length), 0, Math.PI * 2);
					ctx.fillStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${ta})`;
					ctx.fill();
				}
				ctx.beginPath();
				ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
				ctx.fillStyle = `hsla(${p.hue}, ${p.sat}%, ${p.light}%, ${alpha})`;
				ctx.fill();
			}

			if (rockets.length > 0 || particles.length > 0) {
				raf = requestAnimationFrame(step);
			} else {
				raf = 0;
			}
		};

		const ensureLoop = () => {
			if (!raf) raf = requestAnimationFrame(step);
		};

		// 开场自动放一发
		let autoTimer: number | undefined;
		if (!reduced) {
			autoTimer = window.setTimeout(() => {
				launch((canvas.width / dpr) * (0.35 + Math.random() * 0.3));
				ensureLoop();
			}, autoDelay);
		} else {
			// reduced-motion：直接静态画一朵（不依赖动画帧）
			const w = canvas.width / dpr;
			const h = canvas.height / dpr;
			const cx = w / 2;
			const cy = h * 0.45;
			const hue = pickHue();
			ctx.clearRect(0, 0, w, h);
			for (let i = 0; i < 40; i++) {
				const angle = (Math.PI * 2 * i) / 40;
				const dist = 30 + Math.random() * 55;
				ctx.beginPath();
				ctx.arc(
					cx + Math.cos(angle) * dist,
					cy + Math.sin(angle) * dist,
					1.4 + Math.random() * 1.6,
					0,
					Math.PI * 2,
				);
				ctx.fillStyle = `hsla(${hue + Math.random() * 40}, 85%, 65%, 0.9)`;
				ctx.fill();
			}
		}

		const onClick = (e: MouseEvent) => {
			const rect = canvas.getBoundingClientRect();
			const x = e.clientX - rect.left;
			if (reduced) {
				const y = e.clientY - rect.top;
				const hue = pickHue();
				ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
				for (let i = 0; i < 36; i++) {
					const angle = (Math.PI * 2 * i) / 36;
					const dist = 22 + Math.random() * 45;
					ctx.beginPath();
					ctx.arc(
						x + Math.cos(angle) * dist,
						y + Math.sin(angle) * dist,
						1.2 + Math.random() * 1.4,
						0,
						Math.PI * 2,
					);
					ctx.fillStyle = `hsla(${hue + Math.random() * 40}, 85%, 65%, 0.9)`;
					ctx.fill();
				}
				return;
			}
			launch(x);
			ensureLoop();
		};
		canvas.addEventListener('click', onClick);

		return () => {
			ro.disconnect();
			if (autoTimer) window.clearTimeout(autoTimer);
			if (raf) cancelAnimationFrame(raf);
			canvas.removeEventListener('click', onClick);
		};
	}, [height, autoDelay]);

	return (
		<div className="fw" style={{ height }}>
			<canvas ref={canvasRef} className="fw-canvas" aria-label="点击任意位置放一朵烟花" />
			<div className="fw-hint">点击任意位置，放一朵烟花 ✦</div>
		</div>
	);
}
