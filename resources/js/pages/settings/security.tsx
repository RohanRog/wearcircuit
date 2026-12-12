import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import { ShieldCheck } from 'lucide-react';

import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import { edit } from '@/routes/security';
import type { Props as ManagePasskeysProps } from '@/components/manage-passkeys';
import ManagePasskeys from '@/components/manage-passkeys';
import type { Props as ManageTwoFactorProps } from '@/components/manage-two-factor';
import ManageTwoFactor from '@/components/manage-two-factor';

type Props = {
    passwordRules: string;
} & ManagePasskeysProps &
    ManageTwoFactorProps;

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Security | WEARCIRCUIT" />

            <div className="space-y-9 text-foreground">
                <div>
                    <p className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                        ACCOUNT PROTECTION
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-foreground">
                        Security settings
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Manage your password, two-factor authentication and
                        secure sign-in methods.
                    </p>
                </div>

                {/* Password settings */}
                <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-7">
                    <div className="mb-7">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <ShieldCheck className="h-6 w-6" />
                            </div>

                            <div>
                                <h3 className="text-lg font-black text-card-foreground">
                                    Update password
                                </h3>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Keep your account protected.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Form
                        {...SecurityController.update.form()}
                        options={{
                            preserveScroll: true,
                        }}
                        resetOnError={[
                            'password',
                            'password_confirmation',
                            'current_password',
                        ]}
                        resetOnSuccess
                        onError={(errors) => {
                            if (errors.password) {
                                passwordInput.current?.focus();
                            }

                            if (errors.current_password) {
                                currentPasswordInput.current?.focus();
                            }
                        }}
                        className="space-y-6"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="current_password"
                                        className="font-bold text-foreground"
                                    >
                                        Current password
                                    </Label>

                                    <PasswordInput
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        name="current_password"
                                        className="h-12 w-full rounded-xl border-input bg-background text-foreground placeholder:text-muted-foreground"
                                        autoComplete="current-password"
                                        placeholder="Enter current password"
                                    />

                                    <InputError
                                        message={errors.current_password}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password"
                                        className="font-bold text-foreground"
                                    >
                                        New password
                                    </Label>

                                    <PasswordInput
                                        id="password"
                                        ref={passwordInput}
                                        name="password"
                                        className="h-12 w-full rounded-xl border-input bg-background text-foreground placeholder:text-muted-foreground"
                                        autoComplete="new-password"
                                        placeholder="Enter new password"
                                        passwordrules={props.passwordRules}
                                    />

                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password_confirmation"
                                        className="font-bold text-foreground"
                                    >
                                        Confirm new password
                                    </Label>

                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        className="h-12 w-full rounded-xl border-input bg-background text-foreground placeholder:text-muted-foreground"
                                        autoComplete="new-password"
                                        placeholder="Confirm new password"
                                        passwordrules={props.passwordRules}
                                    />

                                    <InputError
                                        message={errors.password_confirmation}
                                    />
                                </div>

                                <div className="border-t border-border pt-5">
                                    <Button
                                        disabled={processing}
                                        data-test="update-password-button"
                                        className="h-11 rounded-xl bg-[#315CFF] px-7 font-bold text-white hover:bg-[#2449D8]"
                                    >
                                        {processing
                                            ? 'Updating...'
                                            : 'Save new password'}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </section>

                {/* Two-factor authentication */}
                <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-7">
                    <div className="mb-6">
                        <p className="text-xs font-black tracking-widest text-[#159BA9] uppercase">
                            EXTRA PROTECTION
                        </p>

                        <h3 className="mt-2 text-lg font-black text-card-foreground">
                            Two-factor authentication
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Add another layer of protection to your account.
                        </p>
                    </div>

                    <ManageTwoFactor
                        canManageTwoFactor={props.canManageTwoFactor}
                        requiresConfirmation={props.requiresConfirmation}
                        twoFactorEnabled={props.twoFactorEnabled}
                    />
                </section>

                {/* Passkeys */}
                <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-7">
                    <div className="mb-6">
                        <p className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                            MODERN SIGN-IN
                        </p>

                        <h3 className="mt-2 text-lg font-black text-card-foreground">
                            Passkeys
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Manage the passkeys associated with your account.
                        </p>
                    </div>

                    <ManagePasskeys
                        canManagePasskeys={props.canManagePasskeys}
                        passkeys={props.passkeys}
                    />
                </section>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Security settings',
            href: edit(),
        },
    ],
};
