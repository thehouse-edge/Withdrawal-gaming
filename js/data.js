/* WITHDRAWAL GAMING - site content & game metadata.
   Presentation lives in app.js; this file is data only, so games can be added
   (or moved to a CMS / JSON feed) without touching layout code.
   NARRATIVES: classification, headline, story, taglines and creative direction come from js/narratives.js (owner copy).
   `art` = optional asset filename stem when it differs from the slug.
   ARTWORK SWAP: each game's `cover` is null -> the site uses assets/games/<slug>_480w.webp
   and <slug>_960w.webp. To use new art, either overwrite those two files (same names),
   or set cover: 'assets/games/final/<file>.png' (any proportion - it is fitted to a 3:4 slot).
   RULE: no RTP, certified max win, release date or mechanic is published
   unless it comes from approved game documentation. Unknown = null -> "TBC". */
window.WG = {
  config: {
    // Owner to supply. Until then the UI shows these as "to be confirmed".
    contactEmail: null, pressEmail: null,
    // PLAY ON STAKE destination. Official 'Only on Stake' collection (owner-supplied, to be verified).
    // When the official Withdrawal Gaming provider page exists, put its URL in providerUrl - it takes priority.
    stakeUrl: 'https://stake.com/casino/group/only-on-stake', providerUrl: null,
    formEndpoint: null, // e.g. "https://api.example.com/enquiry" - forms refuse to fake a send while null
    company: { legalName: null, regNumber: null, address: null, jurisdiction: null },
    social: [ { name: 'Instagram', url: null }, { name: 'X', url: null }, { name: 'LinkedIn', url: null }, { name: 'YouTube', url: null } ],
  },

  games: [
    {
      // DOWN BROS replaces the previous title. Title, artwork, branding and status only: no narrative has been approved yet.
      slug: 'down-bros', band: '#9C1236', cover: null, lot: '003', title: 'DOWN BROS', status: 'in-development', alt: false,
      theme: null, world: null, palette: [], short: null, description: null, characters: [], direction: null,
      specs: { grid: null, maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
    {
      slug: 'sinners', band: '#111D38', cover: null, lot: '001', title: 'SINNERS', status: 'in-development', featured: true, alt: true,
      theme: 'Religious satire', world: 'Candlelit gothic cathedral, stained glass, heaven and hell sharing a pew',
      palette: ['#111D38', '#294477', '#292342', '#FFB632', '#F4E9DF', '#0C0B12'],
      taglines: ['REPENT. SIN. WIN.', 'FORGIVE ME FATHER, FOR I HAVE SPUN.'],
      short: 'Heaven and hell share a pew. Neither is behaving.',
      description: 'A saviour in sunglasses who is clearly off duty, a devil in a gold chain who has done this before, and one golden apple everybody pretends not to want. SINNERS is our flagship: a candlelit cathedral comedy about temptation, where the halo and the horns finally get the same screen time.',
      characters: [
        ['The Saviour', 'Halo on, crown of thorns on, shades on. Utterly unbothered, eyes half closed, taking the day off.'],
        ['The Devil', 'Crimson, horned, gold-chained and grinning. Leaning in with the apple like a salesman who already knows you will say yes.'],
        ['The Golden Apple', 'The signature symbol. Polished, tempting and entirely the point.'],
      ],
      direction: 'Gothic arches, stained glass and candlelight in deep reds and gold, drawn in heavy cartoon ink. Provocative satire about temptation and hypocrisy, pitched as mischief rather than hate.',
      specs: { grid: '5×5 (proposed)', maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
    {
      slug: 'sniffers', band: '#0A5358', cover: null, lot: '002', title: 'SNIFFERS', status: 'in-development', featured: true, alt: false,
      theme: 'Dark comedy', world: 'A neon city after midnight, one table and some very bad decisions',
      palette: ['#26309A', '#E0218A', '#C7782E'],
      short: 'He used to have the best nose on the force. That was the problem.',
      description: 'Basil Hound was the finest sniffer dog in the city, until he followed one lead too far. Now he is off duty, in a tracksuit, at a table he should not be at, and his informant has stopped asking questions. SNIFFERS is a pitch-black comedy about a hero who lost the plot, set against a neon skyline that has seen it all before.',
      characters: [
        ['Basil Hound', 'Ex-detective bloodhound. Blue fedora, tracksuit, bloodshot stare. A cautionary tale with excellent ears.'],
        ['Little Coo', 'The pigeon. Pink shades, gold chain, zero remorse. Knows everyone, trusts no one.'],
      ],
      direction: 'Night-city noir in electric blue, violet and neon pink, with heavy ink and grimy texture. The joke is the fall from grace, not the habit.',
      specs: { grid: null, maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
    {
      // Provisional artwork, replaceable at any time. Story copy lives in narratives.js.
      slug: 'braindead', band: '#4A2A4F', cover: null, lot: '004', title: 'BRAINDEAD', status: 'concept', featured: true, alt: false,
      theme: null, world: null, palette: [], short: null, description: null, characters: [], direction: null,
      specs: { grid: null, maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
    {
      // Provisional artwork and copy, replaceable at any time. Website presentation only: no design, mechanics or production sign-off.
      slug: 'pig-business', band: '#5A1440', cover: null, lot: '005', title: 'PIG BUSINESS', status: 'concept', alt: false,
      theme: 'Property Development / Dark Fairy-Tale Satire', world: null, palette: [], short: null,
      description: 'Three corrupt property developers. One highly negotiable building inspector. An entire city built on questionable foundations. Welcome to Pig Business.', metaDescription: true, themeOnly: true, characters: [], direction: null,
      specs: { grid: null, maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
    {
      // Provisional artwork, replaceable at any time. Story copy lives in narratives.js.
      slug: 'false-profits', band: '#8A1F52', cover: null, lot: '006', title: 'FALSE PROFITS', status: 'concept', alt: false,
      theme: null, world: null, palette: [], short: null, description: null, characters: [], direction: null,
      specs: { grid: null, maxWin: null, rtp: null, volatility: null, features: null, release: null, devices: null },
      demo: false,
    },
  ],

  faq: [
    ['Is Withdrawal Gaming a casino?', 'No. We are an independent game development studio. We do not accept wagers, operate player accounts or provide real-money gambling services.'],
    ['Can I play your games?', 'Not yet. Every title is a concept or in development. We intend to release them exclusively on Stake, subject to platform approval, in the markets where Stake makes them available.'],
    ['When is the first release?', 'No release date has been announced. We will publish dates when they are real.'],
    ['Do you hold a gambling licence?', 'Not at present. Our current regulatory status is set out on the licensing page and will be updated as anything is confirmed.'],
    ['Are RTP or maximum win figures available?', 'Not yet. No RTP or maximum win figure has been independently verified. Figures will appear only after they have been independently verified.'],
    ['Will your games be available on other casinos?', 'No. We intend to distribute our games exclusively through Stake Engine, for release on Stake, subject to platform approval. We are not seeking other operators or aggregators.'],
    ['Why is the studio called Withdrawal Gaming?', 'The name plays on the dictionary: an independent departure from conventional game design. It is not a medical claim. Our games are entertainment for adults only.'],
  ],

  posts: [
    { slug: 'introducing-withdrawal-gaming', kind: 'Studio announcement', title: 'Introducing Withdrawal Gaming', date: null,
      dek: 'An independent studio for slot games with characters, plots and a questionable sense of humour.',
      body: ['Withdrawal Gaming is a new independent studio building original slot games. We start with a world, a cast and a joke worth telling, and only then work out the reels.', 'Our first six titles are in concept or development. This site shows the art direction and the thinking behind each one. Technical specifications will appear only when they come from approved documentation.', 'Our games are intended for exclusive distribution on Stake through Stake Engine. They can only appear there if and when they are approved.'] },
    { slug: 'sinners-development-update', kind: 'Studio notes', title: 'SINNERS: notes from the confessional', date: null,
      dek: 'Our flagship enters development. What we can share, and what we cannot yet.',
      body: ['SINNERS is our flagship concept: a 5×5 slot about temptation, with heaven and hell competing over a golden apple.', 'We are not publishing a maximum win figure. When one has been independently verified, it will appear on the release sheet.', 'RTP, volatility and features will be published once they have been independently verified. Until then, expect artwork, characters and the occasional confession.'] },
    { slug: 'why-our-games-have-a-plot', kind: 'Behind the scenes', title: 'Why our games have a plot', date: null,
      dek: 'On characters, satire and not drawing another gold coin.',
      body: ['Most lobbies are full of gold coins, gemstones and lightning. We prefer people: a detective bloodhound, three pigs in property development.', 'Every Withdrawal Gaming title starts as a premise you could pitch as a cartoon. If the characters are not funny without the reels, the reels will not save them.', 'The satire is aimed at the characters and their worlds, never at players. Our games are for adults only, and should be played responsibly.'] },
  ],
};
