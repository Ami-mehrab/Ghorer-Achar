export function getHttpErrorMessage(data: string): string | null {
    let response: unknown;

    try {
        response = JSON.parse(data);
    } catch (error) {
        if (error instanceof SyntaxError) {
            return null;
        }

        throw error;
    }

    if (
        typeof response === 'object' &&
        response !== null &&
        'message' in response &&
        typeof response.message === 'string'
    ) {
        return response.message;
    }

    return null;
}
