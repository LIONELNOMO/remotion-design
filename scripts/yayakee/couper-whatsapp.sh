#!/bin/bash
# Version WhatsApp en deux parties de moins de 30 Mo, coupée dans le noir avant le réveil (238,5 s). Depuis la racine : bash scripts/yayakee/couper-whatsapp.sh v2
F=$(pwd -W)/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe; L="Livraisons/video yayaké/Videos"; O=$(pwd -W)/.cache/test/yayakee; C=238.5; FIN=361
partie(){ # numéro, début, durée, débit image
  local e=(-map 0:v -vf "scale=1280:720:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -profile:v high -b:v $4 -maxrate 3500k -bufsize 7000k -g 96 -threads 2 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -passlogfile "$O/passe$1")
  "$F" -y -v error -ss $2 -t $3 -i "$L/Yayakee-HD-$V.mp4" "${e[@]}" -pass 1 -an -f null - &&
  "$F" -y -v error -ss $2 -t $3 -i "$L/Yayakee-HD-$V.mp4" -ss $2 -t $3 -i studio/public/yayakee/bande-son.wav "${e[@]}" -pass 2 -map 1:a -af alimiter=limit=0.70:attack=4:release=120:level=disabled -c:a aac -b:a 128k -movflags +faststart -metadata title="YAYAKEE, partie $1" "$L/Yayakee-WhatsApp-$V-partie-$1.mp4" && echo "partie $1 finie"
  rm -f "$O/passe$1"*; }
V=${1:-v2}; partie 1 0 $C 780k & partie 2 $C 122.5 1300k & wait
