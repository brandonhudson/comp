import type { FrameworkStatus, Prisma, TrustFramework } from '@db';

/** Trust columns needed to list the native frameworks shown on a public trust page. */
export const PUBLIC_FRAMEWORKS_SELECT = {
  soc2: true, soc2type1: true, soc2type2: true, soc3: true, iso27001: true,
  iso42001: true, nen7510: true, gdpr: true, hipaa: true, pci_dss: true,
  iso9001: true, pipeda: true, ccpa: true,
  soc2_status: true, soc2type1_status: true, soc2type2_status: true,
  soc3_status: true, iso27001_status: true, iso42001_status: true,
  nen7510_status: true, gdpr_status: true, hipaa_status: true,
  pci_dss_status: true, iso9001_status: true, pipeda_status: true,
  ccpa_status: true,
} satisfies Prisma.TrustSelect;

type FrameworkTrust = Prisma.TrustGetPayload<{ select: typeof PUBLIC_FRAMEWORKS_SELECT }>;

export interface PublicFramework {
  framework: TrustFramework;
  name: string;
  status: FrameworkStatus;
}

/**
 * The native frameworks an organization switched on in Trust settings, with
 * their status, in display order. Mirrors the flags /v1/trust-portal/settings
 * reads (the legacy `soc2` flag counts as SOC 2 Type II), without the private
 * settings around them, so a public page can show them.
 */
export function listPublicFrameworks(trust: FrameworkTrust): PublicFramework[] {
  const legacySoc2 = !trust.soc2type2 && trust.soc2;
  const rows: Array<[boolean, TrustFramework, string, FrameworkStatus]> = [
    [trust.soc2type1, 'soc2_type1', 'SOC 2 Type I', trust.soc2type1_status],
    [
      trust.soc2type2 || trust.soc2,
      'soc2_type2',
      'SOC 2 Type II',
      legacySoc2 ? trust.soc2_status : trust.soc2type2_status,
    ],
    [trust.soc3, 'soc3', 'SOC 3', trust.soc3_status],
    [trust.iso27001, 'iso_27001', 'ISO 27001', trust.iso27001_status],
    [trust.iso42001, 'iso_42001', 'ISO 42001', trust.iso42001_status],
    [trust.iso9001, 'iso_9001', 'ISO 9001', trust.iso9001_status],
    [trust.gdpr, 'gdpr', 'GDPR', trust.gdpr_status],
    [trust.hipaa, 'hipaa', 'HIPAA', trust.hipaa_status],
    [trust.pci_dss, 'pci_dss', 'PCI DSS', trust.pci_dss_status],
    [trust.ccpa, 'ccpa', 'CCPA', trust.ccpa_status],
    [trust.pipeda, 'pipeda', 'PIPEDA', trust.pipeda_status],
    [trust.nen7510, 'nen_7510', 'NEN 7510', trust.nen7510_status],
  ];
  return rows
    .filter(([enabled]) => enabled)
    .map(([, framework, name, status]) => ({ framework, name, status }));
}
