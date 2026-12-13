export function ownerSlot(
  email: string,
  subject: string,
  verified: boolean,
  env: Record<string, string | undefined>,
) {
  if (!verified || !subject || !email) return null;
  const pairs = [
    [env.SUPER_ADMIN_BOOTSTRAP_EMAIL, env.SUPER_ADMIN_GOOGLE_SUB],
    [env.SECOND_ADMIN_BOOTSTRAP_EMAIL, env.SECOND_ADMIN_GOOGLE_SUB],
  ];
  if (pairs[0][1] && pairs[0][1] === pairs[1][1]) return null;
  const slot = pairs.findIndex(
    ([address, id]) =>
      address?.toLowerCase() === email.toLowerCase() && id === subject,
  );
  return slot < 0 ? null : slot + 1;
}
