export function productImageUrl(path: string): string {
    return path.startsWith('images/') ? `/${path}` : `/storage/${path}`;
}
