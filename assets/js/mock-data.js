window.mockData = {
  heroSlides: [
    {
      id: 'steam-elite',
      title: 'Tài khoản Steam độc quyền',
      subtitle: 'Hơn 3.000 game AAA, bảo hành trọn đời',
      badge: 'Hot Drop',
      cta: 'Mua ngay',
      image: 'assets/img/hero-steam.jpg'
    },
    {
      id: 'valorant-radiant',
      title: 'Valorant Radiant Account',
      subtitle: 'Full skin bundle + rank Radiant 40 RR',
      badge: 'Limited',
      cta: 'Khám phá',
      image: 'assets/img/hero-valorant.jpg'
    },
    {
      id: 'genshin-limited',
      title: 'Genshin Impact — 5★ đầu game',
      subtitle: 'Raiden Shogun + Nahida + 20.000 Nguyên Thạch',
      badge: 'Flash Sale',
      cta: 'Săn ngay',
      image: 'assets/img/hero-genshin.jpg'
    }
  ],
  categories: [
    { id: 'steam', name: 'Steam', items: 845, image: 'assets/img/cat-steam.jpg' },
    { id: 'riot', name: 'Riot Games', items: 432, image: 'assets/img/cat-riot.jpg' },
    { id: 'garena', name: 'Garena', items: 311, image: 'assets/img/cat-garena.jpg' },
    { id: 'epic', name: 'Epic Games', items: 201, image: 'assets/img/cat-epic.jpg' },
    { id: 'mobile', name: 'Mobile', items: 712, image: 'assets/img/cat-mobile.jpg' },
    { id: 'console', name: 'Console', items: 158, image: 'assets/img/cat-console.jpg' }
  ],
  featuredProducts: [
    {
      id: 'steam-001',
      name: 'Steam Prime — CS2 Master Guardian',
      price: 189000,
      rating: 4.9,
      sold: 1287,
      tags: ['Bảo hành 30 ngày', 'Login Steam Guard'],
      image: 'assets/img/pro-steam-cs.jpg'
    },
    {
      id: 'valo-elite',
      name: 'Valorant — Radiant | 67 Skin Bundle',
      price: 2590000,
      rating: 5,
      sold: 322,
      tags: ['Full Access', 'One-Time Reveal'],
      image: 'assets/img/pro-valorant.jpg'
    },
    {
      id: 'genshin-005',
      name: 'Genshin AR58 | 5★ Diluc, Raiden, Nahida',
      price: 990000,
      rating: 4.8,
      sold: 875,
      tags: ['Asia Server', 'Liên kết email'],
      image: 'assets/img/pro-genshin.jpg'
    },
    {
      id: 'lol-legend',
      name: 'LMHT — Kim Cương II | 120 Trang Phục',
      price: 349000,
      rating: 4.7,
      sold: 1899,
      tags: ['Bảo hành 1 đổi 1', 'Đổi tên free'],
      image: 'assets/img/pro-lol.jpg'
    }
  ],
  flashSale: {
    expiresInHours: 6,
    products: [
      { id: 'pubg-elite', name: 'PUBG — Top 0.01%', price: 129000, discount: 35, image: 'assets/img/pro-pubg.jpg' },
      { id: 'fo4-legend', name: 'FO4 — Top 50 VN', price: 499000, discount: 25, image: 'assets/img/pro-fo4.jpg' },
      { id: 'wildrift-supreme', name: 'Tốc Chiến — Challenger', price: 279000, discount: 42, image: 'assets/img/pro-wr.jpg' }
    ]
  },
  reviews: [
    { id: 1, user: 'Nguyễn Văn Hùng', game: 'Valorant', avatar: 'assets/img/avatar-1.png', rating: 5, comment: 'Tài khoản giao cực nhanh, hỗ trợ tận tình. Có sẵn hướng dẫn đổi pass an toàn.' },
    { id: 2, user: 'Trần Hà Vy', game: 'Genshin Impact', avatar: 'assets/img/avatar-2.png', rating: 5, comment: 'Rất hài lòng, tài khoản trùng quảng cáo. Có mục reveal code 1 lần khá hay.' },
    { id: 3, user: 'Phạm Đình Quân', game: 'Steam', avatar: 'assets/img/avatar-3.png', rating: 4.8, comment: 'Shop uy tín, giá tốt hơn thị trường. Website tối ưu mobile.' }
  ],
  faqs: [
    { question: 'Tài khoản có bảo hành không?', answer: 'Mọi tài khoản đều được bảo hành đổi mới 1-1 trong 7-30 ngày tuỳ danh mục, có ghi rõ trên mô tả sản phẩm.' },
    { question: 'Thanh toán có an toàn?', answer: 'Thanh toán hỗ trợ ví Momo, ZaloPay, ngân hàng nội địa (NAPAS) và thẻ quốc tế, tích hợp qua cổng đối tác VNPAY.' },
    { question: 'Sau bao lâu nhận tài khoản?', answer: 'Ngay sau khi thanh toán thành công, bạn sẽ thấy phần thông tin tài khoản ở mục "Đơn hàng của tôi" kèm tính năng reveal 1 lần.' }
  ],
  orders: [
    {
      code: 'ORD-5821',
      date: '2024-03-21T13:45:00+07:00',
      status: 'completed',
      total: 349000,
      items: [
        { name: 'LMHT — Kim Cương II | 120 Trang Phục', account: 'acc.legend.2045', masked: true }
      ]
    },
    {
      code: 'ORD-5812',
      date: '2024-03-17T19:12:00+07:00',
      status: 'processing',
      total: 2590000,
      items: [
        { name: 'Valorant — Radiant | 67 Skin Bundle', account: 'valo-elite-xa92', masked: true }
      ]
    },
    {
      code: 'ORD-5754',
      date: '2024-03-12T10:00:00+07:00',
      status: 'delivered',
      total: 189000,
      items: [
        { name: 'Steam Prime — CS2 Master Guardian', account: 'steam-elite-2k', masked: false, revealCode: 'VALO-RAD-ONLY-ONCE' }
      ]
    }
  ],
  wallet: {
    balance: 1560000,
    transactions: [
      { type: 'topup', amount: 500000, time: '2024-03-20T20:20:00+07:00', note: 'Nạp ví Momo' },
      { type: 'order', amount: -349000, time: '2024-03-21T13:45:00+07:00', note: 'Mua LMHT — Kim Cương II' },
      { type: 'order', amount: -189000, time: '2024-03-12T10:00:00+07:00', note: 'Mua Steam Prime' }
    ]
  },
  coupons: [
    { code: 'REDHOT10', discount: 10, desc: 'Giảm 10% tối đa 100K cho đơn từ 300K', expires: '2024-04-30T23:59:59+07:00' },
    { code: 'LEVELUP20', discount: 20, desc: 'Giảm 20% tối đa 200K cho khách VIP', expires: '2024-05-15T23:59:59+07:00' }
  ],
  policies: [
    { title: 'Chính sách bảo hành', description: 'Bảo hành đổi mới 1-1 với mọi tài khoản, hướng dẫn đổi thông tin, hỗ trợ 24/7.' },
    { title: 'Điều khoản sử dụng', description: 'Cam kết không sử dụng tài khoản cho hành vi vi phạm pháp luật và điều khoản nhà phát hành.' },
    { title: 'Chính sách hoàn tiền', description: 'Hoàn tiền trong 24h nếu tài khoản không đúng mô tả hoặc lỗi hệ thống thanh toán.' }
  ],
  supportChannels: [
    { type: 'Live Chat', detail: 'Hỗ trợ 24/7', contact: 'support@darkmarket.gg' },
    { type: 'Discord', detail: 'Cộng đồng 18.500 thành viên', contact: 'discord.gg/darkmarket' },
    { type: 'Hotline', detail: '0961 123 456', contact: 'Gọi ngay' }
  ]
};