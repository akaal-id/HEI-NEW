import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register as Visitor | D-8 Halal Expo Indonesia 2027',
  description: 'Register as a visitor for D-8 Halal Expo Indonesia 2027 in Jakarta. Explore halal innovations, attend business sessions, and connect with international halal brands.',
  keywords: 'visitor registration HEI 2027, halal expo visitor Jakarta, D-8 halal expo visitor form, halal exhibition attendee, halal industry event Indonesia, halal networking event 2027',
  openGraph: {
    title: 'Register as Visitor | D-8 Halal Expo Indonesia 2027',
    description: 'Register as a visitor for D-8 Halal Expo Indonesia 2027 in Jakarta. Explore halal innovations, attend business sessions, and connect with international halal brands.',
    url: 'https://halalexpoindonesia.com/register/visitor',
  },
  alternates: { canonical: 'https://halalexpoindonesia.com/register/visitor' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
