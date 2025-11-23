import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <GraduationCap className="h-7 w-7 text-primary" />
      <span className="font-bold text-xl font-headline">EduMateAI</span>
    </Link>
  );
}
