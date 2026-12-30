export interface WordEntry {
  word: string
  hint: string
  category: string
}

export const WORD_BANK: Record<4 | 5 | 6, WordEntry[]> = {
  4: [
    { word: 'CLUE', hint: 'A small breadcrumb that leads a detective toward the truth.', category: 'Mystery' },
    { word: 'CAKE', hint: 'Frosted centerpiece often topped with sprinkles or candles.', category: 'Bakery' },
    { word: 'MOON', hint: 'Glows softly in silver and tugs the ocean tides.', category: 'Nature' },
    { word: 'BOOK', hint: 'Paper pages bound together to carry entire worlds.', category: 'Library' },
    { word: 'PURR', hint: 'The soft vibrating song of a content sleepy cat.', category: 'Cozy' },
    { word: 'LACE', hint: 'Delicate woven trim often found on vintage curtains.', category: 'Craft' },
    { word: 'MINT', hint: 'Cool pastel green leaf that freshens tea and frosting.', category: 'Flavor' },
    { word: 'STAR', hint: 'Twinkles high above and tops a wishing wand.', category: 'Sky' },
    { word: 'NOTE', hint: 'A short written reminder or a single musical sound.', category: 'Music' },
    { word: 'LAMP', hint: 'Sheds a cozy warm glow beside a bedside novel.', category: 'Home' },
    { word: 'PLUM', hint: 'Deep purple orchard fruit with sweet velvety skin.', category: 'Fruit' },
    { word: 'SILK', hint: 'Glossy, smooth ribbon woven by tiny caterpillars.', category: 'Textile' },
    { word: 'WISH', hint: 'Whispered softly before blowing out birthday candles.', category: 'Magic' },
    { word: 'FERN', hint: 'Feathery woodland plant thriving in cool shady pots.', category: 'Garden' },
    { word: 'ROSE', hint: 'Classic garden blossom famous for velvet petals and thorns.', category: 'Garden' },
    { word: 'GLOW', hint: 'Gentle steady warmth given off by fairy lights.', category: 'Mood' },
  ].filter((w) => w.word.length === 4),
  5: [
    { word: 'CHARM', hint: 'A tiny trinket on a bracelet, or effortless grace.', category: 'Keepsake' },
    { word: 'LILAC', hint: 'Fragrant spring blossom matching a soft lavender hue.', category: 'Color' },
    { word: 'SUGAR', hint: 'Sweet sparkling crystals dusted over warm pastries.', category: 'Bakery' },
    { word: 'GHOST', hint: 'A classic playful sheet-wearing haunt in spooky stories.', category: 'Mystery' },
    { word: 'QUILT', hint: 'Stitched patchwork blanket made for cozy rainy naps.', category: 'Home' },
    { word: 'PETAL', hint: 'Delicate pastel wing of a flower.', category: 'Garden' },
    { word: 'CLOUD', hint: 'Fluffy floating daydream drifting across soft blue skies.', category: 'Sky' },
    { word: 'PEARL', hint: 'Iridescent treasure formed gently inside a shell.', category: 'Jewelry' },
    { word: 'SPARK', hint: 'Tiny flash of light—or the beginning of a bright idea.', category: 'Wonder' },
    { word: 'HONEY', hint: 'Golden sweetness bottled by hardworking garden bees.', category: 'Pantry' },
    { word: 'NOVEL', hint: 'Long fictional story read late into the evening.', category: 'Library' },
    { word: 'CHESS', hint: 'Classic checkered strategy duel of kings and queens.', category: 'Games' },
    { word: 'APPLE', hint: 'Crisp orchard fruit baked lovingly into spiced pies.', category: 'Fruit' },
    { word: 'MELON', hint: 'Refreshing summer slice dressed in rosy pink.', category: 'Fruit' },
    { word: 'CRISP', hint: 'Fresh autumn air—or the snap of a golden biscuit.', category: 'Texture' },
    { word: 'MAGIC', hint: 'Playful illusion pulling ribbons and doves from nowhere.', category: 'Wonder' },
    { word: 'STORY', hint: 'Told aloud beside a fire with twists and happy endings.', category: 'Library' },
    { word: 'BLOOM', hint: 'The joyful moment a garden bud unfolds into color.', category: 'Garden' },
  ],
  6: [
    { word: 'CIPHER', hint: 'A secret coded message waiting for a clever mind to unlock.', category: 'Mystery' },
    { word: 'PASTEL', hint: 'Soft dreamy tints like blush pink, butter yellow, and lilac.', category: 'Design' },
    { word: 'PUZZLE', hint: 'Pieces, grids, or riddles that click into pure satisfaction.', category: 'Games' },
    { word: 'KITTEN', hint: 'Playful tiny cat obsessed with tangled yarn balls.', category: 'Cozy' },
    { word: 'RIBBON', hint: 'Silky loop tied around a gift box or secret journal.', category: 'Craft' },
    { word: 'VELVET', hint: 'Plush fabric soft to the touch on vintage armchairs.', category: 'Textile' },
    { word: 'GARDEN', hint: 'Tended sanctuary of blossoms, stone paths, and butterflies.', category: 'Nature' },
    { word: 'TEACUP', hint: 'Porcelain vessel holding steaming chamomile or Earl Grey.', category: 'Cozy' },
    { word: 'WONDER', hint: 'A feeling of gentle awe when discovering something delightful.', category: 'Mood' },
    { word: 'SLEUTH', hint: 'A sharp-eyed amateur detective who spots every clue.', category: 'Mystery' },
    { word: 'MUFFIN', hint: 'Warm bakery cousin of the cupcake without the swirl.', category: 'Bakery' },
    { word: 'CANDLE', hint: 'Scented wax pillar casting flickering golden light.', category: 'Home' },
    { word: 'BUTTON', hint: 'Tiny fastener—also fun to press on vintage arcade cabinets.', category: 'Craft' },
    { word: 'MEADOW', hint: 'Sunlit open field carpeted with wildflowers and clover.', category: 'Nature' },
    { word: 'LOCKET', hint: 'Tiny hinged pendant safeguarding a keepsake portrait.', category: 'Jewelry' },
    { word: 'ALMOND', hint: 'Delicate nut prized in French macarons and pastries.', category: 'Bakery' },
  ],
}

export function getDailyWord(dateKey: string): WordEntry {
  const list = WORD_BANK[5]
  let hash = 0
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 37 + dateKey.charCodeAt(i)) | 0
  }
  return list[Math.abs(hash) % list.length]
}
