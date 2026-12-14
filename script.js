(() => {
  const cfg = window.SITE_CONFIG || {};

  const esc = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const showToast = (msg) => {
    const slot = document.getElementById('toast-slot');
    if (!slot) return;
    slot.innerHTML = `<div class="toast">${esc(msg)}</div>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      slot.innerHTML = '';
    }, 2600);
  };

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    document.body.removeChild(ta);
    return ok;
  };

  // Ambient Golden Bokeh Dust Canvas (ultra-lightweight 60fps luxury motion)
  const dustCanvas = document.getElementById('gold-dust');
  if (dustCanvas && dustCanvas.getContext) {
    const ctx = dustCanvas.getContext('2d');
    let w = 0;
    let h = 0;
    const resize = () => {
      w = dustCanvas.width = window.innerWidth;
      h = dustCanvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = window.innerWidth < 600 ? 18 : 28;
    const motes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.15 - Math.random() * 0.32,
      a: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.015;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        const alpha = m.a * (0.6 + 0.4 * Math.sin(m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 206, 152, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Spotlight hover effect for glass cards
  document.querySelectorAll('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // Juicy Staggered Scroll Reveals — triggers only when element enters the visible sweet spot!
  const revealEls = document.querySelectorAll('[data-reveal]');
  revealEls.forEach((el) => {
    const delay = el.getAttribute('data-delay');
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -12% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // Scroll Progress Bar + Subtle Portrait Parallax + Floating Mobile Dock
  const dock = document.getElementById('floating-dock');
  const progressBar = document.getElementById('scroll-progress');
  const portraitMonolith = document.querySelector('.portrait-monolith');

  const onScroll = () => {
    const y = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    }
    if (dock) {
      dock.classList.toggle('visible', y > 420);
    }
    if (portraitMonolith && y < 700) {
      const shift = Math.min(26, y * 0.06);
      portraitMonolith.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Dynamic footer year
  const yEl = document.getElementById('year-now');
  if (yEl) yEl.textContent = String(new Date().getFullYear());

  // Copy phone
  const copyPhoneBtn = document.getElementById('btn-copy-phone');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', async () => {
      if (await copyText(cfg.phoneRaw || '+79181392224')) {
        showToast('Номер скопирован');
      }
    });
  }

  // Share business card (native Web Share API on iPhone/Android + copy fallback)
  const shareCard = async () => {
    const url = window.location.href;
    const shareData = {
      title: `${cfg.fullName || 'Роман Кумпал'} — Недвижимость в Краснодаре`,
      text: `${cfg.fullName || 'Роман Кумпал'} — недвижимость в Краснодаре. Телефон: ${cfg.phoneDisplay || '+7 (918) 139-22-24'}`,
      url,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (await copyText(url)) {
      showToast('Ссылка на визитку скопирована');
    }
  };

  ['nav-share-btn', 'hero-share-btn', 'dock-share-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', shareCard);
  });

  // Save Contact (.vcf vCard) — works natively on iPhone and Android
  const vcardBtn = document.getElementById('btn-save-vcard');
  if (vcardBtn) {
    vcardBtn.addEventListener('click', () => {
      const vcf = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:Кумпал;Роман;;;',
        'FN:Роман Кумпал (Недвижимость)',
        'ORG:Недвижимость Краснодара',
        'TITLE:Эксперт по недвижимости',
        `TEL;TYPE=CELL,VOICE:${cfg.phoneRaw || '+79181392224'}`,
        `URL:${window.location.href}`,
        `NOTE:Telegram: ${cfg.telegramChannel || 'https://t.me/roman_rieltor_krd'} | MAX: ${cfg.maxDirect || ''}`,
        'END:VCARD',
      ].join('\r\n');

      const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Roman-Kumpal.vcf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      showToast('Контакт готов к сохранению');
    });
  }

  // =========================================================
  // MODERATED REVIEWS ENGINE (Google Sheets Apps Script + reviews.json)
  // =========================================================
  const reviewsContainer = document.getElementById('reviews-container');
  const modal = document.getElementById('review-modal');
  const reviewForm = document.getElementById('review-form');
  const ratingInput = document.getElementById('review-rating');
  const dealInput = document.getElementById('review-deal');

  const openModal = () => {
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const btnOpenTop = document.getElementById('btn-open-review-top');
  if (btnOpenTop) btnOpenTop.addEventListener('click', openModal);
  const btnClose = document.getElementById('btn-close-review');
  if (btnClose) btnClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Star rating picker
  document.querySelectorAll('#star-picker .star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.star);
      ratingInput.value = String(val);
      document.querySelectorAll('#star-picker .star-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.star) <= val);
      });
    });
  });

  // Deal type chips
  document.querySelectorAll('#deal-chips .deal-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#deal-chips .deal-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      dealInput.value = btn.dataset.deal;
    });
  });

  const formatReviewDate = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return '';
    // Уже в формате ДД.ММ.ГГГГ
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(s)) return s;
    // Формат ГГГГ-ММ-ДД
    const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) return `${isoMatch[3]}.${isoMatch[2]}.${isoMatch[1]}`;
    // Строка вида "Mon Nov 16 2026 00:00:00 GMT+0300 (Москва, стандартное время)"
    const parsed = new Date(s.replace(/\s*\([^)]*\)\s*$/, ''));
    if (!isNaN(parsed.getTime())) {
      const dd = String(parsed.getDate()).padStart(2, '0');
      const mm = String(parsed.getMonth() + 1).padStart(2, '0');
      const yyyy = parsed.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    }
    return s.split(' ')[0];
  };

  const renderReviews = (list) => {
    if (!reviewsContainer) return;
    if (!list || !list.length) {
      reviewsContainer.innerHTML = `
        <div class="glass-card reviews-empty">
          <div class="reviews-empty-title">Будьте первым, кто оставит отзыв</div>
          <p class="reviews-empty-sub">
            Если мы уже общались или провели сделку, поделитесь впечатлением — все отзывы проходят проверку перед публикацией.
          </p>
          <button type="button" class="btn-lg btn-gold" id="btn-empty-review">Написать отзыв</button>
        </div>
      `;
      const btn = document.getElementById('btn-empty-review');
      if (btn) btn.addEventListener('click', openModal);
      return;
    }

    reviewsContainer.innerHTML = `
      <div class="reviews-grid">
        ${list
          .map((r) => {
            const starsCount = Math.max(1, Math.min(5, Number(r.rating) || 5));
            const stars = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
            const cleanDate = formatReviewDate(r.date);
            return `
              <article class="glass-card review-card" data-spotlight>
                <div class="review-top">
                  <span class="review-stars" aria-label="Оценка ${starsCount} из 5">${stars}</span>
                  ${r.deal ? `<span class="review-tag">${esc(r.deal)}</span>` : ''}
                </div>
                <p class="review-text">${esc(r.text)}</p>
                <div class="review-foot">
                  <span class="review-author">${esc(r.author)}</span>
                  ${cleanDate ? `<span class="review-date tabular">${esc(cleanDate)}</span>` : ''}
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  };

  const loadReviews = async () => {
    const apiUrl = (cfg.reviewsApiUrl || '').trim();
    if (apiUrl) {
      try {
        const res = await fetch(apiUrl);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            renderReviews(data);
            return;
          }
        }
      } catch (_) {}
    }

    // Static reviews.json fallback
    try {
      const res = await fetch('./reviews.json?v=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          renderReviews(data);
          return;
        }
      }
    } catch (_) {}

    renderReviews([]);
  };

  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(reviewForm);
      const payload = {
        author: String(fd.get('author') || '').trim(),
        rating: Number(fd.get('rating') || 5),
        deal: String(fd.get('deal') || 'Покупка').trim(),
        text: String(fd.get('text') || '').trim(),
      };
      if (!payload.author || !payload.text) return;

      const submitBtn = document.getElementById('btn-submit-review');
      const apiUrl = (cfg.reviewsApiUrl || '').trim();

      if (apiUrl) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправляем...';
        try {
          await fetch(apiUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload),
          });
          reviewForm.reset();
          closeModal();
          showToast('Спасибо! Отзыв отправлен на проверку');
        } catch (_) {
          showToast('Не удалось отправить — попробуйте чуть позже');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Отправить отзыв';
        }
      } else {
        // Fallback before Google Sheets is connected: offer sending review directly to Telegram
        const msg = `Отзыв для сайта:\nИмя: ${payload.author}\nОценка: ${payload.rating}/5\nТема: ${payload.deal}\nТекст: ${payload.text}`;
        const tgUrl = `https://t.me/+79181392224?text=${encodeURIComponent(msg)}`;
        window.open(tgUrl, '_blank', 'noopener,noreferrer');
        reviewForm.reset();
        closeModal();
        showToast('Спасибо! Отзыв передан на проверку');
      }
    });
  }

  loadReviews();
})();
