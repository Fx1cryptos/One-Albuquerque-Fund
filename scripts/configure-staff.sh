#!/usr/bin/env bash
# Local development only. Password input stays off screen and out of arguments.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
if [[ -e .env.local ]] && grep -Eq '^STAFF_(EMAIL|PASSWORD_HASH)=.+' .env.local; then
  echo "Staff configuration exists. Rotate it in your local secret manager." >&2; exit 1
fi
read -r -p "Authorized staff email: " staff_mail
[[ "$staff_mail" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || exit 1
read -rs -p "Local staff password (at least 16 characters): " staff_password
echo
[[ ${#staff_password} -ge 16 ]] || exit 1
digest=$(printf '%s' "$staff_password" | node -e 'const c=require("node:crypto"),s=c.randomBytes(24).toString("hex");process.stdout.write(s+":"+c.scryptSync(require("fs").readFileSync(0),s,64).toString("hex"));')
unset staff_password
printf '\nSTAFF_EMAIL=%s\nSTAFF_PASSWORD_HASH=%s\n' "$staff_mail" "$digest" >> .env.local
chmod 600 .env.local
echo "Configured. Restart the local app to sign in."
