import type { Metadata } from 'next';
import ExhibitorWizard from '../../components/ExhibitorWizard/ExhibitorWizard';

export const metadata: Metadata = {
  title: 'Register as an Exhibitor | HEI 2027',
  description: 'Register your company as an exhibitor at D-8 Halal Expo Indonesia 2027, 13–17 October 2027 at ICE BSD.',
  alternates: { canonical: 'https://halalexpoindonesia.com/register/exhibitor' },
};

export default function RegisterExhibitorPage() {
  return <ExhibitorWizard />;
}
