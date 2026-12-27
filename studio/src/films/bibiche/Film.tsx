import React, {useRef,useLayoutEffect,useState} from 'react';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame,useDelayRender} from 'remotion';
import {draw} from './draw';

export const Bibiche:React.FC=()=>{
 const canvas=useRef<HTMLCanvasElement>(null);
 const frame=useCurrentFrame();
 const {delayRender,continueRender,cancelRender}=useDelayRender();
 const [handle]=useState(()=>delayRender('Menu'));
 const [photo,setPhoto]=useState<HTMLImageElement[]>();
 useLayoutEffect(()=>{
   let live=true;
   const images=['menu','details','chef'].map(p=>{const im=new Image();im.src=staticFile('bibiche/'+p+'.png');return im});
   Promise.all(images.map(im=>im.decode())).then(()=>{if(live)setPhoto(images)}).catch(cancelRender);
   return ()=>{live=false};
 },[cancelRender]);
 useLayoutEffect(()=>{
   if(!photo)return;
   const ctx=canvas.current!.getContext('2d')!;
   ctx.setTransform(1.5,0,0,1.5,0,0);
   draw(ctx,photo,frame);
 },[frame,photo]);
 useLayoutEffect(()=>{if(photo)continueRender(handle)},[photo,handle,continueRender]);
 return <AbsoluteFill><canvas ref={canvas} width={1920} height={1080}/><Audio src={staticFile('bibiche/mix-jessica.wav')}/></AbsoluteFill>;
};
