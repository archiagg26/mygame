export interface DifferenceDef {
  id: string
  label: string
  hint: string
  // Coordinates in the 420 x 300 SVG viewBox — guaranteed exact alignment!
  cx: number
  cy: number
  r: number
}

export interface SpotScene {
  id: 'tea_parlor' | 'bakery_window' | 'midnight_garden' | 'cat_cafe' | 'rainy_bookshop'
  title: string
  subtitle: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  timeLimit: number
  paletteBg: string
  differences: DifferenceDef[]
}

export const SPOT_SCENES: SpotScene[] = [
  {
    id: 'tea_parlor',
    title: 'Sunlit Tea Parlor',
    subtitle: 'Afternoon cakes, teapots & daisy curtains',
    difficulty: 'Easy',
    timeLimit: 120,
    paletteBg: '#FFF4F7',
    differences: [
      { id: 'tp_1', label: 'Wall Clock Time', hint: 'Look at the hands on the round pastel clock.', cx: 88, cy: 76, r: 30 },
      { id: 'tp_2', label: 'Teapot Heart', hint: 'Inspect the decoration on the teapot.', cx: 162, cy: 196, r: 28 },
      { id: 'tp_3', label: 'Window Bird', hint: 'Peek outside the top-right window pane.', cx: 332, cy: 84, r: 28 },
      { id: 'tp_4', label: 'Missing Cherry', hint: 'Check the frosted cake on the stand.', cx: 266, cy: 184, r: 28 },
      { id: 'tp_5', label: 'Floating Starlight', hint: 'Look above the left bookshelf near the teacup frame.', cx: 368, cy: 238, r: 30 },
    ],
  },
  {
    id: 'bakery_window',
    title: 'Pastel Bakery Window',
    subtitle: 'Awning stripes, macarons & warm lanterns',
    difficulty: 'Easy',
    timeLimit: 120,
    paletteBg: '#FFF8EB',
    differences: [
      { id: 'bw_1', label: 'Awning Stripe Color', hint: 'Look closely at the middle scalloped stripe.', cx: 210, cy: 48, r: 30 },
      { id: 'bw_2', label: 'Hanging Sign Star', hint: 'Check the little wooden sign hanging by the door.', cx: 74, cy: 126, r: 30 },
      { id: 'bw_3', label: 'Missing Croissant', hint: 'Count the pastries on the upper display shelf.', cx: 244, cy: 158, r: 30 },
      { id: 'bw_4', label: 'Macaron Swap', hint: 'Spot the top-most macaron color in the stack.', cx: 162, cy: 222, r: 28 },
      { id: 'bw_5', label: 'Doorbell Ribbon', hint: 'Inspect the flower pot resting near the right corner.', cx: 356, cy: 236, r: 32 },
    ],
  },
  {
    id: 'midnight_garden',
    title: 'Moonlit Conservatory',
    subtitle: 'Fireflies, crescent moon & sleeping pond',
    difficulty: 'Medium',
    timeLimit: 135,
    paletteBg: '#EEF2FF',
    differences: [
      { id: 'mg_1', label: 'Moon Crescent', hint: 'Check the glowing sky above the glass dome.', cx: 92, cy: 58, r: 30 },
      { id: 'mg_2', label: 'Extra Butterfly', hint: 'Look fluttering near the tall purple lavender.', cx: 318, cy: 112, r: 28 },
      { id: 'mg_3', label: 'Lantern Glow', hint: 'Compare the hanging garden lantern color.', cx: 210, cy: 96, r: 28 },
      { id: 'mg_4', label: 'Pond Lily Flower', hint: 'Scan the quiet pond surface in the foreground.', cx: 146, cy: 246, r: 30 },
      { id: 'mg_5', label: 'Tulip Trio', hint: 'Count the blooming tulips by the right stone edge.', cx: 344, cy: 224, r: 32 },
    ],
  },
  {
    id: 'cat_cafe',
    title: 'Cloudy Cat Café',
    subtitle: 'Sleepy kittens, yarn baskets & espresso steam',
    difficulty: 'Medium',
    timeLimit: 135,
    paletteBg: '#FDF1F9',
    differences: [
      { id: 'cc_1', label: 'Wall Pennant', hint: 'Check the string of flags near the ceiling.', cx: 144, cy: 48, r: 30 },
      { id: 'cc_2', label: 'Orange Cat Bow', hint: 'Look at the sleepy ginger cat on the sofa.', cx: 118, cy: 184, r: 30 },
      { id: 'cc_3', label: 'Chalkboard Heart', hint: 'Inspect the café menu board on the wall.', cx: 292, cy: 94, r: 32 },
      { id: 'cc_4', label: 'Yarn Ball Color', hint: 'Check the round ball of yarn on the rug.', cx: 238, cy: 248, r: 28 },
      { id: 'cc_5', label: 'Steaming Mug', hint: 'Watch the curl of steam above the counter mug.', cx: 342, cy: 188, r: 28 },
    ],
  },
  {
    id: 'rainy_bookshop',
    title: 'Rainy Day Bookshop',
    subtitle: 'Stacked novels, cozy umbrella & brass lamp',
    difficulty: 'Hard',
    timeLimit: 150,
    paletteBg: '#ECF7FF',
    differences: [
      { id: 'rb_1', label: 'Raindrop Cloud', hint: 'Look through the arched window at the sky.', cx: 210, cy: 76, r: 30 },
      { id: 'rb_2', label: 'Bookmark Ribbon', hint: 'Check the open storybook resting on the table.', cx: 194, cy: 224, r: 30 },
      { id: 'rb_3', label: 'Lamp Shade', hint: 'Compare the tassel hanging from the warm desk lamp.', cx: 324, cy: 154, r: 28 },
      { id: 'rb_4', label: 'Book Spine Star', hint: 'Inspect the pastel stack on the far-left shelf.', cx: 74, cy: 132, r: 30 },
      { id: 'rb_5', label: 'Umbrella Dots', hint: 'Look closely at the umbrella propped on the right.', cx: 368, cy: 240, r: 30 },
    ],
  },
]
