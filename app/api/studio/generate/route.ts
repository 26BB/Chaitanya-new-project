import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { getGeminiClient } from '@/lib/gemini';

export const runtime = 'nodejs';
export const maxDuration = 60;

const ALLOWED_LOCAL_IMAGES = new Set([
  '/images/hero_nordic_timber.jpg',
  '/images/wp_alpine_dawn.jpg',
  '/images/wp_kyoto_moss.jpg',
  '/images/wp_terracotta_dune.jpg',
  '/images/wp_travertine_arch.jpg',
  '/images/wp_ceramic_still.jpg',
]);

function deriveTitle(prompt: string): string {
  const cleaned = prompt
    .replace(/["'.,;!?]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);
  if (cleaned.length === 0) return 'Custom Studio Scene';
  return cleaned
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      prompt?: unknown;
      remixSource?: unknown;
    };

    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!rawPrompt) {
      return NextResponse.json(
        { error: 'Please describe the desktop scene you would like to generate.' },
        { status: 400 }
      );
    }

    if (rawPrompt.length > 400) {
      return NextResponse.json(
        { error: 'Scene descriptions must be 400 characters or fewer.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const styleDirection = `Create a calm, museum-grade 16:9 widescreen laptop desktop wallpaper photograph. Scene: ${rawPrompt}. Use balanced natural daylight or tranquil dusk illumination, low-glare exposure suitable for long desktop focus sessions, refined organic textures, clean open negative space, Leica medium format aesthetic, no text, no watermarks, no UI elements, no logos.`;

    const remixPath =
      typeof body.remixSource === 'string' &&
      ALLOWED_LOCAL_IMAGES.has(body.remixSource)
        ? body.remixSource
        : null;

    let input:
      | string
      | Array<
          | { type: 'image'; data: string; mime_type: string }
          | { type: 'text'; text: string }
        > = styleDirection;

    if (remixPath) {
      const fullPath = path.join(process.cwd(), 'public', remixPath);
      const imageBuffer = await fs.readFile(fullPath);
      input = [
        {
          type: 'image',
          data: imageBuffer.toString('base64'),
          mime_type: 'image/jpeg',
        },
        {
          type: 'text',
          text: `Remix this desktop wallpaper photograph with the following direction while preserving its serene, uncluttered 16:9 composition and medium-format calm: ${rawPrompt}. No text, no watermarks, no UI elements.`,
        },
      ];
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-3.1-flash-lite-image',
      input,
      response_format: {
        type: 'image',
        aspect_ratio: '16:9',
      },
      store: false,
    });

    const img = interaction.output_image;
    if (!img?.data) {
      return NextResponse.json(
        {
          error:
            'The studio returned no image for this prompt. Try refining your description and generating again.',
        },
        { status: 502 }
      );
    }

    const mimeType = img.mime_type || 'image/png';
    const imageUrl = `data:${mimeType};base64,${img.data}`;

    return NextResponse.json({
      id: `ai-${Date.now()}`,
      title: deriveTitle(rawPrompt),
      prompt: rawPrompt,
      imageUrl,
      mimeType,
      isRemix: Boolean(remixPath),
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate scene right now.';
    const lower = message.toLowerCase();

    if (
      lower.includes('resource_exhausted') ||
      lower.includes('429') ||
      lower.includes('quota')
    ) {
      return NextResponse.json(
        {
          error:
            'Image generation quota reached or requires a billing-enabled API key. Select a paid key in Settings > Secrets to generate custom scenes.',
        },
        { status: 429 }
      );
    }

    if (
      lower.includes('permission_denied') ||
      lower.includes('api_key_invalid') ||
      lower.includes('403') ||
      lower.includes('api key')
    ) {
      return NextResponse.json(
        {
          error:
            'Check your Gemini API key in Settings > Secrets to enable the Custom AI Scene Studio.',
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
