<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AcharTranslationService;
use App\Services\OpenAiCompatibleClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationPreviewController extends Controller
{
    public function __invoke(
        Request $request,
        AcharTranslationService $translation,
        OpenAiCompatibleClient $client,
    ): JsonResponse {
        $validated = $request->validate([
            'texts' => [
                'required',
                'array:name,short_description,description,ingredients,storage_instructions,category_name,category_description',
                'min:1',
                'max:5',
            ],
            'texts.*' => ['required', 'string', 'max:5000'],
        ]);

        if (! $client->isConfigured()) {
            return response()->json([
                'message' => 'AI translation is not configured. Enter and review the Bengali text manually, or configure the server-side AI provider.',
            ], 503);
        }

        return response()->json([
            'translations' => $translation->translate($validated['texts']),
        ]);
    }
}
