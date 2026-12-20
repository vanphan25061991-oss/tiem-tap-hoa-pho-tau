// Tiệm Tạp Hoá Phố Tàu — 160 HSK 1–4 Vocabulary Items, Pets, Robots, Licenses & Chinese Number Engine

export const CATEGORIES = [
  { id: 'fruit', hz: '水果', vi: 'Trái cây', icon: 'apple', unlockDay: 1, reqLicense: null },
  { id: 'drink', hz: '饮料', vi: 'Đồ uống', icon: 'water', unlockDay: 1, reqLicense: null },
  { id: 'veg', hz: '蔬菜', vi: 'Rau củ', icon: 'tomato', unlockDay: 3, reqLicense: 'lic1' },
  { id: 'snack', hz: '零食', vi: 'Ăn vặt', icon: 'bread', unlockDay: 4, reqLicense: 'lic2' },
  { id: 'spice', hz: '调料', vi: 'Gia vị', icon: 'soysauce', unlockDay: 5, reqLicense: 'lic3' },
  { id: 'dry', hz: '干货', vi: 'Đồ khô', icon: 'rice', unlockDay: 6, reqLicense: 'lic4' },
  { id: 'daily', hz: '日用品', vi: 'Đồ dùng', icon: 'umbrella', unlockDay: 7, reqLicense: 'lic5' },
  { id: 'stat', hz: '文具', vi: 'VPP', icon: 'pen', unlockDay: 7, reqLicense: 'lic5' },
];

export const ITEMS = [
  // ================= 1. 水果 Trái cây (20) =================
  { id: 'apple', cat: 'fruit', hz: '苹果', py: 'píngguǒ', vi: 'quả táo', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },
  { id: 'watermelon', cat: 'fruit', hz: '西瓜', py: 'xīguā', vi: 'dưa hấu', mw: '个', mwPy: 'gè', cost: 10, price: 18, cold: false },
  { id: 'banana', cat: 'fruit', hz: '香蕉', py: 'xiāngjiāo', vi: 'quả chuối', mw: '根', mwPy: 'gēn', cost: 2, price: 5, cold: false },
  { id: 'orange', cat: 'fruit', hz: '橙子', py: 'chéngzi', vi: 'quả cam', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },
  { id: 'strawberry', cat: 'fruit', hz: '草莓', py: 'cǎoméi', vi: 'dâu tây', mw: '盒', mwPy: 'hé', cost: 8, price: 15, cold: false },
  { id: 'grape', cat: 'fruit', hz: '葡萄', py: 'pútao', vi: 'nho', mw: '串', mwPy: 'chuàn', cost: 7, price: 13, cold: false },
  { id: 'peach', cat: 'fruit', hz: '桃子', py: 'táozi', vi: 'quả đào', mw: '个', mwPy: 'gè', cost: 4, price: 8, cold: false },
  { id: 'pear', cat: 'fruit', hz: '梨', py: 'lí', vi: 'quả lê', mw: '个', mwPy: 'gè', cost: 3, price: 7, cold: false },
  { id: 'mango', cat: 'fruit', hz: '芒果', py: 'mángguǒ', vi: 'quả xoài', mw: '个', mwPy: 'gè', cost: 6, price: 12, cold: false },
  { id: 'lemon', cat: 'fruit', hz: '柠檬', py: 'níngméng', vi: 'chanh vàng', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },
  { id: 'pineapple', cat: 'fruit', hz: '菠萝', py: 'bōluó', vi: 'quả dứa (thơm)', mw: '个', mwPy: 'gè', cost: 8, price: 15, cold: false },
  { id: 'cherry', cat: 'fruit', hz: '樱桃', py: 'yīngtáo', vi: 'quả anh đào', mw: '盒', mwPy: 'hé', cost: 11, price: 21, cold: false },
  { id: 'kiwi', cat: 'fruit', hz: '猕猴桃', py: 'míhóutáo', vi: 'quả kiwi', mw: '个', mwPy: 'gè', cost: 5, price: 10, cold: false },
  { id: 'coconut', cat: 'fruit', hz: '椰子', py: 'yēzi', vi: 'quả dừa', mw: '个', mwPy: 'gè', cost: 7, price: 14, cold: false },
  { id: 'lychee', cat: 'fruit', hz: '荔枝', py: 'lìzhī', vi: 'quả vải', mw: '袋', mwPy: 'dài', cost: 8, price: 16, cold: false },
  { id: 'dragonfruit', cat: 'fruit', hz: '火龙果', py: 'huǒlóngguǒ', vi: 'thanh long', mw: '个', mwPy: 'gè', cost: 7, price: 14, cold: false },
  { id: 'pomelo', cat: 'fruit', hz: '柚子', py: 'yòuzi', vi: 'quả bưởi', mw: '个', mwPy: 'gè', cost: 9, price: 17, cold: false },
  { id: 'tangerine', cat: 'fruit', hz: '橘子', py: 'júzi', vi: 'quả quýt', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'blueberry', cat: 'fruit', hz: '蓝莓', py: 'lánméi', vi: 'việt quất', mw: '盒', mwPy: 'hé', cost: 10, price: 19, cold: false },
  { id: 'avocado', cat: 'fruit', hz: '牛油果', py: 'niúyóuguǒ', vi: 'quả bơ', mw: '个', mwPy: 'gè', cost: 9, price: 17, cold: false },

  // ================= 2. 饮料 Đồ uống (20) =================
  { id: 'water', cat: 'drink', hz: '水', py: 'shuǐ', vi: 'nước lọc', mw: '瓶', mwPy: 'píng', cost: 1, price: 3, cold: true },
  { id: 'coffee', cat: 'drink', hz: '咖啡', py: 'kāfēi', vi: 'cà phê', mw: '杯', mwPy: 'bēi', cost: 5, price: 11, cold: true },
  { id: 'milk', cat: 'drink', hz: '牛奶', py: 'niúnǎi', vi: 'sữa bò', mw: '盒', mwPy: 'hé', cost: 4, price: 8, cold: true },
  { id: 'tea', cat: 'drink', hz: '茶', py: 'chá', vi: 'trà (lá)', mw: '盒', mwPy: 'hé', cost: 8, price: 15, cold: false },
  { id: 'juice', cat: 'drink', hz: '果汁', py: 'guǒzhī', vi: 'nước ép trái cây', mw: '瓶', mwPy: 'píng', cost: 4, price: 9, cold: true },
  { id: 'cola', cat: 'drink', hz: '可乐', py: 'kělè', vi: 'nước ngọt cola', mw: '瓶', mwPy: 'píng', cost: 3, price: 7, cold: true },
  { id: 'milktea', cat: 'drink', hz: '奶茶', py: 'nǎichá', vi: 'trà sữa', mw: '杯', mwPy: 'bēi', cost: 6, price: 13, cold: true },
  { id: 'soymilk', cat: 'drink', hz: '豆浆', py: 'dòujiāng', vi: 'sữa đậu nành', mw: '杯', mwPy: 'bēi', cost: 3, price: 7, cold: true },
  { id: 'yogurt', cat: 'drink', hz: '酸奶', py: 'suānnǎi', vi: 'sữa chua uống', mw: '杯', mwPy: 'bēi', cost: 4, price: 9, cold: true },
  { id: 'greentea', cat: 'drink', hz: '绿茶', py: 'lǜchá', vi: 'trà xanh', mw: '瓶', mwPy: 'píng', cost: 3, price: 7, cold: true },
  { id: 'blacktea', cat: 'drink', hz: '红茶', py: 'hóngchá', vi: 'hồng trà', mw: '瓶', mwPy: 'píng', cost: 4, price: 8, cold: true },
  { id: 'soda', cat: 'drink', hz: '汽水', py: 'qìshuǐ', vi: 'nước có ga', mw: '瓶', mwPy: 'píng', cost: 3, price: 7, cold: true },
  { id: 'orangejuice', cat: 'drink', hz: '橙汁', py: 'chéngzhī', vi: 'nước cam ép', mw: '杯', mwPy: 'bēi', cost: 5, price: 11, cold: true },
  { id: 'mineralwater', cat: 'drink', hz: '矿泉水', py: 'kuàngquánshuǐ', vi: 'nước khoáng', mw: '瓶', mwPy: 'píng', cost: 2, price: 5, cold: true },
  { id: 'coconutwater', cat: 'drink', hz: '椰汁', py: 'yēzhī', vi: 'nước dừa hộp', mw: '罐', mwPy: 'guàn', cost: 5, price: 10, cold: true },
  { id: 'lemontea', cat: 'drink', hz: '柠檬茶', py: 'níngméngchá', vi: 'trà chanh', mw: '杯', mwPy: 'bēi', cost: 4, price: 9, cold: true },
  { id: 'herbaltea', cat: 'drink', hz: '凉茶', py: 'liángchá', vi: 'trà thảo mộc', mw: '罐', mwPy: 'guàn', cost: 4, price: 9, cold: true },
  { id: 'hotchoco', cat: 'drink', hz: '热可可', py: 'rèkěkě', vi: 'ca cao nóng', mw: '杯', mwPy: 'bēi', cost: 6, price: 12, cold: false },
  { id: 'beer', cat: 'drink', hz: '啤酒', py: 'píjiǔ', vi: 'bia lon', mw: '罐', mwPy: 'guàn', cost: 5, price: 11, cold: true },
  { id: 'oolong', cat: 'drink', hz: '乌龙茶', py: 'wūlóngchá', vi: 'trà ô long', mw: '瓶', mwPy: 'píng', cost: 5, price: 10, cold: true },

  // ================= 3. 蔬菜 Rau củ (20) =================
  { id: 'tomato', cat: 'veg', hz: '西红柿', py: 'xīhóngshì', vi: 'cà chua', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'cucumber', cat: 'veg', hz: '黄瓜', py: 'huángguā', vi: 'dưa chuột', mw: '根', mwPy: 'gēn', cost: 2, price: 5, cold: false },
  { id: 'potato', cat: 'veg', hz: '土豆', py: 'tǔdòu', vi: 'khoai tây', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'carrot', cat: 'veg', hz: '胡萝卜', py: 'húluóbo', vi: 'cà rốt', mw: '根', mwPy: 'gēn', cost: 2, price: 5, cold: false },
  { id: 'cabbage', cat: 'veg', hz: '白菜', py: 'báicài', vi: 'cải thảo', mw: '棵', mwPy: 'kē', cost: 4, price: 8, cold: false },
  { id: 'corn', cat: 'veg', hz: '玉米', py: 'yùmǐ', vi: 'bắp ngô', mw: '根', mwPy: 'gēn', cost: 3, price: 6, cold: false },
  { id: 'onion', cat: 'veg', hz: '洋葱', py: 'yángcōng', vi: 'hành tây', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'chili', cat: 'veg', hz: '辣椒', py: 'làjiāo', vi: 'quả ớt', mw: '袋', mwPy: 'dài', cost: 3, price: 7, cold: false },
  { id: 'eggplant', cat: 'veg', hz: '茄子', py: 'qiézi', vi: 'cà tím', mw: '根', mwPy: 'gēn', cost: 3, price: 7, cold: false },
  { id: 'pumpkin', cat: 'veg', hz: '南瓜', py: 'nánguā', vi: 'bí đỏ', mw: '个', mwPy: 'gè', cost: 6, price: 12, cold: false },
  { id: 'broccoli', cat: 'veg', hz: '西兰花', py: 'xīlánhuā', vi: 'súp lơ xanh', mw: '棵', mwPy: 'kē', cost: 5, price: 10, cold: false },
  { id: 'spinach', cat: 'veg', hz: '菠菜', py: 'bōcài', vi: 'rau chân vịt', mw: '把', mwPy: 'bǎ', cost: 3, price: 7, cold: false },
  { id: 'lettuce', cat: 'veg', hz: '生菜', py: 'shēngcài', vi: 'rau xà lách', mw: '棵', mwPy: 'kē', cost: 3, price: 7, cold: false },
  { id: 'radish', cat: 'veg', hz: '白萝卜', py: 'báiluóbo', vi: 'củ cải trắng', mw: '根', mwPy: 'gēn', cost: 3, price: 6, cold: false },
  { id: 'sweetpotato', cat: 'veg', hz: '红薯', py: 'hóngshǔ', vi: 'khoai lang', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },
  { id: 'celery', cat: 'veg', hz: '芹菜', py: 'qíncài', vi: 'rau cần tây', mw: '把', mwPy: 'bǎ', cost: 3, price: 7, cold: false },
  { id: 'scallion', cat: 'veg', hz: '葱', py: 'cōng', vi: 'hành lá', mw: '把', mwPy: 'bǎ', cost: 2, price: 4, cold: false },
  { id: 'greenbean', cat: 'veg', hz: '豆角', py: 'dòujiǎo', vi: 'đậu đũa', mw: '把', mwPy: 'bǎ', cost: 4, price: 8, cold: false },
  { id: 'wintermelon', cat: 'veg', hz: '冬瓜', py: 'dōngguā', vi: 'bí đao', mw: '块', mwPy: 'kuài', cost: 4, price: 9, cold: false },
  { id: 'bellpepper', cat: 'veg', hz: '青椒', py: 'qīngjiāo', vi: 'ớt chuông xanh', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },

  // ================= 4. 零食 Ăn vặt (20) =================
  { id: 'bread', cat: 'snack', hz: '面包', py: 'miànbāo', vi: 'bánh mì', mw: '个', mwPy: 'gè', cost: 4, price: 9, cold: false },
  { id: 'biscuit', cat: 'snack', hz: '饼干', py: 'bǐnggān', vi: 'bánh quy', mw: '盒', mwPy: 'hé', cost: 5, price: 10, cold: false },
  { id: 'chocolate', cat: 'snack', hz: '巧克力', py: 'qiǎokèlì', vi: 'sô cô la', mw: '块', mwPy: 'kuài', cost: 6, price: 13, cold: true },
  { id: 'candy', cat: 'snack', hz: '糖果', py: 'tángguǒ', vi: 'kẹo ngọt', mw: '包', mwPy: 'bāo', cost: 3, price: 7, cold: false },
  { id: 'chips', cat: 'snack', hz: '薯片', py: 'shǔpiàn', vi: 'snack khoai tây', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'cake', cat: 'snack', hz: '蛋糕', py: 'dàngāo', vi: 'bánh kem', mw: '块', mwPy: 'kuài', cost: 7, price: 15, cold: true },
  { id: 'icecream', cat: 'snack', hz: '冰淇淋', py: 'bīngqílín', vi: 'kem ốc quế', mw: '个', mwPy: 'gè', cost: 4, price: 9, cold: true },
  { id: 'baozi', cat: 'snack', hz: '包子', py: 'bāozi', vi: 'bánh bao', mw: '个', mwPy: 'gè', cost: 3, price: 6, cold: false },
  { id: 'dumpling', cat: 'snack', hz: '饺子', py: 'jiǎozi', vi: 'sủi cảo', mw: '盒', mwPy: 'hé', cost: 7, price: 14, cold: true },
  { id: 'mooncake', cat: 'snack', hz: '月饼', py: 'yuèbǐng', vi: 'bánh trung thu', mw: '个', mwPy: 'gè', cost: 8, price: 16, cold: false },
  { id: 'popcorn', cat: 'snack', hz: '爆米花', py: 'bàomǐhuā', vi: 'bỏng ngô', mw: '桶', mwPy: 'tǒng', cost: 5, price: 11, cold: false },
  { id: 'pudding', cat: 'snack', hz: '布丁', py: 'bùdīng', vi: 'bánh pudding', mw: '杯', mwPy: 'bēi', cost: 4, price: 9, cold: true },
  { id: 'jelly', cat: 'snack', hz: '果冻', py: 'guǒdòng', vi: 'thạch trái cây', mw: '包', mwPy: 'bāo', cost: 3, price: 7, cold: true },
  { id: 'gum', cat: 'snack', hz: '口香糖', py: 'kǒuxiāngtáng', vi: 'kẹo cao su', mw: '盒', mwPy: 'hé', cost: 3, price: 7, cold: false },
  { id: 'sunflowerseed', cat: 'snack', hz: '瓜子', py: 'guāzǐ', vi: 'hạt hướng dương', mw: '包', mwPy: 'bāo', cost: 4, price: 8, cold: false },
  { id: 'sausage', cat: 'snack', hz: '香肠', py: 'xiāngcháng', vi: 'xúc xích', mw: '根', mwPy: 'gēn', cost: 4, price: 8, cold: true },
  { id: 'zongzi', cat: 'snack', hz: '粽子', py: 'zòngzi', vi: 'bánh ú (tết Đoan Ngọ)', mw: '个', mwPy: 'gè', cost: 5, price: 11, cold: false },
  { id: 'tangyuan', cat: 'snack', hz: '汤圆', py: 'tāngyuán', vi: 'bánh trôi tàu', mw: '袋', mwPy: 'dài', cost: 6, price: 13, cold: true },
  { id: 'sandwich', cat: 'snack', hz: '三明治', py: 'sānmíngzhì', vi: 'bánh sandwich', mw: '个', mwPy: 'gè', cost: 6, price: 12, cold: true },
  { id: 'donut', cat: 'snack', hz: '甜甜圈', py: 'tiántiánquān', vi: 'bánh donut', mw: '个', mwPy: 'gè', cost: 5, price: 10, cold: false },

  // ================= 5. 调料 Gia vị (20) =================
  { id: 'salt', cat: 'spice', hz: '盐', py: 'yán', vi: 'muối ăn', mw: '包', mwPy: 'bāo', cost: 2, price: 5, cold: false },
  { id: 'sugar', cat: 'spice', hz: '糖', py: 'táng', vi: 'đường cát', mw: '包', mwPy: 'bāo', cost: 3, price: 6, cold: false },
  { id: 'soysauce', cat: 'spice', hz: '酱油', py: 'jiàngyóu', vi: 'nước tương', mw: '瓶', mwPy: 'píng', cost: 5, price: 10, cold: false },
  { id: 'vinegar', cat: 'spice', hz: '醋', py: 'cù', vi: 'giấm ăn', mw: '瓶', mwPy: 'píng', cost: 4, price: 9, cold: false },
  { id: 'chilisauce', cat: 'spice', hz: '辣椒酱', py: 'làjiāojiàng', vi: 'tương ớt', mw: '瓶', mwPy: 'píng', cost: 6, price: 12, cold: false },
  { id: 'oil', cat: 'spice', hz: '油', py: 'yóu', vi: 'dầu ăn', mw: '瓶', mwPy: 'píng', cost: 9, price: 17, cold: false },
  { id: 'pepper', cat: 'spice', hz: '胡椒', py: 'hújiāo', vi: 'hạt tiêu', mw: '瓶', mwPy: 'píng', cost: 5, price: 10, cold: false },
  { id: 'ginger', cat: 'spice', hz: '姜', py: 'jiāng', vi: 'củ gừng', mw: '块', mwPy: 'kuài', cost: 3, price: 6, cold: false },
  { id: 'garlic', cat: 'spice', hz: '蒜', py: 'suàn', vi: 'củ tỏi', mw: '头', mwPy: 'tóu', cost: 3, price: 6, cold: false },
  { id: 'honey', cat: 'spice', hz: '蜂蜜', py: 'fēngmì', vi: 'mật ong', mw: '瓶', mwPy: 'píng', cost: 10, price: 19, cold: false },
  { id: 'ketchup', cat: 'spice', hz: '番茄酱', py: 'fānqiéjiàng', vi: 'tương cà chua', mw: '瓶', mwPy: 'píng', cost: 5, price: 11, cold: false },
  { id: 'oystersauce', cat: 'spice', hz: '蚝油', py: 'háoyóu', vi: 'dầu hào', mw: '瓶', mwPy: 'píng', cost: 6, price: 12, cold: false },
  { id: 'sesameoil', cat: 'spice', hz: '香油', py: 'xiāngyóu', vi: 'dầu mè thơm', mw: '瓶', mwPy: 'píng', cost: 7, price: 14, cold: false },
  { id: 'staranise', cat: 'spice', hz: '八角', py: 'bājiǎo', vi: 'hoa hồi', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'cinnamon', cat: 'spice', hz: '桂皮', py: 'guìpí', vi: 'quế thanh', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'sichuanpepper', cat: 'spice', hz: '花椒', py: 'huājiāo', vi: 'hoa tiêu Tứ Xuyên', mw: '包', mwPy: 'bāo', cost: 5, price: 11, cold: false },
  { id: 'cookingwine', cat: 'spice', hz: '料酒', py: 'liàojiǔ', vi: 'rượu nấu ăn', mw: '瓶', mwPy: 'píng', cost: 5, price: 10, cold: false },
  { id: 'peanutbutter', cat: 'spice', hz: '花生酱', py: 'huāshēngjiàng', vi: 'bơ đậu phộng', mw: '罐', mwPy: 'guàn', cost: 8, price: 16, cold: false },
  { id: 'curry', cat: 'spice', hz: '咖喱', py: 'gālí', vi: 'bột cà ri', mw: '盒', mwPy: 'hé', cost: 6, price: 13, cold: false },
  { id: 'jam', cat: 'spice', hz: '果酱', py: 'guǒjiàng', vi: 'mứt trái cây', mw: '罐', mwPy: 'guàn', cost: 7, price: 14, cold: false },

  // ================= 6. 干货 Đồ khô (20) =================
  { id: 'rice', cat: 'dry', hz: '米', py: 'mǐ', vi: 'gạo', mw: '袋', mwPy: 'dài', cost: 10, price: 18, cold: false },
  { id: 'noodles', cat: 'dry', hz: '面条', py: 'miàntiáo', vi: 'mì sợi khô', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'egg', cat: 'dry', hz: '鸡蛋', py: 'jīdàn', vi: 'trứng gà', mw: '盒', mwPy: 'hé', cost: 6, price: 12, cold: true },
  { id: 'tofu', cat: 'dry', hz: '豆腐', py: 'dòufu', vi: 'đậu phụ', mw: '块', mwPy: 'kuài', cost: 3, price: 7, cold: true },
  { id: 'redbean', cat: 'dry', hz: '红豆', py: 'hóngdòu', vi: 'đậu đỏ', mw: '袋', mwPy: 'dài', cost: 5, price: 10, cold: false },
  { id: 'peanut', cat: 'dry', hz: '花生', py: 'huāshēng', vi: 'đậu phộng', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'walnut', cat: 'dry', hz: '核桃', py: 'hétao', vi: 'quả óc chó', mw: '袋', mwPy: 'dài', cost: 9, price: 17, cold: false },
  { id: 'mushroom', cat: 'dry', hz: '蘑菇', py: 'mógū', vi: 'nấm hương khô', mw: '包', mwPy: 'bāo', cost: 6, price: 13, cold: false },
  { id: 'seaweed', cat: 'dry', hz: '紫菜', py: 'zǐcài', vi: 'rong biển', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'jujube', cat: 'dry', hz: '红枣', py: 'hóngzǎo', vi: 'táo đỏ khô', mw: '袋', mwPy: 'dài', cost: 7, price: 14, cold: false },
  { id: 'mungbean', cat: 'dry', hz: '绿豆', py: 'lǜdòu', vi: 'đậu xanh', mw: '袋', mwPy: 'dài', cost: 5, price: 10, cold: false },
  { id: 'soybean', cat: 'dry', hz: '黄豆', py: 'huángdòu', vi: 'đậu nành hạt', mw: '袋', mwPy: 'dài', cost: 5, price: 10, cold: false },
  { id: 'flour', cat: 'dry', hz: '面粉', py: 'miànfěn', vi: 'bột mì', mw: '袋', mwPy: 'dài', cost: 7, price: 14, cold: false },
  { id: 'vermicelli', cat: 'dry', hz: '粉丝', py: 'fěnsī', vi: 'miến dong', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'woodear', cat: 'dry', hz: '木耳', py: 'mùěr', vi: 'mộc nhĩ khô', mw: '包', mwPy: 'bāo', cost: 6, price: 13, cold: false },
  { id: 'goji', cat: 'dry', hz: '枸杞', py: 'gǒuqǐ', vi: 'kỷ tử đỏ', mw: '袋', mwPy: 'dài', cost: 8, price: 16, cold: false },
  { id: 'sesame', cat: 'dry', hz: '芝麻', py: 'zhīma', vi: 'hạt mè (vừng)', mw: '包', mwPy: 'bāo', cost: 5, price: 10, cold: false },
  { id: 'almond', cat: 'dry', hz: '杏仁', py: 'xìngrén', vi: 'hạnh nhân', mw: '袋', mwPy: 'dài', cost: 10, price: 19, cold: false },
  { id: 'raisin', cat: 'dry', hz: '葡萄干', py: 'pútaogān', vi: 'nho khô', mw: '包', mwPy: 'bāo', cost: 6, price: 12, cold: false },
  { id: 'instantnoodle', cat: 'dry', hz: '方便面', py: 'fāngbiànmiàn', vi: 'mì ăn liền', mw: '包', mwPy: 'bāo', cost: 3, price: 7, cold: false },

  // ================= 7. 日用品 Đồ dùng (20) =================
  { id: 'toothbrush', cat: 'daily', hz: '牙刷', py: 'yáshuā', vi: 'bàn chải răng', mw: '把', mwPy: 'bǎ', cost: 4, price: 9, cold: false },
  { id: 'towel', cat: 'daily', hz: '毛巾', py: 'máojīn', vi: 'khăn mặt', mw: '条', mwPy: 'tiáo', cost: 6, price: 12, cold: false },
  { id: 'soap', cat: 'daily', hz: '香皂', py: 'xiāngzào', vi: 'xà phòng thơm', mw: '块', mwPy: 'kuài', cost: 4, price: 8, cold: false },
  { id: 'tissue', cat: 'daily', hz: '纸巾', py: 'zhǐjīn', vi: 'khăn giấy', mw: '包', mwPy: 'bāo', cost: 3, price: 7, cold: false },
  { id: 'umbrella', cat: 'daily', hz: '雨伞', py: 'yǔsǎn', vi: 'cái ô (dù)', mw: '把', mwPy: 'bǎ', cost: 11, price: 21, cold: false },
  { id: 'cup', cat: 'daily', hz: '杯子', py: 'bēizi', vi: 'cái cốc', mw: '个', mwPy: 'gè', cost: 6, price: 13, cold: false },
  { id: 'chopsticks', cat: 'daily', hz: '筷子', py: 'kuàizi', vi: 'đôi đũa', mw: '双', mwPy: 'shuāng', cost: 4, price: 9, cold: false },
  { id: 'bowl', cat: 'daily', hz: '碗', py: 'wǎn', vi: 'cái bát', mw: '个', mwPy: 'gè', cost: 5, price: 11, cold: false },
  { id: 'battery', cat: 'daily', hz: '电池', py: 'diànchí', vi: 'viên pin', mw: '节', mwPy: 'jié', cost: 4, price: 9, cold: false },
  { id: 'bag', cat: 'daily', hz: '袋子', py: 'dàizi', vi: 'túi đựng đồ', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'toothpaste', cat: 'daily', hz: '牙膏', py: 'yágāo', vi: 'kem đánh răng', mw: '支', mwPy: 'zhī', cost: 5, price: 11, cold: false },
  { id: 'shampoo', cat: 'daily', hz: '洗发水', py: 'xǐfàshuǐ', vi: 'dầu gội đầu', mw: '瓶', mwPy: 'píng', cost: 12, price: 23, cold: false },
  { id: 'comb', cat: 'daily', hz: '梳子', py: 'shūzi', vi: 'cái lược', mw: '把', mwPy: 'bǎ', cost: 4, price: 8, cold: false },
  { id: 'mirror', cat: 'daily', hz: '镜子', py: 'jìngzi', vi: 'gương soi', mw: '面', mwPy: 'miàn', cost: 7, price: 14, cold: false },
  { id: 'slippers', cat: 'daily', hz: '拖鞋', py: 'tuōxié', vi: 'dép đi trong nhà', mw: '双', mwPy: 'shuāng', cost: 9, price: 18, cold: false },
  { id: 'mask', cat: 'daily', hz: '口罩', py: 'kǒuzhào', vi: 'khẩu trang', mw: '包', mwPy: 'bāo', cost: 4, price: 9, cold: false },
  { id: 'candle', cat: 'daily', hz: '蜡烛', py: 'làzhú', vi: 'cây nến', mw: '根', mwPy: 'gēn', cost: 3, price: 7, cold: false },
  { id: 'flashlight', cat: 'daily', hz: '手电筒', py: 'shǒudiàntǒng', vi: 'đèn pin', mw: '个', mwPy: 'gè', cost: 10, price: 19, cold: false },
  { id: 'thermos', cat: 'daily', hz: '保温杯', py: 'bǎowēnbēi', vi: 'bình giữ nhiệt', mw: '个', mwPy: 'gè', cost: 14, price: 27, cold: false },
  { id: 'plate', cat: 'daily', hz: '盘子', py: 'pánzi', vi: 'cái đĩa', mw: '个', mwPy: 'gè', cost: 6, price: 12, cold: false },

  // ================= 8. 文具 VPP (20) =================
  { id: 'pen', cat: 'stat', hz: '笔', py: 'bǐ', vi: 'cây bút', mw: '支', mwPy: 'zhī', cost: 3, price: 7, cold: false },
  { id: 'pencil', cat: 'stat', hz: '铅笔', py: 'qiānbǐ', vi: 'bút chì', mw: '支', mwPy: 'zhī', cost: 2, price: 5, cold: false },
  { id: 'notebook', cat: 'stat', hz: '笔记本', py: 'bǐjìběn', vi: 'quyển sổ tay', mw: '本', mwPy: 'běn', cost: 5, price: 11, cold: false },
  { id: 'eraser', cat: 'stat', hz: '橡皮', py: 'xiàngpí', vi: 'cục tẩy', mw: '块', mwPy: 'kuài', cost: 2, price: 5, cold: false },
  { id: 'ruler', cat: 'stat', hz: '尺子', py: 'chǐzi', vi: 'thước kẻ', mw: '把', mwPy: 'bǎ', cost: 3, price: 7, cold: false },
  { id: 'scissors', cat: 'stat', hz: '剪刀', py: 'jiǎndāo', vi: 'cái kéo', mw: '把', mwPy: 'bǎ', cost: 6, price: 12, cold: false },
  { id: 'backpack', cat: 'stat', hz: '书包', py: 'shūbāo', vi: 'cặp sách', mw: '个', mwPy: 'gè', cost: 15, price: 28, cold: false },
  { id: 'folder', cat: 'stat', hz: '文件夹', py: 'wénjiànjiā', vi: 'bìa đựng tài liệu', mw: '个', mwPy: 'gè', cost: 4, price: 9, cold: false },
  { id: 'tape', cat: 'stat', hz: '胶带', py: 'jiāodài', vi: 'cuộn băng dính', mw: '卷', mwPy: 'juǎn', cost: 3, price: 7, cold: false },
  { id: 'book', cat: 'stat', hz: '书', py: 'shū', vi: 'quyển sách', mw: '本', mwPy: 'běn', cost: 8, price: 16, cold: false },
  { id: 'dictionary', cat: 'stat', hz: '词典', py: 'cídiǎn', vi: 'cuốn từ điển', mw: '本', mwPy: 'běn', cost: 14, price: 26, cold: false },
  { id: 'brush', cat: 'stat', hz: '毛笔', py: 'máobǐ', vi: 'bút lông thư pháp', mw: '支', mwPy: 'zhī', cost: 7, price: 15, cold: false },
  { id: 'ink', cat: 'stat', hz: '墨水', py: 'mòshuǐ', vi: 'lọ mực', mw: '瓶', mwPy: 'píng', cost: 6, price: 12, cold: false },
  { id: 'paper', cat: 'stat', hz: '纸', py: 'zhǐ', vi: 'tờ giấy viết', mw: '张', mwPy: 'zhāng', cost: 2, price: 5, cold: false },
  { id: 'envelope', cat: 'stat', hz: '信封', py: 'xìnfēng', vi: 'phong bì thư', mw: '个', mwPy: 'gè', cost: 2, price: 5, cold: false },
  { id: 'stapler', cat: 'stat', hz: '订书机', py: 'dìngshūjī', vi: 'dập ghim', mw: '个', mwPy: 'gè', cost: 8, price: 16, cold: false },
  { id: 'calculator', cat: 'stat', hz: '计算器', py: 'jìsuànqì', vi: 'máy tính cầm tay', mw: '个', mwPy: 'gè', cost: 13, price: 25, cold: false },
  { id: 'pencilcase', cat: 'stat', hz: '铅笔盒', py: 'qiānbǐhé', vi: 'hộp đựng bút', mw: '个', mwPy: 'gè', cost: 7, price: 14, cold: false },
  { id: 'stickynote', cat: 'stat', hz: '便利贴', py: 'biànlìtiē', vi: 'giấy ghi chú', mw: '本', mwPy: 'běn', cost: 3, price: 7, cold: false },
  { id: 'calendar', cat: 'stat', hz: '日历', py: 'rìlì', vi: 'quyển lịch bàn', mw: '本', mwPy: 'běn', cost: 7, price: 14, cold: false },
];

export const ITEM_MAP = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

export const DAY1_STARTER_IDS = ['apple', 'water', 'watermelon', 'coffee', 'banana'];

export const LEVELS = [
  { id: 'zero', title: 'Chân ướt chân ráo', desc: 'Chưa biết tiếng Trung — hiện đầy đủ Pinyin & gợi ý', showPinyin: true },
  { id: 'beginner', title: 'Tân binh tập sự', desc: 'Biết sơ sơ HSK 1 — hiện Pinyin, quiz đa dạng hơn', showPinyin: true },
  { id: 'mid', title: 'Vừa qua ải', desc: 'HSK 2 — tốc độ khách nhanh hơn, luyện phản xạ', showPinyin: true },
  { id: 'pro', title: 'Cao thủ Phố Tàu', desc: 'HSK 3–4 — ẩn Pinyin ở quầy bán, thử thách Hán tự!', showPinyin: false },
];

export const CREATOR_OPTIONS = {
  skins: ['#FDE2C8', '#F4C9A4', '#E0A87E', '#BE8358', '#855336'],
  hairStyles: {
    female: [
      { id: 'bun', hz: '发髻', vi: 'Búi trâm' },
      { id: 'braid', hz: '辫子', vi: 'Tóc bím' },
      { id: 'pony', hz: '马尾', vi: 'Đuôi ngựa' },
      { id: 'curly', hz: '卷发', vi: 'Tóc xoăn' },
      { id: 'double', hz: '双髻', vi: 'Hai búi' },
      { id: 'long', hz: '长发', vi: 'Tóc dài' },
    ],
    male: [
      { id: 'short', hz: '短发', vi: 'Tóc ngắn' },
      { id: 'spiky', hz: '刺头', vi: 'Tóc dựng' },
      { id: 'part', hz: '偏分', vi: 'Rẽ ngôi' },
      { id: 'curly', hz: '卷发', vi: 'Tóc xoăn' },
      { id: 'topknot', hz: '丸子', vi: 'Búi đỉnh' },
      { id: 'neat', hz: '寸头', vi: 'Gọn gàng' },
    ],
  },
  hairColors: ['#3A2820', '#1E1B1A', '#6B4226', '#B68034', '#94352E', '#D9D4CC'],
  outfits: [
    { id: 'qipao', hz: '旗袍', vi: 'Sườn xám' },
    { id: 'hanfu', hz: '汉服', vi: 'Hán phục' },
    { id: 'tang', hz: '唐装', vi: 'Áo Đường' },
    { id: 'tee', hz: 'T恤', vi: 'Áo thun' },
    { id: 'kungfu', hz: '武服', vi: 'Võ phục' },
    { id: 'panda', hz: '熊猫装', vi: 'Gấu trúc' },
  ],
  outfitColors: ['#C83E3B', '#2E7D6B', '#3E6599', '#D6892F', '#7B5491', '#484848'],
  aprons: [
    { id: 'mint', vi: 'Mint', color: '#2E9F7B' },
    { id: 'red', vi: 'Đỏ', color: '#C83E3B' },
    { id: 'brown', vi: 'Nâu', color: '#8A5A3B' },
    { id: 'none', vi: 'Không đeo', color: 'none' },
  ],
  accessories: [
    { id: 'none', hz: '无', py: '', vi: 'Không' },
    { id: 'melon', hz: '瓜皮帽', py: 'guāpímào', vi: 'Mũ quả dưa' },
    { id: 'bamboo', hz: '斗笠', py: 'dǒulì', vi: 'Nón tre' },
    { id: 'flower', hz: '头花', py: 'tóuhuā', vi: 'Hoa cài' },
    { id: 'glasses', hz: '眼镜', py: 'yǎnjìng', vi: 'Kính tròn' },
    { id: 'fan', hz: '纸扇', py: 'zhǐshàn', vi: 'Quạt giấy' },
  ],
};

export const CUSTOMERS = [
  { id: 'laochen', name: '老陈', vi: 'Chú Trần', skin: '#E0A87E', hair: 'spiky', hairColor: '#2E2622', shirt: '#34A877', hat: 'none', regular: true },
  { id: 'xiaoyu', name: '小雨', vi: 'Tiểu Vũ', skin: '#FDE2C8', hair: 'double', hairColor: '#3A2820', shirt: '#D9536A', hat: 'flower', regular: true },
  { id: 'malaoshi', name: '马老师', vi: 'Thầy Mã', skin: '#F4C9A4', hair: 'short', hairColor: '#4A3D36', shirt: '#3A7D6B', hat: 'bamboo', regular: true },
  { id: 'linayi', name: '林阿姨', vi: 'Cô Lâm', skin: '#F4C9A4', hair: 'bun', hairColor: '#3A2820', shirt: '#9A5CB4', hat: 'none', regular: false },
  { id: 'aming', name: '阿明', vi: 'A Minh', skin: '#E0A87E', hair: 'part', hairColor: '#1E1B1A', shirt: '#3C70B5', hat: 'glasses', regular: false },
  { id: 'xiaohua', name: '小花', vi: 'Bé Hoa', skin: '#FDE2C8', hair: 'pony', hairColor: '#6B4226', shirt: '#E59A38', hat: 'none', regular: false },
];

export const ORDER_TEMPLATES = [
  { minDay: 1, hz: (qtyHz, mw, itemHz) => `我要${qtyHz}${mw}${itemHz}。`, py: (qtyPy, mwPy, itemPy) => `Wǒ yào ${qtyPy} ${mwPy} ${itemPy}.`, vi: (qty, itemVi) => `Tôi muốn ${qty} ${itemVi}.` },
  { minDay: 1, hz: (qtyHz, mw, itemHz) => `给我${qtyHz}${mw}${itemHz}。`, py: (qtyPy, mwPy, itemPy) => `Gěi wǒ ${qtyPy} ${mwPy} ${itemPy}.`, vi: (qty, itemVi) => `Cho tôi ${qty} ${itemVi}.` },
  { minDay: 2, hz: (qtyHz, mw, itemHz) => `我想买${qtyHz}${mw}${itemHz}。`, py: (qtyPy, mwPy, itemPy) => `Wǒ xiǎng mǎi ${qtyPy} ${mwPy} ${itemPy}.`, vi: (qty, itemVi) => `Tôi muốn mua ${qty} ${itemVi}.` },
  { minDay: 2, hz: (qtyHz, mw, itemHz) => `我买${qtyHz}${mw}${itemHz}。`, py: (qtyPy, mwPy, itemPy) => `Wǒ mǎi ${qtyPy} ${mwPy} ${itemPy}.`, vi: (qty, itemVi) => `Tôi mua ${qty} ${itemVi}.` },
  { minDay: 3, hz: (qtyHz, mw, itemHz) => `老板，来${qtyHz}${mw}${itemHz}！`, py: (qtyPy, mwPy, itemPy) => `Lǎobǎn, lái ${qtyPy} ${mwPy} ${itemPy}!`, vi: (qty, itemVi) => `Chủ tiệm ơi, cho ${qty} ${itemVi}!` },
  { minDay: 3, hz: (qtyHz, mw, itemHz) => `有${itemHz}吗？我要${qtyHz}${mw}。`, py: (qtyPy, mwPy, itemPy) => `Yǒu ${itemPy} ma? Wǒ yào ${qtyPy} ${mwPy}.`, vi: (qty, itemVi) => `Có ${itemVi} không? Tôi muốn ${qty} cái.` },
  { minDay: 5, hz: (qtyHz, mw, itemHz) => `请给我${qtyHz}${mw}${itemHz}。`, py: (qtyPy, mwPy, itemPy) => `Qǐng gěi wǒ ${qtyPy} ${mwPy} ${itemPy}.`, vi: (qty, itemVi) => `Làm ơn đưa tôi ${qty} ${itemVi}.` },
  { minDay: 8, hz: (qtyHz, mw, itemHz) => `${itemHz}，${qtyHz}${mw}，谢谢！`, py: (qtyPy, mwPy, itemPy) => `${itemPy}, ${qtyPy} ${mwPy}, xièxie!`, vi: (qty, itemVi) => `${itemVi}, ${qty} cái, cảm ơn!` },
];

export const LICENSE_EXAMS = [
  { id: 'lic1', title: 'Trái cây & rau', unlockDay: 3, fee: 20, cats: ['fruit', 'veg'], rewardMoney: 0, rewardRep: 20 },
  { id: 'lic2', title: 'Rau, đồ uống & ăn vặt', unlockDay: 4, fee: 20, cats: ['veg', 'drink', 'snack'], rewardMoney: 0, rewardRep: 20 },
  { id: 'lic3', title: 'Ăn vặt & gia vị', unlockDay: 5, fee: 30, cats: ['snack', 'spice'], rewardMoney: 0, rewardRep: 20 },
  { id: 'lic4', title: 'Gia vị & đồ khô', unlockDay: 6, fee: 30, cats: ['spice', 'dry'], rewardMoney: 0, rewardRep: 20 },
  { id: 'lic5', title: 'Đồ dùng & VPP', unlockDay: 7, fee: 30, cats: ['daily', 'stat'], rewardMoney: 0, rewardRep: 20 },
  { id: 'lic6', title: 'Tổng hợp Phố Tàu (HSK 3–4)', unlockDay: 8, fee: 30, cats: ['fruit', 'drink', 'veg', 'snack', 'spice', 'dry', 'daily', 'stat'], rewardMoney: 0, rewardRep: 50 },
];

// ---------- Stage 2: Pet Shop (宠物店) ----------
export const PETS = [
  { id: 'shiba', hz: '小柴犬', py: 'xiǎo cháiquǎn', vi: 'Cún Shiba', price: 160, buff: '+25% tiền tip mỗi đơn hàng', buffKey: 'tipBoost', emoji: '🐕' },
  { id: 'panda', hz: '小熊猫', py: 'xiǎo xióngmāo', vi: 'Gấu trúc nhỏ', price: 240, buff: '+25% Uy tín mỗi lượt bán', buffKey: 'repBoost', emoji: '🐼' },
  { id: 'parrot', hz: '绿鹦鹉', py: 'lǜ yīngwǔ', vi: 'Vẹt học tiếng Trung', price: 320, buff: 'Bấm "Xem nghĩa" không bị mất tip!', buffKey: 'freeHint', emoji: '🦜' },
  { id: 'koi', hz: '锦鲤', py: 'jǐnlǐ', vi: 'Cá chép Koi may mắn', price: 420, buff: '+¥30 thưởng mở hàng mỗi ngày', buffKey: 'dailyLuck', emoji: '🐟' },
];

export const PET_CARE_QUIZZES = [
  { hz: '喂小狗', py: 'wèi xiǎogǒu', vi: 'Cho cún ăn', opts: ['Cho cún ăn', 'Đi ngủ', 'Tắm rửa', 'Đọc sách'] },
  { hz: '喝水', py: 'hē shuǐ', vi: 'Uống nước', opts: ['Uống nước', 'Chạy bộ', 'Mở cửa', 'Mua táo'] },
  { hz: '梳理毛发', py: 'shūlǐ máofà', vi: 'Chải lông', opts: ['Chải lông', 'Nấu cơm', 'Đếm tiền', 'Quét nhà'] },
  { hz: '一起玩球', py: 'yìqǐ wán qiú', vi: 'Chơi bóng cùng nhau', opts: ['Chơi bóng cùng nhau', 'Nghe nhạc', 'Đi chợ', 'Viết chữ'] },
  { hz: '宠物很开心', py: 'chǒngwù hěn kāixīn', vi: 'Thú cưng rất vui', opts: ['Thú cưng rất vui', 'Trời sắp mưa', 'Hết hàng rồi', 'Đóng cửa sớm'] },
  { hz: '带它散步', py: 'dài tā sànbù', vi: 'Dắt đi dạo', opts: ['Dắt đi dạo', 'Bán trái cây', 'Pha trà sữa', 'Tính tiền'] },
];

// ---------- Stage 3: Robot Shop (机器人店) ----------
export const ROBOTS = [
  { id: 'cashier_bot', hz: '收银机器人', py: 'shōuyín jīqìrén', vi: 'Robot Thu Ngân', price: 280, buff: '+4 giây thời gian đọc giá ở quầy', buffKey: 'extraCheckoutTime', emoji: '🤖' },
  { id: 'stock_bot', hz: '补货机器人', py: 'bǔhuò jīqìrén', vi: 'Robot Nhập Kho', price: 380, buff: 'Giảm 20% toàn bộ giá sỉ tại Chợ sỉ!', buffKey: 'wholesaleDiscount', emoji: '🦾' },
  { id: 'vip_bot', hz: '迎宾机器人', py: 'yíngbīn jīqìrén', vi: 'Robot Đón Khách VIP', price: 500, buff: '+3 khách/ngày & +35% doanh thu thưởng', buffKey: 'vipTraffic', emoji: '🛸' },
];

export const ROBOT_TRAINING_SENTENCES = [
  { hz: '请问，这个多少钱？', py: 'Qǐngwèn, zhège duōshǎo qián?', vi: 'Xin hỏi, cái này bao nhiêu tiền?', opts: ['Xin hỏi, cái này bao nhiêu tiền?', 'Cửa hàng mấy giờ đóng cửa?', 'Tôi muốn trả bằng thẻ.', 'Hôm nay trời rất đẹp.'] },
  { hz: '可以便宜一点吗？', py: 'Kěyǐ piányi yìdiǎn ma?', vi: 'Có thể rẻ hơn một chút không?', opts: ['Có thể rẻ hơn một chút không?', 'Món này còn hàng không?', 'Cho tôi một túi đựng đồ.', 'Cảm ơn chủ tiệm nhiều!'] },
  { hz: '欢迎下次再来！', py: 'Huānyíng xiàcì zàilái!', vi: 'Hoan nghênh lần sau lại ghé!', opts: ['Hoan nghênh lần sau lại ghé!', 'Xin lỗi, món này đã bán hết.', 'Tổng cộng năm mươi đồng.', 'Bạn muốn mua thêm gì không?'] },
  { hz: '麻烦给我一个袋子。', py: 'Máfan gěi wǒ yí gè dàizi.', vi: 'Phiền cho tôi một cái túi.', opts: ['Phiền cho tôi một cái túi.', 'Tôi muốn hai chai nước khoáng.', 'Trà ô long ở tủ lạnh bên phải.', 'Cái này rất tươi ngon.'] },
  { hz: '一共三十八块钱。', py: 'Yígòng sānshíbā kuài qián.', vi: 'Tổng cộng 38 đồng.', opts: ['Tổng cộng 38 đồng.', 'Tổng cộng 83 đồng.', 'Giảm giá 30 phần trăm.', 'Thối lại bạn 18 đồng.'] },
  { hz: '这家店的东西很新鲜。', py: 'Zhè jiā diàn de dōngxi hěn xīnxiān.', vi: 'Đồ ở tiệm này rất tươi mới.', opts: ['Đồ ở tiệm này rất tươi mới.', 'Tiệm này nằm ở cuối phố Tàu.', 'Ngày mai tôi sẽ quay lại.', 'Cà phê nóng bán rất chạy.'] },
];

export const SCRATCH_PRIZES = [
  { id: 'coin15', title: 'Lì xì Nguyên Bảo +¥15', desc: 'Lộc nhỏ lấy hên sáng mai!', money: 15, rep: 5 },
  { id: 'coin25', title: 'Đại phát tài +¥25', desc: 'Mèo Thần Tài vẫy trúng lộc may mắn!', money: 25, rep: 8 },
  { id: 'rep25', title: 'Khách khen nức nở +25 Uy tín', desc: 'Cả Phố Tàu đều biết tiệm bạn!', money: 10, rep: 25 },
  { id: 'combo', title: 'Túi phúc song hỷ +¥18 & +15 Uy tín', desc: 'Vừa có chút vốn vừa tăng uy tín!', money: 18, rep: 15 },
];

export const STAGES = [
  { stage: 1, zh: '小卖部', vi: 'Tiệm tạp hoá', nextRep: 700, nextMoney: 180, nextZh: '便利店' },
  { stage: 2, zh: '便利店', vi: 'Cửa hàng tiện lợi', nextRep: 1800, nextMoney: 400, nextZh: '大超市' },
  { stage: 3, zh: '大超市', vi: 'Siêu thị Phố Tàu', nextRep: 3500, nextMoney: 900, nextZh: '唐人街总店' },
  { stage: 4, zh: '唐人街总店', vi: 'Tổng đại lý Phố Tàu', nextRep: null, nextMoney: null, nextZh: null },
];

// ---------- Comprehensive Chinese Measure Words Reference (量词表) ----------
export const MEASURE_WORDS = [
  { mw: '个', py: 'gè', vi: 'cái / quả / chiếc (lượng từ vạn năng)', rule: 'Dùng phổ biến nhất cho trái cây tròn, đồ vật nói chung, bánh mì, cái bát, cái cốc, cặp sách...', exampleHz: '一个苹果', examplePy: 'yí gè píngguǒ', sampleIds: ['apple', 'watermelon', 'bread', 'bowl'] },
  { mw: '瓶', py: 'píng', vi: 'chai / lọ', rule: 'Dùng cho chất lỏng hoặc gia vị đựng trong chai, lọ (nước lọc, nước tương, dầu ăn, mật ong, dầu gội...).', exampleHz: '两瓶水', examplePy: 'liǎng píng shuǐ', sampleIds: ['water', 'cola', 'soysauce', 'honey'] },
  { mw: '杯', py: 'bēi', vi: 'cốc / ly', rule: 'Dùng cho đồ uống rót ra ly/cốc (cà phê, trà sữa, sữa đậu nành, trà chanh, pudding...).', exampleHz: '一杯咖啡', examplePy: 'yì bēi kāfēi', sampleIds: ['coffee', 'milktea', 'lemontea', 'hotchoco'] },
  { mw: '根', py: 'gēn', vi: 'quả / củ / cây / thanh (vật thon dài)', rule: 'Dùng cho vật có hình dáng thon, dài, mảnh như chuối, dưa chuột, cà rốt, bắp ngô, xúc xích, cây nến.', exampleHz: '一根香蕉', examplePy: 'yì gēn xiāngjiāo', sampleIds: ['banana', 'cucumber', 'carrot', 'sausage'] },
  { mw: '盒', py: 'hé', vi: 'hộp (hộp giấy / hộp nhỏ)', rule: 'Dùng cho thực phẩm, đồ uống đóng hộp (sữa bò, trà lá, dâu tây, bánh quy, trứng gà, sủi cảo...).', exampleHz: '一盒牛奶', examplePy: 'yì hé niúnǎi', sampleIds: ['milk', 'tea', 'strawberry', 'egg'] },
  { mw: '包', py: 'bāo', vi: 'gói / bịch nhỏ', rule: 'Dùng cho hàng đóng gói kín dạng gói nhỏ (snack, kẹo, muối, đường, khăn giấy, mì ăn liền...).', exampleHz: '一包薯片', examplePy: 'yì bāo shǔpiàn', sampleIds: ['chips', 'candy', 'tissue', 'instantnoodle'] },
  { mw: '袋', py: 'dài', vi: 'túi / bao (lớn hơn 包)', rule: 'Dùng cho ngũ cốc, hạt, bột, trái cây đựng trong túi/bao (gạo, bột mì, đậu đỏ, táo đỏ, bánh trôi...).', exampleHz: '一袋米', examplePy: 'yí dài mǐ', sampleIds: ['rice', 'flour', 'redbean', 'lychee'] },
  { mw: '块', py: 'kuài', vi: 'miếng / cục / thanh / đồng tiền', rule: 'Dùng cho vật cắt thành miếng/khối (bánh kem, đậu phụ, sô cô la, xà phòng, cục tẩy) VÀ dùng để đọc giá tiền (十块 = 10 đồng)!', exampleHz: '一块蛋糕', examplePy: 'yí kuài dàngāo', sampleIds: ['cake', 'chocolate', 'tofu', 'eraser'] },
  { mw: '把', py: 'bǎ', vi: 'cái (có tay cầm) / bó (nắm tay)', rule: 'Dùng cho đồ vật có cán/tay cầm (ô dù, kéo, bàn chải, lược, thước kẻ) hoặc rau bó thành nắm (rau cải, hành lá).', exampleHz: '一把雨伞', examplePy: 'yì bǎ yǔsǎn', sampleIds: ['umbrella', 'scissors', 'toothbrush', 'spinach'] },
  { mw: '支', py: 'zhī', vi: 'cây / tuýp (hình trụ mảnh)', rule: 'Dùng cho bút viết các loại (bút bi, bút chì, bút lông) hoặc tuýp kem đánh răng.', exampleHz: '一支铅笔', examplePy: 'yì zhī qiānbǐ', sampleIds: ['pen', 'pencil', 'brush', 'toothpaste'] },
  { mw: '本', py: 'běn', vi: 'quyển / cuốn', rule: 'Dùng cho sách vở, tài liệu đóng gáy thành quyển (sách, sổ tay, từ điển, lịch bàn, giấy ghi chú).', exampleHz: '一本书', examplePy: 'yì běn shū', sampleIds: ['book', 'notebook', 'dictionary', 'calendar'] },
  { mw: '棵', py: 'kē', vi: 'cây / bắp (thực vật có gốc)', rule: 'Dùng cho rau cải nguyên cây/bắp (cải thảo, súp lơ xanh, rau xà lách) và cây cối nói chung.', exampleHz: '一棵白菜', examplePy: 'yì kē báicài', sampleIds: ['cabbage', 'broccoli', 'lettuce'] },
  { mw: '罐', py: 'guàn', vi: 'lon / hũ / lọ kín', rule: 'Dùng cho đồ uống đóng lon hoặc đồ phết đựng trong hũ (bia lon, trà thảo mộc, bơ đậu phộng, mứt).', exampleHz: '一罐啤酒', examplePy: 'yí guàn píjiǔ', sampleIds: ['beer', 'herbaltea', 'peanutbutter', 'jam'] },
  { mw: '双', py: 'shuāng', vi: 'đôi / cặp (đi liền 2 chiếc)', rule: 'Dùng cho đồ vật luôn đi thành đôi (đôi đũa, đôi dép, đôi giày, đôi tất).', exampleHz: '一双筷子', examplePy: 'yì shuāng kuàizi', sampleIds: ['chopsticks', 'slippers'] },
  { mw: '串', py: 'chuàn', vi: 'chùm / xâu', rule: 'Dùng cho vật mọc thành chùm hoặc xâu thành chuỗi (chùm nho, xâu thịt nướng, chuỗi hạt).', exampleHz: '一串葡萄', examplePy: 'yí chuàn pútao', sampleIds: ['grape'] },
  { mw: '条', py: 'tiáo', vi: 'cái / chiếc (mềm, dài)', rule: 'Dùng cho vật dẹt, mềm và dài (khăn mặt, cái quần, con cá, con đường).', exampleHz: '一条毛巾', examplePy: 'yì tiáo máojīn', sampleIds: ['towel'] },
  { mw: '头', py: 'tóu', vi: 'củ (tỏi) / con (gia súc lớn)', rule: 'Trong nhà bếp đặc biệt dùng cho nguyên củ tỏi (一头蒜); ngoài ra dùng cho trâu, bò, lợn.', exampleHz: '一头蒜', examplePy: 'yì tóu suàn', sampleIds: ['garlic'] },
  { mw: '张', py: 'zhāng', vi: 'tờ / tấm / chiếc (bề mặt phẳng)', rule: 'Dùng cho vật mỏng phẳng (tờ giấy, bức ảnh, tấm vé) hoặc đồ có mặt phẳng (bàn, giường).', exampleHz: '一张纸', examplePy: 'yì zhāng zhǐ', sampleIds: ['paper'] },
  { mw: '卷', py: 'juǎn', vi: 'cuộn', rule: 'Dùng cho vật cuộn tròn lại (cuộn băng dính, cuộn giấy vệ sinh, cuộn phim).', exampleHz: '一卷胶带', examplePy: 'yì juǎn jiāodài', sampleIds: ['tape'] },
  { mw: '面', py: 'miàn', vi: 'chiếc / tấm (bề mặt phản chiếu)', rule: 'Dùng cho gương soi, lá cờ, bức tường, cái trống.', exampleHz: '一面镜子', examplePy: 'yí miàn jìngzi', sampleIds: ['mirror'] },
  { mw: '节', py: 'jié', vi: 'viên (pin) / tiết (học) / toa (tàu)', rule: 'Dùng cho viên pin hình trụ (一节电池), tiết học (一节课) hoặc đốt tre.', exampleHz: '一节电池', examplePy: 'yì jié diànchí', sampleIds: ['battery'] },
  { mw: '桶', py: 'tǒng', vi: 'thùng / xô / hộp trụ lớn', rule: 'Dùng cho đồ đựng trong thùng hoặc cốc giấy lớn (bỏng ngô, mì ly lớn, thùng nước).', exampleHz: '一桶爆米花', examplePy: 'yì tǒng bàomǐhuā', sampleIds: ['popcorn'] },
];

// ---------- Chinese Numbers (1 - 999) + Tone Sandhi for 一 ----------
const DIGITS_HZ = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DIGITS_PY = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];

// Fourth-tone (falling) measure words trigger 一 -> yí; 1st/2nd/3rd tones trigger 一 -> yì
const FOURTH_TONE_MW = new Set(['个', '袋', '块', '串', '罐', '面']);

export function qtyToChinese(n, mw = '') {
  if (n === 1) {
    if (!mw) return { hz: '一', py: 'yī' };
    return { hz: '一', py: FOURTH_TONE_MW.has(mw) ? 'yí' : 'yì' };
  }
  if (n === 2) return { hz: '两', py: 'liǎng' };
  if (n === 3) return { hz: '三', py: 'sān' };
  if (n === 4) return { hz: '四', py: 'sì' };
  if (n === 5) return { hz: '五', py: 'wǔ' };
  return numberToChinese(n);
}

export function numberToChinese(n) {
  n = Math.max(0, Math.min(999, Math.round(n)));
  if (n < 10) return { hz: DIGITS_HZ[n], py: DIGITS_PY[n] };
  if (n < 20) {
    const ones = n % 10;
    return {
      hz: ones === 0 ? '十' : `十${DIGITS_HZ[ones]}`,
      py: ones === 0 ? 'shí' : `shí ${DIGITS_PY[ones]}`,
    };
  }
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return {
      hz: ones === 0 ? `${DIGITS_HZ[tens]}十` : `${DIGITS_HZ[tens]}十${DIGITS_HZ[ones]}`,
      py: ones === 0 ? `${DIGITS_PY[tens]} shí` : `${DIGITS_PY[tens]} shí ${DIGITS_PY[ones]}`,
    };
  }
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (rem === 0) return { hz: `${DIGITS_HZ[h]}百`, py: `${DIGITS_PY[h]} bǎi` };
  if (rem < 10) {
    return {
      hz: `${DIGITS_HZ[h]}百零${DIGITS_HZ[rem]}`,
      py: `${DIGITS_PY[h]} bǎi líng ${DIGITS_PY[rem]}`,
    };
  }
  const tens = Math.floor(rem / 10);
  const ones = rem % 10;
  return {
    hz: `${DIGITS_HZ[h]}百${DIGITS_HZ[tens]}十${ones ? DIGITS_HZ[ones] : ''}`,
    py: `${DIGITS_PY[h]} bǎi ${DIGITS_PY[tens]} shí${ones ? ' ' + DIGITS_PY[ones] : ''}`,
  };
}

export function priceToChinese(amount) {
  const num = numberToChinese(amount);
  return {
    amount,
    hz: `${num.hz}块`,
    py: `${num.py} kuài`,
  };
}

export function generatePriceOptions(correctAmount) {
  const pool = new Set([correctAmount]);
  const candidates = [];

  if (correctAmount >= 12 && correctAmount < 100) {
    const swapped = (correctAmount % 10) * 10 + Math.floor(correctAmount / 10);
    if (swapped !== correctAmount && swapped > 0) candidates.push(swapped);
  }
  if (correctAmount * 10 <= 900) candidates.push(correctAmount * 10);
  for (const delta of [2, -2, 1, -1, 3, 10, -10, 5, -5, 4]) {
    const v = correctAmount + delta;
    if (v >= 2 && v <= 999 && v !== correctAmount) candidates.push(v);
  }

  for (const c of candidates) {
    if (pool.size >= 4) break;
    pool.add(c);
  }
  while (pool.size < 4) {
    pool.add(Math.max(2, correctAmount + Math.floor(Math.random() * 25) + 1));
  }

  const list = [...pool].map((amt) => ({
    ...priceToChinese(amt),
    correct: amt === correctAmount,
  }));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
