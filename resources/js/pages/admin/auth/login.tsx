import { Form, Head } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import AdminAuthLayout from '@/components/admin-auth-layout';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/routes/admin/login';

export default function AdminLogin() {
    return (
        <AdminAuthLayout>
            <Head title="অ্যাডমিন লগইন" />
            <div className="grid size-11 place-items-center rounded-2xl bg-[#f5edd9] text-[#d97724]">
                <KeyRound size={21} />
            </div>
            <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-[#d97724]">
                অ্যাডমিন প্যানেল
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold">
                আবার স্বাগতম
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#667368]">
                অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন।
            </p>

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="mt-6 grid gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-email">ইমেইল ঠিকানা</Label>
                            <Input
                                id="admin-email"
                                type="email"
                                name="email"
                                autoComplete="username"
                                required
                                autoFocus
                            />
                            <InputError message={errors.email} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="admin-password">পাসওয়ার্ড</Label>
                            <PasswordInput
                                id="admin-password"
                                name="password"
                                autoComplete="current-password"
                                required
                            />
                            <InputError message={errors.password} />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-[#42584b]">
                            <input
                                type="checkbox"
                                name="remember"
                                value="1"
                                className="size-4 accent-[#d97724]"
                            />
                            আমাকে মনে রাখুন
                        </label>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="mt-1 h-11 rounded-full bg-[#18392d] text-[#fffdf7] hover:bg-[#d97724]"
                        >
                            {processing
                                ? 'প্রবেশ করা হচ্ছে…'
                                : 'নিরাপদে প্রবেশ করুন'}
                        </Button>
                    </>
                )}
            </Form>
        </AdminAuthLayout>
    );
}
