import gsap from 'gsap';

const tl = gsap.timeline({ defaults: { duration: 0.6, ease: 'power2.out' } });
tl.from('.title', { y: 24, opacity: 0 })
  .from('.subtitle', { y: 16, opacity: 0 }, '-=0.3')
  .from('.cta', { scale: 0.96, opacity: 0 }, '-=0.2');
