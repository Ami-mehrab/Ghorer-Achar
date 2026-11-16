<?php

namespace App\Services;

use JsonException;
use RuntimeException;

class AcharTranslationService
{
    public function __construct(private OpenAiCompatibleClient $client) {}

    /**
     * @param  array<string, string>  $texts
     * @return array<string, string>
     *
     * @throws JsonException
     */
    public function translate(array $texts): array
    {
        $response = $this->client->complete(
            'Translate the supplied English ecommerce copy into natural, grammatically correct Bangladeshi Bengali (bn-BD). Preserve the exact meaning without adding claims, ingredients, or facts. Do not infer recipe or safety details. Return only a JSON object with exactly the same keys and Bengali string values.',
            json_encode($texts, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
        );
        $translations = json_decode($response, true, flags: JSON_THROW_ON_ERROR);

        if (! is_array($translations)) {
            throw new RuntimeException('The AI service returned invalid translation data.');
        }

        foreach ($texts as $key => $_text) {
            if (! is_string($translations[$key] ?? null) || trim($translations[$key]) === '') {
                throw new RuntimeException("The AI service did not return a Bengali translation for {$key}.");
            }
        }

        return array_intersect_key($translations, $texts);
    }
}
