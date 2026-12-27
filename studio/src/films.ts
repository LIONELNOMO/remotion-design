// The films in this project. Each registers as its own composition (and is reachable by the Sheet).
import type React from 'react';
import { Film, duration } from './films/main/Film';
import {Bibiche} from './films/bibiche/Film';
import {Noel} from './films/noel/Film';
import {TousLesSoirs, DUREE as dureeTousLesSoirs} from './films/tous-les-soirs/Film';
import {ChatGPTPro, DUREE as dureeChatGPTPro} from './films/chatgpt/Film';
import {Essebe, DUREE as dureeEssebe} from './films/essebe/Film';
import {EssebeV3, DUREE as dureeEssebeV3} from './films/essebe-v3/Film';
import {Telephone2D, DUREE as dureeTelephone2D} from './films/telephone-2d/Film';
import {FilmAscensia, DUREE as dureeAscensia} from './films/ascensia/Film';
import {Controle as ControleAscensia} from './films/ascensia/Controle';
import {FilmYayakee, DUREE as dureeYayakee, FPS as fpsYayakee} from './films/yayakee/Film';
import { ReelType, reelTypeDuration } from './films/library/ReelType';
import { ReelTurns, reelTurnsDuration } from './films/library/ReelTurns';
import { ReelFx, reelFxDuration } from './films/library/ReelFx';
import { ReelCamera, reelCameraDuration } from './films/library/ReelCamera';
import { ReelUi, reelUiDuration } from './films/library/ReelUi';
import { ReelHosts, reelHostsDuration } from './films/library/ReelHosts';
import { ReelObjects, reelObjectsDuration } from './films/library/ReelObjects';
import { ReelGrounds, reelGroundsDuration } from './films/library/ReelGrounds';
import { ReelDesigns, reelDesignsDuration } from './films/library/ReelDesigns';
import {ReelEffets, reelEffetsDuration} from './films/library/ReelEffets';

export const FILMS: Record<string, { component: React.FC; duration: number; fps: number; width?: number; height?: number }> = {
  // a vertical film: add width: 1080, height: 1920 (and lay the film out for that frame)
  main: { component: Film, duration, fps: 30 },
  'Bibiche-Spicies': {component: Bibiche, duration: 600, fps: 30},
  'Noel-Netflix': {component: Noel, duration: 960, fps: 30},
  'Tous-les-soirs': {component: TousLesSoirs, duration: dureeTousLesSoirs, fps: 30},
  'ChatGPT-Pro': {component: ChatGPTPro, duration: dureeChatGPTPro, fps: 30},
  'Essebe': {component: Essebe, duration: dureeEssebe, fps: 30, width: 1080, height: 1920},
  'Essebe-v3': {component: EssebeV3, duration: dureeEssebeV3, fps: 30, width: 1080, height: 1920},
  'Telephone-2D': {component: Telephone2D, duration: dureeTelephone2D, fps: 30, width: 1280, height: 720},
  // Ascensia Digital : film de présentation (muet, texte à l’écran), et sa planche de contrôle
  'Ascensia-presentation': {component: FilmAscensia, duration: dureeAscensia, fps: 30, width: 1080, height: 1920},
  'Ascensia-controle': {component: ControleAscensia, duration: 3000, fps: 30, width: 1080, height: 1920},
  // Yayakee (Lor Washington, série Aya’a Sangria) : film complet avec voix, chanson et sous-titres
  'Yayakee': {component: FilmYayakee, duration: dureeYayakee, fps: fpsYayakee, width: 1920, height: 1080},
  // the motion library's reels: every piece of a category, named, in catalogue order (frames.mjs library --strip <Name>)
  'library-type': { component: ReelType, duration: reelTypeDuration, fps: 30 },
  'library-turns': { component: ReelTurns, duration: reelTurnsDuration, fps: 30 },
  'library-fx': { component: ReelFx, duration: reelFxDuration, fps: 30 },
  'library-camera': { component: ReelCamera, duration: reelCameraDuration, fps: 30 },
  'library-ui': { component: ReelUi, duration: reelUiDuration, fps: 30 },
  'library-hosts': { component: ReelHosts, duration: reelHostsDuration, fps: 30 },
  'library-objects': { component: ReelObjects, duration: reelObjectsDuration, fps: 30 },
  'library-grounds': { component: ReelGrounds, duration: reelGroundsDuration, fps: 30 },
  'library-designs': { component: ReelDesigns, duration: reelDesignsDuration, fps: 30 },
  // banc d’essai des effets lumineux (@remotion/effects, @remotion/starburst), en 9:16
  'library-effets': {component: ReelEffets, duration: reelEffetsDuration, fps: 30, width: 1080, height: 1920},
};
