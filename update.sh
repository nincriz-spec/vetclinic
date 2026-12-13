#!/usr/bin/env bash
# Installs an update zip from Claude into this project.
#
#   ./update.sh                      uses the newest .zip in this folder
#   ./update.sh vetflow-update.zip   uses that zip
#
# What it does: saves a backup of your current files, unzips the update over
# them, installs packages if needed, deletes the zip, and tells you which new
# SQL files to run in Supabase.

set -euo pipefail
cd "$(dirname "$0")"

green() { printf '\033[32m%s\033[0m\n' "$1"; }
yellow() { printf '\033[33m%s\033[0m\n' "$1"; }
red() { printf '\033[31m%s\033[0m\n' "$1"; }

# 1. Find the zip
ZIP="${1:-}"
if [ -z "$ZIP" ]; then
  ZIP="$(ls -t ./*.zip 2>/dev/null | head -n 1 || true)"
fi
if [ -z "$ZIP" ] || [ ! -f "$ZIP" ]; then
  red "No update zip found."
  echo "Upload the zip into this folder ($(pwd)) and run ./update.sh again."
  exit 1
fi
echo "Update: $ZIP"

# Make sure the zip is a project update, not something else
LISTING="$(unzip -l "$ZIP")"
if ! grep -qE ' (src/|supabase/|README\.md)' <<< "$LISTING"; then
  red "This zip doesn't look like a project update. Nothing was changed."
  exit 1
fi

# 2. Backup (kept in .backups, ignored by Git)
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p .backups
grep -qxF '.backups/' .gitignore 2>/dev/null || echo '.backups/' >> .gitignore
tar -czf ".backups/before-$STAMP.tar.gz" --exclude=node_modules --exclude=.backups --exclude=dist --exclude='*.zip' --exclude=.git .
green "Backup saved: .backups/before-$STAMP.tar.gz"

# 3. Remember what was here, then unzip
OLD_MIGRATIONS="$(ls supabase/migrations 2>/dev/null || true)"
OLD_PACKAGES="$(md5sum package.json 2>/dev/null || true)"

unzip -oq "$ZIP"
rm -f "$ZIP"
green "Files updated."

# 4. Packages, only when package.json changed
if [ "$(md5sum package.json 2>/dev/null || true)" != "$OLD_PACKAGES" ]; then
  echo "Installing packages…"
  npm install
fi

# 4b. Connect to VETFLOW (only asked once, saved in .env.local which Git ignores)
for line in '.env.local' '.backups/' 'node_modules' 'dist'; do
  grep -qxF "$line" .gitignore 2>/dev/null || echo "$line" >> .gitignore
done
if ! grep -q '^VITE_SUPABASE_URL=https://' .env.local 2>/dev/null || grep -q 'your-project' .env.local 2>/dev/null; then
  echo
  yellow "Connect this website to VETFLOW."
  echo "Get the values from your VETFLOW Codespace: run   cat /workspaces/vetflowsystem/clinic-website/.env.local"
  echo
  read -r -p "VITE_SUPABASE_URL (starts with https://): " SB_URL
  read -r -p "VITE_SUPABASE_PUBLISHABLE_KEY (or the anon key): " SB_KEY
  read -r -p "VITE_CLINIC_SLUG (for example bayside): " SB_SLUG
  SB_URL="${SB_URL%/}"; SB_URL="${SB_URL%/rest/v1}"
  if [ -z "$SB_URL" ] || [ -z "$SB_KEY" ] || [ -z "$SB_SLUG" ]; then
    red "A value was empty, so the website is not connected yet. Copy .env.example to .env.local and fill in the three values."
  else
    printf 'VITE_SUPABASE_URL=%s\nVITE_SUPABASE_PUBLISHABLE_KEY=%s\nVITE_CLINIC_SLUG=%s\n' "$SB_URL" "$SB_KEY" "$SB_SLUG" > .env.local
    green "Saved .env.local: the website is connected to VETFLOW."
  fi
else
  green "Already connected to VETFLOW (.env.local found)."
fi

# 5. New SQL files to run in Supabase
NEW=""
for f in $(ls supabase/migrations 2>/dev/null || true); do
  echo "$OLD_MIGRATIONS" | grep -qxF "$f" || NEW="$NEW $f"
done

echo
if [ -n "$NEW" ]; then
  yellow "Run these in Supabase → SQL Editor, in this order (open each file, copy all, paste, Run):"
  for f in $NEW; do echo "   supabase/migrations/$f"; done
else
  echo "No new SQL files. Nothing to run in Supabase."
fi

echo
green "Done. Start the app with:  npm run dev"
echo "To save this update to GitHub:  git add -A && git commit -m \"Update from Claude\" && git push"
echo "To put your old files back:  tar -xzf .backups/before-$STAMP.tar.gz"
