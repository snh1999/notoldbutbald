import type { Experience } from './types';

export const experience: Experience[] = [
  {
    company: 'Sazim Tech Limited',
    project: 'Property Management Application',
    stack: ['Next.js', 'NestJS', 'MikroORM'],
    role: 'Software Engineer (Level 1)',
    period: 'May 2024 – Oct 2024',
    url: 'https://www.sazim.io/',
    location: 'Dhaka, Bangladesh',
    story:
      'Worked on Phase 2 of a property-management application, planned around two full-time and three part-time developers. A teammate left two months before the phase ended and scope grew, so I took over most of the remaining work and we finished on schedule.',
    highlights: [
      {
        title: 'Feature delivery',
        description:
          'Worked on 7 full-stack features directly and closed 75 Phase-2 tickets (47% of the phase), alongside 16+ code reviews.',
      },
      {
        title: 'PDF document pipeline',
        description:
          'Took it from proof of concept to production in a week. Later documents reused the same structure, so each of the 15+ documents (40+ fields each) took about 2 days instead of the estimated 4 initially.',
      },
      {
        title: 'Docs and onboarding',
        description:
          'Maintained the project documentation, onboarded a new engineer through walkthroughs and pairing, and walked QA through the app.',
      },
    ],
  },
];
