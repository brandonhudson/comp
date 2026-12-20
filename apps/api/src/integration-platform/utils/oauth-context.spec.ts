import { oauthContextFromTokens } from './oauth-context';

describe('oauthContextFromTokens', () => {
  it('keeps the Vercel team and user from a team install', () => {
    expect(
      oauthContextFromTokens('vercel', {
        access_token: 'secret',
        team_id: 'team_abc',
        user_id: 'user_1',
        installation_id: 'icfg_1',
      }),
    ).toEqual({ team: { id: 'team_abc' }, user: { id: 'user_1' } });
  });

  it('has no team for a personal-account Vercel install', () => {
    expect(
      oauthContextFromTokens('vercel', {
        access_token: 'secret',
        team_id: null,
        user_id: 'user_1',
      }),
    ).toEqual({ user: { id: 'user_1' } });
  });

  it('saves nothing for other providers', () => {
    expect(
      oauthContextFromTokens('slack', { access_token: 'x', team_id: 'T1' }),
    ).toBeNull();
  });
});
