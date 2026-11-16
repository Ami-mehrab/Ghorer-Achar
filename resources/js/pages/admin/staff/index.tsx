import { Head, useForm } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type Role = {
    id: number;
    name: string;
    slug: string;
    permissions: { id: number; name: string; slug: string }[];
};
type User = { id: number; name: string; email: string; roles: Role[] };

function UserRoleEditor({ user, roles }: { user: User; roles: Role[] }) {
    const form = useForm({ role_ids: user.roles.map((role) => role.id) });
    function toggleRole(roleId: number, checked: boolean) {
        form.setData(
            'role_ids',
            checked
                ? [...form.data.role_ids, roleId]
                : form.data.role_ids.filter((id) => id !== roleId),
        );
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                form.put(Admin.StaffController.update.url(user.id));
            }}
            className="grid gap-3 border-b p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-center"
        >
            <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
                {roles.map((role) => (
                    <label
                        key={role.id}
                        className="flex items-center gap-2 text-sm"
                    >
                        <input
                            type="checkbox"
                            checked={form.data.role_ids.includes(role.id)}
                            onChange={(event) =>
                                toggleRole(role.id, event.target.checked)
                            }
                        />
                        {role.name}
                    </label>
                ))}
            </div>
            <button
                disabled={form.processing}
                className="h-10 rounded-md border px-4"
            >
                Save roles
            </button>
            {form.errors.role_ids && (
                <p className="text-sm text-destructive sm:col-span-3">
                    {form.errors.role_ids}
                </p>
            )}
        </form>
    );
}

export default function StaffIndex({
    users,
    roles,
}: {
    users: { data: User[] };
    roles: Role[];
}) {
    return (
        <AdminLayout>
            <Head title="Staff access" />
            <h1 className="text-3xl font-bold">Staff access</h1>
            <p className="mt-2 text-sm text-muted-foreground">
                Roles grant the permissions listed below. Use the command line
                to grant the first administrator role.
            </p>
            <div className="mt-6 rounded-xl border">
                {users.data.map((user) => (
                    <UserRoleEditor key={user.id} user={user} roles={roles} />
                ))}
            </div>
        </AdminLayout>
    );
}
