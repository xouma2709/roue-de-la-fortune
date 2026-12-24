// Roue de la Fortune interactive sur Canvas haute résolution (DPI aware + toucher)
import { sound } from './sound.js';

export class WheelRenderer {
  constructor(canvas, onSpinEnd) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onSpinEnd = onSpinEnd;
    this.segments = [];
    this.angle = 0; // radians
    this.velocity = 0;
    this.isSpinning = false;
    this.lastPegIndex = -1;
    this.rafId = null;
    this.isFinalWheel = false;

    this.resize();
    this.bindTouch();
  }

  setSegments(segments, isFinalWheel = false) {
    this.segments = segments;
    this.isFinalWheel = isFinalWheel;
    this.draw();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const size = Math.max(240, Math.min(rect.width || 300, 380));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.size = size;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  bindTouch() {
    let startY = 0;
    let startTime = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.isSpinning || this.canvas.dataset.disabled === 'true') return;
      startY = e.clientY;
      startTime = performance.now();
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (this.isSpinning || this.canvas.dataset.disabled === 'true') return;
      const dy = Math.abs(e.clientY - startY);
      const dt = Math.max(20, performance.now() - startTime);
      if (dy > 20 && dt < 700) {
        // Vitesse réelle du geste (px/ms) convertie en puissance 0.15 .. 1.0
        const speed = dy / dt;
        const power = Math.min(1, Math.max(0.18, speed / 1.4));
        if (this.onSwipeSpin) this.onSwipeSpin(power);
      }
    });
  }

  spin(power = 0.55) {
    if (this.isSpinning || !this.segments.length) return null;
    const clamped = Math.min(1, Math.max(0.15, power));
    const microJitter = 0.985 + Math.random() * 0.03;
    const velocity = (0.14 + clamped * 0.42) * microJitter;
    const startAngle = this.angle;
    this.spinExact(startAngle, velocity);
    return { startAngle, velocity };
  }

  spinExact(startAngle, velocity) {
    if (this.isSpinning || !this.segments.length) return;
    sound.init();
    this.isSpinning = true;
    this.angle = startAngle;
    this.velocity = velocity;
    this.lastPegIndex = this.getPointerSegmentIndex();

    const step = () => {
      this.angle = (this.angle + this.velocity) % (Math.PI * 2);
      this.velocity *= 0.985;

      const currentIdx = this.getPointerSegmentIndex();
      if (currentIdx !== this.lastPegIndex) {
        this.lastPegIndex = currentIdx;
        sound.tick();
      }

      this.draw();

      if (this.velocity > 0.0022) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.isSpinning = false;
        this.velocity = 0;
        const winnerIndex = this.getPointerSegmentIndex();
        const segment = this.segments[winnerIndex];
        if (this.onSpinEnd) this.onSpinEnd(segment, winnerIndex);
      }
    };

    cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(step);
  }

  getPointerSegmentIndex() {
    if (!this.segments.length) return 0;
    const n = this.segments.length;
    const arc = (Math.PI * 2) / n;
    // Le pointeur est en haut (-PI/2)
    const pointerAngle = (-Math.PI / 2 - this.angle) % (Math.PI * 2);
    const normalized = (pointerAngle + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / arc) % n;
  }

  draw() {
    const ctx = this.ctx;
    const size = this.size || 300;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 12;

    ctx.clearRect(0, 0, size, size);

    if (!this.segments.length) return;

    // Couronne dorée extérieure
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
    const rimGrad = ctx.createLinearGradient(0, 0, size, size);
    rimGrad.addColorStop(0, '#fde68a');
    rimGrad.addColorStop(0.5, '#d97706');
    rimGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.restore();

    const n = this.segments.length;
    const arc = (Math.PI * 2) / n;

    // Tranches
    for (let i = 0; i < n; i++) {
      const seg = this.segments[i];
      const start = this.angle + i * arc;
      const end = start + arc;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Texte radial
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = seg.textColor || '#ffffff';

      const text = seg.short || seg.label;
      const fontSize = this.isFinalWheel ? 14 : text.length > 7 ? 8.5 : 10.5;
      ctx.font = `800 ${fontSize}px 'Montserrat', sans-serif`;
      ctx.fillText(text, radius - 12, 0);
      ctx.restore();
    }

    // Picots métalliques sur le bord
    for (let i = 0; i < n; i++) {
      const pegAngle = this.angle + i * arc;
      const px = cx + Math.cos(pegAngle) * (radius - 2);
      const py = cy + Math.sin(pegAngle) * (radius - 2);
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3';
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Moyeu central TV
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.2, 0, Math.PI * 2);
    const hubGrad = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, radius * 0.2);
    hubGrad.addColorStop(0, '#fef08a');
    hubGrad.addColorStop(0.6, '#d97706');
    hubGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = `900 ${Math.round(radius * 0.08)}px 'Montserrat', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.isFinalWheel ? 'FINALE' : 'TV', cx, cy + 1);
  }
}
