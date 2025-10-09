(function () {
  if (typeof dayjs !== 'undefined' && typeof dayjs_plugin_duration !== 'undefined') {
    dayjs.extend(dayjs_plugin_duration);
  }

  // removed: mock-data safe defaults (site is fully static now)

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
      highlightedIndex: -1,
      isOpen: false,
      debounceTimer: null,
      activeDescendant: null,
      recent: [],
      showingRecent: false,
      init() {
        this.handleInput = this.handleInput.bind(this);
        this.confirmSelection = this.confirmSelection.bind(this);
        this.highlightNext = this.highlightNext.bind(this);
        this.highlightPrev = this.highlightPrev.bind(this);
        this.closeList = this.closeList.bind(this);
        this.openList = this.openList.bind(this);
        this.setHighlight = this.setHighlight.bind(this);
        try {
          const raw = window.localStorage.getItem('dm-recent-searches');
          this.recent = raw ? JSON.parse(raw) : [];
        } catch {}
      },
      handleInput() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          this.updateSuggestions();
        }, 200);
      },
      updateSuggestions() {
        const query = this.keyword.trim().toLowerCase();
        if (!query) {
          this.suggestions = this.recent;
          this.showingRecent = this.recent.length > 0;
          this.isOpen = this.showingRecent;
          this.highlightedIndex = this.isOpen ? 0 : -1;
          this.updateActiveDescendant();
          return;
        }
        // Static mode: không tìm từ mock data, chỉ đóng gợi ý
        this.suggestions = [];
        this.isOpen = false;
        this.highlightedIndex = -1;
        this.updateActiveDescendant();
        this.showingRecent = false;
      },
      highlightNext() {
        if (!this.isOpen) {
          this.updateSuggestions();
        }
        if (!this.suggestions.length) return;
        this.highlightedIndex = (this.highlightedIndex + 1) % this.suggestions.length;
        this.updateActiveDescendant();
      },
      highlightPrev() {
        if (!this.isOpen) {
          this.updateSuggestions();
        }
        if (!this.suggestions.length) return;
        this.highlightedIndex = (this.highlightedIndex - 1 + this.suggestions.length) % this.suggestions.length;
        this.updateActiveDescendant();
      },
      confirmSelection() {
        if (!this.suggestions.length) return;
        const index = this.highlightedIndex >= 0 ? this.highlightedIndex : 0;
        const selected = this.suggestions[index];
        if (selected) {
          try {
            const deduped = [selected, ...this.recent.filter(x => x.id !== selected.id)].slice(0, 6);
            window.localStorage.setItem('dm-recent-searches', JSON.stringify(deduped));
            this.recent = deduped;
          } catch {}
          window.location.href = 'category.html';
        }
        this.closeList();
      },
      setHighlight(index) {
        this.highlightedIndex = index;
        this.updateActiveDescendant();
      },
      updateActiveDescendant() {
        this.activeDescendant = this.highlightedIndex >= 0 && this.suggestions[this.highlightedIndex]
          ? `header-suggestion-${this.suggestions[this.highlightedIndex].id}`
          : null;
      },
      closeList() {
        this.isOpen = false;
        this.highlightedIndex = -1;
        this.activeDescendant = null;
        this.showingRecent = false;
      },
      openList() {
        if (this.suggestions.length) {
          this.isOpen = true;
          this.updateActiveDescendant();
        } else if (this.recent.length) {
          this.suggestions = this.recent;
          this.showingRecent = true;
          this.isOpen = true;
          this.highlightedIndex = 0;
          this.updateActiveDescendant();
        }
      },
      formatPrice(value) {
        return uiHelpers.formatPrice(value);
      }
    };
  };

  // Buy now helper: add item from button dataset, then go checkout
  window.buyNowFromDataset = function (btn) {
    try {
      const id = btn.getAttribute('data-add-to-cart') || btn.dataset.addToCart;
      const name = btn.getAttribute('data-name') || '';
      const price = Number(btn.getAttribute('data-price') || '0');
      const image = btn.getAttribute('data-image') || '';
      if (!id || !price) { window.showToast && window.showToast('Thiếu thông tin sản phẩm', 'error'); return; }
      if (window.cartState && typeof window.cartState.addItem === 'function') {
        window.cartState.addItem({ id, name, price, image, quantity: 1 });
      } else {
        // Fallback: store to localStorage cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        cart.push({ id, title: name, priceVND: price, qty: 1, image, status: 'in-stock' });
        localStorage.setItem('cart', JSON.stringify(cart));
      }
      window.location.href = 'checkout.html';
    } catch {}
  };

  // Initialize hero slider without altering static HTML
  function renderHero() {
   if (typeof Swiper === 'undefined') return;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    new Swiper('.hero-slider', {
      loop: true,
      autoplay: prefersReducedMotion ? false : { delay: 5000, pauseOnMouseEnter: true },
      speed: prefersReducedMotion ? 0 : 700,
      pagination: { el: '.hero-pagination', clickable: true },
      navigation: { nextEl: '.hero-next', prevEl: '.hero-prev' },
      lazy: { loadPrevNext: true, loadPrevNextAmount: 1 }
    });
  }

  function renderCategories() {
    const container = document.getElementById('category-slider');
    if (!container) return;
    // Static mode: không render động danh mục nữa
    container.innerHTML = '';

    if (typeof Swiper === 'undefined') return;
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

  // Disabled dynamic featured (now static in HTML)
  function renderFeatured() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
  }

  function renderFlashSale() {
    // Disabled in static mode
          return;
  }

  // Function để render Best Sellers
  function renderBestSellers() {
    // Disabled in static mode
    return;
  }

  // Function để render New Updates
  function renderNewUpdates() {
    const list = document.getElementById('new-updates-list');
    if (!list) return;
    // Static mode: không render danh sách cập nhật mới
    list.innerHTML = '';
  }

  // Function để render Mini Testimonials
  function renderMiniTestimonials() {
    const list = document.getElementById('mini-testimonials-list');
    if (!list) return;
    
    // Static mode: không có nguồn review động
    const anonymousReviews = [];
    
    list.innerHTML = anonymousReviews.map(review => `
      <div class="swiper-slide">
        <blockquote class="rounded-2xl border border-white/5 bg-brand-surface/70 p-4 space-y-3" data-aos="fade-up">
          <div class="flex items-center gap-3">
            <img src="${review.avatar}" alt="Ảnh đại diện ẩn danh" class="w-8 h-8 rounded-full object-cover" loading="lazy" decoding="async" width="32" height="32"/>
            <div>
              <p class="font-semibold text-sm">${review.user}</p>
              <p class="text-xs text-brand-gray">${review.game}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 text-sm" data-lucide-render>
            ${uiHelpers.renderStars(review.rating)}
            <span class="text-brand-gray">${review.rating.toFixed(1)}</span>
          </div>
          <p class="text-sm text-brand-gray line-clamp-2">${review.comment}</p>
          <p class="text-xs text-brand-gray">${dayjs().subtract(Math.floor(Math.random() * 7), 'day').format('DD/MM/YYYY')}</p>
        </blockquote>
      </div>
    `).join('');

    // Khởi tạo Swiper cho Mini Testimonials
    if (typeof Swiper !== 'undefined') {
      new Swiper('.mini-testimonials-slider', {
        slidesPerView: 1,
        spaceBetween: 16,
        autoplay: { delay: 5000, pauseOnMouseEnter: true },
        breakpoints: {
          640: { slidesPerView: 2 },
          768: { slidesPerView: 3 },
          1024: { slidesPerView: 4 }
        },
        pagination: { el: '.swiper-pagination', clickable: true }
      });
    }
  }

  // Function để xử lý Category Chips
  function initCategoryChips() {
    const chips = document.querySelectorAll('.category-chip');
    const featuredGrid = document.getElementById('featured-grid');
    
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        // Cập nhật trạng thái active
        chips.forEach(c => {
          c.classList.remove('bg-brand-red', 'text-white', 'shadow-glow');
          c.classList.add('bg-black/30');
          c.setAttribute('aria-selected', 'false');
        });
        
        chip.classList.add('bg-brand-red', 'text-white', 'shadow-glow');
        chip.classList.remove('bg-black/30');
        chip.setAttribute('aria-selected', 'true');
        
        // Điều hướng sang trang danh mục theo nền tảng
        const category = chip.getAttribute('data-category');
        if (category && category !== 'all') {
          window.location.href = `category.html?platform=${encodeURIComponent(category)}`;
        }
        
        // Scroll đến grid
        if (featuredGrid) {
          featuredGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // Function để xử lý Newsletter
  function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    const messageEl = document.getElementById('newsletter-message');
    
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = form.email.value.trim();
      const submitBtn = form.querySelector('button[type="submit"]');
      
      // Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        messageEl.textContent = 'Vui lòng nhập email hợp lệ';
        messageEl.className = 'text-sm text-center text-brand-red';
        return;
      }
      
      // Disable button và hiển thị loading
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> Đang xử lý...';
      
      try {
        // Giả lập API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Thành công
        messageEl.textContent = 'Đăng ký thành công! Kiểm tra hộp thư của bạn.';
        messageEl.className = 'text-sm text-center text-green-400';
        form.email.value = '';
        
        // Đổi nút thành "Đã đăng ký ✓" trong 2s
        submitBtn.innerHTML = 'Đã đăng ký ✓';
        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Đăng ký';
        }, 2000);
        
      } catch (error) {
        // Lỗi
        messageEl.textContent = 'Email không hợp lệ hoặc đã tồn tại.';
        messageEl.className = 'text-sm text-center text-brand-red';
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Đăng ký';
      }
    });
  }

  function renderReviews() {
    const container = document.getElementById('review-list');
    if (!container) return;
    container.innerHTML = '';
  }

  // removed: renderFAQs (was dynamic, now static)

  // removed: renderCatalog (was dynamic, now static)

  // removed: renderProduct (was dynamic, now static)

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
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-2xl object-cover" loading="lazy" decoding="async" width="128" height="128"/>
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
        const coupon = null;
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

  // removed: renderOrders (was dynamic, now static)

  function renderWallet() {
    const balanceEl = document.getElementById('wallet-balance');
    const historyEl = document.getElementById('wallet-history');
    if (!balanceEl || !historyEl) return;
    balanceEl.textContent = uiHelpers.formatPrice(0);
    historyEl.innerHTML = [].map(tx => `
      <div class="flex items-center justify-between py-4 border-b border-white/5 text-sm">
        <div>
          <p class="font-semibold">${tx.note}</p>
          <p class="text-xs text-brand-gray">${dayjs(tx.time).format('DD/MM/YYYY HH:mm')}</p>
        </div>
        <span class="${tx.amount > 0 ? 'text-emerald-400' : 'text-brand-red'}">${tx.amount > 0 ? '+' : ''}${uiHelpers.formatPrice(tx.amount)}</span>
      </div>
    `).join('');
  }

  // removed: renderSupport (was dynamic, now static)

  // removed: renderPolicy (was dynamic, now static)

  function renderAdmin() {
    // KPIs + Charts
    const kpiTodayEl = document.getElementById('kpi-today');
    const kpi7dEl = document.getElementById('kpi-7d');
    const kpi30dEl = document.getElementById('kpi-30d');
    const kpiAovEl = document.getElementById('kpi-aov');
    const kpiConvEl = document.getElementById('kpi-conv');

    const chartRevenueEl = document.getElementById('admin-chart-revenue');
    const chartStatusEl = document.getElementById('admin-chart-status');
    const chartTopProductsEl = document.getElementById('admin-chart-top-products');

    // Helpers to read demo data from localStorage or mock (scoped name to avoid conflicts)
    const readStore = (k, fb) => { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fb; } catch { return fb; } };
    const orders = readStore('admin-orders', []);
    const products = readStore('admin-products', []);

    // Role & permission (demo): owner, admin, support, content, analyst
    const currentRole = (localStorage.getItem('dm-admin-role') || 'owner').toLowerCase();
    const ROLE = {
      owner: { all: true },
      admin: { manageSecure: false, coupons: true, products: true, orders: true },
      support: { tickets: true, orders: true },
      content: { products: true, categories: true, banners: true },
      analyst: { readOnly: true }
    };
    function hasPermission(area) {
      if (ROLE.owner.all) return true;
      const role = ROLE[currentRole] || {};
      if (role.readOnly && ['save','delete','refund','update','reveal','export','import'].includes(area)) return false;
      return Boolean(role.all || role[area] || role[area === 'save' ? 'products' : area]);
    }

    // Compute KPI time ranges
    const now = dayjs();
    const startToday = now.startOf('day');
    const start7d = now.subtract(6, 'day').startOf('day');
    const start30d = now.subtract(29, 'day').startOf('day');

    const sum = (arr, get) => arr.reduce((acc, it) => acc + (get(it) || 0), 0);

    const ordersWithDate = orders.map(o => ({ ...o, _d: dayjs(o.date) }));
    const revToday = sum(ordersWithDate.filter(o => o._d.isAfter(startToday) && o.status !== 'refunded'), o => o.total);
    const rev7d = sum(ordersWithDate.filter(o => o._d.isAfter(start7d) && o.status !== 'refunded'), o => o.total);
    const rev30d = sum(ordersWithDate.filter(o => o._d.isAfter(start30d) && o.status !== 'refunded'), o => o.total);

    if (kpiTodayEl) kpiTodayEl.textContent = uiHelpers.formatPrice(revToday);
    if (kpi7dEl) kpi7dEl.textContent = uiHelpers.formatPrice(rev7d);
    if (kpi30dEl) kpi30dEl.textContent = uiHelpers.formatPrice(rev30d);

    const last30dOrders = ordersWithDate.filter(o => o._d.isAfter(start30d));
    const aov = last30dOrders.length ? Math.round(sum(last30dOrders, o => o.total) / last30dOrders.length) : 0;
    if (kpiAovEl) kpiAovEl.textContent = uiHelpers.formatPrice(aov);

    const completedCount = last30dOrders.filter(o => o.status === 'completed').length;
    const conversion = last30dOrders.length ? ((completedCount / last30dOrders.length) * 100) : 0;
    if (kpiConvEl) kpiConvEl.textContent = conversion.toFixed(1) + '%';

    // Revenue by month chart (last 6 months)
    if (chartRevenueEl && typeof Chart !== 'undefined') {
      const months = Array.from({ length: 6 }).map((_, i) => now.subtract(5 - i, 'month').startOf('month'));
      const labels = months.map(m => m.format('MM/YYYY'));
      const monthlyTotals = months.map(m => {
        const end = m.endOf('month');
        return sum(ordersWithDate.filter(o => o._d.isAfter(m.subtract(0, 'ms')) && o._d.isBefore(end) && o.status !== 'refunded'), o => o.total);
      });
      const ctx = chartRevenueEl.getContext('2d');
      new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Doanh thu (VND)',
            data: monthlyTotals,
            borderColor: '#FF2D2D',
            backgroundColor: 'rgba(255,45,45,0.15)',
            fill: true,
            tension: 0.35
          }]
        },
        options: {
          plugins: { legend: { labels: { color: '#F5F5F5' } } },
          scales: {
            x: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } }
          }
        }
      });
    }

    // Order status distribution chart
    if (chartStatusEl && typeof Chart !== 'undefined') {
      const statuses = ['processing', 'delivered', 'completed'];
      const counts = statuses.map(s => orders.filter(o => o.status === s).length);
      const ctx = chartStatusEl.getContext('2d');
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Processing', 'Delivered', 'Completed'],
          datasets: [{
            data: counts,
            backgroundColor: ['#f59e0b', '#38bdf8', '#22c55e'],
            borderColor: 'rgba(0,0,0,0)'
          }]
        },
        options: {
          plugins: { legend: { labels: { color: '#F5F5F5' } } },
          cutout: '60%'
        }
      });
    }

    // Top products by sold chart
    if (chartTopProductsEl && typeof Chart !== 'undefined') {
      const top = [...products].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5);
      const labels = top.map(p => p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name);
      const data = top.map(p => p.sold || 0);
      const ctx = chartTopProductsEl.getContext('2d');
      new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Đã bán',
            data,
            backgroundColor: 'rgba(255,45,45,0.35)',
            borderColor: '#FF2D2D'
          }]
        },
        options: {
          plugins: { legend: { labels: { color: '#F5F5F5' } } },
          scales: {
            x: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } },
            y: { ticks: { color: '#A3A3A3' }, grid: { color: 'rgba(255,255,255,0.05)' } }
          }
        }
      });
    }

    // Latest lists: orders, tickets, pending reviews
    const latestOrdersEl = document.getElementById('admin-latest-orders');
    if (latestOrdersEl) {
      const recent = [...ordersWithDate]
        .sort((a, b) => b._d.valueOf() - a._d.valueOf())
        .slice(0, 5);
      latestOrdersEl.innerHTML = recent.map(o => {
        const statusColor = {
          completed: 'text-emerald-400',
          processing: 'text-amber-400',
          delivered: 'text-sky-400'
        }[o.status] || 'text-brand-gray';
        return `
          <li class="py-3 flex items-center justify-between gap-3">
            <div>
              <p class="font-medium text-sm">${o.code}</p>
              <p class="text-xs text-brand-gray">${dayjs(o.date).format('DD/MM/YYYY HH:mm')}</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-semibold">${uiHelpers.formatPrice(o.total)}</p>
              <span class="text-xs ${statusColor}">${o.status}</span>
            </div>
          </li>
        `;
      }).join('');
    }

    const latestTicketsEl = document.getElementById('admin-latest-tickets');
    if (latestTicketsEl) {
      const tickets = readStore('admin-tickets', [
        { id: 'TCK-1024', subject: 'Không nhận được tài khoản', priority: 'high', status: 'open', time: dayjs().subtract(2, 'hour').toISOString() },
        { id: 'TCK-1023', subject: 'Vấn đề thanh toán', priority: 'medium', status: 'pending', time: dayjs().subtract(5, 'hour').toISOString() },
        { id: 'TCK-1022', subject: 'Yêu cầu đổi email', priority: 'low', status: 'solved', time: dayjs().subtract(1, 'day').toISOString() }
      ]);
      const recent = [...tickets].sort((a, b) => dayjs(b.time).valueOf() - dayjs(a.time).valueOf()).slice(0, 5);
      latestTicketsEl.innerHTML = recent.map(t => {
        const color = {
          high: 'text-brand-red',
          medium: 'text-amber-400',
          low: 'text-brand-gray'
        }[t.priority] || 'text-brand-gray';
        return `
          <li class="py-3">
            <div class="flex items-center justify-between text-sm">
              <p class="font-medium">${t.id} — ${t.subject}</p>
              <span class="text-xs ${color}">${t.priority}</span>
            </div>
            <div class="text-xs text-brand-gray flex items-center justify-between">
              <span>${t.status}</span>
              <span>${dayjs(t.time).fromNow ? dayjs(t.time).fromNow() : dayjs(t.time).format('DD/MM HH:mm')}</span>
            </div>
          </li>
        `;
      }).join('');
    }

    const pendingReviewsEl = document.getElementById('admin-pending-reviews');
    if (pendingReviewsEl) {
      const reviews = readStore('admin-reviews', []);
      const pending = reviews.filter(r => r.status === 'pending').slice(0, 5);
      pendingReviewsEl.innerHTML = pending.map(r => `
        <li class="py-3 flex items-center gap-3">
          <img src="${r.avatar}" alt="${r.user}" class="w-8 h-8 rounded-full object-cover"/>
          <div class="flex-1">
            <p class="text-sm"><span class="font-medium">${r.user}</span> — <span class="text-brand-gray">${r.game}</span></p>
            <p class="text-xs text-brand-gray line-clamp-1">${r.comment}</p>
          </div>
          <span class="text-xs text-amber-400">chờ duyệt</span>
        </li>
      `).join('');
    }

    // Warnings: stockout, coupon expiry, webhook/queue
    const warningsEl = document.getElementById('admin-warnings');
    const warnCountEl = document.getElementById('admin-warning-count');
    if (warningsEl) {
      const coupons = readStore('admin-coupons', []);
      const soon = dayjs().add(7, 'day');
      const couponExpiring = coupons.filter(c => c.expires && dayjs(c.expires).isBefore(soon));

      const stock = readStore('admin-stock', products.map(p => ({ id: p.id, name: p.name, stock: Math.max(0, 10 - (p.sold || 0) % 12) })));
      const stockout = stock.filter(s => s.stock <= 2);

      const queue = readStore('admin-queue', { webhookFailures: 1, pendingJobs: 23 });

      const items = [];
      couponExpiring.forEach(c => {
        items.push({ type: 'coupon', level: 'warning', text: `Mã ${c.code} sắp hết hạn (${dayjs(c.expires).format('DD/MM')})` });
      });
      stockout.forEach(s => {
        items.push({ type: 'stock', level: 'error', text: `Sản phẩm sắp hết hàng: ${s.name} (còn ${s.stock})` });
      });
      if (queue.webhookFailures > 0) {
        items.push({ type: 'webhook', level: 'error', text: `${queue.webhookFailures} webhook thất bại gần đây` });
      }
      if (queue.pendingJobs > 20) {
        items.push({ type: 'queue', level: 'warning', text: `Hàng đợi có ${queue.pendingJobs} job đang chờ` });
      }

      const colorByLevel = { error: 'text-brand-red', warning: 'text-amber-400', info: 'text-brand-gray' };
      const iconByType = { coupon: 'percent', stock: 'package', webhook: 'webhook', queue: 'activity' };
      warningsEl.innerHTML = items.map(i => `
        <li class="py-3 flex items-center gap-3">
          <i data-lucide="${iconByType[i.type] || 'alert-triangle'}" class="w-4 h-4 ${colorByLevel[i.level] || 'text-brand-gray'}"></i>
          <span>${i.text}</span>
        </li>
      `).join('');
      if (warnCountEl) warnCountEl.textContent = String(items.length);
    }

    // Admin CRUD backed by localStorage for demo
    const productRows = document.getElementById('admin-product-rows');
    const productSearch = document.getElementById('admin-product-search');
    const productVisibility = document.getElementById('admin-product-visibility');
    const productPriceMin = document.getElementById('admin-product-price-min');
    const productPriceMax = document.getElementById('admin-product-price-max');
    const productTag = document.getElementById('admin-product-tag');
    const productExport = document.getElementById('admin-product-export');
    const productImport = document.getElementById('admin-product-import');
    const pPrev = document.getElementById('admin-p-prev');
    const pNext = document.getElementById('admin-p-next');
    const pPage = document.getElementById('admin-product-page');
    const productAddBtn = document.getElementById('admin-product-add');
    const productForm = document.getElementById('admin-product-form');
    const productSaveBtn = document.getElementById('admin-product-save');
    const pId = document.querySelector('[data-admin-p-id]');
    const pName = document.querySelector('[data-admin-p-name]');
    const pPrice = document.querySelector('[data-admin-p-price]');
    const pImage = document.querySelector('[data-admin-p-image]');

    // Bulk/filter extras
    const productPlatform = document.getElementById('admin-product-platform');
    const productStatus = document.getElementById('admin-product-status');
    const productRank = document.getElementById('admin-product-rank');
    const productUpdatedFrom = document.getElementById('admin-product-updated-from');
    const productUpdatedTo = document.getElementById('admin-product-updated-to');
    const pSelectAll = document.getElementById('admin-p-select-all');
    const pTh = document.getElementById('admin-p-th');
    const pBulkShow = document.getElementById('admin-p-bulk-show');
    const pBulkHide = document.getElementById('admin-p-bulk-hide');
    const pBulkTag = document.getElementById('admin-p-bulk-tag');
    const pBulkPrice = document.getElementById('admin-p-bulk-price');
    const pBulkDelete = document.getElementById('admin-p-bulk-delete');

    const couponRows = document.getElementById('admin-coupon-rows');
    const couponAddBtn = document.getElementById('admin-coupon-add');
    const couponForm = document.getElementById('admin-coupon-form');
    const couponSaveBtn = document.getElementById('admin-coupon-save');
    const cCode = document.querySelector('[data-admin-c-code]');
    const cDiscount = document.querySelector('[data-admin-c-discount]');
    const cDesc = document.querySelector('[data-admin-c-desc]');

    // Storage helpers
    const ADMIN_K_PRODUCTS = 'admin-products';
    const ADMIN_K_COUPONS = 'admin-coupons';
    const load = (k, fallback) => {
      try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
    };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

    const getProducts = () => load(ADMIN_K_PRODUCTS, [].map(p => ({
      ...p,
      platform: p.platform || ['Steam','Riot','Garena','Epic','Mobile'][Math.floor(Math.random()*5)],
      status: p.status || ['in_stock','out_of_stock','coming_soon'][Math.floor(Math.random()*3)],
      oldPrice: p.oldPrice || (p.price + Math.floor(Math.random()*20000)),
      rank: p.rank || ['Bronze','Silver','Gold','Platinum'][Math.floor(Math.random()*4)],
      updatedAt: p.updatedAt || dayjs().subtract(Math.floor(Math.random()*30), 'day').toISOString()
    })));
    const setProducts = (arr) => save(ADMIN_K_PRODUCTS, arr);
    const getCoupons = () => load(ADMIN_K_COUPONS, []);
    const setCoupons = (arr) => save(ADMIN_K_COUPONS, arr);

    let productPage = 1;
    const PAGE_SIZE = 20;
    function renderProductRows() {
      if (!productRows) return;
      const keyword = (productSearch && productSearch.value.trim().toLowerCase()) || '';
      const visibility = (productVisibility && productVisibility.value) || '';
      const min = Number(productPriceMin && productPriceMin.value) || 0;
      const max = Number(productPriceMax && productPriceMax.value) || Infinity;
      const platform = (productPlatform && productPlatform.value) || '';
      const status = (productStatus && productStatus.value) || '';
      const rank = (productRank && productRank.value && productRank.value.trim().toLowerCase()) || '';
      const updatedFrom = productUpdatedFrom && productUpdatedFrom.value ? dayjs(productUpdatedFrom.value).startOf('day') : null;
      const updatedTo = productUpdatedTo && productUpdatedTo.value ? dayjs(productUpdatedTo.value).endOf('day') : null;
      const tag = (productTag && productTag.value.trim().toLowerCase()) || '';
      const all = getProducts().filter(i => {
        if (keyword && !i.name.toLowerCase().includes(keyword)) return false;
        if (visibility && (i.hidden ? 'hidden' : 'visible') !== visibility) return false;
        if (i.price < min || i.price > max) return false;
        if (platform && (i.platform || '') !== platform) return false;
        if (status && (i.status || '') !== status) return false;
        if (rank && (i.rank || '').toLowerCase().indexOf(rank) === -1) return false;
        if (updatedFrom && dayjs(i.updatedAt).isBefore(updatedFrom)) return false;
        if (updatedTo && dayjs(i.updatedAt).isAfter(updatedTo)) return false;
        if (tag && !(Array.isArray(i.tags) && i.tags.some(t => (t || '').toLowerCase().includes(tag)))) return false;
        return true;
      });
      const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
      productPage = Math.min(productPage, totalPages);
      const start = (productPage - 1) * PAGE_SIZE;
      const items = all.slice(start, start + PAGE_SIZE);
      if (pPage) pPage.textContent = String(productPage) + '/' + String(totalPages);
      productRows.innerHTML = items.map(item => `
        <tr class="border-t border-white/5">
          <td class="py-2 w-8"><input type="checkbox" data-p-select="${item.id}" /></td>
          <td class="py-2">${item.id}</td>
          <td class="py-2">${item.name}</td>
          <td class="py-2">${item.platform || ''}</td>
          <td class="py-2">${item.status || ''}</td>
          <td class="py-2">${uiHelpers.formatPrice(item.price)}</td>
          <td class="py-2 text-brand-gray">${item.oldPrice ? uiHelpers.formatPrice(item.oldPrice) : ''}</td>
          <td class="py-2">${item.sold || 0}</td>
          <td class="py-2">${(item.rating || 0).toFixed ? (item.rating || 0).toFixed(1) : (item.rating || 0)}</td>
          <td class="py-2">
            <span class="text-xs ${item.hidden ? 'text-brand-gray' : 'text-emerald-400'}">${item.hidden ? 'Ẩn' : 'Hiển thị'}</span>
          </td>
          <td class="py-2 text-xs text-brand-gray">${Array.isArray(item.tags) ? item.tags.slice(0,3).join(', ') : ''}</td>
          <td class="py-2"><img src="${item.image}" alt="${item.name}" class="w-10 h-10 rounded object-cover"/></td>
          <td class="py-2 text-brand-gray">${dayjs(item.updatedAt || new Date()).format('DD/MM/YYYY')}</td>
          <td class="py-2 text-right">
            <button class="text-xs px-3 py-1 rounded-2xl border border-white/10 mr-2" data-admin-edit="${item.id}">Sửa</button>
            <button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-admin-delete="${item.id}">Xóa</button>
          </td>
        </tr>
      `).join('');
    }
    if (productSearch) productSearch.addEventListener('input', renderProductRows);
    if (productVisibility) productVisibility.addEventListener('change', renderProductRows);
    if (productPlatform) productPlatform.addEventListener('change', renderProductRows);
    if (productStatus) productStatus.addEventListener('change', renderProductRows);
    if (productPriceMin) productPriceMin.addEventListener('input', renderProductRows);
    if (productPriceMax) productPriceMax.addEventListener('input', renderProductRows);
    if (productRank) productRank.addEventListener('input', renderProductRows);
    if (productTag) productTag.addEventListener('input', renderProductRows);
    if (productUpdatedFrom) productUpdatedFrom.addEventListener('change', renderProductRows);
    if (productUpdatedTo) productUpdatedTo.addEventListener('change', renderProductRows);

    if (productExport) {
      productExport.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(getProducts(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'products.json'; a.click();
        URL.revokeObjectURL(url);
      });
    }
    if (productImport) {
      productImport.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          if (!Array.isArray(data)) throw new Error('Invalid JSON');
          setProducts(data);
          renderProductRows();
          showToast('Đã nhập danh sách sản phẩm', 'success');
        } catch {
          showToast('File JSON không hợp lệ', 'error');
        } finally {
          e.target.value = '';
        }
      });
    }

    // Coupon import/export
    const couponExport = document.getElementById('admin-coupon-export');
    const couponImport = document.getElementById('admin-coupon-import');
    if (couponExport) {
      couponExport.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(getCoupons(), null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'coupons.json'; a.click();
        URL.revokeObjectURL(url);
      });
    }
    if (couponImport) {
      couponImport.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          if (!Array.isArray(data)) throw new Error('Invalid JSON');
          setCoupons(data);
          renderCouponRows();
          showToast('Đã nhập danh sách mã', 'success');
        } catch {
          showToast('File JSON không hợp lệ', 'error');
        } finally {
          e.target.value = '';
        }
      });
    }

    // Orders management
    const orderRows = document.getElementById('admin-order-rows');
    const orderSearch = document.getElementById('admin-order-search');
    const orderStatus = document.getElementById('admin-order-status');
    const orderMethod = document.getElementById('admin-order-method');
    const orderDateFrom = document.getElementById('admin-order-date-from');
    const orderDateTo = document.getElementById('admin-order-date-to');
    const orderAmountMin = document.getElementById('admin-order-amount-min');
    const orderAmountMax = document.getElementById('admin-order-amount-max');
    const orderHasCoupon = document.getElementById('admin-order-has-coupon');
    const orderDrawer = document.getElementById('admin-order-drawer');
    const orderDrawerClose = document.getElementById('admin-order-drawer-close');
    const orderDrawerContent = document.getElementById('admin-order-drawer-content');

    const getOrders = () => load('admin-orders', []);
    const setOrders = (arr) => save('admin-orders', arr);
    const revealTimers = (window._revealTimers = window._revealTimers || {});
    function openOrderDrawer(html) {
      if (!orderDrawer || !orderDrawerContent) return;
      orderDrawerContent.innerHTML = html;
      orderDrawer.classList.remove('translate-x-full');
    }
    function closeOrderDrawer() {
      if (!orderDrawer) return;
      orderDrawer.classList.add('translate-x-full');
    }
    if (orderDrawerClose) orderDrawerClose.addEventListener('click', closeOrderDrawer);
    // Esc to close drawer, basic tab-trap inside drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeOrderDrawer();
    });
    function trapFocusIn(el) {
      if (!el) return;
      const focusables = el.querySelectorAll('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
      setTimeout(() => first.focus(), 0);
    }

    function renderOrderRows() {
      if (!orderRows) return;
      const q = (orderSearch && orderSearch.value.trim().toLowerCase()) || '';
      const st = (orderStatus && orderStatus.value) || '';
      const method = (orderMethod && orderMethod.value) || '';
      const from = orderDateFrom && orderDateFrom.value ? dayjs(orderDateFrom.value).startOf('day') : null;
      const to = orderDateTo && orderDateTo.value ? dayjs(orderDateTo.value).endOf('day') : null;
      const minTotal = Number(orderAmountMin && orderAmountMin.value) || 0;
      const maxTotal = Number(orderAmountMax && orderAmountMax.value) || Infinity;
      const hasCoupon = (orderHasCoupon && orderHasCoupon.value) || '';

      const filtered = getOrders().filter(o => {
        if (q && !o.code.toLowerCase().includes(q)) return false;
        if (st && o.status !== st) return false;
        if (method && (o.method || '').toLowerCase() !== method.toLowerCase()) return false;
        const d = dayjs(o.date);
        if (from && d.isBefore(from)) return false;
        if (to && d.isAfter(to)) return false;
        if (o.total < minTotal || o.total > maxTotal) return false;
        if (hasCoupon === 'yes' && !o.coupon) return false;
        if (hasCoupon === 'no' && o.coupon) return false;
        return true;
      });
      if (!filtered.length) {
        orderRows.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-sm text-brand-gray">Không có đơn nào phù hợp. <button class=\"px-3 py-1 rounded-2xl border border-white/10 text-xs\" onclick=\"window.location.hash='#admin-orders'\">Xoá lọc</button></td></tr>`;
        return;
      }
      orderRows.innerHTML = filtered.map(o => `
        <tr class="border-t border-white/5">
          <td class="py-2">${o.code}</td>
          <td class="py-2 text-brand-gray">${dayjs(o.date).format('DD/MM/YYYY HH:mm')}</td>
          <td class="py-2">
            <select data-admin-o-status="${o.code}" class="bg-brand-bg/60 border border-white/10 rounded-2xl px-3 py-1 text-xs">
              ${['processing','delivered','completed'].map(s => `<option value="${s}" ${s===o.status?'selected':''}>${s}</option>`).join('')}
            </select>
          </td>
          <td class="py-2">${uiHelpers.formatPrice(o.total)}</td>
          <td class="py-2">
            <div class="flex items-center gap-2">
              <button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-admin-o-save="${o.code}">Lưu</button>
              <button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-admin-o-view="${o.code}">Chi tiết</button>
            </div>
          </td>
        </tr>
      `).join('');
    }
    if (orderRows) {
      document.addEventListener('click', (e) => {
        const saveBtn = e.target.closest('[data-admin-o-save]');
        const viewBtn = e.target.closest('[data-admin-o-view]');
        if (saveBtn) {
          const code = saveBtn.getAttribute('data-admin-o-save');
          const select = document.querySelector(`[data-admin-o-status="${code}"]`);
          const status = select && select.value;
          const orders = getOrders();
          const idx = orders.findIndex(o => o.code === code);
          if (idx >= 0) {
            if (!hasPermission('orders')) { showToast('Bạn không có quyền cập nhật đơn hàng', 'error'); return; }
            orders[idx].status = status;
            setOrders(orders);
            showToast('Đã cập nhật trạng thái đơn hàng', 'success');
          }
        } else if (viewBtn) {
          const code = viewBtn.getAttribute('data-admin-o-view');
          const o = getOrders().find(x => x.code === code);
          if (o) {
            const items = (o.items || []).map((it, idx) => {
              const revealKey = `reveal-${o.code}-${idx}`;
              const revealed = localStorage.getItem(revealKey) === 'true';
              const canReveal = (it.masked && !revealed);
              const accountText = revealed ? (it.account || '—') : (it.masked ? '••••••••' : (it.account || '—'));
              return `
                <li class="flex items-center justify-between py-2 gap-3">
                  <div>
                    <p class="text-sm font-medium">${it.name}</p>
                    <p class="text-xs text-brand-gray" id="acc-${o.code}-${idx}">${accountText}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    ${canReveal ? `<button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-admin-reveal="${o.code}" data-item-idx="${idx}">Hiển thị 1 lần</button>` : ''}
                    ${revealed || !it.masked ? `<button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-copy="acc-${o.code}-${idx}">Sao chép</button>` : ''}
                  </div>
                </li>
              `;
            }).join('');
            openOrderDrawer(`
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-brand-gray">Mã đơn</span>
                  <span class="font-semibold">${o.code}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-brand-gray">Ngày</span>
                  <span>${dayjs(o.date).format('DD/MM/YYYY HH:mm')}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-brand-gray">Trạng thái</span>
                  <span>${o.status}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-brand-gray">Tổng</span>
                  <span class="font-semibold">${uiHelpers.formatPrice(o.total)}</span>
                </div>
                <div class="border-t border-white/5 pt-3">
                  <p class="font-semibold mb-2">Sản phẩm</p>
                  <ul>${items}</ul>
                </div>
                <div class="border-t border-white/5 pt-3 space-y-3">
                  <div class="text-xs text-amber-400 flex items-center gap-2"><i data-lucide="alert-triangle" class="w-4 h-4"></i>Vui lòng đổi mật khẩu ngay sau khi đăng nhập.</div>
                  <div class="grid grid-cols-2 gap-2">
                    ${o.status === 'paid' || o.status === 'Paid' ? `<button class="px-3 py-2 rounded-2xl border border-white/10 text-sm" data-admin-mark-delivered="${o.code}">Đánh dấu đã bàn giao</button>` : ''}
                    <button class="px-3 py-2 rounded-2xl border border-white/10 text-sm" data-admin-refund="${o.code}">Hoàn tiền</button>
                  </div>
                </div>
              </div>
            `);
            trapFocusIn(orderDrawer);
          }
        }
      });
      // Manual hide handler outside click scope is above (rely on delegated listener below)
      if (orderSearch) orderSearch.addEventListener('input', renderOrderRows);
      if (orderStatus) orderStatus.addEventListener('change', renderOrderRows);
      if (orderMethod) orderMethod.addEventListener('change', renderOrderRows);
      if (orderDateFrom) orderDateFrom.addEventListener('change', renderOrderRows);
      if (orderDateTo) orderDateTo.addEventListener('change', renderOrderRows);
      if (orderAmountMin) orderAmountMin.addEventListener('input', renderOrderRows);
      if (orderAmountMax) orderAmountMax.addEventListener('input', renderOrderRows);
      if (orderHasCoupon) orderHasCoupon.addEventListener('change', renderOrderRows);
      renderOrderRows();
    }

    function renderCouponRows() {
      if (!couponRows) return;
      const items = getCoupons();
      couponRows.innerHTML = items.map(c => `
        <tr class="border-t border-white/5">
          <td class="py-2">${c.code}</td>
          <td class="py-2">${c.discount}%</td>
          <td class="py-2 text-brand-gray">${c.desc || ''}</td>
          <td class="py-2 text-right">
            <button class="text-xs px-3 py-1 rounded-2xl border border-white/10 mr-2" data-admin-c-edit="${c.code}">Sửa</button>
            <button class="text-xs px-3 py-1 rounded-2xl border border-white/10" data-admin-c-delete="${c.code}">Xóa</button>
          </td>
        </tr>
      `).join('');
    }

    if (productAddBtn && productForm && productSaveBtn) {
      productAddBtn.addEventListener('click', () => {
        productForm.classList.toggle('hidden');
        pId && (pId.value = '');
        pName && (pName.value = '');
        pPrice && (pPrice.value = '');
        pImage && (pImage.value = '');
      });
      productSaveBtn.addEventListener('click', () => {
        if (!hasPermission('products')) { showToast('Bạn không có quyền lưu sản phẩm', 'error'); return; }
        const id = (pId && pId.value.trim()) || '';
        const name = (pName && pName.value.trim()) || '';
        const price = Number(pPrice && pPrice.value) || 0;
        const image = (pImage && pImage.value.trim()) || '';
        if (!id || !name || !price || !image) { showToast('Vui lòng nhập đủ ID, Tên, Giá, Ảnh', 'warning'); return; }
        const items = getProducts();
        const existing = items.findIndex(i => i.id === id);
        const next = { id, name, price, rating: 5, sold: 0, tags: [], hidden: false, image };
        if (existing >= 0) { items[existing] = next; } else { items.unshift(next); }
        setProducts(items);
        renderProductRows();
        showToast('Đã lưu sản phẩm', 'success');
      });
      document.addEventListener('click', (e) => {
        const del = e.target.closest('[data-admin-delete]');
        const edit = e.target.closest('[data-admin-edit]');
        if (del) {
          if (!hasPermission('products')) { showToast('Bạn không có quyền xóa sản phẩm', 'error'); return; }
          const id = del.getAttribute('data-admin-delete');
          if (confirm('Xóa sản phẩm này?')) {
            const filtered = getProducts().filter(i => i.id !== id);
            setProducts(filtered);
            renderProductRows();
            showToast('Đã xóa sản phẩm', 'info');
          }
        } else if (edit) {
          const id = edit.getAttribute('data-admin-edit');
          const item = getProducts().find(i => i.id === id);
          if (item && pId && pName && pPrice && pImage) {
            productForm.classList.remove('hidden');
            pId.value = item.id;
            pName.value = item.name;
            pPrice.value = item.price;
            pImage.value = item.image;
          }
        }
      });
      renderProductRows();
    }

    if (pPrev) pPrev.addEventListener('click', () => { productPage = Math.max(1, productPage - 1); renderProductRows(); });
    if (pNext) pNext.addEventListener('click', () => { productPage = productPage + 1; renderProductRows(); });

    // Bulk actions wiring
    function selectedIds() {
      return Array.from(document.querySelectorAll('[data-p-select]')).filter(cb => cb.checked).map(cb => cb.getAttribute('data-p-select'));
    }
    function updateHeaderCheckbox() {
      if (!pTh) return;
      const boxes = Array.from(document.querySelectorAll('[data-p-select]'));
      pTh.checked = boxes.length > 0 && boxes.every(cb => cb.checked);
    }
    document.addEventListener('change', (e) => {
      if (e.target && e.target.matches('[data-p-select]')) updateHeaderCheckbox();
      if (e.target && e.target === pTh) {
        const val = pTh.checked;
        document.querySelectorAll('[data-p-select]').forEach(cb => { cb.checked = val; });
      }
      if (e.target && e.target === pSelectAll) {
        const val = pSelectAll.checked;
        document.querySelectorAll('[data-p-select]').forEach(cb => { cb.checked = val; });
        updateHeaderCheckbox();
      }
    });
    function withConfirm(msg, fn) { if (confirm(msg)) fn(); }
    if (pBulkShow) pBulkShow.addEventListener('click', () => {
      const ids = selectedIds(); if (!ids.length) return;
      withConfirm('Hiện các sản phẩm đã chọn?', () => {
        const items = getProducts().map(p => ids.includes(p.id) ? { ...p, hidden: false } : p);
        setProducts(items); renderProductRows(); showToast('Đã hiện sản phẩm', 'success');
      });
    });
    if (pBulkHide) pBulkHide.addEventListener('click', () => {
      const ids = selectedIds(); if (!ids.length) return;
      withConfirm('Ẩn các sản phẩm đã chọn?', () => {
        const items = getProducts().map(p => ids.includes(p.id) ? { ...p, hidden: true } : p);
        setProducts(items); renderProductRows(); showToast('Đã ẩn sản phẩm', 'info');
      });
    });
    if (pBulkTag) pBulkTag.addEventListener('click', () => {
      const ids = selectedIds(); if (!ids.length) return;
      const tag = prompt('Nhập tag sẽ gắn:'); if (!tag) return;
      const items = getProducts().map(p => ids.includes(p.id) ? { ...p, tags: Array.from(new Set([...(p.tags||[]), tag])) } : p);
      setProducts(items); renderProductRows(); showToast('Đã gắn tag', 'success');
    });
    if (pBulkPrice) pBulkPrice.addEventListener('click', () => {
      const ids = selectedIds(); if (!ids.length) return;
      const pct = Number(prompt('Nhập phần trăm (ví dụ 10 hoặc -5):') || '0');
      if (!pct) return;
      const items = getProducts().map(p => ids.includes(p.id) ? { ...p, oldPrice: p.price, price: Math.max(0, Math.round(p.price * (1 + pct/100))) } : p);
      setProducts(items); renderProductRows(); showToast('Đã cập nhật giá', 'success');
    });
    if (pBulkDelete) pBulkDelete.addEventListener('click', () => {
      const ids = selectedIds(); if (!ids.length) return;
      withConfirm('Xoá các sản phẩm đã chọn? Hành động không thể hoàn tác.', () => {
        const items = getProducts().filter(p => !ids.includes(p.id));
        setProducts(items); renderProductRows(); showToast('Đã xoá', 'info');
      });
    });

    if (couponAddBtn && couponForm && couponSaveBtn) {
      couponAddBtn.addEventListener('click', () => {
        couponForm.classList.toggle('hidden');
        cCode && (cCode.value = '');
        cDiscount && (cDiscount.value = '');
        cDesc && (cDesc.value = '');
      });
      couponSaveBtn.addEventListener('click', () => {
        if (!hasPermission('coupons')) { showToast('Bạn không có quyền lưu mã giảm giá', 'error'); return; }
        const code = (cCode && cCode.value.trim().toUpperCase()) || '';
        const discount = Number(cDiscount && cDiscount.value) || 0;
        const desc = (cDesc && cDesc.value.trim()) || '';
        if (!code || !discount) { showToast('Nhập CODE và % giảm', 'warning'); return; }
        const items = getCoupons();
        const existing = items.findIndex(i => i.code === code);
        const next = { code, discount, desc, expires: dayjs().add(30, 'day').toISOString() };
        if (existing >= 0) { items[existing] = next; } else { items.unshift(next); }
        setCoupons(items);
        renderCouponRows();
        showToast('Đã lưu mã khuyến mãi', 'success');
      });
      document.addEventListener('click', (e) => {
        const del = e.target.closest('[data-admin-c-delete]');
        const edit = e.target.closest('[data-admin-c-edit]');
        if (del) {
          if (!hasPermission('coupons')) { showToast('Bạn không có quyền xóa mã', 'error'); return; }
          const code = del.getAttribute('data-admin-c-delete');
          if (confirm('Xóa mã khuyến mãi này?')) {
            const filtered = getCoupons().filter(i => i.code !== code);
            setCoupons(filtered);
            renderCouponRows();
            showToast('Đã xóa mã', 'info');
          }
        } else if (edit) {
          const code = edit.getAttribute('data-admin-c-edit');
          const item = getCoupons().find(i => i.code === code);
          if (item && cCode && cDiscount && cDesc) {
            couponForm.classList.remove('hidden');
            cCode.value = item.code;
            cDiscount.value = item.discount;
            cDesc.value = item.desc || '';
          }
        }
      });
      renderCouponRows();
    }

    // Audit log
    const auditRows = document.getElementById('admin-audit-rows');
    const AUDIT_K = 'admin-audit';
    const getAudit = () => load(AUDIT_K, []);
    const setAudit = (arr) => save(AUDIT_K, arr);
    function pushAudit(action, detail) {
      const user = localStorage.getItem('dm-admin-user') || 'admin@local';
      const entry = { time: new Date().toISOString(), user, action, detail };
      const next = [entry, ...getAudit()].slice(0, 200);
      setAudit(next);
      renderAudit();
    }
    function renderAudit() {
      if (!auditRows) return;
      auditRows.innerHTML = getAudit().map(a => `
        <tr class="border-t border-white/5">
          <td class="py-2 text-brand-gray">${dayjs(a.time).format('DD/MM/YYYY HH:mm')}</td>
          <td class="py-2">${a.user}</td>
          <td class="py-2">${a.action}</td>
          <td class="py-2 text-brand-gray">${a.detail || ''}</td>
        </tr>
      `).join('');
    }
    renderAudit();

    // Hook audit into actions
    document.addEventListener('click', (e) => {
      const created = e.target.closest('[id="admin-product-save"]');
      const deletedP = e.target.closest('[data-admin-delete]');
      const deletedC = e.target.closest('[data-admin-c-delete]');
      const savedCoupon = e.target.closest('[id="admin-coupon-save"]');
      const savedOrder = e.target.closest('[data-admin-o-save]');
      const revealBtn = e.target.closest('[data-admin-reveal]');
      const copyBtn = e.target.closest('[data-copy]');
      const markDelivered = e.target.closest('[data-admin-mark-delivered]');
      const refundBtn = e.target.closest('[data-admin-refund]');
      if (created) pushAudit('save_product', `${pId && pId.value}`);
      if (deletedP) pushAudit('delete_product', `${deletedP.getAttribute('data-admin-delete')}`);
      if (savedCoupon) pushAudit('save_coupon', `${cCode && cCode.value}`);
      if (deletedC) pushAudit('delete_coupon', `${deletedC.getAttribute('data-admin-c-delete')}`);
      if (savedOrder) pushAudit('update_order', `${savedOrder.getAttribute('data-admin-o-save')}`);
      if (revealBtn) {
        if (!hasPermission('reveal')) { showToast('Bạn không có quyền reveal', 'error'); return; }
        const code = revealBtn.getAttribute('data-admin-reveal');
        const idx = revealBtn.getAttribute('data-item-idx');
        if (confirm('Xác nhận hiển thị thông tin 1 lần và tự ẩn sau 15 giây?')) {
          const orders = getOrders();
          const o = orders.find(x => x.code === code);
          if (o && o.items && o.items[idx]) {
            const it = o.items[idx];
            const key = `reveal-${code}-${idx}`;
            localStorage.setItem(key, 'true');
            const el = document.getElementById(`acc-${code}-${idx}`);
            if (el) {
              el.textContent = it.account || '—';
              showToast('Đang hiển thị (15s)...', 'info');
              const cd = document.getElementById(`cd-${code}-${idx}`);
              let left = 15;
              const hideNow = () => {
                if (revealTimers[key]) { clearInterval(revealTimers[key]); delete revealTimers[key]; }
                el.textContent = '••••••••';
                if (cd) cd.textContent = '';
                showToast('Đã ẩn lại thông tin', 'info');
              };
              const tick = () => { if (cd) cd.textContent = `Tự ẩn sau ${left}s`; left--; if (left < 0) hideNow(); };
              revealTimers[key] = setInterval(tick, 1000);
              tick();
            }
            const riskKey = `risk-reveal-${code}`;
            const count = Number(localStorage.getItem(riskKey) || '0') + 1;
            localStorage.setItem(riskKey, String(count));
            if (count >= 3) showToast('Cảnh báo rủi ro: reveal quá nhiều lần', 'warning');
            pushAudit('reveal_account', `${code}#${idx}`);
          }
        }
      }
      if (copyBtn) {
        const id = copyBtn.getAttribute('data-copy');
        const el = document.getElementById(id);
        if (el) { navigator.clipboard && navigator.clipboard.writeText(el.textContent || '').then(() => showToast('Đã sao chép', 'info')); }
        // copy all (parent li scope)
        const parent = copyBtn.closest('li');
        if (parent) {
          const allText = Array.from(parent.querySelectorAll('p')).map(p => p.textContent || '').join('\n');
          copyBtn.addEventListener('dblclick', () => {
            navigator.clipboard && navigator.clipboard.writeText(allText).then(() => showToast('Đã sao chép toàn bộ', 'info'));
          }, { once: true });
        }
      }
      if (markDelivered) {
        if (!hasPermission('orders')) { showToast('Bạn không có quyền cập nhật đơn', 'error'); return; }
        const code = markDelivered.getAttribute('data-admin-mark-delivered');
        const orders = getOrders();
        const idx = orders.findIndex(o => o.code === code);
        if (idx >= 0) {
          orders[idx].status = 'delivered';
          setOrders(orders);
          pushAudit('mark_delivered', code);
          showToast('Đã đánh dấu bàn giao', 'success');
          renderOrderRows();
        }
      }
      if (refundBtn) {
        if (!hasPermission('refund')) { showToast('Bạn không có quyền hoàn tiền', 'error'); return; }
        const code = refundBtn.getAttribute('data-admin-refund');
        const reason = prompt('Lý do hoàn tiền?');
        if (reason !== null) {
          const orders = getOrders();
          const idx = orders.findIndex(o => o.code === code);
          if (idx >= 0) {
            orders[idx].status = 'refunded';
            setOrders(orders);
            pushAudit('refund_order', `${code} — ${reason}`);
            showToast('Đã tạo yêu cầu hoàn tiền (mô phỏng)', 'info');
            renderOrderRows();
          }
        }
      }

      const hideBtn = e.target.closest('[data-admin-hide-now]');
      if (hideBtn) {
        const code = hideBtn.getAttribute('data-admin-hide-now');
        const idx = hideBtn.getAttribute('data-item-idx');
        const key = `reveal-${code}-${idx}`;
        const el = document.getElementById(`acc-${code}-${idx}`);
        const cd = document.getElementById(`cd-${code}-${idx}`);
        if (revealTimers[key]) { clearInterval(revealTimers[key]); delete revealTimers[key]; }
        if (el) el.textContent = '••••••••';
        if (cd) cd.textContent = '';
        showToast('Đã ẩn lại thông tin', 'info');
      }
    });

    // Badges
    const badgeOrders = document.getElementById('badge-orders');
    if (badgeOrders) {
      badgeOrders.textContent = String(getOrders().filter(o => o.status !== 'completed').length);
    }

    // Topbar: global search, create menu, avatar menu, notifications
    const gSearch = document.getElementById('admin-global-search');
    const gSuggest = document.getElementById('admin-search-suggest');
    const createBtn = document.getElementById('admin-create');
    const createMenu = document.getElementById('admin-create-menu');
    const notifyBtn = document.getElementById('admin-notify');
    const avatarBtn = document.getElementById('admin-avatar');
    const avatarMenu = document.getElementById('admin-avatar-menu');

    function closeAllMenus() {
      if (createMenu) createMenu.classList.add('hidden');
      if (avatarMenu) avatarMenu.classList.add('hidden');
    }
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#admin-create')) {
        if (createMenu) createMenu.classList.add('hidden');
      }
      if (!e.target.closest('#admin-avatar')) {
        if (avatarMenu) avatarMenu.classList.add('hidden');
      }
    });
    if (createBtn && createMenu) {
      createBtn.addEventListener('click', () => {
        createMenu.classList.toggle('hidden');
      });
      createMenu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-create]');
        if (!btn) return;
        const type = btn.getAttribute('data-create');
        closeAllMenus();
        showToast(`Tạo mới ${type} (mô phỏng)`, 'info');
      });
    }
    if (notifyBtn) {
      notifyBtn.addEventListener('click', () => showToast('Không có thông báo mới', 'info'));
    }
    if (avatarBtn && avatarMenu) {
      avatarBtn.addEventListener('click', () => avatarMenu.classList.toggle('hidden'));
      avatarMenu.addEventListener('click', (e) => {
        if (e.target.closest('[data-profile]')) { showToast('Mở hồ sơ (mô phỏng)', 'info'); }
        else if (e.target.closest('[data-lock]')) { localStorage.setItem('dm-admin-allowed','false'); window.location.reload(); }
        else if (e.target.closest('[data-logout]')) { localStorage.removeItem('dm-admin-allowed'); window.location.href = 'index.html'; }
      });
    }

    if (gSearch && gSuggest) {
      const buildIndex = () => {
        const idx = [];
        (getProducts() || []).forEach(p => idx.push({ type: 'product', id: p.id, label: p.name }));
        (getOrders() || []).forEach(o => idx.push({ type: 'order', id: o.code, label: o.code }));
        const users = readStore('admin-users', []);
        users.forEach(u => idx.push({ type: 'user', id: u.id || u.email, label: u.email || u.name || u.id }));
        const coupons = getCoupons();
        coupons.forEach(c => idx.push({ type: 'coupon', id: c.code, label: c.code }));
        return idx;
      };
      const index = buildIndex();
      gSearch.addEventListener('focus', () => { gSuggest.classList.remove('hidden'); });
      gSearch.addEventListener('input', () => {
        const q = gSearch.value.trim().toLowerCase();
        const res = index.filter(i => i.label.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)).slice(0, 6);
        if (!res.length) { gSuggest.innerHTML = ''; gSuggest.classList.add('hidden'); return; }
        gSuggest.innerHTML = res.map(r => `<button class="block w-full text-left px-4 py-2 hover:bg-white/5" data-goto="${r.type}" data-id="${r.id}">${r.type}: <span class="text-brand-gray">${r.label}</span></button>`).join('');
        gSuggest.classList.remove('hidden');
      });
      gSuggest.addEventListener('click', (e) => {
        const b = e.target.closest('[data-goto]');
        if (!b) return;
        const type = b.getAttribute('data-goto');
        const id = b.getAttribute('data-id');
        gSuggest.classList.add('hidden');
        if (type === 'product') { window.location.hash = '#admin-products'; }
        if (type === 'order') { window.location.hash = '#admin-orders'; setTimeout(() => {
          const rowBtn = document.querySelector(`[data-admin-o-view="${id}"]`);
          rowBtn && rowBtn.click();
        }, 50); }
        if (type === 'user') { window.location.hash = '#admin-users'; }
        if (type === 'coupon') { window.location.hash = '#admin-coupons'; }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement !== gSearch) { e.preventDefault(); gSearch.focus(); gSuggest.classList.remove('hidden'); }
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey) { const btn = document.getElementById('admin-create'); if (btn) { e.preventDefault(); btn.click(); } }
      if (e.key === '?') { showToast('Phím tắt: g d, g p, /, n, ?', 'info'); }
      if ((e.key === 'd' || e.key === 'D') && (e.altKey || e.ctrlKey)) { window.location.hash = '#admin-dashboard'; }
      if (e.key === 'g') {
        let seq = '';
        const handler = (ev) => { seq += ev.key; if (seq === 'gd') { window.location.hash = '#admin-dashboard'; cleanup(); } else if (seq === 'gp') { window.location.hash = '#admin-products'; cleanup(); } else if (seq.length > 2) { cleanup(); } };
        const cleanup = () => { document.removeEventListener('keydown', handler); };
        document.addEventListener('keydown', handler, { once: true });
      }
    });

    // Placeholder renderers for other admin modules (demo only)
    function renderUsersAdmin() {
      const el = document.getElementById('admin-users-list');
      if (!el) return;
      const users = readStore('admin-users', [
        { id: 'U001', email: 'alpha@example.com', name: 'Alpha', role: 'owner', status: 'active', orders: 12, lastLogin: new Date().toISOString() },
        { id: 'U002', email: 'beta@example.com', name: 'Beta', role: 'support', status: 'active', orders: 3, lastLogin: dayjs().subtract(1,'day').toISOString() }
      ]);
      el.innerHTML = users.map(u => `
        <tr class="border-t border-white/5">
          <td class="py-2">${u.id}</td>
          <td class="py-2">${u.email}</td>
          <td class="py-2">${u.name}</td>
          <td class="py-2">${u.role}</td>
          <td class="py-2 text-brand-gray">${dayjs(u.lastLogin).format('DD/MM/YYYY HH:mm')}</td>
          <td class="py-2">${u.orders}</td>
          <td class="py-2"><span class="text-xs ${u.status==='active'?'text-emerald-400':'text-brand-gray'}">${u.status}</span></td>
        </tr>
      `).join('');
    }
    function renderCategoriesAdmin() {
      const el = document.getElementById('admin-categories-list');
      if (!el) return;
      const cats = readStore('admin-categories', []);
      el.innerHTML = cats.map(c => `
        <tr class="border-t border-white/5">
          <td class="py-2">${c.id || c.slug}</td>
          <td class="py-2">${c.name}</td>
          <td class="py-2 text-brand-gray">${c.slug}</td>
          <td class="py-2">${c.items || 0}</td>
        </tr>
      `).join('');
    }
    function renderBannersAdmin() {
      const el = document.getElementById('admin-banners-list');
      if (!el) return;
      const banners = readStore('admin-banners', []);
      el.innerHTML = banners.map(b => `
        <tr class="border-t border-white/5">
          <td class="py-2">${b.id}</td>
          <td class="py-2">${b.position}</td>
          <td class="py-2">${b.title}</td>
          <td class="py-2"><span class="text-xs ${b.active?'text-emerald-400':'text-brand-gray'}">${b.active?'Hiển thị':'Ẩn'}</span></td>
        </tr>
      `).join('');
    }
    function renderModerationAdmin() {
      const el = document.getElementById('admin-reviews-list');
      if (!el) return;
      const reviews = readStore('admin-reviews', []);
      el.innerHTML = reviews.slice(0,10).map(r => `
        <tr class="border-t border-white/5">
          <td class="py-2">${r.game}</td>
          <td class="py-2">${r.user}</td>
          <td class="py-2">${r.rating}</td>
          <td class="py-2 text-brand-gray">${r.comment}</td>
          <td class="py-2">${r.status}</td>
        </tr>
      `).join('');
    }
    function renderSupportAdmin() {
      const el = document.getElementById('admin-support-list');
      if (!el) return;
      const tickets = readStore('admin-tickets', [
        { id: 'TCK-1024', subject: 'Không nhận được tài khoản', user: 'alpha@example.com', priority: 'high', status: 'open', time: dayjs().subtract(2, 'hour').toISOString() },
        { id: 'TCK-1023', subject: 'Vấn đề thanh toán', user: 'beta@example.com', priority: 'medium', status: 'pending', time: dayjs().subtract(5, 'hour').toISOString() },
        { id: 'TCK-1022', subject: 'Yêu cầu đổi email', user: 'gamma@example.com', priority: 'low', status: 'solved', time: dayjs().subtract(1, 'day').toISOString() }
      ]);
      el.innerHTML = tickets.map(t => `
        <tr class="border-t border-white/5">
          <td class="py-2">${t.id}</td>
          <td class="py-2">${t.subject}</td>
          <td class="py-2">${t.user}</td>
          <td class="py-2">${t.priority}</td>
          <td class="py-2">${t.status}</td>
          <td class="py-2 text-brand-gray">${dayjs(t.time).format('DD/MM/YYYY HH:mm')}</td>
        </tr>
      `).join('');
      const badgeTickets = document.getElementById('badge-tickets');
      if (badgeTickets) badgeTickets.textContent = String(tickets.filter(t => t.status!=='solved').length);
    }
    function renderWalletAdmin() {
      const el = document.getElementById('admin-wallet-list');
      if (!el) return;
      const txs = readStore('admin-wallet', []);
      el.innerHTML = txs.slice(0,10).map(tx => `
        <tr class="border-t border-white/5">
          <td class="py-2">${tx.id}</td>
          <td class="py-2">${tx.user}</td>
          <td class="py-2">${tx.type}</td>
          <td class="py-2">${uiHelpers.formatPrice(tx.amount)}</td>
          <td class="py-2 text-brand-gray">${tx.note || ''}</td>
          <td class="py-2">${dayjs(tx.time).format('DD/MM/YYYY HH:mm')}</td>
        </tr>
      `).join('');
    }
    function renderRefundsAdmin() {
      const el = document.getElementById('admin-refunds-list');
      if (!el) return;
      const refunds = readStore('admin-refunds', []);
      el.innerHTML = (refunds.length ? refunds : [{ order:'ORD-0001', user:'alpha@example.com', amount: 50000, reason:'Không đăng nhập được', status:'pending' }]).map(r => `
        <tr class="border-t border-white/5">
          <td class="py-2">${r.order}</td>
          <td class="py-2">${r.user}</td>
          <td class="py-2">${uiHelpers.formatPrice(r.amount)}</td>
          <td class="py-2 text-brand-gray">${r.reason}</td>
          <td class="py-2">${r.status}</td>
        </tr>
      `).join('');
    }
    function renderRiskAdmin() {
      const el = document.getElementById('admin-risk-list');
      if (!el) return;
      const warns = readStore('admin-risk', [
        { type:'orders', level:'warning', text:'Nhiều đơn nhỏ trong 10 phút từ IP 1.2.3.4' },
        { type:'payments', level:'error', text:'3 lần thanh toán thất bại liên tiếp' }
      ]);
      el.innerHTML = warns.map(w => `
        <li class="py-2 flex items-center gap-2"><span class="text-xs ${w.level==='error'?'text-brand-red':'text-amber-400'}">${w.level.toUpperCase()}</span><span>${w.text}</span></li>
      `).join('');
    }
    function renderSettingsAdmin() {
      const el = document.getElementById('admin-settings-summary');
      if (!el) return;
      const cfg = readStore('admin-settings', { store:{ name:'DarkMarket.gg', color:'#FF2D2D' }, payment:{ qr:true, card:true, wallet:true } });
      el.textContent = `Cửa hàng: ${cfg.store.name} — Thanh toán: ${['qr','card','wallet'].filter(k=>cfg.payment[k]).join(', ')}`;
    }
    function renderSystemHealthAdmin() {
      const el = document.getElementById('admin-system-health');
      if (!el) return;
      const webhooksOk = readStore('admin-webhooks', { ok: true, lastFail: null });
      const queue = readStore('admin-queue', { webhookFailures: 1, pendingJobs: 23 });
      el.innerHTML = `
        <div class="grid sm:grid-cols-2 gap-3">
          <div class="rounded-2xl border border-white/5 bg-brand-bg/60 p-4 text-sm">Webhooks: ${webhooksOk.ok ? 'OK' : 'Fail'}</div>
          <div class="rounded-2xl border border-white/5 bg-brand-bg/60 p-4 text-sm">Queue pending: ${queue.pendingJobs}</div>
        </div>
      `;
    }

    // Fire placeholder renderers
    renderUsersAdmin();
    renderCategoriesAdmin();
    renderBannersAdmin();
    renderModerationAdmin();
    renderSupportAdmin();
    renderWalletAdmin();
    renderRefundsAdmin();
    renderRiskAdmin();
    renderSettingsAdmin();
    renderSystemHealthAdmin();
  }

  function renderBreadcrumbs() {
    document.querySelectorAll('[data-component="breadcrumbs"]').forEach(el => {
      injectBreadcrumbs(el);
    });
  }

  // Simple admin lock using localStorage (demo only)
  window.adminGuard = function () {
    return {
      init() {
        const isAllowed = localStorage.getItem('dm-admin-allowed') === 'true';
        if (!isAllowed) {
          const pass = prompt('Nhập mật khẩu admin demo (gợi ý: 123456):');
          if (pass === '123456') {
            localStorage.setItem('dm-admin-allowed', 'true');
            showToast('Đăng nhập admin thành công', 'success');
          } else {
            showToast('Sai mật khẩu, chuyển về trang chủ', 'error');
            window.location.href = 'index.html';
          }
        }
      }
    };
  };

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
      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      AOS.init({
        once: true,
        disable: prefersReducedMotion || window.innerWidth < 640
      });
    }
  }

  // Enable snap scrolling carousels on mobile while keeping grid on desktop
  function setupMobileSnap() {
    const ids = ['flash-sale-list', 'best-sellers-list', 'new-updates-list'];
    const isMobile = window.innerWidth < 768;
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (isMobile) {
        // Convert grid to horizontal snap scroll on mobile
        el.style.display = 'flex';
        el.style.overflowX = 'auto';
        el.style.gap = '16px';
        el.style.scrollSnapType = 'x mandatory';
        el.style.paddingBottom = '4px';
        Array.from(el.children).forEach(child => {
          child.style.flex = '0 0 85%';
          child.style.scrollSnapAlign = 'start';
        });
      } else {
        // Restore desktop grid behavior
        el.style.display = '';
        el.style.overflowX = '';
        el.style.gap = '';
        el.style.scrollSnapType = '';
        el.style.paddingBottom = '';
        Array.from(el.children).forEach(child => {
          child.style.flex = '';
          child.style.scrollSnapAlign = '';
        });
      }
    });
  }

  // Featured carousel (custom, no external lib)
  function setupFeaturedCarousel() {
    const root = document.getElementById('featured-carousel');
    if (!root) return;
    const track = root.querySelector('[data-track]');
    if (!track) return;
    const slides = Array.from(track.querySelectorAll('[data-slide]'));
    const btnPrev = root.querySelector('[data-action="prev"]');
    const btnNext = root.querySelector('[data-action="next"]');

    let visible = 4;
    let index = 0;
    let slideWidth = 0;

    const mq = {
      sm: window.matchMedia('(max-width: 640px)'),
      md: window.matchMedia('(max-width: 768px)'),
      lg: window.matchMedia('(max-width: 1024px)')
    };

    function computeVisible() {
      if (mq.sm.matches) return 1;
      if (mq.md.matches) return 2;
      if (mq.lg.matches) return 3;
      return 4;
    }

    function layout() {
      visible = computeVisible();
      const viewport = track.parentElement;
      slideWidth = viewport.clientWidth / Math.max(1, visible);
      slides.forEach(slide => {
        slide.style.width = slideWidth + 'px';
        slide.style.flex = '0 0 ' + slideWidth + 'px';
      });
      goTo(index, false);
    }

    function goTo(newIndex, animate = true) {
      const total = slides.length;
      index = ((newIndex % total) + total) % total;
      const x = -index * slideWidth;
      if (!animate) track.style.transition = 'none';
      requestAnimationFrame(() => { track.style.transform = `translateX(${x}px)`; });
      if (!animate) { track.offsetHeight; track.style.transition = ''; }
    }

    btnNext && btnNext.addEventListener('click', () => goTo(index + 1));
    btnPrev && btnPrev.addEventListener('click', () => goTo(index - 1));

    const onResize = () => layout();
    window.addEventListener('resize', onResize);
    Object.values(mq).forEach(m => m.addEventListener('change', layout));
    window.addEventListener('load', layout, { once: true });
    layout();
  }

  // Catalog State Management
  window.catalogState = function() {
    return {
      // State
      filters: {
        platform: new Set(),
        rank: new Set(),
        region: new Set(),
        price: { min: 0, max: 10000000 },
        status: new Set(['in-stock']),
        warranty: null,
        tags: new Set()
      },
      sort: 'newest',
      page: 1,
      perPage: 24,
      results: [],
      total: 0,
      isLoading: false,
      mobileFilterOpen: false,
      searchQuery: '',
      loadingMessage: '',
      
      // Filter options
      platforms: ['Steam', 'Riot', 'Garena', 'Epic', 'Mobile', 'Console'],
      ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Radiant'],
      regions: ['VN', 'SEA', 'AP', 'EU', 'NA'],
      statuses: [
        { value: 'in-stock', label: 'Còn hàng' },
        { value: 'sold-out', label: 'Hết hàng' },
        { value: 'coming', label: 'Sắp có' }
      ],
      warranties: [7, 30],
      tags: ['Skins', 'Hero', 'Bundle', 'Hot', 'Đã xác minh', 'Sale'],
      
      // Computed
      get activeFiltersCount() {
        let count = 0;
        count += this.filters.platform.size;
        count += this.filters.rank.size;
        count += this.filters.region.size;
        count += this.filters.status.size;
        count += this.filters.tags.size;
        if (this.filters.warranty) count++;
        if (this.filters.price.min > 0 || this.filters.price.max < 10000000) count++;
        return count;
      },
      
      get totalPages() {
        return Math.ceil(this.total / this.perPage);
      },

      // Methods
      init() {
        this.loadPreferences();
        this.loadFromURL();
        this.loadProducts();
        this.setupEventListeners();
      },

      setupEventListeners() {
        // Debounced filter application
        this.debouncedApply = this.debounce(() => this.applyFilters(), 200);
        
        // Watch for filter changes
        this.$watch('filters', () => {
          this.debouncedApply();
        }, { deep: true });
        
        // Watch for sort changes
        this.$watch('sort', () => {
          this.applySort();
        });
        
        // Watch for page changes
        this.$watch('page', () => {
          this.loadProducts();
        });

        // Listen to category search from browser
        window.addEventListener('category:search', (e) => {
          const term = e.detail;
          if (typeof term === 'string') {
            this.searchQuery = term;
            this.page = 1;
            this.loadProducts();
          }
        });
      },

      debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
          const later = () => {
            clearTimeout(timeout);
            func(...args);
          };
          clearTimeout(timeout);
          timeout = setTimeout(later, wait);
        };
      },

      loadFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        
        // Load sort
        if (urlParams.get('sort')) {
          this.sort = urlParams.get('sort');
        }
        
        // Load page
        if (urlParams.get('page')) {
          this.page = parseInt(urlParams.get('page')) || 1;
        }
        
        // Load search query
        if (urlParams.get('q')) {
          this.searchQuery = urlParams.get('q');
        }
        
        // Load filters
        if (urlParams.get('platform')) {
          this.filters.platform = new Set(urlParams.get('platform').split(','));
        }
        if (urlParams.get('rank')) {
          this.filters.rank = new Set(urlParams.get('rank').split(','));
        }
        if (urlParams.get('region')) {
          this.filters.region = new Set(urlParams.get('region').split(','));
        }
        if (urlParams.get('status')) {
          this.filters.status = new Set(urlParams.get('status').split(','));
        }
        if (urlParams.get('tags')) {
          this.filters.tags = new Set(urlParams.get('tags').split(','));
        }
        if (urlParams.get('warranty')) {
          this.filters.warranty = parseInt(urlParams.get('warranty'));
        }
        if (urlParams.get('price_min')) {
          this.filters.price.min = parseInt(urlParams.get('price_min'));
        }
        if (urlParams.get('price_max')) {
          this.filters.price.max = parseInt(urlParams.get('price_max'));
        }
      },

      updateURL() {
        const url = new URL(window.location);
        const params = new URLSearchParams();
        
        // Add sort
        if (this.sort !== 'newest') {
          params.set('sort', this.sort);
        }
        
        // Add page
        if (this.page > 1) {
          params.set('page', this.page);
        }
        
        // Add search query
        if (this.searchQuery && this.searchQuery.length >= 2) {
          params.set('q', this.searchQuery);
        }

        // Add filters
        if (this.filters.platform.size > 0) {
          params.set('platform', Array.from(this.filters.platform).join(','));
        }
        if (this.filters.rank.size > 0) {
          params.set('rank', Array.from(this.filters.rank).join(','));
        }
        if (this.filters.region.size > 0) {
          params.set('region', Array.from(this.filters.region).join(','));
        }
        if (this.filters.status.size > 0) {
          params.set('status', Array.from(this.filters.status).join(','));
        }
        if (this.filters.tags.size > 0) {
          params.set('tags', Array.from(this.filters.tags).join(','));
        }
        if (this.filters.warranty) {
          params.set('warranty', this.filters.warranty);
        }
        if (this.filters.price.min > 0) {
          params.set('price_min', this.filters.price.min);
        }
        if (this.filters.price.max < 10000000) {
          params.set('price_max', this.filters.price.max);
        }
        
        // Update URL without page reload
        const newURL = params.toString() ? `${url.pathname}?${params.toString()}` : url.pathname;
        window.history.replaceState({}, '', newURL);
      },

      loadProducts() {
        this.isLoading = true;
        
        // Simulate API delay
        setTimeout(() => {
          let allProducts = this.getAllProducts();
          
          // Apply search if query exists
          if (this.searchQuery && this.searchQuery.length >= 2) {
            allProducts = this.searchProducts(this.searchQuery);
          }
          
          const filteredProducts = this.filterProducts(allProducts);
          const sortedProducts = this.sortProducts(filteredProducts);
          
          this.total = sortedProducts.length;
          const startIndex = (this.page - 1) * this.perPage;
          this.results = sortedProducts.slice(startIndex, startIndex + this.perPage);
          
          this.isLoading = false;
          this.updateURL();
          
          // Announce results change
          this.announceResults();
        }, 300);
      },

      getAllProducts() {
        // Combine all products from mock data
        const products = [];
        
        // Add featured products
        // removed: push from mockData.featuredProducts
        
        // Add flash sale products
        // removed: push from mockData.flashSale.products
        
        // Add more mock products for variety
        const mockProducts = this.generateMockProducts();
        products.push(...mockProducts);
        
        return products;
      },

      generateMockProducts() {
        const platforms = ['Steam', 'Riot', 'Garena', 'Epic', 'Mobile'];
        const ranks = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Radiant'];
        const regions = ['VN', 'SEA', 'AP', 'EU', 'NA'];
        const tags = ['Skins', 'Hero', 'Bundle', 'Hot', 'Đã xác minh', 'Sale'];
        
        return Array.from({ length: 50 }, (_, i) => ({
          id: `mock-${i + 1}`,
          name: `Tài khoản ${platforms[i % platforms.length]} - ${ranks[i % ranks.length]}`,
          price: Math.floor(Math.random() * 2000000) + 100000,
          oldPrice: Math.random() > 0.7 ? Math.floor(Math.random() * 3000000) + 200000 : null,
          rating: Math.random() * 2 + 3, // 3-5 stars
          sold: Math.floor(Math.random() * 2000),
          platform: platforms[i % platforms.length],
          rank: ranks[i % ranks.length],
          region: regions[i % regions.length],
          status: Math.random() > 0.1 ? 'in-stock' : 'sold-out',
          warranty: Math.random() > 0.5 ? 30 : 7,
          tags: tags.slice(0, Math.floor(Math.random() * 3) + 1),
          image: `assets/img/pro-${platforms[i % platforms.length].toLowerCase()}-${i % 3 + 1}.jpg`,
          updatedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
        }));
      },

      filterProducts(products) {
        return products.filter(product => {
          // Platform filter
          if (this.filters.platform.size > 0 && !this.filters.platform.has(product.platform)) {
            return false;
          }
          
          // Rank filter
          if (this.filters.rank.size > 0 && !this.filters.rank.has(product.rank)) {
            return false;
          }
          
          // Region filter
          if (this.filters.region.size > 0 && !this.filters.region.has(product.region)) {
            return false;
          }
          
          // Price filter
          if (product.price < this.filters.price.min || product.price > this.filters.price.max) {
            return false;
          }
          
          // Status filter
          if (this.filters.status.size > 0 && !this.filters.status.has(product.status)) {
            return false;
          }
          
          // Warranty filter
          if (this.filters.warranty && product.warranty !== this.filters.warranty) {
            return false;
          }
          
          // Tags filter
          if (this.filters.tags.size > 0) {
            const hasMatchingTag = Array.from(this.filters.tags).some(tag => 
              product.tags && product.tags.includes(tag)
            );
            if (!hasMatchingTag) {
              return false;
            }
          }
          
          return true;
        });
      },

      sortProducts(products) {
        return [...products].sort((a, b) => {
          switch (this.sort) {
            case 'newest':
              return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
            case 'best':
              return (b.sold || 0) - (a.sold || 0);
            case 'price_asc':
              return a.price - b.price;
            case 'price_desc':
              return b.price - a.price;
            case 'rating':
              return (b.rating || 0) - (a.rating || 0);
            default:
              return 0;
          }
        });
      },

      applyFilters() {
        this.page = 1;
        this.loadProducts();
      },

      applySort() {
        this.page = 1;
        this.loadProducts();
      },

      changePage(newPage) {
        if (newPage >= 1 && newPage <= this.totalPages) {
          this.page = newPage;
          // Scroll to top of grid
          const grid = document.getElementById('catalog-grid');
          if (grid) {
            grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      },

      getVisiblePages() {
        const pages = [];
        const start = Math.max(1, this.page - 2);
        const end = Math.min(this.totalPages, this.page + 2);
        
        for (let i = start; i <= end; i++) {
          pages.push(i);
        }
        
        return pages;
      },

      resetFilters() {
        this.filters = {
          platform: new Set(),
          rank: new Set(),
          region: new Set(),
          price: { min: 0, max: 10000000 },
          status: new Set(['in-stock']),
          warranty: null,
          tags: new Set()
        };
        this.page = 1;
        this.loadProducts();
      },

      toggleTag(tag) {
        if (this.filters.tags.has(tag)) {
          this.filters.tags.delete(tag);
        } else {
          this.filters.tags.add(tag);
        }
      },

      removeFilter(key, value) {
        switch (key) {
          case 'platform':
            this.filters.platform.delete(value);
            break;
          case 'rank':
            this.filters.rank.delete(value);
            break;
          case 'region':
            this.filters.region.delete(value);
            break;
          case 'status':
            this.filters.status.delete(value);
            break;
          case 'tags':
            this.filters.tags.delete(value);
            break;
          case 'warranty':
            this.filters.warranty = null;
            break;
          case 'price':
            this.filters.price = { min: 0, max: 10000000 };
            break;
        }
        this.page = 1;
        this.loadProducts();
      },

      getActiveFilterChips() {
        const chips = [];
        
        // Platform chips
        this.filters.platform.forEach(platform => {
          chips.push({ key: 'platform', value: platform, label: `Nền tảng: ${platform}` });
        });
        
        // Rank chips
        this.filters.rank.forEach(rank => {
          chips.push({ key: 'rank', value: rank, label: `Rank: ${rank}` });
        });
        
        // Region chips
        this.filters.region.forEach(region => {
          chips.push({ key: 'region', value: region, label: `Khu vực: ${region}` });
        });
        
        // Status chips
        this.filters.status.forEach(status => {
          const statusLabel = this.statuses.find(s => s.value === status)?.label || status;
          chips.push({ key: 'status', value: status, label: `Tình trạng: ${statusLabel}` });
        });
        
        // Warranty chip
        if (this.filters.warranty) {
          chips.push({ key: 'warranty', value: this.filters.warranty, label: `Bảo hành: ${this.filters.warranty} ngày` });
        }
        
        // Price chip
        if (this.filters.price.min > 0 || this.filters.price.max < 10000000) {
          chips.push({ 
            key: 'price', 
            value: 'price', 
            label: `Giá: ${this.formatPrice(this.filters.price.min)} - ${this.formatPrice(this.filters.price.max)}` 
          });
        }
        
        // Tags chips
        this.filters.tags.forEach(tag => {
          chips.push({ key: 'tags', value: tag, label: `Thẻ: ${tag}` });
        });
        
        return chips;
      },

      // Count methods for filter options
      getPlatformCount(platform) {
        return this.getAllProducts().filter(p => p.platform === platform).length;
      },

      getRankCount(rank) {
        return this.getAllProducts().filter(p => p.rank === rank).length;
      },

      getRegionCount(region) {
        return this.getAllProducts().filter(p => p.region === region).length;
      },

      getStatusCount(status) {
        return this.getAllProducts().filter(p => p.status === status).length;
      },

      getWarrantyCount(warranty) {
        return this.getAllProducts().filter(p => p.warranty === warranty).length;
      },

      // Mobile filter methods
      openMobileFilter() {
        this.mobileFilterOpen = true;
        document.body.style.overflow = 'hidden';
      },

      closeMobileFilter() {
        this.mobileFilterOpen = false;
        document.body.style.overflow = '';
      },

      // Utility methods
      formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(price);
      },

      addToCart(product) {
        if (window.cartState) {
          window.cartState.addItem({ ...product, quantity: 1 });
          window.showToast(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
        }
      },

      announceResults() {
        const announcement = `Đã tìm thấy ${this.total} sản phẩm`;
        const announcer = document.querySelector('[aria-live]');
        if (announcer) {
          announcer.textContent = announcement;
        }
      },

      // Enhanced search functionality
      searchProducts(query) {
        if (!query || query.length < 2) return this.getAllProducts();
        
        const searchTerm = query.toLowerCase();
        return this.getAllProducts().filter(product => 
          product.name.toLowerCase().includes(searchTerm) ||
          product.platform.toLowerCase().includes(searchTerm) ||
          product.rank.toLowerCase().includes(searchTerm) ||
          product.region.toLowerCase().includes(searchTerm) ||
          (product.tags && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );
      },

      // Quick filter presets
      applyQuickFilter(preset) {
        switch (preset) {
          case 'hot':
            this.filters.tags = new Set(['Hot']);
            this.filters.status = new Set(['in-stock']);
            break;
          case 'verified':
            this.filters.tags = new Set(['Đã xác minh']);
            this.filters.status = new Set(['in-stock']);
            break;
          case 'sale':
            this.filters.tags = new Set(['Sale']);
            this.filters.status = new Set(['in-stock']);
            break;
          case 'new':
            this.filters.status = new Set(['in-stock']);
            this.sort = 'newest';
            break;
        }
        this.page = 1;
        this.loadProducts();
      },

      // Enhanced pagination
      goToFirstPage() {
        this.page = 1;
      },

      goToLastPage() {
        this.page = this.totalPages;
      },

      // View mode toggle (grid/list)
      viewMode: 'grid',
      
      toggleViewMode() {
        this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
        localStorage.setItem('catalog-view-mode', this.viewMode);
      },

      // Save/Load preferences
      savePreferences() {
        const prefs = {
          sort: this.sort,
          perPage: this.perPage,
          viewMode: this.viewMode,
          filters: {
            platform: Array.from(this.filters.platform),
            rank: Array.from(this.filters.rank),
            region: Array.from(this.filters.region),
            status: Array.from(this.filters.status),
            tags: Array.from(this.filters.tags),
            warranty: this.filters.warranty,
            price: this.filters.price
          }
        };
        localStorage.setItem('catalog-preferences', JSON.stringify(prefs));
      },

      loadPreferences() {
        const saved = localStorage.getItem('catalog-preferences');
        if (saved) {
          try {
            const prefs = JSON.parse(saved);
            this.sort = prefs.sort || 'newest';
            this.perPage = prefs.perPage || 24;
            this.viewMode = prefs.viewMode || 'grid';
            
            if (prefs.filters) {
              this.filters.platform = new Set(prefs.filters.platform || []);
              this.filters.rank = new Set(prefs.filters.rank || []);
              this.filters.region = new Set(prefs.filters.region || []);
              this.filters.status = new Set(prefs.filters.status || ['in-stock']);
              this.filters.tags = new Set(prefs.filters.tags || []);
              this.filters.warranty = prefs.filters.warranty || null;
              this.filters.price = prefs.filters.price || { min: 0, max: 10000000 };
            }
          } catch (e) {
            console.warn('Failed to load catalog preferences:', e);
          }
        }
      },

      // Enhanced loading states
      showLoadingMessage(message = 'Đang tải...') {
        this.isLoading = true;
        this.loadingMessage = message;
      },

      hideLoadingMessage() {
        this.isLoading = false;
        this.loadingMessage = '';
      },

      // Search functionality
      handleSearch() {
        this.debouncedSearch = this.debounce(() => {
          this.page = 1;
          this.loadProducts();
        }, 300);
        this.debouncedSearch();
      },

      clearSearch() {
        this.searchQuery = '';
        this.page = 1;
        this.loadProducts();
      }
    };
  };

  function initPage() {
    const page = document.body.dataset.page || 'home';
    
    // Render các section chính (giữ những phần còn hữu dụng; phần động đã chuyển tĩnh)
    renderHero();
    renderFeatured();
    renderCheckout();
    renderAdmin();
    renderBreadcrumbs();

    // Khởi tạo các chức năng tương tác
    initCategoryChips();
    initNewsletter();

    document.dispatchEvent(new CustomEvent('cart:updated'));

    if (page === 'auth') {
      const phoneInput = document.querySelector('[data-mask="phone"]');
      if (phoneInput && typeof IMask !== 'undefined') {
        IMask(phoneInput, { mask: '0000 000 000' });
      }
    }
  }

  // Alpine.js Components for Product Detail
  document.addEventListener('alpine:init', () => {
    // Product Detail Component
    Alpine.data('productDetail', () => ({
      // Product data - sẽ được load từ mock data
      p: {
        id: "RIOT-VAL-001",
        title: "Tài khoản Valorant Kim Cương",
        sku: "VAL-DIA-001",
        platform: "Riot",
        region: "AP",
        rank: "Diamond",
        skins: 45,
        priceVND: 1299000,
        oldPriceVND: 1599000,
        status: "in-stock",
        rating: 4.7,
        ratingCount: 128,
        sold: 342,
        tags: ["Đã xác minh", "Hot", "Sale"],
        images: [
          "/assets/img/cat-riot.jpg",
          "/assets/img/cat-steam.jpg", 
          "/assets/img/cat-epic.jpg"
        ],
        short: "Acc full agent, email liên kết ẩn",
        specs: {
          rank: "Diamond",
          skins: 45,
          region: "AP",
          linkedEmail: "abc***@mail.com",
          warranty: "warranty30"
        },
        policyKey: "warranty30",
        updatedAt: "2025-01-01T09:00:00Z"
      },
      
      // Gallery state
      gallery: { index: 0 },
      
      // Reveal state for account delivery
      reveal: { show: false, left: 15, timer: null },
      
      // Tabs state
      tabs: 'desc',
      
      // Q&A state
      qa: {
        list: [
          {
            id: 1,
            title: "Tài khoản có bảo hành không?",
            body: "Tài khoản có được bảo hành trong bao lâu?",
            answer: "Tài khoản được bảo hành 30 ngày kể từ ngày giao. Nếu có vấn đề, vui lòng liên hệ hỗ trợ.",
            createdAt: "2025-01-01T10:00:00Z"
          },
          {
            id: 2,
            title: "Có thể đổi email không?",
            body: "Tôi có thể đổi email liên kết với tài khoản không?",
            answer: null,
            createdAt: "2025-01-01T11:00:00Z"
          }
        ],
        form: { title: '', body: '' },
        filter: 'all'
      },
      
      // Reviews state
      reviews: {
        list: [
          {
            id: 1,
            author: "Nguyễn Văn A",
            rating: 5,
            content: "Tài khoản rất tốt, đầy đủ skin và rank cao. Giao hàng nhanh, hỗ trợ nhiệt tình.",
            createdAt: "2025-01-01T12:00:00Z"
          },
          {
            id: 2,
            author: "Trần Thị B",
            rating: 4,
            content: "Chất lượng tài khoản ổn, giá cả hợp lý. Sẽ mua lại lần sau.",
            createdAt: "2025-01-01T13:00:00Z"
          }
        ],
        sort: 'newest',
        page: 1,
        perPage: 5,
        avg: 4.7,
        dist: { 5: 60, 4: 30, 3: 7, 2: 2, 1: 1 }
      },
      
      // Review form
      reviewForm: { rating: 0, content: '' },
      
      init() {
        // Load product data from URL params
        this.loadProductData();
        
        // Initialize Swiper for thumbnails
        this.$nextTick(() => {
          this.initThumbnailsSwiper();
          this.initRelatedSwiper();
        });
        
        // Initialize tooltips
        this.$nextTick(() => {
          if (window.tippy) {
            tippy('[data-tippy-content]', {
              theme: 'dark',
              placement: 'top'
            });
          }
        });
        
        // Listen for delivery modal events
        this.$el.addEventListener('show-delivery', () => {
          this.$dispatch('show-delivery');
        });
      },
      
      loadProductData() {
        const params = new URLSearchParams(window.location.search);
        const id = params.get('id');
        if (id) {
          const product = null;
          if (product) {
            this.p = {
              ...this.p,
              id: product.id,
              title: product.name,
              priceVND: product.price,
              images: [product.image, product.image, product.image], // Mock multiple images
              tags: product.tags || ["Đã xác minh"]
            };
          }
        }
      },
      
      initThumbnailsSwiper() {
        if (window.Swiper) {
          new Swiper('.thumbnails-swiper', {
            slidesPerView: 5,
            spaceBetween: 12,
            freeMode: true,
            watchSlidesProgress: true,
            breakpoints: {
              640: {
                slidesPerView: 6,
                spaceBetween: 16
              },
              1024: {
                slidesPerView: 7,
                spaceBetween: 20
              }
            }
          });
        }
      },
      
      initRelatedSwiper() {
        if (window.Swiper) {
          new Swiper('.related-swiper', {
            slidesPerView: 1,
            spaceBetween: 16,
            navigation: {
              nextEl: '.swiper-button-next',
              prevEl: '.swiper-button-prev',
            },
            breakpoints: {
              640: {
                slidesPerView: 2,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 24
              }
            }
          });
        }
      },
      
      // Format price in VND
      formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(price);
      },
      
      // Format date
      formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('vi-VN');
      },
      
      // Handle image error
      handleImageError(event) {
        event.target.src = '/assets/img/placeholder.jpg';
        event.target.alt = 'Ảnh tạm thời không hiển thị';
      },
      
      // Open lightbox
      openLightbox() {
        // Simple lightbox implementation
        const lightbox = document.createElement('div');
        lightbox.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm';
        lightbox.innerHTML = `
          <div class="relative max-w-4xl max-h-[90vh] mx-4">
            <img 
              src="${this.p.images[this.gallery.index]}" 
              alt="${this.p.title}"
              class="max-w-full max-h-full object-contain rounded-lg"
            />
            <button 
              class="absolute top-4 right-4 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
              onclick="this.closest('.fixed').remove()"
              aria-label="Đóng lightbox"
            >
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>
        `;
        
        document.body.appendChild(lightbox);
        
        // Close on escape or click outside
        const closeLightbox = (e) => {
          if (e.key === 'Escape' || e.target === lightbox) {
            lightbox.remove();
            document.removeEventListener('keydown', closeLightbox);
          }
        };
        
        document.addEventListener('keydown', closeLightbox);
        lightbox.addEventListener('click', closeLightbox);
        
        // Initialize icons
        if (window.lucide) {
          window.lucide.createIcons();
        }
      },
      
      // Add to cart
      addToCart() {
        if (this.p.status !== 'in-stock') return;
        
        // Dispatch cart event
        this.$dispatch('cart:added', { product: this.p });
        
        // Show toast
        if (window.Toastify) {
          Toastify({
            text: "Đã thêm vào giỏ hàng",
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#FF2D2D"
          }).showToast();
        }
      },
      
      // Buy now
      buyNow() {
        if (this.p.status !== 'in-stock') return;
        
        // Add to cart first
        this.addToCart();
        
        // Navigate to checkout
        window.location.href = 'checkout.html';
      },
      
      // Copy field to clipboard
      copyField(text) {
        navigator.clipboard.writeText(text).then(() => {
          if (window.Toastify) {
            Toastify({
              text: "Đã sao chép",
              duration: 2000,
              gravity: "top",
              position: "right",
              backgroundColor: "#10B981"
            }).showToast();
          }
        });
      },
      
      // Update URL hash for tabs
      updateURL(tab) {
        const url = new URL(window.location);
        url.hash = `tab=${tab}`;
        window.history.replaceState(null, '', url);
      },
      
      // Filtered Q&A
      get filteredQA() {
        if (this.qa.filter === 'unanswered') {
          return this.qa.list.filter(item => !item.answer);
        }
        return this.qa.list;
      },
      
      // Submit question
      submitQuestion() {
        if (!this.qa.form.title || !this.qa.form.body) {
          if (window.Toastify) {
            Toastify({
              text: "Vui lòng điền đầy đủ thông tin",
              duration: 3000,
              gravity: "top",
              position: "right",
              backgroundColor: "#FF2D2D"
            }).showToast();
          }
          return;
        }
        
        const newQuestion = {
          id: Date.now(),
          title: this.qa.form.title,
          body: this.qa.form.body,
          answer: null,
          createdAt: new Date().toISOString()
        };
        
        this.qa.list.unshift(newQuestion);
        this.qa.form = { title: '', body: '' };
        
        if (window.Toastify) {
          Toastify({
            text: "Câu hỏi đã được gửi",
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#10B981"
          }).showToast();
        }
      },
      
      // Sorted reviews
      get sortedReviews() {
        const sorted = [...this.reviews.list];
        if (this.reviews.sort === 'newest') {
          return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
        return sorted.sort((a, b) => b.rating - a.rating);
      },
      
      // Submit review
      submitReview() {
        if (!this.reviewForm.rating || !this.reviewForm.content) {
          if (window.Toastify) {
            Toastify({
              text: "Vui lòng chọn đánh giá và nhập nội dung",
              duration: 3000,
              gravity: "top",
              position: "right",
              backgroundColor: "#FF2D2D"
            }).showToast();
          }
          return;
        }
        
        if (this.reviewForm.content.length < 100) {
          if (window.Toastify) {
            Toastify({
              text: "Nội dung đánh giá phải có ít nhất 100 ký tự",
              duration: 3000,
              gravity: "top",
              position: "right",
              backgroundColor: "#FF2D2D"
            }).showToast();
          }
          return;
        }
        
        const newReview = {
          id: Date.now(),
          author: "Khách hàng",
          rating: this.reviewForm.rating,
          content: this.reviewForm.content,
          createdAt: new Date().toISOString()
        };
        
        this.reviews.list.unshift(newReview);
        this.reviewForm = { rating: 0, content: '' };
        
        // Update average rating
        const totalRating = this.reviews.list.reduce((sum, review) => sum + review.rating, 0);
        this.reviews.avg = (totalRating / this.reviews.list.length).toFixed(1);
        
        if (window.Toastify) {
          Toastify({
            text: "Đánh giá đã được gửi",
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#10B981"
          }).showToast();
        }
      }
    }));
    
    // Account Delivery Component
    Alpine.data('accountDelivery', () => ({
      show: false,
      reveal: { show: false, left: 15, timer: null },
      accountInfo: {
        username: "valorant_user_123",
        password: "SecurePass456!",
        email: "abc***@mail.com"
      },
      
      init() {
        // Listen for show delivery event
        this.$el.addEventListener('show-delivery', () => {
          this.show = true;
        });
      },
      
      close() {
        this.show = false;
        this.hideReveal();
      },
      
      revealOnce() {
        if (this.reveal.show) return;
        this.reveal.show = true;
        this.reveal.left = 15;
        this.reveal.timer = setInterval(() => {
          this.reveal.left--;
          if (this.reveal.left <= 0) {
            this.hideReveal();
          }
        }, 1000);
      },
      
      hideReveal() {
        clearInterval(this.reveal.timer);
        this.reveal.timer = null;
        this.reveal.show = false;
        this.reveal.left = 15;
      },
      
      copyField(text) {
        navigator.clipboard.writeText(text).then(() => {
          if (window.Toastify) {
            Toastify({
              text: "Đã sao chép",
              duration: 2000,
              gravity: "top",
              position: "right",
              backgroundColor: "#10B981"
            }).showToast();
          }
        });
      },
      
      copyAll() {
        const text = `Username: ${this.accountInfo.username}\nPassword: ${this.accountInfo.password}\nEmail: ${this.accountInfo.email}`;
        this.copyField(text);
      }
    }));
    
    // Checkout Component
    Alpine.data('checkoutState', () => ({
      // Cart data
      cart: [],
      
      // Coupon data
      couponInput: '',
      appliedCoupon: null,
      couponError: '',
      
      // Buyer information
      buyer: {
        email: '',
        note: '',
        agree: false
      },
      
      // Payment data
      payment: {
        method: 'qr',
        card: {
          number: '',
          name: '',
          exp: '',
          cvv: ''
        },
        walletBalance: 5000000 // Mock wallet balance
      },
      
      // Stepper
      currentStep: 1,
      steps: [1, 2, 3],
      
      // Totals
      totals: {
        subtotal: 0,
        discount: 0,
        fee: 0,
        grand: 0
      },
      
      // Processing state
      isProcessing: false,
      qrModalOpen: false,
      qrTimer: 10,
      
      // Errors
      errors: {},
      
      // Mock coupons data
      coupons: [
        {
          code: 'WELCOME10',
          type: 'percent',
          value: 10,
          minVND: 100000,
          startsAt: '2025-01-01T00:00:00Z',
          expiresAt: '2025-12-31T23:59:59Z',
          used: 0,
          limit: 1000,
          scope: 'all'
        },
        {
          code: 'SAVE50K',
          type: 'amount',
          value: 50000,
          minVND: 200000,
          startsAt: '2025-01-01T00:00:00Z',
          expiresAt: '2025-12-31T23:59:59Z',
          used: 0,
          limit: 500,
          scope: 'all'
        }
      ],
      
      init() {
        this.loadCart();
        this.loadBuyerInfo();
        this.recalculateTotals();
        
        // Initialize QR timer
        this.startQRTimer();
      },
      
      loadCart() {
        // Load cart from localStorage or use mock data
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          this.cart = JSON.parse(savedCart);
        } else {
          // Mock cart data
          this.cart = [
            {
              id: 'steam-001',
              title: 'Steam Prime - CS2 Master Guardian',
              priceVND: 189000,
              qty: 1,
              image: '/assets/img/cat-steam.jpg',
              status: 'in-stock'
            },
            {
              id: 'riot-001',
              title: 'Valorant - Radiant | 67 Skin Bundle',
              priceVND: 2590000,
              qty: 1,
              image: '/assets/img/cat-riot.jpg',
              status: 'in-stock'
            }
          ];
        }
      },
      
      loadBuyerInfo() {
        const savedBuyer = localStorage.getItem('buyerInfo');
        if (savedBuyer) {
          this.buyer = { ...this.buyer, ...JSON.parse(savedBuyer) };
        }
      },
      
      saveBuyerInfo() {
        localStorage.setItem('buyerInfo', JSON.stringify(this.buyer));
      },
      
      // Cart methods
      increaseQuantity(index) {
        this.cart[index].qty++;
        this.saveCart();
        this.recalculateTotals();
      },
      
      decreaseQuantity(index) {
        if (this.cart[index].qty > 1) {
          this.cart[index].qty--;
          this.saveCart();
          this.recalculateTotals();
        }
      },
      
      removeItem(index) {
        if (confirm('Xóa sản phẩm này khỏi giỏ hàng?')) {
          this.cart.splice(index, 1);
          this.saveCart();
          this.recalculateTotals();
          
          if (this.cart.length === 0) {
            this.currentStep = 1;
          }
        }
      },
      
      saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
      },
      
      // Coupon methods
      applyCoupon() {
        if (!this.couponInput.trim()) return;
        
        const coupon = this.coupons.find(c => c.code.toUpperCase() === this.couponInput.toUpperCase());
        
        if (!coupon) {
          this.couponError = 'Mã không tồn tại hoặc đã hết hạn';
          this.appliedCoupon = null;
          this.recalculateTotals();
          return;
        }
        
        const now = new Date();
        const startsAt = new Date(coupon.startsAt);
        const expiresAt = new Date(coupon.expiresAt);
        
        if (now < startsAt || now > expiresAt) {
          this.couponError = 'Mã đã hết hạn';
          this.appliedCoupon = null;
          this.recalculateTotals();
          return;
        }
        
        if (this.totals.subtotal < coupon.minVND) {
          this.couponError = `Đơn hàng tối thiểu ${this.formatPrice(coupon.minVND)}`;
          this.appliedCoupon = null;
          this.recalculateTotals();
          return;
        }
        
        if (coupon.used >= coupon.limit) {
          this.couponError = 'Mã đã hết lượt sử dụng';
          this.appliedCoupon = null;
          this.recalculateTotals();
          return;
        }
        
        this.appliedCoupon = coupon;
        this.couponError = '';
        this.couponInput = '';
        this.recalculateTotals();
        
        if (window.Toastify) {
          Toastify({
            text: `Áp dụng mã thành công — bạn được giảm ${this.formatPrice(this.calculateDiscount())}`,
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#10B981"
          }).showToast();
        }
      },
      
      removeCoupon() {
        this.appliedCoupon = null;
        this.couponError = '';
        this.recalculateTotals();
      },
      
      calculateDiscount() {
        if (!this.appliedCoupon) return 0;
        
        if (this.appliedCoupon.type === 'percent') {
          return Math.round(this.totals.subtotal * this.appliedCoupon.value / 100);
        } else {
          return this.appliedCoupon.value;
        }
      },
      
      // Stepper methods
      nextStep() {
        if (this.currentStep === 1) {
          if (!this.validateBuyerInfo()) return;
          this.saveBuyerInfo();
        } else if (this.currentStep === 2) {
          if (!this.validatePaymentMethod()) return;
        }
        
        this.currentStep++;
      },
      
      validateBuyerInfo() {
        this.errors = {};
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!this.buyer.email || !emailRegex.test(this.buyer.email)) {
          this.errors.email = 'Vui lòng nhập email hợp lệ';
        }
        
        // Note length
        if (this.buyer.note && this.buyer.note.length > 300) {
          this.errors.note = 'Ghi chú không được quá 300 ký tự';
        }
        
        // Terms agreement
        if (!this.buyer.agree) {
          this.errors.agree = 'Bạn cần đồng ý trước khi tiếp tục';
        }
        
        return Object.keys(this.errors).length === 0;
      },
      
      validatePaymentMethod() {
        this.errors = {};
        
        if (this.payment.method === 'wallet' && this.payment.walletBalance < this.totals.grand) {
          this.errors.wallet = 'Số dư ví không đủ. Vui lòng nạp thêm để tiếp tục';
          return false;
        }
        
        if (this.payment.method === 'card') {
          // Card number validation
          const cardNumber = this.payment.card.number.replace(/\s/g, '');
          if (!cardNumber || cardNumber.length !== 16 || !/^\d+$/.test(cardNumber)) {
            this.errors.cardNumber = 'Số thẻ phải có 16 chữ số';
          }
          
          // Card name validation
          if (!this.payment.card.name || this.payment.card.name.length < 3) {
            this.errors.cardName = 'Tên chủ thẻ phải có ít nhất 3 ký tự';
          }
          
          // Expiry validation
          const expRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
          if (!this.payment.card.exp || !expRegex.test(this.payment.card.exp)) {
            this.errors.cardExp = 'Ngày hết hạn phải có định dạng MM/YY';
          } else {
            const [month, year] = this.payment.card.exp.split('/');
            const expDate = new Date(2000 + parseInt(year), parseInt(month) - 1);
            const now = new Date();
            if (expDate <= now) {
              this.errors.cardExp = 'Thẻ đã hết hạn';
            }
          }
          
          // CVV validation
          if (!this.payment.card.cvv || this.payment.card.cvv.length !== 3 || !/^\d+$/.test(this.payment.card.cvv)) {
            this.errors.cardCvv = 'CVV phải có 3 chữ số';
          }
        }
        
        return Object.keys(this.errors).length === 0;
      },
      
      // Payment processing
      processPayment() {
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        
        // Simulate payment processing
        setTimeout(() => {
          this.isProcessing = false;
          
          if (this.payment.method === 'qr') {
            this.openQRModal();
          } else {
            this.completePayment();
          }
        }, 800);
      },
      
      openQRModal() {
        this.qrModalOpen = true;
        this.qrTimer = 10;
        this.startQRTimer();
      },
      
      closeQRModal() {
        this.qrModalOpen = false;
        this.stopQRTimer();
      },
      
      confirmQRPayment() {
        this.closeQRModal();
        this.completePayment();
      },
      
      completePayment() {
        // Generate order ID
        const orderId = `ORD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.random().toString(36).substr(2,5).toUpperCase()}`;
        
        // Save order to localStorage
        const order = {
          id: orderId,
          items: this.cart,
          buyer: this.buyer,
          payment: this.payment,
          totals: this.totals,
          appliedCoupon: this.appliedCoupon,
          createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('currentOrder', JSON.stringify(order));
        
        // Clear cart
        localStorage.removeItem('cart');
        
        // Redirect to success page
        window.location.href = 'success.html';
      },
      
      startQRTimer() {
        this.qrTimerInterval = setInterval(() => {
          this.qrTimer--;
          if (this.qrTimer <= 0) {
            this.closeQRModal();
          }
        }, 60000); // 1 minute intervals
      },
      
      stopQRTimer() {
        if (this.qrTimerInterval) {
          clearInterval(this.qrTimerInterval);
          this.qrTimerInterval = null;
        }
      },
      
      // Utility methods
      recalculateTotals() {
        this.totals.subtotal = this.cart.reduce((sum, item) => sum + (item.priceVND * item.qty), 0);
        this.totals.discount = this.calculateDiscount();
        this.totals.fee = 0;
        this.totals.grand = Math.max(this.totals.subtotal - this.totals.discount + this.totals.fee, 0);
      },
      
      formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(price || 0);
      },
      
      getStepTitle(step) {
        const titles = {
          1: 'Thông tin mua',
          2: 'Thanh toán',
          3: 'Xác nhận'
        };
        return titles[step] || '';
      },
      
      getPaymentMethodName() {
        const methods = {
          qr: 'QR Code',
          wallet: 'Ví nội bộ',
          card: 'Thẻ tín dụng/ghi nợ'
        };
        return methods[this.payment.method] || '';
      },
      
      getPaymentButtonText() {
        const texts = {
          qr: 'Thanh toán (QR)',
          wallet: 'Thanh toán bằng Ví',
          card: 'Thanh toán bằng Thẻ'
        };
        return texts[this.payment.method] || 'Thanh toán';
      },
      
      scrollToStep() {
        const stepperElement = document.querySelector('[x-show="cart.length > 0"]');
        if (stepperElement) {
          stepperElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }));
    
    // Related Products Component
    Alpine.data('relatedProducts', () => ({
      relatedProducts: [],
      
      init() {
        this.loadRelatedProducts();
        this.$nextTick(() => {
          this.initRelatedSwiper();
        });
      },
      
      loadRelatedProducts() {
        // Mock related products data
        this.relatedProducts = [
          {
            id: 'riot-val-002',
            name: 'Valorant - Immortal | 50+ Skins',
            price: 1890000,
            oldPrice: 2290000,
            rating: 4.8,
            sold: 156,
            image: '/assets/img/cat-riot.jpg'
          },
          {
            id: 'riot-val-003',
            name: 'Valorant - Radiant | Full Agent',
            price: 3200000,
            rating: 4.9,
            sold: 89,
            image: '/assets/img/cat-riot.jpg'
          },
          {
            id: 'steam-cs-001',
            name: 'CS2 Prime - Global Elite',
            price: 450000,
            rating: 4.7,
            sold: 234,
            image: '/assets/img/cat-steam.jpg'
          },
          {
            id: 'epic-fort-001',
            name: 'Fortnite - 200+ Skins',
            price: 320000,
            rating: 4.6,
            sold: 178,
            image: '/assets/img/cat-epic.jpg'
          }
        ];
      },
      
      initRelatedSwiper() {
        if (window.Swiper) {
          new Swiper('.related-swiper', {
            slidesPerView: 1,
            spaceBetween: 16,
            navigation: {
              nextEl: '.swiper-button-next',
              prevEl: '.swiper-button-prev',
            },
            breakpoints: {
              640: {
                slidesPerView: 2,
                spaceBetween: 20
              },
              1024: {
                slidesPerView: 3,
                spaceBetween: 24
              }
            }
          });
        }
      },
      
      formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(price || 0);
      },
      
      addToCart(product) {
        // Dispatch cart event
        this.$dispatch('cart:added', { product: product });
        
        // Show toast
        if (window.Toastify) {
          Toastify({
            text: "Đã thêm vào giỏ hàng",
            duration: 3000,
            gravity: "top",
            position: "right",
            backgroundColor: "#FF2D2D"
          }).showToast();
        }
      }
    }));
    
    // Tabs Component
    Alpine.data('tabs', () => ({
      activeTab: 'desc',
      
      initTabs() {
        // Check URL hash for tab
        const hash = window.location.hash;
        if (hash) {
          const tab = hash.replace('#tab=', '');
          if (['desc', 'policy', 'qa', 'reviews'].includes(tab)) {
            this.activeTab = tab;
          }
        }
      },
      
      updateURL(tab) {
        const url = new URL(window.location);
        url.hash = `tab=${tab}`;
        window.history.replaceState(null, '', url);
      }
    }));
    
    // Success Page Component
    Alpine.data('successState', () => ({
      order: null,
      deliveryModalOpen: false,
      reveal: { show: false, left: 15, timer: null },
      accountInfo: {
        username: "valorant_user_123",
        password: "SecurePass456!",
        email: "abc***@mail.com"
      },
      
      init() {
        this.loadOrder();
      },
      
      loadOrder() {
        const savedOrder = localStorage.getItem('currentOrder');
        if (savedOrder) {
          this.order = JSON.parse(savedOrder);
        } else {
          // Redirect to checkout if no order
          window.location.href = 'checkout.html';
        }
      },
      
      formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
          style: 'currency',
          currency: 'VND'
        }).format(price || 0);
      },
      
      formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('vi-VN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      },
      
      getPaymentMethodName(method) {
        const methods = {
          qr: 'QR Code',
          wallet: 'Ví nội bộ',
          card: 'Thẻ tín dụng/ghi nợ'
        };
        return methods[method] || '';
      },
      
      showAccountDelivery() {
        this.deliveryModalOpen = true;
      },
      
      closeDeliveryModal() {
        this.deliveryModalOpen = false;
        this.hideReveal();
      },
      
      revealOnce() {
        if (this.reveal.show) return;
        this.reveal.show = true;
        this.reveal.left = 15;
        this.reveal.timer = setInterval(() => {
          this.reveal.left--;
          if (this.reveal.left <= 0) {
            this.hideReveal();
          }
        }, 1000);
      },
      
      hideReveal() {
        clearInterval(this.reveal.timer);
        this.reveal.timer = null;
        this.reveal.show = false;
        this.reveal.left = 15;
      },
      
      copyField(text) {
        navigator.clipboard.writeText(text).then(() => {
          if (window.Toastify) {
            Toastify({
              text: "Đã sao chép",
              duration: 2000,
              gravity: "top",
              position: "right",
              backgroundColor: "#10B981"
            }).showToast();
          }
        });
      },
      
      copyAll() {
        const text = `Username: ${this.accountInfo.username}\nPassword: ${this.accountInfo.password}\nEmail: ${this.accountInfo.email}`;
        this.copyField(text);
      },
      
      printInvoice() {
        // Create a simple invoice for printing
        const printWindow = window.open('', '_blank');
        const invoiceHTML = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Hóa đơn - ${this.order?.id}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .order-info { margin-bottom: 20px; }
              .items { margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .total { font-weight: bold; font-size: 18px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>DarkMarket.gg</h1>
              <h2>Hóa đơn thanh toán</h2>
            </div>
            
            <div class="order-info">
              <p><strong>Mã đơn hàng:</strong> ${this.order?.id}</p>
              <p><strong>Ngày:</strong> ${this.formatDate(this.order?.createdAt)}</p>
              <p><strong>Email:</strong> ${this.order?.buyer?.email}</p>
            </div>
            
            <div class="items">
              <h3>Sản phẩm</h3>
              <table>
                <tr>
                  <th>Tên sản phẩm</th>
                  <th>Số lượng</th>
                  <th>Đơn giá</th>
                  <th>Thành tiền</th>
                </tr>
                ${this.order?.items?.map(item => `
                  <tr>
                    <td>${item.title}</td>
                    <td>${item.qty}</td>
                    <td>${this.formatPrice(item.priceVND)}</td>
                    <td>${this.formatPrice(item.priceVND * item.qty)}</td>
                  </tr>
                `).join('') || ''}
              </table>
            </div>
            
            <div class="total">
              <p><strong>Tổng cộng: ${this.formatPrice(this.order?.totals?.grand)}</strong></p>
            </div>
          </body>
          </html>
        `;
        
        printWindow.document.write(invoiceHTML);
        printWindow.document.close();
        printWindow.print();
      }
    }));
    
    // Orders Page Component
    Alpine.data('ordersState', () => ({
      all: [],
      filtered: [],
      isLoading: false,
      search: '',
      status: 'all',
      sort: 'newest',

      init() {
        this.loadOrders();
        this.debouncedFilter = this.debounce(() => this.applyFilters(), 250);
      },

      loadOrders() {
        this.isLoading = true;
        setTimeout(() => {
          const saved = JSON.parse(localStorage.getItem('orders') || '[]');
          if (saved.length > 0) {
            this.all = saved;
          } else {
            this.all = [
              {
                id: 'ORD-20251008-00023',
                status: 'paid',
                createdAt: new Date().toISOString(),
                totals: { grand: 1299000 },
                items: [
                  { id: 'riot-val-001', title: 'Valorant Kim Cương', qty: 1, priceVND: 1299000, image: 'assets/img/cat-riot.jpg' }
                ]
              },
              {
                id: 'ORD-20251001-00007',
                status: 'pending',
                createdAt: new Date(Date.now() - 3*24*60*60*1000).toISOString(),
                totals: { grand: 450000 },
                items: [
                  { id: 'steam-cs-001', title: 'CS2 Prime - Global Elite', qty: 1, priceVND: 450000, image: 'assets/img/cat-steam.jpg' }
                ]
              }
            ];
          }
          this.applyFilters();
          this.isLoading = false;
        }, 200);
      },

      applyFilters() {
        let list = [...this.all];
        if (this.status !== 'all') list = list.filter(o => o.status === this.status);
        if (this.search) {
          const q = this.search.toLowerCase();
          list = list.filter(o => o.id.toLowerCase().includes(q) || o.items.some(i => i.title.toLowerCase().includes(q)));
        }
        list.sort((a,b) => {
          if (this.sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
          if (this.sort === 'amount_desc') return (b.totals?.grand||0) - (a.totals?.grand||0);
          if (this.sort === 'amount_asc') return (a.totals?.grand||0) - (b.totals?.grand||0);
          return 0;
        });
        this.filtered = list;
      },

      statusLabel(s) {
        return s === 'paid' ? 'Đã thanh toán' : s === 'pending' ? 'Đang xử lý' : 'Đã hoàn tiền';
      },

      formatPrice(n) {
        return new Intl.NumberFormat('vi-VN',{ style:'currency', currency:'VND' }).format(n||0);
      },

      formatDate(d) {
        return new Date(d).toLocaleString('vi-VN', { hour12: false });
      },

      openDelivery(order) {
        localStorage.setItem('currentOrder', JSON.stringify(order));
        window.location.href = 'success.html';
      },

      printInvoice(order) {
        const w = window.open('', '_blank');
        w.document.write(`<pre>${JSON.stringify(order, null, 2)}</pre>`);
        w.document.close();
        w.print();
      }
    }));
  });

  window.addEventListener('DOMContentLoaded', () => {
    initComponents();
    initPage();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    initTippy();
    initAOS();
    setupMobileSnap();
    setupFeaturedCarousel();
    window.addEventListener('resize', () => {
      // Debounce simple: run after resize settles
      clearTimeout(window.__snapTimer);
      window.__snapTimer = setTimeout(setupMobileSnap, 150);
    });
  });
})();