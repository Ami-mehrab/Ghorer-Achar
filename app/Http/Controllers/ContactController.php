<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactRequest;
use App\Mail\ContactMessage;
use App\Models\StoreSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function show(): Response
    {
        $supportEmail = (string) StoreSetting::setting('support_email', '');

        return Inertia::render('storefront/contact', [
            'support_email' => $supportEmail,
            'support_phone' => (string) StoreSetting::setting('support_phone', ''),
            'contact_form_available' => filter_var($supportEmail, FILTER_VALIDATE_EMAIL) !== false,
        ]);
    }

    public function store(StoreContactRequest $request): RedirectResponse
    {
        $recipient = StoreSetting::setting('support_email');

        if (! is_string($recipient) || filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
            throw ValidationException::withMessages([
                'contact' => 'The contact form is temporarily unavailable. Please try again later.',
            ]);
        }

        $message = $request->validated();
        Mail::to($recipient)->send(new ContactMessage(
            senderName: $message['name'],
            senderEmail: $message['email'],
            body: $message['message'],
        ));

        return back()->with('status', 'Thank you. Your message has been sent.');
    }
}
