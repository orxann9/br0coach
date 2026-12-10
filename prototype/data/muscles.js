/* br0coach — muscles and how much each exercise works them.
   ACT[exercise] = { muscle: 0–100 }. 100 = the exercise's main target: it isolates the muscle and lets it take the most
   load over time (progressive overload); ~60–90 = a prime mover in a compound lift; ~30–55 = a strong helper;
   10–25 = a stabiliser. Values are estimates from EMG studies and joint mechanics (moment arms, stretch position),
   rounded for a ranking — not lab measurements. Muscle ranking = by this value, ties broken by how isolated the lift is. */
window.MUSCLES = [
  // id, group (for lists), view: f front / b back, p: parent muscle (sub-regions of one muscle), names
  { id: 'chest_up', g: 'chest', p: 'pecs', v: 'f', n: { az: 'Döşün üst hissəsi', ru: 'Верх грудных', en: 'Upper chest' } },
  { id: 'chest', g: 'chest', p: 'pecs', v: 'f', n: { az: 'Döşün orta hissəsi', ru: 'Середина грудных', en: 'Mid chest' } },
  { id: 'chest_low', g: 'chest', p: 'pecs', v: 'f', n: { az: 'Döşün alt hissəsi', ru: 'Низ грудных', en: 'Lower chest' } },
  { id: 'serratus', g: 'chest', v: 'f', n: { az: 'Ön dişli əzələ', ru: 'Передняя зубчатая', en: 'Serratus anterior' } },
  { id: 'delt_front', g: 'shoulders', v: 'f', n: { az: 'Ön deltoid', ru: 'Передняя дельта', en: 'Front delts' } },
  { id: 'delt_side', g: 'shoulders', v: 'f', n: { az: 'Yan deltoid', ru: 'Средняя дельта', en: 'Side delts' } },
  { id: 'delt_rear', g: 'shoulders', v: 'b', n: { az: 'Arxa deltoid', ru: 'Задняя дельта', en: 'Rear delts' } },
  { id: 'rotator', g: 'shoulders', v: 'b', n: { az: 'Rotator manşet', ru: 'Вращательная манжета', en: 'Rotator cuff' } },
  { id: 'biceps', g: 'arms', v: 'f', n: { az: 'Biseps (Biceps)', ru: 'Бицепс', en: 'Biceps' } },
  { id: 'brachialis', g: 'arms', v: 'f', n: { az: 'Brachialis', ru: 'Брахиалис', en: 'Brachialis' } },
  { id: 'triceps_long', g: 'arms', p: 'triceps', v: 'b', n: { az: 'Triseps — uzun baş (long head)', ru: 'Трицепс — длинная головка', en: 'Triceps — long head' } },
  { id: 'triceps_lat', g: 'arms', p: 'triceps', v: 'b', n: { az: 'Triseps — yan baş (lateral head)', ru: 'Трицепс — латеральная головка', en: 'Triceps — lateral head' } },
  { id: 'triceps_med', g: 'arms', p: 'triceps', v: 'b', n: { az: 'Triseps — daxili baş (medial head)', ru: 'Трицепс — медиальная головка', en: 'Triceps — medial head' } },
  { id: 'brachiorad', g: 'forearms', v: 'f', n: { az: 'Brachioradialis (mil əzələsi)', ru: 'Плечелучевая', en: 'Brachioradialis' } },
  { id: 'forearm_flex', g: 'forearms', v: 'f', n: { az: 'Wrist flexors (bilək bükücülər)', ru: 'Сгибатели предплечья', en: 'Forearm flexors' } },
  { id: 'forearm_ext', g: 'forearms', v: 'b', n: { az: 'Wrist extensors (bilək açıcılar)', ru: 'Разгибатели предплечья', en: 'Forearm extensors' } },
  { id: 'abs_up', g: 'core', p: 'abs', v: 'f', n: { az: 'Pressin üst hissəsi (Upper abs)', ru: 'Верх пресса', en: 'Upper abs' } },
  { id: 'abs_low', g: 'core', p: 'abs', v: 'f', n: { az: 'Pressin alt hissəsi (Lower abs)', ru: 'Низ пресса', en: 'Lower abs' } },
  { id: 'obliques', g: 'core', v: 'f', n: { az: 'Yan qarın əzələləri (Obliques)', ru: 'Косые мышцы живота', en: 'Obliques' } },
  { id: 'traps_up', g: 'back', p: 'traps', v: 'b', n: { az: 'Trapesiya — üst (Upper traps)', ru: 'Трапеция — верх', en: 'Upper traps' } },
  { id: 'traps_mid', g: 'back', p: 'traps', v: 'b', n: { az: 'Trapesiya — orta və romboid (Mid traps & rhomboids)', ru: 'Трапеция — середина и ромбовидные', en: 'Mid traps & rhomboids' } },
  { id: 'traps_low', g: 'back', p: 'traps', v: 'b', n: { az: 'Trapesiya — alt (Lower traps)', ru: 'Трапеция — низ', en: 'Lower traps' } },
  { id: 'lats', g: 'back', v: 'b', n: { az: 'Enli kürək əzələsi (Lats)', ru: 'Широчайшие', en: 'Lats' } },
  { id: 'lower_back', g: 'back', v: 'b', n: { az: 'Bel', ru: 'Разгибатели спины', en: 'Lower back (erectors)' } },
  { id: 'glutes', g: 'glutes', v: 'b', n: { az: 'Gluteus maximus', ru: 'Большая ягодичная', en: 'Glutes (maximus)' } },
  { id: 'glute_med', g: 'glutes', v: 'b', n: { az: 'Gluteus medius', ru: 'Средняя ягодичная', en: 'Glute medius' } },
  { id: 'hip_flex', g: 'legs', v: 'f', n: { az: 'Hip flexors', ru: 'Сгибатели бедра', en: 'Hip flexors' } },
  { id: 'quads', g: 'legs', v: 'f', n: { az: 'Quadriceps', ru: 'Квадрицепс', en: 'Quads' } },
  { id: 'adductors', g: 'legs', v: 'f', n: { az: 'Adductors', ru: 'Приводящие бедра', en: 'Adductors' } },
  { id: 'hamstrings', g: 'legs', v: 'b', n: { az: 'Hamstrings', ru: 'Задняя поверхность бедра', en: 'Hamstrings' } },
  { id: 'calves', g: 'calves', v: 'b', n: { az: 'Calf (gastrocnemius)', ru: 'Икроножная', en: 'Calves (gastrocnemius)' } },
  { id: 'soleus', g: 'calves', v: 'b', n: { az: 'Soleus', ru: 'Камбаловидная', en: 'Soleus' } },
  { id: 'tibialis', g: 'calves', v: 'f', n: { az: 'Tibialis anterior', ru: 'Передняя большеберцовая', en: 'Tibialis anterior' } },
  { id: 'peroneals', g: 'calves', v: 'f', n: { az: 'Peroneals', ru: 'Малоберцовые', en: 'Peroneals (side of the calf)' } }
];
/* one muscle split into regions: the parent's share in a lift = its strongest region; the regions are shown as a split */
window.MUSCLE_PARENTS = {
  pecs: { az: 'Döş əzələsi', ru: 'Грудные', en: 'Chest' }, triceps: { az: 'Triseps (Triceps)', ru: 'Трицепс', en: 'Triceps' },
  abs: { az: 'Press (Abs)', ru: 'Пресс', en: 'Abs' }, traps: { az: 'Trapesiya (Traps)', ru: 'Трапеция', en: 'Traps' }
};
window.MUSCLE_GROUPS = [
  ['chest', { az: 'Döş', ru: 'Грудь', en: 'Chest' }], ['shoulders', { az: 'Çiyinlər', ru: 'Плечи', en: 'Shoulders' }], ['arms', { az: 'Qollar (Arms)', ru: 'Руки', en: 'Arms' }],
  ['forearms', { az: 'Bilək və ön qol (Forearms)', ru: 'Предплечья', en: 'Forearms' }], ['core', { az: 'Qarın (Core)', ru: 'Пресс', en: 'Core' }], ['back', { az: 'Kürək (Back)', ru: 'Спина', en: 'Back' }],
  ['glutes', { az: 'Qlut', ru: 'Ягодицы', en: 'Glutes' }], ['legs', { az: 'Budlar (Thighs)', ru: 'Бёдра', en: 'Thighs' }], ['calves', { az: 'Calf & shin', ru: 'Голени', en: 'Lower legs' }]
];
/* weekly volume is counted per training muscle group (how the studies count it): a set counts 1 for a group when the
   group is a prime mover (≥70), 0.5 when it helps (35–69), 0 below — the "fractional" method of Pelland et al. */
window.VOL_GROUPS = [
  { id: 'chest', m: ['chest_up', 'chest', 'chest_low'], n: { az: 'Döş', ru: 'Грудь', en: 'Chest' } },
  { id: 'back', m: ['lats', 'traps_mid', 'traps_low'], n: { az: 'Kürək (lat və orta kürək)', ru: 'Спина (широчайшие и середина)', en: 'Back (lats & mid back)' } },
  { id: 'traps', m: ['traps_up'], n: { az: 'Üst trapesiya', ru: 'Верх трапеций', en: 'Upper traps' } },
  { id: 'delt_front', m: ['delt_front'], n: { az: 'Ön deltoid', ru: 'Передняя дельта', en: 'Front delts' } },
  { id: 'delt_side', m: ['delt_side'], n: { az: 'Yan deltoid', ru: 'Средняя дельта', en: 'Side delts' } },
  { id: 'delt_rear', m: ['delt_rear'], n: { az: 'Arxa deltoid', ru: 'Задняя дельта', en: 'Rear delts' } },
  { id: 'biceps', m: ['biceps', 'brachialis'], n: { az: 'Biseps', ru: 'Бицепс', en: 'Biceps' } },
  { id: 'triceps', m: ['triceps_long', 'triceps_lat', 'triceps_med'], n: { az: 'Triseps', ru: 'Трицепс', en: 'Triceps' } },
  { id: 'quads', m: ['quads'], n: { az: 'Kvadriseps', ru: 'Квадрицепс', en: 'Quads' } },
  { id: 'hamstrings', m: ['hamstrings'], n: { az: 'Arxa bud', ru: 'Бицепс бедра', en: 'Hamstrings' } },
  { id: 'glutes', m: ['glutes', 'glute_med'], n: { az: 'Qlut', ru: 'Ягодицы', en: 'Glutes' } },
  { id: 'calves', m: ['calves', 'soleus'], n: { az: 'Calf', ru: 'Икры', en: 'Calves' } },
  { id: 'abs', m: ['abs_up', 'abs_low', 'obliques'], n: { az: 'Qarın', ru: 'Пресс', en: 'Abs' } }
];
(function () {
  var S = {
    // chest & presses
    bench: 'chest 90 chest_up 55 triceps 60 delt_front 55 serratus 20',
    incline_bench: 'chest_up 90 delt_front 70 chest 60 triceps 55 serratus 20',
    decline_bench: 'chest 95 triceps 60 delt_front 35 chest_up 30',
    cg_bench: 'triceps 85 chest 65 delt_front 50 chest_up 40',
    db_bench: 'chest 90 chest_up 55 delt_front 55 triceps 50 serratus 25',
    incline_db: 'chest_up 92 delt_front 70 chest 55 triceps 45 serratus 25',
    decline_db: 'chest 95 triceps 50 delt_front 35 chest_up 30',
    smith_bench: 'chest 92 chest_up 55 triceps 55 delt_front 50',
    smith_incline: 'chest_up 92 delt_front 65 chest 55 triceps 50',
    chest_press: 'chest 92 chest_up 50 triceps 50 delt_front 45',
    incline_chest_press: 'chest_up 92 delt_front 60 chest 55 triceps 45',
    db_fly: 'chest 88 chest_up 55 delt_front 40 serratus 15 biceps 15',
    incline_fly: 'chest_up 90 chest 50 delt_front 45 biceps 15',
    crossover: 'chest 92 chest_up 40 delt_front 30 serratus 20',
    low_crossover: 'chest_up 93 chest 50 delt_front 45',
    pec_deck: 'chest 98 chest_up 55 delt_front 25',
    pushup: 'chest 80 triceps 55 delt_front 50 chest_up 45 serratus 35 abs 30',
    incline_pushup: 'chest 70 triceps 50 delt_front 40 chest_up 35 serratus 30 abs 20',
    decline_pushup: 'chest_up 80 chest 65 delt_front 60 triceps 55 serratus 35 abs 30',
    cg_pushup: 'triceps 85 chest 60 delt_front 50 chest_up 40 abs 30',
    dips: 'chest 80 triceps 80 delt_front 55 chest_up 25',
    bench_dips: 'triceps 90 delt_front 45 chest 30',
    db_pullover: 'lats 70 chest 65 serratus 50 triceps 35',
    // shoulders
    ohp: 'delt_front 92 triceps 65 delt_side 55 traps_up 40 serratus 35 chest_up 30 abs 25',
    db_ohp: 'delt_front 92 delt_side 60 triceps 55 traps_up 35 serratus 35 chest_up 25',
    smith_ohp: 'delt_front 92 triceps 60 delt_side 55 traps_up 30 chest_up 25',
    shoulder_press_m: 'delt_front 92 delt_side 55 triceps 55 traps_up 25',
    arnold: 'delt_front 95 delt_side 65 triceps 50 chest_up 30 traps_up 30',
    kb_press: 'delt_front 90 delt_side 60 triceps 50 traps_up 30 abs 25',
    handstand_pushup: 'delt_front 95 triceps 75 delt_side 50 traps_up 50 serratus 40 abs 30',
    lateral: 'delt_side 100 traps_up 40 delt_front 30 delt_rear 20',
    cable_lateral: 'delt_side 100 traps_up 35 delt_front 25 delt_rear 20',
    front_raise: 'delt_front 100 chest_up 40 delt_side 35 serratus 30 traps_up 25',
    rear_fly: 'delt_rear 100 traps_mid 70 rotator 55 delt_side 25',
    rev_pec: 'delt_rear 100 traps_mid 65 rotator 50',
    cable_rear_fly: 'delt_rear 100 traps_mid 60 rotator 55',
    face_pull: 'delt_rear 90 rotator 85 traps_mid 75 traps_up 35 biceps 20',
    upright_row: 'delt_side 85 traps_up 85 delt_front 45 biceps 35 brachiorad 30 forearm_flex 25',
    db_upright: 'delt_side 88 traps_up 80 delt_front 40 biceps 30',
    cable_upright: 'delt_side 88 traps_up 80 delt_front 40 biceps 30',
    kb_high_pull: 'traps_up 75 delt_side 60 glutes 55 hamstrings 45 delt_rear 40 lower_back 40 quads 35',
    bb_shrug: 'traps_up 100 forearm_flex 45 traps_mid 35',
    db_shrug: 'traps_up 100 forearm_flex 50 traps_mid 35',
    // back
    row: 'traps_mid 85 lats 80 delt_rear 60 biceps 50 lower_back 50 brachialis 40 rotator 35 forearm_flex 30 hamstrings 25',
    db_row: 'lats 90 traps_mid 70 delt_rear 50 biceps 45 brachialis 35 rotator 30',
    tbar_row: 'traps_mid 88 lats 80 delt_rear 55 lower_back 50 biceps 45 brachialis 35',
    lying_tbar: 'traps_mid 92 lats 75 delt_rear 60 biceps 45 brachialis 35',
    iso_row: 'traps_mid 88 lats 80 delt_rear 55 biceps 45',
    cable_row: 'lats 85 traps_mid 85 delt_rear 50 biceps 45 brachialis 35 lower_back 25',
    inverted_row: 'traps_mid 85 lats 70 delt_rear 60 biceps 50 abs 25 glutes 20',
    lat_pulldown: 'lats 95 biceps 55 traps_mid 45 brachialis 40 delt_rear 35 rotator 30 forearm_flex 25',
    pullup: 'lats 100 biceps 55 traps_mid 50 brachialis 45 delt_rear 35 forearm_flex 35 rotator 30 abs 30',
    chinup: 'lats 90 biceps 80 brachialis 50 traps_mid 40 forearm_flex 30 abs 30 chest 25',
    straight_pulldown: 'lats 100 triceps 30 delt_rear 30 serratus 25 abs 25',
    deadlift: 'lower_back 90 glutes 85 hamstrings 75 traps_up 60 forearm_flex 60 quads 55 traps_mid 50 adductors 50 lats 40 abs 30',
    sumo_dl: 'glutes 90 adductors 80 lower_back 75 quads 65 hamstrings 60 forearm_flex 55 traps_up 50',
    rdl: 'hamstrings 95 glutes 85 lower_back 75 forearm_flex 50 adductors 45 traps_up 35 lats 25',
    db_rdl: 'hamstrings 95 glutes 85 lower_back 65 forearm_flex 50 adductors 40',
    smith_rdl: 'hamstrings 95 glutes 85 lower_back 65 adductors 40',
    good_morning: 'hamstrings 90 lower_back 90 glutes 75 adductors 35',
    back_ext: 'lower_back 95 glutes 75 hamstrings 70',
    superman: 'lower_back 85 glutes 50 hamstrings 30 delt_rear 25 traps_mid 25',
    power_clean: 'traps_up 85 glutes 80 quads 70 lower_back 70 hamstrings 65 calves 50 forearm_flex 45 delt_side 35',
    farmers: 'forearm_flex 95 traps_up 85 obliques 55 abs 45 forearm_ext 40 glutes 35 quads 30 calves 30',
    // arms
    bb_curl: 'biceps 95 brachialis 65 brachiorad 50 forearm_flex 40 delt_front 15',
    ez_curl: 'biceps 92 brachialis 70 brachiorad 55 forearm_flex 35',
    db_curl: 'biceps 95 brachialis 60 brachiorad 50 forearm_flex 35',
    cable_curl: 'biceps 95 brachialis 60 brachiorad 45 forearm_flex 30',
    incline_curl: 'biceps 100 brachialis 55 brachiorad 40',
    conc_curl: 'biceps 100 brachialis 60 brachiorad 35',
    preacher: 'biceps 95 brachialis 75 brachiorad 40',
    db_preacher: 'biceps 95 brachialis 75 brachiorad 40',
    machine_preacher: 'biceps 98 brachialis 75 brachiorad 35',
    hammer: 'brachiorad 95 brachialis 90 biceps 60 forearm_flex 30 forearm_ext 30',
    cable_hammer: 'brachiorad 92 brachialis 90 biceps 60 forearm_ext 25',
    pushdown: 'triceps 100 forearm_ext 25',
    rope_pushdown: 'triceps 100 forearm_ext 30',
    overhead_ext: 'triceps 100',
    skullcrusher: 'triceps 100 forearm_ext 20',
    kickback: 'triceps 98 delt_rear 30',
    // legs & glutes
    squat: 'quads 92 glutes 80 adductors 65 lower_back 55 abs 35 hamstrings 30 calves 25 obliques 25',
    front_squat: 'quads 98 glutes 65 adductors 55 abs 45 lower_back 40 traps_up 25',
    bw_squat: 'quads 80 glutes 60 adductors 45 calves 20 abs 20',
    goblet: 'quads 88 glutes 65 adductors 55 abs 40 lower_back 30',
    smith_squat: 'quads 92 glutes 70 adductors 50 hamstrings 25',
    hack_squat: 'quads 98 glutes 60 adductors 50',
    kb_front_squat: 'quads 90 glutes 65 adductors 50 abs 45 lower_back 35',
    leg_press: 'quads 92 glutes 70 adductors 55 hamstrings 25 calves 20',
    leg_ext: 'quads 100',
    bb_lunge: 'quads 85 glutes 85 adductors 55 glute_med 50 hamstrings 40 calves 25',
    db_lunge: 'quads 85 glutes 82 adductors 50 glute_med 50 hamstrings 35',
    bb_walking_lunge: 'glutes 88 quads 85 adductors 55 glute_med 55 hamstrings 40 calves 30',
    bw_walking_lunge: 'quads 78 glutes 78 glute_med 50 adductors 45 hamstrings 35 calves 25',
    bulgarian: 'quads 90 glutes 90 glute_med 55 adductors 55 hamstrings 35',
    step_up: 'glutes 88 quads 85 glute_med 55 hamstrings 30 calves 30',
    hip_thrust: 'glutes 100 hamstrings 45 glute_med 40 adductors 35 quads 30',
    bb_glute_bridge: 'glutes 95 hamstrings 45 glute_med 35 adductors 30',
    glute_bridge: 'glutes 90 glute_med 55 hamstrings 50 lower_back 25',
    cable_kickback: 'glutes 95 glute_med 45 hamstrings 45',
    glute_kickback_bw: 'glutes 85 hamstrings 40 glute_med 35 lower_back 20',
    pull_through: 'glutes 90 hamstrings 75 lower_back 45 adductors 30',
    kb_swing: 'glutes 90 hamstrings 80 lower_back 60 forearm_flex 40 abs 35 delt_front 25 quads 25',
    leg_curl: 'hamstrings 100 calves 35',
    seated_leg_curl: 'hamstrings 100 calves 25',
    abductor: 'glute_med 100 glutes 50 hip_flex 20',
    adductor: 'adductors 100',
    calf: 'soleus 100 calves 50',
    bb_calf: 'calves 100 soleus 60',
    db_calf: 'calves 100 soleus 60',
    smith_calf: 'calves 100 soleus 60',
    standing_calf: 'calves 100 soleus 60',
    box_jump: 'quads 80 glutes 75 calves 70 hamstrings 40 soleus 40',
    sled_push: 'quads 90 glutes 80 calves 65 hamstrings 35 abs 35 delt_front 30 triceps 30',
    // core
    crunch: 'abs 95 obliques 45',
    cable_crunch: 'abs 100 obliques 45',
    reverse_crunch: 'abs 95 obliques 40 hip_flex 40',
    leg_raise: 'abs 90 hip_flex 90 obliques 50 forearm_flex 40 lats 20',
    plank: 'abs 80 obliques 55 delt_front 30 glutes 25 serratus 25 quads 20',
    side_plank: 'obliques 95 glute_med 55 abs 50 delt_side 25',
    russian_twist: 'obliques 95 abs 65 hip_flex 40',
    wood_chop: 'obliques 95 abs 55 delt_front 30 glutes 25',
    ab_roller: 'abs 100 obliques 55 lats 50 serratus 45 delt_front 35 hip_flex 30 triceps 25',
    mountain: 'abs 70 hip_flex 70 delt_front 45 quads 40 obliques 40 triceps 20',
    // cardio
    run: 'calves 75 quads 70 soleus 65 hamstrings 60 glutes 60 hip_flex 50 tibialis 35 abs 25',
    treadmill: 'calves 75 quads 70 soleus 65 hamstrings 60 glutes 60 hip_flex 50 tibialis 35 abs 25',
    walk: 'calves 50 soleus 50 quads 40 glutes 40 tibialis 40 hamstrings 30 hip_flex 30',
    treadmill_walk: 'glutes 65 calves 65 soleus 55 hamstrings 50 quads 50 tibialis 30 lower_back 25',
    bike: 'quads 85 glutes 50 hamstrings 40 calves 40 soleus 35 hip_flex 30 tibialis 20',
    rower: 'lats 70 quads 70 traps_mid 65 glutes 65 hamstrings 55 lower_back 45 delt_rear 45 biceps 40 forearm_flex 40 abs 30',
    elliptical: 'quads 65 glutes 60 hamstrings 45 calves 40 delt_front 25 triceps 20 biceps 20',
    rope: 'calves 90 soleus 70 quads 40 delt_side 30 forearm_flex 30 tibialis 30 glutes 25',
    stairs: 'glutes 80 quads 80 calves 60 hamstrings 45 soleus 45',
    // ---- round 5: machines, cables, calves / shins and more detail
    machine_lateral: 'delt_side 100 traps_up 30 delt_front 20',
    machine_tri_ext: 'triceps 100',
    seated_dip_machine: 'triceps 95 chest 55 delt_front 40',
    assisted_dip: 'triceps 80 chest 75 delt_front 50 chest_up 20',
    assisted_pullup: 'lats 100 biceps 55 traps_mid 50 brachialis 45 delt_rear 35 forearm_flex 30 rotator 30',
    machine_high_row: 'lats 92 traps_mid 75 delt_rear 50 biceps 45 brachialis 35',
    machine_pullover: 'lats 100 serratus 40 chest 30 triceps 25',
    machine_crunch: 'abs 100 obliques 40',
    hip_thrust_machine: 'glutes 100 hamstrings 40 glute_med 40 quads 30 adductors 30',
    machine_kickback: 'glutes 100 hamstrings 45 glute_med 45',
    standing_leg_curl: 'hamstrings 100 calves 30',
    leg_press_calf: 'calves 100 soleus 55 peroneals 25',
    single_calf: 'calves 100 soleus 60 peroneals 40 glute_med 15',
    tibialis_machine: 'tibialis 100',
    wall_tibialis: 'tibialis 100 abs 15',
    band_dorsiflex: 'tibialis 95',
    band_eversion: 'peroneals 100 tibialis 20',
    belt_squat: 'quads 95 glutes 70 adductors 60',
    pendulum_squat: 'quads 100 glutes 60 adductors 50',
    sissy_squat: 'quads 100 hip_flex 30 abs 20',
    single_leg_press: 'quads 92 glutes 75 adductors 50 glute_med 35',
    nordic: 'hamstrings 100 calves 30 glutes 25',
    glute_ham_raise: 'hamstrings 98 glutes 55 calves 35 lower_back 30',
    reverse_nordic: 'quads 95 hip_flex 40 abs 25',
    cable_abduction: 'glute_med 100 glutes 45',
    smith_hip_thrust: 'glutes 100 hamstrings 40 glute_med 35 quads 30',
    db_hip_thrust: 'glutes 98 hamstrings 40 glute_med 35 quads 25',
    trap_bar_dl: 'glutes 85 quads 75 lower_back 70 hamstrings 60 traps_up 60 forearm_flex 60 adductors 45 lats 35',
    rack_pull: 'lower_back 85 traps_up 80 glutes 70 forearm_flex 65 hamstrings 50 traps_mid 50 lats 45',
    sl_rdl: 'hamstrings 92 glutes 90 glute_med 60 lower_back 50 adductors 40 forearm_flex 35',
    chest_sup_row: 'traps_mid 92 lats 75 delt_rear 65 biceps 45 brachialis 35',
    seal_row: 'traps_mid 92 lats 80 delt_rear 60 biceps 45 brachialis 35',
    meadows_row: 'lats 92 traps_mid 75 delt_rear 55 biceps 45 forearm_flex 40 brachialis 35',
    pendlay_row: 'traps_mid 88 lats 80 delt_rear 60 lower_back 60 biceps 45 brachialis 35 hamstrings 25',
    sa_cable_row: 'lats 95 traps_mid 65 delt_rear 45 biceps 45 brachialis 35 obliques 25',
    cg_pulldown: 'lats 95 biceps 60 brachialis 45 traps_mid 45 delt_rear 30',
    rev_pulldown: 'lats 90 biceps 75 brachialis 45 traps_mid 40',
    neutral_pullup: 'lats 95 biceps 65 brachialis 60 brachiorad 50 traps_mid 45 forearm_flex 35 abs 25',
    wide_pullup: 'lats 100 traps_mid 55 delt_rear 40 biceps 45 brachialis 40 forearm_flex 35 abs 25',
    cable_shrug: 'traps_up 100 forearm_flex 40 traps_mid 30',
    smith_shrug: 'traps_up 100 forearm_flex 40 traps_mid 30',
    cable_y_raise: 'traps_low 95 delt_side 70 traps_mid 50 delt_rear 45 rotator 50',
    prone_y_raise: 'traps_low 100 traps_mid 60 delt_rear 45 rotator 45 lower_back 25',
    scaption: 'delt_front 85 delt_side 80 traps_up 45 serratus 40 traps_low 40',
    cable_ext_rot: 'rotator 100 delt_rear 35',
    band_pull_apart: 'delt_rear 90 traps_mid 80 rotator 60 traps_low 45',
    wide_bench: 'chest 95 chest_up 55 delt_front 55 triceps 45 serratus 20',
    db_squeeze_press: 'chest 92 triceps 60 chest_up 55 delt_front 45',
    landmine_press: 'chest_up 85 delt_front 80 triceps 55 serratus 45 abs 20',
    cable_press: 'chest 90 triceps 50 delt_front 50 chest_up 45 abs 25',
    floor_press: 'chest 80 triceps 80 delt_front 40 chest_up 40',
    hanging_knee_raise: 'abs 90 hip_flex 80 obliques 45 forearm_flex 40 lats 20',
    captains_chair: 'abs 92 hip_flex 80 obliques 45',
    decline_crunch: 'abs 100 obliques 45 hip_flex 30',
    oblique_crunch: 'obliques 100 abs 45',
    side_bend: 'obliques 100 lower_back 35 abs 25',
    pallof: 'obliques 90 abs 60 glute_med 25 delt_front 20',
    dead_bug: 'abs 85 obliques 45 hip_flex 40',
    dragon_flag: 'abs 100 obliques 55 hip_flex 40 lats 35',
    spider_curl: 'biceps 100 brachialis 60 brachiorad 30',
    zottman_curl: 'brachiorad 90 biceps 80 brachialis 80 forearm_ext 50',
    cross_hammer: 'brachialis 95 brachiorad 90 biceps 55 forearm_ext 25',
    reverse_curl: 'brachiorad 95 brachialis 90 forearm_ext 70 biceps 45',
    sa_cable_curl: 'biceps 100 brachialis 55 brachiorad 35',
    seated_db_curl: 'biceps 96 brachialis 60 brachiorad 45 forearm_flex 30',
    db_skull: 'triceps 100 forearm_ext 15',
    cable_kickback_tri: 'triceps 98 delt_rear 25',
    overhead_db_ext: 'triceps 100 abs 15',
    wrist_curl: 'forearm_flex 100',
    reverse_wrist_curl: 'forearm_ext 100 brachiorad 30',
    wrist_roller: 'forearm_flex 85 forearm_ext 85 delt_front 25',
    battle_ropes: 'delt_front 80 delt_side 55 abs 50 forearm_flex 50 obliques 45 traps_up 40 biceps 35 triceps 35 quads 30 glutes 30'
  };
  var ACT = {};
  Object.keys(S).forEach(function (id) { var p = S[id].split(' '), o = {}; for (var i = 0; i < p.length; i += 2) o[p[i]] = Number(p[i + 1]); ACT[id] = o; });
  /* split muscles: a lift's value for the whole muscle is spread over its regions by how the lift loads each one.
     Triceps: the long head crosses the shoulder, so it works hardest with the arm overhead (stretched) and least in
     presses; pushdowns load the lateral/medial heads. Chest: incline → upper (clavicular) fibres, decline / dips /
     high-to-low flyes → lower (abdominal) fibres. Abs: trunk flexion (crunch) → upper, pelvis-to-ribs (leg/knee
     raises) → lower. Lower traps: scapular depression/upward rotation (vertical pulls, Y raises). */
  var set = function (list) { var o = {}; list.split(' ').forEach(function (k) { o[k] = 1; }); return o; };
  var TRI = {
    over: [set('overhead_ext overhead_db_ext skullcrusher db_skull machine_tri_ext'), 1, 0.8, 0.8],
    push: [set('pushdown rope_pushdown bench_dips seated_dip_machine'), 0.75, 1, 0.95],
    kick: [set('kickback cable_kickback_tri'), 0.9, 1, 0.9],
    shExt: [set('db_pullover machine_pullover straight_pulldown pullup chinup lat_pulldown row cable_row rower kb_high_pull'), 1, 0.3, 0.3]
  };
  var LOW = { decline_bench: 98, decline_db: 98, dips: 95, assisted_dip: 92, crossover: 95, pec_deck: 85, wide_bench: 85, incline_pushup: 75, decline_pushup: 45, db_pullover: 50, machine_pullover: 30, chinup: 20 };
  var ABUP = set('crunch cable_crunch machine_crunch decline_crunch'), ABLOW = set('reverse_crunch leg_raise hanging_knee_raise captains_chair mountain dead_bug dragon_flag');
  var TLOW = { vert: [set('lat_pulldown pullup chinup wide_pullup neutral_pullup assisted_pullup cg_pulldown rev_pulldown straight_pulldown machine_high_row'), 1],
    fly: [set('rear_fly rev_pec cable_rear_fly face_pull band_pull_apart'), 0.8], shrug: [set('bb_shrug db_shrug cable_shrug smith_shrug upright_row db_upright cable_upright'), 0.25] };
  Object.keys(ACT).forEach(function (id) {
    var o = ACT[id], k;
    if (o.triceps) {
      var f = [0.65, 1, 0.9]; for (k in TRI) if (TRI[k][0][id]) f = TRI[k].slice(1);
      o.triceps_long = Math.round(o.triceps * f[0]); o.triceps_lat = Math.round(o.triceps * f[1]); o.triceps_med = Math.round(o.triceps * f[2]); delete o.triceps;
    }
    if (o.chest && o.chest_low == null) o.chest_low = LOW[id] != null ? LOW[id] : Math.round(o.chest * ((o.chest_up || 0) > o.chest ? 0.55 : 0.85));
    if (o.abs) {
      var up = ABUP[id] ? 1 : ABLOW[id] ? 0.7 : 0.9, lo = ABLOW[id] ? 1 : ABUP[id] ? 0.75 : 0.95;
      o.abs_up = Math.round(o.abs * up); o.abs_low = Math.round(o.abs * lo); delete o.abs;
    }
    if (o.traps_mid && o.traps_low == null) { var tf = id.indexOf('row') >= 0 ? 0.7 : 0.6; for (k in TLOW) if (TLOW[k][0][id]) tf = TLOW[k][1]; o.traps_low = Math.round(o.traps_mid * tf); }
    for (k in o) if (!o[k]) delete o[k];
  });
  window.MUSCLE_ACT = ACT;
})();
/* names of the individual 3D parts (BodyParts3D English name without the side) */
window.MUSCLE_PARTS = (function () {
  var P = {}, add = function (k, az, ru, en) { P[k] = { az: az, ru: ru, en: en }; };
  add('clavicular part of pectoralis major', 'Böyük döş əzələsi — körpücük hissəsi', 'Большая грудная — ключичная часть', 'Pectoralis major — clavicular head');
  add('sternocostal part of pectoralis major', 'Böyük döş əzələsi — döş-qabırğa hissəsi', 'Большая грудная — грудинно-рёберная часть', 'Pectoralis major — sternocostal head');
  add('lower sternocostal part of pectoralis major', 'Böyük döş əzələsi — aşağı döş-qabırğa lifləri', 'Большая грудная — нижние грудинно-рёберные волокна', 'Pectoralis major — lower sternocostal fibres');
  add('abdominal part of pectoralis major', 'Böyük döş əzələsi — qarın hissəsi', 'Большая грудная — брюшная часть', 'Pectoralis major — abdominal part');
  add('pectoralis minor', 'Kiçik döş əzələsi', 'Малая грудная', 'Pectoralis minor');
  add('serratus anterior', 'Ön dişli əzələ', 'Передняя зубчатая', 'Serratus anterior');
  add('clavicular part of deltoid', 'Deltoid — ön (körpücük) hissə', 'Дельтовидная — передний пучок', 'Deltoid — anterior head');
  add('acromial part of deltoid', 'Deltoid — yan (akromial) hissə', 'Дельтовидная — средний пучок', 'Deltoid — lateral head');
  add('spinal part of deltoid', 'Deltoid — arxa (kürək) hissə', 'Дельтовидная — задний пучок', 'Deltoid — posterior head');
  add('supraspinatus', 'Tinüstü əzələ', 'Надостная', 'Supraspinatus');
  add('infraspinatus', 'Tinaltı əzələ', 'Подостная', 'Infraspinatus');
  add('teres minor', 'Kiçik girdə əzələ', 'Малая круглая', 'Teres minor');
  add('teres major', 'Böyük girdə əzələ', 'Большая круглая', 'Teres major');
  add('subscapularis', 'Kürəkaltı əzələ', 'Подлопаточная', 'Subscapularis');
  add('long head of biceps brachii', 'Biseps — uzun baş', 'Бицепс — длинная головка', 'Biceps — long head');
  add('short head of biceps brachii', 'Biseps — qısa baş', 'Бицепс — короткая головка', 'Biceps — short head');
  add('brachialis', 'Braxialis', 'Плечевая мышца', 'Brachialis');
  add('coracobrachialis', 'Dimdik-bazu əzələsi', 'Клювовидно-плечевая', 'Coracobrachialis');
  add('long head of triceps brachii', 'Triseps — uzun baş', 'Трицепс — длинная головка', 'Triceps — long head');
  add('lateral head of triceps brachii', 'Triseps — yan baş', 'Трицепс — латеральная головка', 'Triceps — lateral head');
  add('medial head of triceps brachii', 'Triseps — daxili baş', 'Трицепс — медиальная головка', 'Triceps — medial head');
  add('anconeus', 'Dirsək əzələsi', 'Локтевая мышца', 'Anconeus');
  add('brachioradialis', 'Bazu-mil əzələsi', 'Плечелучевая', 'Brachioradialis');
  add('rectus abdominis', 'Qarının düz əzələsi', 'Прямая мышца живота', 'Rectus abdominis');
  add('external oblique', 'Xarici çəp qarın əzələsi', 'Наружная косая мышца живота', 'External oblique');
  add('descending part of trapezius', 'Trapesiya — üst hissə', 'Трапеция — верхняя часть', 'Trapezius — upper part');
  add('transverse part of trapezius', 'Trapesiya — orta hissə', 'Трапеция — средняя часть', 'Trapezius — middle part');
  add('ascending part of trapezius', 'Trapesiya — alt hissə', 'Трапеция — нижняя часть', 'Trapezius — lower part');
  add('rhomboid major', 'Böyük rombvari əzələ', 'Большая ромбовидная', 'Rhomboid major');
  add('rhomboid minor', 'Kiçik rombvari əzələ', 'Малая ромбовидная', 'Rhomboid minor');
  add('levator scapulae', 'Kürəyi qaldıran əzələ', 'Мышца, поднимающая лопатку', 'Levator scapulae');
  add('latissimus dorsi', 'Enli kürək əzələsi (lat)', 'Широчайшая мышца спины', 'Latissimus dorsi');
  add('iliocostalis lumborum', 'Bel-qabırğa əzələsi (bel hissəsi)', 'Подвздошно-рёберная (поясничная)', 'Iliocostalis lumborum');
  add('iliocostalis thoracis', 'Bel-qabırğa əzələsi (döş hissəsi)', 'Подвздошно-рёберная (грудная)', 'Iliocostalis thoracis');
  add('longissimus thoracis', 'Ən uzun əzələ (döş hissəsi)', 'Длиннейшая мышца груди', 'Longissimus thoracis');
  add('spinalis thoracis', 'Onurğa əzələsi', 'Остистая мышца груди', 'Spinalis thoracis');
  add('gluteus maximus', 'Böyük sağrı əzələsi', 'Большая ягодичная', 'Gluteus maximus');
  add('gluteus medius', 'Orta sağrı əzələsi', 'Средняя ягодичная', 'Gluteus medius');
  add('gluteus minimus', 'Kiçik sağrı əzələsi', 'Малая ягодичная', 'Gluteus minimus');
  add('tensor fasciae latae', 'Enli fassiyanı gərən əzələ', 'Напрягатель широкой фасции', 'Tensor fasciae latae');
  add('iliacus', 'Qalça əzələsi', 'Подвздошная мышца', 'Iliacus');
  add('psoas major', 'Böyük bel əzələsi (psoas)', 'Большая поясничная', 'Psoas major');
  add('sartorius', 'Dərzi əzələsi', 'Портняжная', 'Sartorius');
  add('rectus femoris', 'Kvadriseps — düz bud əzələsi', 'Прямая мышца бедра', 'Rectus femoris');
  add('vastus lateralis', 'Kvadriseps — xarici geniş əzələ', 'Латеральная широкая', 'Vastus lateralis');
  add('vastus medialis', 'Kvadriseps — daxili geniş əzələ', 'Медиальная широкая', 'Vastus medialis');
  add('vastus intermedius', 'Kvadriseps — aralıq geniş əzələ', 'Промежуточная широкая', 'Vastus intermedius');
  add('adductor longus', 'Uzun yaxınlaşdırıcı', 'Длинная приводящая', 'Adductor longus');
  add('adductor brevis', 'Qısa yaxınlaşdırıcı', 'Короткая приводящая', 'Adductor brevis');
  add('adductor magnus', 'Böyük yaxınlaşdırıcı', 'Большая приводящая', 'Adductor magnus');
  add('gracilis', 'Nazik əzələ', 'Тонкая мышца', 'Gracilis');
  add('pectineus', 'Daraqvari əzələ', 'Гребенчатая', 'Pectineus');
  add('long head of biceps femoris', 'Hamstrinq — ikibaşlı bud (uzun baş)', 'Двуглавая бедра — длинная головка', 'Biceps femoris — long head');
  add('short head of biceps femoris', 'Hamstrinq — ikibaşlı bud (qısa baş)', 'Двуглавая бедра — короткая головка', 'Biceps femoris — short head');
  add('semitendinosus', 'Hamstrinq — yarıvətər əzələ', 'Полусухожильная', 'Semitendinosus');
  add('semimembranosus', 'Hamstrinq — yarıpərdə əzələ', 'Полуперепончатая', 'Semimembranosus');
  add('lateral head of gastrocnemius', 'Baldır — xarici baş', 'Икроножная — латеральная головка', 'Gastrocnemius — lateral head');
  add('medial head of gastrocnemius', 'Baldır — daxili baş', 'Икроножная — медиальная головка', 'Gastrocnemius — medial head');
  add('soleus', 'Kambalavari əzələ', 'Камбаловидная', 'Soleus');
  add('tibialis anterior', 'Ön qamış əzələsi', 'Передняя большеберцовая', 'Tibialis anterior');
  add('fibularis longus', 'Uzun incilik əzələsi', 'Длинная малоберцовая', 'Fibularis longus');
  add('fibularis brevis', 'Qısa incilik əzələsi', 'Короткая малоберцовая', 'Fibularis brevis');
  add('sternocleidomastoid', 'Döş-körpücük-məmə əzələsi', 'Грудино-ключично-сосцевидная', 'Sternocleidomastoid');
  add('splenius capitis', 'Başın qayış əzələsi', 'Ременная мышца головы', 'Splenius capitis');
  add('flexor carpi radialis', 'Biləyin mil bükücüsü', 'Лучевой сгибатель запястья', 'Flexor carpi radialis');
  add('palmaris longus', 'Uzun ovuc əzələsi', 'Длинная ладонная', 'Palmaris longus');
  add('flexor digitorum superficialis', 'Barmaqların səthi bükücüsü', 'Поверхностный сгибатель пальцев', 'Flexor digitorum superficialis');
  add('extensor digitorum', 'Barmaqların açıcısı', 'Разгибатель пальцев', 'Extensor digitorum');
  add('extensor carpi radialis longus', 'Biləyin uzun mil açıcısı', 'Длинный лучевой разгибатель запястья', 'Extensor carpi radialis longus');
  add('extensor carpi ulnaris', 'Biləyin dirsək açıcısı', 'Локтевой разгибатель запястья', 'Extensor carpi ulnaris');
  return P;
})();
