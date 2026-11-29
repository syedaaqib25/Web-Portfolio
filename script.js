'use strict';

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionKey = 'portfolio.ui.motion';
const motionDismissKey = 'portfolio.ui.motionDismissed';
let motionMode = 'auto';
let motionDismissed = false;

try {
  const savedMotion = localStorage.getItem(motionKey);
  if (savedMotion === 'on' || savedMotion === 'off') motionMode = savedMotion;
  motionDismissed = sessionStorage.getItem(motionDismissKey) === '1';
} catch { /* Private browsing */ }

function isMotionActive() {
  return motionMode === 'on' || (motionMode === 'auto' && !motionPreference.matches);
}

let prefersReducedMotion = !isMotionActive();
document.documentElement.classList.toggle('motion-active', !prefersReducedMotion);
if (prefersReducedMotion) {
  document.documentElement.classList.add('loading-done');
} else {
  setTimeout(() => document.documentElement.classList.add('loading-done'), 1050);
}

/* ===== PREFERENCES & SYNTHESIZED WEB AUDIO FX ===== */
const fxKey = 'portfolio.ui.ambient';
const soundKey = 'portfolio.ui.sound';
let ambientEnabled = true;
let soundEnabled = false;
let audioCtx = null;

try {
  ambientEnabled = localStorage.getItem(fxKey) !== 'off';
  soundEnabled = localStorage.getItem(soundKey) === 'on';
} catch { /* Private browsing */ }

document.documentElement.classList.toggle('fx-off', !ambientEnabled);

function playTone(freq = 540, duration = 0.035, gainVal = 0.03) {
  if (!soundEnabled || prefersReducedMotion) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  try {
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch { /* Audio blocked */ }
}

function syncSoundButton() {
  const btn = document.getElementById('sound-toggle');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(soundEnabled));
  btn.setAttribute('aria-label', soundEnabled ? 'Mute UI sound effects' : 'Enable UI sound effects');
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  try { localStorage.setItem(soundKey, soundEnabled ? 'on' : 'off'); } catch { /* Session only */ }
  syncSoundButton();
  if (soundEnabled) playTone(660, 0.05, 0.04);
  notifyAction(soundEnabled ? 'UI sound effects on' : 'UI sound effects muted');
}

function toggleAmbient() {
  ambientEnabled = !ambientEnabled;
  document.documentElement.classList.toggle('fx-off', !ambientEnabled);
  try { localStorage.setItem(fxKey, ambientEnabled ? 'on' : 'off'); } catch { /* Session only */ }
  window.dispatchEvent(new Event('ambientchange'));
  playTone(ambientEnabled ? 620 : 420);
  notifyAction(ambientEnabled ? 'Ambient effects on' : 'Ambient effects off');
}

let toastTimer;
function notifyAction(message) {
  const toast = document.getElementById('action-toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 3000);
}

/* ===== ENHANCED REVEALS (FADE IN / FADE OUT + DIRECTIONAL ABOUT) ===== */
document.documentElement.classList.add('enhanced');
document.querySelectorAll('.loading-text span').forEach((letter, index) => {
  letter.style.setProperty('--letter', String(index));
});

const revealTargets = [...document.querySelectorAll(
  '#about-img, #about-text, .section-header, .journey-card, .reveal-section, .github-stat-card, .heatmap-card, .activity-feed, .languages-section, .project-card, .contact-info, .contact-form-card, .footer-inner'
)];

const revealObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.classList.toggle('is-visible', entry.isIntersecting);
  }
}, { rootMargin: '-12% 0px -10% 0px', threshold: 0.06 });

for (const el of revealTargets) {
  if (el.id !== 'about-img' && el.id !== 'about-text') {
    el.classList.add('reveal');
  }
  revealObserver.observe(el);
}

function refreshReveals() {
  for (const el of revealTargets) {
    revealObserver.unobserve(el);
    revealObserver.observe(el);
  }
}

function syncMotionBanner() {
  const banner = document.getElementById('motion-banner');
  if (!banner) return;
  banner.hidden = !(motionPreference.matches && motionMode === 'auto' && !motionDismissed);
}

function syncMotionState(announce = false) {
  prefersReducedMotion = !isMotionActive();
  document.documentElement.classList.toggle('motion-active', !prefersReducedMotion);
  document.documentElement.classList.add('loading-done');
  syncMotionBanner();
  refreshReveals();
  window.dispatchEvent(new Event('motionchange'));
  if (announce) {
    notifyAction(prefersReducedMotion ? 'Animations paused (reduced motion)' : 'Scroll animations enabled');
  }
}

function setMotionMode(mode) {
  motionMode = mode;
  try { localStorage.setItem(motionKey, mode); } catch { /* Session only */ }
  syncMotionState(true);
}

function toggleMotion() {
  setMotionMode(isMotionActive() ? 'off' : 'on');
  playTone(prefersReducedMotion ? 420 : 640);
}

motionPreference.addEventListener('change', () => syncMotionState(false));
document.addEventListener('DOMContentLoaded', () => {
  syncMotionBanner();
  const enableBtn = document.getElementById('motion-enable-btn');
  const dismissBtn = document.getElementById('motion-dismiss-btn');
  if (enableBtn) {
    enableBtn.addEventListener('click', () => {
      setMotionMode('on');
      playTone(660);
    });
  }
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      motionDismissed = true;
      try { sessionStorage.setItem(motionDismissKey, '1'); } catch { /* Session only */ }
      syncMotionBanner();
    });
  }
});

/* ===== JOURNEY TIMELINE GEOMETRY (STARTS AT DOT 1, ENDS AT TCS DOT) ===== */
const journeyTimeline = document.querySelector('.timeline');
let timelineSpanPx = 0;

function sizeJourneyLine() {
  if (!journeyTimeline) return;
  const dots = journeyTimeline.querySelectorAll('.timeline-item .timeline-dot');
  const firstDot = dots[0];
  const lastDot = dots[dots.length - 1];
  if (!firstDot || !lastDot) return;

  const containerTop = journeyTimeline.getBoundingClientRect().top;
  const firstRect = firstDot.getBoundingClientRect();
  const lastRect = lastDot.getBoundingClientRect();
  const startCenter = firstRect.top + firstRect.height / 2;
  const endCenter = lastRect.top + lastRect.height / 2;

  timelineSpanPx = Math.max(0, endCenter - startCenter);
  journeyTimeline.style.setProperty('--journey-top', `${Math.max(0, startCenter - containerTop)}px`);
  journeyTimeline.style.setProperty('--journey-length', `${timelineSpanPx}px`);
}

if (journeyTimeline) {
  new ResizeObserver(sizeJourneyLine).observe(journeyTimeline);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(sizeJourneyLine).catch(() => {});
  }
  sizeJourneyLine();
}

/* ===== SCROLL PROGRESS BAR, TIMELINE FILL & BACK TO TOP ===== */
document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.getElementById('scroll-indicator');
  const backToTopButton = document.getElementById('backToTop');
  const header = document.querySelector('.site-header');
  let ticking = false;

  syncSoundButton();
  const soundBtn = document.getElementById('sound-toggle');
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (header) header.classList.toggle('is-scrolled', scrollTop > 40);

    if (journeyTimeline) {
      const firstDot = journeyTimeline.querySelector('.timeline-item .timeline-dot');
      const startTop = firstDot ? firstDot.getBoundingClientRect().top + firstDot.offsetHeight / 2 : journeyTimeline.getBoundingClientRect().top;
      const denom = timelineSpanPx || journeyTimeline.offsetHeight || 1;
      const fill = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - startTop) / denom));
      journeyTimeline.style.setProperty('--journey-fill', fill.toFixed(4));
    }

    if (progressBar) progressBar.style.height = `${scrollPercent}%`;
    if (backToTopButton) backToTopButton.classList.toggle('show', scrollTop > 300);
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });

  updateScrollUI();

  if (backToTopButton) {
    backToTopButton.addEventListener('click', () => {
      playTone(580);
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }
});

/* ===== 3D CARD TILT & CURSOR SPOTLIGHT ===== */
const spotlightQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
for (const card of document.querySelectorAll('.project-card')) {
  card.addEventListener('pointermove', (event) => {
    if (prefersReducedMotion || !spotlightQuery.matches) return;
    const rect = card.getBoundingClientRect();
    const rx = (event.clientX - rect.left) / rect.width;
    const ry = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    card.style.setProperty('--tilt-x', `${((0.5 - ry) * 3.5).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${((rx - 0.5) * 3.5).toFixed(2)}deg`);
  }, { passive: true });

  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  });
}

/* ===== NAVIGATION & SCROLL-SPY ===== */
function initNavigation() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const toggle = header.querySelector('.menu-toggle');
  const links = [...header.querySelectorAll('.nav-links a')];
  const sections = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
  const closeMenu = () => { if (toggle) toggle.setAttribute('aria-expanded', 'false'); };

  if (toggle) {
    toggle.addEventListener('click', () => {
      playTone(520);
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    });
  }

  header.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !link.hash) return;
    playTone(580);
    closeMenu();
    const target = document.querySelector(link.hash);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });

  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle && toggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      toggle.focus();
    }
  });

  header.addEventListener('focusout', (event) => {
    if (!header.contains(event.relatedTarget)) closeMenu();
  });

  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) closeMenu();
  });

  window.matchMedia('(max-width: 940px)').addEventListener('change', closeMenu);

  let observer;
  let line;
  let pendingFrame = 0;

  function update() {
    pendingFrame = 0;
    const current = sections.filter((section) => section.getBoundingClientRect().top <= line + 1).pop();
    links.forEach((link, i) => {
      if (current === sections[i]) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', () => {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(update);
  }, { passive: true });

  function trackSections() {
    if (observer) observer.disconnect();
    line = Math.min(120, Math.floor(window.innerHeight / 3));
    observer = new IntersectionObserver(update, {
      rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 2)}px 0px`
    });
    sections.forEach((section) => observer.observe(section));
    update();
  }

  trackSections();
  window.addEventListener('resize', trackSections);
}
initNavigation();

/* ===== TECH STACK FILTERS (WITH VIEW TRANSITIONS API) ===== */
const filterGroup = document.querySelector('.stack-filters');
if (filterGroup) {
  filterGroup.addEventListener('click', (event) => {
    const selected = event.target.closest('button');
    if (!selected) return;
    playTone(620);

    const applyFilter = () => {
      for (const button of filterGroup.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button === selected));
      }
      for (const category of document.querySelectorAll('.tech-category')) {
        category.hidden = selected.dataset.filter !== 'all' && selected.dataset.filter !== category.id;
      }
    };

    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
      document.startViewTransition(applyFilter);
    } else {
      applyFilter();
    }
  });
}

/* ===== CLIPBOARD COPY EMAIL ===== */
const copyStatus = document.getElementById('copy-status');
let copyTimer;
async function copyEmail() {
  clearTimeout(copyTimer);
  const emailEl = document.getElementById('contact-email');
  if (!emailEl || !copyStatus) return;
  try {
    await navigator.clipboard.writeText(emailEl.textContent.trim());
    copyStatus.textContent = 'Copied';
    playTone(720, 0.05);
  } catch {
    copyStatus.textContent = 'Select the email address to copy it.';
  }
  notifyAction(copyStatus.textContent === 'Copied' ? 'Email copied to clipboard' : copyStatus.textContent);
  copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3500);
}
const copyBtn = document.querySelector('.copy-email');
if (copyBtn) copyBtn.addEventListener('click', copyEmail);

/* ===== RESUME DOWNLOAD ANIMATION ===== */
document.addEventListener('DOMContentLoaded', () => {
  const downloadLabel = document.getElementById('resumeDownloadBtn');
  const downloadAnchor = downloadLabel ? downloadLabel.closest('a[download]') : null;
  let resetTimer = null;

  if (downloadAnchor && downloadLabel) {
    downloadAnchor.addEventListener('click', () => {
      playTone(680, 0.06);
      if (prefersReducedMotion) return;
      clearTimeout(resetTimer);
      downloadLabel.classList.remove('is-downloading');
      void downloadLabel.offsetWidth;
      downloadLabel.classList.add('is-downloading');
      resetTimer = setTimeout(() => {
        downloadLabel.classList.remove('is-downloading');
      }, 3600);
    });
  }
});

/* ===== CONTACT FORM & VALIDATION ===== */
document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const submitLoading = document.getElementById('submitLoading');
  const formMessage = document.getElementById('formMessage');
  const messageText = document.getElementById('messageText');
  const messageInput = document.getElementById('message');

  function detectGibberish(text) {
    const errors = [];
    const cleanText = text.trim().replace(/\s+/g, ' ');
    if (cleanText.length < 10) errors.push('Message must be at least 10 characters long');
    const words = cleanText.split(' ').filter((word) => word.length > 0);
    if (words.length < 3) errors.push('Message must contain at least 3 words');
    if (/(.)\1{4,}/g.test(cleanText)) errors.push('Message contains too many repeated characters');
    const wordCounts = {};
    words.forEach((word) => {
      const cw = word.toLowerCase().replace(/[^\w]/g, '');
      if (cw.length > 2) wordCounts[cw] = (wordCounts[cw] || 0) + 1;
    });
    if (Object.entries(wordCounts).some(([, c]) => c > 2)) errors.push('Message contains too many repeated words');
    const randomPatterns = [/asdfgh/i, /qwerty/i, /zxcvbn/i, /123456/i, /abcdef/i, /[!@#$%^&*]{3,}/];
    for (const p of randomPatterns) {
      if (p.test(cleanText)) {
        errors.push('Message contains random character sequences');
        break;
      }
    }
    if (/[0-9]{4,}/.test(cleanText)) errors.push('Message contains random number sequences');
    if (words.filter((w) => w.length >= 3).length < 2) errors.push('Message must contain meaningful words (3+ characters)');
    const pc = (cleanText.match(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/g) || []).length;
    if (cleanText.length > 0 && pc > cleanText.length * 0.3) errors.push('Message contains too much punctuation');
    const uc = words.filter((w) => w === w.toUpperCase() && w.length > 2);
    if (words.length > 0 && uc.length > words.length * 0.5) errors.push('Please avoid typing in all capital letters');
    return { isValid: errors.length === 0, errors };
  }

  function clearFieldStatus() {
    if (!messageInput) return;
    const mc = messageInput.parentElement;
    mc.querySelectorAll('.validation-error, .validation-success').forEach((el) => el.remove());
    messageInput.classList.remove('border-error', 'border-success');
  }

  if (messageInput) {
    let validationTimeout;
    messageInput.addEventListener('input', function () {
      clearTimeout(validationTimeout);
      validationTimeout = setTimeout(() => {
        clearFieldStatus();
        if (this.value.trim() === '') return;

        const validation = detectGibberish(this.value);
        const mc = this.parentElement;
        if (!validation.isValid) {
          this.classList.add('border-error');
          const ed = document.createElement('div');
          ed.className = 'validation-error';
          validation.errors.forEach((err, i) => {
            if (i > 0) ed.appendChild(document.createElement('br'));
            ed.appendChild(document.createTextNode(err));
          });
          mc.appendChild(ed);
          setTimeout(() => { if (ed.parentNode) ed.remove(); }, 3000);
        } else {
          this.classList.add('border-success');
          const sd = document.createElement('div');
          sd.className = 'validation-success';
          sd.textContent = 'Message looks good!';
          mc.appendChild(sd);
          setTimeout(() => { if (sd.parentNode) sd.remove(); }, 1800);
        }
      }, 450);
    });

    messageInput.addEventListener('focus', clearFieldStatus);
  }

  function setFormMessage(lines, type, mailtoHref) {
    if (!formMessage || !messageText) return;
    messageText.textContent = '';
    lines.forEach((line, idx) => {
      if (idx > 0) messageText.appendChild(document.createElement('br'));
      messageText.appendChild(document.createTextNode(line));
    });
    if (mailtoHref) {
      messageText.appendChild(document.createTextNode(' '));
      const a = document.createElement('a');
      a.href = mailtoHref;
      a.textContent = 'Click here to send email directly';
      messageText.appendChild(a);
    }
    formMessage.className = `form-message ${type}`;
    formMessage.classList.remove('hidden');
    setTimeout(() => { formMessage.classList.add('hidden'); }, 9000);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const data = {
        firstName: String(formData.get('firstName') || ''),
        lastName: String(formData.get('lastName') || ''),
        email: String(formData.get('email') || ''),
        subject: String(formData.get('subject') || ''),
        message: String(formData.get('message') || '')
      };

      const validation = detectGibberish(data.message);
      if (!validation.isValid) {
        setFormMessage(['Please fix the following issues:', ...validation.errors], 'error');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.classList.add('hidden');
      if (submitLoading) submitLoading.classList.remove('hidden');

      try {
        const response = await fetch('https://formspree.io/f/xpwrvzjo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(data)
        });
        if (response.ok) {
          playTone(760, 0.08);
          setFormMessage(['Thank you! Your message has been sent successfully.'], 'success');
          contactForm.reset();
          clearFieldStatus();
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch {
        const emailSubject = encodeURIComponent(`Portfolio Contact: ${data.subject}`);
        const emailBody = encodeURIComponent(
          `Name: ${data.firstName} ${data.lastName}\nEmail: ${data.email}\nSubject: ${data.subject}\n\nMessage:\n${data.message}`
        );
        const mailtoHref = `mailto:syedaqib2742@gmail.com?subject=${emailSubject}&body=${emailBody}`;
        setFormMessage(['Form submission could not be completed.'], 'error', mailtoHref);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.classList.remove('hidden');
        if (submitLoading) submitLoading.classList.add('hidden');
      }
    });
  }
});

/* ===== GITHUB API INTEGRATION + CONTRIBUTION HEATMAP + REPO FALLBACK ===== */
document.addEventListener('DOMContentLoaded', () => {
  const username = 'syedaaqib25';
  const endpoints = {
    user: `https://api.github.com/users/${username}`,
    repos: `https://api.github.com/users/${username}/repos?sort=pushed&per_page=100`,
    activity: `https://api.github.com/users/${username}/events`,
    contributions: `https://github-contributions-api.jogruber.de/v4/${username}?y=last`
  };

  const reposEl = document.getElementById('githubRepos');
  const starsEl = document.getElementById('githubStars');
  const followersEl = document.getElementById('githubFollowers');
  const commitsEl = document.getElementById('githubCommits');
  const commitsLabelEl = document.getElementById('githubCommitsLabel');
  const activityContainer = document.getElementById('githubActivity');
  const activitySubtitle = document.getElementById('activityFeedSubtitle');
  const languagesContainer = document.getElementById('githubLanguages');
  const heatmapEl = document.getElementById('contribution-heatmap');
  const heatmapSummaryEl = document.getElementById('heatmapSummary');

  const curatedRepoFallback = [
    { name: 'EdututePrototype2', full_name: `${username}/EdututePrototype2`, language: 'Kotlin', stargazers_count: 0, pushed_at: '2026-04-20T06:48:35Z' },
    { name: 'helpdesk-mini-project', full_name: `${username}/helpdesk-mini-project`, language: 'JavaScript', stargazers_count: 0, pushed_at: '2025-10-06T00:00:00Z' },
    { name: 'Web-Portfolio', full_name: `${username}/Web-Portfolio`, language: 'HTML', stargazers_count: 0, pushed_at: '2026-11-29T00:00:00Z' }
  ];

  function makeSvgIcon(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const paths = {
      code: ['M16 18 22 12 16 6', 'M8 6 2 12 8 18'],
      plus: ['M12 5v14', 'M5 12h14'],
      branch: ['M6 3v12', 'M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M18 9a9 9 0 0 1-9 9'],
      star: ['M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'],
      repo: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'],
      ext: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3 21 3 21 9', 'M10 14 21 3']
    };
    (paths[kind] || paths.code).forEach((d) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    return svg;
  }

  function createFeedRow({ iconKind, title, subtitle, href, label }) {
    const item = document.createElement('div');
    item.className = 'activity-item';

    const iconWrap = document.createElement('div');
    iconWrap.className = 'activity-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.appendChild(makeSvgIcon(iconKind));

    const info = document.createElement('div');
    info.className = 'activity-info';
    const titleP = document.createElement('p');
    titleP.textContent = title;
    const dateP = document.createElement('p');
    dateP.textContent = subtitle;
    info.appendChild(titleP);
    info.appendChild(dateP);

    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'accent-link';
    link.setAttribute('aria-label', label);
    link.appendChild(makeSvgIcon('ext'));

    item.appendChild(iconWrap);
    item.appendChild(info);
    item.appendChild(link);
    return item;
  }

  function createActivityItem(event) {
    const repoName = event.repo?.name || `${username}`;
    const createdAt = event.created_at ? new Date(event.created_at).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : '';
    let iconKind = 'code';
    let title = `Activity in ${repoName}`;
    switch (event.type) {
      case 'PushEvent': iconKind = 'code'; title = `Pushed to ${repoName}`; break;
      case 'CreateEvent': iconKind = 'plus'; title = `Created ${repoName}`; break;
      case 'ForkEvent': iconKind = 'branch'; title = `Forked ${repoName}`; break;
      case 'WatchEvent': iconKind = 'star'; title = `Starred ${repoName}`; break;
      case 'PullRequestEvent': iconKind = 'branch'; title = `Pull request in ${repoName}`; break;
      default: break;
    }
    return createFeedRow({
      iconKind,
      title,
      subtitle: createdAt,
      href: `https://github.com/${repoName}`,
      label: `Open ${repoName} on GitHub`
    });
  }

  function renderRepoActivity(repos, isOfflineSnapshot = false) {
    if (!activityContainer) return;
    activityContainer.textContent = '';

    const sorted = [...repos]
      .filter((r) => r && r.name)
      .sort((a, b) => Date.parse(b.pushed_at || 0) - Date.parse(a.pushed_at || 0))
      .slice(0, 5);

    if (activitySubtitle) {
      activitySubtitle.textContent = isOfflineSnapshot
        ? 'Offline fallback · Featured repository highlights'
        : 'Showing latest pushed repositories (no events in last 90 days)';
    }

    if (sorted.length === 0) {
      const box = document.createElement('div');
      box.className = 'activity-empty';
      const p = document.createElement('p');
      p.textContent = 'Live events are unavailable. Explore my public repositories directly on GitHub.';
      box.appendChild(p);
      activityContainer.appendChild(box);
      return;
    }

    const fmt = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
    sorted.forEach((repo) => {
      const lang = repo.language || 'Project';
      const stars = Number.isInteger(repo.stargazers_count) ? repo.stargazers_count : 0;
      const dateStr = Number.isFinite(Date.parse(repo.pushed_at)) ? fmt.format(new Date(repo.pushed_at)) : 'Recent';
      const fullName = repo.full_name || `${username}/${repo.name}`;
      activityContainer.appendChild(createFeedRow({
        iconKind: 'repo',
        title: `Updated ${fullName}`,
        subtitle: `${lang} · ${stars} ${stars === 1 ? 'star' : 'stars'} · Pushed ${dateStr}`,
        href: `https://github.com/${fullName}`,
        label: `Open ${fullName} on GitHub`
      }));
    });
  }

  function showCount(element, value) {
    if (!element || !Number.isFinite(value)) return;
    element.textContent = String(value);
    if (prefersReducedMotion || value === 0) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      function tick(now) {
        const progress = prefersReducedMotion ? 1 : Math.min(1, (now - start) / 650);
        element.textContent = String(Math.round(value * (1 - (1 - progress) ** 3)));
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    observer.observe(element);
  }

  function renderHeatmap(data) {
    if (!heatmapEl) return;
    heatmapEl.textContent = '';

    const entries = Array.isArray(data?.contributions) ? data.contributions : null;
    if (!entries || entries.length === 0) {
      if (heatmapSummaryEl) heatmapSummaryEl.textContent = 'Contribution timeline unavailable offline';
      const fallbackNote = document.createElement('p');
      fallbackNote.className = 'meta center';
      fallbackNote.textContent = 'Live contribution matrix requires GitHub API access.';
      heatmapEl.appendChild(fallbackNote);
      return;
    }

    const total = Number.isFinite(data?.total?.lastYear)
      ? data.total.lastYear
      : entries.reduce((sum, d) => sum + (d.count || 0), 0);

    if (heatmapSummaryEl) {
      heatmapSummaryEl.textContent = `${total} contributions in the last year`;
    }
    if (commitsEl) showCount(commitsEl, total);

    const grid = document.createElement('div');
    grid.className = 'heatmap-grid';
    const tail = entries.slice(-371);
    tail.forEach((day) => {
      const cell = document.createElement('span');
      cell.className = 'heatmap-cell';
      const level = Math.min(4, Math.max(0, Number(day.level || 0)));
      const count = Number(day.count || 0);
      cell.dataset.level = String(level);
      cell.title = `${count} ${count === 1 ? 'contribution' : 'contributions'} on ${day.date}`;
      cell.setAttribute('aria-label', cell.title);
      grid.appendChild(cell);
    });
    heatmapEl.appendChild(grid);
  }

  function renderLanguages(reposData) {
    if (!languagesContainer) return;
    languagesContainer.textContent = '';

    const languageStats = Object.create(null);
    if (Array.isArray(reposData)) {
      reposData.forEach((repo) => {
        if (repo.language) languageStats[repo.language] = (languageStats[repo.language] || 0) + 1;
      });
    }

    const sortedLanguages = Object.entries(languageStats).sort(([, a], [, b]) => b - a).slice(0, 6);
    const bar = document.getElementById('language-bar');
    if (bar) {
      bar.replaceChildren();
      const total = Object.values(languageStats).reduce((sum, count) => sum + count, 0);
      const segments = [...sortedLanguages];
      const other = total - segments.reduce((sum, [, count]) => sum + count, 0);
      if (other > 0) segments.push(['Other', other]);
      const labels = [];
      segments.forEach(([name, count], index) => {
        const segment = document.createElement('span');
        segment.style.flexGrow = String(count);
        segment.style.backgroundColor = `hsl(${167 + index * 26} 58% ${63 - index * 3}%)`;
        segment.title = `${name} · ${Math.round((count / total) * 100)}%`;
        labels.push(segment.title);
        bar.append(segment);
      });
      bar.hidden = !total;
      bar.setAttribute('role', 'img');
      bar.setAttribute('aria-label', 'Repository language shares: ' + labels.join(', '));
    }

    if (sortedLanguages.length === 0) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'language-card';
      const msg = document.createElement('div');
      msg.className = 'language-count';
      msg.textContent = 'Language breakdown unavailable right now.';
      emptyCard.appendChild(msg);
      languagesContainer.appendChild(emptyCard);
      return;
    }

    const total = Object.values(languageStats).reduce((sum, count) => sum + count, 0);
    sortedLanguages.forEach(([language, count]) => {
      const card = document.createElement('div');
      card.className = 'language-card';

      const nameEl = document.createElement('div');
      nameEl.className = 'language-name';
      nameEl.textContent = language;

      const countEl = document.createElement('div');
      countEl.className = 'language-count';
      countEl.textContent = `${count} ${count === 1 ? 'repository' : 'repositories'} · ${Math.round((count / total) * 100)}%`;

      card.appendChild(nameEl);
      card.appendChild(countEl);
      languagesContainer.appendChild(card);
    });
  }

  async function githubJSON(url, cacheKey) {
    if (cacheKey) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.ts < 600000) return parsed.data;
        }
      } catch { /* ignore cache errors */ }
    }

    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error('GitHub request failed');
      const data = await response.json();
      if (cacheKey) {
        try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data })); } catch { /* quota */ }
      }
      return data;
    } finally {
      clearTimeout(deadline);
    }
  }

  async function initGitHub() {
    const [profileRes, reposRes, eventsRes, contribRes] = await Promise.allSettled([
      githubJSON(endpoints.user, 'gh.profile.v1'),
      githubJSON(endpoints.repos, 'gh.repos.v1'),
      githubJSON(endpoints.activity, 'gh.events.v1'),
      githubJSON(endpoints.contributions, 'gh.contrib.v1')
    ]);

    const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
    const reposData = reposRes.status === 'fulfilled' && Array.isArray(reposRes.value) ? reposRes.value : null;
    const eventsData = eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value) ? eventsRes.value : null;
    const contribData = contribRes.status === 'fulfilled' ? contribRes.value : null;

    if (profile && Number.isFinite(profile.public_repos)) showCount(reposEl, profile.public_repos);
    else if (reposEl) reposEl.textContent = '-';

    if (profile && Number.isFinite(profile.followers)) showCount(followersEl, profile.followers);
    else if (followersEl) followersEl.textContent = '-';

    if (reposData) {
      const dateFormat = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
      for (const label of document.querySelectorAll('[data-repo]')) {
        const repo = reposData.find((item) => item.name === label.dataset.repo);
        if (!repo || !Number.isInteger(repo.stargazers_count) || !Number.isFinite(Date.parse(repo.pushed_at))) continue;
        const stars = repo.stargazers_count;
        label.textContent = `${stars} ${stars === 1 ? 'star' : 'stars'} · Last pushed ${dateFormat.format(new Date(repo.pushed_at))}`;
      }
      const totalStars = reposData.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
      showCount(starsEl, totalStars);
      renderLanguages(reposData);
    } else {
      if (starsEl) starsEl.textContent = '-';
      renderLanguages([]);
    }

    renderHeatmap(contribData);

    if (!contribData || !Number.isFinite(contribData?.total?.lastYear)) {
      const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      if (commitsLabelEl) commitsLabelEl.textContent = 'Recent Commits';
      githubJSON(`https://api.github.com/search/commits?q=author:${username}+committer-date:>${since}`)
        .then((d) => showCount(commitsEl, d.total_count ?? 0))
        .catch(() => { if (commitsEl) commitsEl.textContent = '-'; });
    }

    if (eventsData && eventsData.length > 0 && activityContainer) {
      activityContainer.textContent = '';
      if (activitySubtitle) activitySubtitle.textContent = 'Latest public GitHub events';
      eventsData.slice(0, 5).forEach((event) => {
        activityContainer.appendChild(createActivityItem(event));
      });
    } else if (reposData && reposData.length > 0) {
      renderRepoActivity(reposData, false);
    } else {
      renderRepoActivity(curatedRepoFallback, true);
    }
  }

  initGitHub();
});

/* ===== PROJECTS CONSTELLATION PARTICLES ===== */
(function initProjectParticles() {
  const canvas = document.getElementById('particles-projects');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const section = canvas.parentElement;
  let width = 0;
  let height = 0;
  let nodes = [];
  const mouse = { x: null, y: null };

  function setup() {
    const rect = section ? section.getBoundingClientRect() : { width: window.innerWidth, height: 600 };
    width = canvas.width = Math.max(1, Math.floor(rect.width));
    height = canvas.height = Math.max(1, Math.floor(rect.height));
    const count = prefersReducedMotion ? 28 : Math.min(55, Math.max(24, Math.floor((width * height) / 18000)));
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        r: Math.random() * 2 + 1.2
      });
    }
  }

  let frameId;
  function refreshAnimation() {
    cancelAnimationFrame(frameId);
    if (ambientEnabled) renderFrame();
  }
  window.addEventListener('motionchange', refreshAnimation);
  window.addEventListener('ambientchange', refreshAnimation);

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);
    const linkDist = 145;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      ctx.fillStyle = 'rgba(238, 242, 246, 0.45)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < linkDist) {
          const alpha = (1 - d / linkDist) * 0.25;
          ctx.strokeStyle = `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (mouse.x !== null && !prefersReducedMotion) {
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 140) {
          ctx.strokeStyle = `rgba(45, 212, 191, ${((1 - md / 140) * 0.45).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    if (ambientEnabled && !prefersReducedMotion) frameId = requestAnimationFrame(renderFrame);
  }

  if (section) {
    section.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }, { passive: true });
    section.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });
  }

  window.addEventListener('resize', () => {
    setup();
    if (prefersReducedMotion) renderFrame();
  });

  setup();
  renderFrame();
})();

/* ===== SPACE BACKGROUND: STARFIELD, BLACKHOLE PARALLAX, SHOOTING STARS ===== */
(function initStarfield() {
  const canvas = document.getElementById('global-starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let stars = [];
  let width = 0;
  let height = 0;
  const colors = [
    [238, 242, 246],
    [180, 215, 255],
    [165, 243, 232],
    [210, 225, 245]
  ];

  function createStars() {
    stars = [];
    const count = Math.floor((width * height) / 6500);
    for (let i = 0; i < count; i++) {
      const c = colors[Math.floor(Math.random() * colors.length)];
      const l = Math.random();
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: l < 0.7 ? Math.random() * 0.8 + 0.3 : (l < 0.92 ? Math.random() * 1.1 + 0.5 : Math.random() * 1.8 + 0.8),
        opacity: Math.random() * 0.65 + 0.15,
        speed: Math.random() * 0.04 + 0.01,
        color: c,
        glow: l > 0.92
      });
    }
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createStars();
  }

  let frameId;
  function refreshAnimation() {
    cancelAnimationFrame(frameId);
    if (ambientEnabled) render();
  }
  window.addEventListener('motionchange', refreshAnimation);
  window.addEventListener('ambientchange', refreshAnimation);

  function render() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach((s) => {
      const [r, g, b] = s.color;
      if (s.glow) {
        const gr = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3);
        gr.addColorStop(0, `rgba(${r},${g},${b},${s.opacity * 0.45})`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(${r},${g},${b},${s.opacity})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();

      if (!prefersReducedMotion) {
        s.y -= s.speed;
        if (s.y < 0) {
          s.y = height;
          s.x = Math.random() * width;
        }
        s.opacity += (Math.random() - 0.5) * 0.015;
        s.opacity = Math.max(0.12, Math.min(0.75, s.opacity));
      }
    });

    if (ambientEnabled && !prefersReducedMotion) frameId = requestAnimationFrame(render);
  }

  window.addEventListener('resize', () => {
    resize();
    if (prefersReducedMotion) render();
  });

  resize();
  render();
})();

(function initBlackhole() {
  const canvas = document.getElementById('blackhole-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let cx = 0;
  let cy = 0;
  let rot = 0;
  let offsetX = 0;
  let offsetY = 0;
  let targetOffsetX = 0;
  let targetOffsetY = 0;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    cx = width * 0.82;
    cy = height * 0.25;
  }

  window.addEventListener('pointermove', (e) => {
    if (prefersReducedMotion || !ambientEnabled) return;
    targetOffsetX = (e.clientX / Math.max(1, width) - 0.5) * 18;
    targetOffsetY = (e.clientY / Math.max(1, height) - 0.5) * 14;
  }, { passive: true });

  let frameId;
  function refreshAnimation() {
    cancelAnimationFrame(frameId);
    if (ambientEnabled) draw();
  }
  window.addEventListener('motionchange', refreshAnimation);
  window.addEventListener('ambientchange', refreshAnimation);

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const br = Math.min(width, height) * 0.08;
    if (!prefersReducedMotion) {
      rot += 0.0025;
      offsetX += (targetOffsetX - offsetX) * 0.05;
      offsetY += (targetOffsetY - offsetY) * 0.05;
    }

    ctx.save();
    ctx.translate(cx + offsetX, cy + offsetY);

    const og = ctx.createRadialGradient(0, 0, br * 1.5, 0, 0, br * 5);
    og.addColorStop(0, 'rgba(45,212,191,0.06)');
    og.addColorStop(0.35, 'rgba(56,189,248,0.035)');
    og.addColorStop(0.7, 'rgba(15,23,42,0.02)');
    og.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(0, 0, br * 5, 0, Math.PI * 2);
    ctx.fill();

    for (let r = 0; r < 3; r++) {
      ctx.save();
      ctx.rotate(rot + r * 0.8);
      ctx.scale(1, 0.35);
      const rr = br * (1.8 + r * 0.6);
      const rw = br * (0.15 - r * 0.03);
      const rg = ctx.createRadialGradient(0, 0, rr - rw, 0, 0, rr + rw);
      if (r === 0) {
        rg.addColorStop(0, 'rgba(45,212,191,0)');
        rg.addColorStop(0.45, 'rgba(45,212,191,0.22)');
        rg.addColorStop(0.55, 'rgba(94,234,212,0.34)');
        rg.addColorStop(1, 'rgba(45,212,191,0)');
      } else if (r === 1) {
        rg.addColorStop(0, 'rgba(56,189,248,0)');
        rg.addColorStop(0.5, 'rgba(148,163,184,0.22)');
        rg.addColorStop(1, 'rgba(56,189,248,0)');
      } else {
        rg.addColorStop(0, 'rgba(255,150,70,0)');
        rg.addColorStop(0.5, 'rgba(255,175,110,0.16)');
        rg.addColorStop(1, 'rgba(255,150,70,0)');
      }
      ctx.strokeStyle = rg;
      ctx.lineWidth = rw * 2;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const eg = ctx.createRadialGradient(0, 0, br * 0.8, 0, 0, br * 1.4);
    eg.addColorStop(0, 'rgba(0,0,0,0)');
    eg.addColorStop(0.6, 'rgba(45,212,191,0.14)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(0, 0, br * 1.4, 0, Math.PI * 2);
    ctx.fill();

    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, br);
    sg.addColorStop(0, 'rgba(10,13,18,1)');
    sg.addColorStop(0.7, 'rgba(10,13,18,0.95)');
    sg.addColorStop(1, 'rgba(10,13,18,0.4)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (ambientEnabled && !prefersReducedMotion) frameId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    if (prefersReducedMotion) draw();
  });

  resize();
  draw();
})();

(function initShootingStars() {
  const container = document.getElementById('shooting-stars-container');
  if (!container) return;

  function spawn() {
    if (!ambientEnabled || prefersReducedMotion) return;
    const s = document.createElement('div');
    s.className = 'shooting-star';
    const x = Math.random() * window.innerWidth * 0.7;
    const y = Math.random() * window.innerHeight * 0.5;
    const a = -(Math.random() * 20 + 25);
    const d = Math.random() * 0.8 + 0.8;
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.setProperty('--shoot-angle', `${a}deg`);
    s.style.setProperty('--shoot-duration', `${d}s`);
    s.style.setProperty('--shoot-delay', '0s');
    s.style.width = `${Math.random() * 80 + 60}px`;
    container.appendChild(s);
    setTimeout(() => s.remove(), d * 1000 + 100);
  }

  function next() {
    const dl = Math.random() * 5000 + 3500;
    setTimeout(() => {
      spawn();
      if (Math.random() < 0.25) setTimeout(spawn, 220);
      next();
    }, dl);
  }

  next();
})();

/* ===== HERO LIVE CLOCK & SPECIALTY CYCLER ===== */
const clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
function updateClock() {
  const now = new Date();
  const formatted = clockFormat.format(now);
  ['ist-clock', 'contact-ist'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.dateTime = now.toISOString();
      el.textContent = formatted;
    }
  });
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(now.getFullYear());
  setTimeout(updateClock, 60000 - (now.getTime() % 60000));
}
updateClock();

const specialties = ['Full-Stack Web', 'Android & Kotlin', 'Python & Flask', 'Cloud & APIs'];
let specialtyIndex = 0;
setInterval(() => {
  const el = document.getElementById('specialty');
  const hero = document.getElementById('hero');
  if (!el || !hero || prefersReducedMotion || document.hidden || hero.getBoundingClientRect().bottom <= 0) return;
  el.classList.add('is-switching');
  setTimeout(() => {
    specialtyIndex = (specialtyIndex + 1) % specialties.length;
    el.textContent = specialties[specialtyIndex];
    el.classList.remove('is-switching');
  }, 240);
}, 4000);

/* ===== DIALOGS (COMMAND PALETTE, TERMINAL, CASE STUDIES) ===== */
const palette = document.getElementById('commands');
const terminal = document.getElementById('terminal');
const caseStudy = document.getElementById('case-study');
const query = document.getElementById('command-query');
const options = document.getElementById('command-options');
const termInput = document.getElementById('terminal-input');
const termLog = document.getElementById('terminal-log');
const menuButton = document.querySelector('.menu-toggle');

function openDialog(dialog) {
  if (!dialog) return;
  const current = document.querySelector('dialog[open]');
  if (current) current.close();
  if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
  playTone(600);
  dialog.showModal();
  if (dialog === palette && query) {
    query.value = '';
    filterCommands();
    query.focus();
  }
  if (dialog === terminal && termInput) termInput.focus();
}

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => openDialog(document.getElementById(button.dataset.open)));
});

for (const dialog of document.querySelectorAll('dialog')) {
  const closeBtn = dialog.querySelector('[data-close]');
  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      dialog.close();
    }
  });
}

const commands = [...document.querySelectorAll('main section[id]')].map((section) => {
  const link = document.querySelector('.site-nav a[href="#' + section.id + '"]');
  const name = section.id === 'hero' ? 'Home' : link?.textContent || 'Footer';
  return {
    label: 'Go to ' + name,
    run() {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
      location.hash = section.id;
      section.scrollIntoView();
    }
  };
});

commands.push(
  { label: 'Copy Email', run: copyEmail },
  { label: 'Download Resume', run: () => document.querySelector('a[download]')?.click() },
  { label: 'Open Interactive Terminal', run: () => openDialog(terminal) },
  { label: 'Toggle Ambient Starfield / FX', run: toggleAmbient },
  { label: 'Toggle Scroll & UI Animations', run: toggleMotion },
  { label: 'Toggle UI Sound Effects', run: toggleSound },
  { label: 'Open GitHub Profile', run: () => document.querySelector('[data-social="github"]')?.click() },
  { label: 'Open LinkedIn Profile', run: () => document.querySelector('[data-social="linkedin"]')?.click() },
  { label: 'Open Mini Desk Live Demo', run: () => document.querySelector('.project-links a[href="https://helpdesk-mini-project.vercel.app"]')?.click() }
);

let matches = [];
let activeOption = 0;

function selectOption(index) {
  if (!options || !query) return;
  activeOption = index;
  [...options.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === index)));
  const selected = options.children[index];
  if (selected) {
    query.setAttribute('aria-activedescendant', selected.id);
    selected.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else {
    query.removeAttribute('aria-activedescendant');
  }
}

function runOption(index) {
  if (!matches[index] || !palette) return;
  playTone(640);
  palette.close();
  matches[index].run();
}

function filterCommands() {
  if (!query || !options) return;
  matches = commands.filter((command) => command.label.toLowerCase().includes(query.value.trim().toLowerCase()));
  options.replaceChildren();
  matches.forEach((command, i) => {
    const item = document.createElement('div');
    item.id = 'command-option-' + i;
    item.setAttribute('role', 'option');
    item.textContent = command.label;
    item.addEventListener('click', () => runOption(i));
    options.append(item);
  });
  const emptyEl = document.getElementById('command-empty');
  if (emptyEl) emptyEl.hidden = Boolean(matches.length);
  selectOption(0);
}

if (query) {
  query.addEventListener('input', filterCommands);
  query.addEventListener('keydown', (event) => {
    if (!matches.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      runOption(activeOption);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      selectOption((activeOption + direction + matches.length) % matches.length);
    }
  });
}

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!palette) return;
    if (palette.open) palette.close();
    else openDialog(palette);
  }
});

const terminalReplies = new Map([
  ['help', 'help · whoami · journey · skills · projects · motion · contact · clear · exit'],
  ['whoami', 'Syed Aqib — Software Developer at TCS, Hyderabad. LPU alumni (B.Tech in CSE).'],
  ['journey', 'Govt. Higher Secondary School → LPU, Phagwara → TCS, Hyderabad (2026 – Present)'],
  ['skills', 'Python, Flask, Kotlin, JavaScript, Android Studio, React, Node.js, PostgreSQL, Prisma, Docker.'],
  ['projects', '1) Institute App (Kotlin / XML / Firebase) — attendance & academic schedules\n2) Mini Desk (React / Node / PostgreSQL / Prisma) — support tickets & SLA tracking'],
  ['contact', document.getElementById('contact-email')?.textContent.trim() || 'syedaqib2742@gmail.com']
]);

const termForm = document.getElementById('terminal-form');
if (termForm && termInput && termLog) {
  termForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const command = termInput.value.trim().toLowerCase();
    termInput.value = '';
    if (!command) return;
    playTone(620);
    if (command === 'exit') { if (terminal) terminal.close(); return; }
    if (command === 'clear') { termLog.replaceChildren(); return; }
    let reply = terminalReplies.get(command) || 'Unknown command. Type help for available commands.';
    if (command === 'motion' || command === 'motion on' || command === 'motion off' || command === 'motion auto') {
      if (command === 'motion on') setMotionMode('on');
      else if (command === 'motion off') setMotionMode('off');
      else if (command === 'motion auto') setMotionMode('auto');
      else toggleMotion();
      reply = prefersReducedMotion ? 'Animations paused (reduced motion active).' : 'Scroll & starfield animations enabled.';
    }
    const line = document.createElement('p');
    line.textContent = '› ' + command + '\n' + reply;
    termLog.append(line);
    termLog.scrollTop = termLog.scrollHeight;
    termInput.focus();
  });
}

/* ===== PROJECT CASE STUDIES & STACK INTERACTIONS ===== */
const modules = {
  EdututePrototype2: 'Groups student attendance automation, timetable management, reminders, and free-period planning cleanly inside a Kotlin + XML Android client backed by Firebase.',
  'helpdesk-mini-project': 'Combines a React ticketing UI with a Node.js + Express REST backend persisted on PostgreSQL via Prisma ORM, supporting role-based workflows and SLA tracking.'
};
const stackGroups = {
  Kotlin: 'frontend',
  XML: 'tools',
  Firebase: 'tools',
  React: 'backend',
  'Node.js': 'backend',
  Express: 'backend',
  PostgreSQL: 'tools',
  Prisma: 'tools'
};
const hint = document.getElementById('stack-hint');
let pinnedHint = '';

for (const card of document.querySelectorAll('.project-card')) {
  const title = card.querySelector('.project-title')?.textContent || '';
  const pills = [...card.querySelectorAll('.pill')];
  const stack = pills.map((pill) => pill.textContent.trim());
  const links = card.querySelectorAll('.project-links a');
  const trigger = card.querySelector('.case-trigger');

  if (trigger) {
    trigger.addEventListener('click', () => {
      const studyTitle = document.getElementById('study-title');
      const body = document.getElementById('study-body');
      const repoId = card.querySelector('[data-repo]')?.dataset.repo || '';
      if (!studyTitle || !body || !caseStudy) return;

      studyTitle.textContent = title;
      body.replaceChildren();
      const sections = [
        ['Overview', card.querySelector('.body-text')?.textContent.trim().replace(/\s+/g, ' ') || ''],
        ['Architecture & Modules', modules[repoId] || ''],
        ['Tech Stack', stack.join(' · ')],
        ['Links', '']
      ];
      for (const [heading, content] of sections) {
        const h = document.createElement('h3');
        h.textContent = heading;
        body.append(h);
        if (content) {
          const p = document.createElement('p');
          p.textContent = content;
          body.append(p);
        }
      }
      for (const link of links) body.append(link.cloneNode(true));
      openDialog(caseStudy);
    });
  }

  pills.forEach((pill, i) => {
    const name = stack[i];
    const grid = document.querySelector('#' + stackGroups[name] + ' .tech-grid');
    if (!grid) return;
    const existing = [...grid.children].find((item) => item.textContent.trim() === name);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tech-item';
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-describedby', 'stack-hint');
    for (const child of (existing || pill).childNodes) button.append(child.cloneNode(true));
    if (existing) existing.replaceWith(button);
    else grid.append(button);

    const message = `Used in ${title} · ${name}`;
    for (const type of ['focus', 'pointerenter']) {
      button.addEventListener(type, () => { if (hint) hint.textContent = message; });
    }
    for (const type of ['blur', 'pointerleave']) {
      button.addEventListener(type, () => { if (hint) hint.textContent = pinnedHint; });
    }
    button.addEventListener('click', () => {
      playTone(640);
      pinnedHint = pinnedHint === message ? '' : message;
      document.querySelectorAll('button.tech-item').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button && Boolean(pinnedHint)));
      });
      if (hint) hint.textContent = pinnedHint;
    });
  });

  for (const button of card.querySelectorAll('.project-links .btn')) {
    button.addEventListener('pointermove', (event) => {
      if (prefersReducedMotion || !spotlightQuery.matches) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty('--mag-x', `${(event.clientX - box.left - box.width / 2) * 0.07}px`);
      button.style.setProperty('--mag-y', `${(event.clientY - box.top - box.height / 2) * 0.1}px`);
    });
    button.addEventListener('pointerleave', () => {
      button.style.removeProperty('--mag-x');
      button.style.removeProperty('--mag-y');
    });
  }
}

if (filterGroup) {
  filterGroup.addEventListener('click', () => {
    pinnedHint = '';
    if (hint) hint.textContent = '';
    document.querySelectorAll('button.tech-item[aria-pressed="true"]').forEach((item) => {
      item.setAttribute('aria-pressed', 'false');
    });
  });
}
