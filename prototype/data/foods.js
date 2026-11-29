/* br0coach — seed food database. Values per 100 g.
   source: USDA-type reference values, approximate — to be replaced with verified data.
   Recipes (recipe: true) are rough estimates for a typical home portion ("təxmini").
   m = micros: vA (µg RAE), vC (mg), vD (µg), b12 (µg), ca (mg), fe (mg), k (mg), mg (mg).
   portion: { g, n: {az, ru, en} } — one typical portion. */
(function () {
  var SRC = 'USDA-type reference, approximate — to be replaced with verified data';
  var SRC_R = 'Recipe estimate (typical home recipe), approximate — to be replaced with verified data';
  function F(id, n, syn, macro, micro, portion, recipe) {
    return {
      id: id, n: { az: n[0], ru: n[1], en: n[2] }, syn: syn,
      kcal: macro[0], p: macro[1], f: macro[2], c: macro[3], fib: macro[4],
      m: { vA: micro[0], vC: micro[1], vD: micro[2], b12: micro[3], ca: micro[4], fe: micro[5], k: micro[6], mg: micro[7] },
      portion: portion ? { g: portion[0], n: { az: portion[1], ru: portion[2], en: portion[3] } } : null,
      recipe: !!recipe, source: recipe ? SRC_R : SRC
    };
  }
  window.FOODS = [
    // grains & bread
    F('buckwheat_cooked', ['Qarabaşaq (bişmiş)', 'Гречка (варёная)', 'Buckwheat (cooked)'], ['qreçka', 'qrecka', 'grechka', 'гречка', 'qarabasaq'], [92, 3.4, 0.6, 19.9, 2.7], [0, 0, 0, 0, 7, 0.8, 88, 51], [150, '1 boşqab', '1 тарелка', '1 plate']),
    F('buckwheat_dry', ['Qarabaşaq (quru)', 'Гречка (сухая)', 'Buckwheat (dry)'], ['qreçka', 'grechka', 'гречка'], [343, 13.3, 3.4, 71.5, 10], [0, 0, 0, 0, 18, 2.2, 460, 231], [60, '1 porsiya', '1 порция', '1 serving']),
    F('rice_cooked', ['Düyü (bişmiş)', 'Рис (варёный)', 'Rice, white (cooked)'], ['plov düyüsü', 'рис', 'duyu'], [130, 2.7, 0.3, 28.2, 0.4], [0, 0, 0, 0, 10, 0.2, 35, 12], [150, '1 boşqab', '1 тарелка', '1 plate']),
    F('bulgur_cooked', ['Bulqur (bişmiş)', 'Булгур (варёный)', 'Bulgur (cooked)'], ['булгур'], [83, 3.1, 0.2, 18.6, 4.5], [0, 0, 0, 0, 10, 1, 68, 32], [150, '1 boşqab', '1 тарелка', '1 plate']),
    F('pasta_cooked', ['Makaron (bişmiş)', 'Макароны (варёные)', 'Pasta (cooked)'], ['спагетти', 'spaghetti', 'makaron'], [158, 5.8, 0.9, 30.9, 1.8], [0, 0, 0, 0, 7, 1.3, 44, 18], [180, '1 boşqab', '1 тарелка', '1 plate']),
    F('oats', ['Yulaf (quru)', 'Овсянка (хлопья)', 'Oats (dry)'], ['ovsyanka', 'овсянка', 'геркулес', 'oatmeal', 'yulaf ezmesi'], [389, 16.9, 6.9, 66.3, 10.6], [0, 0, 0, 0, 54, 4.7, 429, 177], [40, '1 porsiya', '1 порция', '1 serving']),
    F('lavash', ['Lavaş', 'Лаваш', 'Lavash'], ['лаваш', 'flatbread'], [277, 9, 1.2, 56, 2.2], [0, 0, 0, 0, 20, 3, 100, 25], [50, '1 vərəq', '1 лист', '1 sheet']),
    F('bread_white', ['Çörək (ağ)', 'Хлеб (белый)', 'White bread'], ['хлеб', 'батон', 'corek', 'tendir'], [265, 9, 3.2, 49, 2.7], [0, 0, 0, 0, 100, 3.6, 115, 25], [30, '1 dilim', '1 ломтик', '1 slice']),
    // meat & fish & eggs
    F('chicken_breast', ['Toyuq döşü (bişmiş)', 'Куриная грудка (варёная)', 'Chicken breast (cooked)'], ['курица', 'грудка', 'toyuq', 'chicken', 'fileh'], [165, 31, 3.6, 0, 0], [9, 0, 0.1, 0.3, 15, 1, 256, 29], [150, '1 porsiya', '1 порция', '1 serving']),
    F('chicken_thigh', ['Toyuq budu (bişmiş)', 'Куриное бедро (готовое)', 'Chicken thigh (cooked)'], ['курица', 'бедро', 'toyuq'], [209, 26, 10.9, 0, 0], [18, 0, 0.1, 0.3, 12, 1.3, 269, 23], [120, '1 ədəd', '1 шт.', '1 piece']),
    F('beef_lean', ['Mal əti (yağsız, bişmiş)', 'Говядина (постная, готовая)', 'Beef, lean (cooked)'], ['говядина', 'mal eti', 'beef', 'et'], [200, 27, 10, 0, 0], [0, 0, 0.1, 2.6, 12, 2.7, 318, 21], [150, '1 porsiya', '1 порция', '1 serving']),
    F('lamb', ['Qoyun əti (bişmiş)', 'Баранина (готовая)', 'Lamb (cooked)'], ['баранина', 'qoyun eti', 'lamb', 'et'], [294, 25, 21, 0, 0], [0, 0, 0.1, 2.6, 17, 1.9, 310, 23], [150, '1 porsiya', '1 порция', '1 serving']),
    F('egg', ['Yumurta', 'Яйцо', 'Egg'], ['яйца', 'yumurta', 'eggs'], [143, 12.6, 9.5, 0.7, 0], [160, 0, 2, 0.89, 56, 1.75, 138, 12], [55, '1 ədəd', '1 шт.', '1 egg']),
    F('kutum', ['Kütüm balığı (bişmiş)', 'Кутум (готовый)', 'Caspian kutum (cooked)'], ['кутум', 'balıq', 'baliq', 'fish', 'рыба'], [172, 24.5, 7.5, 0, 0], [30, 0, 11, 1, 33, 0.5, 400, 40], [200, '1 porsiya', '1 порция', '1 serving']),
    F('salmon', ['Qızılbalıq (bişmiş)', 'Лосось (готовый)', 'Salmon (cooked)'], ['лосось', 'сёмга', 'qizilbaliq', 'balıq', 'fish', 'рыба'], [206, 22.1, 12.4, 0, 0], [15, 0, 13.1, 2.8, 15, 0.3, 384, 30], [150, '1 porsiya', '1 порция', '1 serving']),
    F('tuna_can', ['Tunes (konserv, öz şirəsində)', 'Тунец (консервы, в собств. соку)', 'Tuna, canned in water'], ['тунец', 'tunes', 'tuna'], [116, 25.5, 0.8, 0, 0], [5, 0, 1.7, 3, 11, 1.5, 237, 27], [120, '1 banka', '1 банка', '1 can']),
    // dairy
    F('milk_03', ['Süd 0,3%', 'Молоко 0,3%', 'Milk 0.3%'], ['молоко', 'sud', 'milk', 'yağsız süd'], [34, 3.4, 0.3, 5, 0], [61, 0, 1.2, 0.5, 122, 0, 156, 11], [250, '1 stəkan', '1 стакан', '1 glass']),
    F('milk_25', ['Süd 2,5%', 'Молоко 2,5%', 'Milk 2.5%'], ['молоко', 'sud', 'milk'], [52, 3, 2.5, 4.7, 0], [40, 0, 0.1, 0.45, 120, 0, 150, 12], [250, '1 stəkan', '1 стакан', '1 glass']),
    F('qatiq', ['Qatıq', 'Катык (йогурт)', 'Plain yogurt (qatiq)'], ['йогурт', 'катык', 'yogurt', 'qatiq', 'мацони'], [61, 3.5, 3.3, 4.7, 0], [27, 0.5, 0.1, 0.37, 121, 0, 155, 12], [200, '1 kasa', '1 пиала', '1 bowl']),
    F('kesmik_5', ['Kəsmik 5%', 'Творог 5%', 'Cottage cheese 5%'], ['творог', 'kesmik', 'cottage', 'tvorog'], [121, 17, 5, 1.8, 0], [30, 0, 0.1, 0.6, 164, 0.4, 112, 23], [150, '1 qutu', '1 пачка', '1 pack']),
    F('kesmik_0', ['Kəsmik 0–2%', 'Творог 0–2%', 'Cottage cheese 0–2%'], ['творог', 'kesmik', 'tvorog', 'обезжиренный'], [85, 18, 1.8, 3.3, 0], [10, 0, 0, 0.5, 120, 0.3, 110, 20], [150, '1 qutu', '1 пачка', '1 pack']),
    F('ayran', ['Ayran', 'Айран', 'Ayran'], ['айран', 'tan'], [37, 1.9, 1.9, 2.9, 0], [15, 0, 0, 0.2, 70, 0, 80, 7], [250, '1 stəkan', '1 стакан', '1 glass']),
    F('white_cheese', ['Pendir (ağ, brınza)', 'Брынза / белый сыр', 'White cheese (feta-type)'], ['брынза', 'сыр', 'pendir', 'feta', 'cheese'], [264, 14.2, 21.3, 4.1, 0], [125, 0, 0.4, 1.69, 493, 0.65, 62, 19], [30, '1 dilim', '1 ломтик', '1 slice']),
    F('yellow_cheese', ['Pendir (sarı, holland)', 'Сыр твёрдый (голландский)', 'Hard cheese (gouda-type)'], ['сыр', 'gouda', 'pendir', 'cheese'], [356, 25, 27.4, 2.2, 0], [165, 0, 0.5, 1.54, 700, 0.24, 121, 29], [20, '1 dilim', '1 ломтик', '1 slice']),
    F('sour_cream', ['Xama 20%', 'Сметана 20%', 'Sour cream 20%'], ['сметана', 'xama', 'smetana'], [193, 2.4, 20, 3, 0], [175, 0.9, 0.1, 0.3, 86, 0.1, 125, 10], [20, '1 xörək qaşığı', '1 ст. ложка', '1 tbsp']),
    F('whey', ['Zərdab proteini (whey)', 'Сывороточный протеин', 'Whey protein'], ['протеин', 'protein', 'whey'], [400, 80, 6, 8, 0], [0, 0, 0, 1, 400, 1, 500, 80], [30, '1 ölçü qaşığı', '1 мерная ложка', '1 scoop']),
    // vegetables & greens
    F('potato_boiled', ['Kartof (qaynadılmış)', 'Картофель (варёный)', 'Potato (boiled)'], ['картошка', 'kartof', 'potato'], [87, 1.9, 0.1, 20.1, 1.8], [0, 13, 0, 0, 5, 0.3, 379, 22], [150, '1 porsiya', '1 порция', '1 serving']),
    F('tomato', ['Pomidor', 'Помидор', 'Tomato'], ['помидор', 'томат', 'pomidor'], [18, 0.9, 0.2, 3.9, 1.2], [42, 14, 0, 0, 10, 0.3, 237, 11], [120, '1 ədəd', '1 шт.', '1 piece']),
    F('cucumber', ['Xiyar', 'Огурец', 'Cucumber'], ['огурец', 'xiyar', 'cucumber'], [15, 0.7, 0.1, 3.6, 0.5], [5, 2.8, 0, 0, 16, 0.3, 147, 13], [120, '1 ədəd', '1 шт.', '1 piece']),
    F('cabbage', ['Kələm', 'Капуста', 'Cabbage'], ['капуста', 'kelem'], [25, 1.3, 0.1, 5.8, 2.5], [5, 36.6, 0, 0, 40, 0.5, 170, 12], [100, '1 porsiya', '1 порция', '1 serving']),
    F('carrot', ['Yerkökü', 'Морковь', 'Carrot'], ['морковь', 'yerkoku'], [41, 0.9, 0.2, 9.6, 2.8], [835, 5.9, 0, 0, 33, 0.3, 320, 12], [80, '1 ədəd', '1 шт.', '1 piece']),
    F('bell_pepper', ['Bolqar bibəri', 'Болгарский перец', 'Bell pepper'], ['перец', 'biber', 'bibər'], [31, 1, 0.3, 6, 2.1], [157, 127.7, 0, 0, 7, 0.4, 211, 12], [120, '1 ədəd', '1 шт.', '1 piece']),
    F('eggplant', ['Badımcan (bişmiş)', 'Баклажан (тушёный)', 'Eggplant (cooked)'], ['баклажан', 'badimcan'], [35, 0.8, 0.2, 8.7, 2.5], [2, 1.3, 0, 0, 6, 0.3, 123, 11], [150, '1 porsiya', '1 порция', '1 serving']),
    F('spinach', ['İspanaq', 'Шпинат', 'Spinach'], ['шпинат', 'ispanaq'], [23, 2.9, 0.4, 3.6, 2.2], [469, 28.1, 0, 0, 99, 2.7, 558, 79], [60, '1 ovuc', '1 горсть', '1 handful']),
    F('greens', ['Göyərti (cəfəri, şüyüd, keşniş)', 'Зелень (петрушка, укроп, кинза)', 'Fresh herbs (parsley, dill, coriander)'], ['зелень', 'goyerti', 'kinza', 'herbs'], [36, 3, 0.8, 6.3, 3.3], [421, 133, 0, 0, 138, 6.2, 554, 50], [20, '1 dəstə', '1 пучок', '1 bunch']),
    // legumes
    F('lentils', ['Mərci (bişmiş)', 'Чечевица (варёная)', 'Lentils (cooked)'], ['чечевица', 'merci', 'lentil'], [116, 9, 0.4, 20.1, 7.9], [0, 1.5, 0, 0, 19, 3.3, 369, 36], [150, '1 kasa', '1 тарелка', '1 bowl']),
    F('chickpeas', ['Noxud (bişmiş)', 'Нут (варёный)', 'Chickpeas (cooked)'], ['нут', 'noxud', 'chickpea'], [164, 8.9, 2.6, 27.4, 7.6], [1, 1.3, 0, 0, 49, 2.9, 291, 48], [100, '1 porsiya', '1 порция', '1 serving']),
    // fruit
    F('apple', ['Alma', 'Яблоко', 'Apple'], ['яблоко', 'alma'], [52, 0.3, 0.2, 13.8, 2.4], [3, 4.6, 0, 0, 6, 0.1, 107, 5], [180, '1 ədəd', '1 шт.', '1 apple']),
    F('pomegranate', ['Nar', 'Гранат', 'Pomegranate'], ['гранат', 'nar'], [83, 1.7, 1.2, 18.7, 4], [0, 10.2, 0, 0, 10, 0.3, 236, 12], [150, '½ ədəd', '½ шт.', '½ fruit']),
    F('banana', ['Banan', 'Банан', 'Banana'], ['банан', 'banan'], [89, 1.1, 0.3, 22.8, 2.6], [3, 8.7, 0, 0, 5, 0.3, 358, 27], [120, '1 ədəd', '1 шт.', '1 banana']),
    F('orange', ['Portağal', 'Апельсин', 'Orange'], ['апельсин', 'portagal'], [47, 0.9, 0.1, 11.8, 2.4], [11, 53.2, 0, 0, 40, 0.1, 181, 10], [150, '1 ədəd', '1 шт.', '1 orange']),
    F('persimmon', ['Xurma', 'Хурма', 'Persimmon'], ['хурма', 'xurma'], [70, 0.6, 0.2, 18.6, 3.6], [81, 7.5, 0, 0, 8, 0.2, 161, 9], [170, '1 ədəd', '1 шт.', '1 fruit']),
    F('grapes', ['Üzüm', 'Виноград', 'Grapes'], ['виноград', 'uzum'], [69, 0.7, 0.2, 18.1, 0.9], [3, 3.2, 0, 0, 10, 0.4, 191, 7], [150, '1 salxım', '1 гроздь', '1 bunch']),
    F('watermelon', ['Qarpız', 'Арбуз', 'Watermelon'], ['арбуз', 'qarpiz'], [30, 0.6, 0.2, 7.6, 0.4], [28, 8.1, 0, 0, 7, 0.2, 112, 10], [300, '1 dilim', '1 ломоть', '1 slice']),
    // nuts, fats, sweet
    F('hazelnut', ['Fındıq', 'Фундук', 'Hazelnuts'], ['фундук', 'орехи', 'findiq', 'nuts'], [628, 15, 60.8, 16.7, 9.7], [1, 6.3, 0, 0, 114, 4.7, 680, 163], [30, '1 ovuc', '1 горсть', '1 handful']),
    F('walnut', ['Qoz', 'Грецкий орех', 'Walnuts'], ['орехи', 'грецкий', 'qoz', 'nuts'], [654, 15.2, 65.2, 13.7, 6.7], [1, 1.3, 0, 0, 98, 2.9, 441, 158], [30, '1 ovuc', '1 горсть', '1 handful']),
    F('almond', ['Badam', 'Миндаль', 'Almonds'], ['миндаль', 'badam', 'nuts'], [579, 21.2, 49.9, 21.6, 12.5], [0, 0, 0, 0, 269, 3.7, 733, 270], [30, '1 ovuc', '1 горсть', '1 handful']),
    F('olive_oil', ['Zeytun yağı', 'Оливковое масло', 'Olive oil'], ['масло', 'zeytun', 'olive'], [884, 0, 100, 0, 0], [0, 0, 0, 0, 1, 0.6, 1, 0], [14, '1 xörək qaşığı', '1 ст. ложка', '1 tbsp']),
    F('butter', ['Kərə yağı', 'Сливочное масло', 'Butter'], ['масло', 'kere yagi', 'butter'], [717, 0.9, 81, 0.1, 0], [684, 0, 1.5, 0.17, 24, 0, 24, 2], [10, '1 çay qaşığı', '1 ч. ложка', '1 tsp']),
    F('honey', ['Bal', 'Мёд', 'Honey'], ['мёд', 'мед', 'bal', 'honey'], [304, 0.3, 0, 82.4, 0.2], [0, 0.5, 0, 0, 6, 0.4, 52, 2], [21, '1 xörək qaşığı', '1 ст. ложка', '1 tbsp']),
    F('sugar', ['Şəkər', 'Сахар', 'Sugar'], ['сахар', 'seker', 'sugar', 'qənd', 'qend'], [387, 0, 0, 100, 0], [0, 0, 0, 0, 1, 0, 2, 0], [5, '1 çay qaşığı', '1 ч. ложка', '1 tsp']),
    // national dishes (approximate recipes)
    F('plov', ['Plov', 'Плов', 'Plov'], ['плов', 'pilaf', 'aş'], [190, 6, 8, 24, 1], [60, 1, 0.1, 0.4, 15, 0.8, 120, 15], [300, '1 boşqab', '1 тарелка', '1 plate'], true),
    F('dolma', ['Yarpaq dolması', 'Долма (в виноградных листьях)', 'Dolma (grape leaves)'], ['долма', 'dolma'], [180, 9, 12, 9, 2], [120, 4, 0.1, 0.8, 60, 1.5, 200, 25], [250, '1 porsiya', '1 порция', '1 serving'], true),
    F('qutab_green', ['Qutab (göyərti)', 'Кутаб с зеленью', 'Qutab with herbs'], ['кутаб', 'qutab', 'gutab'], [210, 5, 9, 28, 2], [150, 15, 0, 0, 70, 1.5, 200, 20], [80, '1 ədəd', '1 шт.', '1 piece'], true),
    F('qutab_meat', ['Qutab (ət)', 'Кутаб с мясом', 'Qutab with meat'], ['кутаб', 'qutab', 'gutab'], [250, 10, 12, 26, 1], [10, 1, 0.1, 0.8, 20, 1.8, 150, 18], [90, '1 ədəd', '1 шт.', '1 piece'], true),
    F('dovga', ['Dovğa', 'Довга', 'Dovga (yogurt soup)'], ['довга', 'dovga'], [55, 2.8, 2.2, 6, 0.5], [30, 5, 0, 0.2, 100, 0.3, 160, 12], [300, '1 kasa', '1 пиала', '1 bowl'], true),
    F('dushbara', ['Düşbərə', 'Дюшбара', 'Dushbara (dumpling soup)'], ['дюшбара', 'dusbere', 'dushbara'], [95, 5.5, 4, 9, 0.4], [5, 1, 0, 0.4, 12, 0.8, 90, 8], [350, '1 kasa', '1 тарелка', '1 bowl'], true),
    F('lula_kabab', ['Lülə kabab', 'Люля-кебаб', 'Lula kebab'], ['люля', 'kabab', 'kebab', 'lule'], [280, 17, 23, 2, 0.3], [5, 1, 0.1, 2, 20, 2, 250, 20], [120, '1 şiş', '1 шампур', '1 skewer'], true),
    F('piti', ['Piti', 'Пити', 'Piti (lamb & chickpea stew)'], ['пити', 'piti'], [130, 8, 7, 9, 2.5], [20, 3, 0, 0.8, 30, 1.6, 250, 25], [400, '1 porsiya', '1 порция', '1 serving'], true)
  ];
})();
