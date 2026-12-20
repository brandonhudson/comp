/**
 * Account context some OAuth providers return beside the token, saved on the
 * connection as `metadata.oauth` so checks can scope their API calls.
 *
 * Vercel: a token from an installation on a team only works with
 * `?teamId=<team_id>` on every request; without it Vercel answers 403
 * "Not authorized" (invalidToken). The token response carries `team_id`
 * (null for a personal-account install) and `user_id`.
 */
export interface OAuthContext {
  team?: { id: string };
  user?: { id: string };
}

export function oauthContextFromTokens(
  providerSlug: string,
  tokens: Record<string, unknown>,
): OAuthContext | null {
  if (providerSlug !== 'vercel') return null;

  const context: OAuthContext = {};
  if (typeof tokens.team_id === 'string' && tokens.team_id) {
    context.team = { id: tokens.team_id };
  }
  if (typeof tokens.user_id === 'string' && tokens.user_id) {
    context.user = { id: tokens.user_id };
  }
  return context;
}
