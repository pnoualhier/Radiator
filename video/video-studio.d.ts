// video-studio est un outil global (pas une dépendance de l'application) : sa CLI résout
// elle-même cet import. Ces déclarations minimales évitent seulement que `tsc --noEmit`
// du projet échoue sur les fichiers de video/.
declare module '@nouhailler/video-studio' {
  export type RuntimeStep = { type: string; [key: string]: unknown }
  export function defineScenario<S = RuntimeStep>(scenario: unknown): any
  export function defineVideoConfig(config: unknown): any
}
