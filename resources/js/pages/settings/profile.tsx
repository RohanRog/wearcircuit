import { Form, Head, usePage, Link } from '@inertiajs/react';

import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Profile settings | WEARCIRCUIT" />

            <div className="space-y-8 text-foreground">
                {/* Page heading */}
                <div>
                    <p className="text-xs font-black uppercase tracking-widest text-[#315CFF]">
                        PERSONAL INFORMATION
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-foreground">
                        Your profile
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Manage your name and email address associated with
                        your WEARCIRCUIT account.
                    </p>
                </div>

                {/* Profile details */}
                <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-7">
                    <div className="mb-7 flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315CFF] text-xl font-black text-white">
                            {auth.user.name
                                .split(' ')
                                .map((part) => part.charAt(0))
                                .join('')
                                .substring(0, 2)
                                .toUpperCase()}
                        </div>

                        <div>
                            <p className="text-lg font-black text-card-foreground">
                                {auth.user.name}
                            </p>

                            <p className="text-sm text-muted-foreground">
                                WEARCIRCUIT customer
                            </p>
                        </div>
                    </div>

                    <Form
                        {...ProfileController.update.form()}
                        options={{
                            preserveScroll: true,
                        }}
                        className="space-y-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="name"
                                        className="font-bold text-foreground"
                                    >
                                        Full name
                                    </Label>

                                    <Input
                                        id="name"
                                        className="h-12 rounded-xl border-input bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:border-[#315CFF]"
                                        defaultValue={auth.user.name}
                                        name="name"
                                        required
                                        autoComplete="name"
                                        placeholder="Your full name"
                                    />

                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="email"
                                        className="font-bold text-foreground"
                                    >
                                        Email address
                                    </Label>

                                    <Input
                                        id="email"
                                        type="email"
                                        className="h-12 rounded-xl border-input bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:border-[#315CFF]"
                                        defaultValue={auth.user.email}
                                        name="email"
                                        required
                                        autoComplete="username"
                                        placeholder="Your email address"
                                    />

                                    <InputError message={errors.email} />
                                </div>

                                {mustVerifyEmail &&
                                    auth.user.email_verified_at === null && (
                                        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                                            <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                                                Email verification pending
                                            </p>

                                            <p className="mt-1 text-sm leading-6 text-amber-700/90 dark:text-amber-200/90">
                                                Your email has not been
                                                verified. You can continue
                                                using the demonstration
                                                marketplace.
                                            </p>

                                            <Link
                                                href={send()}
                                                as="button"
                                                className="mt-3 text-sm font-bold text-[#315CFF] underline"
                                            >
                                                Resend verification email
                                            </Link>

                                            {status ===
                                                'verification-link-sent' && (
                                                <p className="mt-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                                    A new verification link
                                                    has been requested.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
                                    <Button
                                        disabled={processing}
                                        data-test="update-profile-button"
                                        className="h-11 rounded-xl bg-[#315CFF] px-7 font-bold text-white hover:bg-[#2449D8]"
                                    >
                                        {processing
                                            ? 'Saving...'
                                            : 'Save changes'}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>

                {/* Account deletion */}
                <div className="border-t border-border pt-7">
                    <div className="mb-5">
                        <h3 className="text-lg font-black text-foreground">
                            Account management
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage your WEARCIRCUIT account.
                        </p>
                    </div>

                    <DeleteUser />
                </div>
            </div>
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};