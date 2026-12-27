import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {atlases, draw} from './draw';

export const Noel:React.FC=()=>{
 const frame=useCurrentFrame();
 const canvas=useRef<HTMLCanvasElement>(null);
 const {delayRender,continueRender,cancelRender}=useDelayRender();
 const [handle]=useState(()=>delayRender('Préparation des scènes de Noël'));
 const [assets,setAssets]=useState<HTMLImageElement[]>();
 useLayoutEffect(()=>{
    let live=true;
    const images=atlases.map(name=>{
      const img=new Image();
      img.src=staticFile('noel/'+name+'.png');
      return img;
    });
    Promise.all(images.map(im=>im.decode())).then(()=>{if(live)setAssets(images)}).catch(cancelRender);
    return ()=>{live=false};
 },[cancelRender]);
 useLayoutEffect(()=>{
    if(!assets || !canvas.current)return;
    const ctx=canvas.current.getContext('2d')!;
    ctx.setTransform(1.5,0,0,1.5,0,0);
    draw(ctx,assets,frame);
 },[assets,frame]);
 useLayoutEffect(()=>{if(assets)continueRender(handle)},[assets,handle,continueRender]);
 return <AbsoluteFill style={{backgroundColor:'#250206'}}><canvas width={1920} height={1080} ref={canvas} /><Audio src={staticFile('noel/mix.wav')}/></AbsoluteFill>;
};
