jest.mock('better-auth/api', () => ({
  APIError: class APIError extends Error {
    constructor(
      readonly status: string,
      readonly body: Record<string, unknown>,
    ) {
      super(status);
    }
  },
}));

import { assertSignUpAllowed, emailDomain, parseAllowedDomains } from './signup-allowlist';

const noInvite = async () => false;
const invited = async () => true;

describe('signup allowlist', () => {
  it('parses a comma-separated domain list', () => {
    expect(parseAllowedDomains(' Franstrata.com, @partner.io ,')).toEqual([
      'franstrata.com',
      'partner.io',
    ]);
    expect(parseAllowedDomains(undefined)).toEqual([]);
  });

  it('reads the domain after the last @', () => {
    expect(emailDomain('Jane@Franstrata.COM')).toBe('franstrata.com');
    expect(emailDomain('no-at-sign')).toBe('');
  });

  it('allows anyone when no domains are configured', async () => {
    await expect(assertSignUpAllowed('x@gmail.com', noInvite, undefined)).resolves.toBeUndefined();
  });

  it('allows an allowed domain and refuses others without an invitation', async () => {
    await expect(
      assertSignUpAllowed('jane@franstrata.com', noInvite, 'franstrata.com'),
    ).resolves.toBeUndefined();
    await expect(
      assertSignUpAllowed('x@gmail.com', noInvite, 'franstrata.com'),
    ).rejects.toMatchObject({
      status: 'FORBIDDEN',
      body: { message: 'Sign-up is limited to invited users.' },
    });
    await expect(
      assertSignUpAllowed('x@franstrata.com.evil.io', noInvite, 'franstrata.com'),
    ).rejects.toMatchObject({
      status: 'FORBIDDEN',
      body: { message: 'Sign-up is limited to invited users.' },
    });
  });

  it('allows an outside email that has a pending invitation', async () => {
    await expect(
      assertSignUpAllowed('auditor@auditfirm.com', invited, 'franstrata.com'),
    ).resolves.toBeUndefined();
  });
});
