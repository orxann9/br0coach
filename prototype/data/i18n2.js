/* br0coach — strings for the weekly review, insights, home, checklist, plate calculator, meal outcomes, grocery list,
   food preferences (merged into I18N). */
(function () {
  var AZ = {
    au_review: 'Həftəlik baxış', au_insights: 'Qida analizi', au_habits: 'Gündəlik siyahı',
    fibShort: 'L', f_day: 'Gün', f_ins: 'Analiz',
    ds_done: 'Edildi', ds_partial: 'Qismən', ds_missed: 'Buraxıldı', ds_started: 'Başlanıb', ds_planned: 'Planlı', ds_rest: 'İstirahət', ds_extra: 'Əlavə',
    ks_on: 'Hədəfdə', ks_over: 'Hədəfdən çox', ks_under: 'Hədəfdən az', ks_none: 'Qeyd yoxdur',
    sc_stress: 'Stress', sc_pain: 'Oynaq ağrısı',
    gr_night: 'Gecəniz xeyrə', gr_morning: 'Sabahınız xeyir', gr_afternoon: 'Günortanız xeyir', gr_evening: 'Axşamınız xeyir',
    /* home */
    h_ciDue: 'Check-in vaxtıdır', h_ciIn: '{n} {d} qalıb', h_ciLate: '{n} {d} gecikib', h_kcalLeft: 'Qalan kkal', h_steps: 'Addım', h_tapAdd: 'Yaz', h_weight: 'Çəki', h_weighIn: 'Çəkil',
    h_today: 'Bu gün', h_train: 'Məşq', h_weekOf: '{d} həftəsi', h_lastVol: 'Son dəfə ümumi həcm', h_meals: 'Bugünkü yeməklər', h_seeAll: 'Hamısı', h_logged: 'Yazıldı', h_undo: 'Geri al', h_ate: 'Yedim',
    h_checklist: 'Gündəlik siyahı', h_doneOf: '{a}/{b} edildi', h_upcoming: 'Qarşıda', h_tomorrowMeals: 'Sabahın yeməkləri', h_sessions: 'Bu həftənin məşqləri', h_planBy: 'Bugünkü plan məşqçindən',
    h_stepsSub: 'Telefonun və ya saatın göstərdiyi addım sayını yaz. Hədəf: {n}.', h_weighInT: 'Səhər çəkisi', h_weighSub: 'Səhər, tualetdən sonra, yeməkdən əvvəl çəkil — trend belə dəqiq olur.', h_more: 'Ətraflı',
    /* coach review */
    rv_cut: 'Arıqlama', rv_bulk: 'Kütlə', rv_maint: 'Saxlama', rv_compliance: 'Uyğunluq',
    rv_submitted: '{d} göndərilib · {n}-ci check-in · {a} – {b}', rv_noCiYet: 'Hələ check-in göndərilməyib — cari həftə göstərilir', rv_ciN: '#{n} check-in',
    rv_recOn: 'Yazı rejimi açıq', rv_recOff: 'Yazı rejimi', rv_recOnT: 'Yazı rejimi: əlaqə məlumatı və şərhlər gizləndi', rv_recOffT: 'Yazı rejimi bağlandı', rv_recNote: 'Yazı rejimi — şəxsi qeydlər gizlidir, trendlər qalır.',
    rv_mark: 'Baxıldı', rv_marked: 'Baxıldı kimi qeyd edildi', rv_next: 'Növbəti: {name}', rv_thisCi: 'Bu check-in', rv_7d: '7 gün', rv_2w: '2 həftə', rv_4w: '4 həftə',
    rv_training: 'Məşq', rv_sessDone: 'məşq edildi', rv_allDone: 'Hamısı tamamlanıb', rv_partMiss: '{a} qismən · {b} buraxılıb', rv_noPlan: 'Bu dövrdə plan yoxdur',
    rv_progression: 'İrəliləyiş', rv_liftsUp: 'hərəkət artıb', rv_noCompare: 'Müqayisə üçün əvvəlki məşq yoxdur', rv_stalls: '{n} hərəkətdə durğunluq',
    rv_form: 'Forma yoxlaması', rv_videos: 'video', rv_noneSent: 'Göndərilməyib', rv_waiting: '{n} cavab gözləyir',
    rv_steps: 'Addım', rv_stepDays: '{a}/{b} gün hədəfdə', rv_noSteps: 'Addım yazılmayıb',
    rv_nutrition: 'Qidalanma', rv_daysLogged: '{a}/{b} gün yazılıb', rv_checklist: 'Gündəlik siyahı', rv_overall: 'ümumi {n}%',
    rv_weight: 'Bədən çəkisi', rv_since: '{d}-dən bəri', rv_fewWeights: 'Trend üçün ən azı 2 çəki lazımdır.',
    rv_over: 'Hədəfdən çox', rv_ckLeg: 'Siyahı: o gün edilənlər', rv_extra: 'Plandan kənar', rv_noLog: 'Yazılmayıb', rv_sets: '{a}/{b} set', rv_setsN: '{a} set',
    rv_bio: 'Bioəks-əlaqə', rv_bioTrend: 'son {n} check-in', rv_reflections: '{name} öz sözləri ilə', rv_photos: 'Bu check-in-in şəkilləri', rv_noPhotos: 'Bu check-in-də şəkil yoxdur', rv_vsFirst: 'İlk check-in ({d}) ilə müqayisə',
    rv_mealAdh: 'Menyuya uyğunluq — yemək-yemək', rv_lifts: 'Bütün hərəkətlər', rv_liftsHint: 'Qrafik üçün toxun', rv_best: 'Ən yaxşı set', rv_change: 'Dəyişiklik', rv_first: 'ilk dəfə', rv_stall: 'Durğunluq', rv_noLifts: 'Bu dövrdə çəki ilə məşq yazılmayıb.',
    rv_response: 'Cavab', rv_yourReply: 'Sənin cavabın', rv_replyPh: '{name} üçün cavab yaz…', rv_attach: 'Bu check-in-ə bağlı əməliyyatlar:', rv_aMacros: 'Makroları dəyiş', rv_aProgram: 'Proqramı düzəlt', rv_aPhotos: 'Daha yaxşı şəkil istə',
    rv_did_macros: 'Məşqçi makrolarını yenilədi', rv_did_program: 'Məşqçi proqramını düzəltdi', rv_did_photos: 'Məşqçi daha aydın şəkil istəyir',
    rv_videoLink: 'Video link əlavə et:', rv_videoHint: 'Loom, YouTube və ya Drive linki — tələbə check-in-də və mesajlarda açacaq.', rv_send: 'Cavabı göndər', rv_nothingSends: 'Sən göndərməsən heç nə getmir.', rv_badLink: 'Link https:// ilə başlamalıdır', rv_video: 'Məşqçinin videosu',
    rv_msgs: '{name} ilə mesajlar', rv_noCi: 'Cavab vermək üçün check-in yoxdur. Tələbə göndərəndə burada görünəcək.',
    rv_loadUp: 'Yük ↑', rv_repsUp: 'Təkrar ↑', rv_liftSub: '{n} məşq', rv_bestEver: 'Ən yaxşı set', rv_sinceFirst: 'İlk məşqdən bəri', rv_sessions: 'Məşqlər',
    rv_weighIns: 'Çəki ölçmələri', rv_wkRate: 'Həftəlik temp', rv_wkRateNo: 'Hələ kifayət qədər ölçmə yoxdur', rv_changeRange: 'Dövr ərzində dəyişiklik', rv_trendNote: 'trend, 7 günlük ortalama', rv_weighInsN: 'Ölçmələr', rv_lastAt: 'son: {d}',
    /* insights */
    in_avgN: '{n} günlük ortalama', in_loggedOnly: 'yalnız yazılan günlər', in_d: 'g', in_vsTarget: 'hədəfə görə', in_daysLogged: 'Yazılan günlər', in_avgProt: 'Ort. zülal', in_streak: 'Tam yazma seriyası', in_silent: 'Boş günlər',
    in_rule: 'Ortalamalar yalnız real yazılan günləri sayır — boş gün heç vaxt 0 kimi hesablanmır.', in_adherence: 'Makro uyğunluğu', in_goal: 'Hədəf',
    in_micros: 'Vitamin və minerallar', in_microSum: '{a}/{b} hədəfdə · son {n} yazılan gün · {c} çox aşağı', in_noData: 'məlumat yoxdur',
    in_microNote: 'Gündəlik norma faizi, yazılan günlərin ortalaması. Heç bir qidada olmayan maddə “məlumat yoxdur” göstərir, çatışmazlıq sayılmır.',
    /* checklist */
    hb_title: 'Gündəlik siyahı', hb_sub: 'Əlavələr və vərdişlər — tələbə hər gün ana səhifədə işarələyir.', hb_none: 'Hələ siyahı yoxdur.', hb_add: 'Əlavə et', hb_name: 'Ad (məs. Kreatin)', hb_dose: 'Doza',
    hb_presets: 'Tez əlavə', hb_stepGoal: 'Gündəlik addım hədəfi', hb_note: 'Əlavələri həkim məsləhəti ilə təyin et; burada yalnız xatırlatma kimi görünür.', hb_exists: 'Bu artıq siyahıdadır', hb_added: '“{n}” siyahıya əlavə edildi', hb_addSupp: '+ siyahıya',
    hb_p_creatine: 'Kreatin monohidrat', hb_p_d3: 'D3 vitamini', hb_p_mg: 'Maqnezium qlisinat', hb_p_omega: 'Omeqa-3', hb_p_water: 'Su', hb_p_sleep: 'Yuxu 7+ saat', hb_p_veg: 'Tərəvəz',
    hb_s_ca: 'Kalsium (və ya süd məhsulu)', hb_s_fe: 'Dəmirlə zəngin qida (həkimlə)', hb_s_b12: 'B12 vitamini', hb_s_c: 'C vitamini / meyvə', hb_s_veg: 'Narıncı/yaşıl tərəvəz', hb_s_k: 'Kalium: banan, kartof, paxlalı',
    /* meal outcomes */
    mw_q: 'Bu yeməklə nə oldu?', mw_amounts: 'Fərqli miqdarda yedim', mw_swap: 'Bu yeməyi dəyişdim', mw_other: 'Başqa şey yedim', mw_skip: 'Bu yeməyi buraxdım',
    mw_amountsSub: 'Nə qədər yediyini yaz — 0 yazsan, o qida sayılmır.', mw_planned: 'Planda', mw_swapSub: 'Məşqçinin həftəlik menyusundan eyni öğünün başqa variantı:', mw_noSwap: 'Menyuda bu öğünün başqa variantı yoxdur.',
    mw_skipped: 'Buraxıldı kimi qeyd edildi', mw_swapped: 'Öğün dəyişdirildi',
    msl_all: 'Tam yedi', msl_part: 'Fərqli miqdar', msl_amounts: 'Fərqli miqdar', msl_swap: 'Dəyişdirdi', msl_other: 'Başqa şey yedi', msl_skip: 'Buraxdı', msl_none: 'Qeyd yoxdur', msl_free: '',
    /* grocery */
    gr_btn: 'Alış-veriş', gr_title: 'Alış-veriş siyahısı', gr_n: '{n} gün', gr_sub: 'Məşqçinin menyusundan, {a} – {b}.', gr_other: 'Digər', gr_note: 'Çəkilər çiy/quru məhsul üçündür (adında “bişmiş” yazılmayıbsa).',
    /* workout log */
    pl_rir: 'RIR', pl_rest: 'İstirahət', pl_load: 'Yük (kq)', pl_restS: 'istirahət', pl_setsDone: '{a}/{b} set', pl_setByCoach: 'məşqçi təyin edib',
    pl_note: 'Qeyd', pl_swap: 'Dəyiş', pl_form: 'Forma', pl_hist: 'Tarixçə', pl_plates: 'Disklər', pl_beat: 'Son dəfədən yaxşı',
    pl_next: 'İstirahət. Növbəti: {n}-ci set · {w}{r}', pl_allSets: 'Bütün setlər bitdi — yadda saxla', pl_noteT: 'Qeyd və maşın ayarı', pl_noteSub: 'Oturacaq hündürlüyü, tutuş, hiss etdiklərin — dəyişənə qədər bu hərəkətdə qalır, məşqçi də görür.', pl_notePh: 'Məs.: oturacaq 4, dayaq 2-ci deşik',
    pl_title: 'Disk hesablayıcı', pl_sub: 'Taxdığın diskə toxun — cəmi özü hesablanır. Diskə toxunsan, çıxar.', pl_oneSide: 'bir tərəf', pl_aSide: 'hər tərəfə', pl_empty: 'Disk yoxdur', pl_barKg: '{n} kq qrif', pl_rest: '{n} kq çatmır',
    pl_typePh: 'Çəkini yaz, məs. 100', pl_solve: 'Diskləri tap', pl_last: 'Son dəfə', pl_bar: 'Qrif', pl_none: 'Yox', pl_loading: 'Yükləmə', pl_2side: '2 tərəfli', pl_1side: '1 tərəfli', pl_gymOut: 'Zalda bitib (toxun):',
    pl_clear: 'Təmizlə', pl_use: '{n} kq tətbiq et', pl_applied: 'Qalan setlərə {n} kq yazıldı', pl_tooLight: 'Çəki qrifdən yüngüldür',
    pl_wDone: 'Məşq bitdi', pl_vs: 'əvvəl', pl_vsLast: 'son dəfəyə görə', pl_great: 'Əla!',
    /* check-in */
    ci_goodWeek: 'Yaxşı həftə — uyğunluq {n}%', ci_goodSub: 'Qısa check-in kifayətdir: çəki, şəkil və bir neçə söz.', ci_full: 'Ətraflı doldur',
    ci_bio: 'Həftə necə keçdi', ci_bioSub: '1 — çox pis, 5 — əla. Ağrı üçün: 1 — yoxdur, 5 — güclü.', ci_refl: 'Öz sözlərinlə',
    ci_win: 'Bu həftənin ən böyük qələbəsi', ci_winPh: 'Məs.: bench rekordu, 7 gün yazdım', ci_miss: 'Nəyə əməl edə bilmədin və niyə?', ci_missPh: 'Məs.: çərşənbə az yatdım', ci_q: 'Məşqçiyə sualların', ci_qPh: 'İstənilən sual',
    /* food preferences */
    fp_title: 'Qida seçimləri', fp_sub: 'Məşqçi menyunu sevdiyin qidalardan qursun — 1 dəqiqəlik sorğu.', fp_doneSub: 'Məşqçi menyunu bunlara görə qurur.', fp_start: 'Doldur', fp_none: 'Tələbə qida seçimləri sorğusunu hələ doldurmayıb.',
    fp_intro: 'Nəyi sevirsən, nəyi yox — məşqçin planı ona görə qurur.', fp_likes: 'Sevdiyin qidalar', fp_likesPh: 'Məs.: toyuq, plov, qatıq, alma', fp_dislikes: 'Sevmədiklərin', fp_dislikesPh: 'Məs.: balıq, brokoli', fp_allergy: 'Allergiya / dözümsüzlük', fp_allergyPh: 'Məs.: laktoza, fındıq',
    fp_meals: 'Gündə neçə öğün', fp_cook: 'Yemək bişirməyə vaxt', fp_cook_15: '≤15 dəq', fp_cook_30: '~30 dəq', fp_cook_60: '1 saat+', fp_budget: 'Büdcə', fp_b_low: 'Qənaətli', fp_b_mid: 'Orta', fp_b_high: 'Fərq etmir'
  };
  var RU = {
    au_review: 'Обзор недели', au_insights: 'Анализ питания', au_habits: 'Ежедневный список',
    fibShort: 'Кл', f_day: 'День', f_ins: 'Анализ',
    ds_done: 'Сделано', ds_partial: 'Частично', ds_missed: 'Пропущено', ds_started: 'Начато', ds_planned: 'По плану', ds_rest: 'Отдых', ds_extra: 'Доп.',
    ks_on: 'В цели', ks_over: 'Выше цели', ks_under: 'Ниже цели', ks_none: 'Нет записей',
    sc_stress: 'Стресс', sc_pain: 'Боль в суставах',
    gr_night: 'Доброй ночи', gr_morning: 'Доброе утро', gr_afternoon: 'Добрый день', gr_evening: 'Добрый вечер',
    h_ciDue: 'Время чек-ина', h_ciIn: 'через {n} {d}', h_ciLate: 'просрочено на {n} {d}', h_kcalLeft: 'Осталось ккал', h_steps: 'Шаги', h_tapAdd: 'Записать', h_weight: 'Вес', h_weighIn: 'Взвеситься',
    h_today: 'Сегодня', h_train: 'Тренировки', h_weekOf: 'неделя с {d}', h_lastVol: 'Объём в прошлый раз', h_meals: 'Питание сегодня', h_seeAll: 'Все', h_logged: 'Записано', h_undo: 'Отменить', h_ate: 'Съел(а)',
    h_checklist: 'Ежедневный список', h_doneOf: '{a}/{b} сделано', h_upcoming: 'Впереди', h_tomorrowMeals: 'Питание на завтра', h_sessions: 'Тренировки на неделе', h_planBy: 'План на сегодня от тренера',
    h_stepsSub: 'Запишите шаги с телефона или часов. Цель: {n}.', h_weighInT: 'Утренний вес', h_weighSub: 'Утром, после туалета, до еды — так тренд точнее.', h_more: 'Подробнее',
    rv_cut: 'Сушка', rv_bulk: 'Масса', rv_maint: 'Поддержание', rv_compliance: 'Соблюдение',
    rv_submitted: 'отправлен {d} · чек-ин №{n} · {a} – {b}', rv_noCiYet: 'Чек-ина ещё нет — показана текущая неделя', rv_ciN: 'Чек-ин №{n}',
    rv_recOn: 'Режим записи вкл.', rv_recOff: 'Режим записи', rv_recOnT: 'Режим записи: контакты и комментарии скрыты', rv_recOffT: 'Режим записи выключен', rv_recNote: 'Режим записи — личные заметки скрыты, тренды остаются.',
    rv_mark: 'Просмотрено', rv_marked: 'Отмечено как просмотренное', rv_next: 'Далее: {name}', rv_thisCi: 'Этот чек-ин', rv_7d: '7 дней', rv_2w: '2 недели', rv_4w: '4 недели',
    rv_training: 'Тренировки', rv_sessDone: 'выполнено', rv_allDone: 'Всё выполнено', rv_partMiss: '{a} частично · {b} пропущено', rv_noPlan: 'В этот период плана нет',
    rv_progression: 'Прогресс', rv_liftsUp: 'упражнений выросло', rv_noCompare: 'Нет прошлых тренировок для сравнения', rv_stalls: 'застой в {n} упр.',
    rv_form: 'Проверка техники', rv_videos: 'видео', rv_noneSent: 'Не отправлено', rv_waiting: '{n} ждут ответа',
    rv_steps: 'Шаги', rv_stepDays: '{a}/{b} дн. в цели', rv_noSteps: 'Шаги не записаны',
    rv_nutrition: 'Питание', rv_daysLogged: 'записано {a}/{b} дн.', rv_checklist: 'Ежедневный список', rv_overall: 'всего {n}%',
    rv_weight: 'Вес тела', rv_since: 'с {d}', rv_fewWeights: 'Для тренда нужно минимум 2 взвешивания.',
    rv_over: 'Выше цели', rv_ckLeg: 'Список: выполнено в этот день', rv_extra: 'Вне плана', rv_noLog: 'Нет записей', rv_sets: '{a}/{b} подх.', rv_setsN: '{a} подх.',
    rv_bio: 'Самочувствие', rv_bioTrend: 'последние {n} чек-инов', rv_reflections: '{name} своими словами', rv_photos: 'Фото этого чек-ина', rv_noPhotos: 'В этом чек-ине нет фото', rv_vsFirst: 'Сравнение с первым чек-ином ({d})',
    rv_mealAdh: 'Соблюдение меню — по приёмам пищи', rv_lifts: 'Все упражнения', rv_liftsHint: 'Нажмите для графика', rv_best: 'Лучший подход', rv_change: 'Изменение', rv_first: 'впервые', rv_stall: 'Застой', rv_noLifts: 'В этот период нет записей с весом.',
    rv_response: 'Ответ', rv_yourReply: 'Ваш ответ', rv_replyPh: 'Ответ для {name}…', rv_attach: 'Действия по этому чек-ину:', rv_aMacros: 'Изменить макросы', rv_aProgram: 'Поправить программу', rv_aPhotos: 'Попросить фото лучше',
    rv_did_macros: 'Тренер обновил ваши макросы', rv_did_program: 'Тренер поправил программу', rv_did_photos: 'Тренер просит более чёткие фото',
    rv_videoLink: 'Ссылка на видео:', rv_videoHint: 'Loom, YouTube или Drive — ученик откроет в чек-ине и сообщениях.', rv_send: 'Отправить ответ', rv_nothingSends: 'Ничего не отправится без вас.', rv_badLink: 'Ссылка должна начинаться с https://', rv_video: 'Видео тренера',
    rv_msgs: 'Сообщения с {name}', rv_noCi: 'Нет чек-ина для ответа. Он появится здесь, когда ученик отправит.',
    rv_loadUp: 'Вес ↑', rv_repsUp: 'Повторы ↑', rv_liftSub: '{n} тренировок', rv_bestEver: 'Лучший подход', rv_sinceFirst: 'С первой тренировки', rv_sessions: 'Тренировки',
    rv_weighIns: 'Взвешивания', rv_wkRate: 'Темп в неделю', rv_wkRateNo: 'Пока мало взвешиваний', rv_changeRange: 'Изменение за период', rv_trendNote: 'тренд, среднее за 7 дней', rv_weighInsN: 'Взвешиваний', rv_lastAt: 'последнее: {d}',
    in_avgN: 'Среднее за {n} дн.', in_loggedOnly: 'только дни с записями', in_d: 'д', in_vsTarget: 'от цели', in_daysLogged: 'Дней с записями', in_avgProt: 'Ср. белок', in_streak: 'Серия полных дней', in_silent: 'Пустые дни',
    in_rule: 'Средние считают только реальные дни с записями — пустой день никогда не считается нулём.', in_adherence: 'Соблюдение макросов', in_goal: 'Цель',
    in_micros: 'Витамины и минералы', in_microSum: '{a}/{b} в норме · последние {n} дн. с записями · {c} очень низко', in_noData: 'нет данных',
    in_microNote: 'Процент суточной нормы, среднее по дням с записями. Нутриент, которого нет ни в одном продукте, показывает «нет данных», а не дефицит.',
    hb_title: 'Ежедневный список', hb_sub: 'Добавки и привычки — ученик отмечает каждый день на главной.', hb_none: 'Списка пока нет.', hb_add: 'Добавить', hb_name: 'Название (напр. Креатин)', hb_dose: 'Доза',
    hb_presets: 'Быстро добавить', hb_stepGoal: 'Цель по шагам в день', hb_note: 'Добавки назначайте по совету врача; здесь это только напоминание.', hb_exists: 'Уже есть в списке', hb_added: '«{n}» добавлено в список', hb_addSupp: '+ в список',
    hb_p_creatine: 'Креатин моногидрат', hb_p_d3: 'Витамин D3', hb_p_mg: 'Магний глицинат', hb_p_omega: 'Омега-3', hb_p_water: 'Вода', hb_p_sleep: 'Сон 7+ часов', hb_p_veg: 'Овощи',
    hb_s_ca: 'Кальций (или молочное)', hb_s_fe: 'Продукты с железом (с врачом)', hb_s_b12: 'Витамин B12', hb_s_c: 'Витамин C / фрукты', hb_s_veg: 'Оранжевые/зелёные овощи', hb_s_k: 'Калий: банан, картофель, бобовые',
    mw_q: 'Что случилось с этим приёмом пищи?', mw_amounts: 'Съел(а) другое количество', mw_swap: 'Заменил(а) этот приём', mw_other: 'Съел(а) что-то другое', mw_skip: 'Пропустил(а) этот приём',
    mw_amountsSub: 'Запишите, сколько съели — 0 значит продукт не учитывается.', mw_planned: 'По плану', mw_swapSub: 'Другой вариант этого приёма из недельного меню тренера:', mw_noSwap: 'В меню нет другого варианта этого приёма.',
    mw_skipped: 'Отмечено как пропущенное', mw_swapped: 'Приём пищи заменён',
    msl_all: 'Съел полностью', msl_part: 'Другое кол-во', msl_amounts: 'Другое кол-во', msl_swap: 'Заменил', msl_other: 'Съел другое', msl_skip: 'Пропустил', msl_none: 'Нет записи', msl_free: '',
    gr_btn: 'Покупки', gr_title: 'Список покупок', gr_n: '{n} дн.', gr_sub: 'По меню тренера, {a} – {b}.', gr_other: 'Другое', gr_note: 'Вес указан для сырых/сухих продуктов (если в названии нет «варёный»).',
    pl_rir: 'RIR', pl_rest: 'Отдых', pl_load: 'Вес (кг)', pl_restS: 'отдых', pl_setsDone: '{a}/{b} подх.', pl_setByCoach: 'назначил тренер',
    pl_note: 'Заметка', pl_swap: 'Заменить', pl_form: 'Техника', pl_hist: 'История', pl_plates: 'Блины', pl_beat: 'Лучше, чем в прошлый раз',
    pl_next: 'Отдых. Далее: подход {n} · {w}{r}', pl_allSets: 'Все подходы сделаны — сохраните', pl_noteT: 'Заметка и настройки тренажёра', pl_noteSub: 'Высота сиденья, хват, ощущения — остаётся на упражнении, пока не измените; тренер тоже видит.', pl_notePh: 'Напр.: сиденье 4, упор во 2-е отверстие',
    pl_title: 'Калькулятор блинов', pl_sub: 'Нажимайте на блины, которые повесили — сумма считается сама. Нажмите на блин на грифе, чтобы снять.', pl_oneSide: 'одна сторона', pl_aSide: 'на сторону', pl_empty: 'Без блинов', pl_barKg: 'гриф {n} кг', pl_rest: 'не хватает {n} кг',
    pl_typePh: 'Введите вес, напр. 100', pl_solve: 'Подобрать', pl_last: 'Прошлый раз', pl_bar: 'Гриф', pl_none: 'Нет', pl_loading: 'Загрузка', pl_2side: '2 стороны', pl_1side: '1 сторона', pl_gymOut: 'В зале закончились (нажмите):',
    pl_clear: 'Очистить', pl_use: 'Применить {n} кг', pl_applied: 'Оставшимся подходам записано {n} кг', pl_tooLight: 'Вес легче грифа',
    pl_wDone: 'Тренировка завершена', pl_vs: 'было', pl_vsLast: 'к прошлому разу', pl_great: 'Отлично!',
    ci_goodWeek: 'Хорошая неделя — соблюдение {n}%', ci_goodSub: 'Достаточно короткого чек-ина: вес, фото и пару слов.', ci_full: 'Заполнить подробно',
    ci_bio: 'Как прошла неделя', ci_bioSub: '1 — очень плохо, 5 — отлично. Для боли: 1 — нет, 5 — сильная.', ci_refl: 'Своими словами',
    ci_win: 'Главная победа недели', ci_winPh: 'Напр.: рекорд в жиме, записывал(а) 7 дней', ci_miss: 'Что не получилось соблюдать и почему?', ci_missPh: 'Напр.: в среду мало спал(а)', ci_q: 'Вопросы тренеру', ci_qPh: 'Любой вопрос',
    fp_title: 'Пищевые предпочтения', fp_sub: 'Пусть тренер составит меню из того, что вы любите — опрос на 1 минуту.', fp_doneSub: 'Тренер учитывает это в меню.', fp_start: 'Заполнить', fp_none: 'Ученик ещё не заполнил опрос о предпочтениях.',
    fp_intro: 'Что любите и что нет — тренер составит план с учётом этого.', fp_likes: 'Любимые продукты', fp_likesPh: 'Напр.: курица, плов, йогурт, яблоки', fp_dislikes: 'Не любите', fp_dislikesPh: 'Напр.: рыба, брокколи', fp_allergy: 'Аллергия / непереносимость', fp_allergyPh: 'Напр.: лактоза, фундук',
    fp_meals: 'Приёмов пищи в день', fp_cook: 'Время на готовку', fp_cook_15: '≤15 мин', fp_cook_30: '~30 мин', fp_cook_60: '1 час+', fp_budget: 'Бюджет', fp_b_low: 'Экономно', fp_b_mid: 'Средний', fp_b_high: 'Не важно'
  };
  var EN = {
    au_review: 'Weekly review', au_insights: 'Nutrition insights', au_habits: 'Daily checklist',
    fibShort: 'Fb', f_day: 'Day', f_ins: 'Insights',
    ds_done: 'Done', ds_partial: 'Partly done', ds_missed: 'Missed', ds_started: 'Started', ds_planned: 'Planned', ds_rest: 'Rest', ds_extra: 'Extra',
    ks_on: 'On target', ks_over: 'Over target', ks_under: 'Under target', ks_none: 'Not logged',
    sc_stress: 'Stress', sc_pain: 'Joint pain',
    gr_night: 'Good night', gr_morning: 'Good morning', gr_afternoon: 'Good afternoon', gr_evening: 'Good evening',
    h_ciDue: 'Check-in due', h_ciIn: 'due in {n} {d}', h_ciLate: 'overdue by {n} {d}', h_kcalLeft: 'Kcal left', h_steps: 'Steps', h_tapAdd: 'Add', h_weight: 'Weight', h_weighIn: 'Weigh in',
    h_today: 'Today', h_train: 'Train', h_weekOf: 'week of {d}', h_lastVol: 'Last time · total volume', h_meals: "Today's meals", h_seeAll: 'See all', h_logged: 'Logged', h_undo: 'Undo', h_ate: 'Ate it',
    h_checklist: "Today's checklist", h_doneOf: '{a}/{b} done', h_upcoming: 'Coming up', h_tomorrowMeals: "Tomorrow's meals", h_sessions: 'Sessions this week', h_planBy: "Today's plan by your coach",
    h_stepsSub: 'Enter the steps from your phone or watch. Goal: {n}.', h_weighInT: 'Morning weigh-in', h_weighSub: 'Mornings, after the bathroom, before food — keeps the trend honest.', h_more: 'More',
    rv_cut: 'Cut', rv_bulk: 'Bulk', rv_maint: 'Maintain', rv_compliance: 'Compliance',
    rv_submitted: 'Submitted {d} · check-in #{n} · {a} – {b}', rv_noCiYet: 'No check-in yet — showing this week', rv_ciN: 'Check-in #{n}',
    rv_recOn: 'Recording mode on', rv_recOff: 'Recording mode', rv_recOnT: 'Recording mode: contact details and comments hidden', rv_recOffT: 'Recording mode off', rv_recNote: 'Recording mode — internal notes hidden; the trends stay.',
    rv_mark: 'Mark reviewed', rv_marked: 'Marked as reviewed', rv_next: 'Next: {name}', rv_thisCi: 'This check-in', rv_7d: '7 days', rv_2w: '2 weeks', rv_4w: '4 weeks',
    rv_training: 'Training', rv_sessDone: 'sessions done', rv_allDone: 'All completed', rv_partMiss: '{a} partly · {b} missed', rv_noPlan: 'No plan in this period',
    rv_progression: 'Progression', rv_liftsUp: 'lifts up', rv_noCompare: 'No earlier session to compare', rv_stalls: 'stall on {n} lifts',
    rv_form: 'Form review', rv_videos: 'videos sent', rv_noneSent: 'None sent', rv_waiting: '{n} waiting for a reply',
    rv_steps: 'Steps', rv_stepDays: '{a}/{b} days on target', rv_noSteps: 'No steps logged',
    rv_nutrition: 'Nutrition', rv_daysLogged: '{a}/{b} days logged', rv_checklist: 'Daily checklist', rv_overall: '{n}% overall',
    rv_weight: 'Body weight', rv_since: 'since {d}', rv_fewWeights: 'The trend needs at least 2 weigh-ins.',
    rv_over: 'Over target', rv_ckLeg: 'Checklist: habits done that day', rv_extra: 'Off plan', rv_noLog: 'Not logged', rv_sets: '{a}/{b} sets', rv_setsN: '{a} sets',
    rv_bio: 'Biofeedback', rv_bioTrend: 'last {n} check-ins', rv_reflections: "Reflections — in {name}'s words", rv_photos: 'Photos this check-in', rv_noPhotos: 'Photos · none this check-in', rv_vsFirst: 'Against the first check-in ({d})',
    rv_mealAdh: 'Meal plan adherence, slot by slot', rv_lifts: 'All lifts', rv_liftsHint: 'Tap for the chart', rv_best: 'Best set', rv_change: 'Change', rv_first: 'first time', rv_stall: 'Stall', rv_noLifts: 'No weighted lifts logged in this period.',
    rv_response: 'Response', rv_yourReply: 'Your reply', rv_replyPh: 'Write your reply to {name}…', rv_attach: 'Attach structured actions — logged against this check-in:', rv_aMacros: 'Adjust macros', rv_aProgram: 'Tweak program', rv_aPhotos: 'Request better photos',
    rv_did_macros: 'Your coach adjusted your macros', rv_did_program: 'Your coach tweaked your program', rv_did_photos: 'Your coach asks for clearer photos',
    rv_videoLink: 'Attach a video link:', rv_videoHint: 'Loom, YouTube or Drive — it opens for the client on their check-in and in Messages.', rv_send: 'Send response', rv_nothingSends: 'Nothing sends without you.', rv_badLink: 'The link must start with https://', rv_video: "Coach's video",
    rv_msgs: 'Messages with {name}', rv_noCi: 'No check-in to answer yet. It shows up here when the client sends one.',
    rv_loadUp: 'Load ↑', rv_repsUp: 'Reps ↑', rv_liftSub: '{n} sessions', rv_bestEver: 'Best set', rv_sinceFirst: 'Since the first session', rv_sessions: 'Sessions',
    rv_weighIns: 'Weigh-ins', rv_wkRate: 'Weekly rate', rv_wkRateNo: 'Not enough weigh-ins yet', rv_changeRange: 'Change in range', rv_trendNote: 'trend, 7-day average', rv_weighInsN: 'Weigh-ins', rv_lastAt: 'last {d}',
    in_avgN: '{n}-day average', in_loggedOnly: 'logged days only', in_d: 'd', in_vsTarget: 'vs target', in_daysLogged: 'Days logged', in_avgProt: 'Avg protein', in_streak: 'Full-log streak', in_silent: 'Silent days',
    in_rule: 'Averages count real logging days only — silence never gets averaged in.', in_adherence: 'Macro adherence', in_goal: 'Goal',
    in_micros: 'Vitamins & minerals', in_microSum: '{a} of {b} on target · last {n} logged days · {c} running low', in_noData: 'No data',
    in_microNote: 'Share of the daily reference value, averaged over logged days. A nutrient no logged food carried reads “No data”, never a deficiency.',
    hb_title: 'Daily checklist', hb_sub: 'Supplements and habits — the client ticks them on the home screen every day.', hb_none: 'No checklist yet.', hb_add: 'Add item', hb_name: 'Name (e.g. Creatine)', hb_dose: 'Dose',
    hb_presets: 'Quick add', hb_stepGoal: 'Daily step goal', hb_note: 'Set supplements on medical advice; here they are a reminder only.', hb_exists: 'Already on the list', hb_added: '“{n}” added to the checklist', hb_addSupp: '+ checklist',
    hb_p_creatine: 'Creatine monohydrate', hb_p_d3: 'Vitamin D3', hb_p_mg: 'Magnesium glycinate', hb_p_omega: 'Omega-3', hb_p_water: 'Water', hb_p_sleep: 'Sleep 7+ h', hb_p_veg: 'Vegetables',
    hb_s_ca: 'Calcium (or dairy)', hb_s_fe: 'Iron-rich food (with a doctor)', hb_s_b12: 'Vitamin B12', hb_s_c: 'Vitamin C / fruit', hb_s_veg: 'Orange/green vegetables', hb_s_k: 'Potassium: banana, potato, legumes',
    mw_q: 'What happened with this meal?', mw_amounts: 'I ate different amounts', mw_swap: 'Swap this meal', mw_other: 'I ate something else', mw_skip: 'Skip this meal',
    mw_amountsSub: 'Enter what you ate — 0 means that food is not counted.', mw_planned: 'Planned', mw_swapSub: "Another version of this meal from your coach's week:", mw_noSwap: 'The plan has no other version of this meal.',
    mw_skipped: 'Marked as skipped', mw_swapped: 'Meal swapped',
    msl_all: 'Eaten as planned', msl_part: 'Different amounts', msl_amounts: 'Different amounts', msl_swap: 'Swapped', msl_other: 'Ate something else', msl_skip: 'Skipped', msl_none: 'Not logged', msl_free: '',
    gr_btn: 'Groceries', gr_title: 'Grocery list', gr_n: '{n} days', gr_sub: "From your coach's meal plan, {a} – {b}.", gr_other: 'Other', gr_note: 'Weights are raw/dry unless the name says cooked.',
    pl_rir: 'RIR', pl_rest: 'Rest', pl_load: 'Load (kg)', pl_restS: 'rest', pl_setsDone: '{a}/{b} sets', pl_setByCoach: 'set by your coach',
    pl_note: 'Note', pl_swap: 'Swap', pl_form: 'Form', pl_hist: 'History', pl_plates: 'Plates', pl_beat: 'Beat last time',
    pl_next: 'Rest. Next: set {n} · {w}{r}', pl_allSets: 'All sets done — save it', pl_noteT: 'Note & machine setup', pl_noteSub: 'Seat height, grip, how it felt — stays on the lift until you change it; your coach sees it too.', pl_notePh: 'E.g. seat 4, pad 2nd hole',
    pl_title: 'Plate calculator', pl_sub: 'Tap the plates you load — the total adds itself up. Tap a plate on the bar to take it off.', pl_oneSide: 'one side', pl_aSide: 'a side', pl_empty: 'No plates', pl_barKg: 'the {n} kg bar', pl_rest: '{n} kg short',
    pl_typePh: 'Type a weight, e.g. 100', pl_solve: 'Get plates', pl_last: 'Last time', pl_bar: 'Bar', pl_none: 'None', pl_loading: 'Loading', pl_2side: '2-sided', pl_1side: '1-sided', pl_gymOut: "Gym's out of (tap):",
    pl_clear: 'Clear', pl_use: 'Use {n} kg', pl_applied: '{n} kg set on the remaining sets', pl_tooLight: 'Lighter than the bar',
    pl_wDone: 'Workout done', pl_vs: 'vs', pl_vsLast: 'vs last time', pl_great: 'Great!',
    ci_goodWeek: 'Good week — {n}% compliance', ci_goodSub: 'A short check-in is enough: weight, photos and a few words.', ci_full: 'Fill in everything',
    ci_bio: 'How the week felt', ci_bioSub: '1 — very bad, 5 — great. For pain: 1 — none, 5 — strong.', ci_refl: 'In your own words',
    ci_win: 'Biggest win this week', ci_winPh: 'E.g. bench PR, logged all 7 days', ci_miss: "Anything you couldn't stick to, and why?", ci_missPh: 'E.g. sleep was short on Wednesday', ci_q: 'Questions for me', ci_qPh: 'Anything at all',
    fp_title: 'Food preferences', fp_sub: 'Let your coach build the meal plan from food you enjoy — a 1-minute survey.', fp_doneSub: 'Your coach builds the plan around these.', fp_start: 'Fill in', fp_none: "The client hasn't filled in the food preferences survey yet.",
    fp_intro: 'What you like and what you don’t — your coach plans around it.', fp_likes: 'Foods you like', fp_likesPh: 'E.g. chicken, plov, yogurt, apples', fp_dislikes: "Foods you don't like", fp_dislikesPh: 'E.g. fish, broccoli', fp_allergy: 'Allergies / intolerances', fp_allergyPh: 'E.g. lactose, hazelnuts',
    fp_meals: 'Meals a day', fp_cook: 'Time to cook', fp_cook_15: '≤15 min', fp_cook_30: '~30 min', fp_cook_60: '1 h+', fp_budget: 'Budget', fp_b_low: 'Tight', fp_b_mid: 'Medium', fp_b_high: "Doesn't matter"
  };
  var I = window.I18N || (typeof I18N !== 'undefined' ? I18N : null);
  if (!I) return;
  Object.assign(I.az, AZ); Object.assign(I.ru, RU); Object.assign(I.en, EN);
})();
/* weekly energy balance, calorie ring */
(function () {
  var I = window.I18N || (typeof I18N !== 'undefined' ? I18N : null); if (!I) return;
  Object.assign(I.az, {
    f_week: 'Həftə', cb_inProg: 'davam edir', cb_left: '{n} q qalıb', cb_over: '{n} q çox', cb_kLeft: 'kkal qalıb', cb_kOver: 'kkal çox', cb_eaten: 'Yedin', cb_goal: 'Hədəf',
    cb_title: 'Həftəlik balans', cb_thisWeek: 'bu həftə', cb_lostNow: 'Bu həftə ≈ {n} kq verirsən', cb_gainNow: 'Bu həftə ≈ {n} kq alırsan', cb_lost: '≈ {n} kq verdin', cb_gain: '≈ {n} kq aldın', cb_kept: 'Çəkini saxladın', cb_noLog: 'Bu həftə qida yazılmayıb',
    cb_deficit: 'defisit', cb_surplus: 'artıq', cb_daysN: '{n} gün yazılıb', cb_scale: 'Tərəzi (trend)', cb_scaleS: 'tərəzi', cb_avg: 'Ort. kkal/gün', cb_tdee: 'Norma (TDEE)', cb_plan: 'Plan', cb_planL: 'Planlı balans',
    cb_note: 'Saxlama norması ≈ {n} kkal/gün — boy, çəki, yaş və aktivliyə görə təxmini hesablanır. Yalnız qida yazılan, bitmiş günlər sayılır (bu gün gecə yarısından sonra qatılır); 7 700 kkal ≈ 1 kq.',
    cb_table: 'Həftə-həftə hesabat', cb_tableSub: 'Ortalama kalori hədəfə görə, balansdan hesablanan kq və tərəzinin göstərdiyi. Həftəyə toxun — yuxarıda açılır.', cb_train: '{a}/{b} məşq', cb_glance: 'Həftəm bir baxışda'
  });
  Object.assign(I.ru, {
    f_week: 'Неделя', cb_inProg: 'идёт', cb_left: 'осталось {n} г', cb_over: 'больше на {n} г', cb_kLeft: 'ккал осталось', cb_kOver: 'ккал сверх', cb_eaten: 'Съедено', cb_goal: 'Цель',
    cb_title: 'Баланс недели', cb_thisWeek: 'эта неделя', cb_lostNow: 'На этой неделе ≈ −{n} кг', cb_gainNow: 'На этой неделе ≈ +{n} кг', cb_lost: '≈ −{n} кг за неделю', cb_gain: '≈ +{n} кг за неделю', cb_kept: 'Вес сохранён', cb_noLog: 'На этой неделе нет записей питания',
    cb_deficit: 'дефицит', cb_surplus: 'профицит', cb_daysN: 'записано {n} дн.', cb_scale: 'Весы (тренд)', cb_scaleS: 'весы', cb_avg: 'Ср. ккал/день', cb_tdee: 'Норма (TDEE)', cb_plan: 'План', cb_planL: 'Плановый баланс',
    cb_note: 'Норма поддержания ≈ {n} ккал/день — оценка по росту, весу, возрасту и активности. Считаются только завершённые дни с записями (сегодня — после полуночи); 7 700 ккал ≈ 1 кг.',
    cb_table: 'Отчёт по неделям', cb_tableSub: 'Средние калории к цели, кг по балансу и по весам. Нажмите на неделю — она откроется выше.', cb_train: '{a}/{b} трен.', cb_glance: 'Моя неделя'
  });
  Object.assign(I.en, {
    f_week: 'Week', cb_inProg: 'in progress', cb_left: '{n} g left', cb_over: '{n} g over', cb_kLeft: 'kcal left', cb_kOver: 'kcal over', cb_eaten: 'Eaten', cb_goal: 'Goal',
    cb_title: 'Weekly balance', cb_thisWeek: 'this week', cb_lostNow: "You're on track to lose ≈ {n} kg this week", cb_gainNow: "You're on track to gain ≈ {n} kg this week", cb_lost: 'You lost ≈ {n} kg', cb_gain: 'You gained ≈ {n} kg', cb_kept: 'You held your weight', cb_noLog: 'No food logged this week',
    cb_deficit: 'deficit', cb_surplus: 'surplus', cb_daysN: '{n} days logged', cb_scale: 'Scale (trend)', cb_scaleS: 'scale', cb_avg: 'Avg kcal/day', cb_tdee: 'Maintenance', cb_plan: 'Plan', cb_planL: 'Planned balance',
    cb_note: 'Maintenance ≈ {n} kcal/day — estimated from height, weight, age and activity. Only finished logged days count (today joins after midnight); 7,700 kcal ≈ 1 kg.',
    cb_table: 'Week by week', cb_tableSub: 'Average calories vs the goal, kg from the balance and from the scale. Tap a week to open it above.', cb_train: '{a}/{b} sessions', cb_glance: 'My week at a glance'
  });
})();
/* own drafts, date-of-birth recovery, private body check-in, coach session comparison */
(function () {
  var I = window.I18N || (typeof I18N !== 'undefined' ? I18N : null); if (!I) return;
  Object.assign(I.az, {
    od_btn: 'Öz draftım', od_title: 'Öz idman draftlarım', od_pill: 'Öz proqram',
    od_sub: 'Məşqçinin proqramı ({days}) olduğu kimi qalır. Öz draftlarını boş günlərə qoy — həftədə hər ikisi görünəcək.',
    dob_d: 'Gün', dob_m: 'Ay', dob_y: 'İl',
    motherName: 'Doğum tarixiniz', motherNoteTitle: 'Diqqət, vacibdir:',
    motherNote: 'şifrənizi unutsanız, onu bərpa etmək üçün sizdən doğum tarixiniz (gün, ay, il) soruşulacaq. Zəhmət olmasa düzgün seçin. Tarix şifrələnmiş saxlanılır.',
    errMother: 'Doğum tarixinizi tam seçin (gün, ay və il)', motherSaveLater: 'Doğum tarixi saxlanmadı — profildə yenidən təyin edin',
    fpIntro: 'Telefon nömrənizi və qeydiyyatda seçdiyiniz doğum tarixinizi daxil edin. Düzgün olsa, dərhal yeni şifrə təyin edəcəksiniz.',
    fpNoAnswer: 'Doğum tarixini qeydiyyatda təyin etməmisiniz və ya uyğun gəlmir? Məşqçiyə sorğu göndərin:', fpUnavailable: 'Bu hesab üçün doğum tarixi təyin olunmayıb. Aşağıdan məşqçiyə sorğu göndərin.',
    recoveryAskTitle: 'Şifrə bərpası üçün doğum tarixinizi təyin edin', recoveryAsk: 'Şifrənizi unutsanız, doğum tarixiniz soruşulacaq və özünüz yeni şifrə təyin edə biləcəksiniz.', recoverySaved: 'Doğum tarixi saxlanıldı',
    ci_toCoach: 'Məşqçiyə göndər', ci_toSelf: 'Özüm üçün qeyd', ci_selfSub: 'Məşqçiyə getmir — yalnız özün görürsən, irəliləyiş qrafikinə düşür.',
    ci_selfTitle: 'Bədən qeydi', ci_selfIntro: 'Çəkini, ölçülərini və şəkillərini qeyd et — irəliləyişini əvvəlki ilə müqayisə edəcəksən.', ci_height: 'Boy (sm)', ci_notePh: 'Özün üçün qeyd (istəyə görə)',
    ci_saveSelf: 'Qeydi saxla', ci_selfPriv: 'Yalnız sən görürsən', ci_savedSelf: 'Bədən qeydi saxlanıldı', ci_selfHist: 'Bədən qeydlərim', ci_selfPill: 'Şəxsi',
    ci_selfPremium: 'Məşqçi ilə həftəlik check-in, cavab və yağ faizi, BMI, yağsız kütlə kimi ətraflı göstəricilər premiumdadır.',
    pr_simpleTitle: 'Çəki: başlanğıc → indi', pr_start: 'Başlanğıc', pr_now: 'İndi', pr_diff: 'Fərq', pr_overDays: '{n} gün ərzində', pr_wChart: 'Çəki trendi', pr_none: 'Hələ çəki qeydi yoxdur — ilk bədən qeydini et.',
    pr_premium: 'Yağ faizi, BMI, yağsız kütlə — premium', 
    lc_tab: 'Müqayisə', lc_a: 'Əvvəlki məşq', lc_b: 'Sonrakı məşq', lc_same: 'Eyni günün əvvəlkisi ilə', lc_prev: 'Bir əvvəlki məşqlə', lc_ex: 'Hərəkət', lc_change: 'Dəyişiklik', lc_trend: 'Son məşqlər',
    lc_top: 'Ən ağır', lc_reps: 'Təkrar', lc_vol: 'Həcm', lc_onlyA: 'yalnız əvvəlki məşqdə', lc_onlyB: 'yalnız sonrakı məşqdə', lc_free: 'Plandan kənar', lc_need2: 'Müqayisə üçün ən azı 2 məşq lazımdır.',
    lc_note: 'Həcm = çəki × təkrar (bütün setlər). Qrafik: hərəkətin son 10 məşqdə ən ağır seti (bədən çəkisi ilə — cəmi təkrar); nöqtələr müqayisə olunan iki məşqdir.'
  });
  Object.assign(I.ru, {
    od_btn: 'Мой драфт', od_title: 'Мои тренировки', od_pill: 'Своя программа',
    od_sub: 'Программа тренера ({days}) остаётся как есть. Ставьте свои драфты на свободные дни — в неделе видны оба.',
    dob_d: 'День', dob_m: 'Месяц', dob_y: 'Год',
    motherName: 'Дата рождения', motherNoteTitle: 'Внимание, важно:',
    motherNote: 'если забудете пароль, для восстановления спросят дату рождения (день, месяц, год). Выберите её правильно. Дата хранится в зашифрованном виде.',
    errMother: 'Выберите дату рождения полностью (день, месяц и год)', motherSaveLater: 'Дата рождения не сохранилась — укажите её в профиле',
    fpIntro: 'Введите номер телефона и дату рождения, указанную при регистрации. Если всё верно, сразу зададите новый пароль.',
    fpNoAnswer: 'Не указывали дату рождения или она не подходит? Отправьте запрос тренеру:', fpUnavailable: 'Для этого аккаунта дата рождения не указана. Отправьте запрос тренеру ниже.',
    recoveryAskTitle: 'Укажите дату рождения для восстановления пароля', recoveryAsk: 'Если забудете пароль, спросят дату рождения — и вы сами зададите новый.', recoverySaved: 'Дата рождения сохранена',
    ci_toCoach: 'Отправить тренеру', ci_toSelf: 'Только для себя', ci_selfSub: 'Тренеру не отправляется — видите только вы, попадает в график прогресса.',
    ci_selfTitle: 'Замер тела', ci_selfIntro: 'Записывайте вес, замеры и фото — и сравнивайте прогресс с прошлым.', ci_height: 'Рост (см)', ci_notePh: 'Заметка для себя (необязательно)',
    ci_saveSelf: 'Сохранить', ci_selfPriv: 'Видите только вы', ci_savedSelf: 'Замер сохранён', ci_selfHist: 'Мои замеры', ci_selfPill: 'Личное',
    ci_selfPremium: 'Еженедельный чек-ин с тренером, его ответ и подробные показатели (% жира, ИМТ, сухая масса) — в премиуме.',
    pr_simpleTitle: 'Вес: старт → сейчас', pr_start: 'Старт', pr_now: 'Сейчас', pr_diff: 'Разница', pr_overDays: 'за {n} дн.', pr_wChart: 'Тренд веса', pr_none: 'Пока нет записей веса — сделайте первый замер.',
    pr_premium: '% жира, ИМТ, сухая масса — премиум',
    lc_tab: 'Сравнение', lc_a: 'Прошлая тренировка', lc_b: 'Следующая тренировка', lc_same: 'С прошлым таким же днём', lc_prev: 'С предыдущей тренировкой', lc_ex: 'Упражнение', lc_change: 'Изменение', lc_trend: 'Последние',
    lc_top: 'Макс. вес', lc_reps: 'Повторы', lc_vol: 'Объём', lc_onlyA: 'только в прошлой', lc_onlyB: 'только в следующей', lc_free: 'Вне плана', lc_need2: 'Для сравнения нужно минимум 2 тренировки.',
    lc_note: 'Объём = вес × повторы (все подходы). График: лучший подход упражнения за последние 10 тренировок (со своим весом — сумма повторов); точки — две сравниваемые тренировки.'
  });
  Object.assign(I.en, {
    od_btn: 'My draft', od_title: 'My own workouts', od_pill: 'Own program',
    od_sub: "Your coach's program ({days}) stays as it is. Put your own drafts on the free days — the week shows both.",
    dob_d: 'Day', dob_m: 'Month', dob_y: 'Year',
    motherName: 'Date of birth', motherNoteTitle: 'Important:',
    motherNote: "if you forget your password, you'll be asked for your date of birth (day, month, year) to reset it. Please pick it correctly. It is stored encrypted.",
    errMother: 'Pick your full date of birth (day, month and year)', motherSaveLater: "Date of birth wasn't saved — set it again in your profile",
    fpIntro: 'Enter your phone number and the date of birth you chose at sign-up. If they match, you set a new password right away.',
    fpNoAnswer: "Didn't set a date of birth, or it doesn't match? Send a request to your coach:", fpUnavailable: 'No date of birth is set for this account. Send a request to your coach below.',
    recoveryAskTitle: 'Set your date of birth for password recovery', recoveryAsk: "If you forget your password, you'll be asked for it and can set a new one yourself.", recoverySaved: 'Date of birth saved',
    ci_toCoach: 'Send to coach', ci_toSelf: 'Just for me', ci_selfSub: 'Not sent to your coach — only you see it, and it feeds your progress chart.',
    ci_selfTitle: 'Body log', ci_selfIntro: 'Log your weight, measurements and photos — then compare your progress with before.', ci_height: 'Height (cm)', ci_notePh: 'A note for yourself (optional)',
    ci_saveSelf: 'Save entry', ci_selfPriv: 'Only you can see this', ci_savedSelf: 'Body log saved', ci_selfHist: 'My body log', ci_selfPill: 'Private',
    ci_selfPremium: 'Weekly check-ins with a coach, their reply and detailed metrics (body fat %, BMI, lean mass) are premium.',
    pr_simpleTitle: 'Weight: start → now', pr_start: 'Start', pr_now: 'Now', pr_diff: 'Change', pr_overDays: 'over {n} days', pr_wChart: 'Weight trend', pr_none: 'No weight logged yet — make your first body log.',
    pr_premium: 'Body fat %, BMI, lean mass — premium',
    lc_tab: 'Compare', lc_a: 'Earlier session', lc_b: 'Later session', lc_same: 'Previous same day', lc_prev: 'Previous session', lc_ex: 'Exercise', lc_change: 'Change', lc_trend: 'Recent',
    lc_top: 'Top weight', lc_reps: 'Reps', lc_vol: 'Volume', lc_onlyA: 'only in the earlier session', lc_onlyB: 'only in the later session', lc_free: 'Off plan', lc_need2: 'At least 2 sessions are needed to compare.',
    lc_note: "Volume = weight × reps over all sets. Chart: the lift's top set over its last 10 sessions (bodyweight lifts: total reps); the dots are the two sessions compared."
  });
})();
/* round 4 — muscle atlas (5th tab) and the exercise 3D muscle map */
Object.assign(I18N.az, {
  nav_atlas: 'Əzələlər', at_title: 'Əzələ atlası', at_sub: 'Modeli fırlat və əzələyə toxun: onu işlədən hərəkətlər görünəcək.',
  at_front: 'Ön', at_back: 'Arxa', at_side: 'Yan', at_reset: 'Sıfırla', at_hint: 'Barmaqla sürüşdür: fırlat · İki barmaq: yaxınlaşdır, sürüşdür · İki dəfə toxun: əzələyə yaxınlaş',
  at_pickT: 'Əzələyə toxun', at_exN: '{n} hərəkət', at_emptyT: 'Hansı əzələni işlətmək istəyirsən?', at_emptyS: 'Modeldə əzələyə toxun və ya yuxarıdakı qruplardan seç.',
  at_listNote: 'Yuxarıda bu əzələni ən izolə və ən ağır yükləyən hərəkətlərdir (progressive overload üçün ən yaxşıları), aşağıya doğru onu daha az işlədənlər. Faiz: hərəkətdə bu əzələnin payı.',
  at_all: 'Hamısını göstər ({n})', at_less: 'Qısalt', at_none: 'Kataloqda bu əzələni əsas işlədən ayrıca hərəkət yoxdur. O, əsasən başqa əzələlərə kömək edir və bədəni sabit saxlayır.',
  role_iso: 'İzolə', role_main: 'Əsas hədəf', role_strong: 'Güclü işləyir', role_help: 'Köməkçi', role_stab: 'Stabilizator',
  at_3d: '3D əzələ xəritəsi', at_err: '3D model yüklənmədi. İnterneti yoxlayıb yenidən açın.',
  at_credit: '3D model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Sadələşdirilib; enli kürək, qarının düz əzələsi və trapesiyanın üst və alt hissəsi əlavə qurulub.',
  hm_title: 'İşlədiyi əzələlər', hm_hi: 'Çox (70%+)', hm_mid: 'Orta (40–69%)', hm_lo: 'Az (40%-dən az)', hm_log: 'Bu hərəkəti qeyd et', hm_atlas: 'Atlasda aç',
  hm_none: 'Bu hərəkət üçün əzələ məlumatı yoxdur.', hm_notUsed: 'demək olar işləmir', hm_note: 'Faizlər EMG tədqiqatları və oynaq mexanikası əsasında təxminidir. Texnikadan və amplitudadan asılı olaraq dəyişə bilər.'
});
Object.assign(I18N.ru, {
  nav_atlas: 'Мышцы', at_title: 'Атлас мышц', at_sub: 'Вращайте модель и нажмите на мышцу: появятся упражнения для неё.',
  at_front: 'Спереди', at_back: 'Сзади', at_side: 'Сбоку', at_reset: 'Сбросить', at_hint: 'Проведите пальцем: вращать · Два пальца: приблизить, сдвинуть · Двойное нажатие: к мышце',
  at_pickT: 'Нажмите на мышцу', at_exN: '{n} упражн.', at_emptyT: 'Какую мышцу хотите прокачать?', at_emptyS: 'Нажмите на мышцу на модели или выберите группу выше.',
  at_listNote: 'Сверху: упражнения, которые нагружают мышцу изолированно и тяжелее всего (лучшие для прогрессии нагрузок), ниже: те, где она работает меньше. Процент: доля этой мышцы в упражнении.',
  at_all: 'Показать все ({n})', at_less: 'Свернуть', at_none: 'В каталоге нет упражнения, где эта мышца главная. Она в основном помогает другим мышцам и стабилизирует тело.',
  role_iso: 'Изоляция', role_main: 'Главная цель', role_strong: 'Сильно работает', role_help: 'Помогает', role_stab: 'Стабилизатор',
  at_3d: '3D-карта мышц', at_err: '3D-модель не загрузилась. Проверьте интернет и откройте снова.',
  at_credit: '3D-модель: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Упрощена; широчайшая, прямая мышца живота и верх и низ трапеции построены дополнительно.',
  hm_title: 'Работающие мышцы', hm_hi: 'Сильно (70%+)', hm_mid: 'Средне (40–69%)', hm_lo: 'Слабо (меньше 40%)', hm_log: 'Записать упражнение', hm_atlas: 'Открыть в атласе',
  hm_none: 'Нет данных о мышцах для этого упражнения.', hm_notUsed: 'почти не работает', hm_note: 'Проценты оценочные, по данным ЭМГ и механике суставов. Зависят от техники и амплитуды.'
});
Object.assign(I18N.en, {
  nav_atlas: 'Muscles', at_title: 'Muscle atlas', at_sub: 'Rotate the model and tap a muscle to see the exercises that work it.',
  at_front: 'Front', at_back: 'Back', at_side: 'Side', at_reset: 'Reset', at_hint: 'Drag: rotate · Two fingers: zoom and pan · Double-tap: zoom to a muscle',
  at_pickT: 'Tap a muscle', at_exN: '{n} exercises', at_emptyT: 'Which muscle do you want to train?', at_emptyS: 'Tap a muscle on the model or pick a group above.',
  at_listNote: 'At the top: the lifts that load this muscle most and most in isolation (best for progressive overload). Further down: lifts that use it less. Percent: this muscle\'s share of the lift.',
  at_all: 'Show all ({n})', at_less: 'Show less', at_none: 'No exercise in the catalog targets this muscle directly. It mostly assists other muscles and stabilises the body.',
  role_iso: 'Isolation', role_main: 'Main target', role_strong: 'Works hard', role_help: 'Assists', role_stab: 'Stabiliser',
  at_3d: '3D muscle map', at_err: 'The 3D model did not load. Check your connection and open it again.',
  at_credit: '3D model: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Simplified; latissimus dorsi, rectus abdominis and the upper and lower trapezius were added.',
  hm_title: 'Muscles worked', hm_hi: 'High (70%+)', hm_mid: 'Medium (40–69%)', hm_lo: 'Low (under 40%)', hm_log: 'Log this exercise', hm_atlas: 'Open in atlas',
  hm_none: 'No muscle data for this exercise.', hm_notUsed: 'barely used', hm_note: 'Percentages are estimates based on EMG studies and joint mechanics. They change with technique and range of motion.'
});
/* round 4b — add an exercise to a program day from the 3D sheet */
Object.assign(I18N.az, {
  ap_btn: 'Proqrama əlavə et', ap_label: 'Proqrama əlavə et', ap_sub: 'Hansı günə əlavə edək? İstənilən günü seçə bilərsən: məşqçinin günü də olar, öz draftın da.',
  ap_empty: 'Hələ proqram günün yoxdur. Yeni draft gün yarat, hərəkət ora düşəcək.', ap_coach: 'Məşqçinin günü', ap_own: 'Öz draftın', ap_noDay: 'həftə günü təyin edilməyib',
  ap_has: 'Artıq var', ap_newDay: 'Yeni draft gün yarat', ap_done: '"{d}" gününə əlavə olundu', ap_newDone: 'Yeni draft gün yaradıldı: həftə gününü seç',
  ap_mine: 'Öz əlavən', ap_aSub: 'Hansı tələbənin proqramına?', ap_search: 'Tələbə axtar', ap_days: 'gün', ap_aNoDays: 'Bu tələbənin hələ proqram günü yoxdur.',
  ap_aNewDay: 'Yeni gün yarat və əlavə et', ap_aDone: '{n}: "{d}" gününə əlavə olundu'
});
Object.assign(I18N.ru, {
  ap_btn: 'Добавить в программу', ap_label: 'Добавить в программу', ap_sub: 'В какой день добавить? Подойдёт любой: и день тренера, и ваш черновик.',
  ap_empty: 'Дней программы пока нет. Создайте новый черновой день, упражнение попадёт туда.', ap_coach: 'День тренера', ap_own: 'Ваш черновик', ap_noDay: 'день недели не выбран',
  ap_has: 'Уже есть', ap_newDay: 'Создать черновой день', ap_done: 'Добавлено в день «{d}»', ap_newDone: 'Черновой день создан: выберите день недели',
  ap_mine: 'Ваше', ap_aSub: 'В программу какого ученика?', ap_search: 'Поиск ученика', ap_days: 'дн.', ap_aNoDays: 'У этого ученика пока нет дней программы.',
  ap_aNewDay: 'Создать день и добавить', ap_aDone: '{n}: добавлено в день «{d}»'
});
Object.assign(I18N.en, {
  ap_btn: 'Add to program', ap_label: 'Add to program', ap_sub: 'Which day? Any day works: one of the coach\'s days or your own draft.',
  ap_empty: 'You have no program days yet. Create a new draft day and the exercise goes there.', ap_coach: 'Coach\'s day', ap_own: 'Your draft', ap_noDay: 'no weekday set',
  ap_has: 'Already there', ap_newDay: 'Create a new draft day', ap_done: 'Added to "{d}"', ap_newDone: 'New draft day created: pick its weekday',
  ap_mine: 'Yours', ap_aSub: 'Into which student\'s program?', ap_search: 'Search students', ap_days: 'days', ap_aNoDays: 'This student has no program days yet.',
  ap_aNewDay: 'Create a day and add', ap_aDone: '{n}: added to "{d}"'
});
/* round 5 — experience, weekly volume, weighted progress, swaps, muscle regions */
Object.assign(I18N.az, {
  exp0: '0–1 il', exp1: '1–3 il', exp2: '3+ il', exp_label: 'İdman təcrübəsi', exp_q: 'Neçə ildir məşq edirsən?',
  exp_why: 'Həftəlik set sayı buna görə seçilir: yeni başlayana daha çox set, təcrübəliyə daha az, amma daha ağır set.',
  exp_saved: 'Yadda saxlandı. Tövsiyə: əzələ başına həftədə {r} set', exp_err: 'İdman təcrübəni seç',
  vo_label: 'Həftəlik həcm', vo_title: 'Bu həftə əzələ başına setlər', vo_titleProg: 'Proqramın həftəlik həcmi', vo_how: 'Necə hesablanır?',
  vo_rangeLine: 'Səviyyə: {lvl} · tövsiyə: əzələ başına həftədə {a}–{b} set', vo_custom: 'məşqçi təyin edib', vo_sets: 'set',
  vo_left: '{n} set qalıb', vo_doneW: 'Tamamlandı', vo_st_none: '—', vo_st_low: 'Tövsiyədən az ({min}–{max})', vo_st_ok: 'Tövsiyə daxilində',
  vo_st_over: 'Tövsiyəni bir az aşırsan: bu əzələni önə çəkirsənsə normaldır', vo_st_much: 'Bu qədər setə ehtiyac yoxdur: əlavə setlər az fayda verir, bərpanı yavaşladır',
  vo_empty: 'Bu həftə hələ set yoxdur.', vo_missing: 'Proqramda yoxdur: {list}', vo_noSched: 'Həftə günləri təyin edilməyib: hər gün bir dəfə sayılır.',
  vo_sessWarn: '{day}: {g} üçün {n} set. Bir məşqdə ~{cap} setdən sonra fayda azalır, iki günə bölmək daha yaxşıdır.',
  vo_lvl: 'Təcrübə', vo_rec: 'Tövsiyə (set/həftə)', vo_tooMuch: 'Lazım deyil', vo_firstSet: '1-ci setin payı (2 setdə)',
  vo_how1: 'Hər əzələ qrupu üçün həftəlik setləri sayırıq. Əzələ hərəkətdə əsas işləyəndə (70%+) set 1 sayılır, köməkçi olanda (35–69%) 0,5. Tədqiqatlar da belə sayır.',
  vo_how2: 'Niyə səviyyəyə görə fərqlidir? Yeni başlayan seti uğursuzluğa (failure) yaxın apara bilmir, əzələni idarə etmək hələ çətindir, ona görə daha çox set lazımdır. 3+ il məşq edən hər seti 0–1 RIR-ə yaxın edir: hərəkət başına 1–2 ağır set kifayətdir.',
  vo_how3: 'Bir məşqdə bir əzələ üçün ~{cap} setdən sonra əlavə fayda azalır. Çox set yığılan günü iki günə böl.',
  vo_how4: 'İrəliləyiş: hərəkətin ilk seti ən önəmlisidir. Hər növbəti set əvvəlkindən az sayılır (0–1 il: ×0,7, 1–3 il: ×0,45, 3+ il: ×0,3). Məsələn, 2 set 100 kq × 10 əvəzinə 1 set 105 kq × 10 etsən, 3+ il səviyyədə nəticə 50% yox, ~20% az sayılır və yanında "amma +5 kq ağırlıq" yazılır.',
  vo_src: 'Mənbələr: Krieger 2010; Schoenfeld və b. 2017; Baz-Valle və b. 2022; Pelland və b. 2025; Remmert və b. 2025 (preprint).',
  vo_admT: 'Həftəlik set həcmi', vo_admSub: 'Təcrübə səviyyəsi tövsiyə aralığını seçir. Lazım olsa bu tələbə üçün öz aralığını yaz.',
  vo_admOwn: 'tələbənin cavabı: {v}', vo_admNone: 'tələbə hələ cavab verməyib', vo_admMin: 'Min set/həftə', vo_admMax: 'Maks set/həftə', vo_admEmpty: 'Boş saxlasan, tövsiyə işləyir',
  pr_kg: '+{kg} kq ağırlıq', pr_e1: 'güc (e1RM) +{p}%', pr_reps: '+{n} təkrar', pr_but: 'amma', pr_fewerSets: '{n} set az',
  sw_title: 'Hərəkəti əvəz et', sw_sub: '{ex} əvəzinə nə edəcəksən? Eyni əzələləri işlədənlər yuxarıdadır.', sw_reco: '{ex} ilə eyni əzələləri işlədənlər',
  sw_sameVol: 'həftəlik həcm eyni qalır', sw_all: 'Bütün hərəkətlər', sw_typeHint: 'Başqa hərəkət istəyirsənsə yuxarıda axtar.', sw_done: '{a} → {b} əvəz olundu', sw_from: 'əvəz edildi: {ex}',
  mreg_up: 'üst', mreg_mid: 'orta', mreg_low: 'alt', mreg_long: 'uzun baş', mreg_lat: 'yan baş', mreg_med: 'daxili baş'
});
Object.assign(I18N.ru, {
  exp0: '0–1 год', exp1: '1–3 года', exp2: '3+ лет', exp_label: 'Стаж тренировок', exp_q: 'Сколько лет вы тренируетесь?',
  exp_why: 'От этого зависит недельное число подходов: новичкам больше подходов, опытным — меньше, но тяжелее.',
  exp_saved: 'Сохранено. Рекомендация: {r} подходов в неделю на мышцу', exp_err: 'Выберите стаж тренировок',
  vo_label: 'Недельный объём', vo_title: 'Подходы на мышцу за эту неделю', vo_titleProg: 'Недельный объём программы', vo_how: 'Как считается?',
  vo_rangeLine: 'Уровень: {lvl} · рекомендация: {a}–{b} подходов в неделю на мышцу', vo_custom: 'задано тренером', vo_sets: 'подх.',
  vo_left: 'осталось {n} подх.', vo_doneW: 'Выполнено', vo_st_none: '—', vo_st_low: 'Меньше рекомендации ({min}–{max})', vo_st_ok: 'В пределах рекомендации',
  vo_st_over: 'Чуть больше рекомендации: нормально, если эта мышца в приоритете', vo_st_much: 'Столько подходов не нужно: лишние дают мало пользы и замедляют восстановление',
  vo_empty: 'На этой неделе подходов пока нет.', vo_missing: 'Нет в программе: {list}', vo_noSched: 'Дни недели не заданы: каждый день считается один раз.',
  vo_sessWarn: '{day}: {n} подх. на {g}. После ~{cap} подходов за тренировку польза падает, лучше разделить на два дня.',
  vo_lvl: 'Стаж', vo_rec: 'Рекомендация (подх./нед.)', vo_tooMuch: 'Не нужно', vo_firstSet: 'Доля 1-го подхода (из 2)',
  vo_how1: 'Считаем подходы в неделю на каждую группу мышц. Если мышца — основная в упражнении (70%+), подход = 1, если помогает (35–69%) — 0,5. Так же считают исследования.',
  vo_how2: 'Почему по-разному? Новичок ещё не может довести подход близко к отказу и плохо чувствует мышцу — ему нужно больше подходов. Тренирующийся 3+ лет делает каждый подход близко к 0–1 RIR: хватает 1–2 тяжёлых подходов на упражнение.',
  vo_how3: 'После ~{cap} подходов на одну мышцу за тренировку польза падает. Разделите такой день на два.',
  vo_how4: 'Прогресс: первый подход упражнения — самый важный. Каждый следующий считается меньше (0–1 год: ×0,7, 1–3 года: ×0,45, 3+ лет: ×0,3). Например, 1 подход 105 кг × 10 вместо 2 подходов 100 кг × 10 на уровне 3+ лет — это не −50%, а около −20%, и рядом видно «но +5 кг веса».',
  vo_src: 'Источники: Krieger 2010; Schoenfeld и др. 2017; Baz-Valle и др. 2022; Pelland и др. 2025; Remmert и др. 2025 (препринт).',
  vo_admT: 'Недельный объём подходов', vo_admSub: 'Стаж задаёт рекомендуемый диапазон. При необходимости задайте свой диапазон для этого ученика.',
  vo_admOwn: 'ответ ученика: {v}', vo_admNone: 'ученик ещё не ответил', vo_admMin: 'Мин. подх./нед.', vo_admMax: 'Макс. подх./нед.', vo_admEmpty: 'Пусто — действует рекомендация',
  pr_kg: '+{kg} кг веса', pr_e1: 'сила (e1RM) +{p}%', pr_reps: '+{n} повт.', pr_but: 'но', pr_fewerSets: 'на {n} подх. меньше',
  sw_title: 'Заменить упражнение', sw_sub: 'Чем заменить {ex}? Сверху — упражнения на те же мышцы.', sw_reco: 'На те же мышцы, что и {ex}',
  sw_sameVol: 'недельный объём не изменится', sw_all: 'Все упражнения', sw_typeHint: 'Ищите любое упражнение в поле выше.', sw_done: '{a} → {b}: заменено', sw_from: 'вместо: {ex}',
  mreg_up: 'верх', mreg_mid: 'середина', mreg_low: 'низ', mreg_long: 'длинная', mreg_lat: 'латеральная', mreg_med: 'медиальная'
});
Object.assign(I18N.en, {
  exp0: '0–1 year', exp1: '1–3 years', exp2: '3+ years', exp_label: 'Training experience', exp_q: 'How long have you been training?',
  exp_why: 'Your weekly sets are based on this: beginners get more sets, experienced lifters fewer but harder ones.',
  exp_saved: 'Saved. Recommended: {r} sets per muscle per week', exp_err: 'Pick your training experience',
  vo_label: 'Weekly volume', vo_title: 'Sets per muscle this week', vo_titleProg: 'Program weekly volume', vo_how: 'How is it counted?',
  vo_rangeLine: 'Level: {lvl} · recommended: {a}–{b} sets per muscle per week', vo_custom: 'set by your coach', vo_sets: 'sets',
  vo_left: '{n} sets left', vo_doneW: 'Done', vo_st_none: '—', vo_st_low: 'Below the recommendation ({min}–{max})', vo_st_ok: 'Within the recommendation',
  vo_st_over: 'A bit over the recommendation: fine if this muscle is a priority', vo_st_much: 'You don\'t need this many sets: extra sets add little and slow recovery',
  vo_empty: 'No sets this week yet.', vo_missing: 'Not in the program: {list}', vo_noSched: 'No weekdays set: each day counts once.',
  vo_sessWarn: '{day}: {n} sets for {g}. Past ~{cap} sets in one session the benefit drops; split it over two days.',
  vo_lvl: 'Experience', vo_rec: 'Recommended (sets/wk)', vo_tooMuch: 'Not needed', vo_firstSet: '1st set share (of 2)',
  vo_how1: 'We count weekly sets for each muscle group. When the muscle is a prime mover (70%+) a set counts 1, when it helps (35–69%) 0.5 — the way the studies count it.',
  vo_how2: 'Why by level? Beginners can\'t take a set close to failure yet and barely feel the muscle, so they need more sets. After 3+ years every set goes close to 0–1 RIR: 1–2 hard sets per exercise are enough.',
  vo_how3: 'Past ~{cap} sets for one muscle in a session the extra benefit drops. Split such a day in two.',
  vo_how4: 'Progress: the first set of an exercise matters most. Each next set counts less (0–1 y: ×0.7, 1–3 y: ×0.45, 3+ y: ×0.3). So 1 set of 105 kg × 10 instead of 2 sets of 100 kg × 10 is about −20% at 3+ years, not −50%, with "but +5 kg load" next to it.',
  vo_src: 'Sources: Krieger 2010; Schoenfeld et al. 2017; Baz-Valle et al. 2022; Pelland et al. 2025; Remmert et al. 2025 (preprint).',
  vo_admT: 'Weekly set volume', vo_admSub: 'The experience level picks the recommended range. Set your own range for this student if needed.',
  vo_admOwn: 'student\'s answer: {v}', vo_admNone: 'student hasn\'t answered yet', vo_admMin: 'Min sets/wk', vo_admMax: 'Max sets/wk', vo_admEmpty: 'Leave empty to use the recommendation',
  pr_kg: '+{kg} kg load', pr_e1: 'strength (e1RM) +{p}%', pr_reps: '+{n} reps', pr_but: 'but', pr_fewerSets: '{n} fewer sets',
  sw_title: 'Swap exercise', sw_sub: 'What instead of {ex}? Moves for the same muscles are on top.', sw_reco: 'Same muscles as {ex}',
  sw_sameVol: 'weekly volume stays the same', sw_all: 'All exercises', sw_typeHint: 'Search for any exercise above.', sw_done: '{a} → {b} swapped', sw_from: 'swapped from: {ex}',
  mreg_up: 'upper', mreg_mid: 'mid', mreg_low: 'lower', mreg_long: 'long', mreg_lat: 'lateral', mreg_med: 'medial'
});
/* round 5b — per-muscle weekly ranges, ≥ 2×/week split, credit by the muscle's % */
Object.assign(I18N.az, {
  exp_saved: 'Yadda saxlandı. Məsələn, döş üçün tövsiyə: həftədə {r} set',
  vo_rangeLine: 'Səviyyə: {lvl} · hər əzələnin öz tövsiyəsi var · hər əzələ həftədə ən azı {f} dəfə',
  vo_st_low: 'Tövsiyədən az ({min}–{max})', vo_st_ok: 'Tövsiyə daxilində ({min}–{max})',
  vo_st_over: 'Tövsiyədən bir az çox ({min}–{max}): bu əzələni önə çəkirsənsə normaldır',
  vo_fqT: 'Həftədə neçə məşqdə işlənir (1+ set olan günlər)',
  vo_fqWarn: '{g}: həftədə {n} dəfə işlənir. Maksimum inkişaf üçün ən azı 2 dəfə: hər məşqdə {a}–{b} set.',
  vo_sessWarn: '{day}: {g} üçün {n} set bir məşq üçün çoxdur. Setləri 2 günə böl: hər məşqdə {a}–{b} set.',
  vo_grp: 'Əzələ', vo_perSess: 'Hər məşqdə (2×)',
  vo_how1: 'Hər əzələ qrupu üçün həftəlik setləri sayırıq. Hərəkətin hədəf əzələsi (və 80%+ işləyən əzələ) tam 1 set alır, köməkçi əzələ öz faizi qədər: bench press-də triseps 60% işləyirsə, 1 set trisepsə 0,6 set sayılır. 20%-dən az işləyən (stabilizator) sayılmır.',
  vo_tiers: 'Niyə əzələyə görə fərqlidir (3+ il rəqəmləri)? 6 set: {a}, çünki preslər və dartmalar bunları onsuz da güclü işlədir. 8 set: {b}. 10 set: {c}: böyük əzələ qrupları və ya az köməkçi iş alan, tez bərpa olan kiçik əzələlər.',
  vo_how2: 'Niyə səviyyəyə görə? Yeni başlayan seti uğursuzluğa (failure) yaxın apara bilmir, ona görə ona daha çox set lazımdır (0–1 il: ×1,5, 1–3 il: ×1,3). 3+ il məşq edən hər seti 0–1 RIR-ə yaxın edir: daha az, amma ağır set kifayətdir.',
  vo_fqHow: 'Tezlik: hər əzələ həftədə ən azı {f} dəfə işlənməlidir və həftəlik setlər bu günlərə bölünür: 6–12 set → hər məşqdə 3–6. Səbəb: bir məşqdə eyni əzələyə set artdıqca hər yeni setin faydası azalır, ~{cap} setdən sonra demək olar ki, artmır. Həftədə 2 dəfə 1 dəfədən daha yaxşı nəticə verib; eyni həcmdə 3 və daha çox dəfə əlavə üstünlük az verir.',
  vo_src: 'Mənbələr: Krieger 2010; Schoenfeld və b. 2016 (tezlik), 2017, 2019; Baz-Valle və b. 2022; Pelland və b. 2025; Remmert və b. 2025 (preprint).',
  vo_admSub: 'Təcrübə səviyyəsi hər əzələ üçün tövsiyə aralığını seçir. Lazım olsa, istədiyin əzələyə bu tələbə üçün öz aralığını yaz.',
  vo_admRec: 'Tövsiyə', vo_admMin: 'Min', vo_admMax: 'Maks', vo_admEmpty: 'Boş xana = tövsiyə işləyir.'
});
Object.assign(I18N.ru, {
  exp_saved: 'Сохранено. Например, для груди: {r} подходов в неделю',
  vo_rangeLine: 'Уровень: {lvl} · у каждой мышцы своя норма · каждую мышцу минимум {f} раза в неделю',
  vo_st_low: 'Меньше нормы ({min}–{max})', vo_st_ok: 'В пределах нормы ({min}–{max})',
  vo_st_over: 'Чуть больше нормы ({min}–{max}): нормально, если эта мышца в приоритете',
  vo_fqT: 'Сколько тренировок в неделю (дни с 1+ подходом)',
  vo_fqWarn: '{g}: {n} раз в неделю. Для максимального роста — минимум 2 раза: {a}–{b} подх. за тренировку.',
  vo_sessWarn: '{day}: {n} подх. на {g} — много для одной тренировки. Разделите на 2 дня: {a}–{b} подх. за тренировку.',
  vo_grp: 'Мышца', vo_perSess: 'За тренировку (2×)',
  vo_how1: 'Считаем подходы в неделю на каждую группу. Целевая мышца упражнения (и мышца с 80%+) получает 1 подход, помогающая — свою долю: если в жиме лёжа трицепс работает на 60%, 1 подход = 0,6 подхода на трицепс. Меньше 20% (стабилизаторы) не считается.',
  vo_tiers: 'Почему у мышц разные нормы (цифры для 3+ лет)? 6: {a} — жимы и тяги и так сильно их нагружают. 8: {b}. 10: {c} — крупные группы или мелкие, быстро восстанавливающиеся мышцы, которым мало достаётся косвенно.',
  vo_how2: 'Почему по уровню? Новичок ещё не может довести подход близко к отказу — ему нужно больше подходов (0–1 год ×1,5, 1–3 года ×1,3). Тренирующийся 3+ лет делает каждый подход близко к 0–1 RIR: хватает меньшего числа тяжёлых подходов.',
  vo_fqHow: 'Частота: каждую мышцу минимум {f} раза в неделю, недельные подходы делятся на эти дни: 6–12 → 3–6 за тренировку. Причина: с каждым новым подходом на ту же мышцу за тренировку польза падает, после ~{cap} почти не растёт. 2 раза в неделю дали лучший результат, чем 1; 3+ раза при том же объёме дают мало сверху.',
  vo_src: 'Источники: Krieger 2010; Schoenfeld и др. 2016 (частота), 2017, 2019; Baz-Valle и др. 2022; Pelland и др. 2025; Remmert и др. 2025 (препринт).',
  vo_admSub: 'Стаж задаёт норму для каждой мышцы. При необходимости задайте свой диапазон для нужной мышцы этого ученика.',
  vo_admRec: 'Норма', vo_admMin: 'Мин', vo_admMax: 'Макс', vo_admEmpty: 'Пустое поле = действует норма.'
});
Object.assign(I18N.en, {
  exp_saved: 'Saved. E.g. chest: {r} sets per week',
  vo_rangeLine: 'Level: {lvl} · each muscle has its own range · every muscle at least {f}× a week',
  vo_st_low: 'Below the range ({min}–{max})', vo_st_ok: 'Within the range ({min}–{max})',
  vo_st_over: 'A bit over the range ({min}–{max}): fine if this muscle is a priority',
  vo_fqT: 'Sessions per week that train it (days with 1+ set)',
  vo_fqWarn: '{g}: trained {n}× a week. For maximum growth train it at least 2×: {a}–{b} sets per session.',
  vo_sessWarn: '{day}: {n} sets for {g} is a lot for one session. Split it over 2 days: {a}–{b} sets each.',
  vo_grp: 'Muscle', vo_perSess: 'Per session (2×)',
  vo_how1: 'We count weekly sets per muscle group. The move\'s target muscle (and any muscle at 80%+) gets a full set, a helper gets its share: if the triceps works 60% in a bench press, 1 set = 0.6 triceps set. Under 20% (stabilisers) doesn\'t count.',
  vo_tiers: 'Why different per muscle (3+ year numbers)? 6: {a} — presses and pulls already train them hard. 8: {b}. 10: {c} — big groups, or small fast-recovering muscles that get little indirect work.',
  vo_how2: 'Why by level? Beginners can\'t take a set close to failure yet, so they need more sets (0–1 y ×1.5, 1–3 y ×1.3). After 3+ years every set goes close to 0–1 RIR: fewer, harder sets are enough.',
  vo_fqHow: 'Frequency: every muscle at least {f}× a week, with the weekly sets split over those days: 6–12 → 3–6 per session. Why: each extra set for the same muscle in one session adds less, and past ~{cap} almost nothing. Twice a week beat once a week; 3+ times at equal volume adds little.',
  vo_src: 'Sources: Krieger 2010; Schoenfeld et al. 2016 (frequency), 2017, 2019; Baz-Valle et al. 2022; Pelland et al. 2025; Remmert et al. 2025 (preprint).',
  vo_admSub: 'The experience level sets each muscle\'s range. Set your own range for any muscle of this student if needed.',
  vo_admRec: 'Recommended', vo_admMin: 'Min', vo_admMax: 'Max', vo_admEmpty: 'Empty = the recommendation applies.'
});
/* round 5c — helper sets ≤ 0.5, recommended sets per added exercise */
Object.assign(I18N.az, {
  rec_toast: '{ex}: {n} set tövsiyə olunur · {g} həftədə {a} → {b} set (tövsiyə {lo}–{hi})',
  vo_how1: 'Hər əzələ qrupu üçün həftəlik setləri sayırıq. Hərəkətin hədəf əzələsi tam 1 set alır. Köməkçi əzələ setdə işləyir, amma tükənişə (failure) getmir, ona görə tam sayılmır: güclü köməkçi (70%+, məsələn squat-da sağrı) 0,5 set, köməkçi (45–69%, məsələn bench press-də triseps) 0,3 set, daha az işləyən (stabilizator) sayılmır. 0,5 tədqiqatlarda ən dəqiq nəticə verən saymadır, köməkçi üçün bundan yuxarı vermirik.',
  vo_recHow: 'Yeni hərəkət əlavə edəndə set sayını özümüz təklif edirik: 3+ il üçün əsasən 2 set, 0–1 və 1–3 il üçün 3 set. Ağır, gec bərpa olan hərəkətlərdə set sayı aşağı saxlanılır, tez bərpa olan kiçik hərəkətlərdə həftə çatmırsa bir set artırıla bilər. Təklif həmin günün və həftənin planına uyğunlaşdırılır: məsələn, 3+ il səviyyədə döşə gündə 2 hərəkət × 2 set, həftədə 2 dəfə = 8 set.'
});
Object.assign(I18N.ru, {
  rec_toast: '{ex}: рекомендуем {n} подх. · {g} за неделю {a} → {b} (норма {lo}–{hi})',
  vo_how1: 'Считаем подходы в неделю на каждую группу. Целевая мышца упражнения получает 1 подход. Помогающая мышца работает, но не доходит до отказа, поэтому засчитывается не полностью: сильный помощник (70%+, например ягодицы в приседе) — 0,5, помощник (45–69%, например трицепс в жиме лёжа) — 0,3, слабее (стабилизаторы) — 0. 0,5 — подсчёт, лучше всего совпавший с исследованиями; выше для помощников не даём.',
  vo_recHow: 'При добавлении упражнения мы сами предлагаем число подходов: для 3+ лет в основном 2, для 0–1 и 1–3 лет — 3. В тяжёлых, долго восстанавливающихся упражнениях подходов меньше; в лёгких, быстро восстанавливающихся можно добавить один, если недели не хватает. Предложение подгоняется под день и неделю: например, на уровне 3+ лет грудь — 2 упражнения × 2 подхода за тренировку, 2 раза в неделю = 8.'
});
Object.assign(I18N.en, {
  rec_toast: '{ex}: {n} sets recommended · {g} this week {a} → {b} (range {lo}–{hi})',
  vo_how1: 'We count weekly sets per muscle group. The move\'s target muscle gets a full set. A helper muscle works in the set but doesn\'t reach failure, so it counts less: a strong helper (70%+, e.g. glutes in a squat) 0.5, a helper (45–69%, e.g. triceps in a bench press) 0.3, anything weaker (stabilisers) 0. 0.5 is the count that matched the research best; helpers never get more.',
  vo_recHow: 'When you add an exercise we suggest the sets: mostly 2 at 3+ years, 3 at 0–1 and 1–3 years. Heavy, slow-recovering lifts stay lower; light, fast-recovering moves can get one more set if the week is short. The suggestion fits the day and the week: e.g. at 3+ years chest = 2 exercises × 2 sets per session, twice a week = 8.'
});
/* 2026-12-11 — home water, estimated balance days, workout day summary */
Object.assign(I18N.az, { h_water: 'Su', h_waterSub: 'Günlük hədəf ≈ {n} L (çəkinin hər kq-ı üçün ~33 ml)', cb_estN: '{n} gün təxmini', cb_estL: 'Təxmini (yazılmayan gün)', cb_proj: 'Həftə sonuna proqnoz: {v} kq', ds_sets: 'set edildi', ds_better: 'keçən dəfədən yaxşı', ds_prs: 'rekord', ds_muscles: 'Bu gün işlənən əzələlər (set)' });
Object.assign(I18N.ru, { h_water: 'Вода', h_waterSub: 'Цель на день ≈ {n} л (~33 мл на кг веса)', cb_estN: '{n} дн. оценка', cb_estL: 'Оценка (день без записей)', cb_proj: 'Прогноз к концу недели: {v} кг', ds_sets: 'подходов', ds_better: 'лучше прошлого раза', ds_prs: 'рекорды', ds_muscles: 'Мышцы сегодня (подходы)' });
Object.assign(I18N.en, { h_water: 'Water', h_waterSub: 'Daily goal ≈ {n} L (~33 ml per kg body weight)', cb_estN: '{n} days estimated', cb_estL: 'Estimated (day not logged)', cb_proj: 'End-of-week forecast: {v} kg', ds_sets: 'sets done', ds_better: 'better than last time', ds_prs: 'records', ds_muscles: 'Muscles today (sets)' });
/* 2026-12-11b — short volume statuses, missing-muscle note, day muscle rows */
Object.assign(I18N.az, { vo_s_none: '—', vo_s_low: 'Az', vo_s_ok: 'Normal', vo_s_over: 'Bir az çox', vo_s_much: 'Çox', vo_missT: 'Önəmli: proqramında yoxdur', vo_missS: 'Əzələyə toxun və hərəkəti proqramına əlavə et.',
  ds_muscles: 'Bu gün işlənən əzələlər', dm_week: 'Həftə: {n} set · norma {a}–{b}', dm_next: 'Növbəti: {d} ({n} gün sonra)', dm_noNext: 'Bu həftə daha yoxdur' });
Object.assign(I18N.ru, { vo_s_none: '—', vo_s_low: 'Мало', vo_s_ok: 'Норма', vo_s_over: 'Чуть больше', vo_s_much: 'Много', vo_missT: 'Важно: нет в программе', vo_missS: 'Нажмите на мышцу и добавьте упражнение в программу.',
  ds_muscles: 'Мышцы сегодня', dm_week: 'Неделя: {n} подх. · норма {a}–{b}', dm_next: 'Следующая: {d} (через {n} дн.)', dm_noNext: 'На этой неделе больше нет' });
Object.assign(I18N.en, { vo_s_none: '—', vo_s_low: 'Low', vo_s_ok: 'On target', vo_s_over: 'A bit over', vo_s_much: 'Too much', vo_missT: 'Important: not in your program', vo_missS: 'Tap a muscle and add an exercise to your program.',
  ds_muscles: 'Muscles today', dm_week: 'Week: {n} sets · target {a}–{b}', dm_next: 'Next: {d} (in {n} days)', dm_noNext: 'Not again this week' });

/* 2026-12-12 — exercise picker tabs */
Object.assign(I18N.az, { pk_type: 'Növə görə', pk_mus: 'Əzələ bölgəsinə görə' });
Object.assign(I18N.ru, { pk_type: 'По типу', pk_mus: 'По мышцам' });
Object.assign(I18N.en, { pk_type: 'By type', pk_mus: 'By muscle' });

/* 2026-12-12b — progress bar vs last session */
Object.assign(I18N.az, { pd_label: 'Keçən dəfəyə görə (çəkili həcm)', pd_beat: 'Keçən dəfəni keçdin 💪', pd_need: 'Keçən dəfəyə çatmaq üçün daha {p}%' });
Object.assign(I18N.ru, { pd_label: 'К прошлому разу (взвеш. объём)', pd_beat: 'Прошлый раз превзойдён 💪', pd_need: 'До прошлого раза ещё {p}%' });
Object.assign(I18N.en, { pd_label: 'Vs last time (weighted volume)', pd_beat: 'You beat last time 💪', pd_need: '{p}% more to match last time' });

/* 2026-12-13 — invite link card on the coach's home */
Object.assign(I18N.az, { inv_title: 'Tələbələr üçün link', inv_sub: 'Kopyala və tələbələrə göndər: qeydiyyatdan keçirlər, sən təsdiqləyirsən.', inv_copyLink: 'Linki kopyala', inv_copyMsg: 'Dəvət mətnini kopyala', inv_share: 'Paylaş',
  inv_msg: 'Salam! brocoach tətbiqinə qoşul: {url}\n"Qeydiyyat"dan keç, təsdiqləyəndən sonra məşq və qida proqramın görünəcək. Rahat istifadə üçün səhifəni telefonun ana ekranına əlavə et.' });
Object.assign(I18N.ru, { inv_title: 'Ссылка для учеников', inv_sub: 'Скопируйте и отправьте ученикам: они регистрируются, вы подтверждаете.', inv_copyLink: 'Скопировать ссылку', inv_copyMsg: 'Скопировать приглашение', inv_share: 'Поделиться',
  inv_msg: 'Привет! Подключайся к brocoach: {url}\nПройди «Регистрацию» — после подтверждения откроются тренировки и питание. Добавь страницу на экран «Домой» для удобства.' });
Object.assign(I18N.en, { inv_title: 'Link for students', inv_sub: 'Copy it and send it to students: they sign up, you approve.', inv_copyLink: 'Copy link', inv_copyMsg: 'Copy invite text', inv_share: 'Share',
  inv_msg: 'Hi! Join brocoach: {url}\nSign up under "Register"; once I approve you, your training and nutrition plan will appear. Add the page to your Home Screen for easy access.' });

/* 2026-12-13b — coach section (locked), body & weight screen, my data / goal, rest timer */
Object.assign(I18N.az, { nav_checkin: 'Məşqçi',
  co_title: 'Məşqçi bölməsi', co_lockT: 'Məşqçi abunəliyi ilə açılır', co_lockS: 'Bu bölmə yalnız məşqçinin təsdiqlədiyi tələbələr üçündür. İçində:',
  co_f1: 'Həftəlik check-in: çəki, detallı ölçülər və şəkillər', co_f2: 'Məşqçidən fərdi rəy və cavablar', co_f3: 'Texnika videoları: məşqçi baxır, düzəliş yazır', co_f4: 'Şəkillərlə əvvəl / indi müqayisəsi', co_f5: 'Qida seçimləri anketi: menyu sənə görə qurulur', co_f6: 'Məşqçi ilə birbaşa yazışma',
  co_pending: 'Sorğun göndərilib. Məşqçi təsdiqləyəndə bölmə açılacaq.', co_chat: 'Məşqçiyə yaz', co_chatSub: 'Sual, rəy və ya problem: birbaşa məşqçiyə',
  co_photosT: 'Şəkillərlə irəliləyiş', co_first: 'Birinci', co_last: 'Son', co_analysis: 'Bədən analizi', co_analysisSub: 'Son ölçülərinə görə',
  m_shoulders: 'Çiyin', m_forearm: 'Ön qol', m_calf: 'Baldır',
  mh_shoulders: 'Çiyinlərin ən geniş yerindən, qollar sərbəst.', mh_forearm: 'Ön qolun ən qalın yerindən, dirsəyin bir az altından.', mh_calf: 'Baldırın ən qalın yerindən, ayaq yerdə.',
  sc_digest: 'Həzm', sc_motiv: 'Motivasiya', sc_adhT: 'Məşq planına əməl', sc_adhF: 'Qida planına əməl', ci_adh: 'Bu həftə plana nə qədər əməl etdin? (1 az, 5 tam)',
  bd_title: 'Bədən və çəki', bd_sub: 'Çəki, ölçülər və bədən analizi', bd_addW: 'Çəki yaz', bd_addM: 'Ölçü yaz', bd_hist: 'Qeydlər', bd_edit: 'Qeydi redaktə et', bd_new: 'Yeni ölçü',
  bd_date: 'Tarix', bd_none: 'Hələ qeyd yoxdur. İlk çəkini və ölçüləri yaz.', bd_open: 'Bədən analizi və qeydlər', bd_openSub: 'Çəki, ölçülər, yağ faizi, BMI', bd_note: 'Qeyd',
  bd_measHint: 'Yağ faizi üçün boyun və bel (qadınlarda omba da) lazımdır.', bd_onlyW: 'yalnız çəki', bd_saved: 'Qeyd yadda saxlandı', bd_all: 'Hamısı',
  pf_personal: 'Şəxsi məlumatlar', pf_goal: 'Hədəf', pf_goalEdit: 'Hədəfi dəyiş', pf_goalW: 'Hədəf çəki', pf_kcal: 'Gündəlik kalori', pf_eta: 'təxminən {n} həftə',
  pf_coachKcal: 'Kalorini məşqçin fərdi təyin edib. Hədəfi dəyişsən, məşqçin yeni plana baxacaq.', pf_newKcal: 'Yeni hesablama', pf_macros: 'Zülal {p} q · Yağ {f} q · Karb. {c} q',
  pf_measLatest: 'Son ölçülər', pf_update: 'Yenilə', pf_goalSaved: 'Hədəf yeniləndi, kalorilər yenidən hesablandı', pf_goalWPh: 'məs. 75', pf_pace: 'Həftəlik temp',
  rt_title: 'Dincəlmə', rt_left: '{t} qaldı', rt_big: 'Böyük əzələ hərəkəti: 3 dəq', rt_small: 'Kiçik əzələ hərəkəti: 2 dəq', rt_coach: 'Məşqçinin təyin etdiyi vaxt',
  rt_add: '+30 san', rt_skip: 'Bitir', rt_done: 'Dincəlmə bitdi', rt_doneB: 'Növbəti seti başla 💪', rt_ends: '{t}-də bitir', rt_start: 'Taymeri başlat', rt_auto: 'Set işarələnəndə taymer özü başlayır.' });
Object.assign(I18N.ru, { nav_checkin: 'Тренер',
  co_title: 'Раздел тренера', co_lockT: 'Открывается с подпиской на тренера', co_lockS: 'Этот раздел только для учеников, которых подтвердил тренер. Внутри:',
  co_f1: 'Еженедельный check-in: вес, подробные замеры и фото', co_f2: 'Личные отзывы и ответы тренера', co_f3: 'Видео техники: тренер смотрит и пишет правки', co_f4: 'Сравнение фото «было / стало»', co_f5: 'Анкета о еде: меню под вас', co_f6: 'Прямая переписка с тренером',
  co_pending: 'Заявка отправлена. Раздел откроется после подтверждения тренера.', co_chat: 'Написать тренеру', co_chatSub: 'Вопрос, отзыв или проблема — напрямую тренеру',
  co_photosT: 'Прогресс по фото', co_first: 'Первое', co_last: 'Последнее', co_analysis: 'Анализ тела', co_analysisSub: 'По последним замерам',
  m_shoulders: 'Плечи', m_forearm: 'Предплечье', m_calf: 'Голень',
  mh_shoulders: 'По самой широкой части плеч, руки свободно.', mh_forearm: 'По самой толстой части предплечья, чуть ниже локтя.', mh_calf: 'По самой толстой части икры, стоя.',
  sc_digest: 'Пищеварение', sc_motiv: 'Мотивация', sc_adhT: 'Выполнение тренировок', sc_adhF: 'Выполнение питания', ci_adh: 'Насколько вы следовали плану на этой неделе? (1 мало, 5 полностью)',
  bd_title: 'Тело и вес', bd_sub: 'Вес, замеры и анализ тела', bd_addW: 'Записать вес', bd_addM: 'Записать замеры', bd_hist: 'Записи', bd_edit: 'Изменить запись', bd_new: 'Новые замеры',
  bd_date: 'Дата', bd_none: 'Записей пока нет. Запишите первый вес и замеры.', bd_open: 'Анализ тела и записи', bd_openSub: 'Вес, замеры, % жира, ИМТ', bd_note: 'Заметка',
  bd_measHint: 'Для % жира нужны шея и талия (у женщин ещё бёдра).', bd_onlyW: 'только вес', bd_saved: 'Запись сохранена', bd_all: 'Все',
  pf_personal: 'Личные данные', pf_goal: 'Цель', pf_goalEdit: 'Изменить цель', pf_goalW: 'Целевой вес', pf_kcal: 'Калории в день', pf_eta: 'примерно {n} нед.',
  pf_coachKcal: 'Калории вам задал тренер. Если смените цель, тренер пересмотрит план.', pf_newKcal: 'Новый расчёт', pf_macros: 'Белки {p} г · Жиры {f} г · Угл. {c} г',
  pf_measLatest: 'Последние замеры', pf_update: 'Обновить', pf_goalSaved: 'Цель обновлена, калории пересчитаны', pf_goalWPh: 'напр. 75', pf_pace: 'Темп в неделю',
  rt_title: 'Отдых', rt_left: 'осталось {t}', rt_big: 'Упражнение на крупные мышцы: 3 мин', rt_small: 'Упражнение на мелкие мышцы: 2 мин', rt_coach: 'Время задал тренер',
  rt_add: '+30 с', rt_skip: 'Хватит', rt_done: 'Отдых окончен', rt_doneB: 'Начинайте следующий подход 💪', rt_ends: 'закончится в {t}', rt_start: 'Запустить таймер', rt_auto: 'Таймер запускается сам, когда отмечаете подход.' });
Object.assign(I18N.en, { nav_checkin: 'Coach',
  co_title: 'Coach section', co_lockT: 'Unlocked with a coach subscription', co_lockS: 'This section is only for students your coach has approved. Inside:',
  co_f1: 'Weekly check-in: weight, detailed measurements and photos', co_f2: 'Personal feedback and replies from your coach', co_f3: 'Technique videos: your coach watches and corrects', co_f4: 'Before / now photo comparison', co_f5: 'Food preferences survey: a menu built around you', co_f6: 'Direct chat with your coach',
  co_pending: 'Request sent. This section opens once your coach approves you.', co_chat: 'Message your coach', co_chatSub: 'Questions, feedback or problems, straight to your coach',
  co_photosT: 'Photo progress', co_first: 'First', co_last: 'Latest', co_analysis: 'Body analysis', co_analysisSub: 'From your latest measurements',
  m_shoulders: 'Shoulders', m_forearm: 'Forearm', m_calf: 'Calf',
  mh_shoulders: 'Around the widest point of the shoulders, arms relaxed.', mh_forearm: 'Around the thickest part of the forearm, just below the elbow.', mh_calf: 'Around the thickest part of the calf, standing.',
  sc_digest: 'Digestion', sc_motiv: 'Motivation', sc_adhT: 'Training adherence', sc_adhF: 'Nutrition adherence', ci_adh: 'How well did you follow the plan this week? (1 barely, 5 fully)',
  bd_title: 'Body & weight', bd_sub: 'Weight, measurements and body analysis', bd_addW: 'Log weight', bd_addM: 'Log measurements', bd_hist: 'Entries', bd_edit: 'Edit entry', bd_new: 'New measurements',
  bd_date: 'Date', bd_none: 'No entries yet. Log your first weight and measurements.', bd_open: 'Body analysis & entries', bd_openSub: 'Weight, measurements, body fat, BMI', bd_note: 'Note',
  bd_measHint: 'Body fat needs neck and waist (and hips for women).', bd_onlyW: 'weight only', bd_saved: 'Entry saved', bd_all: 'All',
  pf_personal: 'Personal details', pf_goal: 'Goal', pf_goalEdit: 'Change goal', pf_goalW: 'Goal weight', pf_kcal: 'Daily calories', pf_eta: 'about {n} weeks',
  pf_coachKcal: 'Your coach set your calories. If you change your goal, your coach will review the plan.', pf_newKcal: 'New calculation', pf_macros: 'Protein {p} g · Fat {f} g · Carbs {c} g',
  pf_measLatest: 'Latest measurements', pf_update: 'Update', pf_goalSaved: 'Goal updated, calories recalculated', pf_goalWPh: 'e.g. 75', pf_pace: 'Weekly pace',
  rt_title: 'Rest', rt_left: '{t} left', rt_big: 'Big-muscle exercise: 3 min', rt_small: 'Small-muscle exercise: 2 min', rt_coach: 'Set by your coach',
  rt_add: '+30 s', rt_skip: 'Done', rt_done: 'Rest is over', rt_doneB: 'Start your next set 💪', rt_ends: 'ends at {t}', rt_start: 'Start timer', rt_auto: 'The timer starts by itself when you tick a set.' });
Object.assign(I18N.az, { subFree: 'Fərdi proqram, menyu, həftəlik check-in və məşqçi rəyi üçün məşqçiyə müraciət et.' });
Object.assign(I18N.ru, { subFree: 'Индивидуальная программа, меню, еженедельный check-in и отзывы тренера — с тренером.' });
Object.assign(I18N.en, { subFree: 'Personal program, menu, weekly check-ins and coach feedback, with a coach.' });

/* 2026-12-13c — create-program card, moved sessions, collapsed meals, quick-add meal */
Object.assign(I18N.az, { pm_title: 'Proqram yarat', pm_sub: 'Öz məşq günlərini (draft) yarat və həftənin günlərinə təyin et.', pm_subHave: 'Draftların və təyin olunduğu günlər. Günləri yalnız burada dəyiş.', pm_create: 'Yarat', pm_edit: 'Redaktə et', pm_noDay: 'gün təyin olunmayıb',
  wk_moved: 'Buraxılan gündən keçdi', wk_extra: 'Əlavə məşq', mc_items: 'qeyd', qa_mealQ: 'Hansı yeməyə əlavə olunsun? (seçməsən, saata görə)' });
Object.assign(I18N.ru, { pm_title: 'Создать программу', pm_sub: 'Создайте свои тренировочные дни (черновики) и назначьте их на дни недели.', pm_subHave: 'Ваши черновики и их дни. Дни меняются только здесь.', pm_create: 'Создать', pm_edit: 'Изменить', pm_noDay: 'день не назначен',
  wk_moved: 'Перенесено с пропущенного дня', wk_extra: 'Доп. тренировка', mc_items: 'зап.', qa_mealQ: 'В какой приём пищи добавить? (если не выбрать — по времени)' });
Object.assign(I18N.en, { pm_title: 'Create program', pm_sub: 'Create your own training days (drafts) and assign them to weekdays.', pm_subHave: 'Your drafts and their weekdays. Days are changed only here.', pm_create: 'Create', pm_edit: 'Edit', pm_noDay: 'no weekday yet',
  wk_moved: 'Moved from a missed day', wk_extra: 'Extra workout', mc_items: 'items', qa_mealQ: 'Add to which meal? (if you don\'t choose: by the time of day)' });

/* 2026-12-13d — steps & water history, step calories, home training card, kg volume line */
Object.assign(I18N.az, { hb_glasses: 'stəkan', hb_hist: 'Son 14 gün (toxun, həmin günü dəyiş)', hb_kcalHint: 'Addım sayını yaz, neçə kalori yandırdığını hesablayım.', hb_byW: '{kg} kq çəkiyə görə', h_openW: 'İdmana keç', pd_vol: 'Həcm: {a} → {b} kq ({d})' });
Object.assign(I18N.ru, { hb_glasses: 'стак.', hb_hist: 'Последние 14 дней (нажмите, чтобы изменить день)', hb_kcalHint: 'Введите шаги — посчитаю сожжённые калории.', hb_byW: 'при весе {kg} кг', h_openW: 'К тренировке', pd_vol: 'Объём: {a} → {b} кг ({d})' });
Object.assign(I18N.en, { hb_glasses: 'glasses', hb_hist: 'Last 14 days (tap to edit that day)', hb_kcalHint: 'Enter your steps and I\'ll work out the calories burned.', hb_byW: 'at {kg} kg', h_openW: 'Open training', pd_vol: 'Volume: {a} → {b} kg ({d})' });

/* 2026-12-13e — progress pill says total volume */
Object.assign(I18N.az, { pd_tot: 'ümumi həcm' });
Object.assign(I18N.ru, { pd_tot: 'общий объём' });
Object.assign(I18N.en, { pd_tot: 'total volume' });

/* 2026-12-13f — change the day's plan */
Object.assign(I18N.az, { pp_btn: 'Planı dəyiş', pp_auto: 'Avtomatik (tövsiyə)', pp_autoSub: 'buraxılan məşq varsa, o gəlir', pp_mine: 'Yalnız öz hərəkətlərim', pp_mineSub: 'Bu gün plan göstərilmir, yalnız əlavə etdiklərin' });
Object.assign(I18N.ru, { pp_btn: 'Сменить план', pp_auto: 'Автоматически (рекомендация)', pp_autoSub: 'если есть пропущенная, придёт она', pp_mine: 'Только мои упражнения', pp_mineSub: 'План на сегодня не показывается, только добавленное' });
Object.assign(I18N.en, { pp_btn: 'Change plan', pp_auto: 'Automatic (suggested)', pp_autoSub: 'a missed session comes here first', pp_mine: 'Only my own exercises', pp_mineSub: 'No plan today, only what you added' });

/* 2026-12-13h — own targets in the goal sheet; standard: men protein 1.8 g/kg, women fast cut fat 30 % */
Object.assign(I18N.az, { ge_macroT: 'Öz hədəflərim', ge_macroSub: 'Boş xana standartla hesablanır (yerində boz rəqəm). Yazdığın rəqəm sənin öz standartın kimi saxlanır.', ge_kcal: 'Kalori', ge_pkg: 'Zülal, q/kq', ge_fpct: 'Yağ, %', ge_reset: 'Standarta qaytar', ge_own: 'öz hədəfin', ge_errMac: 'Rəqəmlər uyğun deyil: kalori 1000–6000, zülal 0,8–3,5 q/kq, yağ 15–50%.', ge_errCarb: 'Zülal və yağ birlikdə kalorini keçir — birini azalt.', pf_macrosT: 'Makrolar',
  formulaNote: 'Mifflin-St Jeor × aktivlik; arıqlama: temp × 7700 / 7 kəsir (min. 1200 qadın / 1500 kişi); kökəlmə: +250 və ya daha çox. Zülal: kişi 1,8, qadın 1,6 q/kq. Yağ 27%; qadınlarda həftədə 0,75–1 kq arıqlamada 30% (artıq yağın yarısı zülaldan, yarısı karbohidratdan çıxılır). Qalanı karbohidrat. İstifadəçi öz kalori/zülal/yağ rəqəmlərini təyin edə bilər.' });
Object.assign(I18N.ru, { ge_macroT: 'Мои цели', ge_macroSub: 'Пустое поле считается по стандарту (серое число). Ваше число сохраняется как ваш стандарт.', ge_kcal: 'Калории', ge_pkg: 'Белок, г/кг', ge_fpct: 'Жиры, %', ge_reset: 'Вернуть стандарт', ge_own: 'ваша цель', ge_errMac: 'Проверьте числа: калории 1000–6000, белок 0,8–3,5 г/кг, жиры 15–50%.', ge_errCarb: 'Белок и жиры вместе больше калорий — уменьшите одно из них.', pf_macrosT: 'Макросы',
  formulaNote: 'Миффлин-Сан Жеор × активность; похудение: дефицит темп × 7700 / 7 (мин. 1200 жен. / 1500 муж.); набор: +250 и больше. Белок: муж. 1,8, жен. 1,6 г/кг. Жиры 27%; у женщин при похудении 0,75–1 кг/нед — 30% (лишний жир: половина из белка, половина из углеводов). Остальное — углеводы. Пользователь может задать свои калории/белок/жиры.' });
Object.assign(I18N.en, { ge_macroT: 'My own targets', ge_macroSub: 'An empty box uses the standard (the grey number). A number you enter is kept as your own standard.', ge_kcal: 'Calories', ge_pkg: 'Protein, g/kg', ge_fpct: 'Fat, %', ge_reset: 'Back to standard', ge_own: 'your own', ge_errMac: 'Check the numbers: calories 1000–6000, protein 0.8–3.5 g/kg, fat 15–50%.', ge_errCarb: 'Protein and fat together exceed the calories — lower one of them.', pf_macrosT: 'Macros',
  formulaNote: 'Mifflin-St Jeor × activity; lose: deficit pace × 7700 / 7 (min 1200 women / 1500 men); gain: +250 or more. Protein: men 1.8, women 1.6 g/kg. Fat 27%; women losing 0.75–1 kg/week 30% (the extra fat comes half off protein, half off carbs). The rest carbs. Users can set their own calories / protein / fat.' });

/* 2026-12-17a — supersets, warm-up, drop sets */
Object.assign(I18N.az, {"ss_t": "Superset", "ss_need": "Superset üçün ən azı iki hərəkətə {l} seç", "ss_how": "Dalbadal et, dincəlmə yalnız axırıncıdan sonra başlayır.", "ss_now": "Dincəlmədən: {ex}", "ss_rest": "Dincəl, sonra: {ex}", "wu_add": "İsinmə setləri əlavə et", "wu_t": "İsinmə", "wu_s": "İ", "wu_clear": "Sil", "wu_note": "Həcmə və tərəqqiyə sayılmır.", "wu_chip": "{n} isinmə", "ds_add": "Drop set", "ds_s": "drop"});
Object.assign(I18N.ru, {"ss_t": "Суперсет", "ss_need": "Для суперсета выберите {l} минимум у двух упражнений", "ss_how": "Делайте подряд, отдых начинается только после последнего.", "ss_now": "Без отдыха: {ex}", "ss_rest": "Отдых, затем: {ex}", "wu_add": "Добавить разминку", "wu_t": "Разминка", "wu_s": "Р", "wu_clear": "Убрать", "wu_note": "Не входит в объём и прогресс.", "wu_chip": "разминка: {n}", "ds_add": "Дроп-сет", "ds_s": "дроп"});
Object.assign(I18N.en, {"ss_t": "Superset", "ss_need": "Pick {l} on at least two exercises to make a superset", "ss_how": "Do them back to back, rest starts only after the last one.", "ss_now": "No rest: {ex}", "ss_rest": "Rest, then: {ex}", "wu_add": "Add warm-up sets", "wu_t": "Warm-up", "wu_s": "W", "wu_clear": "Remove", "wu_note": "Not counted in volume or progress.", "wu_chip": "{n} warm-up", "ds_add": "Drop set", "ds_s": "drop"});

/* 2026-12-17b — phone notifications, automatic messages (amt_*: same texts as backend/functions/push/rules.js) */
Object.assign(I18N.az, {"pu_title": "Bildirişləri aç", "pu_sub": "Məşq günü, check-in və məşqçinin cavabı telefonuna gəlsin, app bağlı olanda da.", "pu_subCoach": "Tələbə yazanda və ya check-in göndərəndə telefonuna bildiriş gəlsin.", "pu_btn": "Aç", "pu_on": "Bildirişlər açıldı", "pu_active": "Bu telefonda aktivdir", "pu_test": "Sınaq göndər", "pu_testText": "Bildirişlər işləyir", "pu_sent": "Göndərildi, telefona bax", "pu_none": "Göndərilmədi. Bildirişi söndürüb yenidən aç.", "am_title": "Avtomatik mesajlar", "am_sub": "Özü göndərilir, Bakı vaxtı ilə. Mətnə toxunub dəyişə bilərsən.", "am_rem": "Xatırlatmalar", "am_msg": "Sənin adından mesajlar", "am_at": "saat {h}:00 radələrində", "am_own": "öz mətnin", "am_std": "Standart mətn", "am_vars": "{ad} — tələbənin adı, {gun} — məşq gününün adı, {tarix} — abunəliyin son günü", "am_train": "Məşq günü", "am_checkin": "Check-in günü", "am_pay": "Abunəlik bitir (3 gün qalmış və son gün)", "am_d1": "Yeni tələbə: 1-ci gün", "am_d3": "Yeni tələbə: 3-cü gün", "am_d7": "Yeni tələbə: 7-ci gün", "am_missed": "Dünənki məşq buraxılıb", "am_idle": "3 gündür heç nə yazmır", "amt_train": "{ad}, bu gün məşq günüdür: {gun}", "amt_checkin": "{ad}, check-in vaxtıdır. Çəkini və şəkilləri göndər", "amt_pay": "Abunəliyin {tarix} tarixində bitir", "amt_d1": "{ad}, xoş gəldin! Bu gün yediklərini yazmağa başla, qalanını birlikdə quracağıq.", "amt_d3": "{ad}, necə gedir? Hər gün yazmaq nəticənin yarısıdır. Sualın varsa, mənə yaz.", "amt_d7": "{ad}, ilk həftən tamamdır! Çəkini yenilə, gör nə dəyişib.", "amt_missed": "{ad}, dünənki məşq qaldı. Narahat olma, bu gün edə bilərsən: {gun}", "amt_idle": "{ad}, 3 gündür yazmırsan. Hər şey qaydasındadır? Bu gün bir yemək yazmaqla qayıt."});
Object.assign(I18N.ru, {"pu_title": "Включите уведомления", "pu_sub": "День тренировки, check-in и ответ тренера придут на телефон, даже если приложение закрыто.", "pu_subCoach": "Уведомление придёт, когда ученик напишет или отправит check-in.", "pu_btn": "Включить", "pu_on": "Уведомления включены", "pu_active": "Включены на этом телефоне", "pu_test": "Проверить", "pu_testText": "Уведомления работают", "pu_sent": "Отправлено, посмотрите на телефон", "pu_none": "Не отправлено. Выключите и включите уведомления снова.", "am_title": "Автоматические сообщения", "am_sub": "Отправляются сами, по бакинскому времени. Нажмите на текст, чтобы изменить.", "am_rem": "Напоминания", "am_msg": "Сообщения от вашего имени", "am_at": "около {h}:00", "am_own": "ваш текст", "am_std": "Стандартный текст", "am_vars": "{ad} — имя ученика, {gun} — название дня тренировки, {tarix} — последний день подписки", "am_train": "День тренировки", "am_checkin": "День check-in", "am_pay": "Подписка заканчивается (за 3 дня и в последний день)", "am_d1": "Новый ученик: день 1", "am_d3": "Новый ученик: день 3", "am_d7": "Новый ученик: день 7", "am_missed": "Вчерашняя тренировка пропущена", "am_idle": "3 дня без записей", "amt_train": "{ad}, сегодня тренировка: {gun}", "amt_checkin": "{ad}, пора сделать check-in. Отправьте вес и фото", "amt_pay": "Подписка заканчивается {tarix}", "amt_d1": "{ad}, добро пожаловать! Начните записывать еду сегодня, остальное настроим вместе.", "amt_d3": "{ad}, как дела? Записи каждый день — половина результата. Есть вопрос — пишите мне.", "amt_d7": "{ad}, первая неделя позади! Обновите вес и посмотрите, что изменилось.", "amt_missed": "{ad}, вчерашняя тренировка осталась. Не страшно, сделайте сегодня: {gun}", "amt_idle": "{ad}, вы не записываете уже 3 дня. Всё в порядке? Начните снова с одного приёма пищи."});
Object.assign(I18N.en, {"pu_title": "Turn on notifications", "pu_sub": "Training days, check-ins and your coach's replies reach your phone even when the app is closed.", "pu_subCoach": "Get a notification when a student writes or sends a check-in.", "pu_btn": "Turn on", "pu_on": "Notifications are on", "pu_active": "On for this phone", "pu_test": "Send a test", "pu_testText": "Notifications work", "pu_sent": "Sent, check your phone", "pu_none": "Not sent. Turn notifications off and on again.", "am_title": "Automatic messages", "am_sub": "Sent by themselves, Baku time. Tap a text to change it.", "am_rem": "Reminders", "am_msg": "Messages in your name", "am_at": "around {h}:00", "am_own": "your text", "am_std": "Standard text", "am_vars": "{ad} — the student's name, {gun} — the training day's name, {tarix} — last day of the subscription", "am_train": "Training day", "am_checkin": "Check-in day", "am_pay": "Subscription ends (3 days before and on the day)", "am_d1": "New student: day 1", "am_d3": "New student: day 3", "am_d7": "New student: day 7", "am_missed": "Missed yesterday's workout", "am_idle": "No entries for 3 days", "amt_train": "{ad}, today is a training day: {gun}", "amt_checkin": "{ad}, time for your check-in. Send your weight and photos", "amt_pay": "Your subscription ends on {tarix}", "amt_d1": "{ad}, welcome! Start logging your food today, we will set up the rest together.", "amt_d3": "{ad}, how is it going? Logging every day is half of the result. Message me with any question.", "amt_d7": "{ad}, your first week is done! Update your weight and see what changed.", "amt_missed": "{ad}, yesterday's workout is still waiting. No worries, do it today: {gun}", "amt_idle": "{ad}, you have not logged for 3 days. Everything all right? Come back with one meal today."});

/* 2026-12-17c: progress score, focus and grip, swap for a day, workout session, cardio */
Object.assign(I18N.az, {"pr_kg": "+{kg} kq", "pr_heavier": "daha ağır çəki", "pr_fewerSets": "{n} set az", "pd_tot": "irəliləyiş", "pd_tot2": "İrəliləyiş", "lc_vol": "İrəliləyiş", "statVol": "Ümumi həcm", "pi_t": "İrəliləyiş necə hesablanır", "pi_1": "Təkrar × kilo cəmi yanlış mənzərə verir: 3-cü seti etməyəndə 33% geriləmiş kimi görünürsən. Halbuki effektin çoxu ilk 2 setdə yaranır. Ona görə hər setin öz payı var, ən güclü setdən başlayaraq:", "pi_set": "{n}-ci set", "pi_2": "Hər set əvvəlcə bir güc rəqəminə çevrilir: kilo × (1 + təkrar ÷ 30). Beləcə 100 × 10 ilə 105 × 8 müqayisə olunur. Keçən dəfə 3 set 100 × 10 etmisənsə:", "pi_ex": "Bu dəfə", "pi_new": "Yeni", "pi_old": "Köhnə", "pi_e1": "Cəmi 2 set (3-cü yoxdur)", "pi_e2": "Cəmi 1 set", "pi_e4": "Üstəgəl 4-cü set", "pi_3": "Çəki artıb təkrar azalıbsa, bu geriləmə sayılmır: çəki artımı ayrıca göstərilir. Fokus və ya tutuş fərqlidirsə, müqayisə olunmur.", "pi_src": "Mənbələr", "va_fo": "Fokus", "va_gr": "Tutuş / aparat başlığı", "va_add": "Özününkü", "va_other": "Başqa fokus və ya tutuşla (yalnız məlumat, müqayisəyə girmir):", "va_none": "Seçimsiz", "va_newT": "Öz tutuşun", "va_newS": "Bu hərəkət üçün ad yaz. Onun rəqəmləri ayrıca yadda qalacaq.", "va_ph": "məs. uzun V-dəmir", "sw_today": "Yalnız bu gün", "sw_thisDay": "Yalnız bu günün məşqi", "sw_always": "Həmişəlik", "sw_hasLog": "“{ex}” üçün bu gün yazılmış setlər silinəcək. Dəyişək?", "se_start": "Məşqə başla", "se_cont": "Məşqə davam et", "se_free": "Sərbəst məşq", "se_end": "Məşqi bitir", "se_more": "Ətraflı", "se_next": "Növbəti: {ex}", "se_allDone": "Bütün hərəkətlər bitdi", "se_emptyEnd": "Heç bir set qeyd olunmayıb. Məşq bağlansın?", "se_leftEnd": "Planda daha {n} set qalıb. Məşqi bitirək?", "se_mus": "Bu məşqin əzələləri", "se_week": "Bu həftə edilib: {n} set · tövsiyə {a}–{b}", "se_legD": "edildi", "se_legP": "planda", "cd_burn": "hərəkətdən yanan kalori", "cd_lift": "Güc məşqi", "cd_write": "Yaz", "cd_inCardio": "{n} addım kardionun içindədir", "cd_stepsHint": "{kg} kq ilə 10 000 addım ≈ {k} kkal", "cd_none": "Bu gün üçün kardio yazılmayıb.", "cd_add": "Kardio əlavə et", "cd_editT": "Kardio", "cd_week": "Son 7 gün", "cd_avgD": "orta {n} kkal/gün", "cd_opt": "(istəyə görə)", "cd_int": "İntensivlik", "cd_easy": "Yüngül", "cd_normal": "Orta", "cd_hard": "Ağır", "cd_need": "Dəqiqə və ya məsafə yaz", "ac_label": "Son 7 gün", "ac_title": "Aktivliyin və kalorin", "ac_need": "Hesablamaq üçün son 7 gündə ən azı {n} günün addımı lazımdır. İndi: {a}.", "ac_plan": "Profildəki səviyyə ({l})", "ac_real": "Əslində etdiyin", "ac_more": "Planından daha aktivsən.", "ac_less": "Planından daha az hərəkət edirsən.", "ac_same": "Aktivliyin plana uyğundur.", "ac_lMore": "Kalorini dəyişməsən, həftədə ≈ {n} kq daha sürətli arıqlayarsan.", "ac_lLess": "Kalorini dəyişməsən, həftədə ≈ {n} kq daha yavaş arıqlayarsan.", "ac_gLess": "Kalorini dəyişməsən, həftədə ≈ {n} kq daha az yığarsan.", "ac_gMore": "Kalorini dəyişməsən, həftədə ≈ {n} kq daha çox yığarsan.", "ac_kLess": "Kalorini dəyişməsən, həftədə ≈ {n} kq itirərsən.", "ac_kMore": "Kalorini dəyişməsən, həftədə ≈ {n} kq yığarsan.", "ac_on": "Hədəfinə indi {n} kkal əlavə olunub.", "ac_perDay": "gündə", "ac_apply": "Hədəfi {n} kkal et", "ac_undo": "Əvvəlki hədəfə qayıt", "ac_done": "Yeni hədəf: {n} kkal", "ac_undone": "Hədəf: {n} kkal", "ac_coach": "Kalorini məşqçin təyin edib. Bu hesab onda da görünür.", "ac_own": "Kalori hədəfini özün yazmısan. Onu profildən dəyişə bilərsən.", "ac_note": "Rəqəmlər təxminidir. Fərqin 70%-i götürülür, çünki bədən əlavə hərəkətin bir hissəsini kompensasiya edir.", "cb_act": "Bu həftənin hərəkətinə görə xərc: {n} kkal/gün", "wtSub": "Ox: eyni hərəkətin əvvəlki dəfəsi ilə irəliləyiş müqayisəsi"});
Object.assign(I18N.ru, {"pr_kg": "+{kg} кг", "pr_heavier": "вес больше", "pr_fewerSets": "на {n} подх. меньше", "pd_tot": "прогресс", "pd_tot2": "Прогресс", "lc_vol": "Прогресс", "statVol": "Общий объём", "pi_t": "Как считается прогресс", "pi_1": "Сумма «повторы × кг» обманывает: пропустил 3-й подход — и будто бы минус 33%. Но большая часть эффекта даётся первыми двумя. Поэтому у каждого подхода своя доля, начиная с самого сильного:", "pi_set": "{n}-й подход", "pi_2": "Каждый подход сначала превращается в одно число силы: кг × (1 + повторы ÷ 30). Так можно сравнить 100 × 10 и 105 × 8. Если в прошлый раз было 3 подхода 100 × 10:", "pi_ex": "В этот раз", "pi_new": "Новый", "pi_old": "Старый", "pi_e1": "Только 2 подхода (без 3-го)", "pi_e2": "Только 1 подход", "pi_e4": "Плюс 4-й подход", "pi_3": "Если вес вырос, а повторов меньше — это не откат: рост веса показывается отдельно. Разный фокус или хват не сравниваются.", "pi_src": "Источники", "va_fo": "Фокус", "va_gr": "Хват / рукоять", "va_add": "Своя", "va_other": "С другим фокусом или хватом (только для информации, не сравнивается):", "va_none": "Без выбора", "va_newT": "Своя рукоять", "va_newS": "Название для этого упражнения. Его результаты хранятся отдельно.", "va_ph": "напр. длинная V-рукоять", "sw_today": "Только сегодня", "sw_thisDay": "Только этот день", "sw_always": "Навсегда", "sw_hasLog": "Записанные сегодня подходы «{ex}» будут удалены. Заменить?", "se_start": "Начать тренировку", "se_cont": "Продолжить тренировку", "se_free": "Свободная тренировка", "se_end": "Завершить тренировку", "se_more": "Подробнее", "se_next": "Дальше: {ex}", "se_allDone": "Все упражнения сделаны", "se_emptyEnd": "Подходов пока нет. Закрыть тренировку?", "se_leftEnd": "По плану осталось ещё {n} подх. Завершить?", "se_mus": "Мышцы этой тренировки", "se_week": "За неделю сделано: {n} подх. · рекомендация {a}–{b}", "se_legD": "сделано", "se_legP": "в плане", "cd_burn": "сожжено движением", "cd_lift": "Силовая", "cd_write": "Внести", "cd_inCardio": "{n} шагов уже внутри кардио", "cd_stepsHint": "10 000 шагов при {kg} кг ≈ {k} ккал", "cd_none": "На этот день кардио не записано.", "cd_add": "Добавить кардио", "cd_editT": "Кардио", "cd_week": "Последние 7 дней", "cd_avgD": "в среднем {n} ккал/день", "cd_opt": "(по желанию)", "cd_int": "Интенсивность", "cd_easy": "Лёгкая", "cd_normal": "Средняя", "cd_hard": "Высокая", "cd_need": "Укажи минуты или расстояние", "ac_label": "Последние 7 дней", "ac_title": "Активность и калории", "ac_need": "Для расчёта нужны шаги хотя бы за {n} дня из последних 7. Сейчас: {a}.", "ac_plan": "Уровень в профиле ({l})", "ac_real": "На самом деле", "ac_more": "Ты активнее, чем в плане.", "ac_less": "Ты двигаешься меньше, чем в плане.", "ac_same": "Активность соответствует плану.", "ac_lMore": "Если не менять калории, вес будет уходить быстрее на ≈ {n} кг в неделю.", "ac_lLess": "Если не менять калории, вес будет уходить медленнее на ≈ {n} кг в неделю.", "ac_gLess": "Если не менять калории, набор будет меньше на ≈ {n} кг в неделю.", "ac_gMore": "Если не менять калории, набор будет больше на ≈ {n} кг в неделю.", "ac_kLess": "Если не менять калории, уйдёт ≈ {n} кг в неделю.", "ac_kMore": "Если не менять калории, прибавится ≈ {n} кг в неделю.", "ac_on": "Сейчас к цели добавлено {n} ккал.", "ac_perDay": "в день", "ac_apply": "Сделать цель {n} ккал", "ac_undo": "Вернуть прежнюю цель", "ac_done": "Новая цель: {n} ккал", "ac_undone": "Цель: {n} ккал", "ac_coach": "Калории задал тренер. Этот расчёт он тоже видит.", "ac_own": "Цель по калориям задана тобой. Её можно изменить в профиле.", "ac_note": "Цифры приблизительные. Берётся 70% разницы: часть лишней активности тело компенсирует.", "cb_act": "Расход с учётом активности недели: {n} ккал/день", "wtSub": "Стрелка: прогресс по сравнению с прошлым разом"});
Object.assign(I18N.en, {"pr_kg": "+{kg} kg", "pr_heavier": "heavier weight", "pr_fewerSets": "{n} fewer sets", "pd_tot": "progress", "pd_tot2": "Progress", "lc_vol": "Progress", "statVol": "Total volume", "pi_t": "How progress is measured", "pi_1": "Adding up reps × kg misleads: skip the 3rd set and you seem 33% weaker, although most of the effect comes from the first two. So each set has its own share, starting with the strongest:", "pi_set": "Set {n}", "pi_2": "Each set is first turned into one strength number: kg × (1 + reps ÷ 30). That makes 100 × 10 and 105 × 8 comparable. If last time was 3 sets of 100 × 10:", "pi_ex": "This time", "pi_new": "New", "pi_old": "Old", "pi_e1": "2 sets only (no 3rd)", "pi_e2": "1 set only", "pi_e4": "A 4th set added", "pi_3": "More weight for fewer reps is not a step back: the added weight is shown on its own. A different focus or grip is not compared.", "pi_src": "Sources", "va_fo": "Focus", "va_gr": "Grip / attachment", "va_add": "My own", "va_other": "With another focus or grip (information only, not compared):", "va_none": "No choice", "va_newT": "Your own attachment", "va_newS": "Name it for this exercise. Its numbers are kept separately.", "va_ph": "e.g. long V-bar", "sw_today": "Today only", "sw_thisDay": "This day only", "sw_always": "For good", "sw_hasLog": "The sets of “{ex}” logged that day will be deleted. Swap?", "se_start": "Start workout", "se_cont": "Continue workout", "se_free": "Free workout", "se_end": "Finish workout", "se_more": "Details", "se_next": "Next: {ex}", "se_allDone": "All exercises done", "se_emptyEnd": "No sets logged yet. Close the workout?", "se_leftEnd": "{n} planned sets are left. Finish anyway?", "se_mus": "Muscles in this workout", "se_week": "Done this week: {n} sets · recommended {a}–{b}", "se_legD": "done", "se_legP": "planned", "cd_burn": "burned by moving", "cd_lift": "Lifting", "cd_write": "Add", "cd_inCardio": "{n} steps are part of your cardio", "cd_stepsHint": "10,000 steps at {kg} kg ≈ {k} kcal", "cd_none": "No cardio logged for this day.", "cd_add": "Add cardio", "cd_editT": "Cardio", "cd_week": "Last 7 days", "cd_avgD": "{n} kcal a day on average", "cd_opt": "(optional)", "cd_int": "Intensity", "cd_easy": "Light", "cd_normal": "Moderate", "cd_hard": "Hard", "cd_need": "Enter minutes or distance", "ac_label": "Last 7 days", "ac_title": "Your activity and calories", "ac_need": "Needs steps on at least {n} of the last 7 days. So far: {a}.", "ac_plan": "Level in your profile ({l})", "ac_real": "What you really did", "ac_more": "You are more active than planned.", "ac_less": "You move less than planned.", "ac_same": "Your activity matches the plan.", "ac_lMore": "With the same calories you would lose ≈ {n} kg a week faster.", "ac_lLess": "With the same calories you would lose ≈ {n} kg a week slower.", "ac_gLess": "With the same calories you would gain ≈ {n} kg a week less.", "ac_gMore": "With the same calories you would gain ≈ {n} kg a week more.", "ac_kLess": "With the same calories you would lose ≈ {n} kg a week.", "ac_kMore": "With the same calories you would gain ≈ {n} kg a week.", "ac_on": "Your target currently includes {n} kcal.", "ac_perDay": "a day", "ac_apply": "Set the target to {n} kcal", "ac_undo": "Back to the previous target", "ac_done": "New target: {n} kcal", "ac_undone": "Target: {n} kcal", "ac_coach": "Your coach set the calories. The coach sees this calculation too.", "ac_own": "You set the calorie target yourself. You can change it in your profile.", "ac_note": "These are estimates. 70% of the difference is used, because the body makes up for part of extra activity.", "cb_act": "Expenditure with this week's activity: {n} kcal a day", "wtSub": "Arrow: progress against the previous time"});

/* 2026-12-17c: formula texts */
Object.assign(I18N.az, {"vo_how4": "İrəliləyiş: hər set güc rəqəminə çevrilir (kilo × (1 + təkrar ÷ 30)), sonra ən güclü set 70%, ikinci 22%, üçüncü 6%, dördüncü 2% sayılır. Çəki artıbsa, bu ayrıca göstərilir.", "lc_note": "İrəliləyiş: setlər güc rəqəminə çevrilir, ən güclü set 70%, ikinci 22%, üçüncü 6% sayılır. Qrafik: hərəkətin son 10 məşqdə ən ağır seti (bədən çəkisi ilə: cəmi təkrar); nöqtələr müqayisə olunan iki məşqdir."});
Object.assign(I18N.ru, {"vo_how4": "Прогресс: каждый подход превращается в число силы (кг × (1 + повторы ÷ 30)), затем самый сильный подход считается за 70%, второй за 22%, третий за 6%, четвёртый за 2%. Рост веса показывается отдельно.", "lc_note": "Прогресс: подходы переводятся в число силы, самый сильный считается за 70%, второй за 22%, третий за 6%. График: лучший подход за последние 10 тренировок (со своим весом: сумма повторов); точки: две сравниваемые тренировки."});
Object.assign(I18N.en, {"vo_how4": "Progress: each set becomes one strength number (kg × (1 + reps ÷ 30)); the strongest set counts 70%, the second 22%, the third 6%, the fourth 2%. Added weight is shown on its own.", "lc_note": "Progress: sets become strength numbers; the strongest counts 70%, the second 22%, the third 6%. Chart: the lift's top set over its last 10 sessions (bodyweight lifts: total reps); the dots are the two sessions compared."});

/* 2026-12-17d: cardio texts */
Object.assign(I18N.az, {"cd_opt": "istəyə görə", "cd_hint": "Dəqiqəni yaz, kalorini çəkinə görə hesablayım.", "ac_planS": "≈ {s} addım/gün + həftədə {h} saat məşq"});
Object.assign(I18N.ru, {"cd_opt": "по желанию", "cd_hint": "Укажи минуты — посчитаю калории по твоему весу.", "ac_planS": "≈ {s} шагов в день + {h} ч тренировок в неделю"});
Object.assign(I18N.en, {"cd_opt": "optional", "cd_hint": "Enter the minutes and the calories are worked out from your weight.", "ac_planS": "≈ {s} steps a day + {h} h of training a week"});

/* 2026-12-17d: set labels */
Object.assign(I18N.az, {"pi_set": "Set {n}"});
Object.assign(I18N.ru, {"pi_set": "Подход {n}"});
Object.assign(I18N.en, {"pi_set": "Set {n}"});

/* 2026-12-17e: challenge */
Object.assign(I18N.az, {"ch_day": "{n}-ci gün / {d}", "ch_starts": "{d} başlayır", "ch_over": "Bitdi", "ch_pitch": "Hər gün 10 xala qədər topla: yemək yaz, məşq et, addımla, su iç. Başqaları yalnız seçdiyin ləqəbi və xalını görür.", "ch_join": "Qoşul", "ch_more": "Ətraflı", "ch_joined": "Qoşulmusan. Ləqəbin: <b>{n}</b>", "ch_points": "xal", "ch_place": "yer", "ch_today": "bu gün", "ch_full": "tam gün", "ch_none": "Hazırda çağırış yoxdur.", "ch_todayT": "Bu günün xalları", "ch_rules": "Xallar necə yığılır", "ch_r_food": "Yemək yaz", "ch_s_food": "Günün kalorisinin ən azı yarısı yazılıbsa 3 xal, az yazılıbsa 1", "ch_r_train": "Məşq et", "ch_s_train": "Məşq, kardio və ya planlı istirahət günü", "ch_r_rest": "Bu gün istirahət günüdür, xal hesabındadır", "ch_r_steps": "Addımla", "ch_s_steps": "Hədəf {n} addım, yarısı 1 xal", "ch_r_water": "Su iç", "ch_s_water": "Hədəf {n} L, yarısı 1 xal", "ch_noKg": "Çəki və az yemək xal vermir. Burada davamlılıq qalib gəlir.", "ch_days": "Günlər", "ch_fullN": "{n} tam gün", "ch_table": "Cədvəl", "ch_nickNote": "Cədvəldə yalnız ləqəb və xal görünür. Məşqçi kimin kim olduğunu bilir.", "ch_nickEdit": "Ləqəbi dəyiş", "ch_leave": "Çıx", "ch_leaveQ": "Çağırışdan çıxırsan? Xalların silinəcək.", "ch_nobody": "Hələ qoşulan yoxdur.", "ch_you": "sən", "ch_nick": "Ləqəb", "ch_nickSub": "Digər iştirakçılar səni bu adla görəcək. Adını gizli saxlamaq istəyirsənsə, başqa söz yaz.", "ch_errNick": "Ən azı 2 hərf yaz.", "ch_errTaken": "Bu ləqəb tutulub, başqasını seç.", "ch_welcome": "Qoşuldun!", "ch_coachT": "Çağırışlar", "ch_coachSub": "Tələbələr ləqəblə qoşulur və hər gün 10 xala qədər yığır. Əsl adları yalnız sən görürsən.", "ch_new": "Yeni çağırış", "ch_name": "Adı", "ch_defName": "{n} günlük çağırış", "ch_len": "Müddət", "ch_start": "Başlama günü", "ch_noteT": "Qeyd və ya mükafat", "ch_notePh": "Məsələn: ilk üç yerə 1 ay endirim", "ch_ann": "Hamıya elan göndər", "ch_create": "Yarat", "ch_people": "{n} nəfər", "ch_noneYet": "Hələ çağırış yaratmamısan.", "ch_annText": "{t} {d} başlayır! Ana səhifədən qoşul.", "ch_delQ": "Çağırış və bütün xallar silinsin? Geri qaytarmaq olmur."});
Object.assign(I18N.ru, {"ch_day": "День {n} из {d}", "ch_starts": "Старт {d}", "ch_over": "Завершён", "ch_pitch": "Набирай до 10 баллов в день: записывай еду, тренируйся, ходи, пей воду. Другие видят только твой ник и баллы.", "ch_join": "Участвовать", "ch_more": "Подробнее", "ch_joined": "Ты участвуешь. Твой ник: <b>{n}</b>", "ch_points": "баллы", "ch_place": "место", "ch_today": "сегодня", "ch_full": "полных дней", "ch_none": "Сейчас нет челленджа.", "ch_todayT": "Баллы за сегодня", "ch_rules": "Как начисляются баллы", "ch_r_food": "Записывай еду", "ch_s_food": "Записана хотя бы половина калорий дня: 3 балла, меньше: 1", "ch_r_train": "Тренируйся", "ch_s_train": "Тренировка, кардио или день отдыха по плану", "ch_r_rest": "Сегодня день отдыха, он засчитан", "ch_r_steps": "Ходи", "ch_s_steps": "Цель {n} шагов, половина даёт 1 балл", "ch_r_water": "Пей воду", "ch_s_water": "Цель {n} л, половина даёт 1 балл", "ch_noKg": "Вес и недоедание баллов не дают. Здесь побеждает регулярность.", "ch_days": "Дни", "ch_fullN": "полных дней: {n}", "ch_table": "Таблица", "ch_nickNote": "В таблице видны только ник и баллы. Тренер знает, кто есть кто.", "ch_nickEdit": "Сменить ник", "ch_leave": "Выйти", "ch_leaveQ": "Выйти из челленджа? Баллы удалятся.", "ch_nobody": "Пока никто не участвует.", "ch_you": "ты", "ch_nick": "Ник", "ch_nickSub": "Так тебя увидят другие участники. Если хочешь скрыть имя, напиши другое слово.", "ch_errNick": "Минимум 2 буквы.", "ch_errTaken": "Этот ник занят, выбери другой.", "ch_welcome": "Ты участвуешь!", "ch_coachT": "Челленджи", "ch_coachSub": "Ученики участвуют под ником и набирают до 10 баллов в день. Настоящие имена видишь только ты.", "ch_new": "Новый челлендж", "ch_name": "Название", "ch_defName": "Челлендж на {n} дней", "ch_len": "Длительность", "ch_start": "День старта", "ch_noteT": "Заметка или приз", "ch_notePh": "Например: скидка на месяц первым трём местам", "ch_ann": "Отправить объявление всем", "ch_create": "Создать", "ch_people": "участников: {n}", "ch_noneYet": "Ты ещё не создал(а) челлендж.", "ch_annText": "{t}: старт {d}! Присоединяйся на главной странице.", "ch_delQ": "Удалить челлендж и все баллы? Вернуть нельзя."});
Object.assign(I18N.en, {"ch_day": "Day {n} of {d}", "ch_starts": "Starts {d}", "ch_over": "Finished", "ch_pitch": "Collect up to 10 points a day: log food, train, walk, drink water. Others only see your nickname and points.", "ch_join": "Join", "ch_more": "Details", "ch_joined": "You are in. Your nickname: <b>{n}</b>", "ch_points": "points", "ch_place": "place", "ch_today": "today", "ch_full": "full days", "ch_none": "There is no challenge right now.", "ch_todayT": "Today's points", "ch_rules": "How points work", "ch_r_food": "Log your food", "ch_s_food": "At least half of the day's calories logged: 3 points, less: 1", "ch_r_train": "Train", "ch_s_train": "A workout, cardio or a planned rest day", "ch_r_rest": "Today is a rest day, it counts", "ch_r_steps": "Walk", "ch_s_steps": "Goal {n} steps, half gives 1 point", "ch_r_water": "Drink water", "ch_s_water": "Goal {n} L, half gives 1 point", "ch_noKg": "Weight and eating less give no points. Consistency wins here.", "ch_days": "Days", "ch_fullN": "{n} full days", "ch_table": "Standings", "ch_nickNote": "The table shows only nicknames and points. Your coach knows who is who.", "ch_nickEdit": "Change nickname", "ch_leave": "Leave", "ch_leaveQ": "Leave the challenge? Your points will be deleted.", "ch_nobody": "Nobody has joined yet.", "ch_you": "you", "ch_nick": "Nickname", "ch_nickSub": "Other participants see you under this name. Pick another word to keep your name private.", "ch_errNick": "At least 2 letters.", "ch_errTaken": "This nickname is taken, pick another.", "ch_welcome": "You are in!", "ch_coachT": "Challenges", "ch_coachSub": "Students join with a nickname and collect up to 10 points a day. Only you see real names.", "ch_new": "New challenge", "ch_name": "Name", "ch_defName": "{n}-day challenge", "ch_len": "Length", "ch_start": "Start day", "ch_noteT": "Note or prize", "ch_notePh": "For example: a month discount for the top three", "ch_ann": "Send an announcement to everyone", "ch_create": "Create", "ch_people": "{n} people", "ch_noneYet": "You have not created a challenge yet.", "ch_annText": "{t} starts {d}! Join from the home page.", "ch_delQ": "Delete the challenge and all points? This cannot be undone."});

/* 2026-12-17f: barcode and label scanner */
Object.assign(I18N.az, {"sc_bar": "Barkod", "sc_label": "Etiket", "sc_hint": "Barkodu çərçivənin içinə sal, özü oxuyacaq.", "sc_fromPhoto": "Şəkildən oxu", "sc_type": "və ya nömrəni yaz", "sc_torch": "Fənər", "sc_noCam": "Kamera açılmadı. Barkodun şəklini seç və ya nömrəsini yaz.", "sc_reading": "Oxunur…", "sc_noCode": "Şəkildə barkod tapılmadı. Düz və yaxından çək və ya nömrəni yaz.", "sc_badCode": "Nömrə düz deyil. Barkodun altındakı bütün rəqəmləri yaz.", "sc_search": "Məhsul axtarılır…", "sc_found": "Tapıldı", "sc_fromOff": "Rəqəmləri etiketlə tutuşdur, fərqlidirsə düzəlt.", "sc_net": "İnternet bazasına qoşulmaq olmadı. Rəqəmləri etiketdən yaz.", "sc_shop": "Bu barkodu mağaza özü çap edib, məhsul tanınmır. Rəqəmləri etiketdən yaz.", "sc_new": "Bu məhsul bazada yoxdur. Rəqəmləri etiketdən yaz, növbəti dəfə barkodla tapılacaq.", "sc_labelSub": "Rəqəmləri qabın üstündəki cədvəldən yaz.", "sc_photo": "Cədvəlin şəklini çək", "sc_brand": "Marka (istəyə bağlı)", "sc_basis": "Rəqəmlər neçə q üçündür", "sc_portion": "Bir porsiya, q", "sc_save": "Yadda saxla və əlavə et", "sc_offSrc": "Mənbə: Open Food Facts (ODbL)", "sc_mism": "Etiketdə {a} kkal yazılıb, makrolardan isə {b} kkal çıxır. Rəqəmləri yoxla.", "sc_tooBig": "Rəqəmlər 100 q üçün çox böyükdür. Çəkini və dəyərləri yoxla.", "sc_consent": "Şəkil rəqəmləri oxumaq üçün süni intellekt xidmətinə (Anthropic) göndərilir. Biz şəkli saxlamırıq. Davam edək?", "sc_check": "Oxundu. Rəqəmləri etiketlə tutuşdur.", "sc_unread": "Cədvəl oxunmadı. Yaxından, işıqda və düz çək və ya rəqəmləri yaz.", "sc_limit": "Bu gün üçün şəkil limiti dolub. Rəqəmləri özün yaza bilərsən.", "sc_aiFail": "Şəkli oxumaq alınmadı. Bir azdan yenə yoxla və ya rəqəmləri yaz.", "a_products": "Məhsullar", "pr_wait": "Təsdiq gözləyən məhsullar", "pr_waitSub": "Tələbələrin etiketdən yazdığı məhsullar. Təsdiqləsən, hamı barkodla və axtarışda tapacaq.", "pr_none": "Yeni məhsul yoxdur.", "pr_ok": "Təsdiqlə", "pr_no": "Rədd et", "pr_noQ": "Məhsul siyahıdan silinsin? Tələbənin öz qeydi qalacaq.", "pr_base": "Ümumi baza", "pr_baseNone": "Hələ təsdiqlənmiş məhsul yoxdur.", "pr_hide": "Gizlət", "pr_show": "Göstər", "pr_hidden": "Gizli", "pr_byPhoto": "şəkildən oxunub", "pr_byHand": "əl ilə yazılıb", "pr_per100": "dəyərlər 100 q üçün", "pr_saveOk": "Yadda saxla və təsdiqlə", "pr_ai": "Etiketi şəkildən oxumaq", "pr_aiOn": "İşləyir. Hər tələbə gündə 15 şəkil oxuda bilər.", "pr_aiOff": "Hələ qoşulmayıb. Supabase-də Edge Functions → Secrets bölməsinə ANTHROPIC_API_KEY adı ilə öz açarını əlavə et. O vaxta qədər rəqəmlər əl ilə yazılır."});
Object.assign(I18N.ru, {"sc_bar": "Штрихкод", "sc_label": "Этикетка", "sc_hint": "Наведи рамку на штрихкод, он считается сам.", "sc_fromPhoto": "Прочитать с фото", "sc_type": "или введи номер", "sc_torch": "Фонарик", "sc_noCam": "Камера не открылась. Выбери фото штрихкода или введи номер.", "sc_reading": "Читаю…", "sc_noCode": "На фото нет штрихкода. Сними ровно и ближе или введи номер.", "sc_badCode": "Номер неверный. Введи все цифры под штрихкодом.", "sc_search": "Ищу продукт…", "sc_found": "Найдено", "sc_fromOff": "Сверь цифры с этикеткой и исправь, если отличаются.", "sc_net": "Не удалось связаться с базой в интернете. Введи цифры с этикетки.", "sc_shop": "Этот штрихкод напечатал магазин, продукт не распознать. Введи цифры с этикетки.", "sc_new": "Этого продукта нет в базе. Введи цифры с этикетки, в следующий раз он найдётся по штрихкоду.", "sc_labelSub": "Введи цифры из таблицы на упаковке.", "sc_photo": "Снять таблицу", "sc_brand": "Марка (необязательно)", "sc_basis": "На сколько г указаны цифры", "sc_portion": "Одна порция, г", "sc_save": "Сохранить и добавить", "sc_offSrc": "Источник: Open Food Facts (ODbL)", "sc_mism": "На этикетке {a} ккал, а по макросам выходит {b} ккал. Проверь цифры.", "sc_tooBig": "Слишком много для 100 г. Проверь вес и значения.", "sc_consent": "Фото отправляется сервису ИИ (Anthropic), чтобы прочитать цифры. Мы фото не храним. Продолжить?", "sc_check": "Прочитано. Сверь цифры с этикеткой.", "sc_unread": "Таблицу не удалось прочитать. Сними ближе, ровно и при свете или введи цифры.", "sc_limit": "Лимит фото на сегодня исчерпан. Цифры можно ввести самому.", "sc_aiFail": "Не удалось прочитать фото. Попробуй позже или введи цифры.", "a_products": "Продукты", "pr_wait": "Продукты на проверке", "pr_waitSub": "Продукты, которые ученики ввели с этикеток. После подтверждения их найдут все: по штрихкоду и в поиске.", "pr_none": "Новых продуктов нет.", "pr_ok": "Подтвердить", "pr_no": "Отклонить", "pr_noQ": "Убрать продукт из списка? Личная запись ученика останется.", "pr_base": "Общая база", "pr_baseNone": "Подтверждённых продуктов пока нет.", "pr_hide": "Скрыть", "pr_show": "Показать", "pr_hidden": "Скрыт", "pr_byPhoto": "прочитано с фото", "pr_byHand": "введено вручную", "pr_per100": "значения на 100 г", "pr_saveOk": "Сохранить и подтвердить", "pr_ai": "Чтение этикетки с фото", "pr_aiOn": "Работает. Каждый ученик может прочитать 15 фото в день.", "pr_aiOff": "Ещё не подключено. Добавь свой ключ в Supabase: Edge Functions → Secrets, имя ANTHROPIC_API_KEY. До этого цифры вводятся вручную."});
Object.assign(I18N.en, {"sc_bar": "Barcode", "sc_label": "Label", "sc_hint": "Place the barcode inside the frame, it reads by itself.", "sc_fromPhoto": "Read from a photo", "sc_type": "or type the number", "sc_torch": "Torch", "sc_noCam": "The camera did not open. Pick a photo of the barcode or type its number.", "sc_reading": "Reading…", "sc_noCode": "No barcode found in the photo. Take it straight and closer, or type the number.", "sc_badCode": "The number is not right. Type all digits under the barcode.", "sc_search": "Looking for the product…", "sc_found": "Found", "sc_fromOff": "Compare the numbers with the label and fix them if they differ.", "sc_net": "Could not reach the online database. Type the numbers from the label.", "sc_shop": "This barcode was printed by the shop, so the product is unknown. Type the numbers from the label.", "sc_new": "This product is not in the database. Type the numbers from the label and next time the barcode will find it.", "sc_labelSub": "Type the numbers from the table on the package.", "sc_photo": "Photograph the table", "sc_brand": "Brand (optional)", "sc_basis": "Numbers are for how many g", "sc_portion": "One serving, g", "sc_save": "Save and add", "sc_offSrc": "Source: Open Food Facts (ODbL)", "sc_mism": "The label says {a} kcal, but the macros give {b} kcal. Check the numbers.", "sc_tooBig": "Too much for 100 g. Check the weight and the values.", "sc_consent": "The photo is sent to an AI service (Anthropic) to read the numbers. We do not keep it. Continue?", "sc_check": "Done. Compare the numbers with the label.", "sc_unread": "The table could not be read. Take it closer, straight and in good light, or type the numbers.", "sc_limit": "Today's photo limit is used up. You can type the numbers yourself.", "sc_aiFail": "The photo could not be read. Try again later or type the numbers.", "a_products": "Products", "pr_wait": "Products waiting for you", "pr_waitSub": "Products students entered from labels. Once approved, everyone finds them by barcode and in search.", "pr_none": "No new products.", "pr_ok": "Approve", "pr_no": "Reject", "pr_noQ": "Remove the product from the list? The student's own entry stays.", "pr_base": "Shared list", "pr_baseNone": "No approved products yet.", "pr_hide": "Hide", "pr_show": "Show", "pr_hidden": "Hidden", "pr_byPhoto": "read from a photo", "pr_byHand": "typed by hand", "pr_per100": "values per 100 g", "pr_saveOk": "Save and approve", "pr_ai": "Reading labels from photos", "pr_aiOn": "Working. Each student can read 15 photos a day.", "pr_aiOff": "Not connected yet. Add your own key in Supabase: Edge Functions → Secrets, name ANTHROPIC_API_KEY. Until then the numbers are typed by hand."});

/* 2026-12-17g: extra cardio counts at half, steps only when logged daily */
Object.assign(I18N.az, {"ac_title": "Aktivlik və kalori", "ac2_lvl": "Səviyyən “{l}”: gündə ≈ {s} addım və məşq günlərin artıq normanın içindədir.", "ac2_cd": "Ekstra kardio", "ac2_cdS": "yandı ≈ {n} kkal, yarısı sayılır", "ac2_cdNone": "yazılmayıb", "ac2_stS": "orta {a}, səviyyən {b} sayır; artığın yarısı", "ac2_stNo": "{of} gündən {n}-də yazılıb: hər gün yazılmadığı üçün sayılmır", "ac2_tot": "Həftəlik balansa əlavə", "ac2_note": "Gündəlik hədəfin dəyişmir. Yanan kalorinin yarısı götürülür, çünki saat və düsturlar çox vaxt artıq göstərir, bədən də bir hissəsini gün ərzində az hərəkətlə qaytarır. Addımlar yalnız hər gün yazılanda sayılır: az və çox günlər bir-birini bağlayır.", "ac2_day": "Bu gün ekstra kardio ≈ {b} kkal yandı, yarısı ({n} kkal) sayılır. Hədəfin dəyişmir; gün bitəndə həftəlik balansa qatılır.", "cb_act2": "Ekstra kardio və addım bu həftə normana +{n} kkal qatıb."});
Object.assign(I18N.ru, {"ac_title": "Активность и калории", "ac2_lvl": "Твой уровень «{l}»: ≈ {s} шагов в день и тренировки уже внутри нормы.", "ac2_cd": "Дополнительное кардио", "ac2_cdS": "сожжено ≈ {n} ккал, считается половина", "ac2_cdNone": "не записано", "ac2_stS": "в среднем {a}, уровень учитывает {b}; половина излишка", "ac2_stNo": "записано {n} из {of} дн.: не каждый день, поэтому не считается", "ac2_tot": "Добавка к недельному балансу", "ac2_note": "Дневная цель не меняется. Берётся половина сожжённого: часы и формулы обычно завышают, а тело часть возвращает меньшим движением в течение дня. Шаги считаются, только если записываются каждый день: дни с малым и большим числом шагов уравновешивают друг друга.", "ac2_day": "Сегодня доп. кардио ≈ {b} ккал, считается половина ({n} ккал). Цель не меняется; после окончания дня это войдёт в недельный баланс.", "cb_act2": "Доп. кардио и шаги добавили к норме на этой неделе +{n} ккал."});
Object.assign(I18N.en, {"ac_title": "Activity and calories", "ac2_lvl": "Your level “{l}”: ≈ {s} steps a day and your training days are already in your maintenance.", "ac2_cd": "Extra cardio", "ac2_cdS": "burned ≈ {n} kcal, half is counted", "ac2_cdNone": "none logged", "ac2_stS": "average {a}, your level counts {b}; half of the extra", "ac2_stNo": "logged on {n} of {of} days: not daily, so not counted", "ac2_tot": "Added to the weekly balance", "ac2_note": "Your daily target stays the same. Half of the burn is used, because watches and formulas tend to overestimate and the body gives part of it back by moving less during the day. Steps count only when logged every day, so low and high days cancel out.", "ac2_day": "Extra cardio today ≈ {b} kcal, half of it ({n} kcal) counts. Your target stays the same; the day joins the weekly balance once it is over.", "cb_act2": "Extra cardio and steps added +{n} kcal to your maintenance this week."});
Object.assign(I18N.az, {"cd_stNo": "Səviyyən gündə ≈ {s} addımı artıq sayır. Addımı hər gün yazsan, ondan artıq hissə də hesaba düşər."});
Object.assign(I18N.ru, {"cd_stNo": "Твой уровень уже учитывает ≈ {s} шагов в день. Если записывать шаги каждый день, учтётся и излишек."});
Object.assign(I18N.en, {"cd_stNo": "Your level already counts ≈ {s} steps a day. Log steps every day and the extra counts too."});
