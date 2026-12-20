import { listPublicFrameworks } from './public-frameworks';

const none = {
  soc2: false, soc2type1: false, soc2type2: false, soc3: false, iso27001: false,
  iso42001: false, nen7510: false, gdpr: false, hipaa: false, pci_dss: false,
  iso9001: false, pipeda: false, ccpa: false,
  soc2_status: 'started', soc2type1_status: 'started', soc2type2_status: 'started',
  soc3_status: 'started', iso27001_status: 'started', iso42001_status: 'started',
  nen7510_status: 'started', gdpr_status: 'started', hipaa_status: 'started',
  pci_dss_status: 'started', iso9001_status: 'started', pipeda_status: 'started',
  ccpa_status: 'started',
} as const;

describe('listPublicFrameworks', () => {
  it('lists only the frameworks switched on, with their name and status, in a fixed order', () => {
    expect(
      listPublicFrameworks({
        ...none,
        iso27001: true,
        iso27001_status: 'started',
        soc2type1: true,
        soc2type1_status: 'in_progress',
      }),
    ).toEqual([
      { framework: 'soc2_type1', name: 'SOC 2 Type I', status: 'in_progress' },
      { framework: 'iso_27001', name: 'ISO 27001', status: 'started' },
    ]);
  });

  it('returns nothing when no framework is switched on', () => {
    expect(listPublicFrameworks({ ...none })).toEqual([]);
  });

  it('treats the legacy soc2 flag as SOC 2 Type II with its own status', () => {
    expect(
      listPublicFrameworks({ ...none, soc2: true, soc2_status: 'compliant' }),
    ).toEqual([{ framework: 'soc2_type2', name: 'SOC 2 Type II', status: 'compliant' }]);
  });
});
