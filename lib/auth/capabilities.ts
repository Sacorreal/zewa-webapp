/**
 * Capacidades que consulta la zona del conjunto (espejo de `Capability` en
 * zewa-api). Mostrar u ocultar con ellas es una ayuda: zewa-api decide.
 */
export const CAPABILITY = {
  TenantProfileView: "tenant.profile.view",
  TenantProfileManage: "tenant.profile.manage",
  TenantDocumentsView: "tenant.documents.view",
  TenantDocumentsManage: "tenant.documents.manage",
  StructureView: "structure.view",
  PropertiesView: "properties.view",
  PropertiesManage: "properties.manage",
  CensusView: "census.view",
  CensusManage: "census.manage",
  AssembliesView: "assemblies.view",
  AssembliesManage: "assemblies.manage",
  CouncilView: "council.view",
  CouncilManage: "council.manage",
  CouncilSessionsView: "council.sessions.view",
  CouncilSessionsManage: "council.sessions.manage",
  SanctionsView: "sanctions.view",
  SanctionsManage: "sanctions.manage",
  SanctionNumberingManage: "sanctions.numbering.manage",
  SanctionSettingsManage: "sanctions.settings.manage",
  SanctionsIpaOpen: "sanctions.ipa.open",
  SanctionsPscOpen: "sanctions.psc.open",
  SanctionsCouncilDecide: "sanctions.council.decide",
  SanctionNoticesManage: "sanctions.notices.manage",
  SanctionAccountingCharge: "sanctions.accounting.charge",
  SanctionPaymentsManage: "sanctions.payments.manage",
  SanctionMeasuresManage: "sanctions.measures.manage",
  DefenseAnalysisManage: "defense-analysis.manage",
  FinesView: "fines.view",
  FineScheduleManage: "fines.schedule.manage",
  FineClassificationManage: "fines.classification.manage",
  FineClassificationConfirm: "fines.classification.confirm",
  FineAssessmentConfirm: "fines.assessment.confirm",
  SanctionConciliationRecord: "sanctions.conciliation.record",
  MembersView: "members.view",
  MembersManage: "members.manage",
  RolesAssign: "roles.assign",
  ProxyAuthorizationsManage: "proxy-authorizations.manage",
} as const;

export type CapabilityKey = (typeof CAPABILITY)[keyof typeof CAPABILITY];

/** Pares «ver o gestionar»: quien gestiona también ve. */
export const VIEW_OR_MANAGE = {
  profile: [CAPABILITY.TenantProfileView, CAPABILITY.TenantProfileManage],
  documents: [CAPABILITY.TenantDocumentsView, CAPABILITY.TenantDocumentsManage],
  properties: [CAPABILITY.PropertiesView, CAPABILITY.PropertiesManage],
  census: [CAPABILITY.CensusView, CAPABILITY.CensusManage],
  assemblies: [CAPABILITY.AssembliesView, CAPABILITY.AssembliesManage],
  council: [CAPABILITY.CouncilView, CAPABILITY.CouncilManage],
  councilSessions: [CAPABILITY.CouncilSessionsView, CAPABILITY.CouncilSessionsManage],
  sanctions: [CAPABILITY.SanctionsView, CAPABILITY.SanctionsManage],
  members: [CAPABILITY.MembersView, CAPABILITY.MembersManage, CAPABILITY.RolesAssign],
  fineSchedule: [CAPABILITY.FinesView, CAPABILITY.FineScheduleManage],
} as const satisfies Record<string, readonly CapabilityKey[]>;

/** Pestaña «General» de la configuración sancionatoria: numeración, valor IPA y cronograma. */
export const SANCTION_SETTINGS_CAPABILITIES = [
  CAPABILITY.SanctionsView,
  CAPABILITY.SanctionNumberingManage,
  CAPABILITY.SanctionSettingsManage,
] as const;

/** Quien puede iniciar procesos sancionatorios (IPA o PSC). */
export const OPEN_SANCTION_CAPABILITIES = [
  CAPABILITY.SanctionsIpaOpen,
  CAPABILITY.SanctionsPscOpen,
  CAPABILITY.SanctionsManage,
] as const;

/** Verdadero si tiene al menos una de las capacidades pedidas. */
export function hasCapability(granted: readonly string[], ...required: readonly CapabilityKey[]): boolean {
  return required.some((key) => granted.includes(key));
}
