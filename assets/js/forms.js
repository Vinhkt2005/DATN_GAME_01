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

  window.addEventListener('DOMContentLoaded', () => {
    attachNewsletter();
    attachAuthForms();
  });
})();