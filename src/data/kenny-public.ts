export const kenny = {
  name: "KENNY",
  headline: "Intelligence in motion.",
  introduction: "An undergraduate team project on indoor waste collection robotics.",
  researchTitle: "KENNY: An Autonomous Indoor Waste Collection Robot Utilizing Reinforcement Learning, and YOLOv8 for Navigation and Detection.",
  institution: "Camarines Sur Polytechnic Colleges",
  categories: [
    { id: "navigation", label: "Navigation", intro: "Explore a predefined route through a fictional indoor space. It illustrates start, travel, and arrival; it does not reproduce a thesis experiment." },
    { id: "vision", label: "Computer Vision", intro: "See how an interface can distinguish an empty frame from an illustrative detection. These states are selected by you, not inferred by a model." },
    { id: "hardware", label: "Hardware", intro: "Explore the generic roles a mobile robot can combine. The markers do not identify parts or locations on the physical prototype." },
    { id: "application", label: "Mobile Application", intro: "Welcome and dashboard screenshots from the KENNY app. The screens are static images; they do not show live robot status or send commands." },
  ],
} as const;

export const hardwareRoles = [
  { id: "sensing", title: "Sensing", description: "Collects observations from the surrounding environment." },
  { id: "computing", title: "Computing", description: "Interprets inputs and coordinates decisions in a robotic system." },
  { id: "motion", title: "Motion", description: "Turns control requests into movement of the mobile platform." },
  { id: "power", title: "Power", description: "Supplies energy to the systems that need it." },
] as const;

interface MediaBase {
  id: string;
  title: string;
  caption: string;
  provenance: string;
  clearance: "approved" | "pending";
  placement: "hero" | "application" | "gallery";
}

type MediaEntry = MediaBase & (
  | { type: "image"; path: string; alt: string; width: number; height: number; thumbnail?: { path: string; width: number; height: number } }
  | { type: "video"; path: string; poster: string; captions: string; transcript: string; width: number; height: number }
);

// Add only reviewed URLs from src/public-approved/research/kenny after publication clearance.
// Pending entries do not authorize copying their files into the public asset directory.
const manifest: readonly MediaEntry[] = [];
const pathAllowed = (path: string, extensions: string) =>
  new RegExp(`^/research/kenny/[a-z0-9_-]+\\.(${extensions})$`).test(path);

export const approvedKennyMedia = manifest.filter((item) =>
  item.clearance === "approved" && (item.type === "image"
    ? pathAllowed(item.path, "webp|avif|png|jpg|jpeg") &&
      (!item.thumbnail || pathAllowed(item.thumbnail.path, "webp|avif|png|jpg|jpeg"))
    : pathAllowed(item.path, "mp4|webm") && pathAllowed(item.poster, "webp|avif|png|jpg|jpeg") && pathAllowed(item.captions, "vtt")),
);
