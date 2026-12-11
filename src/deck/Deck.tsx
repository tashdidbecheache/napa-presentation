// @ts-nocheck
/*
 * TEAM NAPA, "My Co-worker Is an AI": the presentation app.
 * Ported from the single-file deck. The slide content is typed in ../data/slides.ts;
 * this file holds the screens, the motion and the navigation.
 */
import React from "react";
import { gsap } from "gsap";
import { sections } from "../data/slides";

/* Content: generated from slides.ts (typed source). */
const SECTIONS = sections;

const h = React.createElement;
const { useState, useEffect, useRef, useCallback, useLayoutEffect } = React;
const W = 1600, H = 900;
const shown = SECTIONS.filter(s => !s.hidden);
const backup = SECTIONS.filter(s => s.hidden);
const ALL = shown; /* backup Q&A screen removed */
const fmt = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const starts = []; { let c = 0; for (const s of shown) { starts.push(c); c += s.seconds; } }
const THEME = {}; { let k = 0; ALL.forEach(s => { if (s.id === "team") { THEME[s.id] = "s-dark"; return; } THEME[s.id] = (s.id === "cover" || s.id === "checkpoints") ? (k++, "s-dark") : k++ % 2 ? "s-dark" : "s-blue"; /* title page on deep black; the rest keep their order */ }); }
const BRUSH = { cover: 1, close: 1, thanks: 1 };
const STEPS = { shift: 3, "cases-bd": 4 }; /* screens that reveal one item per down-arrow press */
const STACK = { shift: 1 };
const STEP0 = { shift: 1 }; /* the first circle comes in by itself, so the page is never empty */ /* leaving these screens plays the stack transition */

const ICONS = {
  zap: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  alert: "M12 3 2 21h20L12 3zm0 6v6m0 3v.01",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.3-4.3",
  scale: "M12 3v18M5 21h14M3 7h18M6 7l-3 7a3 3 0 0 0 6 0L6 7zm12 0-3 7a3 3 0 0 0 6 0l-3-7z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 13h8M8 17h6",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm18 2-10 7L2 6",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  check: "M20 6 9 17l-5-5",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"
};
const Icon = ({ n }) => h("div", { className: "ico" }, h("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, h("path", { d: ICONS[n] || ICONS.check })));

/* Apple-style typing title */
/* Title reveal: the full text is laid out from the first frame (so a two-line title is two lines from the start),
   then revealed with one of four effects, blur, mouse scale, wipe or slide. */
const RV_FX = ["blur", "wipe", "slide", "mouse"]; /* cycled in screen order */
function Typed({ text, active, tag = "h2", fx }) {
  let hsh = 0; for (const c of text) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0;
  const at = ALL.findIndex(s => s.title === text);
  const kind = fx || RV_FX[(at >= 0 ? at : hsh) % RV_FX.length];
  let w = 0;
  const lines = text.split("\n");
  return h(tag, { "aria-label": text.replace(/\n/g, " "), className: "rv rv-" + kind + (active ? " rv-on" : "") },
    lines.map((l, k) => h(React.Fragment, { key: k }, k ? h("br") : null,
      h("span", { className: "tline tl" + k }, l.split(" ").map((wd, j) => h(React.Fragment, { key: j }, j ? " " : null,
        h("span", { className: "rw", style: { "--w": w++ } }, h("span", { className: "rwi" }, wd))))))),
    kind === "mouse" ? h("span", { className: "rv-box", "aria-hidden": true },
      h("i", { className: "rv-h tl" }), h("i", { className: "rv-h tr" }), h("i", { className: "rv-h bl" }), h("i", { className: "rv-h br" }),
      h("svg", { className: "rv-cur", viewBox: "0 0 24 24" }, h("path", { d: "M4 2.5v17.2l4.9-4.6 3.1 7.1 3.1-1.4-3.1-6.9h6.8z", fill: "#E7FE25", stroke: "#161616", strokeWidth: 1.4, strokeLinejoin: "round" }))) : null);
}

/* Count-up for figures like "75%", "13" */
function Count({ value, active, delay = 0 }) {
  const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const [v, setV] = useState(m ? +m[2] : 0);
  useEffect(() => {
    if (!m) return;
    const target = +m[2];
    if (!active || matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    setV(0); let raf, t0;
    const to = setTimeout(() => {
      const tick = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1200); const e = 1 - Math.pow(1 - p, 3); setV(target * e); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(to); cancelAnimationFrame(raf); };
  }, [active, value]);
  if (!m) return value;
  const dec = (m[2].split(".")[1] || "").length;
  return m[1] + v.toFixed(dec) + m[3];
}

const Head = ({ s, active, big }) => h(React.Fragment, null,
  h("p", { className: "eb a", style: { "--i": 0 } }, s.eyebrow),
  h(Typed, { text: s.title, active, tag: big ? "h1" : "h2" }),
  s.subtitle ? h("p", { className: "sub a", style: { "--i": 2 } }, s.subtitle) : null);
const Foot = ({ t, i = 8 }) => t ? h("p", { className: "foot a", style: { "--i": i } }, t) : null;

/* cover: AI tools wired to everyday apps, behind the title. Brand marks: Simple Icons (CC0) and LobeHub icons (MIT). */
const CV_ICONS = {"chatgpt": {"name": "ChatGPT", "paths": [["M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z", "#0D0D0D"]]}, "gemini": {"name": "Gemini", "paths": [["M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81", "url(#cvGem)"]]}, "claude": {"name": "Claude", "paths": [["m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z", "#D97757"]]}, "perplexity": {"name": "Perplexity", "paths": [["M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z", "#1F8A9B"]]}, "grok": {"name": "Grok", "paths": [["M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815", "#0D0D0D"]]}, "discord": {"name": "Discord", "paths": [["M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z", "#5865F2"]]}, "slack": {"name": "Slack", "paths": [["M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z", "#E01E5A"], ["M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z", "#36C5F0"], ["M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312z", "#2EB67D"], ["M15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z", "#ECB22E"]]}, "jira": {"name": "Jira", "paths": [["M11.571 11.513H0a5.218 5.218 0 0 0 5.232 5.215h2.13v2.057A5.215 5.215 0 0 0 12.575 24V12.518a1.005 1.005 0 0 0-1.005-1.005zm5.723-5.756H5.736a5.215 5.215 0 0 0 5.215 5.214h2.129v2.058a5.218 5.218 0 0 0 5.215 5.214V6.758a1.001 1.001 0 0 0-1.001-1.001zM23.013 0H11.455a5.215 5.215 0 0 0 5.215 5.215h2.129v2.057A5.215 5.215 0 0 0 24 12.483V1.005A1.001 1.001 0 0 0 23.013 0Z", "#0052CC"]]}, "whatsapp": {"name": "WhatsApp", "paths": [["M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "#25D366"]]}, "facebook": {"name": "Facebook", "paths": [["M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z", "#0866FF"]]}};
/* app-icon style: brand colour fills the tile, the mark sits on it in white */
const CV_BG = { chatgpt: "#0D0D0D", gemini: "#FFFFFF", claude: "#D97757", perplexity: "#20808D", grok: "#0D0D0D",
  discord: "#5865F2", slack: "#4A154B", jira: "#0052CC", whatsapp: "#25D366", facebook: "#0866FF" };
const CV_AI = ["chatgpt", "gemini", "claude", "perplexity", "grok"];
const CV_APPS = ["discord", "slack", "jira", "whatsapp", "facebook"];
const CV_POS = [[60, 170], [60, 310], [60, 450], [60, 590], [60, 730]]; /* straight columns at the edges keep the middle open */
const CV_LINKS = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]; /* one AI tool to one app, connected pair by pair */
/* square (orthogonal) routing, nested so no two lines cross: out of the AI tile, around the top or bottom edge, into the app tile */
const cvRound = (pts, r) => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y), rr = Math.min(r, l1 / 2, l2 / 2);
    d += ` L${x - (x - px) / l1 * rr} ${y - (y - py) / l1 * rr} Q${x} ${y} ${x + (nx - x) / l2 * rr} ${y + (ny - y) / l2 * rr}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return d + ` L${lx} ${ly}`;
};
const CV_ROUTES = CV_LINKS.map(([a, b], k) => {
  const y1 = CV_POS[a][1], y2 = CV_POS[b][1], up = k <= 2, i = up ? k : 4 - k; /* outer lines belong to the outer tiles */
  const xl = 124 + i * 24, xr = 1600 - xl, lane = up ? 26 + i * 24 : 874 - i * 24;
  return cvRound([[100, y1], [xl, y1], [xl, lane], [xr, lane], [xr, y2], [1500, y2]], 20);
});
const cvPath = (a, b, k) => CV_ROUTES[k];
function CoverNet() {
  const tile = (id, x, y, i) => {
    const ic = CV_ICONS[id];
    return h("div", { key: id, className: "net-node", style: { left: x - 38, top: y - 38, "--d": (0.3 + (i % 5) * 0.75 + (i >= 5 ? 1.25 : 0)) + "s" } },
      h("span", { className: "net-tile", style: { background: CV_BG[id] } },
        h("svg", { viewBox: "0 0 24 24", width: id === "gemini" ? 48 : 40, height: id === "gemini" ? 48 : 40, "aria-hidden": true },
          id === "gemini" ? h("defs", null,
            h("radialGradient", { id: "gmR", cx: .5, cy: 0, r: .62 }, h("stop", { offset: .3, stopColor: "#F0443A" }), h("stop", { offset: 1, stopColor: "#F0443A", stopOpacity: 0 })),
            h("radialGradient", { id: "gmY", cx: 0, cy: .5, r: .62 }, h("stop", { offset: .3, stopColor: "#FBBC04" }), h("stop", { offset: 1, stopColor: "#FBBC04", stopOpacity: 0 })),
            h("radialGradient", { id: "gmG", cx: .5, cy: 1, r: .62 }, h("stop", { offset: .3, stopColor: "#1FA65A" }), h("stop", { offset: 1, stopColor: "#1FA65A", stopOpacity: 0 }))) : null,
          id === "gemini"
            ? ["#3186FF", "url(#gmR)", "url(#gmY)", "url(#gmG)"].map((c, j) => h("path", { key: j, d: ic.paths[0][0], fill: c }))
            : ic.paths.map(([p], j) => h("path", { key: j, d: p, fill: "#FDFDFD" })))),
      h("span", { className: "net-name" }, ic.name));
  };
  return h("div", { className: "net", "aria-hidden": true },
    h("svg", { className: "net-svg", viewBox: "0 0 1600 900", width: 1600, height: 900 },
      CV_LINKS.map(([a, b], k) => {
        const d = cvPath(a, b, k);
        return h("g", { key: k, style: { "--d": (0.3 + k * 0.75 + 0.2) + "s" } },
          h("path", { id: "cvl" + k, className: "net-line", d, pathLength: 1 }),
          h("circle", { className: "net-pulse", r: 4.5 },
            h("animateMotion", { dur: (9 + (k % 4) * 1.2) + "s", begin: (-k * 1.7) + "s", repeatCount: "indefinite", keyPoints: k % 2 ? "1;0" : "0;1", keyTimes: "0;1", calcMode: "linear" },
              h("mpath", { href: "#cvl" + k }))));
      })),
    CV_AI.map((id, i) => tile(id, CV_POS[i][0], CV_POS[i][1], i)),
    CV_APPS.map((id, i) => tile(id, 1600 - CV_POS[i][0], CV_POS[i][1], i + 5)));
}

/* Glass Card — SmoothUI (smoothui.dev, via 21st.dev): frosted body, refractive rim, chromatic edge,
   pointer-tracked specular highlight and top sweep. Ported from motion/react to plain React + CSS transitions. */
let GC_N = 0;
function GlassCard({ className, children, radius = 26, rim = 12, blur = 11, refraction = 24 }) {
  const ref = useRef(null);
  const [fid] = useState(() => "gc-refract-" + (++GC_N));
  const [displace, setDisplace] = useState(false);
  useEffect(() => { const p = "url(#" + fid + ") blur(2px)"; setDisplace(!!(window.CSS && (CSS.supports("backdrop-filter", p) || CSS.supports("-webkit-backdrop-filter", p)))); }, []);
  const move = e => {
    const el = ref.current; if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect(), k = r.width / el.offsetWidth, x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, w = el.offsetWidth, hh = el.offsetHeight;
    el.style.setProperty("--sx", (x - w * 0.3) + "px"); el.style.setProperty("--sy", (y - hh * 0.28) + "px");
    el.style.setProperty("--wx", (x - w / 2) + "px"); el.style.setProperty("--rx", ((x / w - 0.5) * 6) + "px"); el.style.setProperty("--ry", ((y / hh - 0.5) * 6) + "px");
    el.classList.add("gc-hov");
  };
  const leave = () => { const el = ref.current; if (!el) return; ["--sx", "--sy", "--wx", "--rx", "--ry"].forEach(v => el.style.setProperty(v, "0px")); el.classList.remove("gc-hov"); };
  const rimBlur = Math.max(1, Math.round(blur * 0.12)), rimF = "blur(" + rimBlur + "px) saturate(172%) brightness(1.07)", bodyF = "blur(" + blur + "px) saturate(160%) brightness(1.02)";
  const rimBack = displace && refraction > 0 ? "url(#" + fid + ") " + rimF : rimF;
  return h("div", { ref, className: "gc " + (className || ""), style: { borderRadius: radius, "--rim": rim + "px" }, onPointerMove: move, onPointerLeave: leave },
    displace ? h("svg", { className: "gc-defs", "aria-hidden": true, focusable: "false" }, h("defs", null, h("filter", { id: fid },
      h("feTurbulence", { baseFrequency: "0.016 0.024", numOctaves: 2, result: "noise", seed: 7, type: "fractalNoise" }),
      h("feGaussianBlur", { in: "noise", result: "soft", stdDeviation: 1.4 }),
      h("feDisplacementMap", { in: "SourceGraphic", in2: "soft", scale: refraction, xChannelSelector: "R", yChannelSelector: "G" })))) : null,
    h("div", { className: "gc-body", style: { inset: rim, borderRadius: Math.max(radius - rim, 6), backdropFilter: bodyF, WebkitBackdropFilter: bodyF }, "aria-hidden": true }),
    h("div", { className: "gc-rim gc-ring", style: { backdropFilter: rimBack, WebkitBackdropFilter: rimBack }, "aria-hidden": true }),
    h("div", { className: "gc-light", "aria-hidden": true },
      h("div", { className: "gc-chroma gc-ring" }), h("div", { className: "gc-spec" }), h("div", { className: "gc-sweep" }), h("div", { className: "gc-shade" })),
    h("div", { className: "gc-edge", "aria-hidden": true }),
    h("div", { className: "gc-content", style: { padding: Math.max(20, rim + 10) } }, children));
}

/* Six risks on a circuit board: PCB traces with solder vias and a travelling pulse run from each risk node
   into the central squircle hub. Geometry follows the reference (1000 x 520), scaled to the stage. No glow. */
const RC_ICONS = {"hallucination": ["M128,24a96.11,96.11,0,0,0-96,96v96a8,8,0,0,0,13.07,6.19l24.26-19.85L93.6,222.19a8,8,0,0,0,10.13,0L128,202.34l24.27,19.85a8,8,0,0,0,10.13,0l24.27-19.85,24.26,19.85A8,8,0,0,0,224,216V120A96.11,96.11,0,0,0,128,24ZM100,128a12,12,0,1,1,12-12A12,12,0,0,1,100,128Zm56,0a12,12,0,1,1,12-12A12,12,0,0,1,156,128Z"], "privacy": ["M208,80H96V56a32,32,0,0,1,32-32c15.37,0,29.2,11,32.16,25.59a8,8,0,0,0,15.68-3.18C171.32,24.15,151.2,8,128,8A48.05,48.05,0,0,0,80,56V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80Zm-72,78.63V184a8,8,0,0,1-16,0V158.63a24,24,0,1,1,16,0Z"], "deepfake": ["M198.13,202.85A8,8,0,0,1,192,216H24a8,8,0,0,1-6.12-13.15c14.94-17.78,33.52-30.41,54.17-37.17a68,68,0,1,1,71.9,0C164.6,172.44,183.18,185.07,198.13,202.85ZM196.86,61.39a8,8,0,0,0-4.22,10.5,92.26,92.26,0,0,1,0,72.22,8,8,0,1,0,14.72,6.29,108.36,108.36,0,0,0,0-84.8A8,8,0,0,0,196.86,61.39Zm39.85-8.54a8,8,0,1,0-14.7,6.3,124.43,124.43,0,0,1,0,97.7,8,8,0,1,0,14.7,6.3,140.34,140.34,0,0,0,0-110.3Z"], "touch": ["M230.33,141.06a24.34,24.34,0,0,0-18.61-4.77C230.5,117.33,240,98.48,240,80c0-26.47-21.29-48-47.46-48A47.58,47.58,0,0,0,156,48.75,47.58,47.58,0,0,0,119.46,32C93.29,32,72,53.53,72,80c0,11,3.24,21.69,10.06,33a31.87,31.87,0,0,0-14.75,8.4L44.69,144H16A16,16,0,0,0,0,160v40a16,16,0,0,0,16,16H120a7.93,7.93,0,0,0,1.94-.24l64-16a6.94,6.94,0,0,0,1.19-.4L226,182.82l.44-.2a24.6,24.6,0,0,0,3.93-41.56Zm-10.9,27.15-38,16.18L119,200H56V155.31l22.63-22.62A15.86,15.86,0,0,1,89.94,128H140a12,12,0,0,1,0,24H112a8,8,0,0,0,0,16h32a8.32,8.32,0,0,0,1.79-.2l67-15.41.31-.08a8.6,8.6,0,0,1,6.3,15.9Z"], "overtrust": ["M96.68,57.87a4,4,0,0,1,2.08-6.6A130.13,130.13,0,0,1,128,48c34.88,0,66.57,13.26,91.66,38.35,18.83,18.83,27.3,37.62,27.65,38.41a8,8,0,0,1,0,6.5c-.35.79-8.82,19.57-27.65,38.4q-4.28,4.26-8.79,8.07a4,4,0,0,1-5.55-.36ZM213.92,210.62a8,8,0,1,1-11.84,10.76L180,197.13A127.21,127.21,0,0,1,128,208c-34.88,0-66.57-13.26-91.66-38.34C17.51,150.83,9,132.05,8.69,131.26a8,8,0,0,1,0-6.5C9,124,17.51,105.18,36.34,86.35a135,135,0,0,1,25-19.78L42.08,45.38A8,8,0,1,1,53.92,34.62Zm-65.49-48.25-52.69-58a40,40,0,0,0,52.69,58Z"], "cultural": ["M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM62.29,186.47l2.52-1.65A16,16,0,0,0,72,171.53l.21-36.23L93.17,104a3.62,3.62,0,0,0,.32.22l19.67,12.87a15.94,15.94,0,0,0,11.35,2.77L156,115.59a16,16,0,0,0,10-5.41l22.17-25.76A16,16,0,0,0,192,74V67.67A87.87,87.87,0,0,1,211.77,155l-16.14-14.76a16,16,0,0,0-16.93-3l-30.46,12.65a16.08,16.08,0,0,0-9.68,12.45l-2.39,16.19a16,16,0,0,0,11.77,17.81L169.4,202l2.36,2.37A87.88,87.88,0,0,1,62.29,186.47Z"], "hub": ["M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"]};
const RC_F = (x, y) => [800 + (x - 500) * 1.1, 300 + (y - 260) * 1.4];
const RC_PTS = s => s.trim().split(/\s*L\s*|\s*M\s*/).filter(Boolean).map(p => RC_F(...p.split(/\s+/).map(Number)));
const RC_D = pts => "M " + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L ");
/* slot: path in reference units; card index; side */
const RC_SLOTS = [
  { card: 1, ic: "privacy", side: "l", path: "M 180 130 L 300 130 L 370 200 L 415 200 L 445 230", dur: 2.8, begin: 0 },
  { card: 0, ic: "hallucination", side: "l", path: "M 120 260 L 260 260 L 290 290 L 370 290 L 400 260 L 445 260", dur: 3.2, begin: 0.5 },
  { card: 5, ic: "cultural", side: "l", path: "M 200 390 L 310 390 L 370 330 L 415 330 L 445 290", dur: 3.0, begin: 1.0 },
  { card: 2, ic: "deepfake", side: "r", path: "M 820 130 L 700 130 L 630 200 L 585 200 L 555 230", dur: 2.7, begin: 0.2 },
  { card: 3, ic: "touch", side: "r", path: "M 880 260 L 740 260 L 710 290 L 630 290 L 600 260 L 555 260", dur: 3.4, begin: 0.8 },
  { card: 4, ic: "overtrust", side: "r", path: "M 800 390 L 690 390 L 630 330 L 585 330 L 555 290", dur: 3.1, begin: 1.4 }
];
const RC_VIAS = [[300,130],[370,200],[415,200],[260,260],[290,290],[370,290],[400,260],[310,390],[370,330],[415,330],[700,130],[630,200],[585,200],[740,260],[710,290],[630,290],[600,260],[690,390],[630,330],[585,330]].map(p => RC_F(...p));
const rcIcon = (k, cls) => h("svg", { className: cls, viewBox: "0 0 256 256", "aria-hidden": true }, RC_ICONS[k].map((d, j) => h("path", { key: j, d, fill: "currentColor" })));
function RiskCircuit({ s, on }) {
  const [act, setAct] = useState(null), [tilt, setTilt] = useState([0, 0]);
  const slots = RC_SLOTS.map((sl, i) => { const pts = RC_PTS(sl.path); return Object.assign({}, sl, { i, pts, d: RC_D(pts), c: s.cards[sl.card] }); });
  return h("div", { className: "rc" },
    h("svg", { className: "rc-svg", viewBox: "0 0 1600 600", width: 1600, height: 600, "aria-hidden": true },
      h("g", null, RC_VIAS.map((v, k) => h("g", { key: k, className: "rc-via", style: { "--d": (0.6 + k * 0.03) + "s" } },
        h("circle", { cx: v[0], cy: v[1], r: 5, fill: "#012E25", stroke: "rgba(253,253,253,.18)", strokeWidth: 1.5 }),
        h("circle", { cx: v[0], cy: v[1], r: 2, fill: "#E7FE25", fillOpacity: 0.75 })))),
      slots.map(sl => {
        const hot = act === sl.i, dur = (hot ? 1.6 : sl.dur) + "s";
        return h("g", { key: sl.i, style: { "--d": (0.45 + sl.i * 0.12) + "s" } },
          h("path", { d: sl.d, className: "rc-groove" }),
          h("path", { d: sl.d, className: "rc-track" + (hot ? " hot" : ""), pathLength: 1 }),
          h("path", { d: sl.d, className: "rc-pulse" + (hot ? " hot" : "") },
            h("animate", { attributeName: "stroke-dashoffset", values: "325;0", dur, begin: sl.begin + "s", repeatCount: "indefinite" })),
          h("circle", { r: hot ? 4 : 3, className: "rc-head" }, h("animateMotion", { path: sl.d, dur, begin: sl.begin + "s", repeatCount: "indefinite" })));
      }),
      [258, 300, 342].map((y, k) => [h("rect", { key: "l" + k, x: 734, y: y - 3, width: 6, height: 6, rx: 1, className: "rc-pin" }), h("rect", { key: "r" + k, x: 860, y: y - 3, width: 6, height: 6, rx: 1, className: "rc-pin" })])),
    slots.map(sl => {
      const [x, y] = sl.pts[0], warn = sl.c.tone === "warn";
      return h("div", { key: sl.i, className: "rc-node " + sl.side + (warn ? " warn" : "") + (act === sl.i ? " hot" : ""), style: { left: x, top: y, "--d": (0.25 + sl.i * 0.12) + "s" },
          onPointerEnter: () => setAct(sl.i), onPointerLeave: () => setAct(null) },
        h("div", { className: "rc-dot" }, rcIcon(sl.ic, "rc-ico")),
        h("div", { className: "rc-txt" },
          h("span", { className: "rc-tag" }, sl.c.tag), h("h3", null, sl.c.title), h("p", null, sl.c.body)));
    }),
    h("div", { className: "rc-hub", style: { left: 800, top: 300 } },
      h("div", { className: "rc-sq", style: { transform: "rotateX(" + tilt[0] + "deg) rotateY(" + tilt[1] + "deg)" },
          onPointerMove: e => { const r = e.currentTarget.getBoundingClientRect(); setTilt([((e.clientY - r.top) / r.height - 0.5) * -20, ((e.clientX - r.left) / r.width - 0.5) * 24]); },
          onPointerLeave: () => setTilt([0, 0]) },
        h("span", { className: "rc-hl" }), rcIcon("hub", "rc-hub-ico"))),
    h("div", { className: "rc-hub-l" }, h("b", null, "One AI-written message"), h("span", null, "six ways it can break")));
}

/* Meghna Digital in three Peak Chart cards: the headline counts up, the full sentence sits at the bottom */
const SC_PEAKS = [
  { title: "Staff using AI every day", value: 118, valueSuffix: "", caption: "118 of 120 staff use AI every day and draft in minutes", updatedText: "Meghna Digital · 120 staff",
    data: [6, 14, 22, 37, 52, 70, 86, 99, 108, 114, 118], trend: "up", accent: "#2E9C80", formatValue: v => Math.round(v) + " staff" },
  { title: "AI email that went wrong", value: 1, valueSuffix: "", caption: "1 AI email sent Padma Garments the wrong go-live date and licence count", updatedText: "To Padma Garments",
    data: [0.1, 0.12, 0.1, 0.15, 0.2, 1, 0.3, 0.15, 0.12], trend: "none", accent: "#E7FE25", formatValue: () => "1 wrong email" },
  { title: "Cloned voice call", value: 1, valueSuffix: "", caption: "1 cloned voice, a fake “MD”, asked Finance for Tk 8,50,000", updatedText: "WhatsApp call to Finance",
    data: [0.1, 0.1, 0.14, 0.1, 0.12, 0.18, 0.4, 1, 0.5], trend: "none", accent: "#9A9A9A", formatValue: () => "Tk 8,50,000 asked" }
];

/* scenario card icons, flat filled (Phosphor Fill, MIT) */
const SC_FILL = [["M64.12,147.8a4,4,0,0,1-4,4.2H16a8,8,0,0,1-7.8-6.17,8.35,8.35,0,0,1,1.62-6.93A67.79,67.79,0,0,1,37,117.51a40,40,0,1,1,66.46-35.8,3.94,3.94,0,0,1-2.27,4.18A64.08,64.08,0,0,0,64,144C64,145.28,64,146.54,64.12,147.8Zm182-8.91A67.76,67.76,0,0,0,219,117.51a40,40,0,1,0-66.46-35.8,3.94,3.94,0,0,0,2.27,4.18A64.08,64.08,0,0,1,192,144c0,1.28,0,2.54-.12,3.8a4,4,0,0,0,4,4.2H240a8,8,0,0,0,7.8-6.17A8.33,8.33,0,0,0,246.17,138.89Zm-89,43.18a48,48,0,1,0-58.37,0A72.13,72.13,0,0,0,65.07,212,8,8,0,0,0,72,224H184a8,8,0,0,0,6.93-12A72.15,72.15,0,0,0,157.19,182.07Z"], ["M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"], ["M144.27,45.93a8,8,0,0,1,9.8-5.66,86.22,86.22,0,0,1,61.66,61.66,8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,208,112a8,8,0,0,1-7.73-5.93,70.35,70.35,0,0,0-50.33-50.34A8,8,0,0,1,144.27,45.93Zm-2.33,41.8c13.79,3.68,22.65,12.55,26.33,26.34A8,8,0,0,0,176,120a8.23,8.23,0,0,0,2.07-.27,8,8,0,0,0,5.66-9.8c-5.12-19.16-18.5-32.54-37.66-37.66a8,8,0,1,0-4.13,15.46Zm72.43,78.73-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L126.87,168c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L89.54,41.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,24,88c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,214.37,166.46Z"]];
/* scenario card icons (Lucide, ISC): staff, email, phone call */
const SC_ICONS = [
  [h("path", { key: 1, d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }), h("circle", { key: 2, cx: 9, cy: 7, r: 4 }), h("path", { key: 3, d: "M22 21v-2a4 4 0 0 0-3-3.87" }), h("path", { key: 4, d: "M16 3.13a4 4 0 0 1 0 7.75" })],
  [h("rect", { key: 1, x: 2, y: 4, width: 20, height: 16, rx: 2 }), h("path", { key: 2, d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" })],
  [h("path", { key: 1, d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" }), h("path", { key: 2, d: "M14.05 2a9 9 0 0 1 8 7.94" }), h("path", { key: 3, d: "M14.05 6A5 5 0 0 1 18 10" })]
];
/* Phosphor Icons, Fill weight (MIT) */
const CP2_ICONS = {"user": ["M230.93,220a8,8,0,0,1-6.93,4H32a8,8,0,0,1-6.92-12c15.23-26.33,38.7-45.21,66.09-54.16a72,72,0,1,1,73.66,0c27.39,8.95,50.86,27.83,66.09,54.16A8,8,0,0,1,230.93,220Z"], "sparkle": ["M208,144a15.78,15.78,0,0,1-10.42,14.94L146,178l-19,51.62a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88L78,110l19-51.62a15.92,15.92,0,0,1,29.88,0L146,110l51.62,19A15.78,15.78,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Zm88,32h-8V72a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16h8v8a8,8,0,0,0,16,0V96h8a8,8,0,0,0,0-16Z"], "envelope-simple": ["M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-8,144H40V74.19l82.59,75.71a8,8,0,0,0,10.82,0L216,74.19V192Z"], "shield-check": ["M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm-34.32,69.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"], "paper-plane-tilt": ["M231.4,44.34s0,.1,0,.15l-58.2,191.94a15.88,15.88,0,0,1-14,11.51q-.69.06-1.38.06a15.86,15.86,0,0,1-14.42-9.15L107,164.15a4,4,0,0,1,.77-4.58l57.92-57.92a8,8,0,0,0-11.31-11.31L96.43,148.26a4,4,0,0,1-4.58.77L17.08,112.64a16,16,0,0,1,2.49-29.8l191.94-58.2.15,0A16,16,0,0,1,231.4,44.34Z"], "user-circle": ["M172,120a44,44,0,1,1-44-44A44.05,44.05,0,0,1,172,120Zm60,8A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88.09,88.09,0,0,0-91.47-87.93C77.43,41.89,39.87,81.12,40,128.25a87.65,87.65,0,0,0,22.24,58.16A79.71,79.71,0,0,1,84,165.1a4,4,0,0,1,4.83.32,59.83,59.83,0,0,0,78.28,0,4,4,0,0,1,4.83-.32,79.71,79.71,0,0,1,21.79,21.31A87.62,87.62,0,0,0,216,128Z"], "magnifying-glass": ["M168,112a56,56,0,1,1-56-56A56,56,0,0,1,168,112Zm61.66,117.66a8,8,0,0,1-11.32,0l-50.06-50.07a88,88,0,1,1,11.32-11.31l50.06,50.06A8,8,0,0,1,229.66,229.66ZM112,184a72,72,0,1,0-72-72A72.08,72.08,0,0,0,112,184Z"], "fingerprint": ["M126.42,24C70.73,24.85,25.21,70.09,24,125.81a103.53,103.53,0,0,0,13.52,53.54,4,4,0,0,0,7.1-.3,119.35,119.35,0,0,0,11.37-51A71.77,71.77,0,0,1,83,71.83a8,8,0,1,1,9.86,12.61A55.82,55.82,0,0,0,72,128.07a135.28,135.28,0,0,1-18.45,68.35,4,4,0,0,0,.61,4.85c2,2,4.09,4,6.25,5.82a4,4,0,0,0,6-1A151.18,151.18,0,0,0,85,158.49a8,8,0,1,1,15.68,3.19,167.33,167.33,0,0,1-21.07,53.64,4,4,0,0,0,1.6,5.63c2.47,1.25,5,2.41,7.57,3.47a4,4,0,0,0,5-1.61A183,183,0,0,0,120,128.28a8.16,8.16,0,0,1,7.44-8.21,8,8,0,0,1,8.56,8,198.94,198.94,0,0,1-25.21,97.16,4,4,0,0,0,2.95,5.92q4.55.63,9.21.86a4,4,0,0,0,3.67-2.1A214.88,214.88,0,0,0,152,128.8c.05-13.25-10.3-24.49-23.54-24.74A24,24,0,0,0,104,128a8.1,8.1,0,0,1-7.29,8,8,8,0,0,1-8.71-8,40,40,0,0,1,40.42-40c22,.23,39.68,19.17,39.57,41.16a231.37,231.37,0,0,1-20.52,94.57,4,4,0,0,0,4.62,5.51,103.49,103.49,0,0,0,10.26-3,4,4,0,0,0,2.35-2.22,243.76,243.76,0,0,0,11.48-34,8,8,0,1,1,15.5,4q-1.12,4.37-2.4,8.7a4,4,0,0,0,6.46,4.17A104,104,0,0,0,126.42,24ZM198,161.08a8,8,0,0,1-7.92,7,8.39,8.39,0,0,1-1-.06,8,8,0,0,1-6.95-8.93,252.57,252.57,0,0,0,1.92-31,56.08,56.08,0,0,0-56-56,56.78,56.78,0,0,0-7,.43,8,8,0,0,1-2-15.89,72.1,72.1,0,0,1,81,71.49A266.93,266.93,0,0,1,198,161.08Z"], "chat-circle-dots": ["M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24ZM84,140a12,12,0,1,1,12-12A12,12,0,0,1,84,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,172,140Z"]};
const R = {
  cover: (s, on) => h(React.Fragment, null,
    h(CoverNet),
    h("div", { className: "cv-logos a", style: { "--i": 0 } },
      h("img", { className: "cv-diu", src: "diu-wordmark.png", alt: "Daffodil International University", height: 96 }),
      h("span", { className: "cv-div", "aria-hidden": true }),
      h("img", { className: "cv-ie", src: "ie-logo.png", alt: "Department of Innovation & Entrepreneurship", height: 104 })),
    h(Typed, { text: "My Co-worker\nIs an AI", active: on, tag: "h1", fx: "mouse" }),
    h("p", { className: "sub a", style: { "--i": 3, maxWidth: 900 } }, s.subtitle),
    h("div", { className: "cv-sub a", style: { "--i": 5 } },
      h("span", { className: "cv-k" }, "Submitted to"),
      h("b", null, "Nazran Kabir"),
      h("span", { className: "cv-dot" }),
      h("span", null, "Business Communication · Topic 10 · Section 33 (A)"))),

  cards: (s, on) => h(React.Fragment, null, h(Head, { s, active: on }),
    h("div", { className: "cards c" + s.columns }, s.cards.map((c, i) => h("div", { key: i, className: "card a " + (c.tone === "highlight" ? "hl" : c.tone === "warn" ? "warn" : ""), style: { "--i": i + 2 } },
      c.icon ? h(Icon, { n: c.icon }) : null,
      c.tag ? h("span", { className: "pill pp " + (c.tone === "warn" ? "warn" : "plain"), style: { alignSelf: "flex-start", "--i": i + 4 } }, c.tag) : null,
      c.figure ? h("p", { className: "fig zm", style: { "--i": i * 3 + 3 } }, c.figure) : null,
      h("h3", null, c.title), h("p", { className: "body" }, c.body)))),
    h(Foot, { t: s.footer, i: s.cards.length + 4 })),

  flow: (s, on) => h(React.Fragment, null, h(Head, { s, active: on }),
    h("div", { className: "flows" }, s.flows.map((f, r) => h("div", { key: r },
      h("p", { className: "flab a", style: { "--i": r * 5 + 2 } }, f.label),
      h("div", { className: "frow" }, f.nodes.map((n, i) => h(React.Fragment, { key: i },
        i ? h("div", { className: "arrow a", style: { "--i": r * 5 + i + 2 } }) : null,
        h("div", { className: "node a" + (n.checkpoint ? " ck" : ""), style: { "--i": r * 5 + i + 3 }, "aria-label": n.checkpoint ? "Human checkpoint" : undefined },
          h("h3", null, n.label), h("p", { className: "ns" }, n.sub), n.noise ? h("p", { className: "nz" }, n.noise) : null))))))),
    h(Foot, { t: s.footer, i: 12 })),

  stats: (s, on) => h(React.Fragment, null, h(Head, { s, active: on }),
    h("div", { className: "stats" }, s.stats.map((x, i) => h("div", { key: i, className: "stat a" + (x.tone === "warn" ? " warn" : ""), style: { "--i": i + 2 } },
      h("p", { className: "n" + (x.tone === "warn" ? " zm" : ""), style: { "--i": i + 8 } }, h(Count, { value: x.value, active: on, delay: 400 + i * 250 })),
      h("p", { className: "l" }, x.label)))),
    s.source ? h("p", { className: "src a", style: { "--i": 7 } }, "Source: " + s.source) : null,
    h(Foot, { t: s.footer, i: 8 })),

  table: (s, on) => h(React.Fragment, null, h(Head, { s, active: on }),
    h("table", { className: "tbl" + (s.hidden ? " qa" : "") },
      h("thead", null, h("tr", null, s.columns.map((c, i) => h("th", { key: i }, c)))),
      h("tbody", null, s.rows.map((r, i) => h("tr", { key: i, className: "a", style: { "--i": i + 2 } }, r.map((c, j) => h("td", { key: j },
        j === 1 && !s.hidden ? h("span", { className: "ans " + (/Don/.test(c) ? "warn" : /Yes|Always/.test(c) ? "yes" : "") }, c) : c)))))),
    h(Foot, { t: s.footer, i: s.rows.length + 3 })),

  steps: (s, on) => s.steps.length <= 4
    ? h(React.Fragment, null, h(Head, { s, active: on }),
        h("div", { className: "tiles" }, s.steps.map((x, i) => h("div", { key: i, className: "tile a" + (x.tone === "warn" ? " warn" : ""), style: { "--i": i + 2 } },
          h("span", { className: "big pp", style: { "--i": i * 2 + 3, "--r": [-4, 3, -3, 4][i] + "deg" } }, x.title), h("p", { className: "d" }, x.body)))),
        h(Foot, { t: s.footer, i: 8 }))
    : h(React.Fragment, null, h(Head, { s, active: on }),
        h("div", { className: "list" }, s.steps.map((x, i) => {
          const last = i === s.steps.length - 1 && x.tone === "highlight";
          return h("div", { key: i, className: "step " + (last ? "hl drag" : "a"), style: { "--i": i + 2 } },
            h("span", { className: "k" }, i + 1), h("div", null, h("p", { className: "t" }, x.title), h("p", { className: "d" }, x.body)));
        }),
        h("svg", { className: "cursor", viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d: "M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.5-7.5L4 18z", fill: "#161616", stroke: "#E7FE25", strokeWidth: 1.4, strokeLinejoin: "round" }))),
        h(Foot, { t: s.footer, i: 8 })),

  versus: (s, on) => h(React.Fragment, null, h(Head, { s, active: on }),
    h("div", { className: "vs" }, [s.left, s.right].map((c, k) => h("div", { key: k, className: "col a " + (k ? "hu" : "ai"), style: { "--i": k * 3 + 2 } },
      h("span", { className: "pill " + (k ? "" : "warn"), style: { alignSelf: "flex-start" } }, c.label),
      h("p", { className: "subj" }, "Subject: " + c.subject),
      c.lines.map((l, i) => h("p", { key: i, className: "ln" + (i === 0 ? " k" : "") }, l)),
      h("p", { className: "sig" }, c.signature),
      h("div", { className: "pills" }, c.verdicts.map((v, i) => h("span", { key: i, className: "pill pp " + (k ? "" : "warn"), style: { "--i": k * 6 + i + 6 } }, (k ? "✓ " : "✗ ") + v)))))),
    h(Foot, { t: s.footer, i: 10 })),

  scene: (s, on) => h(Scene, { s, on }),

  statement: (s, on) => h(React.Fragment, null,
    h("p", { className: "eb a" }, s.eyebrow),
    h(Typed, { text: "AI drafts.\nA human owns.", active: on, tag: "h1" }),
    h("p", { className: "sub a", style: { "--i": 4 } }, s.subtitle),
    h("div", { className: "chips" }, s.chips.map((c, i) => h("span", { key: i, className: "chip pp", style: { "--i": i + 10, "--r": (i ? 3 : -3) + "deg" } }, c)))),

  closing: (s, on) => h(React.Fragment, null,
    h("p", { className: "eb a" }, s.eyebrow),
    h(Typed, { text: s.title, active: on, tag: "h1" }))
};

/* ── Custom infographic screens (one design per screen) ── */
const T = (s, on, text) => h(React.Fragment, null,
  h(Typed, { text: text || s.title, active: on }),
  s.subtitle && !text ? h("p", { className: "sub a", style: { "--i": 2 } }, s.subtitle) : null);
const BigIcon = ({ n, size = 64 }) => h("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, h("path", { d: ICONS[n] || ICONS.check }));
const Cursor = ({ style }) => h("svg", { className: "cursor", style, viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d: "M4 2l15 9-6.5 1.5L16 20l-3 1.5-3.5-7.5L4 18z", fill: "#161616", stroke: "#E7FE25", strokeWidth: 1.4, strokeLinejoin: "round" }));

function Timer({ on, total }) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) { setT(0); return; } const t0 = Date.now(); const id = setInterval(() => setT((Date.now() - t0) / 1000), 250); return () => clearInterval(id); }, [on]);
  return t;
}

/* a sine wave the full width of the screen that crosses the line at every timeline dot */
const TL_WAVE = (() => { let d = ""; for (let x = 0; x <= 4208; x += 8) { const y = 60 + 26 * Math.sin(2 * Math.PI * (x - 1400 - 176) / 704); d += (x ? "L" : "M") + x + "," + y.toFixed(1); } return d; })();
/* illustrated profile faces for the chat screen (Open Peeps) */
const CHAT_AV = ["data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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", "data:image/png;base64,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"];
const C = {
  /* a walking crowd of staff (after Skiper 39 "Crowd Canvas" / Open Peeps): two of them carry the incidents */
  scenario: (s, on) => h(React.Fragment, null, T(s, on),
    h("div", { className: "sc-snacks" }, SC_PEAKS.map((c, i) => h("div", { key: i, className: "sc-snack k" + i, style: { "--i": i } },
      h("span", { className: "sn-ic" }, h("svg", { viewBox: "0 0 256 256", "aria-hidden": true }, h("path", { d: CP2_ICONS[["user", "envelope-simple", "fingerprint"][i]][0], fill: "currentColor" }))),
      h("div", { className: "sn-tx" },
        h("b", { className: "sn-t" }, c.title),
        h("span", { className: "sn-d" }, c.caption)),
      h("span", { className: "sn-n" }, c.value)))),
    h(Crowd, { on })),

  /* pipeline of orbs on a track */
  checkpoints: (s, on) => {
    /* the communication process from the subheading, with the two human checkpoints placed in it (icons: Phosphor Fill, MIT) */
    const N = [
      { l: "Sender", ic: "user" },
      { l: "Encoding", ic: "sparkle", ai: true, noise: "AI writes here" },
      { l: "Message", ic: "envelope-simple" },
      { l: "Human checkpoint", ic: "shield-check", ck: "Verify the content", p: "2.25s" },
      { l: "Channel", ic: "paper-plane-tilt" },
      { l: "Receiver", ic: "user-circle" },
      { l: "Decoding", ic: "magnifying-glass", noise: "Fake voice lands here" },
      { l: "Human checkpoint", ic: "fingerprint", ck: "Verify the identity", p: "4.25s" },
      { l: "Feedback", ic: "chat-circle-dots" }
    ];
    return h(React.Fragment, null, T(Object.assign({}, s, { subtitle: "AI now sits inside encoding, so a person checks twice: before sending and before acting." }), on),
      h("div", { className: "cp2" },
        h("div", { className: "cp2-line" }, h("span", { className: "cp2-run" })),
        h("svg", { className: "cp2-one", viewBox: "0 0 24 24", "aria-hidden": true },
          h("path", { d: "M4 2.5v17.2l4.9-4.6 3.1 7.1 3.1-1.4-3.1-6.9h6.8z", fill: "var(--cplime)", stroke: "#013F32", strokeWidth: 1.4, strokeLinejoin: "round" })),
        N.map((x, i) => h("div", { key: i, className: "cp2-col", style: { "--d": (0.35 + i * 0.12) + "s" } },
          h("div", { className: "cp2-top" }, x.noise ? h("span", { className: "cp2-noise" }, x.noise) : null),
          h("div", { className: "cp2-orbw", style: x.ck ? { "--p": x.p } : null },
            h("div", { className: "cp2-orb" + (x.ck ? " ck" : "") + (x.ai ? " ai" : "") },
              h("svg", { viewBox: "0 0 256 256", "aria-hidden": true }, (CP2_ICONS[x.ic] || []).map((d, j) => h("path", { key: j, d, fill: "currentColor" }))))),
          h("h3", { className: "cp2-l" }, x.l),
          x.ck ? h("span", { className: "cp2-ck", style: { "--p": x.p } }, x.ck) : null))));
  },

  /* overlapping circles sized by value */
  shift: (s, on, step = 0) => {
    /* one circle per down-arrow press: the pointer moves to its spot and clicks, then the circle pops in */
    const ds = s.stats.map(x => Math.round(430 * Math.sqrt(parseFloat(x.value) / 100)));
    const cx = ds.map((d, i) => ds.slice(0, i).reduce((a, b) => a + b - 56, 0) + d / 2), tot = ds.reduce((a, b) => a + b, 0) - 56 * (ds.length - 1);
    const k = Math.min(step, ds.length), tgt = k ? cx[k - 1] - tot / 2 : 0;
    return h(React.Fragment, null, T(s, on),
    h("div", { className: "bubs bsteps" },
      s.stats.map((x, i) => {
        const d = ds[i], shown = i < step;
        return h("div", { key: i, className: "bc" + (x.tone === "warn" ? " warn" : "") + (shown ? " in" : ""), style: { width: d, height: d, marginLeft: i ? -56 : 0, zIndex: 5 - i } },
          h("p", { className: "bn", style: { fontSize: Math.round(d * 0.25) } }, h(Count, { value: x.value, active: on && shown, delay: 650 })), h("p", { className: "bl" }, x.label));
      }),
      h("svg", { key: "ptr" + k, className: "bs-ptr" + (k ? " go" : ""), viewBox: "0 0 24 24", "aria-hidden": true, style: { "--x": tgt + "px" } },
        h("path", { d: "M4 2.5v17.2l4.9-4.6 3.1 7.1 3.1-1.4-3.1-6.9h6.8z", fill: "#FDFDFD", stroke: "#161616", strokeWidth: 1.4, strokeLinejoin: "round" }))),
    h("p", { className: "src a", style: { "--i": 7 } }, "Circle area = share of people · Source: " + s.source),
    h(Foot, { t: s.footer, i: 8 }));
  },

  /* hub and spoke */
  /* circuit board: six risks wired into one AI-written message (after "Flash" hub and circuit traces, 21st.dev) */
  risks: (s, on) => h(React.Fragment, null, T(s, on), h(RiskCircuit, { s, on })),

  /* chat thread */
  local: (s, on) => {
    const B = [
      { side: "l", who: "Junior officer", tag: "“Sir culture”", bub: "“Sir has ordered it, who am I to question?”", cap: "Juniors rarely question the MD. A cloned MD voice exploits exactly that." },
      { side: "r", who: "“MD” on WhatsApp", tag: "WhatsApp & Imo approvals", voice: true, cap: "Real approvals happen in voice notes, the easiest thing to fake." },
      { side: "l", who: "Account executive", tag: "Banglish prompts", bub: "client ke bolo delivery next week hobe, polite kore", typed: true, cap: "AI guesses the missing date, and guesses wrong." },
      { side: "r", who: "HR officer", tag: "PDPO 2025", bub: "Can I paste the client’s contract into a free AI tool?", cap: "Not any more: personal data needs consent (approved 9 Oct 2025)." }];
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "chat" }, B.map((b, i) => h("div", { key: i, className: "cm " + b.side + " a", style: { "--i": i * 3 + 2 } },
        h("div", { className: "cm-head" }, h("b", { className: "cm-who" }, b.who), h("span", { className: "pill" }, b.tag)),
        h("div", { className: "cm-row" },
        h("img", { className: "cm-av", src: CHAT_AV[i], alt: b.who }),
        b.voice
          ? h("div", { className: "bub voice", "aria-label": "Voice note" },
              h("svg", { viewBox: "0 0 24 24", width: 30, height: 30, "aria-hidden": true }, h("path", { d: "M7 4l13 8-13 8z", fill: "currentColor" })),
              h("span", { className: "wave" }, Array.from({ length: 26 }, (_, k) => h("i", { key: k, style: { height: (8 + ((k * 37) % 30)) + "px", "--k": k } }))),
              null)
          : h("div", { className: "bub" }, b.typed ? h(Typed, { text: b.bub, active: on, tag: "span", fx: "blur" }) : b.bub)),
        h("p", { className: "cap" }, b.cap)))));
  },

  /* bento grid */
  "cases-bd": (s, on, step = 0) => {
    const [mp, cid, imo] = s.cards;
    /* a swarm of named mouse pointers drags each block in from the left, right or bottom (never the top) */
    const ptr = (name, x, y, dir) => h("span", { className: "drg-ptr " + dir, style: { left: x, top: y } },
      h("svg", { viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d: "M4 2.5v17.2l4.9-4.6 3.1 7.1 3.1-1.4-3.1-6.9h6.8z", fill: "#FDFDFD", stroke: "#161616", strokeWidth: 1.4, strokeLinejoin: "round" })),
      h("b", null, name));
    return h("div", { className: "bd-cam" + (step === 1 ? " zoom" : "") }, T(s, on),
      h("div", { className: "bento" },
        h("div", { className: "bt b-big drg gl", style: { "--d": "0.3s" } }, ptr("Sifat", "62%", "18%", "gl"), h("span", { className: "yolo" + (step === 1 ? " on" : "") }, h("b", null, "voice_clone 0.97")),
          h("span", { className: "pill" }, cid.tag),
          h("p", { className: "bfig zm", style: { "--i": 5 } }, cid.figure),
          h("h3", null, "frozen in 13 bank accounts"),
          h("p", { className: "bd" }, cid.body)),
        h("div", { className: "bt b-wide drg gr", style: { "--d": "0.65s" } }, ptr("Tashdid", "78%", "70%", "gr"), h("span", { className: "yolo" + (step === 2 ? " on" : "") }, h("b", null, "fake_loan_call 0.94")),
          h("div", { className: "bw-h" }, h("span", { className: "pill dk" }, mp.tag), h("h3", null, "Urgent “loan” requests from three MPs’ numbers")),
          h("div", { className: "bars" }, [50000, 30000, 25000].map((v, i) => h("div", { key: i, className: "brow" },
            h("span", { className: "bl2" }, "MP " + (i + 1)),
            h("div", { className: "btrack" }, h("div", { className: "bfill", style: { width: (v / 50000 * 100) + "%", "--i": i } })),
            h("span", { className: "bv" }, "Tk " + v.toLocaleString("en-IN"))))),
          h("p", { className: "bd" }, mp.body)),
        h("div", { className: "bt b-lime drg gb", style: { "--d": "1s" } }, ptr("Jubair", "70%", "30%", "gb"), h("span", { className: "yolo" + (step === 3 ? " on" : "") }, h("b", null, "fake_voice_note 0.91")),
          h("span", { className: "pill dk" }, imo.tag), h("p", { className: "bfig" }, imo.figure), h("p", { className: "bd" }, imo.body)),
        h("div", { className: "bt b-eq drg gbr", style: { "--d": "1.3s" } }, ptr("Usha", "82%", "70%", "gbr"), h("span", { className: "yolo" + (step === 4 ? " on" : "") }, h("b", null, "fraud_pattern 0.99")),
          h("div", { className: "eq" }, ["Familiar voice", "+", "Urgency", "+", "Fast channel", "=", "Money gone"].map((t, i) =>
            h("span", { key: i, className: (/^[+=]$/.test(t) ? "op" : "tk" + (i === 6 ? " end" : "")) + " pp", style: { "--i": i + 8 } }, t))),
          h("p", { className: "bd" }, "Defence: call back on a number you already know."))));
  },

  /* timeline */
  /* the apology email as two Gmail-style messages, same size, side by side */
  critique: (s, on) => {
    const M = [
      { c: s.left, ai: true, from: "Meghna Digital Team", addr: "info@meghnadigital.com", av: "M", time: "9:02 AM" },
      { c: s.right, ai: false, from: "Nusrat Jahan", addr: "nusrat@meghnadigital.com", av: "N", time: "9:40 AM" }];
    const ic = d => h("svg", { viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d, fill: "currentColor" }));
    /* [[words]] are marked: vague words on the AI draft, the fixes on our version */
    const mk = str => str.split(/\[\[|\]\]/).map((p, j) => j % 2 ? h("mark", { key: j }, p) : p);
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "gm-row" }, M.map((m, k) => h("div", { key: k, className: "gm a" + (m.ai ? " ai" : " hu"), style: { "--i": k * 2 + 2 } },
        h("div", { className: "gm-bar" },
          h("span", { className: "gm-l" }, h("span", { className: "gm-lab" }, m.c.label), h("span", { className: "gm-inbox" }, "Inbox")),
          h("span", { className: "gm-tools" },
            ic("M20 6h-8l-2-2H4v16h16V6zm-2 6h-4v4h-4v-4H6l6-6 6 6z"),
            ic("M6 19c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"),
            ic("M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"))),
        h("h3", { className: "gm-subj" }, m.c.subject),
        h("div", { className: "gm-from" },
          h("span", { className: "gm-av" }, m.av),
          h("div", { className: "gm-who" }, h("b", null, m.from), h("span", null, "<" + m.addr + ">"), h("small", null, "to Mr. Karim" + (m.ai ? "" : ", cc MD"))),
          h("span", { className: "gm-time" }, m.time)),
        h("div", { className: "gm-body" }, m.c.lines.map((l, i) => h("p", { key: i, className: i === 0 ? "gm-hi" : "" }, mk(l))), h("p", { className: "gm-sig" }, mk(m.c.signature))),
        h("div", { className: "gm-verd" }, m.c.verdicts.map((v, i) => h("span", { key: i, className: "pp", style: { "--i": k * 6 + i + 6 } }, (m.ai ? "✗ " : "✓ ") + v)))))),
      h(Foot, { t: s.footer, i: 10 }));
  },

  "cases-world": (s, on) => {
    const ord = [3, 1, 0, 2], yrs = ["2023", "Feb 2024", "May 2024", "Oct 2025"];
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "tl" },
        h("svg", { className: "tl-wave", viewBox: "0 0 4208 120", "aria-hidden": true }, h("path", { d: TL_WAVE, pathLength: 1 })),
        ord.map((ci, k) => {
          const c = s.cards[ci];
          return h("div", { key: k, className: "tl-i " + (k % 2 ? "dn" : "up") + (ci === 1 ? " key" : ""), style: { left: (12.5 + k * 25) + "%" } },
            h("span", { className: "tl-dot pp", style: { "--i": k * 2 + 3 } }),
            h("div", { className: "tl-c a", style: { "--i": k * 2 + 4 } },
              h("p", { className: "tfig" }, c.figure),
              h("h3", null, c.title.replace(/ · \d{4}$/, ""), h("span", { className: "tl-when" }, " · " + yrs[k])),
              h("p", { className: "bd" }, c.body)));
        })));
  },

  /* staircase of risk */
  disclose: (s, on) => {
    const order = [0, 4, 1, 2, 3], ws = [20, 38, 58, 78, 100];
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "stair" },
        order.map((ri, k) => {
          const r = s.rows[ri];
          return h("div", { key: k, className: "sr a", style: { "--i": k + 2 } },
            h("div", { className: "sl" }, h("b", null, r[0]), h("span", null, r[2])),
            h("div", { className: "strack" }, h("div", { className: "sbar" + (k === 4 ? " last" : ""), style: { width: ws[k] + "%", "--i": k } }, r[1])));
        }),
        h("div", { className: "saxis a", style: { "--i": 8 } }, h("span", null, "Low risk to the reader"), h("span", { className: "sarr" }), h("span", null, "High risk"))),
      h(Foot, { t: s.footer, i: 9 }));
  },

  /* collaborator cursors (after "Overprint swarm"): five teammates drag the steps in, a sixth draws the road with the pen */
  actions: (s, on) => {
    const xs = [150, 427, 704, 981, 1258], ys = [70, 170, 70, 170, 120];
    const from = [[-460, 30, -7], [460, 50, 5], [-460, 20, -4], [460, 40, 6], [460, 10, -5]]; /* left and right only, never from the top */
    const crew = [["Sifat", "#FDFDFD", "#013F32"], ["Tashdid", "#0B6E57", "#FDFDFD"], ["Jubair", "#E7FE25", "#013F32"], ["Usha", "#FDFDFD", "#013F32"], ["Muntaha", "#0B6E57", "#FDFDFD"]];
    const pen = ["Akib", "#E7FE25", "#013F32"];
    const d = "M" + xs[0] + " " + ys[0] + xs.slice(1).map((x, i) => " C " + (xs[i] + 140) + " " + ys[i] + ", " + (x - 140) + " " + ys[i + 1] + ", " + x + " " + ys[i + 1]).join("");
    const arrow = h("svg", { className: "cg cg-arrow", width: 22, height: 22, viewBox: "0 0 22 22" }, h("path", { d: "M1.6 1.6v15.6l4.3-4.1 3.1 6.6 2.9-1.3-3-6.5h6.1z", fill: "var(--c)", stroke: "#161616", strokeWidth: 1.5, strokeLinejoin: "round" }));
    const grab = h("svg", { className: "cg cg-grab", width: 24, height: 24, viewBox: "0 0 24 24" }, h("path", { d: "M12 1.5l3.2 3.6h-2.1v5.8h5.8V8.8l3.6 3.2-3.6 3.2v-2.1h-5.8v5.8h2.1L12 22.5l-3.2-3.6h2.1v-5.8H5.1v2.1L1.5 12l3.6-3.2v2.1h5.8V5.1H8.8z", fill: "var(--c)", stroke: "#161616", strokeWidth: 1.3, strokeLinejoin: "round" }));
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "road" },
        h("svg", { className: "road-s", viewBox: "0 0 1408 240", width: 1408, height: 240, "aria-hidden": true },
          h("defs", null, h("mask", { id: "roadmask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 1408, height: 240 },
            h("path", { d, className: "road-m", pathLength: 1 }))),
          h("path", { d, className: "road-p", mask: "url(#roadmask)" })),
        s.steps.map((x, i) => {
          const v = { "--d": (i * 380 + 200) + "ms", "--fx": from[i][0] + "px", "--fy": from[i][1] + "px", "--r": from[i][2] + "deg", "--ex": (from[i][0] * 0.55) + "px", "--ey": (from[i][1] * 0.55) + "px" };
          return h(React.Fragment, { key: i },
            h("div", { className: "rs" + (i === 4 ? " hl" : ""), style: Object.assign({ left: xs[i] - 130 }, v) },
              h("div", { className: "rn-wrap", style: { marginTop: ys[i] - 52 } }, h("div", { className: "rn" }, i + 1)),
              h("div", { className: "rt" }, h("h3", null, x.title), h("p", null, x.body))),
            h("div", { className: "hand", "aria-hidden": true, style: Object.assign({ left: xs[i] + 18, top: ys[i] - 34, "--c": crew[i][1], "--ct": crew[i][2] }, v) },
              h("div", { className: "hg" }, arrow, grab, h("span", { className: "htag" }, crew[i][0]))));
        }),
        h("div", { className: "hand pen", "aria-hidden": true, style: { offsetPath: "path('" + d + "')", "--c": pen[1], "--ct": pen[2] } },
          h("div", { className: "hg" },
            h("svg", { className: "cg cg-pen", width: 22, height: 22, viewBox: "0 0 22 22" },
              h("path", { d: "M1.5 20.5l3.2-9.4 8.6-8.6 6.2 6.2-8.6 8.6z", fill: "var(--c)", stroke: "#161616", strokeWidth: 1.5, strokeLinejoin: "round" }),
              h("circle", { cx: 8.2, cy: 13.8, r: 1.6, fill: "#fff" }), h("path", { d: "M1.5 20.5l5.6-5.6", stroke: "#fff", strokeWidth: 1.2 })),
            h("span", { className: "htag" }, pen[0])))));
  },

  /* fanned paper documents */
  docs: (s, on) => {
    /* three documents, one idea each: who it is for, what it is, the one line that matters */
    const D = [
      { kind: "Policy", to: "For all staff", title: "Responsible AI Guideline", key: h("p", { className: "dkey" }, "AI drafts. A human owns."), from: "Rules 1 & 3" },
      { kind: "Email", to: "For Mr. Karim, Padma Garments", title: "Apology and correction", key: h("div", { className: "stab" }, [["Go-live", "5 Dec", "15 Dec"], ["Licences", "50", "30"]].map((r, k) => h("div", { key: k, className: "strow" }, h("span", null, r[0]), h("s", null, r[1]), h("b", null, r[2])))), from: "Rule 4" },
      { kind: "Notice", to: "For all staff, with a Bangla summary", title: "Fake voice warning", key: h("div", { className: "schips" }, ["Stop", "Call back", "Check", "Report"].map((c, k) => h("span", { key: k }, c))), from: "Rule 2" }];
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "fan docs-clean" }, D.map((x, i) => h("div", { key: i, className: "fan-i" },
        h("div", { className: "sheet pp", style: { "--i": i * 2 + 2, "--r": "0deg" } },
          h("div", { className: "sh" }, h("span", null, "MEGHNA DIGITAL"), h("span", null, x.kind)),
          h("div", { className: "sb" },
            h("p", { className: "sref" }, x.to),
            h("h3", null, x.title),
            x.key)),
        h("p", { className: "fan-cap a", style: { "--i": i + 7 } }, "From " + x.from)))));
  },

  /* incoming-call phone with the four steps around it */
  notice: (s, on) => {
    const st = s.steps;
    const side = (arr, off, cls) => h("div", { className: "ns-col " + cls }, arr.map((x, i) => h("div", { key: i, className: "nstep a", style: { "--i": off + i + 4 } },
      h("span", { className: "big pp" + (x.tone === "warn" ? " warn" : ""), style: { "--i": off + i + 6, "--r": ((off + i) % 2 ? 3 : -3) + "deg" } }, x.title),
      h("p", null, x.body))));
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "ph-row" },
        side(st.slice(0, 2), 0, "lft"),
        h(PhoneCall, null),
        side(st.slice(2), 2, "rgt")),
      h(Foot, { t: s.footer, i: 10 }));
  },

  /* verification funnel */
  "ai-use": (s, on) => {
    const F = [["13", "key prompts logged", "across ChatGPT, Claude, Gemini and Perplexity"], ["11", "claims checked", "each against a news site or official source"], ["10", "confirmed", "made it into our report"], ["1", "AI-invented case removed", "a Bangladeshi case that didn’t exist"]];
    return h(React.Fragment, null, T(s, on),
      h("div", { className: "fun" }, F.map((f, i) => h("div", { key: i, className: "fl a" + (i === 3 ? " end" : ""), style: { "--i": i + 2, width: (1100 - i * 150) + "px" } },
        h("p", { className: "fn" }, h(Count, { value: f[0], active: on, delay: 300 + i * 250 })),
        h("div", { className: "ft" }, h("b", null, f[1]), h("span", null, f[2]))))),
      h("div", { className: "asks" }, h("span", { className: "asks-l a", style: { "--i": 7 } }, "We asked deeper:"),
        ["“Why?”", "“Argue against yourself”", "“How would this work in Bangladesh?”", "“What would a senior manager criticise?”"].map((t, i) =>
          h("span", { key: i, className: "ask pp", style: { "--i": i + 8, "--r": [-3, 2, -2, 3][i] + "deg" } }, t))));
  },

  /* meeting table seating plan */
  "live-scene": (s, on) => h(MeetingTable, { s, on })
};

function MeetingTable({ s, on }) {
  const t = Timer({ on });
  const seats = [
    { who: "Tashdid", role: "Chair · MD", x: 90, y: 275, c: "chair" },
    { who: "Akib", role: "For AI", x: 450, y: 55 }, { who: "Sifat", role: "For AI", x: 790, y: 55 },
    { who: "Muntaha", role: "Against", x: 450, y: 470, c: "ag" }, { who: "Usha", role: "Against", x: 790, y: 470, c: "ag" },
    { who: "Jubair", role: "Finance officer", x: 1150, y: 275, c: "fin" }];
  let acc = 0;
  return h(React.Fragment, null, T(s, on, s.title),
    h("div", { className: "room" },
      h("div", { className: "tbl-oval pp", style: { "--i": 2 } },
        h("span", null, "On the table"), h("p", null, s.motion), h("i", null, s.subtitle)),
      seats.map((x, i) => h("div", { key: i, className: "seat " + (x.c || ""), style: { left: x.x - 80, top: x.y - 60 } },
        h("div", { className: "seat-c pp", style: { "--i": i + 4 } }, x.who),
        h("span", { className: "seat-r a", style: { "--i": i + 6 } }, x.role)))),
    h("div", { className: "run a", style: { "--i": 11 } }, s.runOrder.map((r, i) => {
      const a = acc; acc += r.seconds;
      const st = t >= acc ? "done" : t >= a ? "now" : "";
      return h(React.Fragment, { key: i }, i ? h("span", { className: "ar" }, "→") : null, h("span", { className: "st " + st }, r.step + " · " + fmt(r.seconds)));
    }), h("span", { className: "st tm" + (t > 180 ? " over" : ""), style: { marginLeft: 10 } }, fmt(t) + " / 3:00")));
}

/* WhatsApp in-call screen, modelled on WhatsApp iOS (via Mobbin) */
const PI = {
  min: "M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7",
  addp: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm10-3v6m3-3h-6",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  video: "M23 7l-7 5 7 5V7zM1 5h15v14H1z",
  spk: "M11 5 6 9H2v6h4l5 4V5zm4.5 3.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14",
  mute: "M1 1l22 22M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V4a3 3 0 0 0-5.9-.6M17 16.9A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.1 1.2M12 19v4M8 23h8",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  share: "M3 5h18v12H3zM8 21h8M12 17v4",
  end: "M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 4.2 2 2 0 0 1 5.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.4 2.1L9.1 9.8"
};
const PIcon = ({ n, s = 18 }) => h("svg", { viewBox: "0 0 24 24", width: s, height: s, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, h("path", { d: PI[n] }));
function PhoneCall() {
  const btn = (n, l, end) => h("div", { className: "wa-b" }, h("span", { className: "wa-bc" + (end ? " end" : "") }, h(PIcon, { n })), h("small", null, l));
  return h("div", { className: "wa-phone pp", style: { "--i": 2 }, role: "img", "aria-label": "WhatsApp voice call from an unknown number named MD Sir asking to send Tk 8,50,000" },
    h("div", { className: "wa-status" }, h("b", null, ""), h("span", { className: "wa-island" }),
      h("span", { className: "wa-sig" }, h("i"), h("i"), h("i"), h("i"), h("em", null))),
    h("div", { className: "wa-top" }, h("span", { className: "wa-ic" }, h(PIcon, { n: "min", s: 15 })),
      h("div", { className: "wa-who" }, h("b", null, "MD Sir"), h("span", null, "+880 17•• ••• •••")),
      h("div", { className: "wa-rt" }, h("span", { className: "wa-ic" }, h(PIcon, { n: "addp", s: 15 })), h("span", { className: "wa-ic" }, h(PIcon, { n: "chat", s: 15 })))),
    h("div", { className: "wa-av" }, h("svg", { viewBox: "0 0 24 24", width: 64, height: 64, "aria-hidden": true }, h("path", { d: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-8 9c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5z", fill: "#F7DDB0" }))),
    h("div", { className: "wa-cap" }, "“Send Tk 8,50,000 to the new vendor today. Keep it confidential.”"),
    h("div", { className: "wa-panel" }, btn("video", "Video"), btn("spk", "Speaker"), btn("mute", "Mute"), btn("more", "More"), btn("share", "Share"), btn("end", "End", true)),
    h("span", { className: "wa-home" }));
}

/* ── Team screen: Frosted Folder Lookbook, ported (opens on arrival, click to close/open) ── */
const FF = (() => {
  const ASPECT = 0.75, SPINE = 0.07, HINT_H = 26, PRINT_RATIO = 1.36;
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const PAPER = [{ dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 }, { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 }, { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 }];
  const STACK = [{ dx: -0.02, r: -2.2 }, { dx: 0.025, r: 1.4 }, { dx: -0.01, r: -0.8 }, { dx: 0.015, r: 0.6 }];
  const SPREAD_R = [-3, 1.6, -1.4, 2.8];
  function layoutFor(W, H, n) {
    const compact = W < 700, g = compact ? 16 : W < 1100 ? 40 : 56, vp = compact ? 18 : 28;
    const cy = (H - vp - HINT_H) / 2, areaH = cy * 2 - vp * 2;
    const fh = Math.max(120, Math.round(compact ? Math.min(areaH / 1.14, (W - g * 2) / 1.1 / ASPECT) : Math.min(areaH / 1.3, H * 0.66, (W / 2 - g) / 1.23 / ASPECT)));
    const fw = Math.round(fh * ASPECT);
    const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 };
    const cols = compact ? 2 : Math.max(1, n), rows = Math.ceil(Math.max(1, n) / cols);
    const gap = Math.max(12, Math.round(fw * 0.06));
    const turn = Math.sin(((compact ? 1.5 : 3) * Math.PI) / 180) * (PRINT_RATIO / 2);
    const pw = Math.floor(Math.min((W - g * 2 - gap * (cols - 1)) / (cols + turn * 2), fw * 0.66, compact ? (fh * 1.1 - gap * (rows - 1)) / rows / PRINT_RATIO : fw));
    const ph = Math.round(pw * PRINT_RATIO);
    const cards = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols);
      cards.push({ x: W / 2 + (c - (inRow - 1) / 2) * (pw + gap), y: cy + (r - (rows - 1) / 2) * (ph + gap), r: compact ? SPREAD_R[i % 4] * 0.5 : SPREAD_R[i % 4] });
    }
    const bcW = fw * (compact ? 0.24 : 0.27);
    const jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * 0.415 };
    const hintTop = H - vp - HINT_H;
    const rest = compact ? { x: W / 2 + fw * 0.3, y: closed.y + fh + (hintTop - closed.y - fh) * 0.52, r: -16 } : { x: jaw.x + fw * 0.43 + bcW * 0.92, y: closed.y + fh * 0.97, r: 18 };
    const via = compact ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 } : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y };
    return { W, H, compact, g, vp, cy, fw, fh, closed, pw, ph, gap, cards, n, bcW, jaw, rest, via };
  }
  const restState = (n, open) => { const v = open ? 1 : 0; return { cover: v, vc: 0, clip: v, vk: 0, prints: Array.from({ length: n }, () => v), vp: Array.from({ length: n }, () => 0) }; };
  function step(S, open, ms) {
    const n = S.prints.length;
    let left = Math.min(ms, 100) / 1000;
    while (left > 1e-6) {
      const dt = Math.min(left, 0.008); left -= dt;
      const clipTo = open || S.cover > 0.02 ? 1 : 0;
      S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt; S.clip += S.vk * dt;
      let home = true;
      for (let i = 0; i < n; i++) if (S.prints[i] > 0.06) home = false;
      const coverTo = open ? (S.clip > 0.4 || S.cover > 0.001 ? 1.07 : -0.07) : home ? -0.07 : 1.07;
      S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt; S.cover += S.vc * dt;
      if (S.cover > 1) { S.cover = 1; S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0; }
      else if (S.cover < 0) { S.cover = 0; S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0; }
      for (let i = 0; i < n; i++) {
        const p = S.prints[i];
        const to = open ? ((S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02 ? 1 : 0) : (i === 0 || S.prints[i - 1] < 0.8 || p < 0.98 ? 0 : 1);
        S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt; S.prints[i] = p + S.vp[i] * dt;
      }
    }
    const goal = open ? 1 : 0;
    let still = Math.abs(S.clip - goal) < 0.002 && Math.abs(S.vk) < 0.02 && S.cover === goal && S.vc === 0;
    for (let i = 0; i < n; i++) if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false;
    if (still) { S.clip = goal; S.vk = 0; for (let i = 0; i < n; i++) { S.prints[i] = goal; S.vp[i] = 0; } }
    return still;
  }
  function pose(L, S, lift) {
    const angle = clamp01(S.cover) * 180, cos = Math.cos((angle * Math.PI) / 180);
    const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos);
    const bx = L.W / 2 - (leftEdge + L.fw) / 2, by = L.closed.y;
    const prints = [];
    for (let i = 0; i < L.n; i++) {
      const k = STACK[i % 4], p = S.prints[i], pc = clamp01(p);
      const hx = bx + L.fw * (0.535 + k.dx);
      const hy = by + L.fh * (0.04 + i * 0.012) + L.ph / 2 - lift * (1 - clamp01(S.cover * 6)) * (0.06 + 0.012 * i) * L.fh;
      const c = L.cards[i];
      const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1);
      prints.push({ x: hx + (c.x - hx) * p, y: hy + (c.y - hy) * p, r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI), p });
    }
    const u = Math.max(0, Math.min(1.02, S.clip));
    const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x;
    const jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y;
    return { bx, by, angle, front: angle < 90, flash: Math.sin((angle * Math.PI) / 180) * 0.2, clip: { x: jx, y: jy, r: L.rest.r * u }, prints };
  }
  return { ASPECT, SPINE, HINT_H, PAPER, layoutFor, restState, step, pose };
})();

/* Put a member's photo here (an image file published beside the page) to replace the initials. */
const TEAM_PHOTOS = { "Tauhidul Islam Sifat": "team-sifat.jpg", "Tashdid Bin Wahid": "team-tashdid-v2.jpg", "Sidratul Muntaha": "team-muntaha.jpg", "Nowrin Jahan Usha": "team-usha.jpg", "Md Jubair Hossain Mridha": "team-jubair.jpg", "Jubair Hossain Mridha": "team-jubair.jpg", "Akib Ahmed": "team-akib.jpg" };

function FolderTeam({ s, on }) {
  const list = s.members, n = list.length;
  const uid = "ffl" + s.id.replace(/[^a-z0-9]/gi, "");
  const [open, setOpen] = useState(false);
  const [L, setL] = useState(null);
  const rootRef = useRef(null), shellRef = useRef(null), coverRef = useRef(null), faceRef = useRef(null), bclipRef = useRef(null);
  const sheetRefs = useRef([]), gradRef = useRef(null), glossRef = useRef(null);
  const m = useRef({ L: null, S: FF.restState(n, false), open: false, raf: 0, last: 0, reduced: false, mx: 0, my: 0, tx: 0, ty: 0, vx: 0, vy: 0, hover: 0, lift: 0, vl: 0 });

  const paint = useCallback(() => {
    const st = m.current, lay = st.L, shell = shellRef.current, cover = coverRef.current;
    if (!lay || !shell || !cover) return;
    const P = FF.pose(lay, st.S, st.lift);
    const amp = 10 - 7.5 * (P.angle / 180);
    shell.style.transformOrigin = (lay.W / 2 - P.bx).toFixed(1) + "px " + (lay.cy - P.by).toFixed(1) + "px";
    shell.style.transform = "translate3d(" + P.bx.toFixed(2) + "px," + P.by.toFixed(2) + "px,0) rotateX(" + (-st.ty * amp).toFixed(3) + "deg) rotateY(" + (st.tx * amp).toFixed(3) + "deg)";
    shell.style.setProperty("--ffl-lx", (50 + st.tx * 40).toFixed(1) + "%");
    shell.style.setProperty("--ffl-ly", (38 + st.ty * 34).toFixed(1) + "%");
    shell.style.setProperty("--ffl-fl", P.flash.toFixed(3));
    cover.style.transform = "rotateY(" + (-P.angle).toFixed(2) + "deg)";
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0";
    for (let i = 0; i < P.prints.length; i++) {
      const el = sheetRefs.current[i]; if (!el) continue;
      const q = P.prints[i];
      const deep = (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + i * 0.2);
      el.style.transform = "translate3d(" + (q.x - lay.pw / 2 - P.bx - st.tx * deep).toFixed(2) + "px," + (q.y - lay.ph / 2 - P.by - st.ty * deep).toFixed(2) + "px,0)"; /* cards stay straight: no tilt */
      el.style.zIndex = P.front ? "2" : "6";
    }
    const bc = bclipRef.current;
    if (bc) bc.style.transform = "translate3d(" + (P.clip.x - lay.jaw.x - (P.bx - lay.closed.x)).toFixed(2) + "px," + (P.clip.y - lay.jaw.y).toFixed(2) + "px,0) rotate(" + P.clip.r.toFixed(2) + "deg)";
    if (gradRef.current) gradRef.current.setAttribute("gradientTransform", "rotate(" + (18 + st.tx * 50 + st.ty * 24).toFixed(1) + " .5 .5)");
    if (glossRef.current) glossRef.current.setAttribute("x", (86 + st.tx * 9).toFixed(1));
  }, []);

  const kick = useCallback(() => {
    const st = m.current;
    if (st.raf) return;
    st.last = 0;
    const tick = () => {
      const now = performance.now(), dt = st.last ? Math.min(100, now - st.last) : 16;
      st.last = now;
      let still = true;
      if (st.reduced) { st.S = FF.restState(st.S.prints.length, st.open); st.tx = st.ty = st.vx = st.vy = st.lift = st.vl = 0; }
      else {
        still = FF.step(st.S, st.open, dt);
        let left = dt / 1000;
        while (left > 1e-6) {
          const hh = Math.min(left, 0.008); left -= hh;
          st.vx += ((st.mx - st.tx) * 70 - st.vx * 11.5) * hh; st.tx += st.vx * hh;
          st.vy += ((st.my - st.ty) * 70 - st.vy * 11.5) * hh; st.ty += st.vy * hh;
          st.vl += ((st.hover - st.lift) * 150 - st.vl * 14) * hh; st.lift += st.vl * hh;
        }
        if (Math.abs(st.mx - st.tx) > 0.002 || Math.abs(st.my - st.ty) > 0.002 || Math.abs(st.vx) > 0.01 || Math.abs(st.vy) > 0.01) still = false;
        if (Math.abs(st.hover - st.lift) > 0.003 || Math.abs(st.vl) > 0.01) still = false;
      }
      paint();
      st.raf = still ? 0 : requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }, [paint]);

  useEffect(() => {
    const el = rootRef.current; if (!el) return;
    m.current.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lay = FF.layoutFor(el.offsetWidth, el.offsetHeight, n);
    m.current.L = lay; setL(lay);
    return () => { cancelAnimationFrame(m.current.raf); m.current.raf = 0; };
  }, [n]);
  React.useLayoutEffect(() => { paint(); }, [L, paint]);

  const toggle = useCallback(next => {
    const st = m.current, to = next === undefined ? !st.open : next;
    if (to === st.open) return;
    st.open = to; if (to) st.hover = 0;
    setOpen(to); kick();
  }, [kick]);

  /* open by itself a moment after the screen arrives; snap shut when you leave */
  useEffect(() => {
    if (!on) { const st = m.current; st.open = false; st.S = FF.restState(n, false); st.mx = st.my = st.tx = st.ty = 0; setOpen(false); paint(); return; }
    const id = setTimeout(() => toggle(true), 1100);
    return () => clearTimeout(id);
  }, [on]);

  const onPointerMove = e => {
    const st = m.current; if (e.pointerType !== "mouse" || st.reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    st.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    st.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    kick();
  };
  const onPointerLeave = () => { const st = m.current; st.mx = st.my = 0; st.hover = 0; kick(); };
  const onHover = v => e => { const st = m.current; if (e.pointerType !== "mouse" || st.reduced) return; st.hover = st.open ? 0 : v; kick(); };

  const fw = L ? L.fw : 0, fh = L ? L.fh : 0, pw = L ? L.pw : 0, bcW = L ? L.bcW : 0, pcH = fh * 0.17;
  const vars = {
    "--ffl-t": (L ? Math.max(14, Math.min(26, fw * 0.06)) : 16).toFixed(2) + "px",
    "--ffl-s": (L ? Math.max(9, Math.min(13, fw * 0.03)) : 10).toFixed(2) + "px",
    "--ffl-c": (L ? Math.max(11, Math.min(15, pw * 0.07)) : 12).toFixed(2) + "px",
    "--ffl-m": (L ? Math.max(6, Math.round(pw * 0.05)) : 8) + "px",
    "--ffl-lx": "50%", "--ffl-ly": "38%", "--ffl-fl": "0"
  };
  const initials = nm => nm.split(" ").filter(w => !/^Md$/i.test(w)).map(w => w[0]).slice(0, 2).join("");

  return h("div", { ref: rootRef, className: "ffl-root" + (open ? " ffl-open" : ""), style: vars, onPointerMove, onPointerLeave },
    h("div", { className: "ffl-glow", "aria-hidden": true }),
    h("div", { className: "ffl-rig", style: { visibility: L ? "visible" : "hidden" } },
      h("div", { ref: shellRef, className: "ffl-shell", style: { width: fw, height: fh }, onClick: () => toggle(), onPointerEnter: onHover(1), onPointerLeave: onHover(0) },
        h("div", { className: "ffl-back", "aria-hidden": true }),
        h("div", { className: "ffl-tab", "aria-hidden": true }),
        FF.PAPER.map((k, i) => h("div", { key: "p" + i, className: "ffl-paper" + (i === FF.PAPER.length - 1 ? " ffl-ruled" : ""), "aria-hidden": true,
          style: { left: ((0.5 + k.dx - k.w / 2) * 100).toFixed(2) + "%", top: ((0.5 + k.dy - k.h / 2) * 100).toFixed(2) + "%", width: (k.w * 100).toFixed(2) + "%", height: (k.h * 100).toFixed(2) + "%", transform: "rotate(" + k.r + "deg)" } })),
        list.map((mb, i) => h("div", { key: "s" + i, ref: el => { sheetRefs.current[i] = el; }, className: "ffl-sheet", style: { width: pw, height: L ? L.ph : 0 },
            role: "group", "aria-label": mb.name + ", " + mb.id, onClick: e => { if (m.current.open) e.stopPropagation(); } },
          h("div", { className: "ffl-in" },
            h("div", { className: "ffl-photo" },
              TEAM_PHOTOS[mb.name]
                ? h("img", { src: TEAM_PHOTOS[mb.name], alt: mb.name, draggable: false })
                : h("div", { className: "ffl-ph" + (i % 2 ? " alt" : "") }, h("span", null, initials(mb.name)), h("small", null, "Photo"))),
            h("div", { className: "ffl-cap" },
              h("span", { className: "ffl-name" }, mb.name.replace(/^Md /, "")),
              h("span", { className: "ffl-code" }, mb.id),
              h("span", { className: "ffl-det" }, mb.part))))),
        h("div", { ref: coverRef, className: "ffl-cover", style: { left: FF.SPINE * 100 + "%", transformOrigin: "0 50%" } },
          h("div", { className: "ffl-sheen", "aria-hidden": true }),
          h("div", { ref: faceRef, className: "ffl-face" },
            h("div", { className: "ffl-head" },
              h("h2", { className: "ffl-title" }, "TEAM NAPA"),
              h("p", null, "Business Communication · Topic 10"),
              h("p", null, "DIU · Section 33 (A) · 2026")),
            h("div", { className: "ffl-foot" },
              h("p", null, "Six members"),
              h("svg", { className: "ffl-mark", viewBox: "0 0 300 84", role: "img", "aria-label": "NAPA" },
                h("defs", null,
                  h("linearGradient", { id: uid + "c", x1: 0, y1: 0, x2: 0, y2: 1 },
                    h("stop", { offset: "0", stopColor: "#ffffff" }), h("stop", { offset: ".42", stopColor: "#a9bde0" }), h("stop", { offset: ".56", stopColor: "#f4f8ff" }), h("stop", { offset: "1", stopColor: "#7f97c4" }))),
                h("text", { x: 150, y: 62, textAnchor: "middle", fontFamily: "'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, Inter, Arial, sans-serif", fontWeight: 800, fontStyle: "italic", fontSize: 64, fill: "none", stroke: "url(#" + uid + "c)", strokeWidth: 3.4, strokeLinejoin: "round" }, "NAPA"))),
            h("svg", { className: "ffl-pclip", viewBox: "0 0 24 94", width: pcH * (24 / 94), height: pcH, style: { top: -pcH * 0.13 }, "aria-hidden": true },
              h("defs", null, h("linearGradient", { ref: gradRef, id: uid + "p", x1: 0, y1: 0, x2: 1, y2: 0, gradientTransform: "rotate(18 .5 .5)" },
                h("stop", { offset: "0", stopColor: "#8fa1a6" }), h("stop", { offset: ".3", stopColor: "#f6fbfc" }), h("stop", { offset: ".5", stopColor: "#7c8d92" }), h("stop", { offset: ".72", stopColor: "#eef6f7" }), h("stop", { offset: "1", stopColor: "#6d7d82" }))),
              h("path", { d: "M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30", fill: "none", stroke: "url(#" + uid + "p)", strokeWidth: 2.1, strokeLinecap: "round" })))),
        h("div", { className: "ffl-spine", style: { width: FF.SPINE * 100 + "%" }, "aria-hidden": true }),
        h("svg", { ref: bclipRef, className: "ffl-bclip", viewBox: "0 0 120 64", width: bcW, height: bcW * (64 / 120), style: { marginLeft: fw - bcW * (104 / 120), marginTop: fh * 0.415 - bcW * (32 / 120), transformOrigin: "80% 50%" }, "aria-hidden": true },
          h("defs", null,
            h("linearGradient", { id: uid + "w", x1: 0, y1: 0, x2: 0, y2: 1 }, h("stop", { offset: "0", stopColor: "#f3f8f9" }), h("stop", { offset: ".5", stopColor: "#8b9a9f" }), h("stop", { offset: "1", stopColor: "#dfe9eb" })),
            h("linearGradient", { id: uid + "b", x1: 0, y1: 0, x2: 1, y2: 0 }, h("stop", { offset: "0", stopColor: "#2c3134" }), h("stop", { offset: ".35", stopColor: "#0c0e0f" }), h("stop", { offset: "1", stopColor: "#1b1f21" })),
            h("linearGradient", { id: uid + "g", x1: 0, y1: 0, x2: 1, y2: 0 }, h("stop", { offset: "0", stopColor: "#ffffff", stopOpacity: 0 }), h("stop", { offset: ".5", stopColor: "#ffffff", stopOpacity: 0.5 }), h("stop", { offset: "1", stopColor: "#ffffff", stopOpacity: 0 })),
            h("clipPath", { id: uid + "k" }, h("path", { d: "M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" }))),
          h("path", { d: "M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49", fill: "none", stroke: "url(#" + uid + "w)", strokeWidth: 2.6, strokeLinecap: "round" }),
          h("path", { d: "M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z", fill: "url(#" + uid + "b)" }),
          h("g", { clipPath: "url(#" + uid + "k)" }, h("rect", { ref: glossRef, x: 86, y: 5, width: 9, height: 54, fill: "url(#" + uid + "g)" })),
          h("path", { d: "M76 5v54", stroke: "#3b4246", strokeWidth: 1.4 })))),
    h("button", { type: "button", className: "ffl-hint", style: { bottom: L ? L.vp : 18, height: FF.HINT_H }, "aria-expanded": open, onClick: e => { e.currentTarget.blur(); toggle(); } },
      h("i", { "aria-hidden": true }), open ? "Close file" : "Open file"));
}
C.team = (s, on) => h(FolderTeam, { s, on });

/* Crowd Canvas — Skiper 39 (Skiper UI, @gurvinder-singh02; after codepen.io/zadvorsky/pen/xxwbBQV;
   illustrations by Open Peeps, openpeeps.com). The component's code as published, running on GSAP 3.12.5,
   with its original sprite. Only addition: two chat bubbles that follow a walker each ("AI email", "Cloned voice"). */
function Crowd({ on }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const config = { src: "peeps.png", rows: 15, cols: 7 };

    // UTILS
    const randomRange = (min, max) => min + Math.random() * (max - min);
    const randomIndex = (array) => randomRange(0, array.length) | 0;
    const removeFromArray = (array, i) => array.splice(i, 1)[0];
    const removeItemFromArray = (array, item) => removeFromArray(array, array.indexOf(item));
    const removeRandomFromArray = (array) => removeFromArray(array, randomIndex(array));
    const getRandomFromArray = (array) => array[randomIndex(array) | 0];

    // TWEEN FACTORIES
    const resetPeep = ({ stage, peep }) => {
      const direction = Math.random() > 0.5 ? 1 : -1;
      const offsetY = 100 - 250 * gsap.parseEase("power2.in")(Math.random());
      const startY = stage.height - peep.height + offsetY;
      let startX, endX;
      if (direction === 1) { startX = -peep.width; endX = stage.width; peep.scaleX = 1; }
      else { startX = stage.width + peep.width; endX = 0; peep.scaleX = -1; }
      peep.x = startX; peep.y = startY; peep.anchorY = startY;
      return { startX, startY, endX };
    };
    const normalWalk = ({ peep, props }) => {
      const { startX, startY, endX } = props;
      const xDuration = 10, yDuration = 0.25;
      const tl = gsap.timeline();
      tl.timeScale(randomRange(0.5, 1.5));
      tl.to(peep, { duration: xDuration, x: endX, ease: "none" }, 0);
      tl.to(peep, { duration: yDuration, repeat: xDuration / yDuration, yoyo: true, y: startY - 10 }, 0);
      return tl;
    };
    const walks = [normalWalk];

    // FACTORY FUNCTIONS
    const createPeep = ({ image, rect }) => {
      const peep = {
        image, rect: [], width: 0, height: 0, drawArgs: [], x: 0, y: 0, anchorY: 0, scaleX: 1, walk: null,
        setRect: (rect) => { peep.rect = rect; peep.width = rect[2]; peep.height = rect[3]; peep.drawArgs = [peep.image, ...rect, 0, 0, peep.width, peep.height]; },
        render: (ctx) => {
          ctx.save(); ctx.translate(peep.x, peep.y); ctx.scale(peep.scaleX, 1);
          ctx.drawImage(peep.image, peep.rect[0], peep.rect[1], peep.rect[2], peep.rect[3], 0, 0, peep.width, peep.height);
          ctx.restore();
        }
      };
      peep.setRect(rect);
      return peep;
    };

    // MAIN
    const img = document.createElement("img");
    const stage = { width: 0, height: 0 };
    const allPeeps = [], availablePeeps = [], crowd = [];
    const createPeeps = () => {
      const { rows, cols } = config;
      const { naturalWidth: width, naturalHeight: height } = img;
      const total = rows * cols, rectWidth = width / rows, rectHeight = height / cols;
      for (let i = 0; i < total; i++)
        allPeeps.push(createPeep({ image: img, rect: [(i % rows) * rectWidth, ((i / rows) | 0) * rectHeight, rectWidth, rectHeight] }));
    };
    const initCrowd = () => { while (availablePeeps.length) addPeepToCrowd().walk.progress(Math.random()); };
    const addPeepToCrowd = () => {
      const peep = removeRandomFromArray(availablePeeps);
      const walk = getRandomFromArray(walks)({ peep, props: resetPeep({ peep, stage }) })
        .eventCallback("onComplete", () => { removePeepFromCrowd(peep); addPeepToCrowd(); });
      peep.walk = walk;
      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);
      return peep;
    };
    const removePeepFromCrowd = (peep) => { removeItemFromArray(crowd, peep); availablePeeps.push(peep); };

    /* ADDITION — chat bubbles that spot one walker each. A bubble picks a walker in the front rows
       on its half of the stage, follows its head, and fades over to a new walker once that one nears the edge. */
    const bubbles = [
      { text: "AI email", fill: "#E7FE25", ink: "#013F32", lo: 0.12, hi: 0.42, peep: null, a: 0 },
      { text: "Cloned voice", fill: "#FDFDFD", ink: "#013F32", lo: 0.58, hi: 0.88, peep: null, a: 0 }
    ];
    const headX = (p) => p.x + p.scaleX * p.width / 2;
    /* top of each person's head inside its sprite cell, read once from the sprite */
    /* top of each person's head inside its sprite cell (measured from peeps.png, cells in sprite order) */
    const HEAD_TOPS = [50,52,44,48,50,50,40,41,29,48,43,52,38,38,49,49,41,31,29,46,51,35,51,42,42,46,17,47,31,50,38,51,42,24,43,46,39,31,40,32,49,44,41,17,49,47,44,41,38,12,43,49,35,17,50,50,48,48,38,39,38,49,39,46,38,38,38,38,48,47,49,41,31,29,51,46,51,24,50,42,42,17,38,51,43,49,51,46,43,49,37,32,37,38,24,50,48,51,46,31,39,48,40,12,39];
    const headTop = (p) => HEAD_TOPS[allPeeps.indexOf(p)] || 0;
    const headVisible = (p) => {
      const hy = p.y + headTop(p) + 30, i = crowd.indexOf(p);
      return crowd.slice(i + 1).every(q => Math.abs(headX(q) - headX(p)) > q.width * 0.42 || q.y + headTop(q) > hy);
    };
    /* pick the visible walker in this bubble's half that stays on screen longest (slow, walking toward the far side) */
    const stayTime = (p) => {
      const sp = p.walk.timeScale() * (stage.width + p.width) / 10, cx = headX(p);
      return (p.scaleX === 1 ? stage.width * 0.92 - cx : cx - stage.width * 0.08) / sp;
    };
    const pick = (b) => {
      const taken = bubbles.map(o => o.peep);
      const seen = crowd.filter(p => !taken.includes(p) && headX(p) > stage.width * b.lo && headX(p) < stage.width * b.hi && headVisible(p) &&
        bubbles.every(o => o === b || !o.peep || Math.abs(headX(o.peep) - headX(p)) > 360));
      seen.sort((p, q) => stayTime(q) - stayTime(p));
      return seen[0] || null;
    };
    const drawBubbles = () => {
      ctx.font = "600 22px Inter, -apple-system, 'SF Pro Text', Arial, sans-serif";
      for (const b of bubbles) {
        const p = b.peep, other = bubbles.find(o => o !== b && o.peep && o.a > 0);
        const zc = (o) => Math.abs(headX(o.peep) - stage.width * (o.lo + o.hi) / 2);
        const clash = p && other && Math.abs(headX(p) - headX(other.peep)) < 320 && zc(b) >= zc(other);
        const out = !p || !crowd.includes(p) || clash || headX(p) < stage.width * 0.08 || headX(p) > stage.width * 0.92;
        if (out) { b.a = Math.max(0, b.a - 0.1); if (b.a === 0) b.peep = pick(b); }
        else b.a = Math.min(1, b.a + 0.1);
        if (!b.peep || b.a === 0) continue;
        const cx = headX(b.peep), w = ctx.measureText(b.text).width + 32, hgt = 42, x = cx - w / 2, y = b.peep.y + headTop(b.peep) - hgt - 16;
        ctx.globalAlpha = b.a;
        ctx.fillStyle = b.fill;
        ctx.beginPath(); ctx.roundRect(x, y, w, hgt, 21); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx - 9, y + hgt - 1); ctx.lineTo(cx, y + hgt + 11); ctx.lineTo(cx + 9, y + hgt - 1); ctx.fill();
        ctx.fillStyle = b.ink; ctx.fillText(b.text, x + 16, y + 29);
        ctx.globalAlpha = 1;
      }
    };

    const render = () => {
      if (!canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.scale(devicePixelRatio, devicePixelRatio);
      crowd.forEach((peep) => { peep.render(ctx); });
      drawBubbles();
      ctx.restore();
    };
    /* ADDITION — like the original (full width, on the bottom edge): stretch the canvas out of the 1600×900 stage
       to the window's sides and bottom edge. */
    const fitToWindow = () => {
      const st = canvas.closest(".stage"), s = st ? st.getBoundingClientRect().width / 1600 : 0;
      if (!s) return;
      const half = innerWidth / 2 / s, below = Math.max(0, innerHeight / 2 / s - 450);
      Object.assign(canvas.style, { left: (800 - half) + "px", width: 2 * half + "px", bottom: -below + "px", height: 540 + below + "px" });
    };
    const resize = () => {
      if (!canvas) return;
      fitToWindow();
      stage.width = canvas.clientWidth;
      stage.height = canvas.clientHeight;
      canvas.width = stage.width * devicePixelRatio;
      canvas.height = stage.height * devicePixelRatio;
      crowd.forEach((peep) => { peep.walk.kill(); });
      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);
      bubbles.forEach(b => { b.peep = null; b.a = 0; });
      initCrowd();
    };
    const init = () => { createPeeps(); resize(); gsap.ticker.add(render); };
    img.onload = init;
    img.src = config.src;
    let rt = 0; const handleResize = () => { clearTimeout(rt); rt = setTimeout(resize, 80); };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      gsap.ticker.remove(render);
      crowd.forEach((peep) => { if (peep.walk) peep.walk.kill(); });
    };
  }, []);
  return h("canvas", { ref: canvasRef, className: "crowd", role: "img", "aria-label": "A crowd of staff walking; one carries the wrong AI email, one the cloned voice call" });
}

function Scene({ s, on }) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!on) { setT(0); return; } const t0 = Date.now(); const id = setInterval(() => setT((Date.now() - t0) / 1000), 250); return () => clearInterval(id); }, [on]);
  let acc = 0;
  return h(React.Fragment, null, h(Head, { s, active: on }),
    h("div", { className: "motion a", style: { "--i": 3 } }, h("span", null, "On the table"), s.motion),
    h("div", { className: "cast" }, s.cast.map((c, i) => h("div", { key: i, className: "card a", style: { "--i": i + 4 } },
      h("p", { className: "r" }, c.role), h("p", { className: "who" }, c.who), h("p", { className: "body" }, c.brief)))),
    h("div", { className: "run a", style: { "--i": 9 } }, s.runOrder.map((r, i) => {
      const a = acc; acc += r.seconds;
      const st = t >= acc ? "done" : t >= a ? "now" : "";
      return h(React.Fragment, { key: i }, i ? h("span", { className: "ar" }, "→") : null,
        h("span", { className: "st " + st }, r.step + " · " + fmt(r.seconds)));
    }), h("span", { className: "st tm" + (t > 180 ? " over" : ""), style: { marginLeft: 10 } }, fmt(t) + " / 3:00")));
}

/* ── Glyph Portal transition (after "Glyph Portal" © 2026 Christian Katzmann, MIT): a word rises,
   then the camera dives through the ink of one letter into the next screen ── */
const PORTALS = { "live-scene": "#live-scene h2", close: "#close h1" }; /* dive through the screen's own title */
const PORTAL_FONT = '"SF Pro Display","SF Pro Text",-apple-system,BlinkMacSystemFont,Inter,"Helvetica Neue",Arial,sans-serif';
function inkInterior(ctx, ch, font) {
  const c = ctx.canvas; ctx.font = font;
  const m = ctx.measureText(ch), pad = 8, left = Math.ceil(m.actualBoundingBoxLeft), asc = Math.ceil(m.actualBoundingBoxAscent);
  c.width = Math.max(1, Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2);
  c.height = Math.max(1, Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2);
  ctx.font = font; ctx.fillText(ch, pad + left, pad + asc);
  const { width, height } = c, px = ctx.getImageData(0, 0, width, height).data, rows = new Uint16Array(width + 1);
  let size = 0, bx = 0, by = 0;
  for (let y = 0; y < height; y++) { let diag = 0;
    for (let x = 0; x < width; x++) { const above = rows[x + 1];
      rows[x + 1] = px[(y * width + x) * 4 + 3] > 245 ? Math.min(above, rows[x], diag) + 1 : 0; diag = above;
      if (rows[x + 1] > size) { size = rows[x + 1]; bx = x; by = y; } } }
  if (size < 3) return null;
  return { x: (bx + 1 - size / 2 - pad - left) / 3, y: (by + 1 - size / 2 - pad - asc) / 3, r: (size / 2 - 1) / 3 };
}
function Portal({ sel, fill, onCovered }) {
  const clipsRef = useRef([]), wrapRef = useRef(null), rectsRef = useRef([]), textsRef = useRef([]);
  const [lines, setLines] = useState(null);
  const geo = useRef(null);
  useLayoutEffect(() => {
    const el = document.querySelector(sel);
    if (!el) { onCovered(); return; }
    const cs = getComputedStyle(el), k = el.getBoundingClientRect().height / el.offsetHeight;
    const fpx = parseFloat(cs.fontSize) * k, weight = cs.fontWeight, fam = cs.fontFamily;
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d", { willReadFrequently: true });
    const f1 = weight + " " + fpx + "px " + fam, f3 = weight + " " + fpx * 3 + "px " + fam;
    ctx.font = f1; const fm = ctx.measureText("Hg");
    const asc = fm.fontBoundingBoxAscent || fpx * 0.8, desc = fm.fontBoundingBoxDescent || fpx * 0.2;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const L = []; let n;
    while ((n = walker.nextNode())) {
      const txt = n.textContent; if (!txt.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const rc = r.getClientRects()[0]; if (!rc) continue;
      const ps = getComputedStyle(n.parentElement), lw = ps.fontWeight, lf = ps.fontFamily, li = ps.fontStyle;
      const lf1 = li + " " + lw + " " + fpx + "px " + lf, lf3 = li + " " + lw + " " + fpx * 3 + "px " + lf;
      ctx.font = lf1; const lm = ctx.measureText("Hg");
      const la = lm.fontBoundingBoxAscent || asc, ld = lm.fontBoundingBoxDescent || desc;
      L.push({ text: txt, x: rc.left, y: rc.top + (rc.height - (la + ld)) / 2 + la, f1: lf1, f3: lf3, color: ps.color,
        font: { fontFamily: lf, fontWeight: lw, fontStyle: li, fontSize: fpx + "px", letterSpacing: 0 } });
    }
    let best = null;
    L.forEach(line => Array.from(line.text).forEach((ch, j) => {
      if (!ch.trim()) return;
      ctx.font = line.f1; const adv = ctx.measureText(line.text.slice(0, j)).width;
      const ink = inkInterior(ctx, ch, line.f3);
      if (ink && (!best || ink.r > best.r)) best = { x: line.x + adv + ink.x, y: line.y + ink.y, r: ink.r };
    }));
    geo.current = { el, best, font: { fontFamily: fam, fontWeight: weight, fontSize: fpx + "px", letterSpacing: 0 }, color: cs.color };
    el.style.visibility = "hidden";
    setLines(L);
    return () => { el.style.visibility = ""; };
  }, []);
  useEffect(() => {
    if (!lines || !geo.current) return;
    const { best } = geo.current;
    const Wd = innerWidth, Hd = innerHeight;
    const target = best || { x: Wd / 2, y: Hd / 2, r: 6 };
    const s1 = Math.max(1, Math.hypot(Wd, Hd) / (target.r * 1.35));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const HOLD = 160, ZOOM = 1300, t0 = performance.now();
    const from = geo.current.color, to = fill;
    let raf, done = false;
    const sm = (a, z, v) => { const t = Math.min(1, Math.max(0, (v - a) / (z - a))); return t * t * (3 - 2 * t); };
    const mix = (a, b, t) => { const p = s => s.startsWith("#") ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : (s.match(/\d+(\.\d+)?/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const A = p(a), B = p(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };
    const frame = now => {
      const zt = reduce ? 1 : Math.min(1, Math.max(0, (now - t0 - HOLD) / ZOOM));
      const e = zt < 0.5 ? 4 * zt ** 3 : 1 - (-2 * zt + 2) ** 3 / 2;
      const sc = Math.exp(Math.log(s1) * e);
      const blend = s1 === 1 ? 0 : (1 / sc - 1) / (1 / s1 - 1);
      const cx = Wd / 2 + (target.x - Wd / 2) * blend, cy = Hd / 2 + (target.y - Hd / 2) * blend;
      const roll = -4 * sm(0.06, 0.5, zt) * (1 - sm(0.62, 0.92, zt));
      const rad = roll * Math.PI / 180, dx = Wd / 2 / sc, dy = Hd / 2 / sc;
      clipsRef.current.forEach(c => c && c.setAttribute("transform", "scale(" + sc + ") rotate(" + roll + ")"));
      const tr = "translate(" + (Math.cos(rad) * dx + Math.sin(rad) * dy - cx) + " " + (-Math.sin(rad) * dx + Math.cos(rad) * dy - cy) + ")";
      textsRef.current.forEach(t => t && t.setAttribute("transform", tr));
      rectsRef.current.forEach((r, j) => { if (!r) return; r.setAttribute("fill", mix(lines[j].color || from, to, sm(0.05, 0.45, zt))); r.setAttribute("clip-path", zt > 0.96 ? "none" : "url(#portalclip" + j + ")"); });
      if (wrapRef.current) wrapRef.current.style.opacity = "1";
      if (zt >= 1 && !done) { done = true; onCovered(); const w = wrapRef.current; if (w) setTimeout(() => { w.style.transition = "opacity 360ms ease"; w.style.opacity = "0"; }, 110); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [lines]);
  return h("div", { className: "portal", ref: wrapRef, "aria-hidden": true },
    h("svg", { width: "100%", height: "100%" },
      h("defs", null, (lines || []).map((l, j) => h("clipPath", { key: j, id: "portalclip" + j, ref: el => { clipsRef.current[j] = el; }, clipPathUnits: "userSpaceOnUse" },
        h("text", { ref: el => { textsRef.current[j] = el; }, x: l.x, y: l.y, style: l.font }, l.text)))),
      (lines || []).map((l, j) => h("rect", { key: j, ref: el => { rectsRef.current[j] = el; }, width: "100%", height: "100%", fill: l.color, clipPath: "url(#portalclip" + j + ")" }))));
}


/* Infinite bento pan (after the Remotion component), rebuilt without Remotion and recoloured to the deck palette.
   A wall of live dashboard cards drifts diagonally behind the Bangladesh cases slide. */
const BP_W = 3500, BP_H = 2500;
const BP_CARDS = [[80,80,480,280,"chart","Revenue"],[600,80,280,280,"counter","MRR"],[920,80,360,180,"gradient"],[1320,80,480,280,"code","deploy.ts"],[1840,80,280,280,"logo"],[2160,80,380,180,"stat","Uptime"],[2580,80,360,280,"bars","Visits"],[920,300,360,200,"counter","Users"],[2160,300,380,200,"chart","Latency"],[80,400,280,280,"gradient"],[400,400,480,280,"code","api.ts"],[1320,420,280,280,"stat","P95"],[1640,420,380,280,"bars","Builds"],[2580,420,360,280,"logo"],[80,720,480,240,"chart","Errors"],[600,720,280,240,"stat","RPS"],[920,740,380,220,"gradient"],[1320,740,360,220,"counter","Active"],[1720,740,480,240,"code","worker.ts"],[2240,740,360,240,"bars","Queue"],[80,1000,360,220,"logo"],[460,1000,380,220,"stat","Cache"],[880,1000,480,220,"chart","CPU"],[1400,1000,280,220,"counter","Jobs"],[1720,1020,360,220,"gradient"],[2120,1020,380,220,"code","db.sql"],[2540,1020,400,220,"bars","Tasks"],[80,1280,480,260,"code","edge.ts"],[600,1280,360,260,"chart","TTFB"],[1000,1280,280,260,"logo"],[1320,1280,380,260,"stat","Hits"],[1740,1280,360,260,"counter","Bytes"],[2140,1280,380,260,"gradient"],[2560,1280,380,260,"bars","Errors"],[80,1600,380,220,"stat","Saved"],[500,1600,480,220,"chart","Net Out"],[1020,1600,360,220,"code","auth.ts"],[1420,1600,280,220,"logo"],[1740,1620,380,220,"counter","Hooks"],[2160,1620,360,220,"bars","Runs"],[2560,1620,380,220,"gradient"],[80,1880,480,240,"bars","Edges"],[600,1880,380,240,"gradient"],[1020,1880,360,240,"logo"],[1420,1880,480,240,"chart","Tokens"],[1940,1880,280,240,"counter","Calls"],[2260,1880,380,240,"stat","Score"],[2680,1880,260,240,"code","ws.ts"]];
const bpNoise = (i, f) => Math.sin(f / 30 + i) * 0.5 + 0.5;
const BP_LIME = "#E7FE25", BP_GREEN = "#0B6E57";
const BP_CODE = [[0,60,BP_LIME],[1,80,"rgba(253,253,253,.8)"],[1,50,BP_GREEN],[2,70,"rgba(253,253,253,.8)"],[2,40,BP_LIME],[1,30,"rgba(253,253,253,.6)"],[0,20,"rgba(253,253,253,.6)"]];
function BpCard({ c, i, f }) {
  const [x, y, w, hh, kind, label] = c, t = bpNoise(i, f) * 6.28, acc = i % 3 === 1 ? BP_GREEN : BP_LIME;
  const base = { position: "absolute", left: x, top: y, width: w, height: hh, borderRadius: 18, background: "linear-gradient(180deg,#02382C 0%,#0F1F1A 100%)", border: "1px solid rgba(253,253,253,.07)", overflow: "hidden", padding: 18, color: "#FDFDFD", display: "flex", flexDirection: "column", textAlign: "left" };
  const lab = label ? h("div", { style: { fontSize: 12, fontWeight: 600, color: "rgba(253,253,253,.55)", letterSpacing: 0, textTransform: "uppercase", marginBottom: 8 } }, label) : null;
  if (kind === "chart") {
    const pts = []; for (let k = 0; k < 12; k++) pts.push((k / 11 * 100) + "," + (50 - (Math.sin(k * .7 + t) * 18 + Math.cos(k * .4 + t * .6) * 8)));
    return h("div", { style: base }, lab, h("div", { style: { flex: 1 } }, h("svg", { viewBox: "0 0 100 60", preserveAspectRatio: "none", style: { width: "100%", height: "100%" } },
      h("polyline", { points: pts.join(" "), fill: "none", stroke: acc, strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" }),
      h("polyline", { points: pts.join(" ") + " 100,60 0,60", fill: acc + "22", stroke: "none" }))));
  }
  if (kind === "bars") return h("div", { style: base }, lab, h("div", { style: { flex: 1, display: "flex", alignItems: "flex-end", gap: 6 } },
    Array.from({ length: 10 }, (_, k) => h("div", { key: k, style: { flex: 1, height: (25 + (Math.sin(k * .8 + t) * .5 + .5) * 70) + "%", background: "linear-gradient(180deg," + acc + " 0%," + acc + "55 100%)", borderRadius: 4 } }))));
  if (kind === "counter") return h("div", { style: base }, lab,
    h("div", { style: { flex: 1, display: "flex", alignItems: "center", fontSize: 56, fontWeight: 700, letterSpacing: 0 } }, Math.floor(1200 + bpNoise(i, f) * 800).toLocaleString("en-IN")),
    h("div", { style: { fontSize: 12, color: BP_LIME, fontWeight: 600 } }, "+" + (bpNoise(i + 1, f) * 12).toFixed(1) + "%"));
  if (kind === "stat") return h("div", { style: base }, lab,
    h("div", { style: { flex: 1, display: "flex", alignItems: "center", fontSize: 48, fontWeight: 700, letterSpacing: 0 } }, (95 + bpNoise(i, f) * 5).toFixed(2),
      h("span", { style: { fontSize: 20, color: "rgba(253,253,253,.5)", marginLeft: 4 } }, "%")));
  if (kind === "code") return h("div", { style: base }, lab, h("div", { style: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 } },
    BP_CODE.map(([ind, cw, col], k) => h("div", { key: k, style: { marginLeft: ind * 14, width: cw + "%", height: 8, borderRadius: 3, background: col, opacity: .7 } }))));
  if (kind === "logo") return h("div", { style: { ...base, padding: 0, alignItems: "center", justifyContent: "center" } },
    h("div", { style: { width: 80, height: 80, borderRadius: 20, background: "linear-gradient(135deg," + BP_LIME + " 0%," + BP_GREEN + " 100%)" } }));
  return h("div", { style: { ...base, padding: 0 } }, h("div", { style: { width: "100%", height: "100%", background: "radial-gradient(circle at 30% 30%," + (i % 2 ? BP_LIME : "#0B6E57") + " 0%,#013F32 50%,#0A0F0D 100%)" } }));
}
function BentoPan({ on }) {
  const [f, setF] = useState(0), wall = useRef(null), box = useRef(null);
  useEffect(() => {
    if (!on) return;
    let raf, last = 0; const t0 = performance.now();
    const loop = now => {
      const el = box.current, sec = (now - t0) / 1000;
      if (el && wall.current) {
        const p = (1 - Math.cos(sec / 28 * Math.PI)) / 2; /* slow ease-in-out drift there and back */
        const mx = Math.max(0, BP_W - el.clientWidth), my = Math.max(0, BP_H - el.clientHeight);
        wall.current.style.transform = "translate(" + (-p * mx) + "px," + (-p * my) + "px)";
      }
      if (now - last > 33) { last = now; setF(sec * 30); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return h("div", { ref: box, className: "bpan" + (on ? " on" : ""), "aria-hidden": true },
    h("div", { ref: wall, className: "bpan-wall" }, BP_CARDS.map((c, k) => h(BpCard, { key: k, c, i: k, f }))),
    h("div", { className: "bpan-vig" }));
}
const SCREEN_BG = { "cases-bd": BentoPan };

function Screen({ s, on, leaving, scale, vh, step, stack }) {
  const ref = useRef(null);
  return h("section", { className: "screen " + THEME[s.id], style: { height: vh, width: "100vw" }, "aria-hidden": !on, id: s.id },
    SCREEN_BG[s.id] ? h(SCREEN_BG[s.id], { on }) : null,
    h("div", { ref, className: "stage" + (on ? " on" : "") + (leaving ? " leave" + (stack ? " stack" : "") : "") + (on && stack === "in" ? " stackin" : "") + (BRUSH[s.id] ? " brush" : ""), style: { transform: "translate(-50%,-50%) scale(" + (scale * 0.8) + ")" } /* all content 20% smaller */ }, (C[s.id] || R[s.kind])(s, on, on ? step : 0)));
}

function App() {
  const initial = 0; /* always open on the title page */
  const [i, setI] = useState(initial);
  const [size, setSize] = useState({ w: innerWidth, h: innerHeight });
  const [notes, setNotes] = useState(false);
  const [t0, setT0] = useState(null);
  const [now, setNow] = useState(Date.now());
  const lock = useRef(0);

  const go = useCallback(d => setI(x => {
    const max = x >= shown.length ? ALL.length - 1 : shown.length - 1;
    const n = Math.min(max, Math.max(0, x + d));
    return n;
  }), []);
  const iRef = useRef(i); iRef.current = i;
  const [portal, setPortal] = useState(null);
  const [instant, setInstant] = useState(false);
  const busy = useRef(false);
  const [leave, setLeave] = useState(null);
  const [step, setStep] = useState(0); const stepRef = useRef(0); stepRef.current = step;
  const [stack, setStack] = useState(null); /* stack transition from slide 4 to 5 */
  const [prev, setPrev] = useState(null); const prevStep = useRef(0); /* the leaving slide keeps its content while it slides away */
  const dirRef = useRef(1); /* going back lands on a step slide already finished */
  useEffect(() => { setStep(dirRef.current < 0 ? (STEPS[ALL[i].id] || 0) : (STEP0[ALL[i].id] || 0)); }, [i]);
  const next = useCallback(d => {
    if (busy.current) return;
    const cur = iRef.current, word = d > 0 && PORTALS[ALL[cur].id];
    if (word && cur < shown.length - 1) {
      busy.current = true;
      setPortal({ sel: word, to: cur + 1, fill: THEME[ALL[cur + 1].id] === "s-blue" ? "#013F32" : "#161616" });
      return;
    }
    dirRef.current = d;
    const steps = STEPS[ALL[cur].id] || 0;
    if (d > 0 && stepRef.current < steps) { setStep(x => x + 1); return; }
    const n = Math.min(shown.length - 1, Math.max(0, cur + d));
    if (n === cur) return;
    busy.current = true; setLeave(cur);
    if (d > 0 && STACK[ALL[cur].id]) {
      /* page 5 rises over page 4 as a sheet with a wavy top edge; page 4 stays underneath and sinks back */
      setStack("out");
      setTimeout(() => { document.documentElement.classList.add("instant"); setI(n); setLeave(null); setStack("in"); setTimeout(() => document.documentElement.classList.remove("instant"), 80); }, 950);
      setTimeout(() => { setStack(null); busy.current = false; }, 1800);
      return;
    }
    /* slides move sideways: forward goes right to left, back goes left to right */
    prevStep.current = stepRef.current; setPrev(cur); setLeave(null); setI(n); setTimeout(() => { busy.current = false; setPrev(p => (p === cur ? null : p)); }, 900);
  }, [go]);
  const portalRef = useRef(null); portalRef.current = portal;
  const covered = useCallback(() => {
    const p = portalRef.current; if (!p) return;
    document.documentElement.classList.add("instant");
    setInstant(true); setI(p.to);
    setTimeout(() => { setPortal(null); setInstant(false); document.documentElement.classList.remove("instant"); busy.current = false; }, 520);
  }, []);

  useEffect(() => { if (i > 0 && t0 === null) setT0(Date.now()); }, [i]);
  useEffect(() => { document.documentElement.style.setProperty("--slidebg", ALL[i].id === "checkpoints" ? "#161616" : THEME[ALL[i].id] === "s-blue" ? "#013F32" : "#161616"); }, [i]);
  /* never restore a screen from the address: always start on the title page */
  useEffect(() => { try { if (location.hash) history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }, []);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(id); }, []);
  useEffect(() => {
    const onR = () => setSize({ w: innerWidth, h: innerHeight });
    const onK = e => {
      if (["ArrowDown", "PageDown", " ", "ArrowRight", "Enter"].includes(e.key)) { e.preventDefault(); next(1); }
      else if (["ArrowUp", "PageUp", "ArrowLeft", "Backspace"].includes(e.key)) { e.preventDefault(); next(-1); }
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(shown.length - 1);
      else if (e.key === "n" || e.key === "N") setNotes(v => !v);
      else if (e.key === "r" || e.key === "R") setT0(Date.now());
      else if (e.key === "f" || e.key === "F") { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (er) {} }
    };
    let acc = 0, accT = 0;
    const onW = e => { e.preventDefault(); const t = Date.now(); if (t - accT > 250) acc = 0; accT = t; acc += e.deltaY; if (t - lock.current < 750 || Math.abs(acc) < 40) return; lock.current = t; const d = acc > 0 ? 1 : -1; acc = 0; next(d); };
    let ty = null;
    const ts = e => { ty = e.touches[0].clientY; };
    const te = e => { if (ty === null) return; const d = ty - e.changedTouches[0].clientY; if (Math.abs(d) > 50) next(d > 0 ? 1 : -1); ty = null; };
        addEventListener("resize", onR); addEventListener("keydown", onK); addEventListener("wheel", onW, { passive: false });
    addEventListener("touchstart", ts, { passive: true }); addEventListener("touchend", te);
    return () => { removeEventListener("resize", onR); removeEventListener("keydown", onK); removeEventListener("wheel", onW); removeEventListener("touchstart", ts); removeEventListener("touchend", te); };
  }, [next]);

  const scale = Math.min(size.w / W, size.h / H);
  const s = ALL[i];
  const isBackup = i >= shown.length;
  const elapsed = t0 ? (now - t0) / 1000 : 0;
  const plannedEnd = isBackup ? 720 : starts[i] + s.seconds;
  return h(React.Fragment, null,
    h("div", { className: "viewport" },
      h("div", { className: "track", style: { width: ALL.length * size.w, transform: "translateX(" + (-i * size.w) + "px)" } },
        ALL.map((x, k) => h(Screen, { key: x.id, s: x, on: k === i || k === prev, leaving: k === leave, scale, vh: size.h, step: k === i ? step : prevStep.current, stack: k === leave ? (stack === "out") : (k === i && stack === "in" ? "in" : null) })))),
    stack === "out" ? h("div", { className: "stk-cards", "aria-hidden": true }, h("div", { className: "stk-sheet" },
      h("svg", { viewBox: "0 0 1440 140", preserveAspectRatio: "none" }, h("path", { d: "M0,140 L0,70 C180,10 360,10 540,60 C720,110 900,120 1080,60 C1260,0 1350,20 1440,50 L1440,140 Z" })))) : null,
    h("nav", { className: "bnav", "aria-label": "Slides" },
      h("button", { onClick: () => next(-1), disabled: i === 0, "aria-label": "Previous slide (up or left arrow)" }, h("svg", { viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d: "M15 5l-7 7 7 7", fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" }))),
      h("button", { onClick: () => next(1), disabled: i >= shown.length - 1, "aria-label": "Next slide (down or right arrow)" }, h("svg", { viewBox: "0 0 24 24", "aria-hidden": true }, h("path", { d: "M9 5l7 7-7 7", fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" })))),
    portal ? h(Portal, { key: portal.sel + portal.to, sel: portal.sel, fill: portal.fill, onCovered: covered }) : null,
    notes ? h("div", { className: "notes" }, h("b", null, s.speaker + " · talking points: "), s.notes, h("br"), h("b", null, "Motion: "), s.animation) : null);
}




export default App;
