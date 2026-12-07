import type {
  DifficultyTier,
  LevelGameMode,
  MainLevelConfig,
  MiniGameType,
  ProgressMap,
  QuestionCategory,
  StationConfig,
} from '../types';

export const STATIONS_PER_LEVEL = 10;
export const QUESTIONS_PER_STATION = 12;
export const REQUIRED_STATIONS_TO_UNLOCK_NEXT = 5;

export const CATEGORY_LABELS: Record<QuestionCategory, string> = {
  'العقيدة': 'العقيدة والتوحيد',
  'الفقه والعبادات': 'الفقه والعبادات',
  'السيرة النبوية': 'السيرة النبوية',
  'القرآن الكريم': 'القرآن الكريم',
  'الآداب والأخلاق': 'الآداب والأخلاق',
};

const ALL_CATEGORIES_ORDER: QuestionCategory[] = [
  'العقيدة',
  'الفقه والعبادات',
  'السيرة النبوية',
  'القرآن الكريم',
  'الآداب والأخلاق',
];

export const MINI_GAME_LABELS: Record<MiniGameType, string> = {
  archery: 'القوس والسهم',
  volleyball: 'الكرة الطائرة',
  basket: 'سلة الإجابات',
  car_race: 'سباق السيارات',
  balloon_dart: 'بالونات السماء',
  soccer_kick: 'ركلة المرمى',
  rocket_sky: 'الرحلة الفضائية',
};

export const LEVEL_MODE_LABELS: Record<LevelGameMode, string> = {
  ...MINI_GAME_LABELS,
  mixed: 'تحدي الألعاب المتنوعة',
};

export const MINI_GAME_HINTS: Record<MiniGameType, string> = {
  archery: 'اسحب الوتر للخلف وصوّب نحو اللوحة الصحيحة، ثم أطلق السهم',
  volleyball: 'انقر أو اسحب الكرة ذات الإجابة الصحيحة لإرسالها فوق الشبكة نحو الهدف',
  basket: 'حرّك السلة يمينًا ويسارًا باللمس أو الفأرة أو الأسهم لالتقاط الكرة الصحيحة',
  car_race: 'وجّه السيارة إلى المسار الذي يحمل الإجابة الصحيحة، أو انقر المسار للانطلاق السريع',
  balloon_dart: 'صوّب وأطلق السهم نحو البالون الذي يحمل الإجابة الصحيحة',
  soccer_kick: 'انقر على زاوية المرمى الصحيحة أو اسحب الكرة لتسديد الركلة نحو الشباك',
  rocket_sky: 'وجّه المركبة نحو البوابة النجمية التي تحمل الإجابة الصحيحة',
};

export const ALL_MINI_GAMES: MiniGameType[] = [
  'archery',
  'car_race',
  'balloon_dart',
  'soccer_kick',
  'basket',
  'volleyball',
  'rocket_sky',
];

export const MAIN_LEVELS: MainLevelConfig[] = [
  // المرحلة الأولى: مبتدئ (١ - ٥)
  {
    id: 1,
    title: 'المحطة الرئيسية الأولى: فروع الدين للمبتدئين',
    subtitle: 'فروع مستقلة في العقيدة والتوحيد والفقه والسيرة والقرآن والآداب',
    tier: 'beginner',
    tierLabel: 'مبتدئ',
    gameMode: 'mixed',
    focusCategories: ALL_CATEGORIES_ORDER,
  },
  {
    id: 2,
    title: 'طريق الطهارة والوضوء',
    subtitle: 'أحكام النظافة والوضوء والاستعداد للصلاة في الفقه',
    tier: 'beginner',
    tierLabel: 'مبتدئ',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات'],
  },
  {
    id: 3,
    title: 'عمود الدين: الصلاة',
    subtitle: 'أوقات الصلوات وركعاتها وأركانها الأساسية',
    tier: 'beginner',
    tierLabel: 'مبتدئ',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات'],
  },
  {
    id: 4,
    title: 'آداب المسلم وأذكاره',
    subtitle: 'الأذكار اليومية وآداب الطعام والاستئذان والخلق الحسن',
    tier: 'beginner',
    tierLabel: 'مبتدئ',
    gameMode: 'mixed',
    focusCategories: ['الآداب والأخلاق'],
  },
  {
    id: 5,
    title: 'بدايات السيرة النبوية',
    subtitle: 'مولد النبي ﷺ ونشأته ونزول الوحي في مكة',
    tier: 'beginner',
    tierLabel: 'مبتدئ',
    gameMode: 'mixed',
    focusCategories: ['السيرة النبوية'],
  },

  // المرحلة الثانية: متوسط (٦ - ١٠)
  {
    id: 6,
    title: 'رياض القرآن الكريم',
    subtitle: 'السور المكية والمدنية وآيات الفضل والأجزاء',
    tier: 'intermediate',
    tierLabel: 'متوسط',
    gameMode: 'mixed',
    focusCategories: ['القرآن الكريم'],
  },
  {
    id: 7,
    title: 'فقه الصيام والزكاة',
    subtitle: 'أركان الصيام ومبطلاته ومصارف الزكاة',
    tier: 'intermediate',
    tierLabel: 'متوسط',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات'],
  },
  {
    id: 8,
    title: 'الهجرة وبناء المدينة',
    subtitle: 'رحلة الهجرة والمسجد النبوي والمؤاخاة',
    tier: 'intermediate',
    tierLabel: 'متوسط',
    gameMode: 'mixed',
    focusCategories: ['السيرة النبوية'],
  },
  {
    id: 9,
    title: 'الملائكة والكتب والرسل',
    subtitle: 'أركان الإيمان الغيبية ومعرفة الأنبياء في العقيدة والتوحيد',
    tier: 'intermediate',
    tierLabel: 'متوسط',
    gameMode: 'mixed',
    focusCategories: ['العقيدة'],
  },
  {
    id: 10,
    title: 'محطة المنتصف الشاملة',
    subtitle: 'فروع مستقلة للمراجعة في العقيدة والفقه والسيرة والقرآن والآداب',
    tier: 'intermediate',
    tierLabel: 'متوسط',
    gameMode: 'mixed',
    focusCategories: ALL_CATEGORIES_ORDER,
  },

  // المرحلة الثالثة: شاطر (١١ - ١٥)
  {
    id: 11,
    title: 'رحلة الحج والعمرة',
    subtitle: 'المواقيت والإحرام والطواف والسعي والوقوف بعرفة',
    tier: 'advanced',
    tierLabel: 'شاطر',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات'],
  },
  {
    id: 12,
    title: 'غزوات المصطفى ﷺ',
    subtitle: 'من بدر وأحد والخندق إلى صلح الحديبية',
    tier: 'advanced',
    tierLabel: 'شاطر',
    gameMode: 'mixed',
    focusCategories: ['السيرة النبوية'],
  },
  {
    id: 13,
    title: 'الصحابة وشمائل النبوة',
    subtitle: 'فروع في السيرة النبوية والآداب والأخلاق',
    tier: 'advanced',
    tierLabel: 'شاطر',
    gameMode: 'mixed',
    focusCategories: ['السيرة النبوية', 'الآداب والأخلاق'],
  },
  {
    id: 14,
    title: 'أسماء الله واليوم الآخر',
    subtitle: 'معاني الأسماء الحسنى وأحداث الآخرة والقدر في التوحيد',
    tier: 'advanced',
    tierLabel: 'شاطر',
    gameMode: 'mixed',
    focusCategories: ['العقيدة'],
  },
  {
    id: 15,
    title: 'المعاملات والحقوق في الإسلام',
    subtitle: 'فروع في فقه المعاملات والآداب والأخلاق',
    tier: 'advanced',
    tierLabel: 'شاطر',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات', 'الآداب والأخلاق'],
  },

  // المرحلة الرابعة: متقن (١٦ - ٢٠)
  {
    id: 16,
    title: 'كنوز من علوم القرآن',
    subtitle: 'أسباب النزول والناسخ والمنسوخ وموضوعات السور',
    tier: 'master',
    tierLabel: 'متقن',
    gameMode: 'mixed',
    focusCategories: ['القرآن الكريم'],
  },
  {
    id: 17,
    title: 'قصص الأنبياء في الكتاب',
    subtitle: 'فروع في القرآن الكريم والعقيدة والتوحيد',
    tier: 'master',
    tierLabel: 'متقن',
    gameMode: 'mixed',
    focusCategories: ['القرآن الكريم', 'العقيدة'],
  },
  {
    id: 18,
    title: 'دقائق الفقه والسنن',
    subtitle: 'صلاة الكسوف والاستسقاء وسجود السهو وأحكام السفر',
    tier: 'master',
    tierLabel: 'متقن',
    gameMode: 'mixed',
    focusCategories: ['الفقه والعبادات'],
  },
  {
    id: 19,
    title: 'الفتح المبين والخلفاء',
    subtitle: 'فتح مكة وحجة الوداع وخلافة الراشدين',
    tier: 'master',
    tierLabel: 'متقن',
    gameMode: 'mixed',
    focusCategories: ['السيرة النبوية'],
  },
  {
    id: 20,
    title: 'قمة التمكّن الشامل',
    subtitle: 'فروع متقدمة لكل علم من العلوم الشرعية الخمسة',
    tier: 'master',
    tierLabel: 'متقن',
    gameMode: 'mixed',
    focusCategories: ALL_CATEGORIES_ORDER,
  },
];

export const STATION_NAMES = [
  'المحطة الأولى',
  'المحطة الثانية',
  'المحطة الثالثة',
  'المحطة الرابعة',
  'المحطة الخامسة',
  'المحطة السادسة',
  'المحطة السابعة',
  'المحطة الثامنة',
  'المحطة التاسعة',
  'المحطة العاشرة',
];

const ARABIC_PART_NUMS = ['١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠'];

/**
 * Maps each (levelId, stationId) to a single pure QuestionCategory.
 * Comprehensive levels (1, 10, 20) give 2 dedicated sub-stations per branch;
 * Dual-branch levels (13, 15, 17) give 5 stations per branch;
 * Single-branch levels devote all 10 stations strictly to their branch.
 */
export function getStationCategory(levelId: number, stationId: number): QuestionCategory {
  const level = MAIN_LEVELS.find((l) => l.id === levelId) ?? MAIN_LEVELS[0];
  const cats = level.focusCategories;
  if (cats.length <= 1) {
    return cats[0] ?? 'العقيدة';
  }
  if (cats.length === 2) {
    return stationId <= 5 ? cats[0] : cats[1];
  }
  const idx = Math.min(cats.length - 1, Math.floor((stationId - 1) / 2));
  return cats[idx];
}

export function getLevelStations(levelId: number): StationConfig[] {
  const level = MAIN_LEVELS.find((l) => l.id === levelId) ?? MAIN_LEVELS[0];
  const cats = level.focusCategories;
  const countsPerCat: Record<string, number> = {};

  return Array.from({ length: STATIONS_PER_LEVEL }, (_, idx) => {
    const stationId = idx + 1;
    const category = getStationCategory(level.id, stationId);
    const label = CATEGORY_LABELS[category];
    countsPerCat[category] = (countsPerCat[category] ?? 0) + 1;
    const partIndex = countsPerCat[category] - 1;

    const title =
      cats.length > 1
        ? `فرع ${label} (${ARABIC_PART_NUMS[partIndex] ?? partIndex + 1})`
        : `${STATION_NAMES[idx]} · ${label}`;

    const subtitle = `أسئلة مخصصة في ${label} فقط · ${QUESTIONS_PER_STATION} سؤالًا`;

    return {
      id: stationId,
      title,
      subtitle,
      category,
    };
  });
}

export function getStationConfig(levelId: number, stationId: number): StationConfig {
  const stations = getLevelStations(levelId);
  return stations[stationId - 1] ?? stations[0];
}

export function getLevelCategories(levelId: number): QuestionCategory[] {
  const level = MAIN_LEVELS.find((l) => l.id === levelId) ?? MAIN_LEVELS[0];
  return level.focusCategories;
}

export interface LevelUnlockStatus {
  unlocked: boolean;
  requiredLevelId: number | null;
  completedInRequired: number;
  requiredCount: number;
}

export function getCompletedCountInLevel(levelId: number, progress: ProgressMap): number {
  let completed = 0;
  for (let s = 1; s <= STATIONS_PER_LEVEL; s++) {
    if (progress[`${levelId}-${s}`]?.completed) {
      completed++;
    }
  }
  return completed;
}

export function getLevelUnlockStatus(
  levelId: number,
  progress: ProgressMap
): LevelUnlockStatus {
  if (levelId <= 1) {
    return {
      unlocked: true,
      requiredLevelId: null,
      completedInRequired: 0,
      requiredCount: 0,
    };
  }

  let prevUnlocked: boolean = true;
  for (let id = 2; id <= levelId; id++) {
    const prevCompleted = getCompletedCountInLevel(id - 1, progress);
    const isStepUnlocked: boolean =
      prevUnlocked && prevCompleted >= REQUIRED_STATIONS_TO_UNLOCK_NEXT;
    if (id === levelId) {
      return {
        unlocked: isStepUnlocked,
        requiredLevelId: id - 1,
        completedInRequired: prevCompleted,
        requiredCount: REQUIRED_STATIONS_TO_UNLOCK_NEXT,
      };
    }
    prevUnlocked = isStepUnlocked;
  }

  return {
    unlocked: false,
    requiredLevelId: levelId - 1,
    completedInRequired: 0,
    requiredCount: REQUIRED_STATIONS_TO_UNLOCK_NEXT,
  };
}

export function isTierUnlocked(tier: DifficultyTier, progress: ProgressMap): boolean {
  if (tier === 'beginner') return true;
  if (tier === 'intermediate') return getLevelUnlockStatus(6, progress).unlocked;
  if (tier === 'advanced') return getLevelUnlockStatus(11, progress).unlocked;
  return getLevelUnlockStatus(16, progress).unlocked;
}
