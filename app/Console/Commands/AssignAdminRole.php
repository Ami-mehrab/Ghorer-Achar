<?php

namespace App\Console\Commands;

use App\Models\Admin;
use App\Models\Role;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('commerce:assign-admin-role {email : Email address of the existing administrator}')]
#[Description('Grant the store administrator role to an existing admin account')]
class AssignAdminRole extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $admin = Admin::query()->where('email', $this->argument('email'))->first();
        $adminRole = Role::query()->where('slug', 'admin')->first();

        if ($admin === null || $adminRole === null) {
            $this->components->error('The admin account or seeded admin role could not be found.');

            return self::FAILURE;
        }

        $admin->roles()->syncWithoutDetaching([$adminRole->id]);
        $this->components->info("Administrator access granted to {$admin->email}.");

        return self::SUCCESS;
    }
}
