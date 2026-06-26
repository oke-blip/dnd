/**
 * Pluggable image provider for AI character-portrait generation.
 *
 * Phase 1 ships `StubImageProvider` which returns a curated set of four
 * portraits from the bundled reference assets. Later phases can register
 * `FalProvider`, `OpenAIImageProvider`, etc. without touching call sites.
 */

export interface PortraitRequest {
  prompt: string;
  /** Stable seed so the same prompt returns the same 4 picks in stub mode. */
  seed?: string;
  /** Number of variants to return. Currently fixed to 4 in the UI. */
  count?: number;
}

export interface PortraitResult {
  /** Public URL or data URL that <img src> can consume. */
  url: string;
  /** Provider-specific id, useful for retries / regeneration. */
  id: string;
}

export interface ImageProvider {
  readonly name: string;
  generatePortraits(req: PortraitRequest): Promise<PortraitResult[]>;
}

const STUB_PORTRAITS: PortraitResult[] = [
  { id: "stub-01", url: "/assets/portraits/portrait-stub-01.jpg" },
  { id: "stub-02", url: "/assets/portraits/portrait-stub-02.png" },
  { id: "stub-03", url: "/assets/portraits/portrait-stub-03.jpg" },
  { id: "stub-04", url: "/assets/portraits/portrait-stub-04.png" },
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function shuffleSeeded<T>(arr: readonly T[], seed: number): T[] {
  const out = [...arr];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const StubImageProvider: ImageProvider = {
  name: "stub",
  async generatePortraits({ prompt, seed, count = 4 }) {
    // Simulate provider latency so the UI loading state is exercised.
    await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));
    const s = hashString(`${seed ?? ""}::${prompt}`);
    return shuffleSeeded(STUB_PORTRAITS, s).slice(0, count);
  },
};

export const PollinationsImageProvider: ImageProvider = {
  name: "pollinations",
  async generatePortraits({ prompt, seed, count = 4 }) {
    // Pollinations generates an image directly from a URL.
    // To get variations (count=4), we append a random seed or number to the prompt/URL.
    // The prompt already includes STYLE_LOCK_SUFFIX if wrapped by caller.
    const baseSeed = seed ? hashString(seed) : Math.floor(Math.random() * 1000000);
    
    const results: PortraitResult[] = [];
    for (let i = 0; i < count; i++) {
      // Add a variant seed to ensure different images for each portrait
      const variantSeed = baseSeed + i;
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?seed=${variantSeed}&width=512&height=512&nologo=true`;
      results.push({ id: `pollinations-${variantSeed}`, url });
    }
    
    // Simulate a slight delay so the UI shows the loading animation gracefully
    await new Promise((r) => setTimeout(r, 1200));
    return results;
  },
};

/**
 * Selects the active provider based on env. Phase 1 always returns the stub.
 */
export function getImageProvider(): ImageProvider {
  const which = process.env.IMAGE_PROVIDER ?? process.env.NEXT_PUBLIC_IMAGE_PROVIDER ?? "stub";
  switch (which) {
    case "pollinations":
      return PollinationsImageProvider;
    case "stub":
    default:
      return StubImageProvider;
  }
}

/** Style guard applied server-side to every prompt. */
export const STYLE_LOCK_SUFFIX =
  "Style: 2D proportional character sprite, painterly Darkest Dungeon dark-fantasy art, " +
  "high contrast, gothic, hand-drawn ink and gouache feel, head-and-shoulders portrait, " +
  "neutral background, no UI, no text, no watermark.";

export function withStyleLock(prompt: string): string {
  return `${prompt.trim()} — ${STYLE_LOCK_SUFFIX}`;
}
