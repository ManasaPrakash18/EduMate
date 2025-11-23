'use client';
import AppSidebar from '@/components/layout/sidebar';
import AppHeader from '@/components/layout/header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useUser } from '@/hooks/use-user';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user.email) {
      router.push('/login');
    }
  }, [user.email, loading, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen">
        <div className="w-64 border-r p-3 flex-col gap-4 hidden md:flex">
            <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-7 rounded-full" />
                <Skeleton className="h-6 w-32" />
            </div>
            <div className="flex flex-col items-center mt-6">
                <Skeleton className="h-20 w-20 rounded-full" />
                <Skeleton className="h-5 w-24 mt-4" />
                <Skeleton className="h-3 w-32 mt-2" />
            </div>
            <div className="mt-6 space-y-2">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-md"/>)}
            </div>
        </div>
        <div className="flex-1 flex flex-col">
            <div className="h-16 border-b flex items-center justify-end px-6 gap-4">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-9 w-9 rounded-full" />
            </div>
             <main className="flex-1 p-4 sm:p-6 lg:p-8">
                 <div className="space-y-6">
                    <Skeleton className="h-9 w-1/3" />
                    <Skeleton className="h-60 w-full" />
                </div>
            </main>
        </div>
      </div>
    );
  }

  if (!user.email) {
    return null; // Don't render anything while redirecting
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="flex flex-col flex-1 min-h-screen bg-muted/30">
        <AppHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </SidebarProvider>
  );
}
