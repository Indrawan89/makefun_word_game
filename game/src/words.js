// LETTERFALL's own word list: everyday English words, 3-8 letters, written for this game.
// Falling letters are drawn from these words, so the sky usually spells something real.
export const WORDS = new Set([
  // 3 letters
  'CAT', 'DOG', 'SUN', 'MOON', 'STAR', 'FISH', 'BIRD', 'TREE', 'BOOK', 'PLAY', 'GAME', 'WORD', 'FALL', 'RAIN', 'FIRE', 'WIND', 'SNOW', 'CAKE', 'MILK', 'EGG', 'PIG', 'COW', 'HEN', 'ANT', 'BEE', 'OWL', 'FOX', 'BAT', 'RED', 'BLUE', 'GREEN', 'PINK', 'GOLD', 'FAST', 'SLOW', 'BIG', 'SMALL', 'HAPPY', 'KING', 'QUEEN', 'BOAT', 'SHIP', 'CAR', 'BUS', 'TRAIN', 'BALL', 'DOLL', 'KITE', 'ROSE', 'LION', 'BEAR', 'WOLF', 'FROG', 'DUCK', 'GOAT', 'HORSE', 'MOUSE', 'APPLE', 'PEAR', 'PLUM', 'CORN', 'RICE', 'BREAD', 'SOUP', 'TEA', 'TOP', 'BOX', 'BAG', 'HAT', 'SHOE', 'COAT', 'BED', 'CHAIR', 'TABLE', 'DOOR', 'WINDOW', 'KEY', 'LOCK', 'BELL', 'DRUM', 'SONG', 'DANCE', 'JUMP', 'RUN', 'WALK', 'SWIM', 'FLY', 'SING', 'READ', 'WRITE', 'DRAW', 'COOK', 'EAT', 'DRINK', 'SLEEP', 'DREAM', 'SMILE', 'LAUGH', 'LOVE', 'FRIEND', 'FAMILY', 'MOTHER', 'FATHER', 'SISTER', 'BROTHER', 'BABY', 'CHILD', 'SCHOOL', 'TEACHER', 'GARDEN', 'FLOWER', 'GRASS', 'STONE', 'SAND', 'SEA', 'LAKE', 'RIVER', 'MOUNTAIN', 'FOREST', 'DESERT', 'ISLAND', 'BRIDGE', 'ROAD', 'STREET', 'CITY', 'TOWN', 'HOUSE', 'HOME', 'CASTLE', 'TOWER', 'CLOUD', 'STORM', 'THUNDER', 'LIGHT', 'DARK', 'NIGHT', 'DAY', 'MORNING', 'EVENING', 'SPRING', 'SUMMER', 'AUTUMN', 'WINTER', 'CLOCK', 'WATCH', 'PHONE', 'COMPUTER', 'MUSIC', 'PIANO', 'GUITAR', 'VIOLIN', 'BANANA', 'ORANGE', 'LEMON', 'GRAPE', 'MANGO', 'MELON', 'CHERRY', 'CARROT', 'POTATO', 'TOMATO', 'ONION', 'CHEESE', 'BUTTER', 'HONEY', 'SUGAR', 'CANDY', 'COOKIE', 'PIZZA', 'PASTA', 'BURGER', 'SANDWICH', 'JUICE', 'WATER', 'OCEAN', 'BEACH', 'SHELL', 'PEARL', 'DIAMOND', 'SILVER', 'BRONZE', 'IRON', 'STEEL', 'COTTON', 'SILK', 'WOOL', 'LEATHER', 'PAPER', 'PENCIL', 'LETTER', 'NUMBER', 'PUZZLE', 'RIDDLE', 'MAGIC', 'DRAGON', 'WIZARD', 'KNIGHT', 'PIRATE', 'ROBOT', 'ROCKET', 'PLANET', 'GALAXY', 'COMET', 'ASTRONAUT', 'SCIENCE', 'HISTORY', 'GEOGRAPHY', 'MATH', 'ART', 'SPORT', 'FOOTBALL', 'BASKETBALL', 'TENNIS', 'BASEBALL', 'SOCCER', 'HOCKEY', 'BOXING', 'RUNNING', 'JUMPING', 'CLIMBING', 'FISHING', 'HUNTING', 'CAMPING', 'TRAVEL', 'JOURNEY', 'ADVENTURE', 'TREASURE', 'SECRET', 'MYSTERY', 'SHADOW', 'MIRROR', 'WINDOW', 'CURTAIN', 'CARPET', 'CANDLE', 'LANTERN', 'TORCH', 'SWORD', 'SHIELD', 'ARMOR', 'CROWN', 'THRONE', 'PALACE', 'VILLAGE', 'MARKET', 'BAKERY', 'LIBRARY', 'MUSEUM', 'THEATER', 'CINEMA', 'HOSPITAL', 'DOCTOR', 'NURSE', 'FARMER', 'BAKER', 'SINGER', 'DANCER', 'PAINTER', 'WRITER', 'POET', 'ACTOR', 'JOKER', 'HERO', 'ANGEL', 'DEVIL', 'GHOST', 'MONSTER', 'VAMPIRE', 'WITCH', 'FAIRY', 'ELF', 'DWARF', 'GIANT', 'UNICORN', 'PHOENIX', 'GRIFFIN', 'TIGER', 'LEOPARD', 'CHEETAH', 'PANTHER', 'JAGUAR', 'ELEPHANT', 'GIRAFFE', 'ZEBRA', 'MONKEY', 'GORILLA', 'PANDA', 'KOALA', 'KANGAROO', 'PENGUIN', 'EAGLE', 'FALCON', 'SPARROW', 'PIGEON', 'CROW', 'RAVEN', 'SWAN', 'GOOSE', 'TURKEY', 'CHICKEN', 'DOLPHIN', 'WHALE', 'SHARK', 'OCTOPUS', 'CRAB', 'LOBSTER', 'SHRIMP', 'SNAIL', 'BUTTERFLY', 'BEETLE', 'SPIDER', 'SNAKE', 'LIZARD', 'TURTLE', 'BUFFALO', 'DEER', 'RABBIT', 'SQUIRREL', 'HAMSTER',
]);

export function isWord(word) {
  return word.length >= 3 && WORDS.has(word);
}

// Words the screenshot autopilot aims for: short, common, fun to see scored.
export const TARGET_WORDS = ['CAT', 'SUN', 'FISH', 'STAR', 'PLAY', 'WORD', 'GAME', 'RAIN', 'BOOK', 'MOON', 'FIRE', 'CAKE', 'BIRD', 'TREE', 'BALL', 'KITE'];

// Pick a falling letter from a random word, so the sky keeps offering real words.
export function randomSpawnLetter(rng) {
  const list = [...WORDS].filter((w) => w.length >= 3 && w.length <= 5);
  const word = list[Math.floor(rng() * list.length)];
  return word[Math.floor(rng() * word.length)];
}
