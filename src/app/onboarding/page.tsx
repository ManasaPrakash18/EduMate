import type { Metadata } from 'next';
import OnboardingForm from '@/components/onboarding/onboarding-form';
import Logo from '@/components/logo';

export const metadata: Metadata = {
  title: 'Welcome to EduMateAI | Onboarding',
};

export default function OnboardingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-secondary p-4">
        <div className='absolute top-8 left-8'>
            <Logo />
        </div>
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold font-headline">Welcome to EduMateAI</h1>
            <p className="text-muted-foreground">Let's set up your profile to personalize your experience.</p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}
