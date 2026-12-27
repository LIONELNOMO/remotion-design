import { Config } from '@remotion/cli/config';

// JPEG frames are fast; the encoder settings give a clean BT.709 master.
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCodec('h264');
Config.setCrf(16);
// Les effets de @remotion/effects (halo, rayons, fuites de lumière) utilisent WebGL2 : ANGLE l’active au rendu.
Config.setChromiumOpenGlRenderer('angle');
