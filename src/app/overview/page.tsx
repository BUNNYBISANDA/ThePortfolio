import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import { QuickView } from './QuickView';

export const metadata: Metadata = { title: 'Quick view', description: `Professional overview of ${profile.name}: experience, education, projects, skills, contact and CV.` };

export default function Overview() {
  return <QuickView />;
}
