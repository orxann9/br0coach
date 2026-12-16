/* brocoach — focus and grip / attachment choices per exercise.
   A focus or a grip changes the lift enough that its numbers must not be compared with another one: every combination
   keeps its own history (entry.fo, entry.gr). A focus also shifts which muscles get the work (FOCUS_ACT, % like
   MUSCLE_ACT). People can add their own attachment to any exercise (u.exVar = { exId: ['name'] }, stored as '~name'). */
'use strict';
const VAR_FO = {
  up: { az: 'Yuxarı döş', ru: 'Верх груди', en: 'Upper chest' }, mid: { az: 'Orta döş', ru: 'Середина груди', en: 'Mid chest' }, low: { az: 'Aşağı döş', ru: 'Низ груди', en: 'Lower chest' },
  lats: { az: 'Lat', ru: 'Широчайшие', en: 'Lats' }, uback: { az: 'Üst kürək', ru: 'Верх спины', en: 'Upper back' },
  quads: { az: 'Kvadriseps', ru: 'Квадрицепс', en: 'Quads' }, glutes: { az: 'Qlut', ru: 'Ягодицы', en: 'Glutes' }, wide: { az: 'Geniş ayaq', ru: 'Широкая стойка', en: 'Wide stance' },
  chestf: { az: 'Döş', ru: 'Грудь', en: 'Chest' }, tri: { az: 'Triseps', ru: 'Трицепс', en: 'Triceps' },
  lback: { az: 'Bel', ru: 'Поясница', en: 'Lower back' }, rdelt: { az: 'Arxa deltoid', ru: 'Задняя дельта', en: 'Rear delts' }, mback: { az: 'Orta kürək', ru: 'Середина спины', en: 'Mid back' },
  gmed: { az: 'Dik oturuş (yan qlut)', ru: 'Сидя прямо (боковая ягодица)', en: 'Upright (side glute)' }, gup: { az: 'Önə əyilib (üst qlut)', ru: 'С наклоном (верх ягодиц)', en: 'Leaning (upper glute)' }
};
const VAR_GR = {
  wide: { az: 'Geniş tutuş', ru: 'Широкий хват', en: 'Wide grip' }, medium: { az: 'Orta tutuş', ru: 'Средний хват', en: 'Medium grip' }, close: { az: 'Dar tutuş', ru: 'Узкий хват', en: 'Close grip' },
  v: { az: 'V-tutacaq', ru: 'V-рукоять', en: 'V-handle' }, neutral: { az: 'Neytral tutuş', ru: 'Нейтральный хват', en: 'Neutral grip' }, reverse: { az: 'Tərs tutuş', ru: 'Обратный хват', en: 'Reverse grip' },
  single: { az: 'Tək əl', ru: 'Одной рукой', en: 'One arm' }, rope: { az: 'İp', ru: 'Канат', en: 'Rope' }, bar: { az: 'Düz dəmir', ru: 'Прямая рукоять', en: 'Straight bar' }, ez: { az: 'EZ dəmir', ru: 'EZ-рукоять', en: 'EZ bar' },
  handle: { az: 'Tutacaq', ru: 'Рукоять', en: 'Handle' }, nohandle: { az: 'Tutacaqsız', ru: 'Без рукояти', en: 'No handle' }, cuff: { az: 'Manjet', ru: 'Манжета', en: 'Cuff' }
};
const VARIANTS = (() => {
  const o = {}, put = (ids, fo, gr) => ids.split(' ').forEach((id) => { o[id] = { fo: fo ? fo.split(' ') : [], gr: gr ? gr.split(' ') : [] }; });
  put('pec_deck crossover db_fly', 'up mid low'); put('cable_press chest_press', 'up mid low', 'wide neutral single');
  put('lat_pulldown', 'lats uback', 'wide medium close v neutral reverse single'); put('cg_pulldown', 'lats uback', 'v neutral single'); put('rev_pulldown', 'lats uback', 'bar ez close');
  put('cable_row', 'lats uback', 'v wide neutral rope single'); put('iso_row machine_high_row', 'lats uback', 'neutral wide reverse single'); put('tbar_row lying_tbar', 'lats uback', 'v wide neutral');
  put('row', 'lats uback', 'wide medium reverse'); put('db_row chest_sup_row seal_row sa_cable_row', 'lats uback'); put('straight_pulldown', '', 'bar rope ez single'); put('machine_pullover', '', 'bar handle');
  put('assisted_pullup', 'lats uback', 'wide neutral reverse');
  put('leg_press hack_squat smith_squat pendulum_squat belt_squat', 'quads glutes wide'); put('single_leg_press bulgarian db_lunge bb_lunge bb_walking_lunge bw_walking_lunge step_up', 'quads glutes');
  put('back_ext', 'glutes lback'); put('abductor', 'gmed gup'); put('dips assisted_dip seated_dip_machine', 'chestf tri');
  put('rev_pec', 'rdelt mback', 'neutral wide'); put('face_pull', 'rdelt mback', 'rope single'); put('cable_rear_fly', '', 'handle nohandle');
  put('pushdown', '', 'bar v ez reverse single'); put('overhead_ext', '', 'rope bar ez single'); put('cable_curl', '', 'bar ez rope single'); put('cable_lateral', '', 'handle cuff'); put('cable_upright', '', 'bar rope ez');
  put('cable_crunch', '', 'rope bar'); put('cable_shrug', '', 'bar handle'); put('cable_kickback', '', 'cuff handle'); put('cable_kickback_tri', '', 'handle nohandle rope'); put('bb_curl ez_curl', '', 'close medium wide'); put('preacher', '', 'bar ez'); put('shoulder_press_m', '', 'wide neutral');
  return o;
})();
const FOCUS_ACT = {
  up: { chest_up: 95, chest: 70, chest_low: 40 }, mid: { chest_up: 60, chest: 95, chest_low: 65 }, low: { chest_up: 40, chest: 75, chest_low: 95 },
  lats: { lats: 95, traps_mid: 55 }, uback: { lats: 65, traps_mid: 95 }, quads: { quads: 95, glutes: 60 }, glutes: { glutes: 92, quads: 68 }, wide: { adductors: 80, quads: 85, glutes: 75 },
  chestf: { chest_low: 92, triceps_lat: 65, triceps_med: 65, triceps_long: 55 }, tri: { triceps_lat: 92, triceps_med: 90, triceps_long: 70, chest_low: 60 },
  lback: { lower_back: 92, glutes: 45, hamstrings: 45 }, rdelt: { delt_rear: 95, traps_mid: 60 }, mback: { traps_mid: 92, delt_rear: 65 }, gmed: { glute_med: 95, glutes: 55 }, gup: { glutes: 88, glute_med: 80 }
};
