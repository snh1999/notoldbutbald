import type { Profile } from './types';

export const profile: Profile = {
  name: 'Sahriar Nur Nahin',
  alias: 'Nahin',
  role: 'Junior Software Engineer', // TODO: pick between Full-Stack Developer
  experience: '6 months in industry, 5+ years building',
  primaryStack: ['TypeScript', 'NestJS', 'React', 'PostgreSQL', 'Tauri'],
  focus: ['Backend', 'Frontend', 'Desktop application', 'Filmmaking'], // TODO: alternative: 'Backend Architecture', 'Frontend Optimization'
  email: 'sahriarnurnahin@gmail.com',
  availability: true,
  links: {
    github: 'https://github.com/snh1999',
    linkedin: 'https://www.linkedin.com/in/sahriarnur',
    leetcode: 'https://leetcode.com/u/shariarnurnahin99/',
  },
  location: 'Bangladesh',
  tagline: 'Backend, frontend, desktop. Plan first, build fast, stay framework-agnostic.',
  bio: 'Six months in industry, years of building full-stack projects on my own. Trying to be the Engineer I always wanted to be.',
  siteName: 'notoldbutbald',
  principles: [
    {
      title: 'Build cool things, solve new problems',
      body: 'I got into programming because I did not want to use or consume only what is on the screen, but I wanted to make new cool things myself (or solve new problems). This still has influence on how I pick hobby projects.',
    },
    {
      title: 'Understand every line, polish every frame',
      body: 'I used to go like "we can wing dialog for these few frames", and while editing (aka playing the footage hundred times) I would discover those parts are weakest point on a well made work otherwise. Code is even more critical than that, and I do not wish to find it the hard way again with a breach or bug. So I have to plan for everything (often incrementally), and have minimum idea on each part of the system- even if an AI agent writes the code.',
    },
    {
      title: 'Break it down, reuse, optimize',
      body: 'Successful compilation of code solving a problem is a moment of joy for me, so breaking down any problem into smaller pieces is a way for me to extract more joy out of a problem. Reusablity, cleaner environment (code files) and reasonable optimization are other things to get the same.',
    },
    {
      title: 'Plan short, adapt fast',
      body: 'Seeing the accelaration in recent times, I have stepped away from the five-year plans. Learn, explore and adopt is the way for survival in future. Now I am trying to plan the next build properly, ship it, and adjust to whatever changes.',
    },
  ],
  about: [
    'I do not just want to consume or use what is on the screen, I want to build new things myself. In 2015, this thought got me into exploring writing and writing code. I am usually quick to pick new things but I was just not getting either right at first, at least not at the level of building anything new. A decade later,  I can now safely say  "I improve"... a lot.',
    'I started with C, and continued around it for the first few years. In 2020 I happened to explore JavaScript (please do not bully me, my brain was in lockdown), and it clicked better with the build new things approach (with a bit of older [I prefer the term wiser] brain, I probably would have stayed around the systems programming side, which I am kind of exploring now).',
    '{Jokes aside, that one JavaScript tutorial got me into exploring TypeScript, NestJS, React, Tauri basically everything I do now with a keyboard [I strictly meant coding]. So I can make my sub-optimal decisions work, in life... and in code (pardon, that is called legacy in codebase). Writing and coding feel quite similar to me in a way. We write really bad versions of things (I would have said slop but MicroSlop would be angry with that characterization. Yes, that exposed me to Linux too) we want to build, and then we iterate to make things better towards what we wanted to build (like 25% of what we initially imagined). I do use AI tools in my workflow, and I am sort of experimenting with it now, because I want to keep at least one sector of my workflow in my control as I do not want to be an interface for AI with hand-mouth and questionable brain usage (AKA vibe-coder).}',
    'I spent some months after graduation working on my coding skills so I do not get my feet stuck in one or two frameworks, which is the reason I explored so many frameworks and tools. Now I can afford to think about what the problem needs before what I know. (To be honest, I need a few days to a week to pick a few of them back up or as a matter of fact same for most new similar tech). I try to optimize code from the beginning, which feels like a more valuable habit  given the price of hardware these days.',
    'I was ill for some time right after leaving Sazim Tech in 2024, and after that a family situation came up, which kept me from applying for onsite roles in 2025 and the remote roles stayed brutally scarce. I tried to fill the time with freelance work [including tutoring, video editing], three papers and four new projects in 2026, as I am waiting to join a team [onsite preferred, happy to relocate].',
    '{I am into filmmaking as well, I started working on a project recently, Hopefully I can announce some good news soon.}',
  ],
  currently:
    'Doing some freelance works, building Tail line (news tracking app) and refactoring TGUI.',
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
