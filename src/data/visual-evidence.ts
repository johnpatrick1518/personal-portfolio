import signalDashboard from "../../public/images/signal/dashboard.webp?url";
import signalDevice from "../../public/images/signal/device-detail.webp?url";

export const signalGallery = {
  id: "signal-gallery",
  title: "Signal demo screenshots",
  note: "Synthetic demo only. Device names, network identifiers, alerts, uptime and latency values are simulated, not real network measurements.",
  images: [
    {
      src: signalDashboard,
      width: 1720,
      height: 1452,
      title: "dashboard overview",
      alt: "Signal’s demo dashboard showing status counters, a device inventory, and an activity feed for simulated devices.",
    },
    {
      src: signalDevice,
      width: 1720,
      height: 1200,
      title: "device detail",
      alt: "Signal’s synthetic laptop detail view with uptime summaries, a latency chart, and an availability timeline.",
    },
  ],
} as const;
