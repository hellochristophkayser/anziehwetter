#!/bin/bash
# Web-Fassung auf die Website hochladen. Seit 02.12.2026 liegt christophkayser.de auf Google Cloud (Bucket christophkayser-de-web),
# gcloud statt SFTP zu Strato, kein Passwort nötig. Ziel: christophkayser.de/public/anziehwetter/ (noindex).
# Aufruf: bash ~/code/anziehwetter/deploy-web.sh
set -u
cd "$(dirname "$0")" || exit 1
GC="$HOME/google-cloud-sdk/bin/gcloud"; DEST="gs://christophkayser-de-web/public/anziehwetter"
"$GC" storage cp -q web/index.html "$DEST/index.html" --project=christophkayser-de
for f in src/*.js; do "$GC" storage cp -q "$f" "$DEST/$f" --project=christophkayser-de; done
echo "Selbstprüfung:"; curl -s -o /dev/null -w "index %{http_code}\n" https://christophkayser.de/public/anziehwetter/
curl -s -o /dev/null -w "src/index.js %{http_code} %{content_type}\n" https://christophkayser.de/public/anziehwetter/src/index.js
