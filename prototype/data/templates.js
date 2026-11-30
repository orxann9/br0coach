/* br0coach — default workout drafts (coach library starters). The coach edits them freely;
   using a draft copies its days into a student's program. Names stay in English in every language.
   Item: [exId, sets, repMin, repMax]; for 'time' exercises reps = seconds, for cardio = minutes. */
(function () {
  function day(name, list) {
    return { name: name, items: list.map(function (x) { return { exId: x[0], sets: x[1], repMin: x[2], repMax: x[3] }; }) };
  }
  var D = {
    fullA: day('Full Body A', [['squat', 3, 6, 10], ['bench', 3, 6, 10], ['row', 3, 8, 12], ['ohp', 3, 8, 12], ['rdl', 3, 8, 12], ['plank', 3, 30, 60]]),
    fullB: day('Full Body B', [['deadlift', 3, 5, 8], ['incline_db', 3, 8, 12], ['lat_pulldown', 3, 8, 12], ['bulgarian', 3, 8, 12], ['lateral', 3, 12, 15], ['crunch', 3, 12, 20]]),
    upper: day('Upper Day', [['bench', 4, 6, 10], ['row', 4, 8, 12], ['db_ohp', 3, 8, 12], ['lat_pulldown', 3, 8, 12], ['lateral', 3, 12, 15], ['bb_curl', 3, 10, 12], ['pushdown', 3, 10, 12]]),
    lower: day('Lower Day', [['squat', 4, 6, 10], ['rdl', 3, 8, 12], ['leg_press', 3, 10, 15], ['leg_curl', 3, 10, 15], ['hip_thrust', 3, 8, 12], ['calf', 4, 12, 15]]),
    push: day('Push Day', [['bench', 4, 6, 10], ['incline_db', 3, 8, 12], ['db_ohp', 3, 8, 12], ['lateral', 3, 12, 15], ['pec_deck', 3, 12, 15], ['rope_pushdown', 3, 10, 15], ['overhead_ext', 3, 10, 15]]),
    pull: day('Pull Day', [['pullup', 3, 5, 10], ['lat_pulldown', 3, 8, 12], ['cable_row', 3, 8, 12], ['face_pull', 3, 12, 15], ['rear_fly', 3, 12, 15], ['db_curl', 3, 10, 12], ['hammer', 3, 10, 12]]),
    legs: day('Leg Day', [['squat', 4, 6, 10], ['hack_squat', 3, 8, 12], ['rdl', 3, 8, 12], ['seated_leg_curl', 3, 10, 15], ['leg_ext', 3, 12, 15], ['standing_calf', 4, 12, 15]]),
    glutes: day('Glutes Day', [['hip_thrust', 4, 8, 12], ['bulgarian', 3, 8, 12], ['rdl', 3, 8, 12], ['cable_kickback', 3, 12, 15], ['abductor', 3, 15, 20], ['glute_bridge', 3, 12, 15]]),
    cardio: day('Cardio Day', [['treadmill_walk', 1, 20, 30], ['bike', 1, 15, 20], ['elliptical', 1, 10, 15]]),
    core: day('Core Day', [['plank', 3, 30, 60], ['side_plank', 3, 20, 40], ['crunch', 3, 15, 20], ['leg_raise', 3, 10, 15], ['russian_twist', 3, 15, 20], ['cable_crunch', 3, 12, 15], ['ab_roller', 3, 8, 12]]),
    hiit: day('HIIT / Conditioning', [['kb_swing', 4, 15, 20], ['box_jump', 4, 8, 10], ['mountain', 4, 30, 45], ['battle_ropes', 4, 20, 30], ['rower', 1, 10, 15]])
  };
  var one = function (k) { return { name: D[k].name, days: [D[k]] }; };
  window.DEFAULT_TEMPLATES = [
    one('fullA'), one('fullB'), one('upper'), one('lower'), one('push'), one('pull'), one('legs'), one('glutes'), one('cardio'), one('core'), one('hiit'),
    { name: 'Upper / Lower (4 days)', days: [D.upper, D.lower, D.upper, D.lower] },
    { name: 'Push / Pull / Legs', days: [D.push, D.pull, D.legs] }
  ];
})();
