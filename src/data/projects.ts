export const projectCategories = {
  "computer-vision": "Computer vision",
  "applied-computing": "Applied computing",
  "embedded-systems": "Embedded systems",
  "data-analytics": "Data analytics",
} as const;

type ProjectCategory = keyof typeof projectCategories;

export interface ProjectSummary {
  slug: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  tags: readonly string[];
  status: "Existing project" | "Planned";
  repoUrl?: string;
  featured?: boolean;
  details?: {
    problem: string;
    approach: string;
    evidence: string;
    limitation: string;
    takeaway: string;
  };
}

export const projects: readonly ProjectSummary[] = [
  {
    slug: "kenny-gesture-lab",
    title: "Kenny Gesture Lab",
    category: "computer-vision",
    summary: "A browser demo for hand gesture classification. It displays predicted commands without controlling a robot.",
    status: "Existing project",
    tags: ["MediaPipe", "YOLOv8n", "FastAPI"],
    repoUrl: "https://github.com/johnpatrick1518/KENNY-YOLO",
    featured: true,
    details: {
      problem: "Show how a browser-based demo can turn a webcam frame or uploaded image into a gesture prediction.",
      approach: "MediaPipe locates and crops the hand. YOLOv8n classifies the crop into one of three gesture classes, and FastAPI serves the prediction to the browser.",
      evidence: "The linked repository documents the webcam and upload demo and the command labels it displays.",
      limitation: "The displayed labels do not control a physical robot. No validation score is quoted here; the demo’s validation details need to be checked separately from the thesis.",
      takeaway: "A displayed command tells you what the classifier predicted, not whether a device received or carried out the command.",
    },
  },
  {
    slug: "signal",
    title: "Signal",
    category: "applied-computing",
    summary: "A network monitoring dashboard for viewing device status and tracking latency and uptime over time.",
    status: "Existing project",
    tags: ["FastAPI", "SQLite"],
    repoUrl: "https://github.com/johnpatrick1518/network-monitor",
    featured: true,
    details: {
      problem: "Make device availability and latency trends easier to inspect than a point-in-time status check.",
      approach: "FastAPI and SQLite support network discovery and historical records, with charts, alerts, and CSV exports for review.",
      evidence: "The repository is the supporting reference. The staged dashboard screenshots use synthetic demo data and are not evidence of a real network’s performance.",
      limitation: "This overview makes no claims about monitoring accuracy, reliability, or production use.",
      takeaway: "A dashboard can show how monitoring works with sample data, but real deployment performance requires separate evidence.",
    },
  },
  {
    slug: "esp32-joystick",
    title: "ESP32 Joystick",
    category: "embedded-systems",
    summary: "A browser-based joystick interface for ESP32 motor control.",
    status: "Existing project",
    tags: ["ESP32"],
    repoUrl: "https://github.com/johnpatrick1518/joystick",
    details: {
      problem: "Provide a browser-based input interface for an ESP32 motor-control project.",
      approach: "A browser joystick supplies directional input for motor control. Optional telemetry and watchdog features are described in the project documentation.",
      evidence: "The linked repository is the reference for the browser interface and controller code.",
      limitation: "There is no confirmed hardware test record in the supplied material, so this page does not report response times, movement accuracy, or watchdog performance.",
      takeaway: "An implemented control interface and measured behavior on physical hardware are separate claims.",
    },
  },
  {
    slug: "hand-gesture-recognition",
    title: "Hand Gesture Recognition",
    category: "computer-vision",
    summary: "Experiments in preparing hand gesture data and testing recognition approaches. Not a separate thesis result.",
    status: "Existing project",
    tags: ["YOLOv8", "OpenCV", "MediaPipe", "Flask"],
    repoUrl: "https://github.com/johnpatrick1518/Kenny-YOLOv8-Hand-Gesture",
    details: {
      problem: "Explore preparing gesture data and testing tools for hand gesture recognition.",
      approach: "The repository covers dataset preparation and experiments using YOLOv8, OpenCV, MediaPipe, and Flask.",
      evidence: "The repository documents the experiments. This overview does not reuse Gesture Lab results or the thesis test split as separate evidence.",
      limitation: "The exact overlap with Gesture Lab and the undergraduate research still needs confirmation. No independent accuracy result is claimed.",
      takeaway: "When related projects share data or methods, their results should not be counted as independent evaluations.",
    },
  },
  {
    slug: "bicol-data-analytics",
    title: "Bicol Socioeconomic Data Analytics",
    category: "data-analytics",
    summary: "A proposed study of how population, employment, and poverty indicators vary over time and across comparable areas in Bicol.",
    status: "Planned",
    tags: [],
    featured: true,
  },
];

export const selectedProjects = projects.filter((project) => project.featured);

export const projectPath = (slug: string) => `/projects/${slug}`;
