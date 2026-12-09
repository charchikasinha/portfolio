import type { Metadata } from 'next';
import BloomCanvas from '@/components/BloomCanvas';

export const metadata: Metadata = {
  title: 'Bloom',
};

export default function BloomPage() {
  return <BloomCanvas />;
}
