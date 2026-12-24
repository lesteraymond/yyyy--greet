const snowLayer = document.getElementById("snowLayer");
for (let i = 0; i < 36; i++) {
	const dot = document.createElement("span");
	dot.className = i % 2 === 0 ? "flake" : "flake alt";
	const size = 4 + Math.random() * 5;
	const sway = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 22);
	dot.style.cssText = `
				left: ${Math.random() * 100}%;
				width: ${size}px;
				height: ${size}px;
				--sway: ${sway}px;
				animation-duration: ${9 + Math.random() * 11}s;
				animation-delay: -${Math.random() * 18}s;
				`;
	snowLayer.appendChild(dot);
}

let audioCtx = null;
let melodyTimer = null;
let melodyIndex = 0;
let isOpen = false;

function unlockAudio() {
	if (!audioCtx) {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		if (Ctx) audioCtx = new Ctx();
	}
	if (audioCtx && audioCtx.state !== "running") {
		audioCtx.resume().catch(() => {});
	}
	return audioCtx;
}

["pointerdown", "touchstart", "keydown", "click"].forEach((evt) => {
	document.addEventListener(evt, unlockAudio, { once: true, passive: true });
});

function playTone(
	freq,
	duration = 0.28,
	volume = 0.06,
	delay = 0,
	type = "sine",
) {
	const ctx = unlockAudio();
	if (!ctx) return;
	const now = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, now);
	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.linearRampToValueAtTime(volume, now + 0.02);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + duration + 0.02);
}

function playOpenChime() {
	[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
		playTone(f, 0.36, 0.055, i * 0.075, "triangle");
	});
}

function playCloseChime() {
	[783.99, 659.25, 523.25].forEach((f, i) => {
		playTone(f, 0.26, 0.04, i * 0.065, "sine");
	});
}

function playLeafRustle() {
	const ctx = unlockAudio();
	if (!ctx) return;
	const duration = 0.26;
	const bufferSize = Math.floor(ctx.sampleRate * duration);
	const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < bufferSize; i++) {
		data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
	}
	const noise = ctx.createBufferSource();
	noise.buffer = buffer;

	const filter = ctx.createBiquadFilter();
	filter.type = "bandpass";
	filter.frequency.setValueAtTime(1400, ctx.currentTime);
	filter.Q.setValueAtTime(1.1, ctx.currentTime);

	const gain = ctx.createGain();
	const now = ctx.currentTime;
	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

	noise.connect(filter);
	filter.connect(gain);
	gain.connect(ctx.destination);
	noise.start(now);
}

const melody = [
	[392.0, 1],
	[523.25, 1],
	[523.25, 0.5],
	[587.33, 0.5],
	[523.25, 0.5],
	[493.88, 0.5],
	[440.0, 1],
	[440.0, 1],
	[440.0, 1],
	[587.33, 1],
	[587.33, 0.5],
	[659.25, 0.5],
	[587.33, 0.5],
	[523.25, 0.5],
	[493.88, 1],
	[392.0, 1],
	[392.0, 1],
	[659.25, 1],
	[659.25, 0.5],
	[698.46, 0.5],
	[659.25, 0.5],
	[587.33, 0.5],
	[523.25, 1],
	[440.0, 1],
	[392.0, 0.5],
	[392.0, 0.5],
	[440.0, 1],
	[587.33, 1],
	[493.88, 1],
	[523.25, 2],
];

function startMelody() {
	stopMelody();
	melodyIndex = 0;
	const step = () => {
		if (!isOpen) return;
		const [freq, beats] = melody[melodyIndex];
		const ms = beats * 380;
		playTone(freq, (ms / 1000) * 1.15, 0.04, 0, "sine");
		melodyIndex = (melodyIndex + 1) % melody.length;
		melodyTimer = setTimeout(step, ms);
	};
	melodyTimer = setTimeout(step, 450);
}

function stopMelody() {
	if (melodyTimer) {
		clearTimeout(melodyTimer);
		melodyTimer = null;
	}
}

const treeShake = document.getElementById("treeShake");
const treeArea = document.getElementById("treeArea");
const leafLayer = document.getElementById("leafLayer");
const leafColors = ["#1D4D3F", "#235E4D", "#2D725D", "#B88A2D"];
let activeTreeAnim = null;

function spawnFallingLeaves() {
	const rect = treeArea.getBoundingClientRect();
	const count = 10 + Math.floor(Math.random() * 5);
	for (let i = 0; i < count; i++) {
		const leaf = document.createElement("span");
		leaf.className = "falling-leaf";
		const color = leafColors[Math.floor(Math.random() * leafColors.length)];
		const startX = rect.left + rect.width * (0.2 + Math.random() * 0.6);
		const startY = rect.top + rect.height * (0.18 + Math.random() * 0.52);
		const dy = Math.max(180, window.innerHeight - startY - 36);
		const dx1 = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 44);
		const dx2 =
			dx1 + (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 40);
		const dur = 1900 + Math.random() * 1200;
		const r0 = Math.floor(Math.random() * 360);
		const r1 = r0 + (Math.random() > 0.5 ? 120 : -120);
		const r2 = r1 + (Math.random() > 0.5 ? 160 : -160);

		leaf.style.left = `${startX}px`;
		leaf.style.top = `${startY}px`;
		leaf.innerHTML = `<svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4C3.2 0.8 8.8 0.8 11 4C8.8 7.2 3.2 7.2 1 4Z" fill="${color}"/></svg>`;
		leafLayer.appendChild(leaf);

		if (leaf.animate) {
			const anim = leaf.animate(
				[
					{
						opacity: 0,
						transform: `translate3d(0,0,0) rotate(${r0}deg) scale(0.85)`,
					},
					{ opacity: 1, offset: 0.12 },
					{
						opacity: 1,
						transform: `translate3d(${dx1}px,${dy * 0.55}px,0) rotate(${r1}deg) scale(1)`,
						offset: 0.55,
					},
					{
						opacity: 0,
						transform: `translate3d(${dx2}px,${dy}px,0) rotate(${r2}deg) scale(0.9)`,
					},
				],
				{
					duration: dur,
					easing: "cubic-bezier(.25,.6,.4,1)",
					fill: "forwards",
				},
			);
			anim.onfinish = () => leaf.remove();
		} else {
			leaf.remove();
		}
	}
}

function shakeTree() {
	if (activeTreeAnim) activeTreeAnim.cancel();
	if (treeShake.animate) {
		activeTreeAnim = treeShake.animate(
			[
				{ transform: "translateX(0) rotate(0deg)" },
				{ transform: "translateX(-4px) rotate(-6deg)" },
				{ transform: "translateX(4px) rotate(5.5deg)" },
				{ transform: "translateX(-3px) rotate(-4deg)" },
				{ transform: "translateX(2.5px) rotate(3deg)" },
				{ transform: "translateX(-1px) rotate(-1.5deg)" },
				{ transform: "translateX(0) rotate(0deg)" },
			],
			{ duration: 650, easing: "cubic-bezier(.36,.07,.19,.97)" },
		);
	}
	playLeafRustle();
	spawnFallingLeaves();
}

treeArea.addEventListener("click", shakeTree);
treeArea.addEventListener("keydown", (e) => {
	if (e.key === "Enter" || e.key === " ") {
		e.preventDefault();
		shakeTree();
	}
});

const giftAnims = new WeakMap();
document.querySelectorAll(".tree-gift").forEach((gift) => {
	const triggerBoink = (e) => {
		e.stopPropagation();
		const prev = giftAnims.get(gift);
		if (prev) prev.cancel();
		if (gift.animate) {
			const anim = gift.animate(
				[
					{ transform: "translateY(0) scale(1, 1)" },
					{ transform: "translateY(2px) scale(1.18, 0.80)", offset: 0.22 },
					{ transform: "translateY(-14px) scale(0.90, 1.14)", offset: 0.48 },
					{ transform: "translateY(0) scale(1.10, 0.90)", offset: 0.72 },
					{ transform: "translateY(-4px) scale(0.97, 1.04)", offset: 0.86 },
					{ transform: "translateY(0) scale(1, 1)" },
				],
				{ duration: 700, easing: "cubic-bezier(.22, 1, .36, 1)" },
			);
			giftAnims.set(gift, anim);
		}
	};
	gift.addEventListener("click", triggerBoink);
	gift.addEventListener("keydown", (e) => {
		if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			triggerBoink(e);
		}
	});
});

const overlay = document.getElementById("overlay");
const envelope = document.getElementById("envelope");
const cardSlot = document.getElementById("cardSlot");
const card = document.getElementById("card");
const envFlap = document.getElementById("envFlap");
const waxSeal = document.getElementById("waxSeal");
const cardCloseX = document.getElementById("cardCloseX");
const openBtn = document.getElementById("openBtn");
const giftEmoji = document.getElementById("giftEmoji");
let timers = [];

const clearTimers = () => {
	timers.forEach(clearTimeout);
	timers = [];
};

function openEnvelope() {
	clearTimers();
	isOpen = true;
	giftEmoji.textContent = "💝";

	cardCloseX.classList.remove("show");
	cardSlot.classList.remove("lifted");
	card.classList.remove("slide-in", "slide-out", "settled");
	envFlap.classList.remove("flipped", "behind");
	envelope.classList.remove("shifted-down");
	waxSeal.classList.remove("hidden");
	void envelope.offsetWidth;

	overlay.classList.add("show");
	playOpenChime();
	startMelody();

	waxSeal.classList.add("hidden");

	timers.push(
		setTimeout(() => {
			envFlap.classList.add("flipped");
		}, 200),
	);

	timers.push(
		setTimeout(() => {
			envFlap.classList.add("behind");
		}, 660),
	);

	timers.push(
		setTimeout(() => {
			envelope.classList.add("shifted-down");
			card.classList.add("slide-out");
		}, 680),
	);

	timers.push(
		setTimeout(() => {
			cardSlot.classList.add("lifted");
			card.classList.remove("slide-out");
			card.classList.add("settled");
		}, 2480),
	);

	timers.push(
		setTimeout(() => {
			cardCloseX.classList.add("show");
		}, 2700),
	);
}

function closeEnvelope() {
	if (!isOpen) return;
	clearTimers();
	isOpen = false;
	stopMelody();
	playCloseChime();

	cardCloseX.classList.remove("show");

	cardSlot.classList.remove("lifted");
	card.classList.remove("settled", "slide-out");
	void card.offsetWidth;
	card.classList.add("slide-in");

	timers.push(
		setTimeout(() => {
			envelope.classList.remove("shifted-down");
			envFlap.classList.remove("behind");
			envFlap.classList.remove("flipped");
		}, 1620),
	);

	timers.push(
		setTimeout(() => {
			waxSeal.classList.remove("hidden");
		}, 2100),
	);

	timers.push(
		setTimeout(() => {
			overlay.classList.remove("show");
			card.classList.remove("slide-in");
		}, 2320),
	);
}

openBtn.addEventListener("click", openEnvelope);
cardCloseX.addEventListener("click", closeEnvelope);
overlay.addEventListener("click", (e) => {
	if (e.target === overlay) closeEnvelope();
});
document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && isOpen) closeEnvelope();
});

document.addEventListener("visibilitychange", () => {
	if (document.hidden) {
		stopMelody();
		if (audioCtx) audioCtx.suspend().catch(() => {});
	} else if (isOpen) {
		unlockAudio();
		startMelody();
	}
});
