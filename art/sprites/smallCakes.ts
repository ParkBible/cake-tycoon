// 진열장과 쇼윈도에 놓인 작은 케이크. 색 글자는 art/scenery.ts의 SCENE_COLORS를 따른다

export const WINDOW_CAKES = [
  [
    '.....r.....',
    '....rRr....',
    '..cccccccc.',
    '.cccccccccd',
    '.cCcccCccCd',
    '.ggcgggcggG',
    '.gggggggggG',
    '.ccccccccCd',
    '.gggggggggG',
    '..GGGGGGGG.',
  ],
  [
    '...r...r...',
    '..prppprpp.',
    '.pppppppppP',
    '.ppPpppPppP',
    '.hhPhhhPhhk',
    '.hhhhhhhhhk',
    '.pppppppppP',
    '.hhhhhhhhhk',
    '..kkkkkkkk.',
  ],
] as const;

export const CUPCAKES = [
  ['..r..', '.ppP.', 'ppppP', '.nNn.', '.nNN.'],
  ['..u..', '.ccd.', 'ccccd', '.mMm.', '.mMM.'],
  ['..g..', '.mmM.', 'mmmmM', '.pPp.', '.pPP.'],
  ['..c..', '.hhk.', 'hhhhk', '.gGg.', '.gGG.'],
] as const;

/** 은쟁반에 올린 한 뼘짜리 케이크 */
export const SHELF_CAKES = [
  [
    '.....r.....',
    '..cccRccd..',
    '.cccccccCd.',
    '.gcggcggcG.',
    '.ggggggggG.',
    '.GGGGGGGGb.',
    'sssssssssSS',
    '...AAAAA...',
  ],
  [
    '...r..r....',
    '..pppppPP..',
    '.pppppppPP.',
    '.hphhphhPk.',
    '.hhhhhhhhk.',
    '.kkkkkkkkK.',
    'sssssssssSS',
    '...AAAAA...',
  ],
  [
    '....uU.....',
    '..ccuuccd..',
    '.cccccccCd.',
    '.lcllcllcL.',
    '.llllllllL.',
    '.LLLLLLLLf.',
    'sssssssssSS',
    '...AAAAA...',
  ],
] as const;
