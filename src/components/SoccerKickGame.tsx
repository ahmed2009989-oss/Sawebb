import React, { useEffect, useRef } from 'react';
import type { MiniGameProps } from '../types';
import { drawArabicTextWrapped, drawRoundedRect } from '../utils/canvasHelpers';
import { soundEffects } from '../utils/soundEffects';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export const SoccerKickGame: React.FC<MiniGameProps> = ({
  question,
  disabled,
  onAnswer,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const disabledRef = useRef(disabled);
  const onAnswerRef = useRef(onAnswer);

  disabledRef.current = disabled;
  onAnswerRef.current = onAnswer;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 360;
    let height = container.clientHeight || 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = Math.max(300, container.clientWidth);
      height = Math.max(340, container.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const getGeometry = () => {
      const compact = width < 460;
      const goalW = Math.min(width - 28, 520);
      const goalLeft = (width - goalW) / 2;
      const goalTop = 26;
      const goalH = compact ? 104 : 114;
      const zoneW = goalW / 3;
      const spotX = width / 2;
      const spotY = height - 54;
      return { compact, goalW, goalLeft, goalTop, goalH, zoneW, spotX, spotY };
    };

    let hoverZone = 1;
    let isDragging = false;
    let dragAimX = width / 2;
    let dragAimY = 80;

    let ballX = width / 2;
    let ballY = height - 54;
    let ballScale = 1;
    let ballSpin = 0;

    let kicking = false;
    let kickProgress = 0;
    let kickStartX = width / 2;
    let kickStartY = height - 54;
    let kickTargetX = width / 2;
    let kickTargetY = 80;
    let chosenZone = -1;

    let resolved = false;
    let netRipple = 0;
    let resolveTimer: number | null = null;
    const particles: Particle[] = [];
    const trail: { x: number; y: number; r: number; alpha: number }[] = [];

    const spawnBurst = (x: number, y: number, color: string) => {
      for (let i = 0; i < 24; i++) {
        const ang = (Math.PI * 2 * i) / 24 + Math.random() * 0.2;
        const spd = 85 + Math.random() * 145;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25,
          color,
          size: 2.5 + Math.random() * 3,
        });
      }
    };

    const launchKickToZone = (zoneIdx: number) => {
      if (disabledRef.current || resolved || kicking) return;
      const clamped = Math.max(0, Math.min(2, zoneIdx));
      const { goalLeft, goalTop, goalH, zoneW, spotX, spotY } = getGeometry();

      chosenZone = clamped;
      hoverZone = clamped;
      kicking = true;
      kickProgress = 0;
      kickStartX = spotX;
      kickStartY = spotY;
      kickTargetX = goalLeft + zoneW * (clamped + 0.5);
      kickTargetY = goalTop + goalH * 0.52;
      soundEffects.playBallHit();
    };

    const getZoneAtX = (px: number) => {
      const { goalLeft, zoneW } = getGeometry();
      return Math.max(0, Math.min(2, Math.floor((px - goalLeft) / zoneW)));
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (disabledRef.current || resolved || kicking) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const { spotX, spotY } = getGeometry();

      const distToBall = Math.hypot(px - spotX, py - spotY);
      if (distToBall <= 52) {
        isDragging = true;
        dragAimX = px;
        dragAimY = py - 90;
        canvas.setPointerCapture(e.pointerId);
      } else {
        launchKickToZone(getZoneAtX(px));
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (disabledRef.current || resolved || kicking) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      if (isDragging) {
        const { spotX, spotY } = getGeometry();
        // Allow pulling back OR aiming directly toward goal
        const isPullingDown = py > spotY + 12;
        const aimX = isPullingDown ? spotX + (spotX - px) * 1.4 : px;
        dragAimX = aimX;
        dragAimY = Math.min(spotY - 40, py);
        hoverZone = getZoneAtX(aimX);
      } else {
        hoverZone = getZoneAtX(px);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      if (disabledRef.current || resolved || kicking) return;
      launchKickToZone(getZoneAtX(dragAimX));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabledRef.current || resolved || kicking) return;
      if (e.key === 'ArrowLeft') {
        hoverZone = Math.max(0, hoverZone - 1);
      } else if (e.key === 'ArrowRight') {
        hoverZone = Math.min(2, hoverZone + 1);
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') {
        e.preventDefault();
        launchKickToZone(hoverZone);
      }
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const { compact, goalW, goalLeft, goalTop, goalH, zoneW, spotX, spotY } =
        getGeometry();

      if (!kicking && !resolved) {
        ballX = spotX;
        ballY = spotY;
        ballScale = 1;
      }

      if (kicking && !resolved) {
        kickProgress = Math.min(1, kickProgress + dt * 2.9);
        const ease = 1 - Math.pow(1 - kickProgress, 2.2);
        const arcLift = Math.sin(kickProgress * Math.PI) * 38;
        const curveX =
          Math.sin(kickProgress * Math.PI) *
          (chosenZone === 0 ? -18 : chosenZone === 2 ? 18 : 0);

        ballX = kickStartX + (kickTargetX - kickStartX) * ease + curveX;
        ballY = kickStartY + (kickTargetY - kickStartY) * ease - arcLift;
        ballScale = 1 - ease * 0.28;
        ballSpin += dt * 16;

        trail.push({
          x: ballX,
          y: ballY,
          r: 15 * ballScale,
          alpha: 0.35,
        });

        if (kickProgress >= 1) {
          kicking = false;
          resolved = true;
          netRipple = 1;

          const isRight = chosenZone === question.correctIndex;
          if (isRight) {
            soundEffects.playCorrect();
            spawnBurst(ballX, ballY, '#059669');
          } else {
            soundEffects.playWrong();
            spawnBurst(ballX, ballY, '#DC2626');
          }

          resolveTimer = window.setTimeout(() => {
            onAnswerRef.current(chosenZone);
          }, 470);
        }
      }

      if (netRipple > 0) {
        netRipple = Math.max(0, netRipple - dt * 2.2);
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].alpha -= dt * 1.4;
        if (trail[i].alpha <= 0) trail.splice(i, 1);
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 180 * dt;
      }

      // --- DRAW ---
      ctx.clearRect(0, 0, width, height);

      // Stadium grass alternating stripes
      const stripeH = 38;
      for (let y = 0; y < height; y += stripeH) {
        const stripeIndex = Math.floor(y / stripeH);
        ctx.fillStyle = stripeIndex % 2 === 0 ? '#1B7B49' : '#166A3E';
        ctx.fillRect(0, y, width, stripeH);
      }

      // Subtle pitch markings
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 2;

      // Penalty box lines
      const boxW = Math.min(width - 20, goalW + 52);
      const boxLeft = (width - boxW) / 2;
      ctx.strokeRect(boxLeft, goalTop + goalH - 6, boxW, height * 0.48);

      // Penalty arc
      ctx.beginPath();
      ctx.arc(spotX, spotY, 54, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      // Penalty spot dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(spotX, spotY + 4, 4, 0, Math.PI * 2);
      ctx.fill();

      // Goal Net Backdrop
      ctx.save();
      const rippleOffset = Math.sin(netRipple * Math.PI * 3) * netRipple * 7;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRect(
        ctx,
        goalLeft,
        goalTop - rippleOffset * 0.3,
        goalW,
        goalH,
        8
      );
      ctx.fill();

      // Net mesh grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 1;
      for (let nx = goalLeft + 14; nx < goalLeft + goalW; nx += 16) {
        ctx.beginPath();
        ctx.moveTo(nx, goalTop);
        ctx.lineTo(nx + rippleOffset * 0.3, goalTop + goalH);
        ctx.stroke();
      }
      for (let ny = goalTop + 14; ny < goalTop + goalH; ny += 16) {
        ctx.beginPath();
        ctx.moveTo(goalLeft, ny);
        ctx.lineTo(goalLeft + goalW, ny + rippleOffset * 0.2);
        ctx.stroke();
      }
      ctx.restore();

      // 3 Goal Target Option Banners
      for (let i = 0; i < 3; i++) {
        const zx = goalLeft + i * zoneW;
        const pad = 6;
        const cardX = zx + pad;
        const cardY = goalTop + 10;
        const cardW = zoneW - pad * 2;
        const cardH = goalH - 20;

        const isChosen = resolved && chosenZone === i;
        const isRight = i === question.correctIndex;
        const isHovered = !resolved && !kicking && hoverZone === i;

        // Subtle zone highlight inside net
        if (isHovered) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.fillRect(zx + 2, goalTop + 2, zoneW - 4, goalH - 4);
        }

        ctx.save();
        ctx.shadowColor = 'rgba(19, 42, 36, 0.22)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
        ctx.fillStyle = isChosen
          ? isRight
            ? '#ECFDF5'
            : '#FEF2F2'
          : isHovered
          ? '#FFFFFF'
          : '#FAF7F0';
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 10);
        ctx.strokeStyle = isChosen
          ? isRight
            ? '#059669'
            : '#DC2626'
          : isHovered
          ? '#C68B2C'
          : '#D9CEB8';
        ctx.lineWidth = isHovered || isChosen ? 2.5 : 1.5;
        ctx.stroke();

        ctx.fillStyle = isChosen
          ? isRight
            ? '#065F46'
            : '#991B1B'
          : '#132A24';
        ctx.direction = 'rtl';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = compact
          ? '700 12px Cairo, sans-serif'
          : '700 13.5px Cairo, sans-serif';
        drawArabicTextWrapped(
          ctx,
          question.options[i],
          cardX + cardW / 2,
          cardY + cardH / 2,
          cardW - 12,
          17
        );
      }

      // White Goalposts Frame
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(goalLeft, goalTop + goalH);
      ctx.lineTo(goalLeft, goalTop);
      ctx.lineTo(goalLeft + goalW, goalTop);
      ctx.lineTo(goalLeft + goalW, goalTop + goalH);
      ctx.stroke();

      // Aiming Dotted Line from Ball to Selected Goal Zone
      if (!kicking && !resolved) {
        const targetX = goalLeft + zoneW * (hoverZone + 0.5);
        const targetY = goalTop + goalH + 6;
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(spotX, spotY - 18);
        ctx.quadraticCurveTo(
          (spotX + targetX) / 2,
          (spotY + targetY) / 2 - 22,
          targetX,
          targetY
        );
        ctx.stroke();
        ctx.restore();
      }

      // Kick Trail
      trail.forEach((t) => {
        ctx.fillStyle = `rgba(255, 255, 255, ${t.alpha})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Ball Shadow
      const shadowScale = kicking ? 0.55 : 1;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.ellipse(
        ballX,
        ballY + 18 * ballScale,
        18 * ballScale * shadowScale,
        6 * ballScale * shadowScale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Classic Soccer Ball
      const r = 19 * ballScale;
      ctx.save();
      ctx.translate(ballX, ballY);
      ctx.rotate(ballSpin);

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#132A24';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Center pentagon
      ctx.fillStyle = '#132A24';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const px = Math.cos(a) * (r * 0.38);
        const py = Math.sin(a) * (r * 0.38);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Seam lines and outer patches
      ctx.strokeStyle = '#132A24';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r * 0.36), Math.sin(a) * (r * 0.36));
        ctx.lineTo(Math.cos(a) * (r * 0.88), Math.sin(a) * (r * 0.88));
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
          Math.cos(a) * (r * 0.94),
          Math.sin(a) * (r * 0.94),
          r * 0.2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();

      // Particles
      particles.forEach((p) => {
        ctx.globalAlpha = 1 - p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (resolveTimer) window.clearTimeout(resolveTimer);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [question]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none overflow-hidden rounded-2xl border border-[#DFD6C3] bg-[#166A3E]"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none cursor-pointer"
        aria-label="لعبة ركلة المرمى"
      />
    </div>
  );
};
