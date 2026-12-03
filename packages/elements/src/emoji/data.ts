import type { Lang } from "../i18n";

/**
 * The emoji the picker offers: a curated, hand-maintained set (no dependency,
 * a few KB gzipped). Single code points or code point + VS16 only: no ZWJ
 * sequences or skin tones, which render inconsistently across platforms.
 *
 * Format, to keep the bundle small: per category, entries separated by `|`;
 * each entry is the emoji, its English keywords, a `/`, then its Brazilian
 * Portuguese keywords, words space separated. In each language the first
 * keyword is the emoji's accessible name.
 */
const RAW = {
  smileys:
    "😀 grinning smile/sorrindo sorriso|😄 smile laugh/sorriso risada|😅 sweat relief/suor alívio|🤣 rofl laugh/gargalhada risada rindo|😂 joy tears/rindo risada lágrimas|🙂 slight smile/sorrisinho sorriso|😉 wink/piscadela piscando|😊 blush happy/corado feliz|😇 angel halo/anjo auréola|🥰 love hearts/amoroso apaixonado amor corações|😍 heart eyes/apaixonado olhos coração|🤩 star struck/deslumbrado estrelas|😘 kiss/beijo|😋 yum tasty/delícia gostoso|😜 tongue silly/língua brincalhão|🤪 zany crazy/maluco doido|🤗 hug thanks/abraço obrigado|🤫 shush secret/silêncio segredo|🤔 thinking hmm/pensando dúvida|🙄 eye roll/revirando olhos|😴 sleeping tired/dormindo sono cansado|😷 mask sick/máscara doente|🤯 mind blown/chocado|🥳 party celebrate/festa comemorar aniversário|😎 cool sunglasses/descolado óculos|🥺 pleading/suplicando|😢 cry sad/choro triste|😭 sob crying/chorando choro|😱 scream fear/grito medo|😡 angry rage/bravo raiva|💀 skull dead/caveira morto|💩 poop/cocô|👻 ghost/fantasma|🤖 robot/robô",
  people:
    "👋 wave hello/tchau oi olá|✋ hand stop/mão pare|👌 ok perfect/ok perfeito|✌️ victory peace/vitória paz|🤞 fingers crossed/dedos cruzados sorte|🤘 rock horns/rock|👈 left point/esquerda apontar|👉 right point/direita apontar|👍 thumbs up/joinha positivo legal|👎 thumbs down/negativo não|👊 punch bump/soco|👏 clap bravo/palmas aplausos parabéns|🙌 hooray hands/aleluia mãos|🤝 handshake deal/acordo aperto mãos|🙏 pray thanks/rezar obrigado|💪 muscle strong/músculo forte força|🧠 brain smart/cérebro inteligente|👀 eyes look/olhos olhar|🙋 raising hand/levantando mão|🤷 shrug/indiferente ombros|🤦 facepalm/vergonha decepção|💃 dance/dança dançar|🏃 run/correr corrida",
  animals:
    "🐶 dog puppy/cachorro cão filhote|🐱 cat kitten/gato gatinho|🐰 rabbit bunny/coelho|🦊 fox/raposa|🐻 bear/urso|🐼 panda/panda|🐯 tiger/tigre|🦁 lion/leão|🐸 frog/sapo|🐧 penguin/pinguim|🦜 parrot bird/papagaio pássaro|🦄 unicorn/unicórnio|🐝 bee/abelha|🦋 butterfly/borboleta|🐙 octopus/polvo|🐳 whale/baleia|🦈 shark/tubarão|🐉 dragon/dragão|🌴 palm tree/palmeira coqueiro praia|🍀 clover luck/trevo sorte|🌸 blossom flower/flor cerejeira|🌹 rose/rosa|🌻 sunflower/girassol|🌙 moon night/lua noite|⭐ star/estrela|☀️ sun sunny/sol|🌈 rainbow/arco-íris|❄️ snowflake cold/neve frio|🔥 fire hot/fogo quente|🌊 wave ocean/onda mar",
  food: "🍕 pizza/pizza|🍎 apple/maçã|🍌 banana/banana|🍇 grapes/uva|🍓 strawberry/morango|🥑 avocado/abacate|🌶️ pepper spicy/pimenta picante|🍞 bread/pão|🍳 egg breakfast/ovo frito|🍔 burger/hambúrguer lanche|🍟 fries/batata fritas|🌮 taco/taco|🍜 ramen noodles/lámen macarrão|🍣 sushi/sushi|🍿 popcorn/pipoca|🍩 donut/rosquinha|🎂 cake birthday/bolo aniversário|🍫 chocolate/chocolate|🍦 ice cream/sorvete|☕ coffee/café|🥤 soda drink/refrigerante bebida|🍺 beer/cerveja|🥂 toast champagne/brinde champanhe",
  activities:
    "⚽ soccer football/futebol bola|🏀 basketball/basquete|⚾ baseball/beisebol|🎾 tennis/tênis|🛹 skateboard/skate|🏆 trophy win/troféu vitória campeão|🥇 gold medal/medalha ouro|🎮 game controller/videogame controle jogo|👾 invader game/alienígena jogo|♟️ chess/xadrez|🎯 target bullseye/alvo|🎨 art paint/arte pintura|🎬 movie film/cinema filme|🎤 microphone sing/microfone cantar|🎧 headphones music/fone música|🎸 guitar/guitarra violão|🎉 party tada/festa comemoração|🎈 balloon/balão|🎁 gift present/presente",
  objects:
    "💡 idea bulb/ideia lâmpada|📱 phone mobile/celular telefone|💻 laptop computer/notebook computador|📷 camera photo/câmera foto|⏳ hourglass wait/ampulheta|📅 calendar date/calendário|✏️ pencil/lápis|📚 books study/livros|🔒 lock/cadeado|🔑 key/chave|⚙️ gear settings/engrenagem configurações|💰 money/dinheiro|📦 package box/pacote caixa|✉️ mail envelope/carta envelope|🔔 bell/sino|👑 crown/coroa|🚀 rocket launch/foguete|✈️ airplane travel/avião viagem|🚗 car/carro|🏠 house home/casa lar",
  symbols:
    "❤️ heart love/coração amor|💚 green heart/verde coração|💙 blue heart/azul coração|💔 broken heart/partido coração|💕 hearts love/corações coração amor|💯 hundred perfect/cem perfeito|💬 speech chat/conversa balão|💤 zzz sleep/zzz sono|✨ sparkles magic/brilho mágica|⚡ lightning zap/raio energia|✅ check done/certo feito|❌ cross no/xis não errado|❓ question/pergunta dúvida|⚠️ warning/aviso atenção|🚫 prohibited no/proibido não|➕ plus add/mais adicionar|🔴 red circle/vermelho círculo|🟢 green circle/verde círculo|➡️ right arrow/direita seta|🔄 repeat refresh/repetir atualizar|🆘 sos help/sos socorro|🎵 music note/música nota|🚩 red flag/bandeira vermelha",
} as const;

export type CategoryId = keyof typeof RAW;

export type Emoji = {
  readonly char: string;
  /** Search words per language; the first one is the accessible name. */
  readonly keywords: Readonly<Record<Lang, readonly string[]>>;
  /** Every keyword, both languages, folded for search. */
  readonly folded: readonly string[];
};

export type Category = {
  readonly id: CategoryId;
  /** The emoji shown on the category's tab. */
  readonly icon: string;
  readonly emoji: readonly Emoji[];
};

/** Lowercase, without accents: "Coração" and "coracao" both give "coracao". */
export const fold = (s: string): string =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const parse = (raw: string): Emoji[] =>
  raw.split("|").map((entry) => {
    const [en = "", pt = ""] = entry.split("/");
    const [char = "", ...enWords] = en.split(" ");
    const ptWords = pt.split(" ");
    return {
      char,
      keywords: { en: enWords, "pt-BR": ptWords },
      folded: [...enWords, ...ptWords].map(fold),
    };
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
 * Emoji whose keywords, in any language, match every word of the query by
 * prefix, ignoring case and accents; in category order. An empty query
 * matches nothing (the picker shows the categories).
 */
export function searchEmoji(
  query: string,
  list: readonly Emoji[] = ALL_EMOJI,
): Emoji[] {
  // Keep each word as typed too: folding strips an emoji's VS16 (a mark).
  const words = query
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => ({ raw, folded: fold(raw) }));
  if (!words.length) return [];
  return list.filter((e) =>
    words.every(
      (w) => e.char === w.raw || e.folded.some((k) => k.startsWith(w.folded)),
    ),
  );
}
