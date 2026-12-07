import type {
  DifficultyTier,
  SessionQuestion,
  TriviaQuestion,
} from '../types';
import {
  ALL_MINI_GAMES,
  MAIN_LEVELS,
  QUESTIONS_PER_STATION,
  getStationCategory,
} from './levels';
import { ADVANCED_QUESTIONS } from './questionsAdvanced';
import { BEGINNER_QUESTIONS } from './questionsBeginner';
import { INTERMEDIATE_QUESTIONS } from './questionsIntermediate';
import { MASTER_QUESTIONS } from './questionsMaster';

export const QUESTIONS_BANK: TriviaQuestion[] = [
  ...BEGINNER_QUESTIONS,
  ...INTERMEDIATE_QUESTIONS,
  ...ADVANCED_QUESTIONS,
  ...MASTER_QUESTIONS,
];

const SEEN_STORAGE_KEY = 'sawwib_seen_questions_v1';

function readSeenIds(): Set<string> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return new Set();
    }
    const raw = window.localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((id) => typeof id === 'string'));
    }
  } catch {
    // Ignore storage read failure
  }
  return new Set();
}

export function markQuestionSeen(questionId: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const seen = readSeenIds();
    seen.add(questionId);
    window.localStorage.setItem(
      SEEN_STORAGE_KEY,
      JSON.stringify(Array.from(seen))
    );
  } catch {
    // Ignore storage write failure
  }
}

export function clearSeenQuestions(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(SEEN_STORAGE_KEY);
  } catch {
    // Ignore storage clear failure
  }
}

function clearSeenQuestionsForIds(idsToClear: Set<string>): Set<string> {
  const current = readSeenIds();
  const remaining = new Set(Array.from(current).filter((id) => !idsToClear.has(id)));
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(
        SEEN_STORAGE_KEY,
        JSON.stringify(Array.from(remaining))
      );
    }
  } catch {
    // Ignore storage write failure
  }
  return remaining;
}

function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffleQuestionOptions(q: TriviaQuestion): TriviaQuestion {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(indexed, Math.random);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect) as
    | 0
    | 1
    | 2;
  return {
    ...q,
    options: [shuffled[0].text, shuffled[1].text, shuffled[2].text],
    correctIndex: newCorrectIndex,
  };
}

const TIER_PRIORITY: Record<DifficultyTier, DifficultyTier[]> = {
  beginner: ['beginner', 'intermediate', 'advanced', 'master'],
  intermediate: ['intermediate', 'advanced', 'beginner', 'master'],
  advanced: ['advanced', 'master', 'intermediate', 'beginner'],
  master: ['master', 'advanced', 'intermediate', 'beginner'],
};

function rotatePool<T>(pool: T[], offset: number): T[] {
  if (pool.length === 0) return pool;
  const idx = ((offset % pool.length) + pool.length) % pool.length;
  return [...pool.slice(idx), ...pool.slice(0, idx)];
}

/**
 * Builds a pure 12-question station strictly from the station's single category
 * (zero cross-category mixing), prioritizing unseen questions in the level's
 * difficulty tier and cycling through all 7 mini-games.
 */
export function buildStationQuestions(
  levelId: number,
  stationId: number
): SessionQuestion[] {
  const level = MAIN_LEVELS.find((l) => l.id === levelId) ?? MAIN_LEVELS[0];
  const stationCategory = getStationCategory(level.id, stationId);
  const rng = createSeededRng(levelId * 131 + stationId * 53 + 19);

  const categoryPool = QUESTIONS_BANK.filter(
    (q) => q.category === stationCategory
  );
  const categoryIds = new Set(categoryPool.map((q) => q.id));

  let seen = readSeenIds();
  const unseenInCategory = categoryPool.filter((q) => !seen.has(q.id));
  if (unseenInCategory.length < QUESTIONS_PER_STATION) {
    seen = clearSeenQuestionsForIds(categoryIds);
  }

  const tiers = TIER_PRIORITY[level.tier];
  const stationOffset = (levelId - 1) * 17 + (stationId - 1) * 11;

  const pickByTier = (tier: DifficultyTier, onlyUnseen: boolean) => {
    const matching = categoryPool.filter(
      (q) => q.tier === tier && (!onlyUnseen || !seen.has(q.id))
    );
    return rotatePool(shuffleArray(matching, rng), stationOffset);
  };

  // Prefer unseen questions from the level's exact difficulty tier first,
  // then unseen questions from other tiers within the SAME category only.
  const orderedCandidates: TriviaQuestion[] = [
    ...tiers.flatMap((t) => pickByTier(t, true)),
    ...tiers.flatMap((t) => pickByTier(t, false)),
  ];

  const uniquePicked: TriviaQuestion[] = [];
  const usedIds = new Set<string>();
  for (const q of orderedCandidates) {
    if (!usedIds.has(q.id)) {
      usedIds.add(q.id);
      uniquePicked.push(q);
      if (uniquePicked.length === QUESTIONS_PER_STATION) break;
    }
  }

  const ordered = shuffleArray(uniquePicked, rng);

  // Build a varied mini-game sequence per station (all 7 games, zero consecutive repeats)
  const gameSequence = shuffleArray(ALL_MINI_GAMES, rng);
  const isFirstTeaserStation = levelId === 1 && stationId === 1;
  const teaserStart = ['archery', 'car_race', 'balloon_dart', 'soccer_kick'] as const;

  let prevGame = '';
  return ordered.map((q, idx) => {
    const shuffledQ = shuffleQuestionOptions(q);
    let gameType =
      isFirstTeaserStation && idx < teaserStart.length
        ? teaserStart[idx]
        : gameSequence[(idx + stationId) % gameSequence.length];

    if (gameType === prevGame) {
      const alt = gameSequence.find((g) => g !== prevGame) ?? ALL_MINI_GAMES[0];
      gameType = alt;
    }
    prevGame = gameType;

    return {
      ...shuffledQ,
      gameType,
    };
  });
}
