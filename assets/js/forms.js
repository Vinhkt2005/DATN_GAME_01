(function () {
  function validateEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
  }

  function attachNewsletter() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const email = new FormData(form).get('email');
      if (!validateEmail(email)) {
        showToast('Email không hợp lệ, vui lòng kiểm tra lại.', 'error');
        return;
      }
      showToast('Đăng ký nhận tin thành công! Hãy kiểm tra hộp thư.', 'success');
      form.reset();
    });
  }

  function attachAuthForms() {
    document.querySelectorAll('[data-auth-form]').forEach(form => {
      form.addEventListener('submit', event => {
        event.preventDefault();
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');
        if (!validateEmail(email)) {
          showToast('Email không đúng định dạng.', 'error');
          return;
        }
        if (!password || password.length < 6) {
          showToast('Mật khẩu cần ít nhất 6 ký tự.', 'error');
          return;
        }
        showToast('Đăng nhập thành công! Chuyển hướng...', 'success');
      });
    });
  }

  function attachPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
      btn.addEventListener('click', () => {
        const selector = btn.getAttribute('data-toggle-password');
        if (!selector) return;
        const input = document.querySelector(selector);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        const icon = btn.querySelector('i');
        if (icon) icon.classList.toggle('text-brand-red');
      });
    });
  }

  function attachChangePasswordForm() {
    const form = document.querySelector('[data-change-password]');
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const newPassword = String(data.get('newPassword') || '');
      const confirmPassword = String(data.get('confirmPassword') || '');
      if (newPassword.length < 6) { showToast('Mật khẩu mới tối thiểu 6 ký tự.', 'error'); return; }
      if (newPassword !== confirmPassword) { showToast('Xác nhận mật khẩu không khớp.', 'error'); return; }
      showToast('Đổi mật khẩu thành công (mô phỏng).', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 800);
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    attachNewsletter();
    attachAuthForms();
    attachPasswordToggles();
    attachChangePasswordForm();
  });
})();