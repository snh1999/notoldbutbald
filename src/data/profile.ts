import type { Profile } from './types';

/** Empty template. Fill every TODO(owner). Phone and LeetCode are left out on purpose. */
export const profile: Profile = {
  name: 'Sahriar Nur Nahin',
  alias: 'Nahin',
  role: 'Junior Software Engineer', // TODO: pick between Full-Stack Developer
  experience: '6 months in industry, 5+ years building',
  company: 'Previously Sazim Tech', // TODO: should remove or keep?
  primaryStack: ['Typescript', 'NestJS', 'React', 'PostgreSQL', 'Tauri'],
  focus: ['Backend', 'Frontend', 'Desktop application'], // TODO: alternative: 'Backend Architecture', 'Frontend Optimization'
  email: 'sahriarnurnahin@gmail.com',
  availability: true,
  links: {
    github: 'https://github.com/snh1999',
    linkedin: 'https://www.linkedin.com/in/sahriarnur',
    leetcode: 'https://leetcode.com/u/shariarnurnahin99/',
  },
  location: 'Bangladesh',
  tagline: 'Backend, frontend, desktop. Plan first, build fast, stay framework-agnostic.',
  bio: 'Six months in industry, years of building full-stack projects on my own, mostly in TypeScript and NestJS. Not tied to one stack: I learn what the problem needs, go deep when it matters, and know every line I ship.',
  siteName: 'notoldbutbald',
  stats: [
    { label: 'Papers', value: '3', word: 'Published' },
    { label: 'Projects', value: '5', word: 'Built' },
    { label: 'Coding', value: '2015', word: 'Since' },
  ], // TODO: remove?
  principles: [
    {
      title: 'Build cool things',
      body: 'I started programming because I did not want to only use what is on the screen. I wanted to make something new. That is still how I pick projects.',
    },
    {
      title: 'Understand every line, polish every frame',
      body: 'Editing my own film, I could not find cover for a few seconds of dialogue, and continuity broke. Every frame needs a plan. Code is the same: I want to know every line I write and deploy.',
    },
    {
      title: 'Break it down, reuse, optimize',
      body: 'Small pieces, reused where they fit, then a pass for what can be faster: cleaner code, tighter queries, less data over the wire.',
    },
    {
      title: 'Plan short, adapt fast',
      body: 'No five-year plans. I plan the next build properly, ship it, and adjust to whatever changes. Learning and exploring keeps me ready for the next round.',
    },
  ], // TODO: update
  about: [
    'It started with a C book in 2015. I did not want to only use what was on the screen, I wanted to build it. University C labs followed, then a lockdown Node.js tutorial that was way beyond my level, then TypeScript, NestJS and a few too many Linux distros.',
    'These days I build tools: NestJS backends, React frontends and Tauri desktop apps. I plan first, build fast and care about secure, optimized code. I am not tied to one stack. I learn what the problem needs and go deep when it matters.',
    'After leaving Sazim in 2024 I was ill for months, and family responsibilities kept me from onsite roles while the remote market stayed brutally scarce. I filled the time with freelance work, video editing and three papers, and stayed sharp by building TGUI and Interview Khichuri. Now I am free to join a team: onsite preferred, happy to relocate.',
  ], // TODO: update?
  currently:
    'Building Case Tracker with daily video updates, refactoring TGUI, and polishing Interview Khichuri before release.',
  education: [
    {
      school: 'Islamic University of Technology',
      credential: 'BSc in Computer Science and Engineering',
      period: 'Jan 2018 – May 2022',
      location: 'Gazipur, Bangladesh',
      note: 'Thesis: end-to-end system for handwritten Bangla character recognition.',
    },
    {
      school: 'Notre Dame College',
      credential: 'Higher Secondary School Certificate (HSC)',
      period: '2015-2017',
      location: 'Dhaka, Bangladesh',
      note: 'Passed with a perfect attendance certificate',
    },
  ],
};
