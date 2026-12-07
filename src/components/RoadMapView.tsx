import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Compass, Lock, Star, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  LEVEL_MODE_LABELS,
  MAIN_LEVELS,
  QUESTIONS_PER_STATION,
  STATIONS_PER_LEVEL,
  getLevelUnlockStatus,
  getStationConfig,
  isTierUnlocked,
} from '../data/levels';
import type { DifficultyTier, MainLevelConfig, ProgressMap } from '../types';
import { GameModeIcon } from './GameIcons';

interface RoadMapViewProps {
  progress: ProgressMap;
  totalScore: number;
  nextDestination: { levelId: number; stationId: number };
  isAuthenticated?: boolean;
  lockedNotice?: string | null;
  onClearLockedNotice?: () => void;
  onSelectLevel: (level: MainLevelConfig) => void;
  onQuickPlayNext: () => void;
  onOpenAuth?: () => void;
}

type TierFilter = 'all' | DifficultyTier;

const TIER_FILTERS: { id: TierFilter; label: string }[] = [
  { id: 'all', label: 'كل الطريق (٢٠)' },
  { id: 'beginner', label: 'مبتدئ (١–٥)' },
  { id: 'intermediate', label: 'متوسط (٦–١٠)' },
  { id: 'advanced', label: 'شاطر (١١–١٥)' },
  { id: 'master', label: 'متقن (١٦–٢٠)' },
];

export const RoadMapView: React.FC<RoadMapViewProps> = ({
  progress,
  totalScore,
  nextDestination,
  isAuthenticated = false,
  lockedNotice = null,
  onClearLockedNotice,
  onSelectLevel,
  onQuickPlayNext,
  onOpenAuth,
}) => {
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');

  const completedStationsCount = Object.values(progress).filter(
    (p) => p.completed
  ).length;
  const totalStars = Object.values(progress).reduce(
    (sum, p) => sum + (p.stars || 0),
    0
  );

  const nextLevelObj =
    MAIN_LEVELS.find((l) => l.id === nextDestination.levelId) ?? MAIN_LEVELS[0];
  const nextStationObj = getStationConfig(
    nextLevelObj.id,
    nextDestination.stationId
  );

  const filteredLevels =
    tierFilter === 'all'
      ? MAIN_LEVELS
      : MAIN_LEVELS.filter((lvl) => lvl.tier === tierFilter);

  const getLevelStats = (levelId: number) => {
    let completed = 0;
    let stars = 0;
    for (let s = 1; s <= STATIONS_PER_LEVEL; s++) {
      const entry = progress[`${levelId}-${s}`];
      if (entry?.completed) completed++;
      if (entry?.stars) stars += entry.stars;
    }
    return { completed, stars };
  };

  const selectedTierLocked =
    tierFilter !== 'all' && !isTierUnlocked(tierFilter, progress);

  return (
    <div className="space-y-6">
      {/* Journey Hero Banner */}
      <section className="rounded-2xl border border-[#E6DEC8] bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="text-sm font-semibold text-[#0D9488]">
              طريق المعرفة الدينية · ٢٠ مستوى × ١٠ محطات × {QUESTIONS_PER_STATION} سؤالًا
            </p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold leading-tight text-[#132A24] [text-wrap:balance]">
              تعلّم ضروريات دينك عبر فروع مرتبة وتحديات تفاعلية
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#3D524B] max-w-2xl">
              ابدأ من المحطة الرئيسية الأولى (مبتدئ) بفروعها المستقلة في العقيدة والتوحيد والفقه والسيرة والقرآن والآداب؛ لكل فرع أسئلته الخاصة دون خلط، وتُفتح المستويات المتقدمة تدريجيًا مع تقدمك.
            </p>

            {/* Clean unboxed metrics */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#3D524B]">
              <div>
                <span className="text-[#52655E]">المحطات المنجزة: </span>
                <strong className="font-extrabold text-[#0F6B50] tabular-nums">
                  {completedStationsCount} / {MAIN_LEVELS.length * STATIONS_PER_LEVEL}
                </strong>
              </div>
              <div>
                <span className="text-[#52655E]">مجموع النقاط: </span>
                <strong className="font-extrabold text-[#132A24] tabular-nums">
                  {totalScore}
                </strong>
              </div>
              <div className="inline-flex items-center gap-1">
                <Star className="h-4 w-4 fill-[#C68B2C] text-[#C68B2C]" aria-hidden="true" />
                <strong className="font-extrabold text-[#C68B2C] tabular-nums">
                  {totalStars}
                </strong>
                <span className="text-[#52655E]">نجمة</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] p-5">
            <div>
              <div className="text-xs font-semibold text-[#0D9488]">
                {isAuthenticated ? 'وجهتك التالية على الطريق' : 'ابدأ رحلتك الآن'}
              </div>
              <div className="mt-1 text-base font-extrabold text-[#132A24]">
                المستوى {nextLevelObj.id}: {nextLevelObj.title}
              </div>
              <div className="mt-1 text-xs font-semibold text-[#52655E]">
                {nextStationObj.title} · {LEVEL_MODE_LABELS[nextLevelObj.gameMode]}
              </div>
              {!isAuthenticated && (
                <p className="mt-2 text-xs font-semibold text-[#0F6B50]">
                  جرّب أول ٤ أسئلة تشويقية مجانًا في فرع العقيدة والتوحيد، ثم سجّل دخولك عند السؤال الخامس لفتح كل المحطات وحفظ تقدمك.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onQuickPlayNext}
              className="mt-4 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F6B50] px-5 py-3 text-sm sm:text-base font-bold text-white transition-colors hover:bg-[#0B5640] whitespace-nowrap"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>{isAuthenticated ? 'واصل المسيرة' : 'ابدأ التجربة التشويقية'}</span>
            </button>

            {!isAuthenticated && onOpenAuth && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-2 w-full min-h-[40px] rounded-xl border border-[#DFD6C3] bg-white px-4 py-2 text-xs font-bold text-[#132A24] transition-colors hover:bg-[#F3EDE0]"
              >
                الدخول بحساب جوجل
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Tier Filter Segmented Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#132A24]">
          خريطة المستويات الرئيسية
        </h2>

        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E6DEC8] bg-white p-1.5">
          {TIER_FILTERS.map((tf) => {
            const active = tierFilter === tf.id;
            const locked = tf.id !== 'all' && !isTierUnlocked(tf.id, progress);
            return (
              <button
                key={tf.id}
                type="button"
                onClick={() => {
                  setTierFilter(tf.id);
                  if (onClearLockedNotice) onClearLockedNotice();
                }}
                className={`inline-flex items-center gap-1.5 min-h-[36px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0F6B50] text-white'
                    : locked
                    ? 'text-[#7A7467] hover:bg-[#F3EDE0]'
                    : 'text-[#3D524B] hover:bg-[#F3EDE0] hover:text-[#132A24]'
                }`}
              >
                {locked && <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{tf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lock Notice / Tier Locked Info */}
      {(lockedNotice || selectedTierLocked) && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-sm font-semibold text-[#92400E]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
            <span>
              {lockedNotice ??
                'هذه المرحلة المتقدمة مقفلة حاليًا. ابدأ من المستوى ١ (مبتدئ) وأتمّ ٥ محطات في كل مستوى لفتح المستويات التالية بالتدرج.'}
            </span>
          </div>
          {lockedNotice && onClearLockedNotice && (
            <button
              type="button"
              onClick={onClearLockedNotice}
              aria-label="إغلاق التنبيه"
              className="shrink-0 rounded-lg p-1 text-[#92400E] hover:bg-[#FEF3C7]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Winding Road of 20 Main Levels */}
      <div className="relative">
        {/* Central road spine on desktop, right spine on mobile */}
        <div
          className="pointer-events-none absolute top-6 bottom-6 right-7 md:right-1/2 md:translate-x-1/2 w-1 border-r-4 border-dashed border-[#D3C8B2]"
          aria-hidden="true"
        />

        <div className="space-y-4 md:space-y-6">
          {filteredLevels.map((level, index) => {
            const stats = getLevelStats(level.id);
            const unlockStatus = getLevelUnlockStatus(level.id, progress);
            const isUnlocked = unlockStatus.unlocked;
            const isComplete = stats.completed === STATIONS_PER_LEVEL;
            const isCurrent = isUnlocked && level.id === nextDestination.levelId;
            const alignLeftOnDesktop = index % 2 === 1;
            const branchesText = level.focusCategories
              .map((cat) => CATEGORY_LABELS[cat])
              .join(' · ');

            return (
              <div
                key={level.id}
                className={`relative flex items-center pr-14 md:pr-0 ${
                  alignLeftOnDesktop ? 'md:justify-end' : 'md:justify-start'
                }`}
              >
                {/* Milestone Node on the road */}
                <div
                  className={`absolute right-2 md:right-1/2 md:translate-x-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-extrabold tabular-nums transition-colors ${
                    !isUnlocked
                      ? 'border-[#D3C8B2] bg-[#EFE8D8] text-[#7A7467]'
                      : isComplete
                      ? 'border-[#059669] bg-[#059669] text-white'
                      : isCurrent
                      ? 'border-[#C68B2C] bg-[#0F6B50] text-white ring-4 ring-[#C68B2C]/20'
                      : 'border-[#D9CEB8] bg-white text-[#132A24]'
                  }`}
                >
                  {!isUnlocked ? (
                    <Lock className="h-4 w-4" aria-label="مستوى مقفل" />
                  ) : isComplete ? (
                    <Check className="h-5 w-5" aria-label="مكتمل" />
                  ) : (
                    level.id
                  )}
                </div>

                {/* Level Card */}
                <div className="w-full md:w-[calc(50%-2.5rem)]">
                  <button
                    type="button"
                    onClick={() => onSelectLevel(level)}
                    aria-disabled={!isUnlocked}
                    className={`w-full text-right rounded-2xl border p-5 transition-all ${
                      !isUnlocked
                        ? 'border-[#DFD6C3] bg-[#F5F1E8] hover:border-[#C68B2C]/60'
                        : isCurrent
                        ? 'border-[#0F6B50] bg-white shadow-sm hover:border-[#0D9488]'
                        : 'border-[#E6DEC8] bg-white hover:border-[#0D9488]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <div className={!isUnlocked ? 'opacity-65 grayscale-[35%]' : ''}>
                          <GameModeIcon mode={level.gameMode} />
                        </div>
                        <div>
                          <div
                            className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${
                              !isUnlocked ? 'text-[#7A7467]' : 'text-[#0D9488]'
                            }`}
                          >
                            <span>المستوى {level.id}</span>
                            <span aria-hidden="true">·</span>
                            <span>{level.tierLabel}</span>
                            {!isUnlocked && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#92400E]">مقفل</span>
                              </>
                            )}
                          </div>
                          <h3
                            className={`mt-1 text-base sm:text-lg font-extrabold ${
                              !isUnlocked ? 'text-[#5C584D]' : 'text-[#132A24]'
                            }`}
                          >
                            {level.title}
                          </h3>
                          <p className="mt-0.5 text-xs sm:text-sm text-[#52655E]">
                            {level.subtitle}
                          </p>
                          <p className="mt-1.5 text-xs font-semibold text-[#0F6B50]/90">
                            الفروع: {branchesText}
                          </p>
                        </div>
                      </div>

                      {isUnlocked ? (
                        <ArrowLeft
                          className="mt-1 h-5 w-5 shrink-0 text-[#52655E]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="mt-1 h-5 w-5 shrink-0 text-[#8A7F6B]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {/* Footer: Unlock Requirement or 10 Sub-station Progress */}
                    <div className="mt-4 pt-3 border-t border-[#EFE8D8]">
                      {isUnlocked ? (
                        <>
                          <div className="flex items-center justify-between text-xs font-semibold text-[#52655E]">
                            <span className="tabular-nums">
                              {stats.completed} / {STATIONS_PER_LEVEL} محطات فرعية
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums text-[#C68B2C]">
                              <Star className="h-3.5 w-3.5 fill-[#C68B2C]" aria-hidden="true" />
                              {stats.stars} / {STATIONS_PER_LEVEL * 3}
                            </span>
                          </div>

                          <div className="mt-2 grid grid-cols-10 gap-1">
                            {Array.from({ length: STATIONS_PER_LEVEL }).map((_, sIdx) => {
                              const sDone = progress[`${level.id}-${sIdx + 1}`]?.completed;
                              return (
                                <div
                                  key={sIdx}
                                  className={`h-1.5 rounded-full ${
                                    sDone ? 'bg-[#0F6B50]' : 'bg-[#EFE8D8]'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center justify-between text-xs font-semibold text-[#7A7467]">
                          <span>
                            أتمّ {unlockStatus.requiredCount} محطات في المستوى{' '}
                            {unlockStatus.requiredLevelId} لفتح هذا المستوى
                          </span>
                          <span className="tabular-nums text-[#92400E]">
                            {Math.min(
                              unlockStatus.completedInRequired,
                              unlockStatus.requiredCount
                            )}{' '}
                            / {unlockStatus.requiredCount}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
