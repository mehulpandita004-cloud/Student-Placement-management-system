export const COMPANY_TYPES = ['All', 'Product-based', 'Service-based']

export const INTEREST_OPTIONS = [
  'Software Engineering',
  'Cloud & DevOps',
  'Data & AI',
  'Enterprise Consulting',
  'Frontend & Product Design',
  'Cybersecurity & Systems',
]

export const BRANCH_OPTIONS = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL']

/**
 * Illustrative placement reference profiles for major campus recruiters.
 * Note: Role examples, preparation topics, and eligibility notes are general reference
 * guides only and do not represent verified live openings or official compensation packages.
 */
export const COMPANIES_DATA = [
  {
    slug: 'google',
    name: 'Google',
    industry: 'Cloud, Search & AI Technology',
    companyType: 'Product-based',
    shortDescription:
      'Global technology leader building search, cloud infrastructure, Android, and generative AI platforms.',
    overview:
      'Google focuses on large-scale distributed systems, consumer products, developer ecosystems, and foundational AI research. Campus hiring generally emphasizes algorithmic problem-solving, clean code architecture, and collaborative engineering mindset.',
    popularRoles: [
      'Software Engineer (University Graduate)',
      'Site Reliability Engineer (SRE)',
      'Cloud Technical Solutions Engineer',
      'Application Engineer',
    ],
    requiredSkills: [
      'Data Structures & Algorithms',
      'C++ / Java / Python / Go',
      'System Design Fundamentals',
      'Operating Systems & Networking',
      'SQL & Distributed Databases',
    ],
    interests: ['Software Engineering', 'Cloud & DevOps', 'Data & AI'],
    preferredBranches: ['CSE', 'IT', 'ECE'],
    suggestedMinCgpa: 7.5,
    eligibilityNote:
      'Eligibility varies by role, graduation year, and active campus drive guidelines. Typically requires strong academic standing in Computer Science or related quantitative disciplines; check the official Google Careers portal for verified requirements.',
    interviewRounds: [
      {
        stage: 'Online Coding Assessment',
        detail:
          'Timed algorithmic and data structure problems testing efficiency and edge-case handling.',
      },
      {
        stage: 'Technical Interviews (2–3 Rounds)',
        detail:
          'Live coding on trees, graphs, dynamic programming, and complexity analysis.',
      },
      {
        stage: 'Googleyness & Leadership Evaluation',
        detail:
          'Behavioral scenarios exploring teamwork, ambiguity handling, and ownership.',
      },
    ],
    preparation: {
      technical: [
        'Practice medium-to-hard graph, tree, DP, and sliding-window problems without IDE autocomplete.',
        'Articulate time and space complexity trade-offs clearly before coding.',
        'Review OS concurrency basics, DBMS indexing, and clean modular coding style.',
      ],
      hr: [
        'Prepare structured STAR stories demonstrating collaboration and conflict resolution.',
        'Be ready to discuss projects where you handled ambiguous requirements.',
        'Explain engineering decisions and lessons learned from past bugs or setbacks.',
      ],
    },
    careersUrl: 'https://www.google.com/about/careers/applications/',
    brand: {
      initials: 'G',
      bg: 'bg-blue-50',
      text: 'text-[#2563EB]',
      ring: 'ring-blue-200',
    },
  },
  {
    slug: 'microsoft',
    name: 'Microsoft',
    industry: 'Enterprise Software & Cloud',
    companyType: 'Product-based',
    shortDescription:
      'Enterprise and consumer software pioneer powering Azure cloud, productivity suites, and AI developer tools.',
    overview:
      'Microsoft hires university graduates across cloud infrastructure, productivity software, security, and applied AI teams. Campus assessments look for strong CS fundamentals, structured debugging, and product empathy.',
    popularRoles: [
      'Software Engineer',
      'Support Engineer / Cloud Engineer',
      'Program Manager (University Grad)',
      'Data & Applied Scientist',
    ],
    requiredSkills: [
      'Data Structures & Algorithms',
      'C# / Java / C++ / Python',
      'Object-Oriented Design',
      'Cloud & Web Fundamentals',
      'DBMS & Operating Systems',
    ],
    interests: [
      'Software Engineering',
      'Cloud & DevOps',
      'Data & AI',
      'Cybersecurity & Systems',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    suggestedMinCgpa: 7.0,
    eligibilityNote:
      'Specific CGPA, branch, and backlog criteria depend on each campus drive or role posting. Always verify exact qualifications on Microsoft Careers or official placement notices.',
    interviewRounds: [
      {
        stage: 'Online Technical Test',
        detail:
          'Coding questions focusing on arrays, strings, trees, and logical problem solving.',
      },
      {
        stage: 'Technical Rounds (2 Rounds)',
        detail:
          'DSA coding, low-level OOP design, and deep dive into academic or internship projects.',
      },
      {
        stage: 'AA (As Appropriate) / Hiring Manager Round',
        detail:
          'High-level problem solving, system thinking, and cultural alignment conversation.',
      },
    ],
    preparation: {
      technical: [
        'Master recursion, linked lists, trees, hash maps, and object-oriented class design.',
        'Be prepared to walk through architecture and trade-offs of your flagship project.',
        'Brush up on basic REST APIs, databases, and multithreading concepts.',
      ],
      hr: [
        'Show growth mindset, curiosity, and willingness to learn new tech stacks.',
        'Explain how you incorporate feedback during team projects.',
        'Align your answers with real-world user impact and accessibility.',
      ],
    },
    careersUrl: 'https://careers.microsoft.com/',
    brand: {
      initials: 'MS',
      bg: 'bg-sky-50',
      text: 'text-[#142B4D]',
      ring: 'ring-sky-200',
    },
  },
  {
    slug: 'amazon',
    name: 'Amazon',
    industry: 'E-Commerce & Cloud Computing',
    companyType: 'Product-based',
    shortDescription:
      'Global commerce, logistics, and AWS cloud infrastructure leader driven by high-scale distributed engineering.',
    overview:
      'Amazon recruits freshers across retail technology, AWS cloud services, and fulfillment automation. Interviews combine strong algorithmic coding with Amazon Leadership Principles behavioral evaluations.',
    popularRoles: [
      'Software Development Engineer (SDE-I)',
      'Cloud Support Associate',
      'Business Intelligence Engineer',
      'Quality Assurance Engineer',
    ],
    requiredSkills: [
      'Data Structures & Algorithms',
      'Java / C++ / Python',
      'Object-Oriented Programming',
      'Distributed Systems Basics',
      'SQL & Linux Fundamentals',
    ],
    interests: ['Software Engineering', 'Cloud & DevOps', 'Data & AI'],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    suggestedMinCgpa: 7.0,
    eligibilityNote:
      'Degree, graduation batch, and academic requirements vary by role and location. Verify active eligibility directly on Amazon Jobs before applying.',
    interviewRounds: [
      {
        stage: 'Online Assessment (Coding + Workstyle)',
        detail:
          'Two coding problems, debugging/work simulation, and leadership-style behavioral prompts.',
      },
      {
        stage: 'Technical Interviews (2–3 Rounds)',
        detail:
          'Data structures, optimization, OOP design, and Leadership Principles behavioral questions.',
      },
      {
        stage: 'Bar Raiser Round',
        detail:
          'Comprehensive evaluation of engineering rigor and long-term ownership principles.',
      },
    ],
    preparation: {
      technical: [
        'Focus heavily on trees, graphs, heaps, greedy algorithms, and clean OOP code.',
        'Write bug-free, readable code and test edge cases aloud during interviews.',
        'Understand basic scalability concepts like caching, load balancing, and indexing.',
      ],
      hr: [
        'Prepare 4–5 detailed STAR stories mapped to Customer Obsession, Ownership, and Dive Deep.',
        'Quantify outcomes in your project examples wherever possible.',
        'Reflect honestly on mistakes and what you changed afterward.',
      ],
    },
    careersUrl: 'https://www.amazon.jobs/',
    brand: {
      initials: 'A',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      ring: 'ring-amber-200',
    },
  },
  {
    slug: 'infosys',
    name: 'Infosys',
    industry: 'IT Services & Digital Consulting',
    companyType: 'Service-based',
    shortDescription:
      'Global digital services and consulting enterprise delivering cloud, enterprise modernization, and AI solutions.',
    overview:
      'Infosys conducts large-scale campus recruitment across multiple engineering tracks, including foundational systems engineering and specialized digital programming roles. Training is supported through structured onboarding programs.',
    popularRoles: [
      'Systems Engineer',
      'Digital Specialist Engineer (DSE)',
      'Specialist Programmer',
      'Operations Executive',
    ],
    requiredSkills: [
      'Core Programming (Java / Python / C)',
      'SQL & Relational Databases',
      'Aptitude & Logical Reasoning',
      'Web Development Basics',
      'Communication Skills',
    ],
    interests: [
      'Software Engineering',
      'Enterprise Consulting',
      'Cloud & DevOps',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    suggestedMinCgpa: 6.0,
    eligibilityNote:
      'Academic percentage/CGPA thresholds and backlog rules are published per campus drive or off-campus track. Consult official Infosys Careers announcements for current norms.',
    interviewRounds: [
      {
        stage: 'Online Aptitude & Coding Test',
        detail:
          'Quantitative reasoning, verbal ability, pseudocode, and coding problems (higher difficulty for specialist tracks).',
      },
      {
        stage: 'Technical Interview',
        detail:
          'Programming fundamentals, DBMS queries, OOP concepts, and academic project walkthrough.',
      },
      {
        stage: 'HR Discussion',
        detail:
          'Communication assessment, location flexibility, and career motivation.',
      },
    ],
    preparation: {
      technical: [
        'Strengthen core Java/Python syntax, loops, arrays, strings, and basic recursion.',
        'Practice SQL joins, group by queries, and normalization concepts.',
        'Know every detail of your final-year or mini project.',
      ],
      hr: [
        'Prepare a crisp 60-second self-introduction highlighting skills and adaptability.',
        'Demonstrate readiness to learn enterprise technologies and relocate if required.',
        'Stay calm and articulate clearly during scenario questions.',
      ],
    },
    careersUrl: 'https://www.infosys.com/careers/',
    brand: {
      initials: 'IN',
      bg: 'bg-sky-50',
      text: 'text-[#0284C7]',
      ring: 'ring-sky-200',
    },
  },
  {
    slug: 'tcs',
    name: 'TCS',
    industry: 'IT Services & Enterprise Technology',
    companyType: 'Service-based',
    shortDescription:
      'Leading global IT services, consulting, and business solutions organization serving enterprise clients worldwide.',
    overview:
      'Tata Consultancy Services (TCS) recruits graduates across foundational, digital, and advanced engineering tracks through national qualifier assessments and campus programs.',
    popularRoles: [
      'Assistant System Engineer',
      'Software Developer (Digital Track)',
      'Full Stack / Cloud Engineer (Prime Track)',
      'Data & Analytics Associate',
    ],
    requiredSkills: [
      'C / Java / Python Programming',
      'Quantitative & Logical Aptitude',
      'DBMS & SQL Queries',
      'Software Engineering Basics',
      'Problem Solving',
    ],
    interests: [
      'Software Engineering',
      'Enterprise Consulting',
      'Data & AI',
      'Cloud & DevOps',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    suggestedMinCgpa: 6.0,
    eligibilityNote:
      'Eligibility guidelines—including gap limits, academic marks, and backlog rules—are detailed in official TCS NextStep / NQT drive notifications.',
    interviewRounds: [
      {
        stage: 'TCS National Qualifier Test (NQT) / Aptitude & Coding',
        detail:
          'Evaluates numerical, verbal, reasoning ability, and hands-on coding proficiency.',
      },
      {
        stage: 'Technical + Managerial Interview',
        detail:
          'Covers programming logic, database concepts, project architecture, and situational judgment.',
      },
      {
        stage: 'HR Interview',
        detail:
          'Verifies background, communication clarity, and alignment with company values.',
      },
    ],
    preparation: {
      technical: [
        'Practice timed aptitude sections alongside array and string coding exercises.',
        'Revise SDLC models, OOP pillars, and SQL CRUD/join operations.',
        'Be ready to explain emerging tech trends (cloud, AI, cybersecurity) in simple terms.',
      ],
      hr: [
        'Research TCS core areas and prepare thoughtful questions for the panel.',
        'Highlight teamwork, reliability, and willingness to work across domains.',
        'Be honest and consistent with details on your resume.',
      ],
    },
    careersUrl: 'https://www.tcs.com/careers',
    brand: {
      initials: 'TCS',
      bg: 'bg-indigo-50',
      text: 'text-[#142B4D]',
      ring: 'ring-indigo-200',
    },
  },
  {
    slug: 'accenture',
    name: 'Accenture',
    industry: 'Management & Technology Consulting',
    companyType: 'Service-based',
    shortDescription:
      'Global professional services firm combining strategy, consulting, cloud engineering, and digital transformation.',
    overview:
      'Accenture hires university talent into software engineering, cloud, and technology consulting roles. Assessments emphasize cognitive agility, coding logic, and client-ready communication.',
    popularRoles: [
      'Associate Software Engineer',
      'Application Development Associate',
      'Cloud & Infrastructure Analyst',
      'Business & Integration Arch Associate',
    ],
    requiredSkills: [
      'Programming Logic & Pseudocode',
      'Java / Python / JavaScript',
      'Cloud & Networking Basics',
      'MS Office & Analytical Thinking',
      'Verbal & Written Communication',
    ],
    interests: [
      'Enterprise Consulting',
      'Software Engineering',
      'Cloud & DevOps',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    suggestedMinCgpa: 6.5,
    eligibilityNote:
      'Eligibility depends on specific campus recruitment cycles and role tiers. Refer to official Accenture Campus Careers notices for confirmed rules.',
    interviewRounds: [
      {
        stage: 'Cognitive & Technical Assessment',
        detail:
          'Logical reasoning, pseudocode, networking/cloud fundamentals, and MS Office basics.',
      },
      {
        stage: 'Coding Assessment',
        detail:
          'Practical programming challenges testing logic and clean output.',
      },
      {
        stage: 'Communication & Combined Interview',
        detail:
          'Spoken clarity evaluation followed by a project-oriented technical and HR conversation.',
      },
    ],
    preparation: {
      technical: [
        'Practice dry-running pseudocode with bitwise, loop, and array edge cases.',
        'Review fundamental cloud concepts (IaaS, PaaS, SaaS) and networking basics.',
        'Prepare a clear explanation of your role in team academic projects.',
      ],
      hr: [
        'Focus on clear pronunciation, active listening, and structured responses.',
        'Showcase adaptability and client-focused problem solving.',
        'Give examples of leading or supporting college clubs or hackathons.',
      ],
    },
    careersUrl: 'https://www.accenture.com/in-en/careers',
    brand: {
      initials: 'AC',
      bg: 'bg-violet-50',
      text: 'text-violet-700',
      ring: 'ring-violet-200',
    },
  },
  {
    slug: 'wipro',
    name: 'Wipro',
    industry: 'IT Services & Business Process',
    companyType: 'Service-based',
    shortDescription:
      'Multinational technology services and consulting company driving cloud, engineering, and cybersecurity delivery.',
    overview:
      'Wipro offers structured fresher engineering programs across application development, testing, infrastructure, and digital operations, focusing on strong fundamentals and continuous upskilling.',
    popularRoles: [
      'Project Engineer',
      'Software Engineer Trainee',
      'Cloud & Infrastructure Engineer',
      'Cybersecurity Analyst Trainee',
    ],
    requiredSkills: [
      'Java / Python / C++',
      'Aptitude & Essay Writing',
      'SQL & DBMS Basics',
      'OOP Fundamentals',
      'Testing & Debugging Basics',
    ],
    interests: [
      'Software Engineering',
      'Cloud & DevOps',
      'Cybersecurity & Systems',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    suggestedMinCgpa: 6.0,
    eligibilityNote:
      'Academic percentages, backlog policies, and graduation year criteria are defined per hiring program on Wipro Careers.',
    interviewRounds: [
      {
        stage: 'Online Assessment (Aptitude + Coding + Essay)',
        detail:
          'Tests quantitative aptitude, logical reasoning, coding logic, and written communication.',
      },
      {
        stage: 'Technical Interview',
        detail:
          'Evaluates language fundamentals, database basics, and academic projects.',
      },
      {
        stage: 'HR Interview',
        detail:
          'Covers career goals, flexibility, and cultural fit.',
      },
    ],
    preparation: {
      technical: [
        'Practice writing clean, error-free essays alongside coding problems.',
        'Review core concepts of your primary programming language and basic SQL.',
        'Prepare concise explanations of challenges overcome in college projects.',
      ],
      hr: [
        'Articulate why you want to start your career in enterprise IT services.',
        'Highlight dependability, time management, and continuous learning.',
        'Confirm your willingness for shift or location flexibility if asked.',
      ],
    },
    careersUrl: 'https://careers.wipro.com/',
    brand: {
      initials: 'W',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      ring: 'ring-emerald-200',
    },
  },
  {
    slug: 'cognizant',
    name: 'Cognizant',
    industry: 'IT Services & Digital Operations',
    companyType: 'Service-based',
    shortDescription:
      'Digital engineering and IT consulting company modernizing enterprise platforms, data systems, and cloud applications.',
    overview:
      'Cognizant recruits freshers across GenC, GenC Elevate, and GenC Next tracks depending on coding depth and technical specialization, supporting enterprise software delivery across industries.',
    popularRoles: [
      'Programmer Analyst Trainee',
      'Software Engineer (GenC Next / Elevate)',
      'Cloud & DevOps Trainee',
      'Quality Engineering & Assurance Analyst',
    ],
    requiredSkills: [
      'Java / Python / C#',
      'SQL & Database Modeling',
      'Web Technologies (HTML/CSS/JS)',
      'Problem Solving & Aptitude',
      'Communication Skills',
    ],
    interests: [
      'Software Engineering',
      'Enterprise Consulting',
      'Data & AI',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'],
    suggestedMinCgpa: 6.0,
    eligibilityNote:
      'Specific eligibility rules differ across GenC hiring tracks and college drives. Refer to official Cognizant Careers updates for verified rules.',
    interviewRounds: [
      {
        stage: 'Aptitude & Communication Assessment',
        detail:
          'Analytical reasoning, quantitative aptitude, and spoken/written communication checks.',
      },
      {
        stage: 'Skill / Coding Assessment',
        detail:
          'Hands-on coding and SQL challenges tailored to the hiring track.',
      },
      {
        stage: 'Technical & HR Panel',
        detail:
          'Combined evaluation of coding fundamentals, database logic, and team readiness.',
      },
    ],
    preparation: {
      technical: [
        'Practice SQL queries alongside string and array manipulation problems.',
        'Be confident explaining OOP concepts with real code examples.',
        'Review basic HTML/CSS/JavaScript or web backend concepts if listed on your resume.',
      ],
      hr: [
        'Demonstrate enthusiasm for learning enterprise stacks and agile teamwork.',
        'Prepare clear examples of handling deadlines during exams or projects.',
        'Keep answers concise and positive.',
      ],
    },
    careersUrl: 'https://careers.cognizant.com/',
    brand: {
      initials: 'CG',
      bg: 'bg-blue-50',
      text: 'text-[#1D4ED8]',
      ring: 'ring-blue-200',
    },
  },
  {
    slug: 'deloitte',
    name: 'Deloitte',
    industry: 'Advisory, Audit & Tech Consulting',
    companyType: 'Service-based',
    shortDescription:
      'Global professional services network delivering risk advisory, enterprise technology, cloud, and analytics consulting.',
    overview:
      'Deloitte hires engineering and business graduates into Technology Consulting, Risk & Financial Advisory, and Audit Analytics roles, valuing analytical clarity, business acumen, and technical execution.',
    popularRoles: [
      'Analyst — Technology Consulting',
      'Associate Solution Advisor',
      'Cyber Risk Analyst',
      'Data & Analytics Consultant',
    ],
    requiredSkills: [
      'SQL, Python & Data Analysis',
      'Business & Case Thinking',
      'Cloud & ERP Fundamentals',
      'Cybersecurity Awareness',
      'Executive Communication',
    ],
    interests: [
      'Enterprise Consulting',
      'Data & AI',
      'Cybersecurity & Systems',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH'],
    suggestedMinCgpa: 6.5,
    eligibilityNote:
      'Role-specific qualifications (such as Deloitte USI / India campus drives) are communicated directly through official Deloitte recruitment channels.',
    interviewRounds: [
      {
        stage: 'Online Aptitude & Technical MCQ',
        detail:
          'Logical reasoning, verbal comprehension, coding basics, and domain-relevant questions.',
      },
      {
        stage: 'Group Discussion / Case Exercise',
        detail:
          'Evaluates structured thinking, teamwork, and persuasive communication.',
      },
      {
        stage: 'Technical & Leadership Interview',
        detail:
          'Deep dive into analytics/tech projects, business scenarios, and consulting mindset.',
      },
    ],
    preparation: {
      technical: [
        'Strengthen SQL, Excel/data interpretation, and fundamentals of your preferred language.',
        'Understand how technology solves business problems (automation, security, cloud migration).',
        'Review your resume projects from both technical and business-impact angles.',
      ],
      hr: [
        'Practice structured group discussion etiquette—listen, build on others, summarize clearly.',
        'Showcase professionalism, leadership, and client communication readiness.',
        'Prepare thoughtful reasons for choosing consulting over pure product engineering.',
      ],
    },
    careersUrl: 'https://www2.deloitte.com/global/en/careers.html',
    brand: {
      initials: 'D',
      bg: 'bg-slate-100',
      text: 'text-[#142B4D]',
      ring: 'ring-slate-300',
    },
  },
  {
    slug: 'capgemini',
    name: 'Capgemini',
    industry: 'IT Consulting & Digital Engineering',
    companyType: 'Service-based',
    shortDescription:
      'European-headquartered global consulting and engineering partner accelerating cloud, AI, and digital transformation.',
    overview:
      'Capgemini hires university graduates across software engineering, cloud services, and digital engineering tracks, emphasizing structured logic, pseudocode skills, and adaptability.',
    popularRoles: [
      'Software Engineer / Analyst',
      'Senior Analyst (Differential Track)',
      'Cloud & DevOps Engineer',
      'Embedded & Engineering Services Associate',
    ],
    requiredSkills: [
      'Pseudocode & Algorithmic Logic',
      'Java / Python / C++',
      'DBMS & Computer Networks',
      'Cloud & Agile Basics',
      'English Communication',
    ],
    interests: [
      'Software Engineering',
      'Enterprise Consulting',
      'Cloud & DevOps',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'],
    suggestedMinCgpa: 6.0,
    eligibilityNote:
      'Exact campus drive criteria (academic thresholds, active backlogs, and branch permissions) are announced per hiring cycle on Capgemini Careers.',
    interviewRounds: [
      {
        stage: 'Pseudocode & Technical MCQ Round',
        detail:
          'Tests code tracing, data structures basics, and networking/DBMS fundamentals.',
      },
      {
        stage: 'Game-Based & Communication Assessment',
        detail:
          'Evaluates pattern recognition, cognitive speed, and spoken/written clarity.',
      },
      {
        stage: 'Technical + HR Interview',
        detail:
          'Covers core programming concepts, project details, and work readiness.',
      },
    ],
    preparation: {
      technical: [
        'Practice tracing C/Java pseudocode with pointers, recursion, and bitwise operators.',
        'Revise basic OSI layers, SQL queries, and OOP principles.',
        'Prepare clear demos or walkthroughs of your academic projects.',
      ],
      hr: [
        'Be ready to talk about teamwork and adapting to cross-functional environments.',
        'Communicate concisely during spoken assessment rounds.',
        'Show interest in long-term growth within enterprise consulting.',
      ],
    },
    careersUrl: 'https://www.capgemini.com/careers/',
    brand: {
      initials: 'CP',
      bg: 'bg-cyan-50',
      text: 'text-cyan-700',
      ring: 'ring-cyan-200',
    },
  },
  {
    slug: 'ibm',
    name: 'IBM',
    industry: 'Hybrid Cloud, Enterprise AI & Consulting',
    companyType: 'Product-based',
    shortDescription:
      'Enterprise hybrid cloud and AI technology pioneer powering Red Hat, watsonx, quantum research, and global consulting.',
    overview:
      'IBM recruits graduates across Software Labs, Infrastructure Systems, and IBM Consulting, blending product engineering opportunities with enterprise cloud and AI innovation.',
    popularRoles: [
      'Associate Systems Engineer',
      'Software Developer (IBM Labs)',
      'Cloud & DevOps Engineer',
      'Data Scientist / AI Engineer',
    ],
    requiredSkills: [
      'Java / Python / Go',
      'Linux, Containers & Cloud Basics',
      'Data Structures & Algorithms',
      'REST APIs & Databases',
      'Analytical Problem Solving',
    ],
    interests: [
      'Cloud & DevOps',
      'Data & AI',
      'Software Engineering',
      'Enterprise Consulting',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    suggestedMinCgpa: 6.5,
    eligibilityNote:
      'Eligibility varies between IBM Software Labs and IBM Consulting tracks. Always check official IBM Careers listings for verified role requirements.',
    interviewRounds: [
      {
        stage: 'Coding & Cognitive Assessment',
        detail:
          'Hands-on programming tasks, SQL/Linux fundamentals, and analytical reasoning.',
      },
      {
        stage: 'Technical Interview',
        detail:
          'Evaluates data structures, API design, cloud/OS concepts, and project depth.',
      },
      {
        stage: 'Managerial & HR Discussion',
        detail:
          'Explores problem-solving ownership, ethics, and career alignment.',
      },
    ],
    preparation: {
      technical: [
        'Build fluency in Python/Java coding along with Linux shell and Git basics.',
        'Understand REST APIs, microservices basics, and containerization concepts (Docker).',
        'Be prepared to discuss data handling or AI/cloud projects on your resume.',
      ],
      hr: [
        'Highlight curiosity around open-source technologies and enterprise reliability.',
        'Share examples of solving technical bottlenecks independently or in teams.',
        'Align with IBM’s culture of continuous learning and responsible technology.',
      ],
    },
    careersUrl: 'https://www.ibm.com/careers',
    brand: {
      initials: 'IBM',
      bg: 'bg-blue-50',
      text: 'text-[#142B4D]',
      ring: 'ring-blue-200',
    },
  },
  {
    slug: 'adobe',
    name: 'Adobe',
    industry: 'Digital Media & Creative Cloud',
    companyType: 'Product-based',
    shortDescription:
      'Global creative software and digital experience leader behind Creative Cloud, Document Cloud, and Firefly AI.',
    overview:
      'Adobe recruits engineering talent for high-performance desktop/web applications, computer graphics, cloud services, and generative media AI, valuing strong CS fundamentals and craftsmanship.',
    popularRoles: [
      'Member of Technical Staff (MTS-I)',
      'Software Development Engineer',
      'Frontend / Product Engineer',
      'Machine Learning Engineer',
    ],
    requiredSkills: [
      'Data Structures & Algorithms',
      'C++ / Java / JavaScript / TypeScript',
      'OS, Memory Management & Concurrency',
      'Web Performance & UI Engineering',
      'Problem Solving & Math',
    ],
    interests: [
      'Software Engineering',
      'Frontend & Product Design',
      'Data & AI',
    ],
    preferredBranches: ['CSE', 'IT', 'ECE'],
    suggestedMinCgpa: 7.5,
    eligibilityNote:
      'Campus and university graduate requirements vary by program (such as SheCodes or standard campus drives). Check Adobe Careers for official criteria.',
    interviewRounds: [
      {
        stage: 'Online Coding & Aptitude Test',
        detail:
          'Algorithmic coding tasks combined with quantitative and CS theory MCQs.',
      },
      {
        stage: 'Technical Interviews (2–3 Rounds)',
        detail:
          'Deep DSA problem solving, C++/JS internals, OS concepts, and puzzle-style logic.',
      },
      {
        stage: 'Director / Engineering Manager Round',
        detail:
          'System design fundamentals, product sense, and cultural alignment.',
      },
    ],
    preparation: {
      technical: [
        'Master C++ pointers/memory or JavaScript event loop internals depending on role.',
        'Practice arrays, dynamic programming, bit manipulation, and tree traversals.',
        'Be ready to talk about UI performance, clean architecture, and product polish.',
      ],
      hr: [
        'Show genuine passion for building user-centric creative or digital products.',
        'Walk through how you balance speed with code quality.',
        'Prepare examples of creative problem solving outside standard coursework.',
      ],
    },
    careersUrl: 'https://www.adobe.com/careers.html',
    brand: {
      initials: 'Ad',
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      ring: 'ring-rose-200',
    },
  },
]
