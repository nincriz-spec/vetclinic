#!/usr/bin/env bash
# One-time setup for phone notifications.
#   bash setup-push.sh
# 1. makes this website's notification keys (kept in .push-keys, not uploaded to GitHub)
# 2. signs you in to Supabase (once) and deploys the send-push function with its secrets
# 3. writes push-setup.sql for you to run once in Supabase → SQL Editor

set -euo pipefail
cd "$(dirname "$0")"
green() { printf '\033[32m%s\033[0m\n' "$1"; }
yellow() { printf '\033[33m%s\033[0m\n' "$1"; }
red() { printf '\033[31m%s\033[0m\n' "$1"; }

[ -f .env.local ] || { red "No .env.local found. Connect the website to VETFLOW first (bash update.sh)."; exit 1; }
URL="$(grep '^VITE_SUPABASE_URL=' .env.local | head -n1 | cut -d= -f2- | tr -d '\r' | sed 's:/*$::')"
REF="$(printf '%s' "$URL" | sed -nE 's#^https://([a-z0-9]+)\.supabase\.co$#\1#p')"
[ -n "$REF" ] || { red "Couldn't read your Supabase project from VITE_SUPABASE_URL in .env.local ($URL)."; exit 1; }
echo "Supabase project: $REF"

for line in '.push-keys' 'push-setup.sql' '.env.local'; do
  grep -qxF "$line" .gitignore 2>/dev/null || echo "$line" >> .gitignore
done

# 1. Keys (made once, reused after)
if [ ! -f .push-keys ]; then
  node -e "
    const c = require('crypto');
    const k = c.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const j = k.privateKey.export({ format: 'jwk' });
    const pub = Buffer.concat([Buffer.from([4]), Buffer.from(j.x, 'base64url'), Buffer.from(j.y, 'base64url')]).toString('base64url');
    console.log('VAPID_PUBLIC_KEY=' + pub);
    console.log('VAPID_PRIVATE_KEY=' + j.d);
    console.log('PUSH_HOOK_SECRET=' + c.randomBytes(24).toString('hex'));
  " > .push-keys
  green "Notification keys created."
fi
# shellcheck disable=SC1091
. ./.push-keys

if grep -q '^VITE_VAPID_PUBLIC_KEY=' .env.local; then
  sed -i "s|^VITE_VAPID_PUBLIC_KEY=.*|VITE_VAPID_PUBLIC_KEY=$VAPID_PUBLIC_KEY|" .env.local
else
  printf '\nVITE_VAPID_PUBLIC_KEY=%s\n' "$VAPID_PUBLIC_KEY" >> .env.local
fi
green "Website key saved in .env.local."

# 2. Supabase: sign in, secrets, deploy
EMAIL="${PUSH_EMAIL:-}"
while [ -z "$EMAIL" ]; do
  read -r -p "Your email (only shown to Google/Apple/Mozilla if there's a delivery problem): " EMAIL
done

SB="npx -y supabase@latest"
if ! $SB projects list >/dev/null 2>&1; then
  yellow "Sign in to Supabase (opens a link: approve it, then paste the code here if asked)."
  $SB login
fi

echo "Saving secrets…"
$SB secrets set --yes --project-ref "$REF" \
  "VAPID_PUBLIC_KEY=$VAPID_PUBLIC_KEY" "VAPID_PRIVATE_KEY=$VAPID_PRIVATE_KEY" \
  "VAPID_SUBJECT=mailto:$EMAIL" "PUSH_HOOK_SECRET=$PUSH_HOOK_SECRET" >/dev/null
green "Secrets saved."

echo "Deploying the send-push function…"
if ! $SB functions deploy send-push --yes --project-ref "$REF" --no-verify-jwt --use-api; then
  $SB functions deploy send-push --yes --project-ref "$REF" --no-verify-jwt
fi
green "send-push is live."

# 3. SQL to run once
{
  cat supabase/push_notifications.sql
  echo
  echo "-- Where to send phone messages (written by setup-push.sh)"
  echo "insert into public.push_settings (id, function_url, hook_secret, enabled)"
  echo "values (true, 'https://$REF.supabase.co/functions/v1/send-push', '$PUSH_HOOK_SECRET', true)"
  echo "on conflict (id) do update set function_url = excluded.function_url, hook_secret = excluded.hook_secret, enabled = true, updated_at = now();"
} > push-setup.sql

echo
yellow "Last step: open push-setup.sql (left side), copy everything, paste it in Supabase → SQL Editor and press Run."
echo "Then restart the website:  npm run dev"
