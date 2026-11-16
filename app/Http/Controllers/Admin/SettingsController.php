<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\StoreSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings/index', [
            'settings' => [
                'store_name' => StoreSetting::setting('store_name', 'Achar Commerce'),
                'support_email' => StoreSetting::setting('support_email', ''),
                'support_phone' => StoreSetting::setting('support_phone', ''),
                'whatsapp_number' => StoreSetting::setting('whatsapp_number', '') ?? '',
                'messenger_url' => StoreSetting::setting('messenger_url', '') ?? '',
                'free_shipping_threshold_poysha' => StoreSetting::setting('free_shipping_threshold_poysha'),
            ],
        ]);
    }

    public function update(UpdateSettingsRequest $request): RedirectResponse
    {
        foreach ($request->validated() as $key => $value) {
            StoreSetting::query()->updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'is_public' => true],
            );
        }

        return to_route('admin.settings.edit')->with('status', 'Store settings updated.');
    }
}
