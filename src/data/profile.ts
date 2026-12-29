export const profile = {
  name: "Abhishek Vishwakarma",
  location: "Kolkata, India",
  role: "Software Engineer",
  bio: "I work on route optimization, medical image processing and web deployment, with a focus on cloud infrastructure and cybersecurity.",
  education:
    "B.Tech in Computer Science & Engineering (IoT and Cybersecurity including Blockchain Technology)",
  school: "Future Institute of Technology (MAKAUT) · 8.39 CGPA",
  skills: [
    "Python",
    "Java",
    "C++",
    "Linux / Kali Linux",
    "SQL",
    "Networking Fundamentals & Security Principles",
    "Web Development & Cloudflare",
  ],
  links: {
    GitHub: "https://github.com/frostflameii",
    Email: "abhishekvishwakarmakv01@gmail.com",
    Website: "https://tukrihandicrafts.in",
    LinkedIn: "https://www.linkedin.com/in/abhishek-vishwakarma-530629212/",
    Resume: "/resume.pdf",
    Paper: "https://doi.org/10.1109/OTCON65728.2025.11071003",
    Certificate: "https://coursera.org/share/c8e3cd9c523ac61aba35244423d11bd1",
    Site: "https://frostflameii-portfolio.pages.dev",
  },
  projects: [
    {
      title:
        "A Fuzzy-Based Harmony Search Method for Optimizing the Traveling Salesman Problem",
      tag: "Research · OTCON 2025",
      summary:
        "I co-authored this paper, published in the 2025 4th OPJU International Technology Conference (OTCON) on Smart Computing for Innovation and Advancement in Industry 5.0. Our method integrates triangular fuzzy numbers and the Best Non-Fuzzy Performance (BNP) method into Harmony Search to handle uncertainty in route optimization.",
      id: "research",
      links: ["Paper"],
    },
    {
      title: "Derm.AI",
      tag: "Medical image processing",
      summary:
        "Derm.AI processes dermatological images using automated hair removal and inpainting, U-Net for skin lesion segmentation, and Supervised Contrastive Learning to improve region classification.",
      id: "derm",
      links: [],
    },
    {
      title: "Tukri Handicrafts",
      tag: "Web deployment",
      summary:
        "I deployed Tukri Handicrafts on a custom domain, tuned Cloudflare performance and security settings, and integrated Google Search Console.",
      id: "tukri",
      links: ["Website"],
    },
  ],
  demo: "The browser playground is a research-inspired demo. It uses a separate 27-rule Sugeno fuzzy controller and does not reproduce the paper’s method.",
  track: [
    {
      name: "GATE 2026 Qualified",
      detail: "Computer Science & Information Technology",
      links: [],
    },
    {
      name: "Google Cybersecurity Professional Certificate",
      detail:
        "Completed all 9 courses covering Python automation, Linux, SQL, networking, threat detection and risk management.",
      links: ["Certificate"],
    },
    {
      name: "GDG Cloud Kolkata",
      detail:
        "Active developer community participant · Build with AI Kolkata 2026, Agentic Premier League, GDG Leads Assemble",
      links: [],
    },
  ],
} as const;
export type LinkKey = keyof typeof profile.links;
export const provided = (s: string) => !!s && !s.startsWith("[");
