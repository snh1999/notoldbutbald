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
      'Worked on Phase 2 of a property-management application, planned around two full-time and three part-time developers. A teammate left two months before the phase ended and scope grew, so I took over most of the remaining work. The phase closed on schedule.',
    highlights: [
      {
        title: 'Feature delivery',
        description:
          'Worked on 7 full-stack features directly and closed 75 Phase-2 tickets (47% of the phase), alongside 16+ code reviews.',
      },
      {
        title: 'PDF document pipeline',
        description:
          'Built a reusable pipeline from proof of concept (POC) to production deployment within a week. With shared structure reused across 15+ documents of 40+ fields each, every document afterwards took about 2 days against the initial 4-day estimate, which helped keep the phase on track as scope grew.',
      },
      {
        title: 'Handover and onboarding',
        description:
          'Maintained the project documentation, onboarded a new engineer through walkthroughs and pairing, and guided QA through the app.',
      },
    ],
  },
];
