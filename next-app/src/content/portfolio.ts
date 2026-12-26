/**
 * Everything the site says lives here. Edit this file to change the content.
 * Matches the resume dated 25 December 2026.
 */
import type { Education, Experience, Project, Service, SkillGroup } from "./types";

export const profile = {
  name: "Himanshu Nagose",
  role: "Flutter Developer",
  location: "Bhopal, India",
  email: "himanshunagose6264@gmail.com",
  github: "https://github.com/himanshunagose",
  linkedin: "https://www.linkedin.com/in/himanshu-nagose-474378240/",
  resume: "/Himanshu-Nagose-Resume.pdf",
  intro: "Flutter developer with 3 years of combined experience: 2+ years full time and 1 year freelance. I build responsive Android and iOS apps with Dart, REST APIs and Firebase notifications.",
  headline: "Flutter developer for Android and iOS, with 3 years of combined experience: 2+ years full time, 1 year freelance.",
  about: [
    "I started with freelance Flutter work in October 2023 and joined Innovativebiz Technologies full time a year later. Since then I have worked on apps that real people install, including Mera Agent, which is live on Google Play and the App Store.",
    "Most of my day goes into the parts users only notice when they break: loading and error states, sessions that expire, a notification that has to open the right screen. I like getting those right.",
    "Alongside work I am pursuing an M.Tech in Computer Science and learning how AI features and LLM APIs fit into mobile products."
  ]
};

export const experience: Experience[] = [
  {
    role: "Flutter Developer",
    org: "Innovativebiz Technologies Pvt. Ltd.",
    site: "https://innovativebiz.in/",
    from: "October 2024",
    to: "Present",
    summary: "Building and maintaining Flutter apps for Android and iOS with backend and product teams.",
    points: [
      "Build responsive Flutter interfaces and reusable widgets",
      "Integrate REST APIs, JSON serialization and Dart models with loading, empty and error states",
      "Debug app lifecycle, navigation, session and authentication flows, and reactive UI state",
      "Work with backend and product teams on feature requirements, API behavior and user journeys"
    ]
  },
  {
    role: "Freelance Flutter Developer",
    org: "Independent",
    from: "October 2023",
    to: "October 2024",
    summary: "Developed Flutter mobile applications on a freelance basis.",
    points: []
  }
];

export const education: Education[] = [
  {
    degree: "M.Tech, Computer Science & Engineering",
    school: "Technocrats Institute of Technology, Bhopal",
    when: "2025 – Present",
    note: "Currently pursuing"
  },
  {
    degree: "B.Tech, Computer Science",
    school: "Sagar Institute of Science Technology and Research, Bhopal",
    when: "2021 – 2025",
    note: "CGPA 7.61"
  }
];

export const skills: SkillGroup[] = [
  {
    name: "Mobile",
    items: [
      "Flutter",
      "Dart",
      "Android and iOS",
      "Responsive UI",
      "Reusable widgets",
      "App lifecycle",
      "Asynchronous programming",
      "MVC and MVVM"
    ]
  },
  {
    name: "State management",
    items: [
      "Provider",
      "GetX",
      "signals_flutter"
    ]
  },
  {
    name: "Integration",
    items: [
      "REST APIs",
      "JSON serialization",
      "Dart models",
      "Error handling",
      "Firebase Cloud Messaging",
      "Push and local notifications",
      "Deep linking",
      "Token-based authentication",
      "Session management"
    ]
  },
  {
    name: "Data and SDKs",
    items: [
      "SQLite",
      "Hive",
      "SharedPreferences",
      "Google Maps",
      "Geolocator",
      "Workmanager",
      "app_links"
    ]
  },
  {
    name: "Tools",
    items: [
      "Git",
      "GitHub",
      "Postman",
      "Android Studio",
      "VS Code",
      "Xcode",
      "Mobile debugging",
      "Claude Code",
      "Antigravity"
    ]
  }
];

/** Shown at the construction site, never mixed with skills. */
export const learning: SkillGroup[] = [
  {
    name: "AI in mobile apps",
    items: [
      "AI-enabled mobile apps",
      "LLM API integration",
      "RAG concepts"
    ]
  },
  {
    name: "More Flutter",
    items: [
      "BLoC/Cubit",
      "Riverpod",
      "Firebase Authentication",
      "Firestore",
      "Crashlytics",
      "Automated testing",
      "Mobile security"
    ]
  },
  {
    name: "Around the app",
    items: [
      "CI/CD",
      "Docker",
      "AWS",
      "TypeScript",
      "PostgreSQL"
    ]
  }
];

export const services: Service[] = [
  {
    name: "Build",
    text: "Flutter apps for Android and iOS, from first screen to store-ready build.",
    items: [
      "Flutter mobile app development",
      "Android and iOS development",
      "Responsive UI implementation"
    ]
  },
  {
    name: "Connect",
    text: "Wire your app to the services it depends on.",
    items: [
      "REST API integration",
      "Firebase integration",
      "Push notification integration"
    ]
  },
  {
    name: "Improve",
    text: "Pick up an existing Flutter codebase and make it better.",
    items: [
      "Improvements to existing apps",
      "Bug fixing and maintenance"
    ]
  }
];

export const projects: Project[] = [
  {
    slug: "mera-agent",
    place: "mera-agent",
    title: "Mera Agent",
    kind: "Real estate, live on both stores",
    role: "Flutter Developer, Innovativebiz Technologies",
    line: "An app that helps property brokers in India list, match and follow up on deals.",
    problem: "Brokers juggle listings and buyer inquiries across calls and notebooks. Mera Agent keeps both in one place and matches them.",
    did: [
      "Built Flutter screens for the mobile app",
      "Integrated REST APIs",
      "Worked on property matching and broker community features",
      "Managed state with Provider and GetX",
      "Worked with Firebase, SQLite and Google Maps"
    ],
    product: [
      "Matching by location, property type, listing type, budget and size",
      "Voice input and a choice of Indian languages",
      "Match alerts and follow-up reminders",
      "Built-in dialer"
    ],
    tech: [
      "Flutter",
      "Dart",
      "REST APIs",
      "Firebase",
      "Provider",
      "GetX",
      "SQLite",
      "Google Maps"
    ],
    links: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=com.My_agent.mera_agent"
      },
      {
        label: "App Store",
        href: "https://apps.apple.com/in/app/mera-agent/id6757910738"
      }
    ]
  },
  {
    slug: "edtech-mobile-app",
    place: "edtech",
    title: "EdTech mobile app",
    kind: "Professional work, anonymized",
    role: "Flutter Developer",
    line: "Student and parent app flows, with notifications that open the exact lesson, quiz or assignment.",
    problem: "Students and parents need to land on the right content from a notification or link, and pick up where they left off.",
    did: [
      "Built student and parent application flows",
      "Implemented Firebase Cloud Messaging and local notification routing using payloads",
      "Added deep links to lessons, quizzes and assignments",
      "Integrated student and parent dashboards and learning progress APIs",
      "Implemented video playback resume and background synchronization",
      "Handled authentication and sessions"
    ],
    product: [],
    tech: [
      "Flutter",
      "Dart",
      "Firebase Cloud Messaging",
      "Local notifications",
      "Deep linking",
      "REST APIs"
    ],
    links: [],
    note: "Client name, code and screenshots are withheld for confidentiality."
  },
  {
    slug: "smart-attendance",
    place: "attendance",
    title: "Smart Attendance",
    kind: "Public source code",
    role: "Flutter Developer, own repository",
    line: "GPS attendance that only accepts a punch-in from inside the office radius.",
    problem: "Attendance taken on a phone is only useful if it proves the person was at the office.",
    did: [
      "Validated attendance by GPS against an office radius",
      "Built role-based employee and admin dashboards",
      "Added office location picking on Google Maps",
      "Used Geolocator for position and distance, with Provider for state"
    ],
    product: [],
    tech: [
      "Flutter",
      "Dart",
      "Google Maps",
      "Geolocator",
      "Provider",
      "Hive"
    ],
    links: [
      {
        label: "Source on GitHub",
        href: "https://github.com/himanshunagose/smart_attendance"
      }
    ]
  },
  {
    slug: "grocery-delivery",
    place: "grocery",
    title: "Grocery Delivery",
    kind: "Public source code",
    role: "Flutter Developer, own repository",
    line: "Food and grocery ordering flow: sign in, browse, fill a cart, check out.",
    problem: "A complete ordering flow, from onboarding to order summary.",
    did: [
      "Built authentication, cart, checkout and payment screens",
      "Managed state and routing with GetX",
      "Added light and dark themes and multi-language support"
    ],
    product: [],
    tech: [
      "Flutter",
      "Dart",
      "GetX",
      "Hive"
    ],
    links: [
      {
        label: "Source on GitHub",
        href: "https://github.com/himanshunagose/Food_Grocery-app"
      }
    ],
    note: "Checkout and payment are interface only; no real payments are processed."
  },
  {
    slug: "skill-connect-pro",
    place: "skill-connect",
    title: "Skill Connect Pro",
    kind: "Public source code",
    role: "Flutter Developer, own repository",
    line: "Post a job or find one that fits your skills. Front end only, with local storage.",
    problem: "A front-end exploration of matching tasks to people by skill.",
    did: [
      "Built job listing, job creation, chat and profile screens",
      "Managed state with Provider",
      "Stored data on the device"
    ],
    product: [],
    tech: [
      "Flutter",
      "Dart",
      "Provider",
      "SharedPreferences",
      "Hive"
    ],
    links: [
      {
        label: "Source on GitHub",
        href: "https://github.com/himanshunagose/Skills_connect_to"
      }
    ],
    note: "Front end only; there is no backend."
  }
];
