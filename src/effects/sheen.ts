// @ts-nocheck
/* Pointer sheen on glow widgets. Ported as-is from the single-file deck. */
export function startSheen(): void {

/* pointer sheen for glow widgets */
{
  const SEL = ".card,.spoke-in,.bt,.col,.node,.tile,.mem,.key .tl-c,.sbar,.seat-c,.orb,.fl";
  let last = null;
  addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(SEL);
    if (last && last !== el) last.style.setProperty("--hl", "0");
    last = el;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
    el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
    el.style.setProperty("--hl", "1");
  }, { passive: true });
}

}
