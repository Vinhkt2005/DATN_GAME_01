(function () {
  if (typeof dayjs !== 'undefined' && typeof dayjs_plugin_duration !== 'undefined') {
    dayjs.extend(dayjs_plugin_duration);
  }

  window.showToast = function (message, type = 'success') {
    const palette = {
      success: '#22c55e',
      error: '#ef4444',
      warning: '#f97316',
      info: '#38bdf8'
    };
    Toastify({
      text: message,
      gravity: 'top',
      position: 'right',
      duration: 3200,
      close: true,
      style: {
        background: palette[type] || palette.success,
        borderRadius: '999px',
        fontSize: '0.85rem'
      }
    }).showToast();
  };

  window.searchBox = function () {
    return {
      keyword: '',
      suggestions: [],
      onInput() {
        const query = this.keyword.toLowerCase();
        if (!query) {
          this.suggestions = [];
          return;
        }
        const source = (window.mockData.featuredProducts || []).concat(window.mockData.flashSale.products || []);
        this.suggestions = source.filter(item => item.name.toLowerCase().includes(query)).slice(0, 5);
      },
      formatPrice(value) {
        return uiHelpers.formatPrice(value);
      }
    };
  };

  function renderHero() {
    const slider = document.getElementById('hero-slider');
    if (!slider || !window.mockData.heroSlides) return;
    slider.innerHTML = window.mockData.heroSlides.map(slide => `
      <div class="swiper-slide">
        <div class="relative rounded-3xl overflow-hidden hero-bg border border-white/5">
          <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent"></div>
          <img src="${slide.image}" alt="${slide.title}" class="w-full h-[420px] object-cover opacity-80" loading="lazy"/>
          <div class="absolute inset-0 flex flex-col justify-center gap-4 p-10 max-w-xl" data-aos="fade-up">
            <span class="inline-flex w-max px-3 py-1 rounded-full bg-white/10 text-xs uppercase tracking-widest text-brand-white border border-white/10">${slide.badge}</span>
            <h1 class="text-3xl md:text-5xl font-extrabold leading-tight">${slide.title}</h1>
            <p class="text-base md:text-lg text-brand-gray">${slide.subtitle}</p>
            <div class="flex items-center gap-3">
              <a href="product.html?id=${slide.id}" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black text-sm font-semibold shadow-glow">${slide.cta}</a>
              <button class="px-6 py-3 rounded-2xl border border-white/10 text-sm hover:border-brand-red transition" data-add-to-cart="steam-001">Thử demo</button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    new Swiper('.hero-slider', {
      loop: true,
      autoplay: { delay: 5000 },
      speed: 700,
      pagination: { el: '.hero-pagination', clickable: true },
      navigation: { nextEl: '.hero-next', prevEl: '.hero-prev' }
    });
  }

  function renderCategories() {
    const container = document.getElementById('category-slider');
    if (!container) return;
    container.innerHTML = window.mockData.categories.map(cat => `
      <div class="swiper-slide">
        <a href="catalog.html#${cat.id}" class="block rounded-3xl overflow-hidden border border-white/5 bg-brand-surface/80 hover:scale-[1.02] transition shadow-glow">
          <img src="${cat.image}" alt="${cat.name}" class="h-36 w-full object-cover opacity-80" loading="lazy"/>
          <div class="p-4">
            <p class="font-semibold">${cat.name}</p>
            <p class="text-xs text-brand-gray">${cat.items} tài khoản</p>
          </div>
        </a>
      </div>
    `).join('');

    new Swiper('.category-slider', {
      slidesPerView: 1.2,
      spaceBetween: 16,
      breakpoints: {
        640: { slidesPerView: 2.3 },
        768: { slidesPerView: 3.2 },
        1024: { slidesPerView: 4.2 }
      }
    });
  }

  function renderFeatured() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    grid.innerHTML = window.mockData.featuredProducts.map(product => `
      <article class="rounded-3xl border border-white/5 bg-brand-surface/80 overflow-hidden hover:scale-[1.02] transition shadow-glow" data-aos="fade-up">
        <img src="${product.image}" alt="${product.name}" class="h-48 w-full object-cover opacity-90" loading="lazy"/>
        <div class="p-5 space-y-4">
          <div class="flex items-start justify-between gap-3">
            <h3 class="font-semibold text-lg">${product.name}</h3>
            <span class="text-xs px-3 py-1 rounded-full bg-white/10 text-brand-gray">${product.sold} đã bán</span>
          </div>
          <div class="flex items-center gap-2 text-xs" data-lucide-render>
            ${uiHelpers.renderStars(product.rating)}
            <span>${product.rating.toFixed(1)}</span>
          </div>
          <ul class="text-xs text-brand-gray space-y-1">
            ${product.tags.map(tag => `<li class="flex items-center gap-2"><i data-lucide="shield-check" class="w-4 h-4 text-brand-red"></i>${tag}</li>`).join('')}
          </ul>
          <div class="flex items-center justify-between">
            <span class="text-xl font-bold">${uiHelpers.formatPrice(product.price)}</span>
            <button class="px-4 py-2 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black text-xs font-semibold" data-add-to-cart="${product.id}">Thêm giỏ</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderFlashSale() {
    const list = document.getElementById('flash-sale-list');
    const countdownEl = document.getElementById('flash-sale-countdown');
    if (!list) return;
    const { products, expiresInHours } = window.mockData.flashSale;
    list.innerHTML = products.map(product => `
      <div class="rounded-3xl border border-brand-red/30 bg-brand-bg/70 p-5 flex flex-col gap-4 shadow-glow" data-aos="zoom-in">
        <div class="flex items-center gap-4">
          <img src="${product.image}" alt="${product.name}" class="w-20 h-20 rounded-2xl object-cover" loading="lazy"/>
          <div>
            <p class="font-semibold">${product.name}</p>
            <p class="text-xs text-brand-gray">Giảm ${product.discount}%</p>
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-lg font-bold">${uiHelpers.formatPrice(product.price)}</span>
          <button class="px-4 py-2 rounded-2xl border border-brand-red text-sm" data-add-to-cart="${product.id}">Săn deal</button>
        </div>
      </div>
    `).join('');

    if (countdownEl) {
      const target = dayjs().add(expiresInHours, 'hour');
      function tick() {
        const diff = target.diff(dayjs());
        if (diff <= 0) {
          countdownEl.textContent = 'Hết hạn trong ít phút';
          return;
        }
        const duration = dayjs.duration(diff);
        countdownEl.textContent = `${duration.hours().toString().padStart(2, '0')}:${duration.minutes().toString().padStart(2, '0')}:${duration.seconds().toString().padStart(2, '0')}`;
        requestAnimationFrame(tick);
      }
      tick();
    }
  }

  function renderReviews() {
    const container = document.getElementById('review-list');
    if (!container) return;
    container.innerHTML = window.mockData.reviews.map(review => `
      <div class="rounded-3xl border border-white/5 bg-brand-surface/80 p-6 space-y-4" data-aos="fade-up">
        <div class="flex items-center gap-4">
          <img src="${review.avatar}" alt="${review.user}" class="w-12 h-12 rounded-full object-cover" loading="lazy"/>
          <div>
            <p class="font-semibold">${review.user}</p>
            <p class="text-xs text-brand-gray">${review.game}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 text-sm" data-lucide-render>
          ${uiHelpers.renderStars(review.rating)}
          <span>${review.rating.toFixed(1)}</span>
        </div>
        <p class="text-sm text-brand-gray">${review.comment}</p>
      </div>
    `).join('');
  }

  function renderFAQs() {
    const container = document.getElementById('faq-list');
    if (!container) return;
    container.innerHTML = window.mockData.faqs.map((faq, index) => `
      <details class="rounded-3xl border border-white/5 bg-brand-surface/70 p-6 group" ${index === 0 ? 'open' : ''}>
        <summary class="cursor-pointer flex items-center justify-between text-sm font-semibold">${faq.question}<i data-lucide="chevron-down" class="w-4 h-4"></i></summary>
        <p class="mt-3 text-sm text-brand-gray">${faq.answer}</p>
      </details>
    `).join('');
  }

  function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const products = window.mockData.featuredProducts.concat(window.mockData.flashSale.products);
    grid.innerHTML = products.map(product => `
      <article class="rounded-3xl border border-white/5 bg-brand-surface/80 overflow-hidden hover:scale-[1.02] transition shadow-glow">
        <img src="${product.image}" alt="${product.name}" class="h-40 w-full object-cover" loading="lazy"/>
        <div class="p-5 space-y-3">
          <h3 class="font-semibold">${product.name}</h3>
          <p class="text-sm text-brand-gray">Rank cao, đổi thông tin 1 lần, bảo hành 30 ngày.</p>
          <div class="flex items-center justify-between">
            <span class="font-bold">${uiHelpers.formatPrice(product.price)}</span>
            <a href="product.html?id=${product.id}" class="text-xs px-3 py-2 rounded-2xl border border-brand-red text-brand-red">Chi tiết</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  function renderProduct() {
    const container = document.getElementById('product-detail');
    if (!container) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'steam-001';
    const product = window.mockData.featuredProducts.find(p => p.id === id) || window.mockData.flashSale.products.find(p => p.id === id);
    if (!product) return;
    container.innerHTML = `
      <div class="grid lg:grid-cols-[1.2fr_1fr] gap-10">
        <div class="space-y-6">
          <img src="${product.image}" alt="${product.name}" class="rounded-3xl border border-white/5 w-full object-cover h-80" loading="lazy"/>
          <div class="grid sm:grid-cols-3 gap-4">
            ${['Bảo hành 30 ngày', 'Đổi email 1 lần', 'Xác minh 2FA'].map((badge, index) => `
              <div class="rounded-3xl border border-white/5 bg-brand-bg/60 p-4 text-sm flex items-center gap-3" data-aos="zoom-in" data-aos-delay="${index * 50}">
                <i data-lucide="shield-check" class="w-5 h-5 text-brand-red"></i>
                <span>${badge}</span>
              </div>
            `).join('')}
          </div>
          <section class="rounded-3xl border border-white/5 bg-brand-bg/60 p-6 space-y-3">
            <h3 class="font-semibold text-lg">Mô tả tài khoản</h3>
            <ul class="text-sm text-brand-gray space-y-2 list-disc list-inside">
              <li>Rank hiện tại: ${product.name.includes('Valorant') ? 'Radiant 40 RR' : 'Kim Cương II'}</li>
              <li>Kho skin: ${product.tags.join(', ')}</li>
              <li>Bảo mật: 2FA + OTP qua app Authenticator</li>
              <li>Đổi toàn bộ thông tin trong 3 bước có hướng dẫn</li>
            </ul>
          </section>
        </div>
        <aside class="rounded-3xl border border-white/5 bg-brand-surface/80 p-6 space-y-6">
          <div>
            <h1 class="text-3xl font-bold">${product.name}</h1>
            <p class="text-sm text-brand-gray mt-2">Tài khoản chuẩn eSports, đảm bảo rank/skin đúng mô tả. Hệ thống reveal 1 lần giúp bạn nhận thông tin an toàn.</p>
          </div>
          <div class="flex items-center gap-4">
            <span class="text-3xl font-extrabold">${uiHelpers.formatPrice(product.price)}</span>
            <span class="text-xs px-3 py-1 rounded-full bg-white/10">${product.sold || 256} lượt bán</span>
          </div>
          <button class="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black font-semibold shadow-glow" data-add-to-cart="${product.id}">Thêm vào giỏ</button>
          <div class="space-y-4 text-sm text-brand-gray">
            <div class="flex items-center gap-2" data-tippy-content="Thông tin sẽ chỉ hiển thị 1 lần sau khi thanh toán thành công.">
              <i data-lucide="eye-off" class="w-4 h-4"></i>
              One-time reveal tài khoản
            </div>
            <div class="flex items-center gap-2" data-tippy-content="Sao chép nhanh tài khoản và mật khẩu ở trang đơn hàng.">
              <i data-lucide="copy" class="w-4 h-4"></i>
              Sao chép nhanh
            </div>
            <div class="flex items-center gap-2" data-tippy-content="Hỗ trợ đổi email, đổi mật khẩu với chuyên viên riêng.">
              <i data-lucide="life-buoy" class="w-4 h-4"></i>
              Hỗ trợ chuyển giao 1:1
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  function renderCheckout() {
    const list = document.getElementById('checkout-items');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const discountEl = document.getElementById('checkout-discount');
    const totalEl = document.getElementById('checkout-total');
    const couponForm = document.getElementById('coupon-form');
    if (!list) return;

    function updateSummary(discount = 0) {
      const subtotal = cartState.subtotal();
      subtotalEl.textContent = uiHelpers.formatPrice(subtotal);
      discountEl.textContent = `- ${uiHelpers.formatPrice(discount)}`;
      totalEl.textContent = uiHelpers.formatPrice(Math.max(0, subtotal - discount));
    }

    function renderList() {
      if (!cartState.items.length) {
        list.innerHTML = '<p class="text-sm text-brand-gray">Giỏ hàng đang trống. Hãy quay lại danh mục để chọn sản phẩm.</p>';
        updateSummary(0);
        return;
      }
      list.innerHTML = cartState.items.map(item => `
        <div class="flex items-center justify-between gap-4 py-4 border-b border-white/5">
          <div class="flex items-center gap-4">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-2xl object-cover"/>
            <div>
              <p class="font-semibold text-sm">${item.name}</p>
              <p class="text-xs text-brand-gray">${uiHelpers.formatPrice(item.price)} x ${item.quantity}</p>
            </div>
          </div>
          <span class="text-sm font-semibold">${uiHelpers.formatPrice(item.price * item.quantity)}</span>
        </div>
      `).join('');
      updateSummary();
    }

    renderList();
    document.addEventListener('cart:updated', renderList);

    if (couponForm) {
      couponForm.addEventListener('submit', event => {
        event.preventDefault();
        const code = new FormData(couponForm).get('coupon').trim().toUpperCase();
        const coupon = window.mockData.coupons.find(c => c.code === code);
        if (!coupon) {
          showToast('Mã giảm giá không hợp lệ.', 'error');
          updateSummary(0);
          return;
        }
        const subtotal = cartState.subtotal();
        const discount = Math.min(subtotal * (coupon.discount / 100), coupon.discount * 10000);
        updateSummary(discount);
        showToast(`Áp dụng mã ${coupon.code} thành công!`, 'success');
      });
    }
  }

  function renderOrders() {
    const container = document.getElementById('order-list');
    if (!container) return;
    container.innerHTML = window.mockData.orders.map(order => {
      const statusColor = {
        completed: 'text-emerald-400',
        processing: 'text-amber-400',
        delivered: 'text-sky-400'
      }[order.status] || 'text-brand-gray';
      return `
        <article class="rounded-3xl border border-white/5 bg-brand-surface/80 p-6 space-y-4" data-aos="fade-up">
          <div class="flex items-center justify-between text-sm">
            <span class="font-semibold">${order.code}</span>
            <span class="${statusColor}">${order.status}</span>
          </div>
          <p class="text-xs text-brand-gray">${dayjs(order.date).format('DD/MM/YYYY HH:mm')}</p>
          <ul class="space-y-2 text-sm">
            ${order.items.map(item => `
              <li class="flex items-center justify-between bg-brand-bg/60 border border-white/5 rounded-2xl px-4 py-3">
                <div>
                  <p class="font-medium">${item.name}</p>
                  <p class="text-xs text-brand-gray">${item.masked ? 'Nhấn để reveal' : 'Reveal code: ' + (item.revealCode || '---')}</p>
                </div>
                <button class="px-3 py-2 rounded-2xl border border-white/10 text-xs" onclick="showToast('Sao chép thông tin thành công!', 'info')">Sao chép</button>
              </li>
            `).join('')}
          </ul>
          <div class="flex items-center justify-between text-sm border-t border-white/5 pt-4">
            <span class="text-brand-gray">Tổng</span>
            <span class="font-semibold">${uiHelpers.formatPrice(order.total)}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderWallet() {
    const balanceEl = document.getElementById('wallet-balance');
    const historyEl = document.getElementById('wallet-history');
    if (!balanceEl || !historyEl) return;
    balanceEl.textContent = uiHelpers.formatPrice(window.mockData.wallet.balance);
    historyEl.innerHTML = window.mockData.wallet.transactions.map(tx => `
      <div class="flex items-center justify-between py-4 border-b border-white/5 text-sm">
        <div>
          <p class="font-semibold">${tx.note}</p>
          <p class="text-xs text-brand-gray">${dayjs(tx.time).format('DD/MM/YYYY HH:mm')}</p>
        </div>
        <span class="${tx.amount > 0 ? 'text-emerald-400' : 'text-brand-red'}">${tx.amount > 0 ? '+' : ''}${uiHelpers.formatPrice(tx.amount)}</span>
      </div>
    `).join('');
  }

  function renderSupport() {
    const channelEl = document.getElementById('support-channels');
    const faqEl = document.getElementById('support-faqs');
    if (channelEl) {
      channelEl.innerHTML = window.mockData.supportChannels.map(channel => `
        <div class="rounded-3xl border border-white/5 bg-brand-surface/70 p-6 space-y-3" data-aos="zoom-in">
          <h3 class="text-lg font-semibold">${channel.type}</h3>
          <p class="text-sm text-brand-gray">${channel.detail}</p>
          <button class="px-4 py-2 rounded-2xl border border-brand-red text-brand-red text-xs" onclick="showToast('Đã mở kênh ${channel.type}', 'info')">${channel.contact}</button>
        </div>
      `).join('');
    }
    if (faqEl) {
      faqEl.innerHTML = window.mockData.faqs.map(faq => `
        <details class="rounded-3xl border border-white/5 bg-brand-bg/60 p-6" data-aos="fade-up">
          <summary class="cursor-pointer flex items-center justify-between text-sm font-semibold">${faq.question}<i data-lucide="chevron-down" class="w-4 h-4"></i></summary>
          <p class="mt-3 text-sm text-brand-gray">${faq.answer}</p>
        </details>
      `).join('');
    }
  }

  function renderPolicy() {
    const container = document.getElementById('policy-list');
    if (!container) return;
    container.innerHTML = window.mockData.policies.map(policy => `
      <article class="rounded-3xl border border-white/5 bg-brand-surface/70 p-6 space-y-3" data-aos="fade-up">
        <h3 class="text-lg font-semibold">${policy.title}</h3>
        <p class="text-sm text-brand-gray">${policy.description}</p>
      </article>
    `).join('');
  }

  function renderAdmin() {
    const chartEl = document.getElementById('admin-sales-chart');
    if (!chartEl) return;
    const ctx = chartEl.getContext('2d');
    new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'],
        datasets: [
          {
            label: 'Doanh thu (triệu VND)',
            data: [12, 18, 22, 28, 35, 40],
            borderColor: '#FF2D2D',
            backgroundColor: 'rgba(255,45,45,0.15)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        plugins: {
          legend: { labels: { color: '#F5F5F5' } }
        },
        scales: {
          x: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }

  function renderBreadcrumbs() {
    document.querySelectorAll('[data-component="breadcrumbs"]').forEach(el => {
      injectBreadcrumbs(el);
    });
  }

  function initTippy() {
    if (typeof tippy === 'function') {
      tippy('[data-tippy-content]', {
        theme: 'dark',
        animation: 'shift-away',
        arrow: true
      });
    }
  }

  function initAOS() {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        once: true,
        disable: window.innerWidth < 640
      });
    }
  }

  function initPage() {
    const page = document.body.dataset.page || 'home';
    renderHero();
    renderCategories();
    renderFeatured();
    renderFlashSale();
    renderReviews();
    renderFAQs();
    renderCatalog();
    renderProduct();
    renderCheckout();
    renderOrders();
    renderWallet();
    renderSupport();
    renderPolicy();
    renderAdmin();
    renderBreadcrumbs();

    document.dispatchEvent(new CustomEvent('cart:updated'));

    if (page === 'auth') {
      const phoneInput = document.querySelector('[data-mask="phone"]');
      if (phoneInput && typeof IMask !== 'undefined') {
        IMask(phoneInput, { mask: '0000 000 000' });
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    initComponents();
    initPage();
    lucide.createIcons();
    initTippy();
    initAOS();
  });
})();