export type Embed = { kind: 'youtube'; id: string } | { kind: 'frame'; src: string };

/** 共有用のURLを、埋め込み用のURLに直す */
export function toEmbed(input: string): Embed {
  const url = new URL(input);
  const host = url.hostname.replace(/^www\./, '');

  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const id =
      host === 'youtu.be'
        ? url.pathname.slice(1)
        : (url.searchParams.get('v') ?? url.pathname.match(/\/(?:embed|shorts|live)\/([^/]+)/)?.[1]);
    if (!id) throw new Error(`YouTubeの動画IDを読み取れません: ${input}`);
    return { kind: 'youtube', id };
  }

  const slides = input.match(/docs\.google\.com\/presentation\/d\/(e\/[^/]+|[^/]+)/)?.[1];
  if (slides) return { kind: 'frame', src: `https://docs.google.com/presentation/d/${slides}/embed` };

  const drive = input.match(/drive\.google\.com\/file\/d\/([^/]+)/)?.[1];
  if (drive) return { kind: 'frame', src: `https://drive.google.com/file/d/${drive}/preview` };

  if (host === 'figma.com') {
    return { kind: 'frame', src: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(input)}` };
  }

  // Speaker Deck などは「埋め込み用URL」をそのまま渡す
  return { kind: 'frame', src: input };
}
