import { profile } from "./profile";
import { projectPath } from "./projects";

export const technologies = ["Python", "YOLOv8", "OpenCV", "MediaPipe", "ESP32", "SQL", "SQLite", "FastAPI", "GitHub"];
export const interests = ["Artificial intelligence", "Computer vision", "Data analytics", "Robotics", "Applied computing"];
export const milestones = [
  { value: "04", label: "Year Level", note: "BS Computer Science" },
  { value: "04", label: "Existing Software Projects", note: "Software archive" },
  { value: "01", label: "Undergraduate Team Thesis", note: "Collaborative research" },
  { value: "162", label: "Minimum OJT Hours Required", note: "February–March 2027 target" },
];

export const specializations = [
  { title: "Artificial Intelligence", description: "Exploring how computer vision turns an image into a useful prediction, and where that prediction stops being reliable.", skills: ["Hand localization", "Image classification", "Model evaluation"], tags: ["Python", "YOLOv8", "MediaPipe"], motif: "vision", href: projectPath("kenny-gesture-lab") },
  { title: "Data Science and Analytics", description: "Making records easier to inspect, compare, and explain through queries and visual summaries.", skills: ["Data preparation", "Querying", "Visualization"], tags: ["SQL", "SQLite", "Python"], motif: "signal", href: projectPath("signal") },
  { title: "Robotics and Embedded Systems", description: "Exploring the bridge between interface inputs and embedded controllers without treating a prototype as validated hardware.", skills: ["Interface prototyping", "Directional input", "Embedded control concepts"], tags: ["ESP32", "Motor control"], motif: "embedded", href: projectPath("esp32-joystick") },
  { title: "Applied Computing Research and Development", description: "Building focused software prototypes to test assumptions, integrate components, and document what remains uncertain.", skills: ["Software prototyping", "API development", "Version control"], tags: ["FastAPI", "Python", "GitHub"], motif: "layers", href: "/projects" },
] as const;

export const processStages = [
  { title: "Research", description: "Make the problem specific enough to investigate. Read what has already been tried, identify constraints, and decide what a useful result would look like.", deliverables: ["Problem Definition", "Literature Review", "Requirements", "Feasibility"] },
  { title: "Experiment", description: "Test the smallest version of the idea. Prepare inputs, try candidate approaches, and record what changes the result.", deliverables: ["Dataset Preparation", "Model Training", "Prototyping", "Experimentation"] },
  { title: "Develop", description: "Turn the promising pieces into a working system. Make the interfaces explicit and debug how the pieces behave together.", deliverables: ["Programming", "System Integration", "Debugging", "Development"] },
  { title: "Evaluate", description: "Compare what happened with what was expected. Document limitations as well as results, then use the evidence to choose the next iteration.", deliverables: ["Testing", "Evaluation", "Documentation", "Iteration"] },
] as const;

export const journalTopics = [
  { title: "Building My Professional Technical Portfolio", category: "Engineering notes", motif: "layers" },
  { title: "Understanding Hand Gesture Classification with YOLOv8", category: "Computer vision", motif: "vision" },
  { title: "Exploring Network Data Visualization with Signal", category: "Data visualization", motif: "signal" },
] as const;

export const faq = [
  { question: "What areas of computer science do you specialize in?", answer: "My coursework and projects focus on applied AI and computer vision, data analytics, embedded systems, and software prototyping." },
  { question: "Are you available for internship opportunities?", answer: "Yes. I’m targeting an on-site internship beginning in February or March 2027. My program requires at least 162 OJT hours." },
  { question: "What is KENNY?", answer: "KENNY is an undergraduate team research project on indoor waste collection robotics. It is separate from the public Kenny Gesture Lab software demo.", link: { href: "/research/kenny", label: "Read the public research overview" } },
  { question: "Where can I explore your source code?", answer: "My GitHub profile hosts the public repositories. The project archive also links to the relevant source code from each project page.", link: { href: profile.github, label: "Explore GitHub" } },
  { question: "Can I access your résumé and research materials?", answer: "The public résumé is available as a PDF. Detailed thesis results, manuscript, datasets, and prototype media are not published here.", link: { href: "/resume", label: "View the public résumé" } },
] as const;
