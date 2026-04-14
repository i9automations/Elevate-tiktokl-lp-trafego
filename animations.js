(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { document.documentElement.classList.add('no-anim'); return; }

  // ===== Scroll progress bar =====
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  const updateBar = () => {
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.transform = `scaleX(${p})`;
  };
  addEventListener('scroll', updateBar, { passive: true });
  updateBar();

  // ===== IntersectionObserver reveal (skips [data-gsap] — handled by GSAP) =====
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.dataset.count) runCounter(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  const revealSel = '.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale, .reveal-flip, [data-count]';
  document.querySelectorAll(revealSel).forEach(el => {
    if (!el.hasAttribute('data-gsap')) io.observe(el);
  });

  // Stagger children (skips [data-gsap] children)
  document.querySelectorAll('.stagger').forEach(parent => {
    [...parent.children].forEach((c, i) => {
      if (c.hasAttribute('data-gsap')) return;
      c.style.setProperty('--d', `${i * 90}ms`);
      if (![...c.classList].some(x => x.startsWith('reveal'))) c.classList.add('reveal-up');
      io.observe(c);
    });
  });

  // ===== Hero title word+letter split (words stay whole) =====
  const title = document.querySelector('.s1-title');
  if (title) {
    let li = 0;
    const splitNode = (node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        const words = node.textContent.split(/(\s+)/);
        words.forEach(w => {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'w';
          [...w].forEach(ch => {
            const s = document.createElement('span');
            s.className = 'l';
            s.style.setProperty('--i', li++);
            s.textContent = ch;
            word.appendChild(s);
          });
          frag.appendChild(word);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1 && node.tagName !== 'BR') {
        [...node.childNodes].forEach(splitNode);
      }
    };
    [...title.childNodes].forEach(splitNode);
    requestAnimationFrame(() => title.classList.add('in'));
  }

  // ===== Counters =====
  function runCounter(el) {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    el.textContent = `${prefix}0${suffix}`; // reset antes de animar
    const dur = 1600, start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = `${prefix}${Math.floor(target * ease)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = el.dataset.final || `${prefix}${target}${suffix}`;
    };
    requestAnimationFrame(step);
  }

  // ===== Magnetic CTA =====
  document.querySelectorAll('.btn-cta').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.2;
      const y = (e.clientY - r.top - r.height / 2) * 0.2;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });

  // ===== Tilt 3D =====
  document.querySelectorAll('.tilt').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // ===== Parallax =====
  const pEls = document.querySelectorAll('[data-parallax]');
  const updatePar = () => {
    pEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const speed = parseFloat(el.dataset.parallax) || 0.2;
      const offset = (r.top + r.height / 2 - innerHeight / 2) * -speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  };
  addEventListener('scroll', updatePar, { passive: true });
  updatePar();

  // ===== FAQ grid-row trick =====
  document.querySelectorAll('.s14-right details').forEach(d => {
    const wrap = document.createElement('div');
    wrap.className = 'faq-body';
    const inner = document.createElement('div');
    inner.className = 'faq-inner';
    [...d.childNodes].forEach(n => {
      if (n.nodeType === 1 && n.tagName !== 'SUMMARY') inner.appendChild(n);
    });
    wrap.appendChild(inner);
    d.appendChild(wrap);
  });

  // ===== Button ripple effect =====
  document.querySelectorAll('.btn-cta, .btn-green').forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });

  // ===== GSAP ScrollTrigger animations =====
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    // Stat cards — swipe up with 3D depth
    gsap.fromTo('.stat[data-gsap]',
      { opacity: 0, y: 80, rotateX: -35 },
      {
        opacity: 1, y: 0, rotateX: 0,
        stagger: 0.14, duration: 0.85, ease: 'power3.out',
        transformPerspective: 1200,
        transformOrigin: 'center bottom',
        scrollTrigger: { trigger: '.stats', start: 'top 78%' }
      }
    );

    // S6 print screenshots — feed card entrance with rotateY
    gsap.fromTo('.s6 .prints [data-gsap]',
      { opacity: 0, y: 90, rotateY: -10 },
      {
        opacity: 1, y: 0, rotateY: 0,
        stagger: 0.16, duration: 1, ease: 'power3.out',
        transformPerspective: 1200,
        transformOrigin: 'left center',
        scrollTrigger: { trigger: '.s6 .prints', start: 'top 80%' }
      }
    );

    // Diferenciais cards — swipe up from below with perspective tilt
    gsap.fromTo('.dif[data-gsap]',
      { opacity: 0, y: 100, rotateX: -22 },
      {
        opacity: 1, y: 0, rotateX: 0,
        stagger: 0.15, duration: 0.9, ease: 'power3.out',
        transformPerspective: 1200,
        transformOrigin: 'top center',
        scrollTrigger: { trigger: '.dif-list', start: 'top 78%' }
      }
    );

    // S12 testimonials — vertical feed card entrance
    gsap.fromTo('.s12 .prints [data-gsap]',
      { opacity: 0, y: 120, rotateX: -18 },
      {
        opacity: 1, y: 0, rotateX: 0,
        stagger: 0.18, duration: 1.05, ease: 'power3.out',
        transformPerspective: 1200,
        transformOrigin: 'top center',
        scrollTrigger: { trigger: '.s12 .prints', start: 'top 78%' }
      }
    );

    // Método timeline — itens entram em sequência com stagger
    gsap.fromTo('.s7-item',
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        stagger: 0.18, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: '.s7-wrap', start: 'top 75%' }
      }
    );
    gsap.fromTo('.s7-logo',
      { opacity: 0, scale: 0.85 },
      {
        opacity: 1, scale: 1,
        duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.s7-wrap', start: 'top 80%' }
      }
    );
  }

  // ===== MOBILE PAGE animations =====
  const isMobile = window.innerWidth <= 768;

  if (isMobile) {

    // --- Hero title: letter split + blur-in (igual ao desktop) ---
    const mTitle = document.querySelector('.ms1-title');
    if (mTitle) {
      let li = 0;
      const splitNode = (node) => {
        if (node.nodeType === 3) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            const word = document.createElement('span');
            word.className = 'w';
            [...w].forEach(ch => {
              const s = document.createElement('span');
              s.className = 'l';
              s.style.setProperty('--i', li++);
              s.textContent = ch;
              word.appendChild(s);
            });
            frag.appendChild(word);
          });
          node.replaceWith(frag);
        } else if (node.nodeType === 1 && node.tagName !== 'BR') {
          [...node.childNodes].forEach(splitNode);
        }
      };
      [...mTitle.childNodes].forEach(splitNode);
      // Aplica a mesma classe CSS do desktop (s1-title.in) reutilizando o sistema
      mTitle.classList.add('s1-title');
      requestAnimationFrame(() => {
        mTitle.classList.add('in');
        // Subtitle e CTA entram com delay
        setTimeout(() => {
          document.querySelectorAll('.ms1-content .m-reveal').forEach(el => el.classList.add('in'));
        }, 300);
      });
    }

    // --- IntersectionObserver para .m-reveal (seções genéricas) ---
    const mio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.dataset.count) runCounter(e.target);
        mio.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // Exclui elementos que GSAP vai controlar
    document.querySelectorAll('.m-reveal').forEach(el => {
      if (!el.hasAttribute('data-m-gsap')) mio.observe(el);
    });

    // --- Timeline do Método: stagger via IntersectionObserver ---
    const timelineIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        timelineIO.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.ms7-item').forEach(el => timelineIO.observe(el));

    // --- Ripple nos botões mobile ---
    document.querySelectorAll('.m-btn-cta, .m-form-card .btn-green').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        const r = btn.getBoundingClientRect();
        const size = Math.max(r.width, r.height);
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        ripple.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-r.left-size/2}px;top:${e.clientY-r.top-size/2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });

    // --- Parallax no hero background (igual ao desktop) ---
    const ms1Bg = document.querySelector('.ms1-bg');
    if (ms1Bg) {
      const ms1 = document.querySelector('.ms1');
      const updateMs1Par = () => {
        const scrollY = window.scrollY;
        const h = ms1 ? ms1.offsetHeight : window.innerHeight;
        if (scrollY < h + 100) {
          ms1Bg.style.transform = `translate3d(0, ${scrollY * 0.25}px, 0)`;
        }
      };
      addEventListener('scroll', updateMs1Par, { passive: true });
    }

    // --- GSAP: animações 3D nos cards (equivalente ao desktop) ---
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {

      // Stat cards — rotateX swipe-up (igual ao .stat no desktop)
      gsap.fromTo('.ms6-stat',
        { opacity: 0, y: 70, rotateX: -30 },
        {
          opacity: 1, y: 0, rotateX: 0,
          stagger: 0.14, duration: 0.85, ease: 'power3.out',
          transformPerspective: 1000, transformOrigin: 'center bottom',
          scrollTrigger: { trigger: '.ms6-stats', start: 'top 80%' },
          onComplete: () => {
            document.querySelectorAll('.ms6-stat h3[data-count]').forEach(el => {
              if (!el.dataset.counted) {
                el.dataset.counted = '1';
                runCounter(el);
              }
            });
          }
        }
      );

      // Case card — swipe-up com perspectiva
      gsap.fromTo('.ms10-card',
        { opacity: 0, y: 70, rotateX: -14 },
        {
          opacity: 1, y: 0, rotateX: 0,
          duration: 0.95, ease: 'power3.out',
          transformPerspective: 1000, transformOrigin: 'top center',
          scrollTrigger: { trigger: '.ms10', start: 'top 75%' }
        }
      );

      // Diferenciais — stagger rotateX (igual ao .dif desktop)
      gsap.fromTo('.ms13-card',
        { opacity: 0, y: 80, rotateX: -20 },
        {
          opacity: 1, y: 0, rotateX: 0,
          stagger: 0.14, duration: 0.88, ease: 'power3.out',
          transformPerspective: 1000, transformOrigin: 'top center',
          scrollTrigger: { trigger: '.ms13-list', start: 'top 78%' }
        }
      );

      // Carrossel de depoimentos — feed entrance
      gsap.fromTo('.ms12-carousel img',
        { opacity: 0, y: 100, rotateX: -16 },
        {
          opacity: 1, y: 0, rotateX: 0,
          stagger: 0.16, duration: 1, ease: 'power3.out',
          transformPerspective: 1000, transformOrigin: 'top center',
          scrollTrigger: { trigger: '.ms12-carousel', start: 'top 80%' }
        }
      );

      // Founders photo — scale-in
      gsap.fromTo('.ms11-photo',
        { opacity: 0, scale: 0.94 },
        {
          opacity: 1, scale: 1,
          duration: 1, ease: 'power2.out',
          scrollTrigger: { trigger: '.ms11-photos', start: 'top 80%' }
        }
      );

      // Logo do Método — scale igual ao desktop
      gsap.fromTo('.ms7-logo',
        { opacity: 0, scale: 0.85 },
        {
          opacity: 1, scale: 1,
          duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: '.ms7', start: 'top 80%' }
        }
      );
    }

    // --- Counters nos stats mobile ---
    // Observa o CONTAINER (não os h3 filhos) para evitar bug do iOS Safari
    // com IntersectionObserver em filhos de elementos com 3D transform (rotateX do GSAP)
    function fireCounters() {
      document.querySelectorAll('.ms6-stat h3[data-count]').forEach(el => {
        if (!el.dataset.counted) {
          el.dataset.counted = '1';
          runCounter(el);
        }
      });
    }
    const statsContainer = document.querySelector('.ms6-stats');
    if (statsContainer) {
      const statsIO = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          setTimeout(fireCounters, 400); // aguarda início da animação GSAP
          statsIO.disconnect();
        });
      }, { threshold: 0.1 });
      statsIO.observe(statsContainer);
    }
    // Fallback: 3s após load, força counters caso IO nunca dispare (iOS quirk)
    setTimeout(fireCounters, 3000);

  } // end isMobile
})();
