import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register as Buyer | D-8 Halal Expo Indonesia 2027',
  description: 'Register as a buyer for D-8 Halal Expo Indonesia 2027 in Jakarta. Discover halal suppliers, source certified products, and connect with global halal exhibitors.',
  keywords: 'buyer registration HEI 2027, halal buyer Jakarta, halal sourcing Indonesia, D-8 halal expo buyer form, halal supplier matchmaking, halal products procurement event',
  openGraph: {
    title: 'Register as Buyer | D-8 Halal Expo Indonesia 2027',
    description: 'Register as a buyer for D-8 Halal Expo Indonesia 2027 in Jakarta. Discover halal suppliers, source certified products, and connect with global halal exhibitors.',
    url: 'https://halalexpoindonesia.com/register/buyer',
  },
  alternates: { canonical: 'https://halalexpoindonesia.com/register/buyer' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
