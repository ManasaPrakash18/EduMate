'use client';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import { NAV_LINKS } from '@/lib/constants';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/hooks/use-user';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';

export default function AppSidebar() {
  const pathname = usePathname();
  const { user, loading } = useUser();
  
  const userInitials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : '';

  return (
    <Sidebar>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <div className="flex flex-col items-center mb-6 text-center group-data-[collapsible=icon]:hidden">
            {loading ? (
                <>
                    <Skeleton className="h-20 w-20 rounded-full" />
                    <Skeleton className="h-5 w-24 mt-4" />
                    <Skeleton className="h-3 w-32 mt-2" />
                </>
            ) : (
                <>
                    <Avatar className="w-20 h-20 mb-2 border-2 border-primary">
                        <AvatarFallback className="text-3xl font-bold">{userInitials}</AvatarFallback>
                    </Avatar>
                    <p className="font-semibold text-lg">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.careerGoal}</p>
                </>
            )}
        </div>
        <SidebarMenu>
          {NAV_LINKS.map((link) => (
            <SidebarMenuItem key={link.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(link.href)}
                tooltip={{ children: link.label, side: 'right' }}
              >
                <Link href={link.href}>
                  <link.icon className="h-5 w-5" />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
