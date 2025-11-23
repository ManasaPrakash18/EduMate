'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/use-user';
import { Skeleton } from '../ui/skeleton';

const formSchema = z.object({
  course: z.string().min(2, "Course is required."),
  year: z.string().min(1, "Year is required."),
  semester: z.string().min(1, "Semester is required."),
  major: z.string().min(2, "Major is required."),
  careerGoal: z.string().min(5, "Please describe your career goal."),
  collegeStart: z.string().min(1, "Start time is required."),
  collegeEnd: z.string().min(1, "End time is required."),
});

type FormData = z.infer<typeof formSchema>;

const steps = [
  { id: 'academic', fields: ['course', 'year', 'semester', 'major'], title: 'Academic Info' },
  { id: 'goals', fields: ['careerGoal'], title: 'Your Ambitions' },
  { id: 'schedule', fields: ['collegeStart', 'collegeEnd'], title: 'Your Schedule' },
];

export default function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const { user, updateUser, loading } = useUser();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      course: '',
      year: '',
      semester: '',
      major: '',
      careerGoal: '',
      collegeStart: '09:00',
      collegeEnd: '17:00',
    },
  });
  
  useEffect(() => {
    // Reset form with user data from context when it loads
    if (!loading && user) {
        form.reset({
            course: user.course || '',
            year: user.year || '',
            semester: user.semester || '',
            major: user.major || '',
            careerGoal: user.careerGoal || '',
            collegeStart: user.collegeStart || '09:00',
            collegeEnd: user.collegeEnd || '17:00',
        });
    }
  }, [user, loading, form]);


  const nextStep = async () => {
    const fields = steps[currentStep].fields as (keyof FormData)[];
    const output = await form.trigger(fields, { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep(step => step + 1);
    } else {
        await form.handleSubmit(onSubmit)();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(step => step - 1);
    }
  };
  
  const onSubmit = (data: FormData) => {
    updateUser(data);
    router.push('/dashboard');
  }

  const progress = ((currentStep + 1) / steps.length) * 100;

  if (loading) {
      return (
          <Card>
              <CardContent className='p-6'>
                  <div className="mb-6 space-y-4">
                      <Skeleton className="h-7 w-1/3" />
                      <Skeleton className="h-2 w-full" />
                  </div>
                  <div className="space-y-6">
                       <Skeleton className="h-10 w-full" />
                       <Skeleton className="h-10 w-full" />
                  </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-24" />
              </CardFooter>
          </Card>
      )
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="mb-6">
            <h3 className="text-xl font-semibold mb-2 font-headline">{steps[currentStep].title}</h3>
            <Progress value={progress} className="h-2" />
        </div>
        <Form {...form}>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {currentStep === 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="course" render={({ field }) => (
                  <FormItem><FormLabel>Course</FormLabel><FormControl><Input placeholder="e.g., Bachelor of Science" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="major" render={({ field }) => (
                  <FormItem><FormLabel>Major/Domain</FormLabel><FormControl><Input placeholder="e.g., Computer Science" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="year" render={({ field }) => (
                  <FormItem><FormLabel>Year of Study</FormLabel><FormControl><Input placeholder="e.g., 3rd" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="semester" render={({ field }) => (
                  <FormItem><FormLabel>Current Semester</FormLabel><FormControl><Input placeholder="e.g., 6th" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
            )}
            {currentStep === 1 && (
              <FormField control={form.control} name="careerGoal" render={({ field }) => (
                <FormItem><FormLabel>What is your ultimate career goal?</FormLabel><FormControl><Input placeholder="e.g., Become a Product Manager at a top tech firm" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            )}
            {currentStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="collegeStart" render={({ field }) => (
                  <FormItem><FormLabel>College Start Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="collegeEnd" render={({ field }) => (
                  <FormItem><FormLabel>College End Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
            )}
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Previous
        </Button>
        <Button onClick={nextStep}>
          {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
