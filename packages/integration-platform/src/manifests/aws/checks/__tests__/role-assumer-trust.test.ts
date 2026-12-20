import { describe, expect, it } from 'bun:test';
import {
  awsSetupInstructions,
  getAwsCloudShellScript,
  getAwsRemediationScript,
  getAwsRoleAssumerArn,
} from '../../credentials';

const FRANSTRATA_ROLE_ASSUMER = 'arn:aws:iam::733437130232:role/comp/CompAI-RoleAssumer';

describe('AWS setup scripts trust Franstrata, not Comp Inc.', () => {
  it('uses the Franstrata role assumer for commercial AWS', () => {
    expect(getAwsRoleAssumerArn('aws')).toBe(FRANSTRATA_ROLE_ASSUMER);
  });

  it('puts the Franstrata role assumer in every customer script', () => {
    for (const script of [getAwsCloudShellScript('aws'), getAwsRemediationScript('aws'), awsSetupInstructions]) {
      expect(script).toContain(`"AWS":"${FRANSTRATA_ROLE_ASSUMER}"`);
      expect(script).not.toContain('684120556289');
    }
  });
});
