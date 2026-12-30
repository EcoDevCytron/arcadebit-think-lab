// Simulator tour build only (sh simbuild.sh . <sim dir> tests/tour-hooks.ts; not used by CI): every level open, Bahasa Malaysia.
// main.ts runs last, so this writes the save that app.init() then loads.
for (let g = 0; g < save.NGAMES; g++) settings.writeNumber("tl_t" + g, save.pack([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0]))
settings.writeNumber("tl_lang", 1)
