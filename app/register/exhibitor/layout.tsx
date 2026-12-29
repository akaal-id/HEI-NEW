import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register as Exhibitor | D-8 Halal Expo Indonesia 2027',
  description: 'Register as an exhibitor for D-8 Halal Expo Indonesia 2027 in Jakarta. Showcase halal products, connect with global buyers, and grow international halal business opportunities.',
  keywords: 'exhibitor registration HEI 2027, halal exhibitor Jakarta, halal trade fair exhibitor, D-8 halal expo exhibitor form, showcase halal products Indonesia, halal business networking exhibitor',
  openGraph: {
    title: 'Register as Exhibitor | D-8 Halal Expo Indonesia 2027',
    description: 'Register as an exhibitor for D-8 Halal Expo Indonesia 2027 in Jakarta. Showcase halal products, connect with global buyers, and grow international halal business opportunities.',
    url: 'https://halalexpoindonesia.com/register/exhibitor',
  },
  alternates: { canonical: 'https://halalexpoindonesia.com/register/exhibitor' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
