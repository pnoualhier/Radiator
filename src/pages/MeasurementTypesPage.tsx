import React, { useState } from 'react';
import type { MeasurementTypeCode, Station } from '../types/radiation';
import { MEASUREMENT_TYPES_CATALOG } from '../types/radiation';
import type { NavTab } from '../components/Navigation';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Activity,
  Radio,
  Wind,
  Droplets,
  Layers,
  Apple,
  Atom,
  CloudRain,
  Info,
  MapPin,
  ArrowRight,
  Filter,
} from 'lucide-react';
import {
  Card,
  PageHeader,
  SectionHeader,
  StatusPill,
  ScientificDisclosure,
} from '../components/ui/primitives';

interface MeasurementTypesPageProps {
  stations: Station[];
  onTabChange: (tab: NavTab) => void;
  onSelectStation: (stationId: number) => void;
}

export const MeasurementTypesPage: React.FC<MeasurementTypesPageProps> = ({
  stations,
  onTabChange,
  onSelectStation,
}) => {
  const [selectedType, setSelectedType] = useState<MeasurementTypeCode>('AMBIENT_GAMMA_DOSE_RATE');

  const catalogList = Object.values(MEASUREMENT_TYPES_CATALOG);
  const currentInfo = MEASUREMENT_TYPES_CATALOG[selectedType];

  const matchingStations = stations.filter(
    s => (s.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE') === selectedType
  );

  const getIcon = (iconName: string, className: string = 'w-5 h-5') => {
    switch (iconName) {
      case 'Radio':
        return <Radio className={className} />;
      case 'Wind':
        return <Wind className={className} />;
      case 'Droplets':
        return <Droplets className={className} />;
      case 'Atom':
        return <Atom className={className} />;
      case 'CloudRain':
        return <CloudRain className={className} />;
      case 'Layers':
        return <Layers className={className} />;
      case 'Apple':
        return <Apple className={className} />;
      default:
        return <Activity className={className} />;
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-6xl mx-auto">
      <PageHeader
        eyebrow="Pédagogie des unités & capteurs"
        icon={<Activity className="w-4 h-4" />}
        title="Types de mesures et milieux surveillés"
        subtitle="En radioprotection, chaque milieu exige son propre instrument et sa propre unité : on ne mesure pas l’air ambiant (nSv/h), les poussières atmosphériques (Bq/m³) et l’eau des fleuves (Bq/L) avec le même appareil."
        meta={
          <HelpTooltip
            title="Classification des grandeurs radiologiques"
            position="bottom"
            align="start"
            content="Confondre le débit de dose externe (nanosievert par heure, nSv/h) avec l'activité volumique d'un radionucléide (becquerel par mètre cube ou par litre) conduit à des erreurs d'interprétation. Chaque vecteur possède sa fiche détaillée ci-dessous."
          />
        }
      />

      {/* Level 1 Fundamental Explanation */}
      <Card variant="subtle" className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4]">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-2 text-xs sm:text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
          <h2 className="text-sm font-bold text-[var(--rf-app-text)]">
            Pourquoi une sonde gamma (Téléray) ne détecte-t-elle pas une poussière radioactive isolée ?
          </h2>
          <p>
            Une sonde <strong>Téléray</strong> mesure l’irradiation externe globale ambiante en <strong>nanosieverts par heure (nSv/h)</strong>. Elle réagit immédiatement à une élévation du rayonnement gamma ambiant, mais elle n’aspire pas l’air et ne distingue pas la nature chimique des isotopes (radon naturel vs césium-137).
          </p>
          <p>
            Pour repérer des traces infimes dans l’air ou dans les cours d’eau, l’<strong>ASNR</strong> (Autorité de Sûreté Nucléaire et de Radioprotection) exploite des réseaux spécialisés comme <strong>OPERA-Air</strong> (aspiration sur filtres, en µBq/m³) et <strong>HydroTéléray</strong> (surveillance fluviale, en Bq/L).
          </p>
        </div>
      </Card>

      {/* Catalog Selector */}
      <section className="space-y-3">
        <SectionHeader
          icon={<Layers className="w-4 h-4" />}
          title="Catalogue des 8 grandeurs radiologiques"
          subtitle="Sélectionnez un type de mesure pour consulter son principe physique et les stations associées"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" data-demo-id="types-catalogue">
          {catalogList.map(type => {
            const isSelected = selectedType === type.code;
            const count = stations.filter(
              s => (s.measurement_type || 'AMBIENT_GAMMA_DOSE_RATE') === type.code
            ).length;

            return (
              <button
                key={type.code}
                type="button"
                onClick={() => setSelectedType(type.code)}
                data-demo-id={`type-${type.code}`}
                className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'border-[#174A68] dark:border-[#4BA3D0] bg-[#174A68]/8 dark:bg-[#4BA3D0]/12 shadow-xs'
                    : 'border-[var(--rf-app-border)] bg-[var(--rf-app-surface)] hover:border-[var(--rf-app-border-strong)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`p-2 rounded-xl ${
                        isSelected
                          ? 'bg-[#174A68] text-white dark:bg-[#4BA3D0] dark:text-[#0D1824]'
                          : 'bg-[var(--rf-app-surface-2)] text-[var(--rf-app-text-secondary)]'
                      }`}
                    >
                      {getIcon(type.icon_name, 'w-4 h-4')}
                    </div>
                    <span className="text-[11px] font-semibold tabular-data px-2 py-0.5 rounded-md bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)]">
                      {type.unit}
                    </span>
                  </div>
                  <div className="font-bold text-xs text-[var(--rf-app-text)] line-clamp-2">
                    {type.short_name}
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--rf-app-border)] flex items-center justify-between text-[11px] text-[var(--rf-app-muted)]">
                  <span>Stations répertoriées</span>
                  <span className="font-bold tabular-data text-[var(--rf-app-text)]">{count}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Type Detail Card */}
      <Card className="space-y-5" data-demo-id="types-detail">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--rf-app-border)] pb-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] text-[#174A68] dark:text-[#62B8E4] shrink-0">
              {getIcon(currentInfo.icon_name, 'w-6 h-6')}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-[var(--rf-app-text)]">{currentInfo.name}</h3>
                <StatusPill tone="info" label={`Unité : ${currentInfo.unit}`} />
              </div>
              <p className="text-xs text-[var(--rf-app-text-secondary)]">
                Réseaux principaux : <strong>{currentInfo.network_example}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('map')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#174A68] hover:bg-[#287CA5] dark:bg-[#4BA3D0] dark:hover:bg-[#62B8E4] text-white dark:text-[#0D1824] font-semibold text-xs transition cursor-pointer"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Explorer la carte</span>
            </button>
            <button
              type="button"
              onClick={() => onTabChange('stations')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--rf-app-surface-2)] hover:bg-[var(--rf-app-surface-elevated)] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] text-xs font-semibold transition cursor-pointer"
            >
              <span>Liste des stations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3.5 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] block">
              Grandeur physique
            </span>
            <span className="font-semibold text-[var(--rf-app-text)] block leading-snug">
              {currentInfo.physical_quantity}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3.5 space-y-1">
            <span className="text-[11px] font-semibold text-[var(--rf-app-muted)] block">
              Milieu échantillonné
            </span>
            <span className="font-semibold text-[var(--rf-app-text)] block leading-snug">
              {currentInfo.matrix}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-3.5 sm:col-span-2 space-y-1">
            <span className="text-[11px] font-semibold text-[#174A68] dark:text-[#62B8E4] block">
              Spécificité par rapport au débit de dose Téléray
            </span>
            <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
              {currentInfo.why_distinct_from_teleray}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)]/60 p-4 text-xs sm:text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
          <div className="font-bold text-xs text-[var(--rf-app-text)] mb-1">
            Objectif métrologique
          </div>
          <p>{currentInfo.description}</p>
        </div>

        {matchingStations.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[var(--rf-app-border)]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--rf-app-text)]">
                Stations répertoriées sur ce type ({matchingStations.length})
              </span>
              <span className="text-[var(--rf-app-muted)]">
                Ouvrir une fiche pour inspecter provenance, statut réel et historique
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {matchingStations.slice(0, 12).map(st => {
                const val = st.latest_measurement?.value;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStation(st.id)}
                    className="p-3 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] hover:border-[#287CA5] transition text-left text-xs flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[var(--rf-app-text)] truncate">{st.name}</div>
                      <div className="text-[11px] text-[var(--rf-app-muted)] mt-0.5 flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{st.commune || st.country}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-data">
                      <div className="font-bold text-[var(--rf-app-text)] text-sm">
                        {typeof val === 'number' ? val.toFixed(val < 1 ? 2 : 1) : '—'}
                      </div>
                      <div className="text-[11px] text-[var(--rf-app-muted)]">
                        {st.latest_measurement?.unit || currentInfo.unit}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Level 2 Synthesis Matrix */}
      <ScientificDisclosure
        title="Tableau comparatif complet : Sievert (dose) vs Becquerel (activité)"
        subtitle="Correspondance entre vecteurs, unités normalisées et usages en radioprotection"
        badge="Niveau 2 · Matrice scientifique"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--rf-app-border)] text-[var(--rf-app-muted)] uppercase text-[11px]">
                <th className="pb-2.5 pr-3">Vecteur</th>
                <th className="pb-2.5 px-2">Grandeur</th>
                <th className="pb-2.5 px-2">Unité</th>
                <th className="pb-2.5 px-2">Réseaux</th>
                <th className="pb-2.5 pl-2">Usage principal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]">
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Débit de dose gamma</td>
                <td className="py-2.5 px-2">Dose équivalente ambiante</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">nSv/h · µSv/h</td>
                <td className="py-2.5 px-2">Téléray, EURDEP, OpenRadiation</td>
                <td className="py-2.5 pl-2">Alerte précoce d’irradiation externe</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Aérosols atmosphériques</td>
                <td className="py-2.5 px-2">Activité volumique des poussières</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">µBq/m³</td>
                <td className="py-2.5 px-2">OPERA-Air (ASNR / IRSN)</td>
                <td className="py-2.5 pl-2">Traces infimes d’isotopes (Cs-137, I-131)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Eaux fluviales</td>
                <td className="py-2.5 px-2">Activité volumique liquide</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">Bq/L</td>
                <td className="py-2.5 px-2">HydroTéléray (ASNR / IRSN)</td>
                <td className="py-2.5 pl-2">Surveillance des fleuves (Tritium, gamma)</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Gaz dans l’air</td>
                <td className="py-2.5 px-2">Activité volumique gazeuse</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">Bq/m³</td>
                <td className="py-2.5 px-2">Surveillance Radon IRSN</td>
                <td className="py-2.5 pl-2">Exposition naturelle au Radon-222</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Dépôts au sol</td>
                <td className="py-2.5 px-2">Activité surfacique</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">Bq/m²</td>
                <td className="py-2.5 px-2">Collecteurs météo IRSN</td>
                <td className="py-2.5 pl-2">Retombées humides et marquage des sols</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Chaîne alimentaire</td>
                <td className="py-2.5 px-2">Activité massique</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">Bq/kg frais</td>
                <td className="py-2.5 px-2">Observatoire alimentaire IRSN</td>
                <td className="py-2.5 pl-2">Contrôle lait, céréales, poissons</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-bold text-[var(--rf-app-text)]">Spectrométrie gamma</td>
                <td className="py-2.5 px-2">Spectre d’énergie des photons</td>
                <td className="py-2.5 px-2 font-semibold tabular-data text-[var(--rf-app-text)]">keV · mBq/m³</td>
                <td className="py-2.5 px-2">Laboratoires HPGe & sondes spectrales</td>
                <td className="py-2.5 pl-2">Identification certaine de chaque isotope</td>
              </tr>
            </tbody>
          </table>
        </div>
      </ScientificDisclosure>
    </div>
  );
};
