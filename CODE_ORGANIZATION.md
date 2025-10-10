# 📁 CODE ORGANIZATION - DARKMARKET.GG

## 🎯 **Tổng quan**
Dự án đã được tổ chức lại để tách biệt rõ ràng giữa HTML markup và JavaScript logic, đảm bảo code dễ quản lý và bảo trì.

## 📂 **Cấu trúc thư mục**

```
DATN_GAME_01/
├── assets/
│   ├── css/
│   │   └── custom.css
│   ├── js/
│   │   ├── app.js          # ⭐ TẤT CẢ JAVASCRIPT LOGIC
│   │   ├── components.js   # Header/Footer components
│   │   ├── forms.js        # Form utilities
│   │   └── cart.js         # Cart functionality
│   └── img/
├── client/                 # 🌐 CLIENT-SIDE PAGES
│   ├── login.html          # ✅ Clean HTML only
│   ├── register.html       # ✅ Clean HTML only
│   ├── forgot-password.html # ✅ Clean HTML only
│   ├── verify-otp.html     # ✅ Clean HTML only
│   ├── new-password.html   # ✅ Clean HTML only
│   ├── category.html       # ✅ Clean HTML only
│   ├── index.html          # ✅ Clean HTML only
│   └── ...other pages
└── admin/                  # 🔧 ADMIN PAGES
    └── ...admin pages
```

## 🔧 **JavaScript Functions trong app.js**

### **Authentication Pages:**
- `window.initLoginPage()` - Login functionality
- `window.initRegisterPage()` - Registration functionality  
- `window.initForgotPasswordPage()` - Forgot password
- `window.initVerifyOTPPage()` - OTP verification
- `window.initNewPasswordPage()` - New password setup

### **Category Page:**
- `window.categoryPage()` - Category filtering & search

### **Existing Functions:**
- `window.catalogPage()` - Product catalog
- `window.productPage()` - Product details
- `window.cartPage()` - Shopping cart
- `window.checkoutPage()` - Checkout process
- `window.orderPage()` - Order management
- `window.profilePage()` - User profile
- `window.adminPage()` - Admin dashboard

## ✅ **Lợi ích của cấu trúc mới**

### **1. Separation of Concerns**
- **HTML**: Chỉ chứa markup và structure
- **JavaScript**: Tất cả logic được tập trung trong `app.js`
- **CSS**: Styling riêng biệt trong `custom.css`

### **2. Code Reusability**
- Functions có thể được sử dụng lại
- Logic tập trung, dễ maintain
- Consistent behavior across pages

### **3. Performance**
- **Caching**: JS file được browser cache
- **Parallel Loading**: HTML và JS load song song
- **Minification**: Có thể minify JS riêng biệt

### **4. Development Experience**
- **IDE Support**: Better syntax highlighting
- **Debugging**: Dễ debug JavaScript
- **Version Control**: Track changes rõ ràng
- **Code Review**: Review JS logic tập trung

### **5. Team Collaboration**
- **Frontend/Backend**: Làm việc độc lập
- **Code Review**: Review từng phần riêng biệt
- **Testing**: Unit test JS functions dễ dàng

## 🚀 **Cách sử dụng**

### **Trong HTML files:**
```html
<!-- Chỉ cần import app.js -->
<script defer src="../assets/js/app.js"></script>

<!-- Và gọi function tương ứng -->
<script>
  if (window.initLoginPage) {
    window.initLoginPage();
  }
</script>
```

### **Trong app.js:**
```javascript
// Mỗi page có function riêng
window.initLoginPage = function() {
  // Login logic here
};

window.initRegisterPage = function() {
  // Registration logic here
};
```

## 📋 **Checklist hoàn thành**

- ✅ **login.html** - JavaScript tách ra app.js
- ✅ **register.html** - JavaScript tách ra app.js  
- ✅ **forgot-password.html** - JavaScript tách ra app.js
- ✅ **verify-otp.html** - JavaScript tách ra app.js
- ✅ **new-password.html** - JavaScript tách ra app.js
- ✅ **category.html** - JavaScript tách ra app.js
- ✅ **Tất cả pages** - Chỉ còn Tailwind config inline

## 🎯 **Kết quả**

- **Clean HTML**: Không còn JavaScript logic inline
- **Centralized JS**: Tất cả logic trong `app.js`
- **Maintainable**: Dễ bảo trì và mở rộng
- **Scalable**: Có thể thêm pages mới dễ dàng
- **Professional**: Code structure chuyên nghiệp

## 🔄 **Quy trình thêm page mới**

1. **Tạo HTML file** - Chỉ markup, không JS logic
2. **Thêm function vào app.js** - `window.initNewPage()`
3. **Gọi function trong HTML** - `<script>window.initNewPage()</script>`
4. **Test functionality** - Đảm bảo hoạt động đúng

---

**📝 Lưu ý**: Cấu trúc này đảm bảo code dễ đọc, dễ maintain và có thể scale tốt khi dự án phát triển.
