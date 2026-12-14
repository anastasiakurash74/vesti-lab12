#!/bin/bash
# ЛР12: мінімізація власних скриптів (терсер). Запуск: bash tools/build-min.sh
set -e
T="${TERSER:-npx --yes terser@5}"
for f in js/main js/widget js/app js/lookbuilder assets/js/validation; do
  $T "$f.js" --compress --mangle -o "$f.min.js"
  echo "OK $f.min.js"
done
