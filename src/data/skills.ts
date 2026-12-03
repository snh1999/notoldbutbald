import type { Project, Skill, SkillCategory } from './types';
import { projects } from './projects';

const ghLink = (repo: string) => `https://github.com/snh1999/${repo}`;

/**
 * Names and categories from the resume. Fill `short` (and `status`, `detail`) per skill.
 * Link skills to projects through each project's `skills[]`, using these exact names.
 */
export const skills: Skill[] = [
  {
    slug: 'c',
    name: 'C',
    category: 'language',
    status: 'rusty',
    firstUsed: 2015,
    preparationNeeded: 'days',
    aliases: [
      'c++',
      'cpp',
      'graphics.h',
      'dsa',
      'data structures',
      'algorithms',
      'oop',
      'object oriented programming',
      'structured programming',
    ],
    links: [{ label: 'Back2School', url: ghLink('Back2School') }],
    short: 'Where it all started: a book, college and university labs.',
    detail: `
    My programming journey started in 2015 with a book on C.
    Then university kept it going, with structured programming (two semesters), object oriented programming, and data structures labs were all in C/C++.
    My OOP lab project, Back2School, was a graphics.h game built from two childhood paper games (dots filling and paper cricket).
    I plan to write some C again to get into systems programming soon.`,
  },
  {
    slug: 'csharp',
    name: 'C#',
    category: 'language',
    status: 'rusty',
    firstUsed: 2020,
    preparationNeeded: 'weeks',
    aliases: ['unity', 'game dev', 'ludo', 'compiler', 'dotnet', '.net'],
    links: [
      { label: 'Ludo Game', url: ghLink('ludo_project') },
      { label: 'Compiler', url: ghLink('dacomp') },
    ],
    short: 'Two Unity games, and an unfinished compiler.',
    detail: `Our graphics course required the project to be in either Blender or Unity.
    I picked Unity (build a Ludo Game) there and another Unity game during industrial training.
    I also followed a compiler tutorial (dacomp), but I could not complete it as I joined my job, and later I could not justify investing more time in it.`,
  },
  {
    slug: 'sql',
    name: 'SQL',
    category: 'language',
    status: 'comfortable',
    firstUsed: 2019,
    preparationNeeded: 'none',
    aliases: [
      'database',
      'dbms',
      'rdbms',
      'queries',
      'raw sql',
      'relational',
      'relational database',
      'database management system',
      'relational database management system',
      'joins',
    ],
    links: [{ label: 'TGUI', url: ghLink('tgui') }],
    short: 'DBMS course to migration scripts.',
    detail: `ORMs have written most of my SQL since the DBMS courses, unless some complex migration required me to write SQL code.
      Recently in TGUI I chose to use raw SQL queries as a challenge.`,
  },
  {
    slug: 'javascript',
    name: 'JavaScript',
    category: 'language',
    status: 'comfortable',
    firstUsed: 2020,
    preparationNeeded: 'none',
    aliases: [
      'js',
      'es6',
      'javascript.info',
      'auth',
      'authentication',
      'authorization',
      'security',
      'mvc',
      'factory pattern',
      'hashing',
      'cors',
      'xss',
      'sanitization',
    ],
    short: 'The base for my work on the web side.',
    detail: `JavaScript just clicked better for me compared to Java or C when I started with node.js development.
    javascript.info resources later filled the gaps, which helped me gain strong base and confidence for everything JS based. Since TypeScript, I have mostly skipped plain JS.`,
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    category: 'language',
    status: 'active',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['ts', 'types', 'static typing'],
    links: [
      { label: 'Catest', url: ghLink('catest') },
      { label: 'Bug2Progress', url: ghLink('bug2progress-frontend') },
      { label: 'Interview Khichuri', url: ghLink('interview-khichuri-web') },
    ],
    short: 'My main language since 2022.',
    detail: `I started learning it with the Angular basics.
      TypeScript felt natural with my JS basics, and scalablility and DX was just better. Now I avoid plain JS.`,
  },
  {
    slug: 'python',
    name: 'Python',
    category: 'language',
    status: 'comfortable',
    firstUsed: 2021,
    preparationNeeded: 'none',
    aliases: ['py', 'ocr', 'research', 'thesis', 'machine learning', 'moviepy'],
    short: 'Research and early interviews, now picking up API development.',
    detail: `We used Python for our undergraduate research (an end-to-end OCR system) thanks to the huge Mahcine Learning ecosystem around it.
    I also used it in my earlier interviews, before TypeScript became my main stack. Recently I started learning FastAPI.`,
  },
  {
    slug: 'java',
    name: 'Java',
    category: 'language',
    status: 'rusty',
    firstUsed: 2019,
    preparationNeeded: 'day',
    aliases: ['jvm', 'oop', 'servlet', 'hyperskill', 'jetbrains academy', 'jblog'],
    short: 'Android development to Spring Boot.',
    detail: `I started exploring Java in the Mobile application development (Android) and Web architecture course took it to the web concepts.
     Hyperskill web development track later made it stick.`,
  },
  {
    slug: 'rust',
    name: 'Rust',
    category: 'language',
    status: 'active',
    firstUsed: 2023,
    preparationNeeded: 'days',
    aliases: ['rustlang', 'cargo', 'cli', 'cmd_cat', 'tldr', 'systems'],
    links: [
      { label: 'cmd_cat', url: ghLink('cmd_cat') },
      { label: 'TGUI', url: ghLink('tgui') },
    ],
    short: 'The memory safety and fantastic Tauri.',
    detail: `I wanted to learn either Rust or Go.
    GoLang confused me for some reason, and Rust was different enough from the languages I knew (the "blazing fast" part might have been motivational), so it sort of clicked.
    My first project in pure Rust was cmd_cat, a tldr++ client, as I was still afraid of the command line back then (wrong command, wrong terminal, wrong file path), so I wanted a tool that explains commands.`,
  },
  {
    slug: 'nodejs',
    name: 'Node.js',
    category: 'framework',
    status: 'active',
    firstUsed: 2020,
    preparationNeeded: 'none',
    aliases: ['node', 'backend', 'server', 'runtime', 'api', 'email', 'external api'],
    links: [
      { label: 'ReadU', url: ghLink('ReadU') },
      { label: 'Chat', url: ghLink('ReadU-chat') },
    ],
    short: 'The runtime behind my backend work.',
    detail: `During the COVID lockdown, I started following a backend development tutorial which happened to be in Node.js.
    That is where I learnt authentication, authorization (admin can manage users), security basics (hashing, salting, not logging sensitive details, env management, CORS, XSS, data sanitization), error handling, MVC and the factory pattern.`,
  },
  {
    slug: 'express',
    name: 'Express',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2020,
    preparationNeeded: 'days',
    aliases: ['expressjs', 'rest', 'graphql', 'middleware'],
    short: 'Where I learnt backend basics.',
    detail: `
      I started backend development with Express (ReadU). Later I used it for a smaller project and a job interview challenge.
      I have since favored NestJS for the out-of-the-box setup and low-effort customization.`,
    links: [
      { label: 'ReadU', url: ghLink('ReadU') },
      { label: 'ReadU Chat', url: ghLink('ReadU-chat') },
      { label: 'interview_call', url: ghLink('interview_call') },
    ],
  },
  {
    slug: 'nestjs',
    name: 'NestJS',
    category: 'framework',
    status: 'active',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['nest', 'backend', 'api', 'dependency injection', 'decorators', 'elysia', 'encore'],
    short: 'My default for backend.',
    detail: `
      I found a freeCodeCamp NestJS course by chance. I knew Angular, so I followed it after hearing the two are similar, and things clicked (even Spring boot concepts got clearer through NestJS).
      That is when I started planning what was my biggest project then (Bug2Progress). I tried a raw Express project in between and realized how much NestJS handles under the hood.
      Since then I have mostly stuck with NestJS, my biggest project now (Interview Khichuri) is also in NestJS. I am considering libraries like Elysia and encore.ts for speed.`,
    links: [
      { label: 'Bug2Progress', url: ghLink('bug2progress') },
      { label: 'Interview Khichuri', url: ghLink('interview-khichuri-api') },
    ],
  },
  {
    slug: 'react',
    name: 'React',
    category: 'framework',
    status: 'active',
    firstUsed: 2023,
    preparationNeeded: 'none',
    aliases: ['reactjs', 'hooks', 'frontend', 'ui', 'tanstack'],
    links: [
      { label: 'Catest', url: ghLink('catest') },
      { label: 'Interview Khichuri', url: ghLink('interview-khichuri-web') },
    ],
    short: 'My go-to for complex frontend.',
    detail: `
      I picked it up as part of my job search process. Catest was my first React project.
      It won me over with the ecosystem maturity, even though it is easier to write unsafe code. Whenever I need an add-on, there is a tutorial, a guide or a package for it.`,
  },
  {
    slug: 'nextjs',
    name: 'Next.js',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2024,
    preparationNeeded: 'days',
    aliases: ['next', 'ssr', 'app router', 'react framework', 'vercel', 'tanstack start'],
    short: 'Learnt on the job.',
    detail: `
      I learnt it on the fly after joining Sazim Tech, with less than a week to explore.
      After I left, I went deeper to fill holes in my Next.js knowledge and refactored Bug2Progress from React to Next.js (replicating the same stack from my Job experience).
      Lately I have drifted, as breaking changes with every update, relative slowness and the vulnerability scares make it harder to choose for hobby projects.`,
    links: [{ label: 'Bug2Progress', url: ghLink('bug2progress-frontend') }],
  },
  {
    slug: 'vue',
    name: 'Vue',
    category: 'framework',
    status: 'active',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: ['vuejs', 'composition api', 'frontend', 'dx'],
    links: [{ label: 'TGUI', url: ghLink('tgui') }],
    short: 'My favorite DX for SPAs.',
    detail: `
      I kept hearing about Vue's better developer experience (DX) and wanted to try something new at the same time.
      TGUI was the right fit, since command output is not under my control mostly, and I wanted fewer ways to shoot myself in the foot (React hooks sometimes give me that anxiety).
      I preferred the DX over React's. What keeps me away is the ecosystem, fewer libraries and resources(compared to react), IDE issues (intellisense, error detection) and a bumpier linter-formatter setup. So React managed to survive as my go-to.`,
  },
  {
    slug: 'astro',
    name: 'Astro',
    category: 'framework',
    status: 'active',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: ['static site', 'portfolio', 'ssg', 'islands'],
    links: [{ label: 'Portfolio', url: ghLink('notoldbutbald') }],
    short: 'What this site is built with.',
    detail: `
      Astro came up when I was weighing my options to build the portfolio site with.
      The efficient distribution concept is really appealing and it took me like an hour to figure things out (again winning me over with efficiency).
      This site is made with Astro, Vue and Tailwind.`,
  },
  {
    slug: 'tanstack-start',
    name: 'TanStack Start',
    category: 'framework',
    status: 'learning',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: ['tanstack', 'tanstack router', 'react framework', 'full-stack react'],
    short: 'My most recent pick for exploration.',
    detail: `I am using it for my most recent project, as an alternative to Next.js on the React-SSR side.`,
  },
  {
    slug: 'angular',
    name: 'Angular',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2022,
    preparationNeeded: 'week',
    aliases: ['angularjs', 'rxjs', 'frontend', 'jblog'],
    short: 'My first web framework.',
    detail: `
      I had heard great things about it, loved it at first and finished one project with it (jblog).
      But a bigger project felt harder to manage alone, so I dropped bug2progress-frontend-old and moved to React.`,
    links: [
      { label: 'jblog', url: ghLink('jblog') },
      { label: 'bug2progress-frontend-old', url: ghLink('bug2progress-frontend-old') },
    ],
  },
  {
    slug: 'spring-boot',
    name: 'Spring Boot',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2021,
    preparationNeeded: 'weeks',
    aliases: ['spring', 'annotations', 'java backend', 'hyperskill', 'jetbrains academy', 'jblog'],
    short: 'Confusing at first, got better with time.',
    detail: `
    My introduction to Spring boot was our web architecture course.
    I struggled with the concepts as my brain is wired around doing things myself, and the annotations and everything Spring does under the hood confused me.
    Most of it became clear as I learnt NestJS with better JS and express basics.`,
    links: [{ label: 'jblog', url: ghLink('jblog') }],
  },
  {
    slug: 'tauri',
    name: 'Tauri',
    category: 'framework',
    status: 'active',
    firstUsed: 2024,
    preparationNeeded: 'none',
    aliases: ['desktop', 'desktop app', 'rust', 'wails', 'webview'],
    short: 'My framework of choice for desktop apps.',
    detail: `
      It has been my choice for desktop apps since its early v1 days, and it more or less inspired me to get into desktop development. The project also had great momentum. I considered Wails, but something was always lacking, so I never moved forward with it.
      Catest, a REST client for basic API testing, was my first Tauri project. I picked it again for TGUI because it had things other frameworks did not, and many famous projects had already adopted it.`,
    links: [
      { label: 'Catest', url: ghLink('catest') },
      { label: 'TGUI', url: ghLink('tgui') },
    ],
  },
  {
    slug: 'flutter',
    name: 'Flutter',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2023,
    preparationNeeded: 'days',
    aliases: ['dart', 'mobile', 'cross-platform', 'appwrite', 'hackathon'],
    short: 'Picked up for the job market.',
    detail: `
    I learnt it because Flutter developer openings were everywhere at that time, and it looked the most familiar and interesting of the options.
    I tried to participate in 2023 Appwrite hackathon with findmyfriend, but that went nowhere.`,
    links: [{ label: 'findmyfriend', url: ghLink('findmyfriend') }],
  },
  {
    slug: 'pyqt',
    name: 'PyQt',
    category: 'framework',
    status: 'rusty',
    firstUsed: 2021,
    preparationNeeded: 'week',
    aliases: ['qt', 'moviepy', 'video editor', 'desktop', 'python gui'],
    short: 'First attempt at desktop development.',
    links: [{ label: 'VEditLog', url: ghLink('VEditLog') }],
    detail: `
      I built a video editor with PyQt, basically a wrapper over moviepy, that could do basic edits.`,
  },
  {
    slug: 'fastapi',
    name: 'FastAPI',
    category: 'framework',
    status: 'learning',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: ['python', 'api', 'rest', 'pydantic'],
    short: 'Recently started learning it.',
  },
  // TODO: uncomment once the learning is under way
  // {
  //   slug: 'django',
  //   name: 'Django',
  //   category: 'framework',
  //   status: 'learning',
  //   firstUsed: 2026,
  //   preparationNeeded: 'none',
  //   aliases: ['python', 'backend'],
  //   short: '',
  // },
  {
    slug: 'tailwind',
    name: 'Tailwind CSS',
    category: 'framework',
    status: 'active',
    firstUsed: 2025,
    preparationNeeded: 'none',
    aliases: ['css', 'tailwindcss', 'styling', 'utility classes'],
    short: 'My go-to for inline styling.',
    detail: `
      I have used other styling options and component libraries, but Tailwind felt the best, and it is my go-to for non-repeating styling in any project.
      I will not claim I know everything about it, but I have never been stuck on a concept for more than one search, so I am decent at working with it.`,
  },

  {
    slug: 'shadcn',
    name: 'shadcn/ui',
    category: 'library',
    status: 'active',
    firstUsed: 2025,
    preparationNeeded: 'none',
    aliases: ['shadcn', 'component library', 'ui components', 'radix'],
    short: 'Components I can customize to the app.',
    detail: `I love being able to customize the design components to the app's needs, and it is my go-to even for the Vue project.`,
  },
  {
    slug: 'prisma',
    name: 'Prisma',
    category: 'library',
    status: 'comfortable',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['orm', 'schema', 'migrations', 'client'],
    short: 'My first ORM.',
    detail: `
      My first ORM, the NestJS tutorial I was following used it, and the convenience and popularity won me over.
      Later the generated client felt gigantic, which is a problem for the free tiers I deploy on. So I am trying to move to Drizzle.`,
  },
  {
    slug: 'mikroorm',
    name: 'MikroORM',
    category: 'library',
    status: 'rusty',
    firstUsed: 2024,
    preparationNeeded: 'day',
    aliases: ['orm', 'joins', 'query builder', 'unit of work'],
    short: 'Learnt on the job.',
    detail: `
      Another one I learnt on the fly at work. We moved to it because Prisma's join issue made things inefficient.
      It was decent (and a bit different), but nothing tied me to it. I have not used it again.`,
  },
  {
    slug: 'drizzle',
    name: 'Drizzle',
    category: 'library',
    status: 'learning',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: ['orm', 'query builder', 'sql', 'migrations'],
    short: 'My current go-to.',
    detail: `I am moving to it from Prisma, because of the supposed efficiency and the closeness to SQL.`,
  },

  {
    slug: 'git',
    name: 'Git',
    category: 'tool',
    status: 'active',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['github', 'version control', 'command line', 'cli'],
    short: 'Love it when working alone, feels necessary for working with a team.',
    detail: `
      Until I started using Linux I treated Git as an online drive for code. Then it became a proper tracking tool from the command line, for all sorts of things (I even back up my notes on GitHub).`,
  },
  {
    slug: 'linux',
    name: 'Linux',
    category: 'tool',
    status: 'learning',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: [
      'ubuntu',
      'terminal',
      'fedora',
      'manjaro',
      'arch',
      'debian',
      'command line',
      'cli',
      'ram',
      'os',
    ],
    short: 'Away from king of bugs, Enemy of RAM OS.',
    detail: `
      I was really struggling to get dev work done on Windows with 8GB of RAM, so I moved to Linux, and I could finally use more than two browser tabs with a code editor open.
      Ubuntu really had some issue with me, broke 4 times in 8 days. So started with Manjaro-gnome and some distro hopping (tried almost all popular ones) and settled on DMS-Fedora now.`,
  },
  {
    slug: 'nvim',
    name: 'NeoVim',
    category: 'tool',
    status: 'active',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['nvim', 'editor', 'terminal', 'vscode', 'vim'],
    short: 'From speed to customization.',
    detail: `
      A tutorial instructor used Vim and I was impressed enough to try it (fast navigation and RAM efficiency signed me up).
      I was just trying to get away from VS Code with 8GB of RAM, but Vim and Windows felt like oil and water. So I just tried Linux to peek into the cool looking tool and BOOM!`,
  },
  {
    slug: 'docker',
    name: 'Docker',
    category: 'tool',
    status: 'comfortable',
    firstUsed: 2022,
    preparationNeeded: 'day',
    aliases: [
      'containers',
      'docker compose',
      'compose',
      'dockerfile',
      'supply chain',
      'security',
      'sandbox',
    ],
    short: 'Docker compose is the best medicine for headache.',
    detail: `
      I started learning it to satisfy job requirements. I loved docker compose, as I could spin containers when needed and avoid installing database client and processes wasting system resource all the time.
      I can understand Docker code fine, but writing containers from scratch would be a struggle.`,
  },
  {
    slug: 'podman',
    name: 'Podman',
    category: 'tool',
    status: 'active',
    firstUsed: 2025,
    preparationNeeded: 'none',
    aliases: ['containers', 'rootless', 'compose', 'supply chain', 'security', 'sandbox'],
    short: 'Docker without permission gymnastics.',
    detail: `
      In 2025 I moved from Docker to Podman. Most things are the same, and it does not require the gymnastics with root user.
      I use it for a sandboxed dev setup where node, rust, java and python run in containers, so a supply chain attack only reaches the mounted directories, keeping the rest of the system safe. I stopped using it for now because of efficiency issues with the approach. I am fixing the script to start using it again.`,
  },
  {
    slug: 'mongodb',
    name: 'MongoDB',
    category: 'tool',
    status: 'comfortable',
    firstUsed: 2020,
    preparationNeeded: 'day',
    aliases: ['mongo', 'nosql', 'mongoose', 'document database'],
    short: 'Came with the ReadU tutorial.',
    detail: `
      I started using it in 2020 through the ReadU project and tried to refresh my memory with a new project.`,
    links: [
      { label: 'ReadU', url: ghLink('ReadU') },
      { label: 'interview_call', url: ghLink('interview_call') },
    ],
  },
  {
    slug: 'postgresql',
    name: 'PostgreSQL',
    category: 'tool',
    status: 'active',
    firstUsed: 2022,
    preparationNeeded: 'none',
    aliases: ['postgres', 'psql', 'sql', 'relational'],
    short: 'Boring is good for database.',
    detail: `
    I did not really explore other options in the database world.
    I once checked some comparison and PostgreSQL looked way superior with licensing, performance, custom data type, WAL mode, concurrency control etc.
    I did not hit any ceiling yet to consider looking for alternatives.`,
  },
  {
    slug: 'sqlite',
    name: 'SQLite',
    category: 'tool',
    status: 'active',
    firstUsed: 2023,
    preparationNeeded: 'none',
    aliases: ['embedded database', 'local database', 'sql'],
    short: 'Single-user apps need a self-contained database.',
    detail: `Anything but SQLite feels like a waste for desktop applications.`,
    links: [
      { label: 'cmd_cat', url: ghLink('cmd_cat') },
      { label: 'TGUI', url: ghLink('tgui') },
    ],
  },
  {
    slug: 'api-design',
    name: 'API Design',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'authentication',
    name: 'Authentication',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'ai-integration',
    name: 'AI Integration',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'testing',
    name: 'Testing',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2025,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'deployment',
    name: 'Deployment',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'process-management',
    name: 'Process Management',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2025,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'system-design',
    name: 'System Design',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'security',
    name: 'Security',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'tdd',
    name: 'Test-Driven Development',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
  {
    slug: 'technical-writing',
    name: 'Technical Writing',
    category: 'concept',
    status: 'comfortable',
    firstUsed: 2026,
    preparationNeeded: 'none',
    aliases: [],
    short: '',
  },
];

/** Display labels for each skill category, in display order. */
export const skillCategoryLabels: Record<SkillCategory, string> = {
  language: 'languages',
  tool: 'tools',
  library: 'libraries',
  framework: 'frameworks',
  concept: 'concepts',
};

export function skillsByCategory(): Partial<Record<SkillCategory, string[]>> {
  const grouped: Partial<Record<SkillCategory, string[]>> = {};

  for (const skill of skills) {
    (grouped[skill.category] ??= []).push(skill.name);
  }

  return grouped;
}

export function skillBySlug(slug: string): Skill | undefined {
  return skills.find((skill) => skill.slug === slug);
}

/**
 * Skills index, built from the project data instead of stored twice.
 * An interviewer searching "auth" or "websocket" lands on the right project.
 */
export function projectsForSkill(skillSlug: string): Project[] {
  return projects.filter((project) => project.skills?.includes(skillSlug));
}

/** Case insensitive search across skill name, short text and detail text. */

export function searchSkills(query: string): Skill[] {
  const q = query.trim().toLowerCase();
  if (!q) return skills;
  const rank = (s: Skill) => {
    if ([s.name, ...(s.aliases ?? [])].some((t) => t.toLowerCase().includes(q))) return 0;
    if ([s.short, s.detail ?? ''].some((t) => t.toLowerCase().includes(q))) return 1;
    return 2;
  };
  return skills.filter((s) => rank(s) < 2).sort((a, b) => rank(a) - rank(b));
}
