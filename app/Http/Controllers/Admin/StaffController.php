<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AssignStaffRolesRequest;
use App\Models\Admin;
use App\Models\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/staff/index', [
            'admins' => Admin::query()->with('roles:id,name,slug')->orderBy('name')->paginate(30),
            'roles' => Role::query()->with('permissions:id,name,slug')->orderBy('name')->get(),
        ]);
    }

    public function update(AssignStaffRolesRequest $request, Admin $admin): RedirectResponse
    {
        $roleIds = $request->validated('role_ids');

        DB::transaction(function () use ($admin, $roleIds): void {
            $adminRole = Role::query()->where('slug', 'admin')->lockForUpdate()->first();

            if ($adminRole !== null
                && $admin->roles()->whereKey($adminRole->id)->exists()
                && ! in_array($adminRole->id, array_map('intval', $roleIds), true)
                && Admin::query()->whereHas('roles', fn ($query) => $query->whereKey($adminRole->id))->count() <= 1) {
                throw ValidationException::withMessages([
                    'role_ids' => 'The last administrator cannot be removed.',
                ]);
            }

            $admin->roles()->sync($roleIds);
        });

        return to_route('admin.staff.index')->with('status', 'Staff roles updated.');
    }
}
