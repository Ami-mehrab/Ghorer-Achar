<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreAddressRequest;
use App\Http\Requests\Customer\UpdateAddressRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AddressController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');
        abort_unless($customer instanceof User, 403);

        return Inertia::render('customer/addresses/index', [
            'addresses' => $customer->addresses()
                ->orderByDesc('is_default')
                ->latest()
                ->get(),
        ]);
    }

    public function store(StoreAddressRequest $request): RedirectResponse
    {
        $customer = $request->user('customer');
        abort_unless($customer instanceof User, 403);
        $data = $request->validated();

        DB::transaction(function () use ($customer, $data): void {
            $isDefault = $data['is_default'] || ! $customer->addresses()->exists();

            if ($isDefault) {
                $customer->addresses()->update(['is_default' => false]);
            }

            $customer->addresses()->create([
                ...$data,
                'is_default' => $isDefault,
            ]);
        });

        return to_route('customer.addresses.index')->with('status', 'Address saved.');
    }

    public function update(UpdateAddressRequest $request, int $address): RedirectResponse
    {
        $customer = $request->user('customer');
        abort_unless($customer instanceof User, 403);
        $customerAddress = $customer->addresses()->findOrFail($address);
        $data = $request->validated();

        DB::transaction(function () use ($customer, $customerAddress, $data): void {
            if ($data['is_default']) {
                $customer->addresses()
                    ->where('id', '!=', $customerAddress->id)
                    ->update(['is_default' => false]);
            } elseif ($customerAddress->is_default) {
                $replacement = $customer->addresses()
                    ->where('id', '!=', $customerAddress->id)
                    ->latest()
                    ->first();

                if ($replacement === null) {
                    $data['is_default'] = true;
                } else {
                    $replacement->update(['is_default' => true]);
                }
            }

            $customerAddress->update($data);
        });

        return to_route('customer.addresses.index')->with('status', 'Address updated.');
    }

    public function destroy(Request $request, int $address): RedirectResponse
    {
        $customer = $request->user('customer');
        abort_unless($customer instanceof User, 403);
        $customerAddress = $customer->addresses()->findOrFail($address);
        $wasDefault = $customerAddress->is_default;

        DB::transaction(function () use ($customer, $customerAddress, $wasDefault): void {
            $customerAddress->delete();

            if ($wasDefault) {
                $customer->addresses()->latest()->first()?->update(['is_default' => true]);
            }
        });

        return to_route('customer.addresses.index')->with('status', 'Address removed.');
    }
}
