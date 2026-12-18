"use client";

import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import {
  getOpenProvenance,
  getServerOpenProvenance,
  setOpenProvenance,
  subscribeProvenance,
} from "@/lib/provenance-open-store";
import type { ProvenanceInfo } from "@/lib/provenance";
import { clsx as cn } from "clsx";

/**
 * Wraps a case-study metric (results/decisions/story) in a source-reveal
 * disclosure — the site's highest-signal feature: every number traces to a
 * committed file, and now that trace is one click or tap away instead of
 * buried in content/provenance.md. A real APG disclosure (button +
 * aria-expanded/aria-controls), same pattern as
 * components/triageiq-classify-disclosure.tsx: focus never leaves the
 * trigger, Enter/Space (native button semantics) toggle it exactly like a
 * click, no separate keyboard wiring needed.
 *
 * Production audit (2026-08-22): this used to also open on hover (desktop,
 * pure CSS `group-hover`, independent of the click-toggled `open` boolean).
 * A page with a dozen of these could then show more than one panel at
 * once — tap-pin one, then hover a neighbour — each capable of covering
 * unrelated content, and for a mouse user hovering the very trigger they
 * were about to click, hover's own reveal fired before the click handler's
 * toggle, so the click immediately closed what hover had just opened
 * (visually, nothing happened). Both traced to the same cause: two
 * independent reveal paths racing each other. `open` is now driven by a
 * single click-toggle against a shared store (lib/provenance-open-store.ts)
 * with no hover path at all: opening any one panel closes every other panel
 * in the same render, so at most one is ever visible sitewide, and there is
 * only one interaction to reason about. Opacity-only reveal transition, so
 * it stays on under prefers-reduced-motion by the same rule the
 * project-card hover-recede effect already documents (app/globals.css):
 * opacity carries no motion, only transform/translate do, and this
 * component uses neither.
 */
export function MetricProvenance({
  info,
  label,
  children,
  selfAnchor = true,
}: {
  info: ProvenanceInfo | null;
  /** Accessible name for the disclosure — the metric's own label, not its value. */
  label: string;
  children: React.ReactNode;
  /**
   * When false, this component doesn't establish its own CSS positioning
   * context for the panel — the caller must mark ITS OWN wrapping element
   * (one that contains both this trigger and anything below it, like a
   * sibling label) `relative`, so the panel opens below that whole block
   * instead of directly under the trigger. Fixes the panel landing right on
   * top of the metric's own label, which sits immediately below the value
   * in case-study-page.tsx and headline-stats.tsx alike (production audit,
   * 2026-08-22 — "positioned so it never obscures its own label").
   */
  selfAnchor?: boolean;
}) {
  const panelId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const openId = useSyncExternalStore(
    subscribeProvenance,
    getOpenProvenance,
    getServerOpenProvenance
  );
  const open = openId === panelId;

  // A tap/click anywhere outside this trigger+panel closes it — the case-
  // results grid packs rows tightly enough that an open panel can overlap
  // the metric below it (production audit, 2026-08-22: a mobile-viewport
  // repro found an open panel's own text blocking a click on the next
  // metric's trigger). This can't make that single tap land on the covered
  // trigger — that would require not overlapping at all, a larger change —
  // but it means dismissing is never more than the same one-tap-anywhere
  // gesture, not specifically the original trigger.
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent): void {
      if (getOpenProvenance() !== panelId) return;
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpenProvenance(null);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, panelId]);

  // Escape dismisses the panel and hands focus back to the trigger (APG
  // disclosure/popover). Document-level and attached only while open, so a
  // closed panel never reacts to Escape and a page of a dozen of these adds
  // no idle listeners. Focus is only moved when it is inside this widget or
  // has fallen to <body>: if the user has since tabbed to an unrelated
  // control, Escape closes the panel but must not yank focus away from it.
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key !== "Escape" || getOpenProvenance() !== panelId) return;
      const active = document.activeElement;
      const focusInside =
        !active || active === document.body || !!wrapperRef.current?.contains(active);
      setOpenProvenance(null);
      if (focusInside) triggerRef.current?.focus();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, panelId]);

  /*
   * Horizontal viewport clamp (overflow audit, 2026-09-24).
   *
   * The panel is `absolute left-0` under its trigger, with `w-72
   * max-w-[calc(100vw-3rem)]` capping its own width — but that width clamp
   * has nothing to say about *position*: a trigger sitting far enough right
   * in a line of prose still anchors an 18rem-wide panel that runs past the
   * viewport's right edge, regardless of how narrow the clamp makes it look
   * elsewhere. This is a real, if small (2-4px measured), *scrollable*
   * overflow — document.documentElement.scrollWidth exceeds innerWidth, and
   * window.scrollTo(10000, 0) genuinely moves scrollX, even though the
   * panel is invisible (opacity-0/pointer-events-none) while closed and the
   * site's own `overflow-x: clip` guard on `html` does not suppress it (that
   * guard is documented as unreliable for exactly this shape on the root
   * element — see app/globals.css's "Mobile viewport-expansion guard").
   *
   * Rather than guess a container to clip at (this component is shared
   * across every case study, headline-stats, and search-methodology), clamp
   * the panel's own geometry directly: measure it against the real
   * viewport and shift it back on-screen by exactly the overflow amount, in
   * either direction. Zero shift — and zero visual change — on every
   * trigger that already fits, which is the overwhelming majority.
   * useLayoutEffect so this resolves before paint, not after a visible
   * jump; re-measured on resize since the overflow amount is a function of
   * viewport width, and again once web fonts finish loading — the trigger
   * text reflows under a fallback font first, and a font-load-driven
   * reflow after this effect's first measurement (heavier under CPU load,
   * e.g. the full e2e suite's 800+ concurrent tests) can shift a trigger a
   * few px further right than it measured at mount, which is exactly the
   * intermittent failure this second listener closes. Same pattern
   * site-nav.tsx already uses for its own post-hydration measurement.
   */
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    function clamp(): void {
      if (!panel) return;
      // CI-only failure (2026-09-25): the CSS `max-w-[calc(100vw-3rem)]`
      // class below is not a reliable substitute for this JS-measured
      // clamp on every platform. `100vw` includes the browser's reserved
      // scrollbar-gutter width, which window.innerWidth (the yardstick
      // this effect, e2e/no-horizontal-overflow.spec.ts, and
      // scripts/measure-overflow.mjs all already use) does not — the gutter
      // is 0 on this repo's Windows dev machine (Chromium's headless
      // scrollbar is an overlay there) but nonzero on the Ubuntu CI runner,
      // so a trigger near the right edge produced a panel genuinely
      // ~9px wider than the real viewport in CI while measuring clean
      // locally on every run. Setting an explicit inline maxWidth from
      // window.innerWidth makes the panel's own width agree with the same
      // measurement this effect already uses for position, on every
      // platform — the CSS class stays as the no-JS/SSR fallback only.
      //
      // -64 rather than the CSS class's original -48 (3rem): on
      // /work/multimodal-fashion-recommender specifically, this component's
      // own shift-correction below (measured against this same maxWidth)
      // still left documentElement.scrollWidth exactly 1px over on the
      // Ubuntu CI runner even with the -48 value, deterministically and
      // reproducibly (identical on retry, not a timing flake) — the same
      // font-metric-variance class as the nav fix elsewhere in this PR, on
      // this citation's own text. An extra 16px of margin closes it with
      // real headroom rather than chasing an exact second number.
      panel.style.maxWidth = `${window.innerWidth - 64}px`;
      panel.style.transform = "";
      const rect = panel.getBoundingClientRect();
      // Root-caused via e2e/no-horizontal-overflow.spec.ts's own offender
      // report (gg-portfolio#263, CI run 36123444064): this exact panel
      // (the mmfr NDCG@10/MRR citation) measured shift=0 here — this clamp
      // concluded it already fit — yet the same test's later, separate
      // measurement of document.documentElement.scrollWidth found it 0.5px
      // over window.innerWidth. Confirmed empirically (see this PR's body)
      // that this is not a missed re-clamp: `loadingdone` fires, and this
      // effect does re-run, even when the only font in a load batch errors
      // out — it fires with an empty `event.fontfaces` list rather than not
      // firing at all. The 0.5px is a genuine gap between this measurement
      // and the browser's later, fully-settled sub-pixel layout (rounding,
      // or one more reflow after this callback returns) — targeting exactly
      // zero overflow leaves no room for that gap. SAFETY_MARGIN_PX makes
      // the target "at least this many px inside the viewport", not "at
      // most exactly at its edge", which is the only difference that
      // matters for a sub-pixel-scale drift like this one.
      const SAFETY_MARGIN_PX = 2;
      const overflowRight = rect.right - window.innerWidth + SAFETY_MARGIN_PX;
      const overflowLeft = -rect.left + SAFETY_MARGIN_PX;
      const shift = overflowRight > 0 ? -overflowRight : overflowLeft > 0 ? overflowLeft : 0;
      if (shift !== 0) panel.style.transform = `translateX(${shift}px)`;
    }
    clamp();
    window.addEventListener("resize", clamp);
    // `document.fonts.ready` resolving does not mean every font this page
    // will ever need has already loaded: a family the browser hasn't
    // matched against any rendered text yet stays `unloaded` and is only
    // requested once something on the page actually needs it, which can
    // happen well after the first `ready` resolution (measured directly on
    // /work/multimodal-fashion-recommender: several of `document.fonts`'
    // entries are `unloaded` at the point `ready` first resolves). A single
    // `.then(clamp)` — the previous version of this — only ever catches the
    // first wave, and even re-polling clamp() for a fixed window after that
    // first wave still raced under the e2e suite's real 4-worker CPU
    // contention (measured: 2/20 failures at a 60-frame stabilization poll,
    // same shape as the 1-2/20 this line originally fixed for). `loadingdone`
    // fires on `document.fonts` every time a font finishes loading, for as
    // long as this component is mounted — including any later wave — so
    // re-clamping on that event, not just once after the first `ready`,
    // covers a font that only gets requested after this component's first
    // render. Verified: 0/20 across two independent runs after this change,
    // where the frame-polling version still failed 2/20 each time — see this
    // PR's body for both reproductions.
    if (document.fonts?.ready) void document.fonts.ready.then(clamp);
    document.fonts?.addEventListener("loadingdone", clamp);
    return () => {
      window.removeEventListener("resize", clamp);
      document.fonts?.removeEventListener("loadingdone", clamp);
    };
  });

  if (!info) return <>{children}</>;

  return (
    <span ref={wrapperRef} className={cn("group/prov inline-block", selfAnchor && "relative")}>
      {/* Tap target: min-h-11 keeps the box at 44px or more. -my-2.5 stops
       * that padding from adding layout height, and py-2.5 is what makes the
       * cancellation exact. Layout height is the box minus 20px, so the
       * padding has to supply those 20px. Without py-2.5, a value that wraps
       * past 44px still loses 20px of layout height, and the next element
       * (a results label, a stat caption) is pulled up under its last line.
       * That was live on wrapped stat values at 390px; see
       * e2e/results-value-overlap.spec.ts. */}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpenProvenance(open ? null : panelId)}
        className="focus-visible:outline-ring -my-2.5 inline-flex min-h-11 min-w-11 items-center py-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {/* A plain inline span, not part of the button's own inline-flex
         * layout: text-decoration on an inline-flex box only reliably
         * underlines its first line once the content wraps across more
         * than one — exactly what happened to long "prose"-format values
         * (production audit, 2026-08-22, "the dotted provenance underline
         * on wrapped multi-line display text looks broken"). A plain
         * inline element underlines every wrapped line correctly. */}
        <span
          className={cn(
            "decoration-muted-foreground/60 underline decoration-dotted underline-offset-4 transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out-soft)]",
            "group-hover/prov:decoration-accent"
          )}
        >
          {children}
        </span>
        <span className="sr-only">, show source for {label}</span>
      </button>
      <span
        ref={panelRef}
        id={panelId}
        role="group"
        aria-label={`Source for ${label}`}
        data-open={open}
        // A keyboard user must be able to reach a scrollable region to
        // scroll it (WCAG 2.1.1 / axe's scrollable-region-focusable,
        // production audit 2026-08-22 — the max-h/overflow-y-auto added
        // above for the panel-overlap fix made every one of these a
        // scrollable region, whether or not any given citation is long
        // enough to actually overflow it). -1 while closed: this span stays
        // in the DOM at all times (only opacity/pointer-events toggle), so
        // an unconditional 0 would add an invisible tab stop to every
        // metric on the page even when its panel is shut.
        tabIndex={open ? 0 : -1}
        // The tabIndex above only stops the Tab key. A closed panel is still
        // in the DOM at opacity 0 / width 0, so without this a screen reader
        // in browse mode reads every closed panel's text and reaches its
        // links (PR #325 verifier). `inert` removes the subtree from the
        // accessibility tree and from focus while shut; the trigger's
        // aria-controls pointing at it stays valid. React 19 takes a
        // boolean here and omits the attribute when false.
        inert={!open}
        className={cn(
          // Mobile audit follow-up (2026-08-14): document.documentElement
          // .scrollWidth was registering ink overflow on every case-study
          // route with a "prose"-tier metric whose sourceText (or a
          // structured citation's file path) contains a long unbroken
          // token — a backtick-wrapped path/command with no spaces, most
          // commonly. Neither the panel's own position (left-0 vs.
          // centered — tried and ruled out empirically) nor its
          // max-w-[calc(100vw-3rem)] clamp caused this: the panel's own
          // box already fits within the viewport (confirmed via
          // getBoundingClientRect on every trigger on the worst-case
          // route); the overflow is the *unwrapped text itself* exceeding
          // the panel's own w-72 box internally (panel.scrollWidth was up
          // to 473px against a 288px offsetWidth), which counts toward the
          // document's ink overflow even though the panel is invisible
          // (opacity-0/pointer-events-none) while closed. break-words on
          // both text children below forces a break inside an otherwise
          // unbroken token instead of letting it run past the box —
          // fixes the true cause; see the two className additions below.
          // Closed = a zero-width, overflow-hidden, borderless box (hardening
          // for the intermittent ~1-2px overflow on /work/multimodal-fashion-
          // recommender at 375px). A closed panel used to keep its full w-72
          // box and rely on the JS clamp above to stay inside the viewport,
          // but that clamp only runs after hydration: before it, with the
          // real web fonts swapped in, the invisible box hung 1.75px past the
          // right edge and any measurement landing in that window saw real,
          // scrollable overflow. Size and border now apply only while open
          // (opacity is the only transitioned property, so the snap is
          // invisible), which makes the closed state fit by construction;
          // the clamp re-runs on open because this effect runs every render.
          // max-h + overflow-y-auto, gated to data-open=true only
          // (production audit, 2026-08-22): the longest sourceText entries
          // could grow tall enough to overlap the next metric down on a
          // single-column (mobile) layout, covering its trigger — capping
          // the box and scrolling long content internally bounds how far
          // any one panel can reach. Gated so a CLOSED panel is never a
          // scrollable region at all: axe's scrollable-region-focusable
          // check reads computed overflow regardless of the opacity-0/
          // pointer-events-none visual hiding below, so an unconditional
          // overflow-y-auto flagged every closed panel on every route.
          "border-border/60 bg-popover shadow-card-hover pointer-events-none absolute left-0 top-full z-20 mt-[var(--space-2)] w-0 max-w-[calc(100vw-3rem)] overflow-hidden rounded-lg border-0 p-0 text-left font-sans text-caption normal-case opacity-0 transition-opacity duration-[var(--dur-fast)] ease-[var(--ease-out-soft)]",
          "data-[open=true]:pointer-events-auto data-[open=true]:opacity-100 data-[open=true]:max-h-64 data-[open=true]:w-72 data-[open=true]:overflow-x-auto data-[open=true]:overflow-y-auto data-[open=true]:border data-[open=true]:p-4"
        )}
      >
        <p className="text-muted-foreground font-mono text-[11px] tracking-eyebrow uppercase">
          {info.tier === "structured" ? "Verified source" : "Cited in provenance.md"}
        </p>
        <p className="text-foreground mt-1.5 leading-relaxed break-words">{info.sourceText}</p>
        {/*
          Confidence distinction (GG, 2026-08-06): a "structured" ref comes
          straight from content/metrics.json (machine-refreshed via a
          reviewed PR, carries a real commit_sha) — its citations are exact,
          so they render as clean, clickable file links below. A "prose" ref
          only ever had the sourceText above, parsed out of provenance.md's
          free-text Source cell by this component's own regex-based parser —
          that parser's guess at which file/line it refers to is NOT
          rendered as a citation, because a wrong citation next to a real
          number is worse than no citation. GG's launch-review round three:
          no link at all for this tier either, not even to provenance.md
          itself — a hiring-facing surface with a repo-file link off every
          uncertain number reads as sending the reader to go check my work,
          which the sourceText above already states plainly enough on its
          own.
        */}
        {info.tier === "structured" && info.citations.length > 0 && (
          <ul className="mt-[var(--space-2-5)] flex flex-col gap-[var(--space-1)]">
            {info.citations.map((c) => (
              <li key={`${c.file}:${c.line ?? ""}`} className="font-mono text-[11px] break-words">
                {c.url ? (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={open ? undefined : -1}
                    className="text-accent focus-visible:outline-ring underline decoration-1 underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {c.file}
                    {c.line ? `:${c.line}` : ""} ↗
                  </a>
                ) : (
                  <span className="text-muted-foreground">
                    {c.file}
                    {c.line ? `:${c.line}` : ""}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="text-muted-foreground mt-[var(--space-2-5)] text-[11px]">
          {info.tier === "structured" && info.citations.some((c) => c.commitSha) && (
            <>commit {info.citations.find((c) => c.commitSha)?.commitSha?.slice(0, 7)} · </>
          )}
          {info.measuredAt ? `measured ${info.measuredAt}` : `verified against source ${info.verifiedAt}`}
        </p>
      </span>
    </span>
  );
}
