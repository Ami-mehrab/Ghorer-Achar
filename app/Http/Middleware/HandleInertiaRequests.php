<?php

namespace App\Http\Middleware;

use App\Models\StoreSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $isAdminInterface = $request->is('admin', 'admin/*');
        $contactSettings = StoreSetting::query()
            ->whereIn('key', ['whatsapp_number', 'messenger_url'])
            ->where('is_public', true)
            ->get()
            ->keyBy('key');

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'locale' => app()->getLocale(),
            'assistantEnabled' => filled(config('services.ai.api_key')),
            'contactChannels' => [
                'whatsappNumber' => $contactSettings->get('whatsapp_number')?->value,
                'messengerUrl' => $contactSettings->get('messenger_url')?->value,
            ],
            'auth' => [
                'customer' => $isAdminInterface
                    ? null
                    : $request->user('customer')?->only(['id', 'name', 'email', 'phone', 'email_verified_at']),
                'admin' => $isAdminInterface
                    ? $request->user('admin')?->only(['id', 'name', 'email'])
                    : null,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
