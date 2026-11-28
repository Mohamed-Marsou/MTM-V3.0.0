/**
 * The logo screen shown while the site loads. A tiny script in <head> runs it, so
 * it starts before the rest of the code arrives. It never holds a page back: it
 * leaves as soon as the page is parsed, and a visit that is already slow skips
 * it. It is shown once per browser, and never without JavaScript, without storage
 * to remember it, with reduced motion or with motion paused.
 */
import { ECLIPSE_MS, eclipseFrame } from "./eclipse";

export const LOADER_ID = "loader";
/** Remembers that the screen has been shown. */
export const LOADER_KEY = "mtm-loader";
/** One eclipse of the mark, then a short rest. */
export const LOADER_CYCLE_MS = ECLIPSE_MS + 140;
/** Long enough to see the sun move in, so the screen never only flickers. */
export const LOADER_MIN_MS = 400;
/** How long the fonts may hold the screen once the page is parsed. */
export const LOADER_FONT_WAIT_MS = 300;
/** A visit that has already waited this long goes straight to the page. */
export const LOADER_SKIP_AFTER_MS = 1500;
/** How long the screen takes to fade away. Matches the transition in the styles. */
export const LOADER_FADE_MS = 300;
/** The screen always leaves by then, even if something fails to load. */
export const LOADER_LIMIT_MS = 2000;

const STEP_MS = 40;

/** The animation as numbers: sun x, y, radius and the gap's radius every few milliseconds. */
export function loaderFrames(): number[][] {
  const count = Math.ceil(ECLIPSE_MS / STEP_MS) + 1;
  return Array.from({ length: count }, (_, index) => {
    const frame = eclipseFrame(Math.min(index * STEP_MS, ECLIPSE_MS));
    return [frame.x, frame.y, frame.r, frame.bite].map((value) => Math.round(value * 100) / 100);
  });
}

/**
 * html[data-loading="run"] shows the screen and holds the page's entrance still;
 * "out" fades it away while the entrance plays.
 */
export function loaderScript(): string {
  return `(function(f){var d=document.documentElement;
if(d.getAttribute("data-motion")==="paused"||window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var S=${STEP_MS},C=${LOADER_CYCLE_MS},t0=performance.now(),gone=false,over=false;if(t0>${LOADER_SKIP_AFTER_MS})return;
try{if(localStorage.getItem("${LOADER_KEY}"))return;localStorage.setItem("${LOADER_KEY}","1")}catch(e){return}
d.setAttribute("data-loading","run");
function draw(now){if(over)return;var s=document.querySelector("#${LOADER_ID} svg");if(s){var p=(Math.max(0,now-t0)%C)/S,i=Math.min(Math.floor(p),f.length-1),j=Math.min(i+1,f.length-1),m=Math.min(p-i,1),v=f[i].map(function(a,k){return a+(f[j][k]-a)*m});
var sun=s.querySelector('[data-part="sun"]'),bite=s.querySelector('[data-part="bite"]');if(sun&&bite){sun.setAttribute("cx",v[0]);sun.setAttribute("cy",v[1]);sun.setAttribute("r",v[2]);bite.setAttribute("cx",v[0]);bite.setAttribute("cy",v[1]);bite.setAttribute("r",v[3])}}requestAnimationFrame(draw)}
requestAnimationFrame(draw);
function leave(){if(gone)return;gone=true;d.setAttribute("data-loading","out");setTimeout(function(){over=true;d.removeAttribute("data-loading")},${LOADER_FADE_MS})}
function ready(){setTimeout(leave,Math.max(0,${LOADER_MIN_MS}-(performance.now()-t0)))}
function fonts(){var done=false;function once(){if(!done){done=true;ready()}}if(document.fonts&&document.fonts.ready){document.fonts.ready.then(once);setTimeout(once,${LOADER_FONT_WAIT_MS})}else once()}
if(document.readyState==="loading")addEventListener("DOMContentLoaded",fonts);else fonts();
setTimeout(leave,${LOADER_LIMIT_MS})})(${JSON.stringify(loaderFrames())});`;
}
