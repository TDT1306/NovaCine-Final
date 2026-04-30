import React, { useEffect, useRef } from 'react';

class Particle {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = Math.random() * 0.5 - 0.25;
    this.speedY = Math.random() * -0.5 - 0.1;
    this.color = Math.random() > 0.8 ? 'rgba(232, 0, 30, 0.6)' : 'rgba(255, 255, 255, 0.3)';
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.y < 0) this.y = this.canvas.height;
    if (this.x < 0) this.x = this.canvas.width;
    if (this.x > this.canvas.width) this.x = 0;
  }
  draw() {
    this.ctx.fillStyle = this.color;
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    this.ctx.fill();
  }
}

const HeroCanvas = () => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let requestRef;

    const resizeCanvas = () => {
      // Need parent container size or window size
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    for (let i = 0; i < 30; i++) {
      particles.push(new Particle(canvas, ctx));
    }

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      requestRef = requestAnimationFrame(animateParticles);
    };
    animateParticles();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(requestRef);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      id="particle-canvas" 
      style={{ position: 'absolute', inset: 0, zIndex: 7, pointerEvents: 'none' }}
    />
  );
};

export default HeroCanvas;
