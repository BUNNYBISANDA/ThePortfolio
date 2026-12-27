import { asset } from '@/lib/base';

/** Single source of truth for personal facts. Taken from the supplied CV — edit here only. */
export const profile = {
  name: 'Bisanda Jayathilaka',
  first: 'Bisanda',
  last: 'Jayathilaka',
  title: 'Full-Stack Software Engineer',
  city: 'Bangkok, Thailand',
  origin: 'Sri Lanka',
  statement: 'I turn complexity into clarity.',
  intro:
    'I enjoy solving real-world problems, simplifying complex processes and building practical software that improves how people work.',
  summary:
    'My experience covers full-stack applications, business management systems, manufacturing analytics, automation and interactive digital experiences.',
  email: 'bunnybisanda05@gmail.com',
  github: 'https://github.com/BUNNYBISANDA',
  linkedin: 'https://www.linkedin.com/in/bisanda-jayathilaka-373635311',
  cv: asset('/documents/Bisanda-Jayathilaka-CV.pdf'),
  education: {
    degree: 'Bachelor of Science in Information Technology',
    school: 'Siam University, Bangkok',
    years: '2023 – 2026',
    gpa: '3.85',
    gpaScale: '4.00',
    project: 'Final Year Project: Grade A',
  },
  experience: {
    role: 'Data Analyst Intern',
    department: 'Digital Excellence Department',
    org: 'NanYang Textile Group, Bangkok',
    period: 'May – September 2026',
    note: 'Software development and operational analytics for a garment manufacturer.',
  },
  certifications: ['Microsoft Power BI Mastery (Advanced), QBITZ', 'Microsoft Power Apps, QBITZ'],
  languages: [
    ['English', 'Fluent'],
    ['Sinhala', 'Native'],
    ['Thai', 'Basic'],
  ],
  sport: [
    'Competitive badminton player',
    "Men's Singles Champion, HU Kwang Games, 2025 and 2026",
    'Badminton coach in Bangkok',
  ],
} as const;
