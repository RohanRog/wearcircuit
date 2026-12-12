import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const currentPage =
        breadcrumbs.length > 0
            ? breadcrumbs[breadcrumbs.length - 1].title
            : 'Account';

    return (
        <header className="sticky top-0 z-30 flex min-h-20 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 text-foreground backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-4">
                <SidebarTrigger className="rounded-xl text-muted-foreground transition hover:bg-accent hover:text-accent-foreground" />

                <div>
                    <p className="text-[10px] font-black tracking-[0.2em] text-[#315CFF] uppercase">
                        WEARCIRCUIT MEMBER AREA
                    </p>

                    <h1 className="mt-1 text-lg font-black tracking-tight text-foreground sm:text-xl">
                        {currentPage}
                    </h1>
                </div>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
                <div className="flex items-center gap-2 rounded-full border border-[#24C8D6]/30 bg-[#24C8D6]/10 px-4 py-2">
                    <span className="h-2 w-2 rounded-full bg-[#24C8D6]" />

                    <span className="text-[10px] font-black tracking-wider text-teal-700 dark:text-teal-300">
                        YOUR TECH. YOUR TRAINING.
                    </span>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315CFF] text-lg font-black text-white shadow-md shadow-blue-500/20">
                    W
                </div>
            </div>
        </header>
    );
}
