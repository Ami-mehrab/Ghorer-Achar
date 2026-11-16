<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class OpenAiCompatibleClient
{
    public function isConfigured(): bool
    {
        return filled(config('services.ai.api_key'))
            && filled(config('services.ai.base_url'))
            && filled(config('services.ai.model'));
    }

    public function complete(string $systemPrompt, string $userPrompt): string
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('The AI service is not configured.');
        }

        $response = Http::acceptJson()
            ->withToken((string) config('services.ai.api_key'))
            ->connectTimeout(5)
            ->timeout((int) config('services.ai.timeout', 20))
            ->post(rtrim((string) config('services.ai.base_url'), '/').'/chat/completions', [
                'model' => config('services.ai.model'),
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPrompt],
                ],
                'temperature' => 0.2,
            ])
            ->throw();

        $content = $response->json('choices.0.message.content');

        if (! is_string($content) || trim($content) === '') {
            throw new RuntimeException('The AI service returned an empty or invalid response.');
        }

        return trim($content);
    }
}
