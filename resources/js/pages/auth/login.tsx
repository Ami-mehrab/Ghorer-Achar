import { Form, Head, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    return (
        <>
            <Head title={text('logIn')} />

            <div className="mb-5 space-y-1">
                <p className="text-xs font-semibold tracking-[0.16em] text-[#a7462b] uppercase">
                    {text('accountSignIn')}
                </p>
                <h1 className="font-serif text-2xl font-semibold text-[#4b281f]">
                    {text('logIn')}
                </h1>
                <p className="text-sm leading-5 text-[#806b58]">
                    {text('loginIntro')}
                </p>
            </div>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-1.5">
                                <Label htmlFor="email">
                                    {text('emailAddress')}
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    placeholder="email@example.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-1.5">
                                <div className="flex items-center">
                                    <Label htmlFor="password">
                                        {text('password')}
                                    </Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-xs"
                                        >
                                            {text('forgotPassword')}
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                    placeholder={text('password')}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-3">
                                <Checkbox id="remember" name="remember" />
                                <Label htmlFor="remember">
                                    {text('rememberMe')}
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="mt-1 min-h-11 w-full"
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                {text('logIn')}
                            </Button>
                        </div>

                        <div className="text-center text-sm text-muted-foreground">
                            {text('noAccount')}{' '}
                            <TextLink href={register()}>
                                {text('signUp')}
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Log in to your account',
    description: 'Enter your email and password below to log in',
};
