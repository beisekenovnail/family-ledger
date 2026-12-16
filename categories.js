// Categories: key is the English name stored in the data; zh is the Chinese label.
// Order follows the original app.
export const EXPENSE = [
  ['Eating out', '外出就餐', '🍽️', '#ffe3e3'],
  ['Supermarket food', '超市食品', '🛒', '#dde7f3'],
  ['Transportation', '交通', '🚙', '#d6ecff'],
  ['Housing', '住房', '🏡', '#ffe3e8'],
  ['communication', '通讯', '📞', '#d8f5e3'],
  ['Clothing', '服装', '👕', '#d9f1fb'],
  ['Drinks', '饮品', '🥤', '#dceeff'],
  ['accessories', '配饰', '💎', '#ffe2d9'],
  ['Medical', '医疗', '🩺', '#fff1cc'],
  ['Social spending', '社交', '🥂', '#d6ecff'],
  ['family Gift', '家人礼物', '🎀', '#ffe2dc'],
  ['Education', '教育', '📚', '#daf5e3'],
  ['Shopping', '购物', '🛍️', '#ffe6d6'],
  ['Daily necessity', '日用品', '🧴', '#eee3ff'],
  ['cosmetic', '化妆品', '💄', '#ffe0dc'],
  ['Gift', '礼物', '🎁', '#d9f1fb'],
  ['Hotel', '酒店', '🏨', '#fff1cc'],
  ['Flights travel', '机票旅行', '✈️', '#d6ecff'],
  ['snack', '零食', '🍬', '#fff1cc'],
  ['Post', '邮寄', '📮', '#e3e6ef'],
  ['Gym', '健身', '🏋️', '#d9f1fb'],
  ['Service Fee', '服务费', '🧾', '#e3e6ef'],
  ['Marriage', '婚姻', '💍', '#ffe2d9'],
  ['Utilities', '水电费', '💡', '#d6ecff'],
  ['Entertainment', '娱乐', '🎮', '#ffdcdc'],
  ['Printing/Scan', '打印/扫描', '🖨️', '#daf5e3'],
  ['subscription', '订阅', '🔁', '#eef0d8'],
  ['Credit card', '信用卡', '💳', '#daf5e3'],
  ['Tickets', '门票', '🎟️', '#d6f7ea'],
  ['Work (Science)', '工作(科研)', '🔬', '#d6ecff'],
  ['Gift for friends', '朋友礼物', '🎉', '#d9f1fb'],
  ['to baby wife', '给老婆宝宝', '💝', '#ffe0e6'],
  ['For Home', '家居', '🛋️', '#d9f1fb'],
  ['On the trip', '旅途中', '🧳', '#ffe6d6'],
  ['To baby husband', '给老公宝宝', '💙', '#e2e6ff'],
  ['Chinese Магазин', '中国超市', '🥢', '#daf5e3'],
  ['Insurance', '保险', '🛡️', '#fff1cc'],
  ['Costco', 'Costco', '🏬', '#ffe2d9'],
  ['TAX', '税', '🏛️', '#daf5e3'],
  ['Kazakhstan wedding (all spending)', '哈萨克斯坦婚礼', '👰', '#ffe0e6'],
  ['Uzbekistan and Turkey', '乌兹别克斯坦和土耳其', '🕌', '#ffe0e6'],
  ['self development', '自我提升', '🌱', '#ffe0e6'],
  ['electronic devices', '电子设备', '💻', '#d6ecff'],
  ['charity', '慈善', '🤲', '#d6f7ea'],
  ['Amazon', '亚马逊', '📦', '#ffe6d6'],
  ['Food delivery', '外卖', '🛵', '#ffe3e3'],
  ['Coffee', '咖啡', '☕', '#f1e4d8'],
  ['Gas', '加油', '⛽', '#fff1cc'],
  ['Parking', '停车和过路费', '🅿️', '#d6ecff'],
  ['Car repair', '汽车保养', '🔧', '#e3e6ef'],
  ['Taxi', '打车', '🚕', '#fff1cc'],
  ['Pharmacy', '药店', '💊', '#daf5e3'],
  ['Haircut', '理发和美容', '✂️', '#eee3ff'],
  ['Money to family', '给家人汇款', '💸', '#d8f5e3'],
  ['Visa & documents', '签证和证件', '🛂', '#e2e6ff'],
  ['Home repair', '维修和工具', '🔨', '#ffe2d9'],
];

export const INCOME = [
  ['Salary', '工资', '💼', '#d8f5e3'],
  ['TAX', '退税', '💸', '#ffe2d9'],
  ['part time', '兼职', '⏱️', '#d6ecff'],
  ['bonus', '奖金', '💰', '#fff1cc'],
  ['Red pocket', '红包', '🧧', '#ffe0dc'],
  ['WT parents', 'WT 父母', '❤️', '#e3e6ef'],
  ['Nail parents', 'Nail 父母', '❤️', '#e3e6ef'],
  ['Grandparents', '祖父母', '👵', '#d6ecff'],
  ['scholarship', '奖学金', '🎓', '#fff1cc'],
  ['Rent', '房租', '🔑', '#d8f5e3'],
  ['Sell', '出售', '🏷️', '#d6f7ea'],
  ['Other', '其他', '✨', '#eee3ff'],
  ['Marriage', '婚姻', '💒', '#ffe2d9'],
  ['From wife', '来自老婆', '💗', '#ffe0e6'],
  ['From husband', '来自老公', '💚', '#d8f5e3'],
  ['Refund', '退款', '↩️', '#d6f7ea'],
  ['Cashback', '返现', '💳', '#d9f1fb'],
  ['Interest', '利息', '📈', '#daf5e3'],
];

// Drawn icon for each default category (see caticons.js).
const ICON = {
  expense: {
    'Eating out': 'dine', 'Supermarket food': 'cart', Transportation: 'car', Housing: 'house', communication: 'phone',
    Clothing: 'shirt', Drinks: 'cup', accessories: 'gem', Medical: 'medical', 'Social spending': 'cheers',
    'family Gift': 'giftHeart', Education: 'book', Shopping: 'bag', 'Daily necessity': 'bottle', cosmetic: 'lipstick',
    Gift: 'gift', Hotel: 'bed', 'Flights travel': 'plane', snack: 'candy', Post: 'mail', Gym: 'dumbbell',
    'Service Fee': 'percent', Marriage: 'rings', Utilities: 'bulb', Entertainment: 'gamepad', 'Printing/Scan': 'printer',
    subscription: 'subscription', 'Credit card': 'card', Tickets: 'ticket', 'Work (Science)': 'flask',
    'Gift for friends': 'balloons', 'to baby wife': 'heartBow', 'For Home': 'sofa', 'On the trip': 'suitcase',
    'To baby husband': 'heartStar', 'Chinese Магазин': 'noodles', Insurance: 'shield', Costco: 'store', TAX: 'taxDoc',
    'Kazakhstan wedding (all spending)': 'yurt', 'Uzbekistan and Turkey': 'mosque', 'self development': 'sprout',
    'electronic devices': 'laptop', charity: 'charity',
    Amazon: 'box', 'Food delivery': 'cloche', Coffee: 'coffee', Gas: 'fuel', Parking: 'parking', 'Car repair': 'wrench',
    Taxi: 'taxi', Pharmacy: 'pill', Haircut: 'scissors', 'Money to family': 'send', 'Visa & documents': 'passport', 'Home repair': 'hammer',
  },
  income: {
    Salary: 'briefcase', TAX: 'taxDoc', 'part time': 'clock', bonus: 'coins', 'Red pocket': 'hongbao', 'WT parents': 'parents',
    'Nail parents': 'parents', Grandparents: 'elder', scholarship: 'gradcap', Rent: 'key', Sell: 'tag', Other: 'sparkle',
    Marriage: 'rings', 'From wife': 'loveLetter', 'From husband': 'loveLetter', Refund: 'refund', Cashback: 'cashback', Interest: 'growth',
  },
};


// Russian and Kazakh names: key -> [ru, kk]
const RU_KK = {
  expense: {
    'Eating out': ['Кафе и рестораны', 'Кафе мен мейрамхана'], 'Supermarket food': ['Продукты', 'Азық-түлік'],
    Transportation: ['Транспорт', 'Көлік'], Housing: ['Жильё', 'Тұрғын үй'], communication: ['Связь', 'Байланыс'],
    Clothing: ['Одежда', 'Киім'], Drinks: ['Напитки', 'Сусындар'], accessories: ['Аксессуары', 'Аксессуарлар'],
    Medical: ['Медицина', 'Медицина'], 'Social spending': ['Встречи', 'Кездесулер'], 'family Gift': ['Подарки семье', 'Отбасына сыйлық'],
    Education: ['Образование', 'Білім'], Shopping: ['Покупки', 'Сауда'], 'Daily necessity': ['Бытовое', 'Тұрмыстық заттар'],
    cosmetic: ['Косметика', 'Косметика'], Gift: ['Подарки', 'Сыйлықтар'], Hotel: ['Отель', 'Қонақ үй'],
    'Flights travel': ['Авиабилеты', 'Әуе билеттері'], snack: ['Сладости', 'Тәттілер'], Post: ['Почта', 'Пошта'],
    Gym: ['Спортзал', 'Спортзал'], 'Service Fee': ['Комиссии', 'Қызмет ақысы'], Marriage: ['Свадьба', 'Үйлену'],
    Utilities: ['Коммуналка', 'Коммуналдық төлем'], Entertainment: ['Развлечения', 'Ойын-сауық'], 'Printing/Scan': ['Печать/скан', 'Басып шығару'],
    subscription: ['Подписки', 'Жазылымдар'], 'Credit card': ['Кредитка', 'Несие картасы'], Tickets: ['Билеты', 'Билеттер'],
    'Work (Science)': ['Работа (наука)', 'Жұмыс (ғылым)'], 'Gift for friends': ['Подарки друзьям', 'Достарға сыйлық'],
    'to baby wife': ['Для жены', 'Әйеліме'], 'For Home': ['Для дома', 'Үйге'], 'On the trip': ['В поездке', 'Сапарда'],
    'To baby husband': ['Для мужа', 'Күйеуіме'], 'Chinese Магазин': ['Китайский магазин', 'Қытай дүкені'],
    Insurance: ['Страховка', 'Сақтандыру'], Costco: ['Costco', 'Costco'], TAX: ['Налоги', 'Салық'],
    'Kazakhstan wedding (all spending)': ['Свадьба в Казахстане', 'Қазақстандағы той'], 'Uzbekistan and Turkey': ['Узбекистан и Турция', 'Өзбекстан мен Түркия'],
    'self development': ['Саморазвитие', 'Өзін-өзі дамыту'], 'electronic devices': ['Электроника', 'Электроника'], charity: ['Благотворительность', 'Қайырымдылық'],
    Amazon: ['Amazon и онлайн', 'Amazon және онлайн'], 'Food delivery': ['Доставка еды', 'Тамақ жеткізу'], Coffee: ['Кофе', 'Кофе'],
    Gas: ['Бензин', 'Жанармай'], Parking: ['Парковка и дороги', 'Тұрақ және жол'], 'Car repair': ['Ремонт авто', 'Көлік жөндеу'],
    Taxi: ['Такси', 'Такси'], Pharmacy: ['Аптека', 'Дәріхана'], Haircut: ['Стрижка и уход', 'Шаш қию, күтім'],
    'Money to family': ['Переводы родным', 'Туыстарға аударым'], 'Visa & documents': ['Визы и документы', 'Виза және құжат'], 'Home repair': ['Ремонт дома', 'Үй жөндеу'],
  },
  income: {
    Salary: ['Зарплата', 'Жалақы'], TAX: ['Возврат налога', 'Салық қайтару'], 'part time': ['Подработка', 'Қосымша жұмыс'],
    bonus: ['Бонус', 'Бонус'], 'Red pocket': ['Красный конверт', 'Қызыл конверт'], 'WT parents': ['Родители WT', 'WT ата-анасы'],
    'Nail parents': ['Родители Nail', 'Nail ата-анасы'], Grandparents: ['Бабушка и дедушка', 'Ата-әже'], scholarship: ['Стипендия', 'Шәкіртақы'],
    Rent: ['Аренда', 'Жалдау'], Sell: ['Продажа', 'Сату'], Other: ['Другое', 'Басқа'], Marriage: ['Свадьба', 'Үйлену'],
    'From wife': ['От жены', 'Әйелімнен'], 'From husband': ['От мужа', 'Күйеуімнен'],
    Refund: ['Возврат покупки', 'Сатып алуды қайтару'], Cashback: ['Кэшбэк', 'Кэшбэк'], Interest: ['Проценты', 'Пайыздар'],
  },
};
const toObj = (type) => ([key, zh, emoji, bg]) => {
  const [ru, kk] = RU_KK[type][key] || [];
  // defEmoji: the original emoji, so a category still showing it gets the drawn icon instead
  return { key, en: key, zh, ru, kk, emoji, bg, icon: ICON[type][key], defEmoji: emoji };
};
export const CATS = { expense: EXPENSE.map(toObj('expense')), income: INCOME.map(toObj('income')) };

// Bigger groups for the category picker: [id, emoji, en, zh, ru, kk, keys]. Only for display:
// bills keep their own category. A category not listed here (a new one) goes to the last group.
const GROUPS = {
  expense: [
    ['food', 'dine', 'Food', '饮食', 'Еда', 'Тамақ', ['Eating out', 'Supermarket food', 'Food delivery', 'Coffee', 'Chinese Магазин', 'Costco', 'Drinks', 'snack']],
    ['home', 'house', 'Home & bills', '家和账单', 'Дом и счета', 'Үй және төлемдер', ['Housing', 'Utilities', 'communication', 'subscription', 'Insurance', 'For Home', 'Home repair', 'Daily necessity']],
    ['travel', 'car', 'Transport & trips', '交通和旅行', 'Транспорт и поездки', 'Көлік және сапар', ['Transportation', 'Gas', 'Taxi', 'Parking', 'Car repair', 'Flights travel', 'Hotel', 'On the trip', 'Uzbekistan and Turkey']],
    ['shop', 'bag', 'Shopping', '购物', 'Покупки', 'Сауда', ['Amazon', 'Shopping', 'Clothing', 'accessories', 'cosmetic', 'Haircut', 'electronic devices']],
    ['health', 'medical', 'Health & growth', '健康和成长', 'Здоровье и развитие', 'Денсаулық және даму', ['Medical', 'Pharmacy', 'Gym', 'Education', 'self development']],
    ['fun', 'cheers', 'Fun & friends', '娱乐和社交', 'Отдых и встречи', 'Демалыс және кездесу', ['Entertainment', 'Tickets', 'Social spending']],
    ['gifts', 'gift', 'Gifts & family', '礼物和家人', 'Подарки и семья', 'Сыйлық және отбасы', ['Gift', 'family Gift', 'Gift for friends', 'to baby wife', 'To baby husband', 'Money to family', 'Marriage', 'Kazakhstan wedding (all spending)', 'charity']],
    ['money', 'briefcase', 'Work & money', '工作和财务', 'Работа и финансы', 'Жұмыс және қаржы', ['Work (Science)', 'Visa & documents', 'TAX', 'Credit card', 'Service Fee', 'Post', 'Printing/Scan']],
    ['other', 'sparkle', 'Other', '其他', 'Другое', 'Басқа', []],
  ],
  income: [
    ['work', 'briefcase', 'Work & study', '工作和学习', 'Работа и учёба', 'Жұмыс және оқу', ['Salary', 'part time', 'bonus', 'scholarship']],
    ['family', 'heart', 'Family', '家人', 'Семья', 'Отбасы', ['WT parents', 'Nail parents', 'Grandparents', 'From wife', 'From husband', 'Red pocket', 'Marriage']],
    ['other', 'sparkle', 'Other', '其他', 'Другое', 'Басқа', ['Refund', 'Cashback', 'Interest', 'TAX', 'Rent', 'Sell', 'Other']],
  ],
};

// Splits a category list into the groups above, keeping the list's own order inside each group.
export function groupCats(type, list) {
  const groups = (GROUPS[type] || []).map(([id, icon, en, zh, ru, kk, keys]) => ({ id, icon, en, zh, ru, kk, keys, items: [] }));
  if (!groups.length) return [{ id: 'all', emoji: '', en: '', items: list }];
  for (const c of list) (groups.find((g) => g.keys.includes(c.key)) || groups[groups.length - 1]).items.push(c);
  return groups.filter((g) => g.items.length);
}

// Colors for charts (one per slice, "Other" is grey).
export const CHART_COLORS = ['#8b80f0', '#f26d6d', '#4fc3d9', '#ffc23d', '#9ccc3d', '#ff8a3d', '#2ec27e', '#4a8af4'];

// Pastel circle colors offered when adding or editing a category.
export const SWATCHES = ['#ffe3e3', '#ffe2d9', '#ffe6d6', '#fff1cc', '#eef0d8', '#daf5e3', '#d6f7ea', '#d9f1fb', '#d6ecff', '#e2e6ff', '#eee3ff', '#ffe0e6', '#e3e6ef'];
export const EMOJIS = '🍗🍜🍣🍕🍔☕🧋🍷🍺🛒🥬🍎🚙🚕🚌🚇⛽🅿️✈️🏨🏖️🧳🏡🛋️💡💧🔥📞📱💻👕👟👜💎💄💆‍♀️🩺💊🦷🏋️⚽🎮🎬🎟️🎵📚📝🎓🖨️🎁🎀💐🧧💑💍👶🐶🐱🧸🛍️🧴🧺🧹🔧🚗🛡️🧾💳🏦📋📮🔁🤲❤️💼💰📈🧮🏠✨💗💚'.match(/\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}️?)*/gu);

// Categories can be renamed, reordered, added and removed; the edited lists live in the
// shared setting "categories". The key never changes, so old bills keep their category.
export function catList(type, settings, { all = false } = {}) {
  const saved = settings?.categories?.[type];
  // A saved list is the family's own order; default categories added later (not in it) go at the end.
  const list = Array.isArray(saved) && saved.length
    ? [...saved.map((c) => ({ ...CATS[type].find((d) => d.key === c.key), ...c })), ...CATS[type].filter((d) => !saved.some((c) => c.key === d.key))]
    : CATS[type];
  return all ? list : list.filter((c) => !c.hidden);
}

export function findCat(type, key, settings) {
  const hit = catList(type, settings, { all: true }).find((c) => c.key === key) || CATS[type]?.find((c) => c.key === key);
  return hit || { key, en: key, zh: key, emoji: (key || '?').slice(0, 2), bg: '#eee3ff', initials: true };
}
