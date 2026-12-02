import { WordbankType } from "@/types/typing";

// Standard Monkeytype-aligned English 200 high-frequency lexicon
export const ENGLISH_200: readonly string[] = [
  "the", "be", "of", "and", "a", "to", "in", "he", "have", "it",
  "that", "for", "they", "with", "as", "not", "on", "she", "at", "by",
  "this", "we", "you", "do", "but", "from", "or", "which", "one", "would",
  "all", "will", "there", "say", "who", "make", "when", "can", "more", "if",
  "no", "man", "out", "other", "so", "what", "time", "up", "go", "about",
  "than", "into", "could", "state", "only", "new", "year", "some", "take", "come",
  "these", "know", "see", "use", "get", "like", "then", "first", "any", "work",
  "now", "may", "such", "give", "over", "think", "most", "even", "find", "day",
  "also", "after", "way", "many", "must", "look", "before", "great", "back", "through",
  "long", "where", "much", "should", "well", "people", "down", "own", "just", "because",
  "good", "each", "those", "feel", "seem", "how", "high", "too", "place", "little",
  "world", "very", "still", "nation", "hand", "old", "life", "tell", "write", "become",
  "here", "show", "house", "both", "between", "need", "mean", "call", "develop", "under",
  "last", "right", "move", "thing", "general", "school", "never", "same", "another", "begin",
  "while", "number", "part", "turn", "real", "leave", "might", "want", "point", "form",
  "off", "child", "few", "small", "since", "against", "ask", "late", "home", "interest",
  "large", "person", "end", "open", "public", "follow", "during", "present", "without", "again",
  "hold", "govern", "around", "possible", "head", "consider", "word", "program", "problem", "however",
  "lead", "system", "set", "order", "eye", "plan", "run", "keep", "face", "fact",
  "group", "play", "stand", "increase", "early", "course", "change", "help", "line", "water"
];

// Expanded English 1k lexicon (rich everyday prose, technical clarity, natural bigrams)
const ENGLISH_EXTRA_800: readonly string[] = [
  "able", "above", "accept", "account", "across", "act", "action", "active", "actual", "add",
  "address", "admit", "adult", "advance", "advice", "affect", "afraid", "age", "agency", "agent",
  "ago", "agree", "ahead", "air", "allow", "almost", "alone", "along", "already", "although",
  "always", "amount", "ancient", "anger", "angle", "animal", "answer", "appear", "apply", "approach",
  "area", "argue", "arm", "army", "arrive", "art", "article", "artist", "aspect", "assume",
  "attack", "attempt", "attend", "attitude", "author", "autumn", "aux", "average", "avoid", "awake",
  "aware", "away", "balance", "ball", "band", "bank", "bar", "base", "basic", "battle",
  "bear", "beat", "beauty", "bed", "behind", "believe", "belong", "below", "benefit", "best",
  "better", "beyond", "big", "bill", "bird", "birth", "bit", "black", "blade", "block",
  "blood", "blue", "board", "boat", "body", "bone", "book", "border", "born", "bottom",
  "box", "boy", "brain", "branch", "brave", "bread", "break", "breath", "bridge", "brief",
  "bright", "bring", "broad", "brother", "brown", "build", "burn", "bus", "business", "busy",
  "buy", "cabin", "calm", "camera", "camp", "canvas", "capital", "captain", "capture", "car",
  "carbon", "card", "care", "career", "carry", "case", "cast", "cat", "catch", "cause",
  "cell", "center", "central", "century", "certain", "chair", "chance", "channel", "chapter", "character",
  "charge", "chart", "check", "choice", "choose", "church", "circle", "citizen", "city", "civil",
  "claim", "class", "clean", "clear", "climb", "clock", "close", "cloth", "cloud", "club",
  "coast", "coat", "code", "coffee", "cold", "collect", "college", "color", "column", "combine",
  "comfort", "command", "common", "company", "compare", "complete", "complex", "compute", "concept", "concern",
  "condition", "confirm", "connect", "conscious", "constant", "contact", "contain", "content", "context", "continue",
  "contract", "control", "cook", "cool", "copy", "core", "corner", "correct", "cost", "cotton",
  "count", "country", "couple", "courage", "court", "cover", "craft", "create", "credit", "crew",
  "crisis", "cross", "crowd", "crown", "cry", "culture", "cup", "current", "curve", "custom",
  "cut", "cycle", "daily", "damage", "dance", "danger", "dark", "data", "date", "daughter",
  "dawn", "dead", "deal", "dear", "death", "debate", "decade", "decide", "decision", "declare",
  "deep", "defeat", "defend", "define", "degree", "delay", "deliver", "demand", "density", "depend",
  "depth", "describe", "desert", "design", "desire", "desk", "detail", "detect", "device", "dialogue",
  "die", "differ", "direct", "direction", "discover", "discuss", "distance", "distinct", "district", "divide",
  "doctor", "document", "dog", "domain", "door", "double", "doubt", "draft", "draw", "dream",
  "dress", "drink", "drive", "drop", "dry", "due", "dust", "duty", "earth", "ease",
  "east", "easy", "eat", "echo", "edge", "edit", "edition", "educate", "effect", "effort",
  "eight", "either", "elect", "element", "else", "emerge", "emotion", "empire", "employ", "empty",
  "enable", "energy", "engine", "enjoy", "enough", "ensure", "enter", "entire", "entry", "equal",
  "error", "escape", "essay", "essential", "establish", "estate", "estimate", "evening", "event", "ever",
  "every", "evidence", "exact", "examine", "example", "except", "exchange", "excite", "exercise", "exist",
  "expand", "expect", "expense", "experience", "expert", "explain", "explore", "export", "express", "extend",
  "extra", "extreme", "fabric", "facility", "factor", "fail", "fair", "faith", "fall", "false",
  "family", "famous", "far", "farm", "fast", "father", "fault", "favor", "fear", "feature",
  "feed", "fellow", "field", "fierce", "fight", "figure", "file", "fill", "film", "final",
  "finance", "fine", "finger", "finish", "fire", "firm", "fish", "fit", "five", "fix",
  "flat", "flight", "floor", "flow", "flower", "focus", "fold", "food", "foot", "force",
  "foreign", "forest", "forget", "formal", "format", "fortune", "forward", "found", "four", "frame",
  "free", "freedom", "fresh", "friend", "front", "fruit", "fuel", "full", "function", "fund",
  "further", "future", "gain", "game", "garden", "gas", "gate", "gather", "gentle", "gift",
  "girl", "glass", "global", "goal", "gold", "golden", "grace", "grade", "grain", "grand",
  "grant", "grass", "grave", "gray", "green", "grid", "ground", "grow", "growth", "guard",
  "guess", "guest", "guide", "habit", "hair", "half", "hall", "handle", "hang", "happen",
  "happy", "harbor", "hard", "harm", "hat", "health", "hear", "heart", "heat", "heavy",
  "height", "hill", "history", "hit", "honest", "honor", "hope", "horizon", "horse", "hospital",
  "host", "hot", "hotel", "hour", "huge", "human", "Humble".toLowerCase(), "hundred", "hunt", "hurry",
  "hurt", "ice", "idea", "ideal", "ignore", "image", "imagine", "impact", "import", "improve",
  "inch", "include", "income", "index", "indicate", "industry", "inform", "initial", "inner", "input",
  "inside", "insight", "instance", "instead", "instant", "instrument", "intend", "interior", "interval", "invent",
  "invest", "invite", "iron", "island", "issue", "item", "jacket", "job", "join", "joint",
  "journal", "journey", "joy", "judge", "jump", "justice", "keen", "kernel", "key", "kind",
  "king", "kitchen", "knee", "knife", "knock", "label", "labor", "lack", "lake", "lamp",
  "land", "language", "lantern", "last", " latency".trim(), "laugh", "launch", "law", "layer", "layout",
  "leader", "leaf", "learn", "least", "leather", "lecture", "left", "legal", "length", "less",
  "lesson", "letter", "level", "library", "license", "lift", "light", "limit", "linen", "link",
  "liquid", "list", "listen", "literal", "live", "load", "local", "locate", "lock", "logic",
  "lonely", "loose", "lose", "loss", "loud", "love", "low", "lower", "luck", "machine",
  "magazine", "main", "maintain", "major", "manage", "manner", "manual", "map", "margin", "mark",
  "market", "master", "match", "material", "matrix", "matter", "measure", "media", "medical", "medium",
  "meet", "member", "memory", "mental", "mention", "merely", "message", "metal", "method", " metric".trim(),
  "middle", "midnight", "mile", "milk", "mind", "mine", "minimal", "minor", "minute", "mirror",
  "miss", "mission", "mistake", "mix", "mobile", "mode", "model", "modern", "modest", "moment",
  "money", "month", "mood", "moon", "moral", "morning", "mother", "motion", "mountain", "mouth",
  "movie", "multiple", "museum", "music", "mutual", "narrow", "native", "natural", "nature", "near",
  "nearly", "neat", "neck", "negative", "neither", "nerve", "network", "neutral", "news", "next",
  "nice", "night", "nine", "noble", "node", "noise", "none", "normal", "north", "nose",
  "note", "nothing", "notice", "novel", "object", "observe", "obtain", "obvious", "occasion", "ocean",
  "offer", "office", "officer", "often", "oil", "once", "operate", "opinion", "opposite", "optical",
  "option", "orange", "orbit", "ordinary", "organ", "origin", "original", "outcome", "outer", "outline",
  "output", "outside", "overall", "owner", "pace", "pack", "package", "page", "pain", "paint",
  "pair", "pale", "panel", "paper", "parallel", "parent", "park", "partner", "party", "pass",
  "passage", "past", "path", "patient", "pattern", "pause", "pay", "peace", "peak", "pen",
  "perform", "period", "permit", "phase", "phone", "photo", "phrase", "physical", "pick", "picture",
  "piece", "pilot", "pine", "pipe", "pitch", "plain", "planet", "plant", "plate", "platform",
  "pleasant", "please", "pleasure", "plenty", "pocket", "poem", "poet", "poetry", "police", "policy",
  "polish", "polite", "pool", "poor", "popular", "port", "portion", "position", "positive", "possess"
];

export const ENGLISH_1K: readonly string[] = Array.from(new Set([...ENGLISH_200, ...ENGLISH_EXTRA_800]));

const CONTRACTIONS = [
  "don't", "can't", "won't", "it's", "that's", "there's", "we're", "you're", "they're", "isn't", "didn't", "couldn't"
];

export interface GenerateOptions {
  wordbank: WordbankType;
  punctuation: boolean;
  numbers: boolean;
}

function capitalize(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function randomNumberToken(): string {
  const roll = Math.random();
  if (roll < 0.45) return String(Math.floor(Math.random() * 90) + 10);
  if (roll < 0.75) return String(Math.floor(Math.random() * 9) + 1);
  if (roll < 0.92) return String(Math.floor(Math.random() * 900) + 100);
  return String(Math.floor(Math.random() * 9000) + 1000);
}

export function generateWordList(count: number, options: GenerateOptions, previousLastWord?: string): string[] {
  const pool = options.wordbank === "english-1k" ? ENGLISH_1K : ENGLISH_200;
  const result: string[] = [];
  let lastRaw = previousLastWord?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";
  let capitalizeNext = options.punctuation && !previousLastWord;

  for (let i = 0; i < count; i++) {
    // Optional number injection (~10% probability, never two numbers back to back)
    if (options.numbers && Math.random() < 0.1 && !/^\d+$/.test(lastRaw)) {
      const num = randomNumberToken();
      lastRaw = num;
      if (options.punctuation && i < count - 1 && Math.random() < 0.14) {
        result.push(`${num},`);
        capitalizeNext = false;
      } else {
        result.push(num);
        capitalizeNext = false;
      }
      continue;
    }

    // Occasional contraction when punctuation is active
    if (options.punctuation && Math.random() < 0.06) {
      let contraction = CONTRACTIONS[Math.floor(Math.random() * CONTRACTIONS.length)];
      if (capitalizeNext) {
        contraction = capitalize(contraction);
        capitalizeNext = false;
      }
      lastRaw = contraction.toLowerCase();
      result.push(contraction);
      continue;
    }

    // Pick non-repeating word
    let word = pool[Math.floor(Math.random() * pool.length)];
    let guard = 0;
    while (word === lastRaw && guard < 8) {
      word = pool[Math.floor(Math.random() * pool.length)];
      guard++;
    }
    lastRaw = word;

    if (options.punctuation) {
      if (capitalizeNext) {
        word = capitalize(word);
        capitalizeNext = false;
      }

      const pRoll = Math.random();
      const isLast = i === count - 1;

      if (isLast) {
        word = `${word}.`;
      } else if (pRoll < 0.11) {
        word = `${word}.`;
        capitalizeNext = true;
      } else if (pRoll < 0.135) {
        word = `${word}?`;
        capitalizeNext = true;
      } else if (pRoll < 0.15) {
        word = `${word}!`;
        capitalizeNext = true;
      } else if (pRoll < 0.24) {
        word = `${word},`;
      } else if (pRoll < 0.26) {
        word = `${word};`;
      } else if (pRoll < 0.275) {
        word = `${word}:`;
      } else if (pRoll < 0.29) {
        word = `"${word}"`;
      }
    }

    result.push(word);
  }

  return result;
}
