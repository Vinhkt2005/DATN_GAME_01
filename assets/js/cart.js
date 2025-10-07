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
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-2xl object-cover"/>
            <div class="flex-1">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <p class="text-sm font-semibold">${item.name}</p>
                  <p class="text-xs text-brand-gray">${uiHelpers.formatPrice(item.price)}</p>
                </div>
                <button class="text-xs text-brand-gray hover:text-brand-red" data-remove="${item.id}">Xóa</button>
              </div>
              <div class="flex items-center gap-3 mt-3">
                <button class="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center" data-qty="-1" data-id="${item.id}">-</button>
                <span class="text-sm">${item.quantity}</span>
                <button class="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center" data-qty="1" data-id="${item.id}">+</button>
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
    lucide.createIcons();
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
        const product = window.mockData.featuredProducts.find(item => item.id === productId) || window.mockData.flashSale.products.find(item => item.id === productId);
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

    document.addEventListener('keyup', event => {
      if (event.key === 'Escape') closeCart();
    });

    document.addEventListener('components:ready', () => {
      render();
    });
  }

  function openCart() {
    document.getElementById('mini-cart').classList.remove('translate-x-full');
    document.getElementById('mini-cart-overlay').classList.remove('hidden');
  }

  function closeCart() {
    document.getElementById('mini-cart').classList.add('translate-x-full');
    document.getElementById('mini-cart-overlay').classList.add('hidden');
  }

  window.cartState = state;
  window.openCart = openCart;
  window.closeCart = closeCart;

  window.addEventListener('DOMContentLoaded', () => {
    render();
    attachEvents();
  });
})();