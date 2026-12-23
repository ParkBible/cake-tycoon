import { mirrorRows } from './sprite.ts';

// 여러 그림에 똑같이 들어가는 무늬

/** 오븐과 진열장에 붙는 붉은 하트 */
export const HEART_MOTIF = ['.QQ.QQ.', 'QQQQQQQ', 'QQQQQQQ', '.QQQQQ.', '..QQQ..', '...Q...'];

/** 멀리 뜬 작은 구름 */
export const SMALL_CLOUD = ['...CCC....', '.CCCCCCC..', 'CCCCCCCCCC'];

/** 가게 간판과 벽 액자 위에 얹는 금관 */
export const GOLD_CROWN = mirrorRows([
  '........V',
  'V......VV',
  'VV....VVV',
  'VVV..VVVV',
  'VVVVVVVVp',
  'VVVVVVVVp',
  'vvvvvvvvv',
]);

/** 다온이 그린 공주님 성. 병실 머리맡에 있던 그림이 나중에 가게 벽에 걸린다 */
export const CASTLE_DRAWING = [
  'CCCCCCCCCCCCCCCCCCCC',
  'CCCCCCpCCCCCCpCCCCCC',
  'CVVCCpppCCCCpppCCCCC',
  'CVVCpppppCCpppppCCCC',
  'CCCCCPPPCpCCPPPCCCCC',
  'CCCCCPPPpppCPPPCCCCC',
  'CCCCCPPPPPPPPPPCCQCC',
  'CCCCCPPPPyyPPPPCCFCC',
  'CCFFFPPPPyyPPPPFFFCC',
  'CCCCCCCCCCCCCCCCCCCC',
];
