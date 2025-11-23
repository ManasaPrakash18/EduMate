'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Logo from '@/components/logo';
import { useUser } from '@/hooks/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  email: z.string().email("Invalid email address."),
  password: z.string().min(1, "Password is required."),
});

export default function LoginPage() {
  const { user, loading, updateUser } = useUser();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: 'alex.doe@example.com',
      password: 'password',
    },
  });

  useEffect(() => {
    if (!loading && user.email) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleLogin = (values: z.infer<typeof formSchema>) => {
    // In a real app, you'd validate credentials here.
    // For this prototype, we'll simulate a successful login by finding
    // the user in localStorage or creating a new one.
    const storedUser = localStorage.getItem('userProfile');
    let userToLogin = null;

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.email === values.email) {
        userToLogin = parsedUser;
      }
    }
    
    if (!userToLogin) {
        // If user not found, create a basic profile from email.
        const nameFromEmail = values.email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        userToLogin = { 
            name: nameFromEmail, 
            email: values.email 
        };
    }

    updateUser(userToLogin);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-secondary p-4">
      <div className="absolute top-8 left-8">
        <Logo />
      </div>
      <Card className="w-full max-w-sm">
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogin)}>
                <CardHeader className="text-center">
                <CardTitle className="text-2xl font-headline">Welcome Back!</CardTitle>
                <CardDescription>Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                     <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem className='grid gap-2 text-left'><Label>Email</Label><FormControl><Input type="email" placeholder="m@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="password" render={({ field }) => (
                        <FormItem className='grid gap-2 text-left'><Label>Password</Label><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                    <Button type="submit" className="w-full">
                        Login
                    </Button>
                    <div className="text-center text-sm text-muted-foreground">
                        Don&apos;t have an account?{' '}
                        <Link href="/signup" className="underline font-medium text-primary">
                        Sign up
                        </Link>
                    </div>
                </CardFooter>
            </form>
        </Form>
      </Card>
    </div>
  );
}
