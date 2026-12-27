#!/bin/bash
# Export final, depuis la racine du projet : deux morceaux en parallèle, coupés sur un raccord franc (163,8 s), puis réunis avec la bande-son.
F=$(pwd -W)/.tools/ffmpeg-7.1.1-full_build-shared/bin/ffmpeg.exe; O=.cache/test/yayakee; L="Livraisons/video yayaké/Videos"; PY=.venv/Scripts/python.exe; mkdir -p "$L"
$PY scripts/yayakee/assembler.py $O/f1 0 163.8 > $O/f1.log 2>&1 & $PY scripts/yayakee/assembler.py $O/f2 163.8 361 > $O/f2.log 2>&1 & wait
grep -q fini $O/f1.log && grep -q fini $O/f2.log || { echo "assemblage incomplet"; exit 1; }
for v in hd wa; do printf "file 'f1-$v.mp4'\nfile 'f2-$v.mp4'\n" > $O/liste-$v.txt; done
"$F" -y -v error -f concat -i $O/liste-hd.txt -i studio/public/yayakee/bande-son.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title="YAYAKEE" "$L/Yayakee-HD.mp4"
"$F" -y -v error -f concat -i $O/liste-wa.txt -i studio/public/yayakee/bande-son.wav -map 0:v -map 1:a -c:v copy -af alimiter=limit=0.70:attack=4:release=120:level=disabled -c:a aac -b:a 160k -movflags +faststart -metadata title="YAYAKEE" "$L/Yayakee-WhatsApp.mp4"
echo livré
