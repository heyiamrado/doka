export async function readText(uri: string): Promise<string[]> {
  try {
    const { extractTextFromImage, isSupported } = await import('expo-text-extractor');
    return isSupported ? await extractTextFromImage(uri) : [];
  } catch {
    return [];
  }
}
