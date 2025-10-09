(function () {
  const STORAGE_KEY = 'darkmarket-cart';

  function loadCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn('Cannot parse cart from storage', err);
      return [];
    }
  }

  function persist(items) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.warn('Cannot write cart to storage', err);
    }
  }

  const state = {
    items: loadCart(),
    addItem(product) {
      const found = this.items.find(item => item.id === product.id);
      if (found) {
        found.quantity += product.quantity || 1;
      } else {
        this.items.push({ ...product, quantity: product.quantity || 1 });
      }
      persist(this.items);
      render();
      showToast(`${product.name} đã được thêm vào giỏ hàng`);
    },
    removeItem(id) {
      this.items = this.items.filter(item => item.id !== id);
      persist(this.items);
      render();
      showToast('Đã xóa sản phẩm khỏi giỏ hàng', 'warning');
    },
    updateQuantity(id, delta) {
      const found = this.items.find(item => item.id === id);
      if (!found) return;
      found.quantity = Math.max(1, found.quantity + delta);
      persist(this.items);
      render();
    },
    subtotal() {
      return this.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
    }
  };

  const focusableSelectors = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocusedElement = null;
  let trapHandler = null;

  function render() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
      const totalQty = state.items.reduce((acc, item) => acc + item.quantity, 0);
      countEl.textContent = totalQty;
    }
    const list = document.getElementById('mini-cart-items');
    if (list) {
      if (!state.items.length) {
        list.innerHTML = '<div class="p-6 text-sm text-brand-gray">Giỏ hàng của bạn đang trống. Hãy khám phá danh mục hấp dẫn!</div>';
      } else {
         list.innerHTML = state.items.map(item => `
          <div class="flex gap-4 p-4">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-2xl object-cover" loading="lazy" decoding="async" width="128" height="128"/>
            <div class="flex-1">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-semibold">${item.name}</p>
                  <p class="text-xs text-brand-gray">${uiHelpers.formatPrice(item.price)}</p>
                </div>
                <button class="text-xs text-brand-gray hover:text-brand-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black" data-remove="${item.id}">Xóa</button>
              </div>
              <div class="flex items-center gap-3 mt-3">
                <button class="w-[44px] h-[44px] rounded-full border border-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black touch-target" data-qty="-1" data-id="${item.id}" aria-label="Giảm số lượng">-</button>
                <span class="text-sm" aria-live="polite">${item.quantity}</span>
                <button class="w-[44px] h-[44px] rounded-full border border-white/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2 focus-visible:ring-offset-black touch-target" data-qty="1" data-id="${item.id}" aria-label="Tăng số lượng">+</button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }
    const subtotalEl = document.getElementById('mini-cart-subtotal');
    if (subtotalEl) {
      subtotalEl.textContent = uiHelpers.formatPrice(state.subtotal());
    }
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    document.dispatchEvent(new CustomEvent('cart:updated'));
  }

  function attachEvents() {
    document.body.addEventListener('click', event => {
      const removeId = event.target.closest('[data-remove]');
      if (removeId) {
        const id = removeId.getAttribute('data-remove');
        state.removeItem(id);
        return;
      }
      const qtyBtn = event.target.closest('[data-qty]');
      if (qtyBtn) {
        const id = qtyBtn.getAttribute('data-id');
        const delta = Number(qtyBtn.getAttribute('data-qty'));
        state.updateQuantity(id, delta);
      }
      const addBtn = event.target.closest('[data-add-to-cart]');
      if (addBtn) {
        const productId = addBtn.getAttribute('data-add-to-cart');
        let product = null;
        // Prefer embedded JSON if provided on the button or its parent card
        const jsonAttr = addBtn.getAttribute('data-product-json') || addBtn.closest('[data-product-json]')?.getAttribute('data-product-json');
        if (jsonAttr) {
          try {
            product = JSON.parse(jsonAttr);
          } catch {}
        }
        // Fallback to mockData lookup if available
        if (!product && window.mockData) {
          const listA = Array.isArray(window.mockData.featuredProducts) ? window.mockData.featuredProducts : [];
          const listB = window.mockData.flashSale && Array.isArray(window.mockData.flashSale.products) ? window.mockData.flashSale.products : [];
          product = listA.find(item => item.id === productId) || listB.find(item => item.id === productId) || null;
        }
        // Fallback to button data-* fields
        if (!product) {
          const name = addBtn.getAttribute('data-name') || 'Sản phẩm';
          const price = Number(addBtn.getAttribute('data-price') || 0);
          const image = addBtn.getAttribute('data-image') || '';
          product = { id: productId, name, price, image, quantity: 1 };
        }
        if (product) {
          state.addItem({ ...product });
        }
      }
      if (event.target.closest('#open-cart')) {
        openCart();
      }
       if (event.target.matches('#close-cart') || event.target.closest('#close-cart')) {
        closeCart();
      }
    });

    const overlay = document.getElementById('mini-cart-overlay');
    if (overlay) {
      overlay.addEventListener('click', closeCart);
    }

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        const drawer = document.getElementById('mini-cart');
        if (drawer && !drawer.classList.contains('translate-x-full')) {
          closeCart();
        }
      }
    });

    document.addEventListener('components:ready', () => {
      render();
    });
  }

  function openCart() {
    const drawer = document.getElementById('mini-cart');
    const overlay = document.getElementById('mini-cart-overlay');
    const trigger = document.getElementById('open-cart');
    if (!drawer || !overlay) return;
    lastFocusedElement = document.activeElement;
    drawer.classList.remove('translate-x-full');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'true');
    }
    trapFocus(drawer);
  }

  function closeCart() {
    const drawer = document.getElementById('mini-cart');
    const overlay = document.getElementById('mini-cart-overlay');
    const trigger = document.getElementById('open-cart');
    if (!drawer || !overlay) return;
    drawer.classList.add('translate-x-full');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (trapHandler) {
      document.removeEventListener('keydown', trapHandler);
      trapHandler = null;
    }
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    } else if (trigger) {
      trigger.focus();
    }
  }

  function trapFocus(container) {
    const focusable = Array.from(container.querySelectorAll(focusableSelectors));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    trapHandler = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCart();
        return;
      }
      if (event.key === 'Tab') {
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', trapHandler);
    first.focus();
  }
  
  window.cartState = state;
  window.openCart = openCart;
  window.closeCart = closeCart;

  window.addEventListener('DOMContentLoaded', () => {
    render();
    attachEvents();
  });
})();