import Anthropic from '@anthropic-ai/sdk';

export class RecognitionUnavailableError extends Error {}

function stripDataUrlPrefix(dataUrl: string): { mediaType: string; base64: string } {
  const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) {
    return { mediaType: 'image/jpeg', base64: dataUrl };
  }
  return { mediaType: match[1], base64: match[2] };
}

export async function recognizeAssetNumber(photoBase64: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new RecognitionUnavailableError('Ключ API не настроен');
  }

  const client = new Anthropic({ apiKey });
  const { mediaType, base64 } = stripDataUrlPrefix(photoBase64);

  const response = await client.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 64,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType as 'image/jpeg' | 'image/png', data: base64 },
          },
          {
            type: 'text',
            text: 'На фото бирка с инвентарным номером основного средства ("Номер ОС"). Ответь только самим номером, без пояснений. Если номер не читается, ответь пустой строкой.',
          },
        ],
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  const recognized = textBlock && textBlock.type === 'text' ? textBlock.text.trim() : '';
  return recognized;
}
