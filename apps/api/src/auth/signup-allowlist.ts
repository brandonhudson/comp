import { APIError } from 'better-auth/api';

/**
 * Franstrata (self-hosted): restrict who can create an account by signing in.
 *
 * AUTH_ALLOWED_EMAIL_DOMAINS is a comma-separated list of email domains
 * (e.g. "franstrata.com"). When it is set, a sign-in that would create a new
 * user (magic link, email OTP or OAuth) is refused unless the email's domain is
 * on the list or the email has a pending invitation. When it is not set, sign-up
 * is open, as upstream.
 *
 * Users created by an admin (people invites, directory sync) are inserted
 * directly and never reach this check.
 */
export function parseAllowedDomains(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter((d) => d.length > 0);
}

export function emailDomain(email: string): string {
  const at = email.lastIndexOf('@');
  return at === -1 ? '' : email.slice(at + 1).trim().toLowerCase();
}

export async function assertSignUpAllowed(
  email: string,
  hasPendingInvitation: (email: string) => Promise<boolean>,
  allowedDomainsEnv: string | undefined = process.env.AUTH_ALLOWED_EMAIL_DOMAINS,
): Promise<void> {
  const allowed = parseAllowedDomains(allowedDomainsEnv);
  if (allowed.length === 0) return;
  if (allowed.includes(emailDomain(email))) return;
  if (await hasPendingInvitation(email.trim().toLowerCase())) return;
  throw new APIError('FORBIDDEN', {
    message: 'Sign-up is limited to invited users.',
  });
}
