/* Rich Flavour menu. Prices are in rand. Replace with data from the POS / backend later. */
(function () {
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const it = (cat, n, p, d) => ({ id: slug(cat + '-' + n), n, p, d: d || '' });

  const KOTA_BASE = 'Polony, chips, archaar';
  const kota = (n, p, rest) => ['Kota', n, p, rest ? `${KOTA_BASE}, ${rest}` : KOTA_BASE];

  const PRIVATE_BASE = 'Archaar, lettuce, tomato, polony, chips';
  const priv = (n, p, rest) => ['Private School Kota', n, p, `${PRIVATE_BASE}, ${rest}`];

  const WRAP_BASE = 'Lettuce, tomato, red onion, polony, cheese';

  const rows = [
    /* Kota (add-ons: tomato R2, lettuce R2) */
    kota('Panya-Panya', 20), kota('Mabasa', 22, '2 special garlic'), kota('Marakalala', 24, 'cheese'),
    kota('Binos', 24, 'egg'), kota('Tbos', 25, 'egg, 2 special garlic'), kota('Monics', 26, 'vienna'),
    kota('Beekay', 28, 'cheese, egg'), kota('Dawg', 30, 'egg, vienna'), kota('Grace', 30, 'cheese, vienna'),
    kota('Peoples Bae', 30, 'russian'), kota('Motera', 30, 'wors'), kota('Madida', 32, 'cheese, chicken breast'),
    kota('Sebolai', 35, 'cheese, wors'), kota('Tiktok', 35, 'cheese, russian'), kota('Madumane', 35, 'cheese, egg, vienna'),
    kota('Sinazo', 35, 'cheese, chicken patty'), kota('Bammbinno', 38, 'cheese, egg, wors'), kota('Makgowa', 38, 'cheese, egg, patty'),
    kota('Bokos', 38, 'cheese, egg, russian'), kota('Molaza', 40, 'cheese, vienna, chicken patty'), kota('Wedge', 44, 'cheese, vienna, russian'),
    kota('Jovist', 46, 'cheese, egg, russian, patty'), kota('Sak-Sak', 48, 'cheese, egg, patty, wors'),
    kota('Mr Manager', 50, 'cheese, egg, vienna, patty or russian'), kota('London', 60, 'cheese, egg, patty, russian, vienna'),
    kota('Ake Motho Fela', 75, 'cheese, egg, patty, russian, vienna, wors'),
    ['Kota', 'Kota Mince', 45, 'Archaar, polony, lettuce, cheese, mince, chips'],

    /* Hamburger */
    ['Hamburger', 'Obed', 15, '2 slices, archaar, polony, chips'], ['Hamburger', 'Sphiwe', 18, '2 slices, archaar, polony, egg, chips'],
    ['Hamburger', 'Boity', 20, '2 slices, archaar, polony, cheese, chips'], ['Hamburger', 'Ntombi', 22, '2 slices, archaar, polony, vienna, chips'],
    ['Hamburger', 'Mantoa', 25, '2 slices, archaar, polony, russian, chips'], ['Hamburger', 'Katekane', 25, '2 slices, archaar, polony, patty, chips'],

    /* Private School Kota (add 2 buffalo wings R15) */
    priv('Rankuwa via Lentswe', 40, 'cheese, vienna, special garlic'),
    priv('Pitori Mahlanyeng', 45, 'cheese, vienna, egg, special garlic'),
    priv('Pheli via Church', 50, 'cheese, russian, special garlic'),
    priv('Tshwane ra Tshwana', 55, 'cheese, russian, egg, special garlic'),
    priv('Mams via Jackbhuda', 60, 'cheese, vienna, russian, special garlic'),
    priv('Sosha via Jukulyn', 70, 'cheese, egg, russian, patty, special garlic'),
    priv('Hamitown via Themba', 70, 'cheese, rib burger, special garlic'),
    priv('Mabopane via R80', 80, 'cheese, egg, patty, wors, vienna, special garlic'),
    priv('Thembisa Monneng', 100, 'cheese, egg, patty, russian, wors, vienna, special garlic'),

    /* Wrap Kota (add 2 buffalo wings R15) */
    ['Wrap Kota', 'Vienna Wrap', 40, `${WRAP_BASE}, vienna and chips`],
    ['Wrap Kota', 'Vienna-Egg Wrap', 45, `${WRAP_BASE}, vienna, egg and chips`],
    ['Wrap Kota', 'Russian Wrap', 50, `${WRAP_BASE}, russian and chips`],
    ['Wrap Kota', 'Russian Egg-Wrap', 55, `${WRAP_BASE}, russian, egg and chips`],
    ['Wrap Kota', 'Patty Wrap', 60, `${WRAP_BASE}, patty and chips`],

    /* Shawarma */
    ['Shawarma', 'Chicken Shawarma', 60], ['Shawarma', 'Wors Shawarma', 60], ['Shawarma', 'Russian Shawarma', 60],

    /* Worsroll */
    ['Worsroll', 'Worsroll', 25], ['Worsroll', 'Worsroll and Chips', 40],
    ['Worsroll', 'Worsroll, Chips and 2 Buffalo Wings', 60],

    /* Breakfast */
    ['Breakfast', 'Sandwich', 20], ['Breakfast', 'Chicken Mayo', 25],
    ['Breakfast', 'Classic Breakfast', 30, 'Bread, 1 egg, small russian, vienna, chips, tomato and lettuce'],
    ['Breakfast', 'Rich Breakfast', 45, 'Bread, 2 eggs, long russian, vienna, chips, tomato, lettuce and beans'],
    ['Breakfast', 'Tea', 10], ['Breakfast', 'Coffee', 15], ['Breakfast', 'Cappuccino', 20],

    /* Chips */
    ['Chips', 'Snack Chips', 15], ['Chips', 'Small Chips', 22], ['Chips', 'Medium Chips', 32], ['Chips', 'Large Chips', 42],
    ['Chips', 'Small Chips + Small Russian', 32], ['Chips', 'Small Chips + Long Russian', 37],
    ['Chips', 'Medium Chips + Small Russian', 42], ['Chips', 'Medium Chips + Long Russian', 47],

    /* Dagwood */
    ['Dagwood', 'Dagwood and Chips', 60], ['Dagwood', 'Dagwood and Wings', 70], ['Dagwood', 'Dagwood, Chips and Wings', 85],

    /* Combos and boxes */
    ['Combos and Boxes', 'Rich Kota + Aquelle Drink', 40, 'Polony, achar, chips, half cheese, half russian and half vienna'],
    ['Combos and Boxes', 'Rich Private + Aquelle Drink', 50, 'Achar, lettuce, tomato, polony, chips, full cheese, full vienna, special garlic'],
    ["Combos and Boxes", "Vali's Wings n Chips", 50],
    ['Combos and Boxes', 'Babalaas Chillie Cheese Fries', 60],
    ["Combos and Boxes", "Twiggy's Double Cheeseburger n Chips", 60],
    ["Combos and Boxes", "Twiggy's Double Cheese Burger, Chips and Wings", 85],
    ['Combos and Boxes', 'Greek Salad + ¼ Chicken Leg', 50],
    ['Combos and Boxes', 'Rich Share Box 1', 80, 'Chicken or wors shawarma, chips, wings'],
    ['Combos and Boxes', 'Rich Share Box 2', 120, 'Chicken or wors shawarma, worsroll, chips, wings'],
    ['Combos and Boxes', 'Rich Share Box 3', 160, 'Chicken shawarma, wors shawarma, wings, chips, russian bites'],
    ['Combos and Boxes', 'Rich Meaty Box', 180, '1 long russian, 2 small russian, 1 vienna, 2 full wings, ¼ leg, large chips, bread'],

    /* Extras */
    ['Extras', 'Special Garlic', 3], ['Extras', 'Cheese', 5], ['Extras', 'Egg', 6], ['Extras', 'Vienna', 8],
    ['Extras', 'Small Russian', 12], ['Extras', 'Long Russian', 18], ['Extras', 'Patty', 12], ['Extras', '2x Full Wings', 30],
    ['Extras', 'Tomato (kota add-on)', 2], ['Extras', 'Lettuce (kota add-on)', 2],
    ['Extras', '2 Buffalo Wings (add to wrap or private school kota)', 15]
  ];

  /* Photos cropped from the printed menu. Specific items first, then a default per category. */
  const IMG_ITEM = {
    'Kota|Kota Mince': 'kota-mince',
    'Worsroll|Worsroll': 'worsroll', 'Worsroll|Worsroll and Chips': 'worsroll-chips',
    'Worsroll|Worsroll, Chips and 2 Buffalo Wings': 'worsroll-wings',
    'Breakfast|Classic Breakfast': 'breakfast', 'Breakfast|Rich Breakfast': 'breakfast',
    'Combos and Boxes|Rich Kota + Aquelle Drink': 'rich-kota',
    'Combos and Boxes|Rich Private + Aquelle Drink': 'rich-private',
    "Combos and Boxes|Vali's Wings n Chips": 'wings-chips',
    'Combos and Boxes|Babalaas Chillie Cheese Fries': 'chilli-fries',
    "Combos and Boxes|Twiggy's Double Cheeseburger n Chips": 'double-cheese-chips',
    "Combos and Boxes|Twiggy's Double Cheese Burger, Chips and Wings": 'double-cheese-wings',
    'Combos and Boxes|Greek Salad + ¼ Chicken Leg': 'greek-salad',
    'Combos and Boxes|Rich Share Box 1': 'share-box-1', 'Combos and Boxes|Rich Share Box 2': 'share-box-2',
    'Combos and Boxes|Rich Share Box 3': 'share-box-3', 'Combos and Boxes|Rich Meaty Box': 'meaty-box'
  };
  const IMG_CAT = { 'Kota': 'kota', 'Hamburger': 'hamburger', 'Private School Kota': 'private-kota', 'Wrap Kota': 'wrap-kota',
    'Shawarma': 'shawarma', 'Chips': 'chips', 'Dagwood': 'dagwood' };

  const order = [];
  const byCat = {};
  rows.forEach(([cat, n, p, d]) => {
    if (!byCat[cat]) { byCat[cat] = { cat, items: [] }; order.push(byCat[cat]); }
    const item = it(cat, n, p, d);
    const img = IMG_ITEM[cat + '|' + n] || IMG_CAT[cat];
    if (img) item.img = 'img/' + img + '.jpg';
    byCat[cat].items.push(item);
  });
  window.MENU = order;
})();
