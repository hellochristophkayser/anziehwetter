#!/bin/bash
# Web-Fassung nach Strato hochladen, per SFTP (wie upload_radar.sh). CK tippt das Passwort, es wird nirgends gespeichert.
# Ziel: christophkayser.de/public/anziehwetter/ (noindex). Aufruf: bash ~/code/archiv/anziehwetter/deploy-web.sh
set -u
cd "$(dirname "$0")" || exit 1
HOST="christophkayser.de@ssh.strato.de"
DEST="_christoph/public/anziehwetter"
{
  echo "-mkdir _christoph/public"
  echo "-mkdir $DEST"
  echo "-mkdir $DEST/src"
  echo "put web/index.html $DEST/index.html"
  for f in src/*.js; do echo "put $f $DEST/$f"; done
  echo "ls -l $DEST $DEST/src"
  echo "bye"
} | sftp -o StrictHostKeyChecking=accept-new -o PreferredAuthentications=password,keyboard-interactive "$HOST"
echo; echo "Selbstprüfung:"; curl -s -o /dev/null -w "index %{http_code}\n" https://christophkayser.de/public/anziehwetter/
curl -s -o /dev/null -w "src/index.js %{http_code} %{content_type}\n" https://christophkayser.de/public/anziehwetter/src/index.js
