export function extractMessage(err: any): string {
    if (!err) return '';

    const tryGet = (path: string) =>
        path.split('.').reduce((obj, key) => obj?.[key], err);

    return (
        tryGet('error.message') ||
        tryGet('error.error.message') ||
        tryGet('message') ||
        tryGet('error') ||
        JSON.stringify(err)
    );
}
