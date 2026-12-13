import React from 'react';
import {
  BookOpen,
  Mountain,
  CloudRain,
  Radio,
  ShieldCheck,
  Info,
  Gauge,
  Layers,
  ArrowRightLeft,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  Card,
  PageHeader,
  SectionHeader,
  StatusPill,
  ScientificDisclosure,
} from '../components/ui/primitives';

export const MethodologyPage: React.FC = () => {
  return (
    <div className="space-y-6 pb-20 md:pb-12 max-w-5xl mx-auto">
      <PageHeader
        eyebrow="Guide pédagogique & rigueur métrologique"
        icon={<BookOpen className="w-4 h-4" />}
        title="Méthodologie et compréhension des mesures"
        subtitle="Comprendre simplement les unités de radioactivité, l’influence naturelle de la géologie ou de la pluie, et la manière dont les capteurs officiels et citoyens fonctionnent."
        meta={
          <>
            <StatusPill
              tone="info"
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              label="Références ASNR / IRSN"
            />
            <HelpTooltip
              title="Méthodologie de radioprotection"
              position="bottom"
              align="start"
              content="L'Autorité de Sûreté Nucléaire et de Radioprotection (ASNR / IRSN) rappelle qu'une variation courante sur un capteur est le plus souvent due à des facteurs naturels (pluie lessivant le radon, altitude, roches granitiques)."
            />
          </>
        }
      />

      {/* Quick Anchor Navigation */}
      <Card padding="sm" data-demo-id="guide-sommaire">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--rf-app-muted)] mr-1">Sommaire :</span>
          <a
            href="#grandeurs-unites"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <Gauge className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>1. Débit de dose & unités</span>
          </a>
          <a
            href="#dose-vs-activite"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-[#287CA5] dark:text-[#62B8E4]" />
            <span>2. Sievert vs Becquerel</span>
          </a>
          <a
            href="#rayonnement-naturel"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <Mountain className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>3. Géologie & altitude</span>
          </a>
          <a
            href="#pluie-radon"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <CloudRain className="w-3.5 h-3.5 text-[#16A6A0]" />
            <span>4. Pluie & radon</span>
          </a>
          <a
            href="#limites-capteurs"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>5. Limites des capteurs</span>
          </a>
          <a
            href="#sources-donnees"
            className="px-3 py-1.5 rounded-xl bg-[var(--rf-app-surface-2)] hover:border-[#287CA5] border border-[var(--rf-app-border)] text-[var(--rf-app-text)] font-medium transition inline-flex items-center gap-1.5"
          >
            <Radio className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>6. Officiel vs citoyen</span>
          </a>
        </div>
      </Card>

      {/* SECTION 1: DEBIT DE DOSE & UNITES */}
      <section id="grandeurs-unites" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<Gauge className="w-5 h-5" />}
            title="1. Qu’est-ce qu’un débit de dose ?"
            subtitle="Mesure de l’intensité du rayonnement ambiant reçu à un instant donné"
          />

          <p className="text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
            En termes simples, le <strong>débit de dose ambiant</strong> indique la quantité de rayonnement ionisant (cosmique et terrestre) qui traverse l’air à un endroit donné, à 1 mètre du sol, pendant une heure.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base tabular-data text-[var(--rf-app-text)]">nSv/h</span>
                <span className="text-[11px] text-[var(--rf-app-muted)]">Unité usuelle</span>
              </div>
              <div className="text-xs font-semibold text-[var(--rf-app-text)]">Nanosievert par heure</div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                Un milliardième de Sievert par heure. C’est l’unité utilisée pour le fond ambiant courant (en France, typiquement entre <strong>70 et 250 nSv/h</strong> selon le sous-sol et l’altitude).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base tabular-data text-[var(--rf-app-text)]">µSv/h</span>
                <span className="text-[11px] text-[var(--rf-app-muted)]">Radioprotection</span>
              </div>
              <div className="text-xs font-semibold text-[var(--rf-app-text)]">Microsievert par heure</div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                Un millionième de Sievert par heure (<strong>1 µSv/h = 1 000 nSv/h</strong>). Utilisé par les capteurs citoyens (OpenRadiation) et pour la radioprotection opérationnelle.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-base tabular-data text-[var(--rf-app-text)]">mSv/an</span>
                <span className="text-[11px] text-[var(--rf-app-muted)]">Cumul annuel</span>
              </div>
              <div className="text-xs font-semibold text-[var(--rf-app-text)]">Millisievert par an</div>
              <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
                Exposition cumulée sur une année. En France, l’exposition moyenne est d’environ <strong>4,5 mSv/an</strong> (dont ~2,9 mSv d’origine naturelle et le reste principalement médical).
              </p>
            </div>
          </div>

          <ScientificDisclosure
            title="Précision scientifique : grandeur normalisée H*(10)"
            badge="Niveau 2 · Métrologie"
          >
            <p className="text-xs text-[var(--rf-app-text-secondary)] leading-relaxed">
              La grandeur physique mesurée par les balises d’ambiance s’appelle l’<strong>équivalent de dose ambiant H*(10)</strong> : elle estime la dose équivalente qu’un organisme humain recevrait à 10 mm de profondeur tissulaire dans un champ de rayonnements photoniques à 1 mètre au-dessus du sol. La limite réglementaire annuelle ajoutée pour le public (hors sources naturelles et médicales) est fixée en Europe à <strong>1 mSv/an</strong>.
            </p>
          </ScientificDisclosure>
        </Card>
      </section>

      {/* SECTION 2: DOSE VS ACTIVITÉ */}
      <section id="dose-vs-activite" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<ArrowRightLeft className="w-5 h-5" />}
            title="2. Dose (Sievert) vs Activité (Becquerel)"
            subtitle="Deux unités complémentaires à ne jamais confondre"
          />

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#287CA5] dark:text-[#62B8E4] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
              <strong className="text-[var(--rf-app-text)]">Image simple :</strong> Le{' '}
              <strong>Becquerel (Bq)</strong> compte le nombre de désintégrations émises chaque seconde par la matière ; le <strong>Sievert (Sv)</strong> mesure l’effet biologique potentiel absorbé par un être vivant.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-2">
              <div className="font-bold text-[var(--rf-app-text)]">Le Becquerel (Bq) — La quantité émise</div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                <strong>1 Bq = 1 désintégration nucléaire par seconde.</strong> On l’exprime rapporté à un volume d’air (<strong>Bq/m³</strong> ou <strong>µBq/m³</strong> sur OPERA-Air) ou d’eau (<strong>Bq/L</strong> sur HydroTéléray).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-2">
              <div className="font-bold text-[var(--rf-app-text)]">Le Sievert (Sv) — L’effet reçu</div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                Évalue l’énergie déposée dans les tissus vivants selon le type de rayonnement (alpha, bêta, gamma) et la sensibilité des organes. Une balise Téléray mesure des Sieverts (nSv/h), pas des Becquerels.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* SECTION 3: GEOLOGIE & COSMIQUE */}
      <section id="rayonnement-naturel" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<Mountain className="w-5 h-5" />}
            title="3. Pourquoi les valeurs changent-elles selon les régions ?"
            subtitle="Influence naturelle du sous-sol (granite vs calcaire) et de l’altitude"
          />

          <p className="text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
            Comparer deux villes éloignées sans tenir compte de la roche et de l’altitude est trompeur : une station en montagne ou sur massif granitique affiche naturellement des valeurs plus élevées qu’une station côtière ou sur bassin calcaire, sans aucune origine industrielle.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-2.5">
              <div className="font-bold text-sm text-[var(--rf-app-text)] flex items-center gap-1.5">
                <Mountain className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Rayonnement du sol (tellurique)</span>
              </div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                Lié aux radioéléments naturels présents depuis la formation de la Terre (uranium-238, thorium-232, potassium-40) :
              </p>
              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                  <strong className="text-[var(--rf-app-text)]">Massifs granitiques (Bretagne, Massif central, Vosges, Corse) :</strong>{' '}
                  <span className="tabular-data text-[var(--rf-app-text-secondary)]">fond typique 150 à 350 nSv/h</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                  <strong className="text-[var(--rf-app-text)]">Bassins sédimentaires (Bassin parisien, Bassin aquitain) :</strong>{' '}
                  <span className="tabular-data text-[var(--rf-app-text-secondary)]">fond typique 60 à 110 nSv/h</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 space-y-2.5">
              <div className="font-bold text-sm text-[var(--rf-app-text)] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#287CA5] dark:text-[#62B8E4]" />
                <span>Rayonnement cosmique (altitude)</span>
              </div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                L’atmosphère agit comme un bouclier naturel. Plus on monte en altitude, plus le rayonnement cosmique augmente :
              </p>
              <ul className="space-y-1.5 text-[var(--rf-app-text-secondary)] tabular-data p-2.5 rounded-lg bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)]">
                <li>• Niveau de la mer : ~30 nSv/h de composante cosmique</li>
                <li>• 1 500 m d’altitude (Alpes, Pyrénées) : ~70 nSv/h</li>
                <li>• Vol aérien (10 000 m) : ~2 000 à 4 000 nSv/h</li>
              </ul>
            </div>
          </div>
        </Card>
      </section>

      {/* SECTION 4: PLUIE & RADON */}
      <section id="pluie-radon" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<CloudRain className="w-5 h-5" />}
            title="4. Pourquoi la mesure augmente-t-elle quand il pleut ?"
            subtitle="Le lessivage atmosphérique naturel du radon (« washout »)"
          />

          <p className="text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
            Lors d’une averse soutenue après une période sèche, une sonde peut afficher une hausse passagère de <strong>+20 % à +80 %</strong> pendant quelques heures. C’est un phénomène naturel bien documenté et sans caractère accidentel.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">1. Émanation naturelle</div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                Le Radon-222, gaz naturel issu du sol, diffuse en permanence dans les basses couches de l’air.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">2. Capture par la pluie</div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                Les gouttes de pluie rabattent au sol les descendants solides à vie courte du radon (Plomb-214, Bismuth-214).
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface-2)] border border-[var(--rf-app-border)] space-y-1">
              <div className="font-bold text-[var(--rf-app-text)]">3. Retour rapide au niveau habituel</div>
              <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                Leur demi-vie radioactive étant de 20 à 30 minutes, la mesure redescend spontanément en 2 à 4 heures après l’averse.
              </p>
            </div>
          </div>
        </Card>
      </section>

      {/* SECTION 5: LIMITES DES CAPTEURS */}
      <section id="limites-capteurs" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<Layers className="w-5 h-5" />}
            title="5. Limites physiques des capteurs"
            subtitle="Ce qu’un compteur peut et ne peut pas affirmer"
          />

          <p className="text-sm text-[var(--rf-app-text-secondary)] leading-relaxed">
            Une variation ponctuelle de quelques nanosieverts par heure ne constitue pas une tendance sanitaire, et aucun capteur d’ambiance isolé ne permet de conclure sans contexte temporel ni vérification officielle.
          </p>

          <ScientificDisclosure
            title="Détails techniques : bruit statistique, sélectivité et artéfacts"
            subtitle="Loi de Poisson, fenêtres de moyennage et qualification des anomalies matérielles"
            badge="Niveau 2 · Physique des détecteurs"
            defaultOpen
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Fluctuations statistiques (bruit de Poisson)</div>
                <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                  La désintégration radioactive étant aléatoire, des oscillations de ± 5 à 10 nSv/h d’un relevé à l’autre reflètent le bruit de comptage normal du détecteur.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Pas d’identification des isotopes</div>
                <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                  Un tube Geiger-Müller donne un débit global en nSv/h. Seule la spectrométrie gamma en laboratoire (détecteurs Germanium hyperpur HPGe) identifie chaque isotope.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Fenêtre d’intégration</div>
                <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                  Les données télémétriques sont généralement moyennées sur 10 à 60 minutes afin de lisser les fluctuations statistiques instantanées.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--rf-app-surface)] border border-[var(--rf-app-border)] space-y-1">
                <div className="font-bold text-[var(--rf-app-text)]">Artéfacts météo ou techniques</div>
                <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
                  Foudre, givre ou défaillance électronique peuvent provoquer des valeurs invalides, classées « suspectes » ou « invalides » lors de la validation.
                </p>
              </div>
            </div>
          </ScientificDisclosure>
        </Card>
      </section>

      {/* SECTION 6: INSTITUTIONNEL VS CITOYEN */}
      <section id="sources-donnees" className="scroll-mt-24">
        <Card className="space-y-4">
          <SectionHeader
            icon={<Radio className="w-5 h-5" />}
            title="6. Réseaux officiels et sciences citoyennes"
            subtitle="Complémentarité entre stations d’État et capteurs participatifs"
          />

          <ScientificDisclosure
            title="Tableau comparatif détaillé : réseaux institutionnels vs citoyens"
            subtitle="Positionnement, étalonnage (COFRAC), validation et portée réglementaire"
            badge="Niveau 2 · Gouvernance des données"
            defaultOpen
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[var(--rf-app-border)] rounded-xl overflow-hidden">
                <thead className="bg-[var(--rf-app-surface)] text-[var(--rf-app-muted)] uppercase text-[11px] border-b border-[var(--rf-app-border)]">
                  <tr>
                    <th className="p-3">Critère</th>
                    <th className="p-3 text-[var(--rf-app-text)]">Réseaux institutionnels (ASNR / EURDEP)</th>
                    <th className="p-3 text-[var(--rf-app-text)]">Réseaux citoyens (OpenRadiation / Safecast)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rf-app-border)] text-[var(--rf-app-text-secondary)]">
                  <tr>
                    <td className="p-3 font-semibold text-[var(--rf-app-text)]">Implantation</td>
                    <td className="p-3">Sondes fixes à 1 m du sol sous abri normalisé permanent.</td>
                    <td className="p-3">Capteurs mobiles de terrain ou stations citoyennes fixes.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[var(--rf-app-text)]">Étalonnage</td>
                    <td className="p-3">Métrologie agréée avec sources de référence (COFRAC).</td>
                    <td className="p-3">Étalonnage constructeur variable selon les appareils.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[var(--rf-app-text)]">Validation</td>
                    <td className="p-3">Contrôle automatique et astreinte humaine 24h/24.</td>
                    <td className="p-3">Contrôles algorithmiques d’atypicité et qualification communautaire.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[var(--rf-app-text)]">Portée</td>
                    <td className="p-3">Référentiel d’État utilisé pour la sécurité civile autour des INB (Installations Nucléaires de Base), frontières et villes.</td>
                    <td className="p-3">Veille participative ouverte augmentant la densité d’observation sur le terrain.</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-[var(--rf-app-text)]">Couverture</td>
                    <td className="p-3">Réseau national maillé de stations fixes de référence.</td>
                    <td className="p-3">Forte densité ponctuelle là où les contributeurs mesurent.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ScientificDisclosure>

          <div className="rounded-xl border border-[var(--rf-app-border)] bg-[var(--rf-app-surface-2)] p-4 flex items-start gap-3 text-xs">
            <FileCheck2 className="w-5 h-5 text-[#16A6A0] shrink-0 mt-0.5" />
            <p className="text-[var(--rf-app-text-secondary)] leading-relaxed">
              <strong className="text-[var(--rf-app-text)]">Règle d’or de lecture :</strong> Avant d’interpréter une valeur inhabituelle, vérifiez toujours la géologie locale, la pluie récente, l’altitude, l’évolution sur 7 jours et la nature de la mesure (direct, cache ou essai).
            </p>
          </div>
        </Card>
      </section>
    </div>
  );
};
