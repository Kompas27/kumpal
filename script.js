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

  const parseReviewTimestamp = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return 0;
    const ruMatch = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (ruMatch) {
      return new Date(Number(ruMatch[3]), Number(ruMatch[2]) - 1, Number(ruMatch[1])).getTime();
    }
    const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])).getTime();
    }
    const parsed = new Date(s.replace(/\s*\([^)]*\)\s*$/, ''));
    return isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  };

  const formatReviewDate = (raw) => {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^\d{2}\.\d{2}\.\d{4}$/.test(s)) return s;
    const ts = parseReviewTimestamp(s);
    if (ts > 0) {
      const d = new Date(ts);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    }
    return s.split(' ')[0];
  };

  const pluralReviews = (n) => {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return `${n} отзывов`;
    if (last === 1) return `${n} отзыв`;
    if (last >= 2 && last <= 4) return `${n} отзыва`;
    return `${n} отзывов`;
  };

  const readerModal = document.getElementById('reviews-reader-modal');
  const readerTitle = document.getElementById('reader-modal-title');
  const readerBody = document.getElementById('reader-modal-body');

  const openReader = (title, html) => {
    if (!readerModal || !readerBody) return;
    if (readerTitle) readerTitle.textContent = title;
    readerBody.innerHTML = html;
    readerModal.classList.remove('hidden');
    readerModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeReader = () => {
    if (!readerModal) return;
    readerModal.classList.add('hidden');
    readerModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const btnCloseReader = document.getElementById('btn-close-reader');
  if (btnCloseReader) btnCloseReader.addEventListener('click', closeReader);
  if (readerModal) {
    readerModal.addEventListener('click', (e) => {
      if (e.target === readerModal) closeReader();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeReader();
  });

  let allReviews = [];
  let activeReviewFilter = 'all'; // all | Покупка | Продажа

  const buildReviewCardInner = (r, clamped = true) => {
    const starsCount = Math.max(1, Math.min(5, Number(r.rating) || 5));
    const stars = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
    const cleanDate = formatReviewDate(r.date);
    const rawText = String(r.text || '').trim();
    const hasText = rawText.length > 0 && rawText !== '—' && rawText !== '-';
    const isLong = clamped && hasText && rawText.length > 175;

    return `
      <div class="review-top">
        <span class="review-stars" aria-label="Оценка ${starsCount} из 5">${stars}</span>
        ${r.deal ? `<span class="review-tag">${esc(r.deal)}</span>` : ''}
      </div>
      <div class="review-text-wrap ${hasText ? '' : 'rating-only-wrap'}">
        ${
          hasText
            ? `<p class="review-text ${clamped ? 'clamped' : ''}">${esc(rawText)}</p>
               ${isLong ? `<button type="button" class="review-more-btn" data-read-full="${r._idx}">Читать полностью</button>` : ''}`
            : `<div class="rating-only-badge">
                 <div class="rating-only-score tabular">${starsCount}.0 / 5</div>
                 <div class="rating-only-caption">Оценка без комментария</div>
               </div>`
        }
      </div>
      <div class="review-foot">
        <span class="review-author">${esc(r.author)}</span>
        ${cleanDate ? `<span class="review-date tabular">${esc(cleanDate)}</span>` : ''}
      </div>
    `;
  };

  const renderReviews = (listInput) => {
    if (!reviewsContainer) return;

    if (Array.isArray(listInput)) {
      // Строго по хронологии — самые свежие отзывы первыми
      allReviews = listInput
        .map((item, idx) => ({ ...item, _ts: parseReviewTimestamp(item.date), _orig: idx }))
        .sort((a, b) => {
          if (b._ts !== a._ts) return b._ts - a._ts;
          return a._orig - b._orig;
        })
        .map((item, idx) => ({ ...item, _idx: idx }));
    }

    if (!allReviews.length) {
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

    const avgRating = (
      allReviews.reduce((sum, r) => sum + Math.max(1, Math.min(5, Number(r.rating) || 5)), 0) / allReviews.length
    ).toFixed(1);

    const filtered = allReviews.filter((r) => {
      if (activeReviewFilter === 'all') return true;
      return String(r.deal || '').trim().toLowerCase() === activeReviewFilter.toLowerCase();
    });

    const maxDots = Math.min(filtered.length, 10);

    reviewsContainer.innerHTML = `
      <div class="reviews-toolbar">
        <div class="trust-pill tabular">
          <span class="trust-star">★</span>
          <span>${avgRating}</span>
          <span class="trust-count">· ${pluralReviews(allReviews.length)}</span>
        </div>
        <div class="reviews-filters" role="tablist" aria-label="Фильтр отзывов">
          <button type="button" class="rv-filter-btn ${activeReviewFilter === 'all' ? 'active' : ''}" data-rv-filter="all">Все</button>
          <button type="button" class="rv-filter-btn ${activeReviewFilter === 'Покупка' ? 'active' : ''}" data-rv-filter="Покупка">Покупка</button>
          <button type="button" class="rv-filter-btn ${activeReviewFilter === 'Продажа' ? 'active' : ''}" data-rv-filter="Продажа">Продажа</button>
        </div>
      </div>

      ${
        filtered.length
          ? `
            <div class="reviews-carousel-wrap">
              <div class="reviews-track" id="reviews-track">
                ${filtered
                  .map(
                    (r) => `
                    <div class="review-slide">
                      <article class="glass-card review-card" data-spotlight>
                        ${buildReviewCardInner(r, true)}
                      </article>
                    </div>
                  `
                  )
                  .join('')}
              </div>

              <div class="carousel-controls">
                <div class="carousel-dots" id="carousel-dots">
                  ${Array.from({ length: maxDots }, (_, i) => `<button type="button" class="c-dot ${i === 0 ? 'active' : ''}" data-dot="${i}" aria-label="Отзыв ${i + 1}"></button>`).join('')}
                </div>
                <div class="carousel-right">
                  <div class="carousel-arrows">
                    <button type="button" class="c-arrow" id="rv-prev" aria-label="Предыдущий отзыв">←</button>
                    <button type="button" class="c-arrow" id="rv-next" aria-label="Следующий отзыв">→</button>
                  </div>
                  <button type="button" class="btn-list-all" id="btn-reviews-list">
                    Смотреть списком (${filtered.length})
                  </button>
                </div>
              </div>
            </div>
          `
          : `<div class="glass-card reviews-empty" style="padding:26px 18px"><div class="text-muted">В категории «${esc(activeReviewFilter)}» пока нет отзывов</div></div>`
      }
    `;

    // Bind filter buttons
    reviewsContainer.querySelectorAll('[data-rv-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        activeReviewFilter = b.dataset.rvFilter;
        renderReviews();
      });
    });

    // Bind spotlight on newly rendered cards
    reviewsContainer.querySelectorAll('[data-spotlight]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    // Bind "Читать полностью"
    reviewsContainer.querySelectorAll('[data-read-full]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = allReviews.find((x) => x._idx === Number(btn.dataset.readFull));
        if (!item) return;
        openReader(
          item.author || 'Отзыв клиента',
          `<article class="glass-card review-card review-card-full">${buildReviewCardInner(item, false)}</article>`
        );
      });
    });

    // Bind "Смотреть списком" drawer
    const listBtn = document.getElementById('btn-reviews-list');
    if (listBtn) {
      listBtn.addEventListener('click', () => {
        const drawerHtml = `
          <div class="reviews-drawer-list">
            ${filtered
              .map((r) => `<article class="glass-card review-card review-card-full">${buildReviewCardInner(r, false)}</article>`)
              .join('')}
          </div>
        `;
        openReader(`Все отзывы (${filtered.length})`, drawerHtml);
      });
    }

    // Bind carousel arrows, dots & scroll sync
    const track = document.getElementById('reviews-track');
    const dots = Array.from(reviewsContainer.querySelectorAll('[data-dot]'));
    if (track) {
      const getStep = () => {
        const slide = track.querySelector('.review-slide');
        return slide ? slide.getBoundingClientRect().width + 14 : 300;
      };

      const updateActiveDot = () => {
        if (!dots.length) return;
        const step = getStep();
        const rawIdx = Math.round(track.scrollLeft / step);
        const mapped = Math.min(dots.length - 1, Math.max(0, Math.round((rawIdx / Math.max(1, filtered.length - 1)) * (dots.length - 1))));
        dots.forEach((d, i) => d.classList.toggle('active', i === (filtered.length <= dots.length ? Math.min(dots.length - 1, rawIdx) : mapped)));
      };

      track.addEventListener('scroll', updateActiveDot, { passive: true });

      dots.forEach((d) => {
        d.addEventListener('click', () => {
          const i = Number(d.dataset.dot);
          track.scrollTo({ left: i * getStep(), behavior: 'smooth' });
        });
      });

      const prevBtn = document.getElementById('rv-prev');
      const nextBtn = document.getElementById('rv-next');
      if (prevBtn) prevBtn.addEventListener('click', () => track.scrollBy({ left: -getStep(), behavior: 'smooth' }));
      if (nextBtn) nextBtn.addEventListener('click', () => track.scrollBy({ left: getStep(), behavior: 'smooth' }));
    }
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
      const rawText = String(fd.get('text') || '').trim();
      const payload = {
        author: String(fd.get('author') || '').trim(),
        rating: Number(fd.get('rating') || 5),
        deal: String(fd.get('deal') || 'Покупка').trim(),
        // Маркер "—" совместим с уже развёрнутым Apps Script и красиво отображается на сайте как оценка без текста
        text: rawText || '—',
      };
      if (!payload.author) return;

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
