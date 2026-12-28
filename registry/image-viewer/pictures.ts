import * as React from "react"

/*
 * The pictures in the examples. They are painted by this file, so that there is nothing to
 * download and nobody else's photo in the repository. Layers from far to near, haze between
 * them, light on rough ground from the filters of SVG. Not part of what is installed.
 */

/** The same row of numbers for the same seed, so the server and the browser paint the same picture. */
function dice(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Heights between 0 and 1 along a line: hills on hills. `sharp` folds them into ridges. */
function heights(seed: number, count: number, waves: number, octaves: number, sharp: boolean) {
  const layers = Array.from({ length: octaves }, (_, o) => {
    const roll = dice(seed * 31 + o), points = Array.from({ length: Math.ceil(waves * 2 ** o) + 2 }, roll)
    return (x: number) => {
      const at = x * waves * 2 ** o, i = Math.floor(at), f = at - i, e = f * f * (3 - 2 * f)
      const n = points[i]! * (1 - e) + points[i + 1]! * e
      return sharp ? 1 - Math.abs(n * 2 - 1) : n
    }
  })
  return Array.from({ length: count + 1 }, (_, i) => {
    let sum = 0, all = 0
    layers.forEach((layer, o) => { const share = (sharp ? 0.46 : 0.42) ** o; sum += layer(i / count) * share; all += share })
    return sum / all
  })
}

const land = (w: number, bottom: number, points: number[], y: (h: number, x: number) => number) =>
  `M0 ${bottom}L${points.map((h, i) => { const x = i / (points.length - 1); return `${Math.round(x * w)} ${Math.round(y(h, x) * 10) / 10}` }).join(" ")} ${w} ${bottom}Z`

const fade = (id: string, stops: string, more = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${more}>${stops.split(" ").map((s) => { const [at, color, alpha = "1"] = s.split(":"); return `<stop offset="${at}%" stop-color="#${color}" stop-opacity="${alpha}"/>` }).join("")}</linearGradient>`
const glow = (id: string, color: string, stops = "0:1 30:.45 100:0") =>
  `<radialGradient id="${id}">${stops.split(" ").map((s) => { const [at, alpha] = s.split(":"); return `<stop offset="${at}%" stop-color="#${color}" stop-opacity="${alpha}"/>` }).join("")}</radialGradient>`

const parts = (color: string) => [0, 2, 4].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
/**
 * Rough ground, lit from one side. What faces the light takes the first of `tones`, what turns away
 * the second, and that multiplies with the colour that is already there.
 */
const rough = (id: string, frequency: string, depth: number, azimuth: number, elevation: number, tones: string, seed = 3, octaves = 5) => {
  const [light, shade] = tones.split(" ").map(parts), row = (i: number) => `${(light![i]! - shade![i]!).toFixed(3)} 0 0 0 ${shade![i]!.toFixed(3)}`
  return `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${seed}"/><feDiffuseLighting surfaceScale="${depth}" diffuseConstant="1.25" lighting-color="#fff"><feDistantLight azimuth="${azimuth}" elevation="${elevation}"/></feDiffuseLighting><feColorMatrix values="${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0"/><feComposite in2="SourceGraphic" operator="arithmetic" k1="1"/></filter>`
}
/** Clouds: only where the noise is dense enough. */
const clouds = (id: string, color: string, frequency: string, dense: number, seed: number) => {
  const [r, g, b] = parts(color)
  return `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="6" seed="${seed}"/><feColorMatrix values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 3.4 0 0 0 ${-dense}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`
}
const blur = (id: string, by: number | string) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1600" height="1600"><feGaussianBlur stdDeviation="${by}"/></filter>`

/** Light on water: short strokes, close together far away, longer and further apart towards us. */
function glitter(seed: number, x: number, top: number, bottom: number, spread: number, color: string, count = 420) {
  const roll = dice(seed)
  const rows = Array.from({ length: 7 }, () => "")
  for (let i = 0; i < count; i++) {
    const far = roll() ** 1.9, wide = (2 + far * 30) * (0.3 + roll())
    rows[Math.min(6, Math.floor(far * 7))] += `M${Math.round(x + (roll() + roll() - 1) * (10 + spread * far) - wide / 2)} ${(top + (bottom - top) * far).toFixed(1)}h${wide.toFixed(1)}`
  }
  return `<g stroke="#${color}" stroke-linecap="round">${rows.map((d, i) => `<path d="${d || "M0 0"}" stroke-width="${(0.7 + i * 0.42).toFixed(1)}" opacity="${(0.95 - i * 0.09).toFixed(2)}"/>`).join("")}</g>`
}

const smooth = (x: number, from: number, to: number) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t) }

function paint(w: number, h: number, defs: string[], body: string, dim = 0.34) {
  const grain = `<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .13 0"/></filter>`
  const corners = `<radialGradient id="corners" r=".78"><stop offset="55%" stop-opacity="0"/><stop offset="100%" stop-opacity="${dim}"/></radialGradient>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs.join("")}${grain}${corners}</defs>${body}<path d="M0 0h${w}v${h}H0z" fill="url(#corners)"/><path d="M0 0h${w}v${h}H0z" filter="url(#grain)"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\n\s*/g, "")).replaceAll("%20", " ").replaceAll("%3D", "=").replaceAll("%2F", "/").replaceAll("%3A", ":").replaceAll("%2C", ",")}`
}
/** Shows its content between two heights, softly. */
const veil = (id: string, w: number, h: number, stops: string) => `${fade(`${id}-f`, stops)}<mask id="${id}"><path d="M0 0h${w}v${h}H0z" fill="url(#${id}-f)"/></mask>`

/** A lighthouse on a cliff. The same place at noon and at dusk. */
function lighthouse(dusk: boolean) {
  const w = 1200, h = 800, sea = 486
  const c = dusk
    ? { sky: "0:1b2444 34:474069 62:a8606a 84:ec9a62 100:fbd08e", cloud: "2c2a4c", under: "f58f5e", far: "0:8b5a6c 100:c98270", mid: "0:4d3c58 100:8c5a62", sea: "0:e9a068 14:a5667a 45:4a4569 100:171c38", rock: "0:4a3850 40:2a2342 100:0d0d1e", grass: "0:6a5455 45:453848 100:2a2338:0", lit: "f7bd8e", dark: "3a2d4a", light: "ffd9a0" }
    : { sky: "0:3f7fb4 45:86b3d1 80:cadfe6 100:eaf0ec", cloud: "ffffff", under: "ffffff", far: "0:8fabbb 100:bccfd6", mid: "0:5f8290 100:93adb4", sea: "0:a9c9d3 18:5f98ae 55:2f6c88 100:143f5a", rock: "0:a89f8a 45:7c7566 100:45423d", grass: "0:97a562 45:6f8146 100:5d6f3c:0", lit: "ffffff", dark: "a9b4bb", light: "f4f7f7" }
  const crag = heights(12, 160, 9, 6, true), tufts = heights(40, 260, 80, 3, false)
  const top = (n: number, x: number) => 838 - smooth(x, 0.52, 0.71) * 350 - (n - 0.5) * 60 * (0.5 + smooth(x, 0.5, 0.66) * (1 - smooth(x, 0.66, 0.74)) * 1.500)
  const lamp = dusk ? "ffe2a6" : "9fb9c4", iron = dusk ? "2c2440" : "46535b"
  return paint(w, h, [
    fade("sky", c.sky), fade("sea", c.sea), fade("far", c.far), fade("mid", c.mid), fade("rock", c.rock), fade("grass", c.grass),
    fade("tower", `0:${c.lit} 45:${dusk ? "c98f86" : "f3f4f1"} 100:${c.dark}`, ""), fade("round", `0:000000:0 60:000000:.06 100:0a0a22:${dusk ? 0.6 : 0.3}`, ""), fade("house", `0:${dusk ? "b67a74" : "f6f3ea"} 100:${dusk ? "4a3850" : "bfc3c0"}`, ""),
    fade("side", `0:${c.light}:${dusk ? 0.34 : 0.2} 35:${c.light}:0`, ""), fade("beam", "0:ffe6b0:0 100:ffe6b0:.34", ""), glow("sun", c.light, dusk ? "0:1 5:1 7:.62 22:.42 50:.16 100:0" : "0:.7 40:.2 100:0"), glow("lamp", "ffe6b0"), blur("soft", 14), blur("mist", 4),
    clouds("cloud", c.cloud, ".0016 .0075", dusk ? 1.55 : 1.62, 21), clouds("under", c.under, ".002 .013", dusk ? 1.75 : 2.2, 5),
    rough("stone", ".009 .021", 20, dusk ? 185 : 225, dusk ? 40 : 46, dusk ? "ffd2bd 1c1836" : "ffffff 3d3a44", 3, 7), rough("water", ".005 .06", dusk ? 5 : 4.500, 270, 54, dusk ? "ffffff 3c3260" : "ffffff 2f6a86", 8, 5),
    veil("high", w, sea, "0:ffffff 60:ffffff:.75 100:ffffff:0"), veil("low", w, sea, "20:ffffff:0 55:ffffff 100:ffffff:0"),
  ], `
    <path d="M0 0h${w}v${sea}H0z" fill="url(#sky)"/><circle cx="${dusk ? 390 : 260}" cy="${dusk ? 432 : 120}" r="${dusk ? 420 : 420}" fill="url(#sun)"/>
    <g mask="url(#high)"><path d="M0 0h${w}v${sea}H0z" filter="url(#cloud)" opacity="${dusk ? 0.72 : 0.9}"/></g><g mask="url(#low)"><path d="M0 0h${w}v${sea}H0z" filter="url(#under)" opacity="${dusk ? 0.8 : 0.4}"/></g>
    <path d="${land(w, sea, heights(4, 90, 5, 6, true), (n, x) => sea - 8 - n * 66 * (1 - x * 0.5))}" fill="url(#far)" opacity=".85"/><path d="${land(w, sea, heights(9, 90, 5, 6, true), (n, x) => sea + 12 - n * 104 * Math.max(0, 1 - Math.abs(x - 0.02) * 2.600))}" fill="url(#mid)"/>
    <g filter="url(#water)"><path d="M0 ${sea}h${w}V${h}H0z" fill="url(#sea)"/>${dusk ? glitter(5, 390, sea + 2, h, 170, "ffd79a", 760) : glitter(5, 260, sea + 2, h, 520, "ffffff", 520)}</g>
    ${dusk ? glitter(6, 390, sea + 2, h, 120, "fff0cc", 200) : glitter(6, 260, sea + 2, h, 320, "ffffff", 130)}
    <path d="M0 ${sea - 10}h${w}v20H0z" fill="#${c.light}" opacity=".3" filter="url(#soft)"/>
    ${dusk ? `<path d="M930 204L-40 60V214Z" fill="url(#beam)" filter="url(#mist)"/>` : ""}
    <g filter="url(#stone)"><path d="${land(w, h, crag, top)}" fill="url(#rock)"/></g>
    <path d="${land(w, h, crag, top)}" fill="url(#side)"/>
    <g transform="translate(930 4)">
    <path d="M52 484V430L88 404L128 430V484Z" fill="url(#house)"/><path d="M46 434L88 400L134 434L128 438L88 410L52 438Z" fill="#${dusk ? "241d36" : "7a4a40"}"/><path d="M64 446h14v14h-14ZM98 446h14v14h-14Z" fill="#${dusk ? "ffc873" : "4d5a63"}"/>
    <path d="M-34 484L-23 236H23L34 484Z" fill="url(#tower)"/><path d="M-31 408L-28.600 356H28.600L31 408ZM-26.500 312L-24.400 266H24.400L26.500 312Z" fill="#${dusk ? "6d2f45" : "b8463c"}" opacity=".82"/><path d="M-34 484L-23 236H23L34 484Z" fill="url(#round)"/>
    <path d="M-33 236H33V228H-33Z" fill="#${c.dark}"/><path d="M-18 228V194H18V228Z" fill="#${lamp}"/><path d="M-18 228V194M-6 228V194M6 228V194M18 228V194M-32 228V214H32V228" stroke="#${iron}" stroke-width="2.400" fill="none"/><path d="M-23 194Q0 160 23 194Z" fill="#${iron}"/><path d="M0 178V160" stroke="#${iron}" stroke-width="3"/>
    <rect x="-5" y="330" width="9" height="15" rx="4" fill="#${dusk ? "ffcf87" : "4d5a63"}"/></g>
    ${dusk ? `<circle cx="930" cy="214" r="150" fill="url(#lamp)" opacity=".7"/>` : ""}
    <path d="${land(w, 545, tufts, (n, x) => (x < 0.7 ? 545 : top(crag[Math.round(x * 160)]!, x) + 12 - n * 14))}" fill="url(#grass)"/>`, dusk ? 0.42 : 0.24)
}

/** A mountain in the first light, and once more in the lake before it. */
function lake() {
  const w = 1200, h = 900, shore = 560
  const peak = heights(77, 200, 3, 7, true), wood = heights(5, 300, 70, 3, true)
  const top = (n: number, x: number) => shore - 40 - Math.max(0, 1 - Math.abs(x - 0.56) * 1.75) ** 1.15 * 330 - (n - 0.5) * 190 * (0.45 + 0.55 * Math.max(0, 1 - Math.abs(x - 0.5) * 1.6))
  const mountain = `<g filter="url(#snow)"><path d="${land(w, shore, peak, top)}" fill="url(#peak)"/></g><path d="${land(w, shore, peak, top)}" fill="url(#sunny)"/><path d="M0 ${shore - 190}h${w}v190H0z" fill="url(#haze)"/>
    <path d="${land(w, shore, heights(15, 160, 6, 6, true), (n, x) => shore - 10 - n * 120 * (0.35 + Math.abs(x - 0.5) * 1.3))}" fill="url(#hill)"/><path d="${land(w, shore, wood, (n, x) => shore - 2 - (n ** 2.2 * 52 + 14) * (0.35 + Math.abs(x - 0.46) * 1.7))}" fill="#16262c"/>`
  return paint(w, h, [
    fade("sky", "0:5b7fae 45:a9bdd2 78:f0cfb8 100:f7dcc0"), fade("peak", "0:ffffff 45:e8edf4 70:8c9bb0 100:5f7288"), fade("sunny", "0:ff9a63:.75 30:ffa66f:.42 52:ffb27d:0 70:2b4066:.34 100:1f3158:.6", 'x1="0" x2="1" y2=".25"'), fade("haze", "0:f3d6c4:0 100:ecd2c6:.72"), fade("hill", "0:3f5a68 100:7d8f96"), fade("deep", "0:16303c:.16 45:1a3442:.34 100:0a1c28:.8"),
    rough("snow", ".009 .014", 30, 205, 42, "ffe9d2 48618f", 14, 7), rough("water", ".004 .09", 2.4, 270, 60, "ffffff 5b7488", 8, 4), blur("soft", 10), `<filter id="still" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".003 .06" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.200 2.600"/></filter>`,
    clouds("cloud", "fff1e6", ".0018 .009", 1.62, 33), veil("high", w, shore, "0:ffffff:.9 80:ffffff:0"),
    `<g id="view"><path d="M0 0h${w}v${shore}H0z" fill="url(#sky)"/><g mask="url(#high)"><path d="M0 0h${w}v${shore}H0z" filter="url(#cloud)"/></g>${mountain}</g>`,
  ], `<use href="#view"/><g filter="url(#still)"><use href="#view" transform="matrix(1.05 0 0 -.74 -30 ${shore * 1.74})"/></g><path d="M0 ${shore}h${w}V${h}H0z" fill="url(#deep)" filter="url(#water)"/><path d="M0 ${shore - 5}h${w}v9H0z" fill="#e9dcd6" opacity=".45" filter="url(#soft)"/><path d="M0 ${shore}h${w}" stroke="#0e1c22" stroke-width="3" opacity=".7"/>`, 0.3)
}

/** Ranges behind ranges, with mist in the valleys. */
function ranges() {
  const w = 900, h = 1200, tones = "b7b9cc 9a9fba 7b83a5 5a658a 3b486b 212c49 0f1628".split(" ")
  return paint(w, h, [
    fade("sky", "0:7f8fb8 30:c9b3c0 52:f6cfae 70:fbe3c4"), glow("sun", "fff3d6", "0:1 7:1 10:.55 40:.2 100:0"), blur("soft", 16), clouds("cloud", "fff0e4", ".002 .012", 1.7, 12), veil("high", w, h, "0:ffffff:.8 45:ffffff:0"),
    ...tones.map((tone, i) => fade(`r${i}`, `0:${tone} 100:${i < 5 ? "ecc9b6" : tone}:${i < 5 ? 0.75 : 1}`)), rough("stone", ".012 .02", 9, 215, 48, "ffffff 6f7da6", 6, 6),
  ], `<path d="M0 0h${w}v${h}H0z" fill="url(#sky)"/><circle cx="560" cy="392" r="420" fill="url(#sun)"/><g mask="url(#high)"><path d="M0 0h${w}v${h}H0z" filter="url(#cloud)"/></g>
    ${tones.map((_, i) => { const y = 520 + i * 92; return `<g${i > 3 ? ' filter="url(#stone)"' : ""}><path d="${land(w, h, heights(50 + i * 7, 130, 2.5 + i * 0.5, 6, true), (n, x) => y + 40 - n * (150 + i * 12) + Math.sin(x * 3 + i * 2) * 30)}" fill="url(#r${i})"/></g>${i < 5 ? `<path d="M0 ${y + 40}h${w}v60H0z" fill="#fbdcc4" opacity="${0.34 - i * 0.05}" filter="url(#soft)"/>` : ""}` }).join("")}`, 0.3)
}

/** Dunes, late in the afternoon: every crest has a bright side and a dark one. */
function dunes() {
  const w = 1200, h = 800
  const dune = (id: number, y: number, tall: number, at: number, wide: number, bend: number) => {
    const crest = Array.from({ length: 41 }, (_, i) => { const x = i / 40, d = (x - at) / wide; return [x * w, y - tall * Math.exp(-d * d * (d < 0 ? 1 : 0.7)) - Math.sin(x * 5 + id) * 8] as const })
    const line = crest.map(([x, v]) => `${Math.round(x)} ${v.toFixed(1)}`).join(" ")
    const [px, py] = crest[Math.round(at * 40)]!
    const edge = `C${px + 40 * bend} ${py + tall * 0.55} ${px - 130 * bend} ${py + tall * 0.9} ${px + 60 * bend} ${h + 40}`
    return `<g filter="url(#sand)"><path d="M0 ${h}L${line} ${w} ${h}Z" fill="url(#l${id})"/></g><g filter="url(#edge)"><g filter="url(#shaded)"><path d="M${px} ${py}${edge}L${w} ${h}L${crest.filter(([x]) => x >= px).reverse().map(([x, v]) => `${Math.round(x)} ${v.toFixed(1)}`).join(" ")}Z" fill="url(#d${id})"/></g></g>`
  }
  return paint(w, h, [
    fade("sky", "0:3f669c 42:93abc0 74:edcfac 100:fbe0b6"), glow("sun", "fff0cf", "0:.9 20:.4 100:0"), blur("soft", 18),
    fade("l0", "0:e8b98a 100:d59b6a"), fade("l1", "0:eeb77c 100:c98550"), fade("l2", "0:f0ae6a 60:c97c42 100:8f4f28"), fade("l3", "0:e79c55 55:b0642f 100:5f2f1a"),
    fade("d0", "0:b88a78 100:c9a084"), fade("d1", "0:9a6454 100:b47a58"), fade("d2", "0:7a4438 60:8a4c34 100:6b3423"), fade("d3", "0:5a2c28 70:4c241d 100:30140f"),
    rough("sand", ".012 .075", 2.2, 245, 56, "fff6e8 b5713c", 17, 3), rough("shaded", ".012 .075", 1.6, 60, 60, "ffffff 8f5a52", 23, 3), blur("edge", .7), clouds("cloud", "fff4e6", ".0015 .012", 1.75, 8), veil("high", w, 420, "0:ffffff:.8 100:ffffff:0"),
  ], `<path d="M0 0h${w}v430H0z" fill="url(#sky)"/><circle cx="150" cy="300" r="460" fill="url(#sun)"/><g mask="url(#high)"><path d="M0 0h${w}v420H0z" filter="url(#cloud)"/></g>
    ${dune(0, 420, 70, 0.72, 0.2, 0.6)}<path d="M0 410h${w}v50H0z" fill="#f8dcb0" opacity=".5" filter="url(#soft)"/>${dune(1, 500, 130, 0.3, 0.24, 1)}${dune(2, 640, 230, 0.66, 0.26, 1.3)}${dune(3, 830, 210, 0.16, 0.34, 1.5)}`, 0.3)
}

/** Open water at night, a small boat and its light. */
function night() {
  const w = 1200, h = 800, sea = 430
  return paint(w, h, [
    fade("sky", "0:060b1a 55:12213d 100:2f4a66"), fade("sea", "0:3c5a72 12:1b3249 60:0a1729 100:040914"), glow("moon", "e9f0f6", "0:.5 12:.3 45:.1 100:0"), glow("lamp", "ffd08a"), blur("soft", 12), blur("near", 1.2),
    clouds("cloud", "4c6480", ".0018 .008", 1.6, 44), clouds("bright", "c9d6e2", ".002 .010", 2, 44), rough("water", ".006 .07", 6, 270, 50, "ffffff 16283f", 19, 5), `<filter id="face" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="2"/><feColorMatrix values="0 0 0 0 .55 0 0 0 0 .6 0 0 0 0 .68 1.6 0 0 0 -.62"/><feComposite in2="SourceAlpha" operator="in"/></filter>`,
    `<radialGradient id="near-moon" cx="760" cy="160" r="300" gradientUnits="userSpaceOnUse"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="round"><path d="M0 0h${w}v${sea}H0z" fill="url(#near-moon)"/></mask>`, veil("high", w, sea, "0:ffffff 70:ffffff:.6 100:ffffff:0"),
  ], `<path d="M0 0h${w}v${sea}H0z" fill="url(#sky)"/><g fill="#dfe8f2">${(() => { const roll = dice(3); return Array.from({ length: 90 }, () => `<circle cx="${Math.round(roll() * w)}" cy="${Math.round(roll() ** 1.4 * 330)}" r="${(0.5 + roll() ** 3 * 1.3).toFixed(1)}" opacity="${(0.25 + roll() * 0.6).toFixed(2)}"/>`).join("") })()}</g>
    <circle cx="760" cy="160" r="420" fill="url(#moon)"/><circle cx="760" cy="160" r="37" fill="#f4f1e6"/><circle cx="760" cy="160" r="37" filter="url(#face)" opacity=".55"/>
    <g mask="url(#high)"><path d="M0 0h${w}v${sea}H0z" filter="url(#cloud)" opacity=".75"/><g mask="url(#round)"><path d="M0 0h${w}v${sea}H0z" filter="url(#bright)" opacity=".8"/></g></g>
    <path d="${land(w, sea, heights(61, 90, 4, 6, true), (n, x) => sea + 6 - n * 80 * Math.max(0, 1 - x * 2.2))}" fill="#0b1626"/>
    <g filter="url(#water)"><path d="M0 ${sea}h${w}V${h}H0z" fill="url(#sea)"/>${glitter(8, 760, sea + 2, h, 190, "b9cad9", 800)}</g>${glitter(9, 760, sea + 2, h, 130, "f3f4ee", 260)}<path d="M0 ${sea - 8}h${w}v14H0z" fill="#6f8ea6" opacity=".35" filter="url(#soft)"/>
    <g transform="translate(330 512)"><circle cy="-34" r="120" fill="url(#lamp)" opacity=".55"/><path d="M-62 2Q-50 20-34 21H38Q56 18 66-4L40-1H-30Z" fill="#070d18"/><path d="M-10-1V-24H18L24-1ZM-14-26H22" fill="#0c1422" stroke="#0c1422" stroke-width="3"/><path d="M-5-19h9v9h-9zM8-19h8v9h-8z" fill="#ffc879"/><path d="M2-26V-66M2-60L48-6M2-60L-46 0" stroke="#0a111d" stroke-width="1.800"/><circle cx="2" cy="-66" r="3" fill="#ffe3b0"/><g filter="url(#near)">${glitter(14, 6, 26, 150, 46, "ffc06a", 90)}</g></g>`, 0.45)
}

/** Two pots on a table, for a shop. */
function pots() {
  const w = 1000, h = 1000, table = 690
  const bottle = "M384 780C322 772 300 712 300 640C300 540 372 500 392 430C402 392 396 352 392 316C390 300 398 296 432 296S474 300 472 316C468 352 462 392 472 430C492 500 564 540 564 640C564 712 542 772 480 780C450 784 414 784 384 780Z"
  const bowl = "M566 664C566 744 612 812 676 822C700 826 734 826 758 822C822 812 868 744 868 664Z"
  // Along the stem, so that every leaf grows out of it.
  const bend = (t: number, [a, b, c, d]: number[]) => (1 - t) ** 3 * a! + 3 * t * (1 - t) ** 2 * b! + 3 * t * t * (1 - t) * c! + t ** 3 * d!
  const stem = (t: number) => [bend(t, [432, 438, 474, 646]), bend(t, [330, 236, 140, 70])] as const
  const leaves = Array.from({ length: 13 }, (_, i) => { const t = 0.22 + (i / 12) * 0.78, [x, y] = stem(t), [u, v] = stem(t - 0.03), turn = (Math.atan2(y - v, x - u) * 180) / Math.PI + (i === 12 ? 0 : i % 2 ? 52 : -48); return `<path d="M0 0C14-20 52-24 74 0C52 20 14 18 0 0Z" transform="translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(turn)}) scale(${(1.05 - t * 0.45).toFixed(2)})" fill="url(#leaf${i % 2})"/>` }).join("")
  return paint(w, h, [
    fade("wall", "0:d9d1c4 55:cbc0b0 100:b5a997", 'x1="0" x2="1" y2=".6"'), fade("table", "0:c4ad8f 30:b3987a 100:80674e"), fade("clay", "0:f3eadb 24:e6d8c4 52:c3b097 78:86735e 92:6e5d4c 100:8d7a66", ""), fade("dark", "0:7d8a86 25:5f6d6a 60:36413f 88:1d2423 100:37403e", ""), fade("rim", "0:2a3230 100:4c5956"),
    fade("leaf0", "0:93a184 100:5d6d54"), fade("leaf1", "0:7b8b6e 100:46543f"), blur("soft", 26), blur("tight", 9), blur("wide", 60), rough("glaze", ".045 .05", 1.8, 225, 62, "ffffff 8a745c", 7, 4), rough("wood", ".003 .13", 3.4, 260, 58, "fffaf2 86603c", 31, 5),
    `<filter id="speck" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .22 0 0 0 0 .15 9 0 0 0 -6.100"/><feComposite in2="SourceAlpha" operator="in"/></filter><clipPath id="in"><path d="${bottle}"/></clipPath><clipPath id="in2"><path d="${bowl}"/></clipPath>`,
  ], `<path d="M0 0h${w}v${h}H0z" fill="url(#wall)"/><g filter="url(#wide)"><path d="M-60 60L520-80L760 520L160 660Z" fill="#fff6e6" opacity=".55"/><path d="M620 250Q900 210 1040 420V700H640Z" fill="#6d5c4a" opacity=".45"/></g>
    <g filter="url(#wood)"><path d="M0 ${table}h${w}V${h}H0z" fill="url(#table)"/></g><path d="M0 ${table - 8}h${w}v22H0z" fill="#5b4632" opacity=".5" filter="url(#tight)"/>
    <g filter="url(#soft)" fill="#3a2a1c"><path d="M400 768Q640 742 940 800Q820 850 520 812Z" opacity=".62"/><path d="M640 818Q900 800 1050 850Q900 890 690 850Z" opacity=".6"/></g><g filter="url(#tight)" fill="#24180e"><ellipse cx="440" cy="780" rx="84" ry="11" opacity=".75"/><ellipse cx="722" cy="822" rx="70" ry="10" opacity=".75"/></g>
    <path d="M432 330C438 236 474 140 646 70" fill="none" stroke="#5a4a38" stroke-width="5" stroke-linecap="round"/>${leaves}
    <g filter="url(#glaze)"><path d="${bottle}" fill="url(#clay)"/></g><path d="${bottle}" filter="url(#speck)" opacity=".6"/><g clip-path="url(#in)"><path d="M280 730Q430 772 586 720V820H280Z" fill="#6c5038" opacity=".5" filter="url(#soft)"/><path d="M352 560Q330 640 356 720" stroke="#fffaf0" stroke-width="22" fill="none" opacity=".6" filter="url(#tight)"/><path d="M404 316Q414 390 402 440" stroke="#fffaf0" stroke-width="9" fill="none" opacity=".6" filter="url(#tight)"/></g><ellipse cx="432" cy="302" rx="39" ry="8" fill="#5d4b3a"/><path d="M393 302a39 8 0 0 0 78 0" fill="none" stroke="#f7efe2" stroke-width="3" opacity=".8"/>
    <g filter="url(#glaze)"><path d="${bowl}" fill="url(#dark)"/></g><g clip-path="url(#in2)"><path d="M604 690Q612 750 648 790" stroke="#dfe9e4" stroke-width="16" fill="none" opacity=".5" filter="url(#tight)"/></g><ellipse cx="717" cy="664" rx="151" ry="25" fill="#77837f"/><ellipse cx="717" cy="666" rx="143" ry="21" fill="url(#rim)"/><path d="M574 666a143 21 0 0 0 286 0" fill="none" stroke="#a9b6b1" stroke-width="2" opacity=".6"/>`, 0.26)
}

/** Every painter runs once; the same picture is often shown in several places. */
const once = (make: () => string) => { let made: string | undefined; return () => (made ??= make()) }
export const pictures = { dusk: once(() => lighthouse(true)), noon: once(() => lighthouse(false)), lake: once(lake), ranges: once(ranges), dunes: once(dunes), night: once(night), pots: once(pots) }
type Painting = keyof typeof pictures
export const sizes: Record<Painting, [number, number]> = { dusk: [1200, 800], noon: [1200, 800], lake: [1200, 900], ranges: [900, 1200], dunes: [1200, 800], night: [1200, 800], pots: [1000, 1000] }

/** The colours of each from top to bottom, to keep its place until it is painted. */
const tints: Record<Painting, string> = { dusk: "1b2444 ec9a62 171c38", noon: "3f7fb4 cadfe6 143f5a", lake: "5b7fae e8cfc6 2c4a5a", ranges: "7f8fb8 ecc9b6 0f1628", dunes: "3f669c f3cfa2 6b3423", night: "060b1a 2f4a66 040914", pots: "d9d1c4 cbc0b0 80674e" }
const undercoat = (name: Painting) => {
  const [w, h] = sizes[name], [top, middle, bottom] = tints[name].split(" ")
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${fade("a", `0:${top} 55:${middle} 100:${bottom}`)}</defs><path d="M0 0h${w}v${h}H0z" fill="url(#a)"/></svg>`)}`
}

type Size = "small" | "large"
const dry = new Map<string, string>(), watching = new Set<() => void>()
let bench: Promise<unknown> = Promise.resolve()
/** Paints onto a canvas, once. A browser would work through all the filters again each time the drawing moves. */
async function bake(name: Painting, size: Size) {
  if (dry.has(name + size)) return
  const drawing = new Image(), canvas = document.createElement("canvas"), [w, h] = sizes[name], scale = size === "small" ? 420 / w : 1.5
  drawing.src = pictures[name]()
  await drawing.decode()
  Object.assign(canvas, { width: Math.round(w * scale), height: Math.round(h * scale) })
  canvas.getContext("2d")!.drawImage(drawing, 0, 0, canvas.width, canvas.height)
  const photo = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.93))
  if (!photo) return
  dry.set(name + size, URL.createObjectURL(photo))
  watching.forEach((tell) => tell())
}
const watch = (tell: () => void) => { watching.add(tell); return () => void watching.delete(tell) }

/** Gives the addresses of some pictures. They are painted one after the other, and only the ones asked for. */
export function usePaintings(names: Painting[], size: Size) {
  React.useSyncExternalStore(watch, () => dry.size, () => 0)
  const wanted = names.join()
  React.useEffect(() => {
    if (wanted) for (const name of wanted.split(",") as Painting[]) bench = bench.then(() => bake(name, size)).catch(() => {})
  }, [wanted, size])
  return (name: Painting) => (size === "large" ? dry.get(`${name}large`) : undefined) ?? dry.get(`${name}small`) ?? undercoat(name)
}
