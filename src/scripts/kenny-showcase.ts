export function mountKennyTabs(root: ParentNode = document) {
  const listeners = new AbortController();
  for (const exhibit of root.querySelectorAll<HTMLElement>("[data-kenny-tabs]")) {
    const list = exhibit.querySelector<HTMLElement>("[data-kenny-tablist]");
    const tabs = [...exhibit.querySelectorAll<HTMLButtonElement>("[data-kenny-tab]")];
    const panels = tabs.map((tab) => exhibit.querySelector<HTMLElement>(`#${tab.getAttribute("aria-controls")}`));
    if (!list || !tabs.length || panels.some((panel) => !panel)) continue;
    const select = (index: number, focus = false) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute("aria-selected", String(active));
        const panel = panels[i];
        if (!panel) return;
        panel.hidden = !active;
        panel.tabIndex = active ? 0 : -1;
        if (!active) panel.dispatchEvent(new Event("kenny:panel-hidden"));
      });
      if (focus) tabs[index].focus({ preventScroll: true });
    };
    list.setAttribute("role", "tablist");
    tabs.forEach((tab, i) => {
      tab.setAttribute("role", "tab");
      panels[i]?.setAttribute("role", "tabpanel");
      panels[i]?.setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", () => select(i), { signal: listeners.signal });
      tab.addEventListener("keydown", (event) => {
        const next = event.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length :
          event.key === "ArrowRight" ? (i + 1) % tabs.length :
          event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
        if (next === null) return;
        event.preventDefault();
        select(next, true);
      }, { signal: listeners.signal });
    });
    select(0);
    list.hidden = false;
  }
  return () => listeners.abort();
}

export function mountKennyRoutes(root: ParentNode = document) {
  const listeners = new AbortController();
  const dispose: (() => void)[] = [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const demo of root.querySelectorAll<HTMLElement>("[data-kenny-route]")) {
    const path = demo.querySelector<SVGPathElement>("[data-route-line]");
    const marker = demo.querySelector<SVGCircleElement>("[data-route-marker]");
    const controls = demo.querySelector<HTMLElement>("[data-route-controls]");
    const play = demo.querySelector<HTMLButtonElement>("[data-route-play]");
    const reset = demo.querySelector<HTMLButtonElement>("[data-route-reset]");
    const status = demo.querySelector<HTMLElement>("[data-route-status]");
    if (!path || !marker || !controls || !play || !reset || !status) continue;
    const length = path.getTotalLength();
    let progress = 0;
    let startedAt = 0;
    let frame = 0;
    let playing = false;
    const draw = () => {
      const { x, y } = path.getPointAtLength(length * progress);
      marker.setAttribute("cx", String(x));
      marker.setAttribute("cy", String(y));
    };
    const labels = (message: string) => {
      play.textContent = reduced.matches
        ? progress >= 1 ? "Restart route" : "Advance route"
        : playing ? "Pause route" : progress >= 1 ? "Replay route" : progress > 0 ? "Resume route" : "Play route";
      status.textContent = message;
    };
    const pause = (message = "Route paused.") => {
      playing = false;
      cancelAnimationFrame(frame);
      labels(message);
    };
    const tick = (now: number) => {
      if (!playing) return;
      progress = Math.min(1, (now - startedAt) / 6100);
      draw();
      if (progress >= 1) pause("Destination reached.");
      else frame = requestAnimationFrame(tick);
    };
    play.addEventListener("click", () => {
      if (reduced.matches) {
        progress = progress >= 1 ? 0 : Math.min(1, (Math.floor(progress * 4 + .001) + 1) / 4);
        draw();
        labels(progress === 1 ? "Destination reached." : progress === 0 ? "Ready at start." : `Route waypoint ${Math.round(progress * 4)} of 4.`);
      } else if (playing) pause();
      else {
        if (progress === 1) progress = 0;
        startedAt = performance.now() - progress * 6100;
        playing = true;
        labels("Playing illustrative route.");
        frame = requestAnimationFrame(tick);
      }
    }, { signal: listeners.signal });
    reset.addEventListener("click", () => { progress = 0; draw(); pause("Ready at start."); }, { signal: listeners.signal });
    reduced.addEventListener("change", () => pause("Route ready to continue."), { signal: listeners.signal });
    demo.closest("[data-kenny-panel]")?.addEventListener("kenny:panel-hidden", () => {
      if (playing) pause();
    }, { signal: listeners.signal });
    document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); }, { signal: listeners.signal });
    window.addEventListener("pagehide", () => { if (playing) pause(); }, { signal: listeners.signal });
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && playing) pause();
    }) : undefined;
    observer?.observe(demo);
    dispose.push(() => { cancelAnimationFrame(frame); observer?.disconnect(); });
    labels("Ready at start.");
    controls.hidden = false;
  }
  return () => { listeners.abort(); dispose.forEach((cleanup) => cleanup()); };
}
