// Public content only. Array order controls the carousel and the project bins.
// Each project gets one number cluster automatically. Keep its path unique.
export const introduction = [
  'I study Business Analytics at the National University of Singapore, where I’m also a teaching assistant. My work spans banking, fintech and e-commerce.',
  'I enjoy using technology, data and AI to solve business problems across different industries.',
];

export const records = [
  {
    company: 'National University of Singapore',
    role: 'Teaching Assistant',
    dates: 'Aug 2024 – Present',
    work: 'I’ve supported students in IS3103, IS1128 and IS1108, as well as English oral communication classes.',
  },
  {
    company: 'J.P. Morgan',
    role: 'Global Payments Summer Analyst',
    dates: 'Jun – Aug 2026',
    work: 'I built a dashboard so product teams could track requests across payment rails. I also developed an AI assistant to help sales teams explain a new foreign exchange product.',
  },
  {
    company: 'Airwallex',
    role: 'AI Strategy Intern',
    dates: 'Dec 2025 – May 2026',
    work: 'I worked with operations teams to identify repetitive tasks and build tools to handle them, including a research assistant and a video scoring tool.',
  },
  {
    company: 'Shopee',
    role: 'Operations Business Analyst Intern',
    dates: 'Jun – Aug 2025',
    work: 'I used SQL to investigate where buyers entered the returns process and worked with regional teams on changes to refund policies across Asia and Brazil.',
  },
  {
    company: 'Kleep AI',
    role: 'Founders’ Associate, Product & Operations',
    dates: 'Jan – Jun 2025',
    work: 'During NUS Overseas Colleges in Paris, I built the startup’s website, customised the sizing tool for retailers and connected the sales funnel to product analytics.',
  },
  {
    company: 'Munich Re',
    role: 'Business Analyst Intern',
    dates: 'May – Aug 2024',
    work: 'I built Power BI dashboards for treaty underwriters and automated the work of updating their data in Excel. I also researched natural catastrophes and economic trends in Southeast Asia.',
  },
  {
    company: 'AIA',
    role: 'Business Underwriting & Portfolio Management Trainee',
    dates: 'Dec 2022 – Jul 2023',
    work: 'I queried underwriting data with SQL and Excel and worked with engineers to test a new business system before rollout.',
  },
];

// Both the terminal preview and the full competitions page use this list.
// Images are relative to public/. The first photo is the gallery cover.
export const competitions = [
  {
    title: 'Tiger Brokers × NUS WIB Ignite Case Sprint',
    date: 'April 2026',
    result: 'Champions & Top Idea',
    logo: 'competitions/tiger-brokers.png',
    description: 'Our team, The Girls, explored how Tiger Brokers could reach women new to investing and keep them engaged after their first trade.',
    photos: [
      { src: 'competitions/ignite-team.jpg', alt: 'Our team receiving the Champions and Top Idea prizes at the Ignite Case Sprint' },
      { src: 'competitions/ignite-champions.jpg', alt: 'Ignite Case Sprint Champions certificate' },
      { src: 'competitions/ignite-top-idea.jpg', alt: 'Ignite Case Sprint Top Idea certificate' },
    ],
  },
  {
    title: 'Bank of America Global Payments Solutions Case Challenge',
    date: 'October 2025',
    result: 'First runner-up',
    logo: 'bofa.png',
    description: 'We explored how traditional banks could work with fintech providers to respond to changes in the payments market.',
    photos: [
      { src: 'competitions/bofa-team.jpg', alt: 'Our case challenge team at Bank of America' },
    ],
  },
  {
    title: 'NUS SDS Data Visualisation Competition',
    date: 'September 2024',
    result: 'First runner-up',
    description: 'For “Data Decades: 80s Hits Parade”, we had two hours to visualise how tempo and danceability related to the popularity of songs from the 1980s.',
    photos: [
      { src: 'sds-winner.png', alt: 'Our team at the NUS SDS Data Visualisation Competition' },
      { src: 'nus-sds.png', alt: 'Our Data Decades visualisation of 1980s hits' },
    ],
  },
  {
    title: 'NUS Fintech Summit Hackathon',
    date: 'January 2024',
    result: 'First runner-up',
    description: 'Northern Trust challenged us to find a secure way for financial institutions to move digital assets between blockchains.',
    photos: [
      { src: 'nus-fintech-summit-2024.png', alt: 'Our team holding the first runner-up award at the NUS Fintech Summit' },
    ],
  },
  {
    title: 'NES Ground Zero',
    date: 'May 2023',
    result: 'Finalist & Best Team Synergy',
    description: 'We pitched Jalan Journey, an education technology startup focused on making education more accessible.',
    photos: [
      { src: 'jj-me.png', alt: 'Presenting Jalan Journey at NES Ground Zero' },
      { src: 'team-jj.png', alt: 'The Jalan Journey team' },
    ],
  },
];

export const projects = [
  {
    title: 'Kleep AI website',
    category: 'Website development',
    image: 'kleep_uiux.png',
    width: 1102,
    height: 1288,
    alt: 'Kleep sizing questionnaire designs in Figma',
    copy: 'Building a website for a Paris-based fashion technology startup.',
    detail: 'During NUS Overseas Colleges in Paris, I built Kleep’s website from scratch and worked on product interfaces for its AI-powered sizing tool.',
    tools: 'Framer, Figma, product design',
    path: 'kleep',
    externalUrl: 'https://kleep.ai/',
    externalLabel: 'Visit the Kleep website',
  },
  {
    title: 'Competitions',
    category: 'Case competitions & data visualisation',
    copy: 'Solving business, fintech and data challenges with a team.',
    path: 'competitions',
  },
  {
    title: 'NUS FinTech Society',
    category: 'Leadership & marketing',
    image: 'fintech_summit-2.png',
    width: 1688,
    height: 1688,
    alt: 'Opening day materials for NUS Fintech Summit',
    copy: 'Connecting students with the fintech industry.',
    detail: 'As Vice President of NUS Fintech Society, I helped lead a 200-member society. For the 2025 NUS Fintech Summit, I worked on external relations, sponsorships and the visual marketing campaign.',
    tools: 'Industry partnerships, campaign strategy, visual design',
    path: 'nus-fintech-society',
  },
  {
    title: 'MealMate',
    category: 'Full-stack development',
    image: 'MealMate-tracking.png',
    width: 1614,
    height: 939,
    alt: 'MealMate pantry and nutrition dashboard',
    copy: 'What can I cook with what I already have?',
    detail: 'I designed and built a meal planning app around the ingredients in a user’s pantry. It suggests recipes based on what’s available and lets users track how their meals change both their inventory and their nutritional balance.',
    tools: 'Product design, inventory tracking, AI recipe generation',
    path: 'mealmate',
    externalUrl: 'https://mealmate-9a71a.web.app/',
    externalLabel: 'Try MealMate',
  },
  {
    title: 'AI Psychosis Monitoring Layer',
    category: 'Software project',
    copy: 'Evaluating how AI companions respond to signs of dependency.',
    detail: 'This NUS research prototype examines conversations with AI companions. It looks at how the AI responds when users express unusual beliefs, show signs of dependency or discuss potential harm.',
    tools: 'Conversation analysis, AI evaluation',
    path: 'ai-psychosis-monitoring-layer',
    externalUrl: 'https://github.com/Cpkee/ai-psychosis-monitoring-layer',
    externalLabel: 'GitHub repository (access required)',
  },
  {
    title: 'FakeDet',
    category: 'Software project',
    copy: 'Detecting misleading posts using text and images together.',
    detail: 'For this Singapore Management University project, our team used the Fakeddit dataset to study fake news detection. We combined predictions from text and image models to classify posts.',
    tools: 'ResNet18, text classification, late fusion',
    path: 'fakedet',
    externalUrl: 'https://github.com/quadryan/IS460-Group1-FakeDet',
    externalLabel: 'GitHub repository (access required)',
  },
  {
    title: 'PDFriend',
    category: 'Software project',
    copy: 'A desktop toolkit for working with PDFs offline.',
    detail: 'PDFriend lets you merge, split, rotate and compress PDFs, extract individual pages and convert images to PDF. Files stay on your computer throughout.',
    tools: 'Electron, React, Vite, Electron Forge, pdf-lib',
    path: 'pdfriend',
    externalUrl: 'https://github.com/quadryan/PDFriend',
    externalLabel: 'View repository on GitHub',
  },
];
