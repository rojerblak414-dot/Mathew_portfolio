/* =====================================================
   MATTHEW Portfolio — js/script.js
   ຮວບຮວມສະຄຣິບຫຼັກຂອງເວັບທັງໝົດ
   ເພີ່ມຕາມ plan.md: welcome screen / particles / edge glow /
   nav pill / tab filter / counter animation
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------------
     0. WELCOME SCREEN — ນັບ 0→100% ແລ້ວ fade out
     -------------------------------------------------- */
  const welcome = document.getElementById("welcomeScreen");
  const welcomeBar = document.getElementById("welcomeBar");
  const welcomePercent = document.getElementById("welcomePercent");

  function finishWelcome() {
    if (welcome) {
      welcome.classList.add("hidden");
      welcome.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("loading");
    movePill();
  }

  if (welcome) {
    const duration = reduceMotion ? 150 : 1300;
    const start = Date.now();

    // ໃຊ້ setTimeout ແທນ rAF ເພື່ອໃຫ້ເຮັດວຽກໄດ້ທຸກບ່ອນ
    // (ລວມ browser ທີ່ຢຸດ rAF ຕອນແທັບຢູ່ເບື້ອງຫຼັງ)
    function tick() {
      const progress = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const value = Math.round(eased * 100);
      welcomePercent.textContent = value;
      welcomeBar.style.width = value + "%";

      if (progress < 1) setTimeout(tick, 16);
      else finishWelcome();
    }
    tick();
  } else {
    document.body.classList.remove("loading");
  }

  /* --------------------------------------------------
     0.5 SOUND — ເປີດ/ປິດສຽງດ້ວຍ Web Audio API (ບໍ່ຕ້ອງໄຟລ໌ mp3)
     -------------------------------------------------- */
  const soundToggle = document.getElementById("soundToggle");
  let soundOn = false; // ປິດໄວ້ກ່ອນ ເປີດເອງເມື່ອກົດປຸ່ມ
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, options = {}) {
    const {
      duration = 0.09,
      type = "sine",
      gain = 0.06,
      delay = 0,
      force = false,
    } = options;
    if (!soundOn && !force) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    vol.gain.setValueAtTime(0.0001, at);
    vol.gain.exponentialRampToValueAtTime(gain, at + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration + 0.02);
  }

  // ສຽງເມື່ອເລືອກເມນູ / ເລືອກ tab
  function playSelect() {
    tone(660, { duration: 0.07, gain: 0.05 });
    tone(990, { duration: 0.09, gain: 0.035, delay: 0.06 });
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      const next = !soundOn;

      // ຫຼິ້ນສຽງກ່ອນປ່ຽນສະຖານະ (force = ໃຫ້ດັງແມ້ຕອນປິດ)
      if (next) {
        tone(520, { duration: 0.1, gain: 0.06, force: true });
        tone(780, { duration: 0.12, gain: 0.045, delay: 0.08, force: true });
      } else {
        tone(420, { duration: 0.09, gain: 0.05, force: true });
        tone(280, { duration: 0.12, gain: 0.035, delay: 0.06, force: true });
      }

      soundOn = next;
      soundToggle.classList.toggle("active", soundOn);
      soundToggle.setAttribute("aria-pressed", String(soundOn));
      const label = soundOn ? "ປິດສຽງ" : "ເປີດສຽງ";
      soundToggle.setAttribute("aria-label", label);
      soundToggle.title = label;
      soundToggle.innerHTML = `<i class="fa-solid fa-${soundOn ? "volume-high" : "volume-xmark"}"></i>`;
    });
  }

  /* --------------------------------------------------
     1. PARTICLES — ອະນູລອຍພື້ນຫຼັງ (Canvas API ລ້ວນ)
     -------------------------------------------------- */
  const canvas = document.getElementById("particlesCanvas");

  if (canvas && !reduceMotion && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let cw = 0;
    let ch = 0;
    let timerId = null;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(70, Math.max(24, Math.floor(cw / 22)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 0.6,
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, cw, ch);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx *= -1;
        if (p.y < 0 || p.y > ch) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(125, 211, 252, 0.45)";
        ctx.fill();
      });

      // ເສັ້ນເຊື່ອມລະຫວ່າງອະນູໃກ້ ໆ ກັນ
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 110 * 110) {
            const dist = Math.sqrt(dist2);
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.1 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      timerId = setTimeout(drawParticles, 32); // ~30fps
    }

    resizeCanvas();
    drawParticles();
    window.addEventListener("resize", resizeCanvas);

    // ຢຸດວາດຕອນປ່ຽນແທັບ ເພື່ອປະຢັດ CPU
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        clearTimeout(timerId);
        timerId = null;
      } else if (!timerId) {
        drawParticles();
      }
    });
  }

  /* --------------------------------------------------
     2. EDGE GLOW — ແສງໃນບັດຕິດຕາມ cursor
     -------------------------------------------------- */
  document.querySelectorAll(".edge-glow").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "50%");
    });
  });

  /* --------------------------------------------------
     3. ເມນູມືຖື (Hamburger)
     -------------------------------------------------- */
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");

  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("open");
    const icon = hamburger.querySelector("i");
    icon.classList.toggle("fa-bars");
    icon.classList.toggle("fa-xmark");
  });

  // ຄິກລິງກ໌ໃນເມນູ (ມືຖື) → ປິດເມນູ
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      playSelect();
      navLinks.classList.remove("open");
      const icon = hamburger.querySelector("i");
      icon.classList.add("fa-bars");
      icon.classList.remove("fa-xmark");
    });
  });

  /* --------------------------------------------------
     4. ແຖບເມນູ + ປຸ່ມກັບຂຶ້ນເທິງສຸດ ເມື່ອເລື່ອນ
     -------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const backTop = document.getElementById("backTop");

  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    navbar.classList.toggle("scrolled", y > 40);
    backTop.classList.toggle("show", y > 500);
    highlightNav();
  });

  backTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* --------------------------------------------------
     5. ໄຮໄລຕ໌ chip + ຢາງເລື່ອນ (sliding pill)
     -------------------------------------------------- */
  const navChips = document.querySelectorAll(".nav-chip");
  const navPill = document.getElementById("navPill");
  const navTargets = Array.from(navChips)
    .map((chip) => document.querySelector(chip.getAttribute("href")))
    .filter(Boolean);
  let lastActive = "";

  function movePill() {
    if (!navPill) return;
    const activeChip = navLinks.querySelector(".nav-chip.active");
    if (!activeChip) return;
    navPill.style.width = `${activeChip.offsetWidth}px`;
    navPill.style.transform = `translateX(${activeChip.offsetLeft}px)`;
    navPill.classList.add("ready");
  }

  function highlightNav() {
    let current = "home";
    navTargets.forEach((target) => {
      const top = target.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY >= top - 140) current = target.id;
    });

    if (current === lastActive) return;
    lastActive = current;

    navChips.forEach((chip) => {
      chip.classList.toggle("active", chip.getAttribute("href") === `#${current}`);
    });
    movePill();
  }

  window.addEventListener("resize", movePill);
  window.addEventListener("load", movePill); // ລໍຖ້າ font ໂຫຼດແລ້ວວັດຂະໜາດໃໝ່
  highlightNav();

  /* --------------------------------------------------
     7. ເອັບເຟັກເຜີຍເນື້ອຫາຕອນເລື່ອນ (data-reveal)
     -------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll("[data-reveal]").forEach((el) => {
    revealObserver.observe(el);
  });

  /* --------------------------------------------------
     8. Typewriter — ພິມຕຳແໜ່ງງານວົນໄປເລື່ອຍ ໆ
     -------------------------------------------------- */
  const roles = ["Programmer", "App Developer", "IT Student @ Lao Top College"];
  const typewriterEl = document.getElementById("typewriter");

  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    const text = roles[roleIndex];
    typewriterEl.textContent = deleting
      ? text.slice(0, --charIndex)
      : text.slice(0, ++charIndex);

    let delay = deleting ? 55 : 110;

    if (!deleting && charIndex === text.length) {
      delay = 2000;
      deleting = true;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 400;
    }

    setTimeout(typeLoop, delay);
  }

  if (typewriterEl) typeLoop();

  /* --------------------------------------------------
     9. Tab Filter — ກອງໂຄງການ All / Web / App / Other
     -------------------------------------------------- */
  const projectTabs = document.querySelectorAll(".project-tab");
  const projectCards = document.querySelectorAll(".project-card[data-category]");

  projectTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      playSelect();
      const filter = tab.dataset.filter;

      projectTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });

      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("filtered-out", !show);
      });
    });
  });

  /* --------------------------------------------------
     10. Counter Animation — ຕົວເລກ stats ນັບຂຶ້ນ
     -------------------------------------------------- */
  const counters = document.querySelectorAll(".stat-number[data-count]");

  if (counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const el = entry.target;
          const target = Number(el.dataset.count) || 0;
          counterObserver.unobserve(el);

          if (reduceMotion) {
            el.textContent = target;
            return;
          }

          const start = Date.now();
          const duration = 1200;

          function step() {
            const progress = Math.min((Date.now() - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(eased * target);
            if (progress < 1) setTimeout(step, 16);
          }
          step();
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* --------------------------------------------------
     11. ປີປັດຈຸບັນໃນ footer
     -------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
