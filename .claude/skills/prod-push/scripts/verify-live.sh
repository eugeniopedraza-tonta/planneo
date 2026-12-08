#!/usr/bin/env bash
# Comprueba que el sitio en vivo responde y (opcional) que ya muestra un texto nuevo de este cambio.
# Uso: verify-live.sh "<texto esperado o vacío>" /ruta1 /ruta2 ...
# Reintenta hasta 3 min por la caché de la CDN. Última línea: LIVE_OK | LIVE_BROKEN <detalle> | LIVE_STALE
set -u
site="https://www.planneo.com.mx"
expect="$1"; shift
paths=("$@"); [ ${#paths[@]} -eq 0 ] && paths=("/")
start=$SECONDS
while [ $((SECONDS - start)) -lt 180 ]; do
  broken=""; found=""
  for p in "${paths[@]}"; do
    body=$(curl -s -L --max-time 20 -H "Cache-Control: no-cache" -w '\n%{http_code}' "$site$p?v=$RANDOM")
    code=${body##*$'\n'}
    [ "$code" -ge 400 ] 2>/dev/null && broken="$broken $p=$code"
    [ -n "$expect" ] && printf '%s' "$body" | grep -qF -- "$expect" && found=1
  done
  if [ -n "$broken" ]; then echo "... error en:$broken"; 
  elif [ -z "$expect" ] || [ -n "$found" ]; then echo "LIVE_OK"; exit 0;
  else echo "... el sitio responde, esperando que aparezca el cambio"; fi
  sleep 20
done
if [ -n "$broken" ]; then echo "LIVE_BROKEN$broken"; exit 1; fi
echo "LIVE_STALE"; exit 2
