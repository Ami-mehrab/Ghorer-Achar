<?php

namespace App\Http\Controllers;

use App\Services\AcharAssistantService;
use App\Services\OpenAiCompatibleClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcharAssistantController extends Controller
{
    public function __invoke(
        Request $request,
        AcharAssistantService $assistant,
        OpenAiCompatibleClient $client,
    ): JsonResponse {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:2000'],
        ]);

        if (! $client->isConfigured()) {
            return response()->json([
                'message' => app()->getLocale() === 'bn'
                    ? 'সহায়কটি এখনো সংযুক্ত করা হয়নি। দোকানের সঙ্গে যোগাযোগ করুন।'
                    : 'The assistant is not configured yet. Please contact the shop.',
            ], 503);
        }

        return response()->json([
            'answer' => $assistant->answer($validated['question'], app()->getLocale()),
        ]);
    }
}
