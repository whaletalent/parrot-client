/**
 * The emoji the picker offers: a curated, hand-maintained set (no dependency,
 * a few KB gzipped). Single code points or code point + VS16 only: no ZWJ
 * sequences or skin tones, which render inconsistently across platforms.
 *
 * Format, to keep the bundle small: per category, entries separated by `|`;
 * each entry is the emoji followed by its English keywords, space separated.
 * The first keyword is the emoji's accessible name.
 */
const RAW = {
  smileys:
    "😀 grinning smile|😄 smile laugh|😅 sweat relief|🤣 rofl laugh|😂 joy tears|🙂 slight smile|😉 wink|😊 blush happy|😇 angel halo|🥰 love hearts|😍 heart eyes|🤩 star struck|😘 kiss|😋 yum tasty|😜 tongue silly|🤪 zany crazy|🤗 hug thanks|🤫 shush secret|🤔 thinking hmm|🙄 eye roll|😴 sleeping tired|😷 mask sick|🤯 mind blown|🥳 party celebrate|😎 cool sunglasses|🥺 pleading|😢 cry sad|😭 sob crying|😱 scream fear|😡 angry rage|💀 skull dead|💩 poop|👻 ghost|🤖 robot",
  people:
    "👋 wave hello|✋ hand stop|👌 ok perfect|✌️ victory peace|🤞 fingers crossed|🤘 rock horns|👈 left point|👉 right point|👍 thumbs up|👎 thumbs down|👊 punch bump|👏 clap bravo|🙌 hooray hands|🤝 handshake deal|🙏 pray thanks|💪 muscle strong|🧠 brain smart|👀 eyes look|🙋 raising hand|🤷 shrug|🤦 facepalm|💃 dance|🏃 run",
  animals:
    "🐶 dog puppy|🐱 cat kitten|🐰 rabbit bunny|🦊 fox|🐻 bear|🐼 panda|🐯 tiger|🦁 lion|🐸 frog|🐧 penguin|🦜 parrot bird|🦄 unicorn|🐝 bee|🦋 butterfly|🐙 octopus|🐳 whale|🦈 shark|🐉 dragon|🌴 palm tree|🍀 clover luck|🌸 blossom flower|🌹 rose|🌻 sunflower|🌙 moon night|⭐ star|☀️ sun sunny|🌈 rainbow|❄️ snowflake cold|🔥 fire hot|🌊 wave ocean",
  food: "🍕 pizza|🍎 apple|🍌 banana|🍇 grapes|🍓 strawberry|🥑 avocado|🌶️ pepper spicy|🍞 bread|🍳 egg breakfast|🍔 burger|🍟 fries|🌮 taco|🍜 ramen noodles|🍣 sushi|🍿 popcorn|🍩 donut|🎂 cake birthday|🍫 chocolate|🍦 ice cream|☕ coffee|🥤 soda drink|🍺 beer|🥂 toast champagne",
  activities:
    "⚽ soccer football|🏀 basketball|⚾ baseball|🎾 tennis|🛹 skateboard|🏆 trophy win|🥇 gold medal|🎮 game controller|👾 invader game|♟️ chess|🎯 target bullseye|🎨 art paint|🎬 movie film|🎤 microphone sing|🎧 headphones music|🎸 guitar|🎉 party tada|🎈 balloon|🎁 gift present",
  objects:
    "💡 idea bulb|📱 phone mobile|💻 laptop computer|📷 camera photo|⏳ hourglass wait|📅 calendar date|✏️ pencil|📚 books study|🔒 lock|🔑 key|⚙️ gear settings|💰 money|📦 package box|✉️ mail envelope|🔔 bell|👑 crown|🚀 rocket launch|✈️ airplane travel|🚗 car|🏠 house home",
  symbols:
    "❤️ heart love|💚 green heart|💙 blue heart|💔 broken heart|💕 hearts love|💯 hundred perfect|💬 speech chat|💤 zzz sleep|✨ sparkles magic|⚡ lightning zap|✅ check done|❌ cross no|❓ question|⚠️ warning|🚫 prohibited no|➕ plus add|🔴 red circle|🟢 green circle|➡️ right arrow|🔄 repeat refresh|🆘 sos help|🎵 music note|🚩 red flag",
} as const;

export type CategoryId = keyof typeof RAW;

export type Emoji = {
  readonly char: string;
  /** English search words; the first one is the accessible name. */
  readonly keywords: readonly string[];
};

export type Category = {
  readonly id: CategoryId;
  /** The emoji shown on the category's tab. */
  readonly icon: string;
  readonly emoji: readonly Emoji[];
};

const parse = (raw: string): Emoji[] =>
  raw.split("|").map((entry) => {
    const [char = "", ...keywords] = entry.split(" ");
    return { char, keywords };
  });

export const CATEGORIES: readonly Category[] = (
  Object.entries(RAW) as [CategoryId, string][]
).map(([id, raw]) => {
  const emoji = parse(raw);
  return { id, icon: emoji[0]!.char, emoji };
});

/** Every emoji, in category order. */
export const ALL_EMOJI: readonly Emoji[] = CATEGORIES.flatMap((c) => c.emoji);

const byChar = new Map(ALL_EMOJI.map((e) => [e.char, e]));

/** The set's entry for a character (recent lists may hold stale ones). */
export const findEmoji = (char: string): Emoji | undefined => byChar.get(char);

/**
 * Emoji whose keywords match every word of the query by prefix, in category
 * order. An empty query matches nothing (the picker shows the categories).
 */
export function searchEmoji(
  query: string,
  list: readonly Emoji[] = ALL_EMOJI,
): Emoji[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return list.filter((e) =>
    words.every((w) => e.char === w || e.keywords.some((k) => k.startsWith(w))),
  );
}
