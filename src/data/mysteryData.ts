export type SuspectId = 'julian' | 'clara' | 'arthur' | 'margot'
export type RoomId = 'library' | 'kitchen' | 'bedroom' | 'study' | 'garden'

export interface Suspect {
  id: SuspectId
  name: string
  role: string
  age: number
  personality: string
  alibiSummary: string
  backstory: string
  accentColor: string
  bgColor: string
  secret: string
  timeline: Record<string, { claim: string; verified?: boolean; note?: string }>
  interrogation: {
    id: string
    question: string
    answer: string
    followUpClueNote?: string
    requiresClueId?: string
    revealsSuspicion?: string
  }[]
}

export interface RoomClue {
  id: string
  roomId: RoomId
  title: string
  shortLabel: string
  icon: string
  description: string
  detail: string
  linkedSuspect: SuspectId | 'victim' | 'all'
  isKeyProof?: boolean
  isDecisiveMotive?: boolean
  isDecisiveWeapon?: boolean
  isDecisiveLink?: boolean
  category: 'Physical' | 'Document' | 'Botanical' | 'Testimony' | 'Red Herring'
  // Position on room card (percentage)
  hotspot: { x: number; y: number }
}

export interface MansionRoom {
  id: RoomId
  name: string
  subtitle: string
  color: string
  borderColor: string
  description: string
  atmosphere: string
  mapPos: { x: number; y: number; w: number; h: number }
}

export interface Contradiction {
  id: string
  title: string
  clueA: string
  clueB: string
  explanation: string
  implicates: SuspectId
}

export const TIMELINE_SLOTS = ['8:45 PM', '9:00 PM', '9:15 PM', '9:30 PM', '9:45 PM'] as const

export const CASE_META = {
  victimName: 'Evelyn Hart',
  victimBio: 'Age 54 · Celebrated mystery novelist & owner of Hartwell Manor',
  timeOfDeath: '9:25 PM – 9:35 PM',
  location: 'The Study, Hartwell Manor',
  causeOfDeath: 'Aconite (monkshood) poison in her evening chamomile tea',
  killerId: 'julian' as SuspectId,
  trueMotiveId: 'embezzlement',
  decisiveClueIds: ['ledger', 'cufflink', 'teacup'],
}

export const MOTIVE_OPTIONS = [
  {
    id: 'inheritance',
    label: 'The Inheritance Will',
    detail: 'Evelyn was rumored to cut her niece out of the Hartwell estate.',
  },
  {
    id: 'embezzlement',
    label: 'Royalty Embezzlement Cover-Up',
    detail: 'Evelyn uncovered $480,000 stolen from her book royalties and planned to report it.',
  },
  {
    id: 'plagiarism',
    label: 'Old Plagiarism Blackmail',
    detail: 'Evelyn threatened to expose a 1998 stolen manuscript.',
  },
  {
    id: 'gambling',
    label: 'Unpaid Gambling Debt',
    detail: 'A desperate debt owed directly to Evelyn before midnight.',
  },
]

export const SUSPECTS: Suspect[] = [
  {
    id: 'julian',
    name: 'Julian Mercer',
    role: 'Literary Agent',
    age: 42,
    personality: 'Polished, charming, fiercely protective of his reputation.',
    alibiSummary: 'Claims he stayed in the Library from 9:00 to 9:45 PM reading Evelyn’s new manuscript.',
    backstory:
      'Julian has managed Evelyn’s bestselling career for twelve years. He enjoys private clubs, Italian suits, and London townhouses—lately living noticeably beyond an agent’s usual commission.',
    accentColor: '#6E57A6',
    bgColor: '#EFE9FF',
    secret: 'He siphoned $480,000 of Evelyn’s foreign royalties into a shell company.',
    timeline: {
      '8:45 PM': { claim: 'Toasting champagne with everyone in the salon.' },
      '9:00 PM': { claim: 'Walked alone into the Library with a thick draft.', note: 'Claims he never left.' },
      '9:15 PM': { claim: 'Reading silently by the Library armchair.', note: 'Contradicted by muddy footprints?' },
      '9:30 PM': { claim: 'Still in the Library, notes on page 142.', note: 'Margot says the Library was empty at 9:30!' },
      '9:45 PM': { claim: 'Returned to the hall when Clara screamed.' },
    },
    interrogation: [
      {
        id: 'j1',
        question: 'Where were you between 9:00 and 9:40 PM?',
        answer:
          'Quietly in the Library, darling. Evelyn insisted I read her final chapter before dinner settled. I never stepped foot near the Kitchen, the Garden, or that drafty Study.',
      },
      {
        id: 'j2',
        question: 'How were your finances with Evelyn?',
        answer:
          'Impeccable, of course! Fifteen percent of a bestseller keeps us both glowing. Why on earth would I harm the golden goose?',
        requiresClueId: 'ledger',
        revealsSuspicion: 'His smile stiffens when you mention the foreign royalty accounts.',
      },
      {
        id: 'j3',
        question: 'Then how did your brass cufflink land in the Study?',
        answer:
          '...That? I must have dropped it earlier in the afternoon! Actually—no—perhaps Clara planted it! Wait, stop looking at me like that. I had a headache, I stepped out for air in the Garden—just for a minute!',
        requiresClueId: 'cufflink',
        revealsSuspicion: 'Julian admits leaving the Library and visiting the Garden!',
      },
      {
        id: 'j4',
        question: 'Did you know Evelyn grows monkshood in her greenhouse?',
        answer:
          'I barely know a daisy from a daffodil. Though I suppose... wait, why is my sleeve still damp? It’s just rain from the open window, nothing more.',
        requiresClueId: 'monkshood',
        revealsSuspicion: 'Noticeably panics about his damp charcoal sleeve.',
      },
    ],
  },
  {
    id: 'clara',
    name: 'Clara Bennett',
    role: 'Evelyn’s Niece',
    age: 26,
    personality: 'Impulsive, artistic, outspoken, secretly deeply anxious.',
    alibiSummary: 'Admits arguing with Evelyn at 9:05 PM, then called a cab from the hallway phone at 9:15 PM.',
    backstory:
      'An aspiring painter struggling with studio rent, Clara has depended on her aunt’s generosity for years. Earlier this evening she overheard Evelyn speaking about revising her will.',
    accentColor: '#C25382',
    bgColor: '#FFE5EF',
    secret: 'She snuck into the Bedroom to borrow Evelyn’s pearl brooch to pawn for rent.',
    timeline: {
      '8:45 PM': { claim: 'In the salon, avoiding Julian’s smug small talk.' },
      '9:00 PM': { claim: 'Argued with Evelyn in the Study over the will.', note: 'Evelyn was alive when she left.' },
      '9:15 PM': { claim: 'Used the foyer telephone to check on a late taxi.', verified: true, note: 'Log matches 9:16–9:24 PM.' },
      '9:30 PM': { claim: 'By the foyer stairs packing her umbrella.', note: 'Heard Kitchen kettle whistle earlier.' },
      '9:45 PM': { claim: 'Knocked on Study door and discovered Evelyn.' },
    },
    interrogation: [
      {
        id: 'c1',
        question: 'You argued loudly with Evelyn tonight. What happened?',
        answer:
          'Yes, I shouted! She said I needed to stand on my own feet. I stormed out at 9:12—and she was completely alive, asking for her chamomile tea!',
      },
      {
        id: 'c2',
        question: 'Did you take anything from Evelyn’s Bedroom?',
        answer:
          'Okay, fine! I took the pearl brooch. I was desperate for rent and planned to return it before Monday. I’m a coward, not a killer! And I was on the foyer phone when she died—check the call log.',
        requiresClueId: 'brooch',
        revealsSuspicion: 'Explains the missing brooch—it’s unrelated to the poison.',
      },
      {
        id: 'c3',
        question: 'Did you notice anyone near the Kitchen or Study?',
        answer:
          'Around 9:18 I smelled damp garden earth drifting from the back hall and heard a man’s dress shoes clicking toward the Study stairs.',
        revealsSuspicion: 'Corroborates someone coming from the Garden & Kitchen.',
      },
    ],
  },
  {
    id: 'arthur',
    name: 'Dr. Arthur Vance',
    role: 'Family Physician',
    age: 59,
    personality: 'Calm, observant, methodical, carries a touch of melancholy.',
    alibiSummary: 'Strolled the Garden veranda from 9:05 to 9:25 PM, then reviewed charts in the parlor.',
    backstory:
      'Evelyn’s longtime friend and physician. He knows toxins intimately and owes Evelyn a quiet $12,000 poker debt—making him an obvious suspect at first glance.',
    accentColor: '#3B7EB8',
    bgColor: '#E1F2FF',
    secret: 'He hid a secret gambling ledger note with Evelyn, promising to repay her in monthly checks.',
    timeline: {
      '8:45 PM': { claim: 'Enjoying a cup of black coffee in the salon.' },
      '9:00 PM': { claim: 'Stepped outside to smoke his pipe by the fountain.' },
      '9:15 PM': { claim: 'Spotted a tall figure by the Garden greenhouse.' },
      '9:30 PM': { claim: 'Walked back inside to warm his hands by the hall radiator.' },
      '9:45 PM': { claim: 'Rushed to check Evelyn’s pulse when Clara called.' },
    },
    interrogation: [
      {
        id: 'a1',
        question: 'You have access to lethal medicines. Where is your sedative vial?',
        answer:
          'Right inside my leather bag, factory-sealed. Evelyn didn’t die of prescription bromide. Look closely at the purple pollen stain in her teacup—it’s crushed garden aconite.',
        requiresClueId: 'sedative',
        revealsSuspicion: 'Clears the medical sedative theory completely.',
      },
      {
        id: 'a2',
        question: 'What did you see from the Garden at 9:15 PM?',
        answer:
          'Through the mist, a tall man in charcoal tweed hurried out of the greenhouse carrying a folded linen handkerchief. He headed straight for the Kitchen side door.',
        revealsSuspicion: 'Directly matches Julian’s clothing and timeline!',
      },
      {
        id: 'a3',
        question: 'Be honest—did you owe Evelyn money?',
        answer:
          'Twelve thousand from foolish autumn wagers. I hated owing it, yes, but Evelyn forgave half last week. She wasn’t threatening me—she was threatening someone who stole far more.',
        requiresClueId: 'debt_note',
      },
    ],
  },
  {
    id: 'margot',
    name: 'Margot Delacroix',
    role: 'Rival Author & Editor',
    age: 38,
    personality: 'Sharp-witted, theatrical, composed, intensely proud.',
    alibiSummary: 'Claims she stayed upstairs freshening up from 9:00 to 9:40 PM.',
    backstory:
      'Once Evelyn’s protégée, Margot became a bitter rival after Evelyn blocked her anthology reprint. Years ago, Margot borrowed entire scenes from an obscure French novel—and Evelyn kept the letters.',
    accentColor: '#368C70',
    bgColor: '#DDF6EC',
    secret: 'She actually snuck into the Library at 9:30 PM to burn her 1998 plagiarism letters.',
    timeline: {
      '8:45 PM': { claim: 'Glancing over framed first editions in the salon.' },
      '9:00 PM': { claim: 'Went upstairs to tidy her hair and answer emails.' },
      '9:15 PM': { claim: 'Claims she was still upstairs (actually waited in hall).' },
      '9:30 PM': { claim: 'Secretly slipped into the Library to burn old letters.', note: 'Confirms Julian was NOT there!' },
      '9:45 PM': { claim: 'Emerged onto the landing when the shouting started.' },
    },
    interrogation: [
      {
        id: 'm1',
        question: 'Why did you burn papers in the Library fireplace?',
        answer:
          'Fine, you caught me! They were 1998 letters proving I lifted three paragraphs for my debut novel. I burned them at 9:30 PM—and I swear on my pen, the Library was completely empty. Julian was NOT in there!',
        requiresClueId: 'ash',
        revealsSuspicion: 'Crucial witness testimony: shatters Julian’s Library alibi!',
      },
      {
        id: 'm2',
        question: 'Did you handle Evelyn’s tea at any point?',
        answer:
          'Heavens no! I loathe chamomile and I’m terrified of greenhouses. If I wanted Evelyn humiliated, I’d write a scathing review—not brew murder in a porcelain cup.',
      },
      {
        id: 'm3',
        question: 'Who did Evelyn say she was meeting tomorrow morning?',
        answer:
          'Her publisher’s forensic accountant. She whispered it over champagne and looked straight at Julian when she said, "Truth always balances the ledger."',
        requiresClueId: 'ledger',
        revealsSuspicion: 'Connects Evelyn’s final warning directly to Julian.',
      },
    ],
  },
]

export const MANSION_ROOMS: MansionRoom[] = [
  {
    id: 'study',
    name: 'The Study',
    subtitle: 'Crime Scene',
    color: '#F3ECFF',
    borderColor: '#D5C2F7',
    description: 'Evelyn’s warm walnut writing room. A half-drunk teacup sits beside her brass desk lamp.',
    atmosphere: 'Scent of lavender ink, cold chamomile, and ticking clockwork.',
    mapPos: { x: 6, y: 12, w: 30, h: 36 },
  },
  {
    id: 'library',
    name: 'The Library',
    subtitle: 'Alibi Check',
    color: '#FFEBF2',
    borderColor: '#F5C4D6',
    description: 'Floor-to-ceiling pastel clothbound novels and a fireplace still warm with fresh paper ash.',
    atmosphere: 'Soft embers crackle beneath an untouched armchair.',
    mapPos: { x: 40, y: 8, w: 28, h: 34 },
  },
  {
    id: 'bedroom',
    name: 'Evelyn’s Bedroom',
    subtitle: 'Private Suite',
    color: '#E6F3FF',
    borderColor: '#BDDDF8',
    description: 'Sun-faded damask wallpaper, a velvet vanity tray, and a slightly ajar jewelry box.',
    atmosphere: 'Crisp linen, rosewater perfume, and quiet stillness.',
    mapPos: { x: 72, y: 14, w: 24, h: 34 },
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    subtitle: 'Back Entrance',
    color: '#FFF6D8',
    borderColor: '#F3DC98',
    description: 'Copper kettles gleam over checkered tile. The garden back door latch is damp with rain.',
    atmosphere: 'Lingering steam, fresh lemon thyme, and faint muddy prints.',
    mapPos: { x: 14, y: 56, w: 34, h: 34 },
  },
  {
    id: 'garden',
    name: 'The Garden',
    subtitle: 'Greenhouse',
    color: '#E2F7EE',
    borderColor: '#B8E5D2',
    description: 'A misted glass conservatory overflowing with herbs, night-blooming jasmine, and purple monkshood.',
    atmosphere: 'Cool evening mist and freshly snipped botanical stems.',
    mapPos: { x: 54, y: 52, w: 38, h: 38 },
  },
]

export const ROOM_CLUES: RoomClue[] = [
  // Study (3 clues)
  {
    id: 'teacup',
    roomId: 'study',
    title: 'Purple-Stained Teacup',
    shortLabel: 'Teacup',
    icon: 'Coffee',
    description: 'Evelyn’s porcelain chamomile cup has a faint indigo-violet residue lining the saucer.',
    detail:
      'Matches the crushed leaves of monkshood (aconite)—a fast-acting floral poison grown right in Hartwell’s greenhouse.',
    linkedSuspect: 'victim',
    isKeyProof: true,
    isDecisiveWeapon: true,
    category: 'Physical',
    hotspot: { x: 26, y: 34 },
  },
  {
    id: 'ledger',
    roomId: 'study',
    title: 'Embezzlement Ledger',
    shortLabel: 'Ledger',
    icon: 'FileText',
    description: 'A locked drawer forced ajar reveals bank printouts missing $480,000 in foreign royalties.',
    detail:
      'Red pencil notes in Evelyn’s handwriting read: "Julian Mercer — Shell Acct #44B. Notify publisher & police at 9:00 AM tomorrow."',
    linkedSuspect: 'julian',
    isKeyProof: true,
    isDecisiveMotive: true,
    category: 'Document',
    hotspot: { x: 66, y: 58 },
  },
  {
    id: 'cufflink',
    roomId: 'study',
    title: 'Torn Brass Cufflink',
    shortLabel: 'Cufflink',
    icon: 'Gem',
    description: 'Wedged beneath Evelyn’s desk drawer edge lies an engraved brass cufflink marked "J.M."',
    detail:
      'Julian’s initials. A shred of damp charcoal tweed thread is still caught inside the hinge—snagged during a hurried search.',
    linkedSuspect: 'julian',
    isKeyProof: true,
    isDecisiveLink: true,
    category: 'Physical',
    hotspot: { x: 46, y: 74 },
  },

  // Library (2 clues)
  {
    id: 'ash',
    roomId: 'library',
    title: 'Fresh Fireplace Ash',
    shortLabel: 'Burnt Letters',
    icon: 'Flame',
    description: 'Still-warm scraps of 1998 typewriter paper curled inside the hearth grate.',
    detail:
      'Fragment reads: "...paragraphs borrowed from Le Jardin d’Ombre..." These belong to Margot’s old plagiarism secret—not the murder.',
    linkedSuspect: 'margot',
    category: 'Red Herring',
    hotspot: { x: 30, y: 64 },
  },
  {
    id: 'manuscript',
    roomId: 'library',
    title: 'Untouched Manuscript',
    shortLabel: 'Draft Pages',
    icon: 'BookOpen',
    description: 'Evelyn’s new draft sits neatly ribbon-tied on the side table. Not a single page is turned.',
    detail:
      'If Julian truly spent 45 minutes reading to page 142, the linen ribbon bookmark would have been untied.',
    linkedSuspect: 'julian',
    category: 'Physical',
    hotspot: { x: 70, y: 36 },
  },

  // Bedroom (3 clues)
  {
    id: 'brooch',
    roomId: 'bedroom',
    title: 'Empty Pearl Brooch Box',
    shortLabel: 'Jewelry Box',
    icon: 'Sparkles',
    description: 'A velvet ring box lies open on the vanity, missing an antique pearl brooch.',
    detail:
      'A hasty apology note tucked underneath reads "I’ll return it Monday — C." Proves Clara stole jewelry, not Evelyn’s life.',
    linkedSuspect: 'clara',
    category: 'Red Herring',
    hotspot: { x: 32, y: 38 },
  },
  {
    id: 'sedative',
    roomId: 'bedroom',
    title: 'Sealed Sedative Vial',
    shortLabel: 'Doctor’s Bag',
    icon: 'FlaskConical',
    description: 'Dr. Arthur Vance left his leather medical case open by the armchair.',
    detail:
      'Every prescription bromide bottle inside still has an intact wax seal. None of his medicines touched the teacup.',
    linkedSuspect: 'arthur',
    category: 'Physical',
    hotspot: { x: 72, y: 62 },
  },
  {
    id: 'call_log',
    roomId: 'bedroom',
    title: 'Telephone Extension Note',
    shortLabel: 'Call Log',
    icon: 'Phone',
    description: 'An automated hallway line receipt left on Evelyn’s desk blotter.',
    detail:
      'Confirms an outgoing call to Northbrook Taxi Co. from 9:16 PM to 9:24 PM—verifying Clara’s foyer alibi during the poisoning.',
    linkedSuspect: 'clara',
    category: 'Testimony',
    hotspot: { x: 52, y: 26 },
  },

  // Kitchen (2 clues)
  {
    id: 'footprints',
    roomId: 'kitchen',
    title: 'Muddy Size-10 Prints',
    shortLabel: 'Footprints',
    icon: 'Footprints',
    description: 'Wet greenhouse soil leads straight from the back door to the copper kettle counter.',
    detail:
      'Crisp heel impression of an Italian Oxford shoe (size 10). Only Julian wears narrow Italian dress shoes tonight.',
    linkedSuspect: 'julian',
    category: 'Physical',
    hotspot: { x: 34, y: 68 },
  },
  {
    id: 'kettle_note',
    roomId: 'kitchen',
    title: 'Spilled Chamomile Tray',
    shortLabel: 'Tea Tray',
    icon: 'CupSoda',
    description: 'One tea bag wrapper is torn open, and a faint splash of purple leaf juice stains the saucer.',
    detail:
      'The tea was brewed at ~9:18 PM—just minutes after the muddy footprints entered from the Garden door.',
    linkedSuspect: 'julian',
    category: 'Physical',
    hotspot: { x: 68, y: 36 },
  },

  // Garden (2 clues)
  {
    id: 'monkshood',
    roomId: 'garden',
    title: 'Snipped Monkshood Stem',
    shortLabel: 'Aconite Plant',
    icon: 'Flower2',
    description: 'Inside the misted greenhouse, three fresh stems of deep-purple monkshood are cleanly cut.',
    detail:
      'A classic lethal botanical toxin. The shears beside the pot are still damp with sap and evening condensation.',
    linkedSuspect: 'victim',
    category: 'Botanical',
    hotspot: { x: 32, y: 42 },
  },
  {
    id: 'debt_note',
    roomId: 'garden',
    title: 'Folded Poker IOU',
    shortLabel: 'Debt Note',
    icon: 'Receipt',
    description: 'Found dry inside a stone bench tin where Dr. Vance keeps his pipe tobacco.',
    detail:
      'Signed by Arthur Vance for $12,000, stamped "Half forgiven — pay monthly at leisure. E.H." Hardly a reason to kill.',
    linkedSuspect: 'arthur',
    category: 'Red Herring',
    hotspot: { x: 70, y: 66 },
  },
]

export const CONTRADICTIONS: Contradiction[] = [
  {
    id: 'con_alibi',
    title: 'The Untouched Manuscript Lie',
    clueA: 'manuscript',
    clueB: 'cufflink',
    explanation:
      'Julian swore he stayed in the Library reading page 142—yet the ribbon-tied draft was never opened, and his cufflink broke inside the Study!',
    implicates: 'julian',
  },
  {
    id: 'con_poison',
    title: 'Greenhouse to Teacup Trail',
    clueA: 'monkshood',
    clueB: 'teacup',
    explanation:
      'Evelyn’s chamomile cup holds purple aconite residue matching the freshly snipped monkshood inside Hartwell’s greenhouse.',
    implicates: 'julian',
  },
  {
    id: 'con_route',
    title: 'Muddy Footprints to the Tea Tray',
    clueA: 'footprints',
    clueB: 'kettle_note',
    explanation:
      'Size-10 Italian Oxford prints lead straight from the Garden door to the exact counter where the poisoned chamomile tea was steeped at 9:18 PM.',
    implicates: 'julian',
  },
]

export const HINTS_POOL = [
  'Check the ribbon on the manuscript in the Library—does it match Julian’s story?',
  'Follow the wet soil trail from the Garden greenhouse straight into the Kitchen.',
  'Dr. Vance’s sedative vial is still sealed. Look at the purple stain in the Study teacup instead.',
  'The torn brass cufflink in the Study bears the initials "J.M."—confront Julian with it!',
  'Margot’s burnt papers in the Library are a diversion, yet confronting her confirms Julian wasn’t there at 9:30 PM.',
  'The true motive sits inside the forced drawer in the Study: missing foreign book royalties.',
]
