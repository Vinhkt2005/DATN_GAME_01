(function () {
  const currencyFormatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  });

  window.uiHelpers = {
    formatPrice(value) {
      return currencyFormatter.format(value);
    },
    renderStars(rating) {
      const max = 5;
      const full = Math.floor(rating);
      const half = rating - full >= 0.5;
      return Array.from({ length: max }).map((_, idx) => {
        if (idx < full) {
          return '<i class="text-brand-red" data-lucide="star"></i>';
        }
        if (idx === full && half) {
          return '<i class="text-brand-red" data-lucide="star-half"></i>';
        }
        return '<i class="text-brand-gray" data-lucide="star"></i>';
      }).join('');
    }
  };

  function getBasePath() {
    try {
      const p = (window.location && window.location.pathname) || '';
      console.log('Current path:', p);
      
      // Check if we're in client or admin folder
      const isInClient = p.includes('/client/');
      const isInAdmin = p.includes('/admin/');
      
      let base = '';
      if (isInClient || isInAdmin) {
        base = '../';
      }
      
      console.log('Is in client:', isInClient);
      console.log('Is in admin:', isInAdmin);
      console.log('Base path:', base);
      
      return base;
    } catch (e) { 
      console.error('Error calculating base path:', e);
      return ''; 
    }
  }

  function buildHeader() {
    const base = getBasePath();
    return `
      <a href="#main-content" class="visually-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black">Bỏ qua đến nội dung</a>
            <header id="site-header" class="fixed top-0 inset-x-0 z-40 bg-brand-bg/95 backdrop-blur border-b border-white/5">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-6">
          <a href="${base}client/index.html" class="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black">
            <span class="w-[44px] h-[44px] rounded-3xl bg-gradient-to-br from-brand-red to-brand-white flex items-center justify-center shadow-glow">
              <i data-lucide="flame" class="text-xl"></i>
            </span>
            <div>
              <p class="text-lg font-bold tracking-tight">DarkMarket.gg</p>
              <p class="text-xs text-brand-gray uppercase">Game Account Hub</p>
            </div>
          </a>
          <nav class="hidden lg:flex items-center gap-6 text-sm">
            ${[
              { href: `${base}client/index.html`, label: 'Trang chủ' },
              { href: `${base}client/category.html`, label: 'Danh mục' },
              { href: `${base}client/topup.html`, label: 'Nạp tiền' },
              { href: `${base}client/category.html#promos`, label: 'Khuyến mãi' },
              { href: `${base}client/support.html`, label: 'Hỗ trợ' }
            ].map(link => `<a class=\"hover:text-brand-red transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black\" href=\"${link.href}\">${link.label}</a>`).join('')}
          </nav>
          <div class="flex items-center gap-4">
            <div class="hidden md:block w-64" x-data="searchBox()" x-init="init()" @keydown.escape.stop.prevent="closeList" @click.outside="closeList">
              <div class="relative">
                <label for="header-search" class="sr-only">Tìm kiếm tài khoản</label>
                <input
                  id="header-search"
                  x-ref="input"
                  x-model="keyword"
                  @input="handleInput"
                  @focus="openList"
                  @keydown.down.prevent="highlightNext"
                  @keydown.up.prevent="highlightPrev"
                  @keydown.enter.prevent="confirmSelection"
                  type="text"
                  placeholder="Tìm kiếm tài khoản..."
                  class="w-full bg-brand-surface/70 border border-white/5 rounded-2xl px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                  role="combobox"
                  :aria-expanded="isOpen"
                  aria-haspopup="listbox"
                  aria-autocomplete="list"
                  aria-controls="header-search-suggestions"
                  :aria-activedescendant="activeDescendant"
                />
                <i data-lucide="search" class="w-4 h-4 text-brand-gray absolute right-4 top-1/2 -translate-y-1/2"></i>
              </div>
              <template x-if="isOpen">
                <div
                  id="header-search-suggestions"
                  role="listbox"
                  class="absolute mt-2 w-full rounded-2xl border border-white/5 bg-brand-surface/95 backdrop-blur shadow-lg overflow-hidden z-20"
                  aria-live="polite"
                >
                  <template x-if="showingRecent">
                    <div class="px-4 py-2 text-xs text-brand-gray">Tìm gần đây</div>
                  </template>
                  <template x-for="(item, index) in suggestions" :key="item.id">
                    <a
                      href="${base}client/category.html"
                      role="option"
                      :id="'header-suggestion-' + item.id"
                      :aria-selected="highlightedIndex === index"
                      class="block px-4 py-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                      :class="highlightedIndex === index ? 'bg-white/10 text-brand-white' : 'hover:bg-white/5'"
                      @mouseenter="setHighlight(index)"
                      @mousemove="setHighlight(index)"
                    >
                      <p class="font-medium" x-text="item.name"></p>
                      <p class="text-xs text-brand-gray" x-text="formatPrice(item.price)"></p>
                    </a>
                  </template>
                </div>
              </template>
            </div>
            <button id="open-cart" class="relative w-[44px] h-[44px] rounded-3xl bg-brand-surface border border-white/5 flex items-center justify-center hover:scale-105 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-haspopup="dialog" aria-controls="mini-cart" aria-expanded="false">
              <i data-lucide="shopping-cart"></i>
              <span id="cart-count" class="absolute -top-1 -right-1 bg-brand-red text-white text-xs w-5 h-5 rounded-full flex items-center justify-center" aria-live="polite">0</span>
            </button>
            <a href="${base}client/login.html" class="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black text-sm font-semibold shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black">
              <i data-lucide="user"></i>
              <span>Đăng nhập</span>
            </a>
            <button class="lg:hidden w-[44px] h-[44px] rounded-3xl bg-brand-surface border border-white/5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" data-mobile-toggle aria-expanded="false" aria-controls="mobile-menu">
              <i data-lucide="menu"></i>
            </button>
          </div>
        </div>
        <div class="lg:hidden hidden" id="mobile-menu">
          <nav class="px-6 pb-6 space-y-2 text-sm">
            ${[
              { href: `${base}client/index.html`, label: 'Trang chủ' },
              { href: `${base}client/category.html`, label: 'Danh mục' },
              { href: `${base}client/topup.html`, label: 'Nạp tiền' },
              { href: `${base}client/category.html#promos`, label: 'Khuyến mãi' },
              { href: `${base}client/support.html`, label: 'Hỗ trợ' }
            ].map(link => `<a class=\"block px-4 py-3 rounded-2xl bg-brand-surface/60 border border-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black\" href=\"${link.href}\">${link.label}</a>`).join('')}
          </nav>
        </div>
      </header>
    `;
  }

  function buildFooter() {
    const base = (typeof window !== 'undefined' && window.location && window.location.pathname && window.location.pathname.includes('/client/')) ? '../' : '';
    return `
      <footer class="border-t border-white/5 bg-brand-surface/80">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-10 md:grid-cols-4">
          <div>
            <h3 class="text-lg font-semibold mb-3">DarkMarket.gg</h3>
            <p class="text-sm text-brand-gray">Nền tảng giao dịch tài khoản game bảo mật đa tầng, tích hợp xác thực hai lớp và hệ thống reveal thông tin một lần.</p>
             <div class="flex items-center gap-3 mt-4">
            <a href="#" class="w-[44px] h-[44px] rounded-full bg-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label="Facebook DarkMarket.gg"><i data-lucide="facebook"></i></a>
            <a href="#" class="w-[44px] h-[44px] rounded-full bg-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label="Instagram DarkMarket.gg"><i data-lucide="instagram"></i></a>
            <a href="#" class="w-[44px] h-[44px] rounded-full bg-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label="YouTube DarkMarket.gg"><i data-lucide="youtube"></i></a>
          </div>
        </div>
          <div>
            <h4 class="text-sm font-semibold uppercase tracking-wide text-brand-gray mb-4">Điều hướng</h4>
            <ul class="space-y-2 text-sm">
              <li><a href="${base}client/policy.html" class="hover:text-brand-red">Chính sách & bảo hành</a></li>
              <li><a href="${base}client/support.html" class="hover:text-brand-red">Trung tâm hỗ trợ</a></li>
              <li><a href="${base}client/orders.html" class="hover:text-brand-red">Đơn hàng</a></li>
              <li><a href="${base}admin/admin.html" class="hover:text-brand-red">Trang quản trị</a></li>
            </ul>
          </div>
          <div>
            <h4 class="text-sm font-semibold uppercase tracking-wide text-brand-gray mb-4">Liên hệ</h4>
            <ul class="space-y-2 text-sm">
              <li>Email: support@darkmarket.gg</li>
              <li>Hotline: 0961 123 456</li>
              <li>Discord: discord.gg/darkmarket</li>
            </ul>
            <div class="mt-4 flex gap-2 opacity-80">
              <img src="${base}assets/img/pay-visa.png" alt="Visa" class="h-8 object-contain" loading="lazy" decoding="async" width="120" height="48"/>
              <img src="${base}assets/img/pay-momo.png" alt="Momo" class="h-8 object-contain" loading="lazy" decoding="async" width="120" height="48"/>
              <img src="${base}assets/img/pay-zalopay.png" alt="ZaloPay" class="h-8 object-contain" loading="lazy" decoding="async" width="120" height="48"/>
          </div>
        </div>
          <div>
            <h4 class="text-sm font-semibold uppercase tracking-wide text-brand-gray mb-4">Newsletter</h4>
            <form id="newsletter-form" class="space-y-3">
              <div class="relative">
                <input type="email" name="email" placeholder="Nhập email của bạn" class="w-full bg-brand-bg border border-white/10 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red" required />
                <i data-lucide="mail" class="w-4 h-4 text-brand-gray absolute right-4 top-1/2 -translate-y-1/2"></i>
              </div>
              <button type="submit" class="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black text-sm font-semibold shadow-glow">Đăng ký</button>
            </form>
          </div>
        </div>
        <div class="border-t border-white/5 py-4 text-center text-xs text-brand-gray">© ${new Date().getFullYear()} DarkMarket.gg — All rights reserved.</div>
      </footer>
    `;
  }

  function buildMiniCart() {
    return `
      <div id="mini-cart" class="fixed inset-y-0 right-0 w-full max-w-md bg-brand-surface border-l border-white/5 shadow-glow translate-x-full transition-transform duration-300 z-50 flex flex-col" role="dialog" aria-modal="true" aria-labelledby="mini-cart-title" aria-hidden="true" tabindex="-1">
        <div class="px-6 py-5 border-b border-white/5 flex items-center justify-between">
          <h3 class="text-lg font-semibold" id="mini-cart-title">Giỏ hàng</h3>
          <button id="close-cart" class="w-[44px] h-[44px] rounded-3xl bg-white/5 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label="Đóng giỏ hàng">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div class="flex-1 overflow-y-auto divide-y divide-white/5" id="mini-cart-items"></div>
        <div class="p-6 border-t border-white/5 space-y-4">
          <div class="flex items-center justify-between text-sm">
            <span class="text-brand-gray">Tạm tính</span>
            <span id="mini-cart-subtotal" class="font-semibold"></span>
          </div>
          <button class="w-full px-4 py-3 rounded-2xl bg-gradient-to-r from-brand-red to-brand-white text-black font-semibold shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" onclick="window.location.href='client/checkout.html'">Thanh toán</button>
        </div>
      </div>
      <div id="mini-cart-overlay" class="fixed inset-0 bg-black/60 hidden z-40" aria-hidden="true" role="presentation"></div>
    `;
  }

  function injectBreadcrumbs(container) {
    const items = container.dataset.trail ? JSON.parse(container.dataset.trail) : [];
    const base = getBasePath();
    container.innerHTML = `
      <nav class="flex items-center text-xs text-brand-gray gap-2">
        <a href="${base}client/index.html" class="hover:text-brand-red">Trang chủ</a>
        ${items.map(item => `<span>/</span><a href="${item.href}" class="hover:text-brand-red">${item.label}</a>`).join('')}
      </nav>
    `;
  }

  window.initComponents = function () {
    document.querySelectorAll('[data-component="header"]').forEach(el => {
      el.innerHTML = buildHeader();
    });
    document.querySelectorAll('[data-component="footer"]').forEach(el => {
      el.innerHTML = buildFooter();
    });
    if (!document.getElementById('mini-cart')) {
      document.body.insertAdjacentHTML('beforeend', buildMiniCart());
    }
    document.querySelectorAll('[data-component="breadcrumbs"]').forEach(injectBreadcrumbs);

    // Debug and fix navigation links
    setTimeout(() => {
      console.log('Initializing navigation...');
      console.log('Current location:', window.location.href);
      console.log('Current pathname:', window.location.pathname);
      
      const headerLinks = document.querySelectorAll('#site-header nav a[href]');
      console.log('Found header links:', headerLinks.length);
      
      headerLinks.forEach((link, index) => {
        const href = link.getAttribute('href');
        console.log(`Header link ${index}:`, href);
        
        // Test if link is clickable
        link.addEventListener('click', (e) => {
          console.log('Header link clicked:', href);
          console.log('Will navigate to:', window.location.origin + '/' + href);
          // Let the browser handle navigation naturally
        });
      });

      const mobileLinks = document.querySelectorAll('#mobile-menu a[href]');
      console.log('Found mobile links:', mobileLinks.length);
      
      mobileLinks.forEach((link, index) => {
        const href = link.getAttribute('href');
        console.log(`Mobile link ${index}:`, href);
        
        link.addEventListener('click', (e) => {
          console.log('Mobile link clicked:', href);
          console.log('Will navigate to:', window.location.origin + '/' + href);
          // Let the browser handle navigation naturally
        });
      });
    }, 100);

    // Adjust body padding to avoid layout shift with fixed header
    const headerEl = document.getElementById('site-header');
    const applyHeaderOffset = () => {
      if (!headerEl) return;
      const h = headerEl.offsetHeight || 0;
      document.body.style.paddingTop = h ? h + 'px' : '';
    };
    applyHeaderOffset();
    window.addEventListener('resize', () => {
      clearTimeout(window.__hdrTimer);
      window.__hdrTimer = setTimeout(applyHeaderOffset, 100);
    });

    const mobileToggle = document.querySelector('[data-mobile-toggle]');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileToggle && mobileMenu) {
      mobileMenu.setAttribute('aria-hidden', 'true');
      mobileToggle.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileToggle.setAttribute('aria-expanded', String(!isHidden));
        mobileMenu.setAttribute('aria-hidden', String(isHidden));
      });
    }
    
    document.dispatchEvent(new CustomEvent('components:ready'));
  };

  // Fallback auto-init: ensure header/footer are mounted even if other scripts fail
  window.addEventListener('DOMContentLoaded', () => {
    try {
      const headerHost = document.querySelector('[data-component="header"]');
      const footerHost = document.querySelector('[data-component="footer"]');
      const notMounted = (el) => !!el && el.children.length === 0;
      if ((notMounted(headerHost) || notMounted(footerHost)) && typeof window.initComponents === 'function') {
        window.initComponents();
      }
    } catch {}
  });
})();