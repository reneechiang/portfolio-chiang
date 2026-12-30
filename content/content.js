// Every word on the site lives here, so all views stay in sync.

export const profile = {
  name: "Renee Chiang",
  tagline: "Computer Science and Software Engineering student, UW Bothell",
  description:
    "Portfolio of Renee Chiang, Computer Science and Software Engineering student at UW Bothell.",
};

export const links = [
  {
    label: "Email",
    text: "eenerwc@outlook.com",
    href: "mailto:eenerwc@outlook.com",
  },
  {
    label: "LinkedIn",
    text: "linkedin.com/in/reneewchiang",
    href: "https://www.linkedin.com/in/reneewchiang",
  },
  {
    label: "GitHub",
    text: "github.com/reneechiang",
    href: "https://github.com/reneechiang",
  },
];

export const resume = {
  label: "Download resume (PDF)",
  href: "/resume.pdf",
  fileName: "Renee-Chiang-Resume.pdf",
};

export const education = [
  {
    school: "University of Washington Bothell",
    degree: "B.S. Computer Science and Software Engineering",
    date: "Expected December 2027",
    honors:
      "4.0/4.0 GPA, 3x Quarterly Dean’s List, 2025-2026 Annual Dean’s List",
  },
];

export const experience = [
  {
    company: "Northrop Grumman",
    role: "Software Engineering Intern",
    detail: "Space sector, Aurora, CO",
    date: "Incoming Summer 2027",
  },
];

// `award`, `note`, `highlights` (up to three lines) and `screenshots` are
// optional. Each screenshot is { src, alt, width, height }, with its file in
// public/images/projects/.
export const projects = [
  {
    id: "roradar",
    title: "RoRadar",
    event: "UWBHacks 2026",
    pitch:
      "A Roblox safety tool that helps parents look out for their kids online.",
    award: "Human Experience track winner",
    role: "Team project",
    stack: ["TypeScript", "Next.js", "Tailwind CSS", "Supabase", "Auth0"],
    links: [
      { label: "GitHub", href: "https://github.com/jacobArquiza/RoRadar" },
      { label: "Demo", href: "https://roradar.vercel.app" },
    ],
  },
  {
    id: "moonshot",
    title: "Moonshot",
    event: "DubHacks 2026",
    pitch: "What if one good landing patch could find other spots like it?",
    note: "Built for the SpaceX and Perceptron sponsor tracks",
    role: "Team project",
    stack: [
      "React",
      "TypeScript",
      "Three.js",
      "Python",
      "FastAPI",
      "SQLite",
      "Grok",
      "Perceptron",
      "Cursor",
    ],
    links: [
      { label: "Devpost", href: "https://devpost.com/software/lunalens" },
    ],
  },
];

// `exit` is the letter on the Skills station's exit sign, and `icon` names
// the pictogram on each of the group's tiles (see components/art/Pictograms.js).
export const skills = [
  {
    exit: "A",
    icon: "code",
    group: "Languages",
    items: [
      "Python",
      "Java",
      "JavaScript",
      "TypeScript",
      "C",
      "C++",
      "R",
      "SQL",
      "MATLAB",
      "HTML/CSS",
    ],
  },
  {
    exit: "B",
    icon: "blocks",
    group: "Frameworks & Libraries",
    items: ["React", "Next.js", "Node.js", "Tailwind CSS"],
  },
  {
    exit: "C",
    icon: "tools",
    group: "Developer Tools",
    items: [
      "Git",
      "VS Code",
      "Linux",
      "Docker",
      "Jira",
      "Figma",
      "Supabase",
      "Auth0",
      "Vercel",
    ],
  },
  {
    exit: "D",
    icon: "chart",
    group: "Data & Analytics",
    items: ["Tableau", "Power BI", "Excel"],
  },
];

export const about = {
  boardTitle: "Station information",
  bio: [
    "I’m Renee, a Computer Science and Software Engineering student at the University of Washington Bothell, graduating in December 2027.",
    "Leading and training teammates in fast-paced jobs taught me to stay calm in busy moments, explain things clearly and solve problems on the spot, and I bring that same approach to software.",
    "I love building clean, responsive interfaces that feel intuitive to use, backed by code that’s efficient and easy to follow.",
    "Working in aerospace has always been one of my biggest goals, and in summer 2027 I’ll take a real step toward it as a software engineering intern in Northrop Grumman’s space sector.",
  ],
  posters: [
    { id: "piano", title: "Piano", line: "Off one keyboard and onto another." },
    {
      id: "cube",
      title: "Rubik’s cube",
      line: "Always one algorithm away from solved.",
    },
    { id: "f1", title: "Formula 1", line: "Race weekends are non-negotiable." },
    { id: "reading", title: "Reading", line: "Usually halfway through a book." },
  ],
};

// The Wingyan Line's stops, in riding order. `id` also names the station's
// tile colour variable in globals.css (--tile-about and so on).
export const stations = [
  { id: "about", name: "About" },
  { id: "experience", name: "Experience" },
  { id: "projects", name: "Projects" },
  { id: "skills", name: "Skills" },
  { id: "resume", name: "Resume" },
  { id: "contact", name: "Contact" },
];

// Words drawn inside the scene art (signs, boards, floor markings).
export const art = {
  platform: {
    // The stop the ride starts from, before the six section stations.
    stationName: "Wingyan",
    platformNumber: "1",
    // Followed by the last station's name: "to Contact".
    towards: "to",
    nextTrains: ["3 min", "8 min"],
    // The first train's time ticking down as the visitor waits
    countdown: ["3 min", "2 min", "1 min", "Arriving"],
    // Shown until the board shows the visitor's local time.
    clockPlaceholder: "--:--",
    mindTheGap: "Please mind the gap",
    fireHose: "Fire hose",
    // Car 1, door 3: the label on the screen door
    doorNumber: "1-3",
    // Painted on the side of each train car
    carNumbers: ["1101", "1102"],
  },
  gate: {
    // The hanging sign above the fare gates
    sign: "Wingyan Line",
    exit: "Exit",
    exitLetter: "A",
    // Plain shop signs in the concourse, in title case like real signage:
    // what each one sells, no brands
    shops: {
      bank: "Bank",
      bakery: "Bakery",
      cafe: "Sandwiches & Coffee",
      store: "Convenience Store",
      pharmacy: "Health & Beauty",
    },
    storeBadge: "24",
    stationMap: "Station Map",
    systemMap: "System Map",
    addValue: "Add Value",
    tickets: "Tickets",
  },
  // Neon shop signs on the street corner seen from the train at night:
  // what each shop is, no brands
  street: {
    neon: ["Noodles", "Pharmacy", "Hotel", "Bakery", "Tea House"],
  },
  // The platform at each section station
  station: {
    exit: "Exit",
    exitLetter: "B",
    stationMap: "Station map",
    help: "Help",
  },
  // The Wingyan card, Renee's own transit card
  card: {
    name: "Wingyan Line",
  },
  train: {
    // The decal across the top of each door leaf
    mindTheGap: "Please mind the gap",
    prioritySeat: "Priority seat",
  },
};

// Headings, buttons and other interface text.
export const ui = {
  sections: {
    education: "Education",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    contact: "Contact",
  },
  recruiterToggle: {
    label: "Recruiter view",
    ride: "Ride",
    recruiter: "Recruiter",
  },
  themeToggle: "Night mode",
  sound: {
    button: "Sound settings",
    master: "Master",
    ambience: "Ambience",
    effects: "Effects",
    mute: "Mute",
    unmute: "Unmute",
  },
  ride: {
    title: "The Wingyan Line",
  },
  gate: {
    // The Wingyan card's button label at the fare gate
    card: "Tap your Wingyan card on the reader",
    skip: "Skip intro",
  },
  platform: {
    skip: "Skip intro",
  },
  train: {
    intro: "Choose a stop to ride there.",
  },
  station: {
    routeMap: "Wingyan Line route map",
    backToTrain: "Back to train",
    // The title on the Experience station's route strip
    careerLine: "Career line",
    // On each Projects poster, followed by the project's name for screen
    // readers, and on its detail card
    viewProject: "View project",
    close: "Close",
    exit: "Exit",
    resumePreview: "Resume preview",
    openResume: "Open the resume in a new tab",
    printTicket: "Print ticket",
    // The sign over the Resume station's window, and the printed ticket
    serviceCentre: "Customer Service",
    ticketTitle: "Resume",
    ticketNote: "Tap to download again",
    // Flips the Wingyan card at the Contact station
    turnOver: "Turn over the card",
    copyEmail: "Copy email",
    copied: "Copied",
  },
};
