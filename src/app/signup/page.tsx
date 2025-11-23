
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Logo from '@/components/logo';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/use-user';

const formSchema = z.object({
    name: z.string().min(2, "Name is required."),
    email: z.string().email("Invalid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function SignupPage() {
    const router = useRouter();
    const { updateUser } = useUser();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
        },
    });

    const onSubmit = (values: z.infer<typeof formSchema>) => {
        const newUserProfile = {
            name: values.name,
            email: values.email,
            course: '',
            year: '',
            semester: '',
            major: '',
            careerGoal: '',
            collegeStart: '09:00',
            collegeEnd: '17:00',
            focusWindows: [],
            image: ''
        };
        updateUser(newUserProfile);
        router.push('/onboarding');
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-secondary p-4">
           <div className="absolute top-8 left-8">
            <Logo />
          </div>
          <Card className="w-full max-w-sm">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
                    <CardDescription>Join EduMateAI to supercharge your studies.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem className='grid gap-2 text-left'><Label>Full Name</Label><FormControl><Input placeholder="Alex Doe" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem className='grid gap-2 text-left'><Label>Email</Label><FormControl><Input type="email" placeholder="m@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="password" render={({ field }) => (
                            <FormItem className='grid gap-2 text-left'><Label>Password</Label><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                    <Button type="submit" className="w-full">Create Account</Button>
                    <div className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="underline font-medium text-primary">
                        Login
                        </Link>
                    </div>
                    </CardFooter>
                </form>
            </Form>
          </Card>
        </div>
    );
}
