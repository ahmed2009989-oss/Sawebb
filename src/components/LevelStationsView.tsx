import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Play, RotateCcw, Star } from 'lucide-react';
import {
  CATEGORY_LABELS,
  LEVEL_MODE_LABELS,
  STATIONS_PER_LEVEL,
  getLevelCategories,
  getLevelStations,
} from '../data/levels';
import type { MainLevelConfig, ProgressMap, QuestionCategory } from '../types';
import { GameModeIcon } from './GameIcons';

interface LevelStationsViewProps {
  level: MainLevelConfig;
  progress: ProgressMap;
  isAuthenticated?: boolean;
  onBackToRoad: () => void;
  onStartStation: (stationId: number) => void;
}

export const LevelStationsView: React.FC<LevelStationsViewProps> = ({
  level,
  progress,
  isAuthenticated = false,
  onBackToRoad,
  onStartStation,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | QuestionCategory>('all');

  useEffect(() => {
    setSelectedCategory('all');
  }, [level.id]);

  const stations = getLevelStations(level.id);
  const levelCategories = getLevelCategories(level.id);
  const completedInLevel = stations.filter(
    (st) => progress[`${level.id}-${st.id}`]?.completed
  ).length;

  const visibleStations =
    selectedCategory === 'all'
      ? stations
      : stations.filter((st) => st.category === selectedCategory);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Level Header */}
      <section className="rounded-2xl border border-[#E6DEC8] bg-white p-6">
        <button
          type="button"
          onClick={onBackToRoad}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#0F6B50] hover:text-[#0B5640]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى خريطة المستويات</span>
        </button>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <GameModeIcon mode={level.gameMode} className="h-12 w-12 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#0D9488]">
                <span>المستوى {level.id} من ٢٠</span>
                <span aria-hidden="true">·</span>
                <span>{level.tierLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{LEVEL_MODE_LABELS[level.gameMode]}</span>
              </div>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#132A24]">
                {level.title}
              </h1>
              <p className="mt-1 text-sm sm:text-base text-[#52655E]">
                {level.subtitle}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] px-4 py-3 text-center">
            <div className="text-xs font-semibold text-[#52655E]">تقدم المستوى</div>
            <div className="mt-0.5 text-xl font-extrabold text-[#0F6B50] tabular-nums">
              {completedInLevel} / {STATIONS_PER_LEVEL}
            </div>
          </div>
        </div>

        {/* Branch Filter for Multi-Branch Levels (e.g. Level 1) */}
        {levelCategories.length > 1 && (
          <div className="mt-5 pt-4 border-t border-[#EFE8D8]">
            <div className="mb-2 text-xs font-bold text-[#52655E]">
              اختر الفرع العلمي (كل فرع له أسئلته المخصصة فقط):
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-[#0F6B50] text-white'
                    : 'border border-[#DFD6C3] bg-[#FAF7F0] text-[#3D524B] hover:bg-[#EFE8D8]'
                }`}
              >
                كل الفروع ({stations.length})
              </button>
              {levelCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                      active
                        ? 'bg-[#0F6B50] text-white'
                        : 'border border-[#DFD6C3] bg-[#FAF7F0] text-[#3D524B] hover:bg-[#EFE8D8]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Sub-Stations Path */}
      <section className="relative pr-12 sm:pr-14 space-y-3.5">
        <div
          className="pointer-events-none absolute top-6 bottom-6 right-5 sm:right-6 w-1 border-r-4 border-dashed border-[#D3C8B2]"
          aria-hidden="true"
        />

        {visibleStations.map((station) => {
          const stationId = station.id;
          const record = progress[`${level.id}-${stationId}`];
          const isDone = Boolean(record?.completed);
          const stars = record?.stars ?? 0;
          const showFreeTeaserHint =
            !isAuthenticated && level.id === 1 && stationId === 1;

          return (
            <div key={stationId} className="relative flex items-center">
              {/* Station Node */}
              <div
                className={`absolute -right-12 sm:-right-14 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-extrabold tabular-nums ${
                  isDone
                    ? 'border-[#059669] bg-[#059669] text-white'
                    : 'border-[#0F6B50] bg-white text-[#0F6B50]'
                }`}
              >
                {isDone ? (
                  <Check className="h-5 w-5" aria-label="محطة مكتملة" />
                ) : (
                  stationId
                )}
              </div>

              {/* Station Card */}
              <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-2xl border border-[#E6DEC8] bg-white px-5 py-4 transition-colors hover:border-[#0D9488]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#0D9488]">
                    <span>{CATEGORY_LABELS[station.category]}</span>
                    {showFreeTeaserHint && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#C68B2C]">
                          ٤ أسئلة تجريبية مجانية
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-0.5 text-base sm:text-lg font-extrabold text-[#132A24]">
                    {station.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-[#52655E]">
                    {station.subtitle}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#52655E]">
                    <div className="flex items-center gap-0.5" aria-label={`${stars} من ٣ نجوم`}>
                      {[1, 2, 3].map((sNum) => (
                        <Star
                          key={sNum}
                          className={`h-4 w-4 ${
                            sNum <= stars
                              ? 'fill-[#C68B2C] text-[#C68B2C]'
                              : 'fill-[#EFE8D8] text-[#D9CEB8]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    {isDone && record && (
                      <>
                        <span className="tabular-nums">
                          أفضل نتيجة: <strong className="text-[#0F6B50]">{record.bestScore}</strong>
                        </span>
                        <span className="tabular-nums">
                          الدقة: <strong className="text-[#132A24]">{record.bestAccuracy}%</strong>
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartStation(stationId)}
                  className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isDone
                      ? 'border border-[#DFD6C3] bg-[#FAF7F0] text-[#132A24] hover:bg-[#EFE8D8]'
                      : 'bg-[#0F6B50] text-white hover:bg-[#0B5640]'
                  }`}
                >
                  {isDone ? (
                    <>
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>إعادة المحطة</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>ابدأ المحطة</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
