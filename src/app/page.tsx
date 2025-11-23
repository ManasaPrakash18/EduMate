import Link from 'next/link';
import { ArrowRight, Bot, CalendarCheck, Target, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Logo from '@/components/logo';

export default function LandingPage() {
  const features = [
    {
      icon: <Bot className="h-8 w-8 text-primary" />,
      title: 'AI-Powered Routine',
      description: 'Generate personalized weekly schedules based on your unique study habits and goals.',
    },
    {
      icon: <Target className="h-8 w-8 text-primary" />,
      title: 'AI Skill Suggester',
      description: 'Get a step-by-step roadmap with curated resources to achieve your career ambitions.',
    },
    {
      icon: <BrainCircuit className="h-8 w-8 text-primary" />,
      title: 'AI Study Assistant',
      description: 'Ask any study question and get summaries, key points, and examples in seconds.',
    },
    {
      icon: <CalendarCheck className="h-8 w-8 text-primary" />,
      title: 'Task Management',
      description: 'Organize your academic life with a smart task manager and integrated calendar.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header - 10% of screen */}
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between" style={{ height: '10vh' }}>
        <Logo />
        <Button asChild variant="outline">
          <Link href="/login">
            Login <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </header>

      {/* Main Content - 90% of screen */}
      <main className="flex-grow" style={{ height: '90vh', overflowY: 'auto' }}>
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tighter mb-4">
              Supercharge Your Student Life with AI
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              EduMateAI is your personal AI companion for academic success. Organize your schedule, master new skills, and ace your studies—all in one place.
            </p>
            <Button size="lg" asChild>
              <Link href="/signup">
                Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>

        <section className="py-20 bg-secondary">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-headline text-3xl font-bold text-center mb-12">
              A Smarter Way to Learn
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature) => (
                <Card key={feature.title} className="text-center">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4 w-fit">
                      {feature.icon}
                    </div>
                    <CardTitle className="font-headline">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} EduMateAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
