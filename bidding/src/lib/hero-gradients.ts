/**
 * Non-linear multi-stop gradient helpers for hero sections, card banners, and shell chrome.
 * Layering S-curve vertical/horizontal alpha ramps with curved radial washes eliminates visible
 * linear Mach-band lines between dark `#0B132B` surfaces and light `#F4F7FB` / `#FFFFFF` canvases.
 */

export const HERO_NAVY_SWEEP_SHELL = [
  "radial-gradient(ellipse 68% 95% at 76% 56%, rgba(250,204,21,0.14) 0%, rgba(250,204,21,0.04) 42%, transparent 68%)",
  "linear-gradient(98deg, #0B132B 0%, rgba(11,19,43,0.99) 14%, rgba(11,19,43,0.94) 26%, rgba(11,19,43,0.84) 38%, rgba(11,19,43,0.68) 50%, rgba(11,19,43,0.48) 62%, rgba(11,19,43,0.28) 74%, rgba(11,19,43,0.12) 86%, rgba(11,19,43,0.03) 95%, rgba(11,19,43,0) 100%)",
].join(", ");

export const HERO_NAVY_SWEEP_CARD = [
  "radial-gradient(ellipse 68% 95% at 76% 52%, rgba(250,204,21,0.14) 0%, rgba(250,204,21,0.04) 42%, transparent 68%)",
  "linear-gradient(100deg, #0B132B 0%, rgba(11,19,43,0.98) 14%, rgba(11,19,43,0.93) 26%, rgba(11,19,43,0.83) 38%, rgba(11,19,43,0.67) 50%, rgba(11,19,43,0.47) 62%, rgba(11,19,43,0.28) 74%, rgba(11,19,43,0.13) 86%, rgba(11,19,43,0.04) 95%, rgba(11,19,43,0) 100%)",
].join(", ");

export const HERO_TOP_VIGNETTE =
  "linear-gradient(180deg, rgba(11,19,43,0.82) 0%, rgba(11,19,43,0.64) 18%, rgba(11,19,43,0.4) 38%, rgba(11,19,43,0.2) 58%, rgba(11,19,43,0.07) 78%, rgba(11,19,43,0) 100%)";

export const HERO_BOTTOM_MIST_CANVAS = [
  "radial-gradient(ellipse 120% 90% at 55% 112%, rgba(244,247,251,0.78) 0%, rgba(244,247,251,0.34) 44%, rgba(244,247,251,0.08) 74%, rgba(244,247,251,0) 100%)",
  "linear-gradient(180deg, rgba(244,247,251,0) 0%, rgba(244,247,251,0.015) 14%, rgba(244,247,251,0.05) 28%, rgba(244,247,251,0.13) 42%, rgba(244,247,251,0.26) 54%, rgba(244,247,251,0.44) 65%, rgba(244,247,251,0.65) 75%, rgba(244,247,251,0.84) 85%, rgba(244,247,251,0.95) 93%, #F4F7FB 100%)",
].join(", ");

export const HERO_BOTTOM_MIST_WHITE = [
  "radial-gradient(ellipse 120% 90% at 55% 112%, rgba(255,255,255,0.76) 0%, rgba(255,255,255,0.32) 44%, rgba(255,255,255,0.08) 74%, rgba(255,255,255,0) 100%)",
  "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.015) 14%, rgba(255,255,255,0.05) 28%, rgba(255,255,255,0.13) 42%, rgba(255,255,255,0.27) 54%, rgba(255,255,255,0.46) 65%, rgba(255,255,255,0.68) 75%, rgba(255,255,255,0.86) 85%, rgba(255,255,255,0.96) 93%, #FFFFFF 100%)",
].join(", ");

export const NO_HERO_HEADER_MIST = [
  "radial-gradient(ellipse 88% 96% at 0% 0%, rgba(11,19,43,0.92) 0%, rgba(14,26,58,0.68) 26%, rgba(30,52,96,0.26) 54%, rgba(96,120,162,0.06) 78%, rgba(244,247,251,0) 100%)",
  "radial-gradient(ellipse 68% 80% at 86% 6%, rgba(250,204,21,0.1) 0%, rgba(56,189,248,0.05) 44%, rgba(244,247,251,0) 80%)",
  "linear-gradient(180deg, #0B132B 0%, rgba(11,19,43,0.95) 11%, rgba(16,29,63,0.8) 24%, rgba(29,48,92,0.56) 38%, rgba(67,90,136,0.34) 52%, rgba(126,147,183,0.17) 66%, rgba(186,200,222,0.07) 79%, rgba(226,233,244,0.025) 90%, rgba(244,247,251,0) 100%)",
].join(", ");

export const SIDEBAR_WAVE_MASK =
  "linear-gradient(180deg, #0B132B 0%, rgba(11,19,43,0.99) 34%, rgba(11,19,43,0.93) 50%, rgba(11,19,43,0.8) 64%, rgba(11,19,43,0.58) 77%, rgba(11,19,43,0.34) 89%, rgba(11,19,43,0.18) 100%)";

export const AUTH_OVERLAY_NONLINEAR = [
  "radial-gradient(ellipse 62% 85% at 85% 50%, rgba(7,11,20,0.56) 0%, rgba(7,11,20,0.28) 54%, rgba(7,11,20,0) 100%)",
  "linear-gradient(96deg, rgba(7,11,20,0.22) 0%, rgba(7,11,20,0.06) 28%, rgba(7,11,20,0.04) 48%, rgba(7,11,20,0.22) 72%, rgba(7,11,20,0.52) 100%)",
].join(", ");
