import { Form, Head, Link, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import CustomerLayout from '@/components/customer-layout';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { send } from '@/routes/verification';

type Props = {
    auth: {
        customer: {
            name: string;
            email: string;
            email_verified_at: string | null;
        };
    };
};

export default function CustomerProfile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<Props>().props;

    return (
        <CustomerLayout>
            <Head title="Profile settings" />
            <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                Your account
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold">
                Profile
            </h1>
            <p className="mt-2 text-sm text-[#806b58]">
                Update your name and email address.
            </p>

            <Form
                {...ProfileController.update.form()}
                options={{ preserveScroll: true }}
                className="mt-6 grid gap-5 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:max-w-2xl sm:p-7"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="profile-name">Name</Label>
                            <Input
                                id="profile-name"
                                defaultValue={auth.customer.name}
                                name="name"
                                required
                                autoComplete="name"
                            />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="profile-email">Email address</Label>
                            <Input
                                id="profile-email"
                                type="email"
                                defaultValue={auth.customer.email}
                                name="email"
                                required
                                autoComplete="email"
                            />
                            <InputError message={errors.email} />
                        </div>
                        {mustVerifyEmail &&
                            auth.customer.email_verified_at === null && (
                                <p className="text-sm text-[#806b58]">
                                    Your email is unverified.{' '}
                                    <Link
                                        href={send()}
                                        method="post"
                                        as="button"
                                        className="font-semibold text-[#a7462b] underline"
                                    >
                                        Resend verification email
                                    </Link>
                                    {status === 'verification-link-sent' && (
                                        <span className="mt-2 block text-[#526a42]">
                                            A new verification link has been
                                            sent.
                                        </span>
                                    )}
                                </p>
                            )}
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-fit rounded-full bg-[#4b281f] text-[#fff8e9] hover:bg-[#a7462b]"
                        >
                            Save changes
                        </Button>
                    </>
                )}
            </Form>

            <div className="mt-8 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:max-w-2xl sm:p-7">
                <DeleteUser />
            </div>
        </CustomerLayout>
    );
}
