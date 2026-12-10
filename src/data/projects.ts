export const projectCategories = {
  "computer-vision": "Computer vision",
  "applied-computing": "Applied computing",
  "embedded-systems": "Embedded systems",
  "data-analytics": "Data analytics",
} as const;

type ProjectCategory = keyof typeof projectCategories;

export interface ProjectSummary {
  slug: "kenny-gesture-lab" | "signal" | "esp32-joystick" | "hand-gesture-recognition" | "bicol-data-analytics";
  title: string;
  category: ProjectCategory;
  summary: string;
  tags: readonly string[];
  status: "Existing project" | "Released / Live";
  repoUrl?: string;
  appUrl?: string;
  featured?: boolean;
  release?: { version: string; date: string; commit: string; url: string; metrics: readonly { value: string; label: string }[] };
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
    title: "Bicol Data Observatory",
    category: "data-analytics",
    summary: "A live observatory for exploring socioeconomic indicators, forecasts, and scenarios on a Bicol map. Values are synthetic, not official statistics or evidence for policy decisions.",
    status: "Released / Live",
    appUrl: "https://bicol-data-observatory.streamlit.app",
    repoUrl: "https://github.com/johnpatrick1518/Bicol-Data-Observatory",
    tags: ["Python", "Pandas", "NumPy", "DuckDB", "Plotly", "Streamlit", "Shapely"],
    featured: true,
    release: {
      version: "V1.0.0",
      date: "2026-12-10",
      commit: "e88b4a1329edb8b158955d883828e28412d4339d",
      url: "https://github.com/johnpatrick1518/Bicol-Data-Observatory/releases/tag/v1.0.0",
      metrics: [
        { value: "14", label: "Functional pages" },
        { value: "9", label: "Synthetic datasets" },
        { value: "1,624", label: "Synthetic records" },
        { value: "45", label: "Indicators" },
        { value: "4", label: "Forecasting models" },
        { value: "5", label: "Scenario presets" },
        { value: "6", label: "Provincial geometries" },
        { value: "210", label: "Passing local regression tests" },
        { value: "97.7%", label: "Geographic payload reduction" },
      ],
    },
    details: {
      problem: "Build an observatory for exploring socioeconomic indicators across geographic areas without presenting demonstration data as official statistics.",
      approach: "The Streamlit interface brings mapped indicators, forecasts, and scenario presets together in dark and light themes.",
      evidence: "The verified release passed Python 3.11 Linux CI and browser smoke checks in both themes. The 210 regression tests were run locally.",
      limitation: "Socioeconomic values are synthetic, not evidence for real-world policy. The MIT license applies only to original software. Synthetic datasets, documentation, and branding are all rights reserved; geographic data and third-party assets keep their separate licenses.",
      takeaway: "The observatory demonstrates an analysis workflow without implying that its example values describe real communities.",
    },
  },
];

export const selectedProjects = projects.filter((project) => project.featured);

export const projectPath = (slug: string) => `/projects/${slug}`;
