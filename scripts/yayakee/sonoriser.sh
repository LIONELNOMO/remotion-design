#!/bin/bash
# Nouvelle bande-son sur des images déjà exportées, sans rien recalculer. Depuis la racine : bash scripts/yayakee/sonoriser.sh v2
[ -n "$1" ] || { echo "donner un nom de version, par exemple v2"; exit 1; }
F=$(pwd -W)/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe; L="Livraisons/video yayaké/Videos"; S=studio/public/yayakee/bande-son.wav
[ -e "$L/Yayakee-HD-$1.mp4" ] || [ -e "$L/Yayakee-WhatsApp-$1.mp4" ] && { echo "la version $1 existe déjà"; exit 1; }
"$F" -v error -i "$L/Yayakee-HD.mp4" -i $S -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title="YAYAKEE" "$L/Yayakee-HD-$1.mp4" & a=$!
"$F" -v error -i "$L/Yayakee-WhatsApp.mp4" -i $S -map 0:v -map 1:a -c:v copy -af alimiter=limit=0.70:attack=4:release=120:level=disabled -c:a aac -b:a 160k -movflags +faststart -metadata title="YAYAKEE" "$L/Yayakee-WhatsApp-$1.mp4" & b=$!
wait $a && wait $b && echo "livré $1"
