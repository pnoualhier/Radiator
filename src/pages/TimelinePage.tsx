import React, { useState, useMemo } from 'react';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  TIMELINE_EVENTS_2026,
  TIMELINE_MONTHS,
  TIMELINE_YEARS,
} from '../data/timelineEvents';
import {
  History,
  Calendar,
  Radio,
  AlertTriangle,
  CloudRain,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import {
  Card,
  PageHeader,
  SectionHeader,
  StatusPill,
  ScientificDisclosure,
  StateNotice,
} from '../components/ui/primitives';
import { useChartTheme } from '../hooks/useChartTheme';

interface TimelinePageProps {
  onSelectStationByName?: (stationName: string) => void;
}

export const TimelinePage: React.FC<TimelinePageProps> = ({ onSelectStationByName }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedMonth, setSelectedMonth] = useState<number | 'ALL'>('ALL');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'OFFICIAL' | 'ENVIRONMENTAL' | 'SPIKES'>('ALL');
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const chartTheme = useChartTheme();

  const filteredEvents = useMemo(() => {
    return TIMELINE_EVENTS_2026.filter(evt => {
      if (evt.year !== selectedYear) return false;
      if (selectedMonth !== 'ALL' && evt.month !== selectedMonth) return false;

      if (activeFilter === 'OFFICIAL') {
        return evt.officialAlert.inesLevel !== 'AUCUN';
      }
      if (activeFilter === 'ENVIRONMENTAL') {
        return (
          evt.environmental.phenomenon === 'ORAGE_RADON_WASHOUT' ||
          evt.environmental.phenomenon === 'POUSSIERE_SAHARIENNE'
        );
      }
      if (activeFilter === 'SPIKES') {
        return evt.teleray.deltaPercent > 20;
      }
      return true;
    });
  }, [selectedYear, selectedMonth, activeFilter]);

  const chartData = useMemo(() => {
    return [
      { month: 'Jan', avgDose: 98, peakDose: 218, eventCount: 1 },
      { month: 'Fév', avgDose: 96, peakDose: 96, eventCount: 1 },
      { month: 'Mars', avgDose: 97, peakDose: 104, eventCount: 1 },
      { month: 'Avril', avgDose: 95, peakDose: 95, eventCount: 1 },
      { month: 'Mai', avgDose: 99, peakDose: 106, eventCount: 1 },
      { month: 'Juin', avgDose: 96, peakDose: 110, eventCount: 1 },
      { month: 'Juil', avgDose: 95, peakDose: 95, eventCount: 0 },
      { month: 'Août', avgDose: 96, peakDose: 97, eventCount: 1 },
      { month: 'Sept', avgDose: 97, peakDose: 97, eventCount: 0 },
      { month: 'Oct', avgDose: 102, peakDose: 242, eventCount: 1 },
    ];
  }, []);

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Chronologie pédagogique & corrélation"
        icon={<History className="w-4 h-4" />}
        title="Chronologie des événements marquants"
        subtitle="Comprendre comment les variations mesurées par les capteurs (pluie, poussières sahariennes, exercices) se distinguent des événements nucléaires officiels classés sur l’échelle INES (International Nuclear and Radiological Event Scale)."
        meta={
          <>
            <StatusPill
              tone="demo"
              icon={<FlaskConical className="w-3.5 h-3.5" />}
              label="Référentiel pédagogique illustratif (hors flux alertes en direct)"
            />
            <HelpTooltip
              title="Juxtaposition analytique historique"
              position="bottom"
              align="start"
              content="Croise trois dimensions pédagogiques : 1) Variations de débit de dose gamma (Téléray), 2) Contexte officiel ASNR / IRSN (Autorité de Sûreté Nucléaire et de Radioprotection) et 3) Contexte météorologique (lessivage du radon par la pluie, poussières sahariennes). Pour les alertes officielles synchronisées en direct, consultez l'onglet Alertes."
            />
          </>
        }
        actions={
          <div className="inline-flex items-center gap-1 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] p-1">
            {TIMELINE_YEARS.map(year => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tabular-data transition cursor-pointer ${
                  selectedYear === year
                    ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824] shadow-xs'
                    : 'text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        }
      />

      {/* Explicit Transparency Notice */}
      <div
        style={{
          backgroundColor: 'var(--rf-status-demo-bg)',
          borderColor: 'var(--rf-status-demo-border)',
          color: 'var(--rf-status-demo-text)',
        }}
        className="rounded-2xl border p-4 text-xs flex items-start gap-3"
      >
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong>Cadre de lecture :</strong> Cette chronologie présente des <strong>scénarios documentés de référence</strong> destinés à illustrer l’interprétation scientifique (pics naturels sous orage vs exercices de sécurité civile). Elle ne remplace pas les flux d’alertes officielles en temps réel.
        </div>
      </div>

      {/* 3 analytical pillars (Level 1) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card padding="sm" className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-400 shrink-0">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--rf-app-text)]">1. Mesure gamma (Téléray)</div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
              Variation locale du débit de dose ambiant en nanosieverts par heure (nSv/h).
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-400 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--rf-app-text)]">2. Contexte officiel (ASNR / IRSN)</div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
              Communiqués d’autorité, exercices planifiés et classement éventuel sur l’échelle INES.
            </p>
          </div>
        </Card>

        <Card padding="sm" className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-400 shrink-0">
            <CloudRain className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--rf-app-text)]">3. Contexte météorologique</div>
            <p className="text-xs text-[var(--rf-app-text-secondary)] mt-0.5">
              Lessivage naturel du radon par la pluie (« washout »), brumes sahariennes ou altitude.
            </p>
          </div>
        </Card>
      </div>

      {/* Filters & Monthly Navigation */}
      <Card className="space-y-4">
        <SectionHeader
          icon={<Calendar className="w-4 h-4" />}
          title={`Navigation chronologique ${selectedYear}`}
          subtitle={`${filteredEvents.length} épisode(s) documenté(s) pour le filtre sélectionné`}
          action={
            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              {(
                [
                  { id: 'ALL', label: 'Tous' },
                  { id: 'OFFICIAL', label: 'Alertes INES / Exercices' },
                  { id: 'ENVIRONMENTAL', label: 'Pluie & Radon / Météo' },
                  { id: 'SPIKES', label: 'Hausses ponctuelles (> +20 %)' },
                ] as const
              ).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveFilter(f.id)}
                  data-demo-id={`chrono-filtre-${f.id}`}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition cursor-pointer ${
                    activeFilter === f.id
                      ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                      : 'bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          }
        />

        {/* Month Selector */}
        <div className="overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedMonth('ALL')}
              className={`px-3 py-1.5 rounded-xl border font-semibold transition cursor-pointer shrink-0 ${
                selectedMonth === 'ALL'
                  ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0]'
                  : 'bg-[var(--rf-app-surface-2)] border-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)] hover:text-[var(--rf-app-text)]'
              }`}
            >
              {selectedYear} · Année complète
            </button>

            {TIMELINE_MONTHS.map(m => {
              const hasEvents = TIMELINE_EVENTS_2026.some(
                e => e.year === selectedYear && e.month === m.num
              );
              const isSelected = selectedMonth === m.num;

              return (
                <button
                  key={m.num}
                  type="button"
                  disabled={!hasEvents}
                  onClick={() => setSelectedMonth(isSelected ? 'ALL' : m.num)}
                  className={`px-2.5 py-1.5 rounded-xl border font-medium transition flex items-center gap-1.5 shrink-0 ${
                    isSelected
                      ? 'bg-[#174A68] text-white border-[#174A68] dark:bg-[#4BA3D0] dark:text-[#0D1824] dark:border-[#4BA3D0] cursor-pointer'
                      : hasEvents
                      ? 'bg-[var(--rf-app-surface-2)] border-[var(--rf-app-border)] text-[var(--rf-app-text)] hover:border-[#287CA5] cursor-pointer'
                      : 'bg-[var(--rf-app-surface-2)]/40 border-[var(--rf-app-border)]/50 text-[var(--rf-app-muted)] opacity-55 cursor-not-allowed'
                  }`}
                >
                  <span>{m.short}</span>
                  {hasEvents && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-current' : 'bg-[#16A6A0]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Overview Area Chart (Dual Theme) */}
        <ScientificDisclosure
          title="Courbe de synthèse annuelle de référence (nSv/h)"
          subtitle="Valeurs de référence mensuelles et pics ponctuels d’épisodes pluvieux illustratifs"
          badge="Niveau 2 · Graphique illustratif"
          defaultOpen
        >
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="timelineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartTheme.warningStroke} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={chartTheme.warningStroke} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridColor} vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke={chartTheme.axisColor}
                  tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                />
                <YAxis
                  stroke={chartTheme.axisColor}
                  tick={{ fontSize: 11, fill: chartTheme.tickColor }}
                  domain={[70, 260]}
                  unit=" nSv/h"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const d = payload[0].payload;
                      return (
                        <div
                          style={{
                            backgroundColor: chartTheme.tooltipBg,
                            borderColor: chartTheme.tooltipBorder,
                            color: chartTheme.tooltipText,
                          }}
                          className="rounded-xl border p-3 text-xs shadow-lg space-y-1"
                        >
                          <div className="font-bold">{d.month} {selectedYear} (Référence illustrative)</div>
                          <div className="tabular-data">
                            Moyenne mensuelle : <strong>{d.avgDose} nSv/h</strong>
                          </div>
                          {d.peakDose > d.avgDose && (
                            <div className="tabular-data" style={{ color: chartTheme.warningStroke }}>
                              Pic météo ponctuel : <strong>{d.peakDose} nSv/h</strong>
                            </div>
                          )}
                          <div style={{ color: chartTheme.tooltipMuted }} className="text-[11px]">
                            {d.eventCount} épisode répertorié
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine
                  y={100}
                  stroke={chartTheme.referenceStroke}
                  strokeDasharray="3 3"
                  label={{
                    value: 'Fond indicatif ~100 nSv/h',
                    fill: chartTheme.referenceStroke,
                    fontSize: 10,
                    position: 'insideTopLeft',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="peakDose"
                  stroke={chartTheme.warningStroke}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#timelineGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11px] text-[var(--rf-app-muted)] mt-2 text-right">
            Série pédagogique illustrant l’ampleur typique des pics de lessivage du radon sous orage.
          </p>
        </ScientificDisclosure>
      </Card>

      {/* Timeline Events List */}
      <div className="space-y-5">
        {filteredEvents.length === 0 ? (
          <StateNotice
            mode="empty"
            title="Aucun épisode ne correspond à ce filtre"
            description={`Aucun événement documenté pour ${selectedYear} avec les critères actifs.`}
          />
        ) : (
          filteredEvents.map(evt => {
            const isExpanded = expandedEventId === evt.id;
            const verdictTone =
              evt.correlationVerdict.statusBadge === 'NATUREL_CONFIRMÉ'
                ? 'ok'
                : evt.correlationVerdict.statusBadge === 'EXERCICE_MAÎTRISÉ'
                ? 'info'
                : 'warn';

            return (
              <Card key={evt.id} className="space-y-4" data-demo-id={`chrono-evenement-${evt.id}`}>
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[var(--rf-app-border)] pb-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill
                        tone="neutral"
                        icon={<Calendar className="w-3.5 h-3.5" />}
                        label={evt.dateString}
                      />
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--rf-app-text-secondary)]">
                        <MapPin className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
                        <span>
                          {evt.location} ({evt.departmentCode})
                        </span>
                      </span>
                      <StatusPill tone={verdictTone} label={evt.correlationVerdict.verdictTitle} />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[var(--rf-app-text)]">
                      {evt.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                    className="self-start inline-flex items-center gap-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border)] px-3 py-1.5 text-xs font-semibold text-[var(--rf-app-text)] transition cursor-pointer shrink-0"
                  >
                    <span>{isExpanded ? 'Masquer l’analyse' : 'Détails scientifiques'}</span>
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {/* 3 Juxtaposed Columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Column 1: Telemetry */}
                  <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                        <span className="text-xs font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                          <Radio className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <span>Mesure gamma</span>
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)]">
                          {evt.teleray.validationStatus}
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="text-2xl font-bold tabular-data text-[var(--rf-app-text)]">
                          {evt.teleray.peakValue}
                        </span>
                        <span className="text-xs text-[var(--rf-app-muted)]">{evt.teleray.unit}</span>
                        {evt.teleray.deltaPercent > 5 && (
                          <span className="text-xs font-semibold tabular-data text-amber-700 dark:text-amber-400">
                            (+{evt.teleray.deltaPercent.toFixed(1)} %)
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-[var(--rf-app-text-secondary)] mt-1 tabular-data">
                        Fond habituel du site : <strong>{evt.teleray.baselineValue} nSv/h</strong>
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--rf-app-border)] text-xs text-[var(--rf-app-text-secondary)] space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--rf-app-muted)]">
                        Stations concernées
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {evt.teleray.stationsInvolved.map(stName =>
                          onSelectStationByName ? (
                            <button
                              key={stName}
                              type="button"
                              onClick={() => onSelectStationByName(stName)}
                              className="underline text-[#174A68] dark:text-[#62B8E4] hover:opacity-80 cursor-pointer"
                            >
                              {stName}
                            </button>
                          ) : (
                            <span key={stName} className="font-medium text-[var(--rf-app-text)]">
                              {stName}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Official context */}
                  <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                        <span className="text-xs font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span>Contexte officiel</span>
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)]">
                          {evt.officialAlert.authority}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="text-xs font-bold text-[var(--rf-app-text)]">
                          {evt.officialAlert.title}
                        </div>
                        <div className="text-xs text-[var(--rf-app-text-secondary)]">
                          Échelle INES : <strong>{evt.officialAlert.inesLabel}</strong>
                        </div>
                      </div>

                      <p className="text-xs text-[var(--rf-app-text-secondary)] mt-2 leading-relaxed">
                        {evt.officialAlert.summary}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--rf-app-border)] text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Impact sanitaire documenté : nul sur la population</span>
                    </div>
                  </div>

                  {/* Column 3: Weather / Environment */}
                  <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between border-b border-[var(--rf-app-border)] pb-2">
                        <span className="text-xs font-bold text-[var(--rf-app-text)] flex items-center gap-1.5">
                          <CloudRain className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                          <span>Facteur météo</span>
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[var(--rf-app-muted)]">
                          Environnement
                        </span>
                      </div>

                      <div className="mt-3 text-xs font-bold text-[var(--rf-app-text)]">
                        {evt.environmental.phenomenonLabel}
                      </div>

                      <p className="text-xs text-[var(--rf-app-text-secondary)] mt-2 leading-relaxed">
                        {evt.environmental.meteorologicalContext}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[var(--rf-app-border)] text-xs text-[var(--rf-app-text-secondary)]">
                      <strong className="text-[var(--rf-app-text)]">Effet observé : </strong>
                      <span>{evt.environmental.impactOnMeasurements}</span>
                    </div>
                  </div>
                </div>

                {/* Synthesis & Level 2 Disclosure */}
                <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--rf-app-text)]">
                      <ShieldCheck className="w-4 h-4 text-[#16A6A0]" />
                      <span>Synthèse d’interprétation</span>
                    </span>
                    <StatusPill
                      tone={evt.correlationVerdict.isArtificialContamination ? 'warn' : 'ok'}
                      label={
                        evt.correlationVerdict.isArtificialContamination
                          ? 'Rejet ou incident signalé'
                          : 'Aucun rejet artificiel documenté'
                      }
                    />
                  </div>

                  <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                    {evt.correlationVerdict.verdictExplanation}
                  </p>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-[var(--rf-app-border)] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <div className="font-semibold text-[var(--rf-app-text)]">
                          Action des autorités compétentes
                        </div>
                        <p className="mt-1 text-[var(--rf-app-text-secondary)] leading-relaxed">
                          {evt.officialAlert.actionTaken}
                        </p>
                      </div>
                      <div>
                        <div className="font-semibold text-[var(--rf-app-text)]">
                          Traçabilité métrologique
                        </div>
                        <p className="mt-1 text-[var(--rf-app-text-secondary)] leading-relaxed">
                          Scénario basé sur les modalités d’archivage Téléray (ASNR) et d’échange européen EURDEP (European Radiological Data Exchange Platform).
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};
