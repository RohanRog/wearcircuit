import { Link } from '@inertiajs/react';
import {
    Home,
    Store,
    ShoppingCart,
    ReceiptText,
    LayoutDashboard,
    Settings,
} from 'lucide-react';

import { NavUser } from '@/components/nav-user';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

const navigationItems = [
    { title: 'Home', href: '/', icon: Home },
    { title: 'Marketplace', href: '/#store', icon: Store },
    { title: 'Shopping Cart', href: '/cart', icon: ShoppingCart },
    { title: 'My Orders', href: '/orders', icon: ReceiptText },
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { title: 'Account Settings', href: '/settings/profile', icon: Settings },
];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
        >
            <SidebarHeader className="border-b border-sidebar-border px-3 py-4">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="hover:bg-sidebar-accent"
                        >
                            <Link href="/">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#315CFF] text-xl font-black text-white">
                                    W
                                </div>

                                <div className="flex min-w-0 flex-col">
                                    <span className="truncate text-base font-black tracking-tight text-sidebar-foreground">
                                        WEAR
                                        <span className="text-[#315CFF]">
                                            CIRCUIT
                                        </span>
                                    </span>

                                    <span className="truncate text-[10px] font-medium text-muted-foreground">
                                        Your wearable marketplace
                                    </span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-2 py-5">
                <div className="px-3 pb-3 text-[10px] font-black tracking-[0.18em] text-muted-foreground uppercase">
                    YOUR MARKETPLACE
                </div>

                <SidebarMenu className="gap-1">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    tooltip={item.title}
                                    className="h-11 rounded-xl text-sm font-semibold text-sidebar-foreground/80 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                >
                                    <Link href={item.href}>
                                        <Icon className="size-4 shrink-0" />
                                        <span>{item.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>

                <div className="mx-2 mt-auto rounded-2xl bg-[#151A32] p-4 text-white">
                    <div className="text-xs font-black text-[#24C8D6]">
                        SMART MATCH
                    </div>

                    <p className="mt-2 text-sm font-bold">
                        Find your device match.
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-slate-300">
                        Discover wearable-compatible digital products.
                    </p>

                    <Link
                        href="/#compatibility"
                        className="mt-3 inline-block text-xs font-bold text-[#CEFA55] hover:underline"
                    >
                        Explore compatibility →
                    </Link>
                </div>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-3">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
