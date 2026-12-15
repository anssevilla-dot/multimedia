/* Sample catalog: well-known titles in 5 formats, plus hand-entered episode counts, track lists, run times, song tags and series. Tags are demo labels, not data from any database. */
const TK = ['book', 'film', 'tv', 'music', 'pod'];
const TYPES = {
  book: { l: 'Books', s: 'Book' },
  film: { l: 'Films', s: 'Film' },
  tv: { l: 'TV', s: 'TV show' },
  music: { l: 'Music', s: 'Album' },
  pod: { l: 'Podcasts', s: 'Podcast' },
};
const STATUS = {
  book: {
    planned: 'Want to read',
    progress: 'Reading',
    done: 'Finished',
    stopped: 'Did not finish',
  },
  film: { planned: 'Want to watch', done: 'Watched', stopped: 'Did not finish' },
  tv: {
    planned: 'Want to watch',
    progress: 'Watching',
    done: 'Finished',
    stopped: 'Did not finish',
  },
  music: { planned: 'Want to hear', done: 'Listened' },
  pod: {
    planned: 'Want to try',
    progress: 'Following',
    done: 'Finished or caught up',
    stopped: 'Did not finish',
  },
};
const C = (id, type, title, by, year, tags) => ({
  id,
  type,
  title,
  by,
  year,
  tags: tags.split(' '),
});
const CATALOG = [
  C(
    'b1',
    'book',
    'Never Let Me Go',
    'Kazuo Ishiguro',
    2005,
    'genre:sci-fi genre:drama theme:memory theme:friendship theme:loss mood:melancholy setting:school style:quiet style:character-driven',
  ),
  C(
    'b2',
    'book',
    'The Secret History',
    'Donna Tartt',
    1992,
    'genre:mystery genre:drama theme:friendship theme:ambition setting:school mood:tense style:slow-burn style:ensemble',
  ),
  C(
    'b3',
    'book',
    'Station Eleven',
    'Emily St. John Mandel',
    2014,
    'genre:sci-fi genre:drama theme:memory theme:loss theme:community theme:art setting:future mood:hopeful style:ensemble',
  ),
  C(
    'b4',
    'book',
    'Normal People',
    'Sally Rooney',
    2018,
    'genre:romance genre:drama theme:coming-of-age theme:identity mood:melancholy setting:small-town style:character-driven style:quiet',
  ),
  C(
    'b5',
    'book',
    'Project Hail Mary',
    'Andy Weir',
    2021,
    'genre:sci-fi genre:comedy theme:friendship mood:hopeful mood:funny setting:future style:high-concept',
  ),
  C(
    'b6',
    'book',
    'The Remains of the Day',
    'Kazuo Ishiguro',
    1989,
    'genre:historical genre:drama genre:romance theme:memory theme:loss mood:melancholy setting:workplace style:quiet style:character-driven',
  ),
  C(
    'b7',
    'book',
    'Pride and Prejudice',
    'Jane Austen',
    1813,
    'genre:romance genre:historical theme:family theme:identity mood:funny mood:warm style:character-driven',
  ),
  C(
    'b8',
    'book',
    'The Name of the Wind',
    'Patrick Rothfuss',
    2007,
    'genre:fantasy theme:ambition theme:coming-of-age theme:loss setting:school mood:hopeful style:slow-burn',
  ),
  C(
    'f1',
    'film',
    'Lady Bird',
    'Greta Gerwig',
    2017,
    'genre:comedy genre:drama theme:coming-of-age theme:identity theme:family theme:friendship setting:small-town mood:funny mood:warm',
  ),
  C(
    'f2',
    'film',
    'Past Lives',
    'Celine Song',
    2023,
    'genre:romance genre:drama theme:memory theme:nostalgia theme:identity mood:melancholy style:quiet setting:city',
  ),
  C(
    'f3',
    'film',
    'Stand by Me',
    'Rob Reiner',
    1986,
    'genre:drama theme:friendship theme:nostalgia theme:coming-of-age setting:small-town mood:warm style:ensemble',
  ),
  C(
    'f4',
    'film',
    'Arrival',
    'Denis Villeneuve',
    2016,
    'genre:sci-fi genre:drama theme:memory theme:loss mood:melancholy style:high-concept style:slow-burn',
  ),
  C(
    'f5',
    'film',
    'The Grand Budapest Hotel',
    'Wes Anderson',
    2014,
    'genre:comedy theme:friendship theme:nostalgia mood:funny mood:warm style:ensemble setting:workplace',
  ),
  C(
    'f6',
    'film',
    'Everything Everywhere All at Once',
    'Daniel Kwan and Daniel Scheinert',
    2022,
    'genre:sci-fi genre:comedy theme:family theme:identity mood:funny style:high-concept',
  ),
  C(
    'f7',
    'film',
    'Dazed and Confused',
    'Richard Linklater',
    1993,
    'genre:comedy theme:nostalgia theme:friendship theme:coming-of-age setting:school mood:funny style:ensemble',
  ),
  C(
    'f8',
    'film',
    'Before Sunrise',
    'Richard Linklater',
    1995,
    'genre:romance genre:drama theme:identity mood:warm setting:city style:quiet style:character-driven',
  ),
  C(
    'f9',
    'film',
    'Portrait of a Lady on Fire',
    'Celine Sciamma',
    2019,
    'genre:romance genre:historical genre:drama theme:memory theme:art mood:melancholy style:slow-burn style:quiet',
  ),
  C(
    'f10',
    'film',
    "Pan's Labyrinth",
    'Guillermo del Toro',
    2006,
    'genre:fantasy genre:historical genre:drama theme:loss theme:family mood:eerie style:high-concept',
  ),
  C(
    'f11',
    'film',
    'Knives Out',
    'Rian Johnson',
    2019,
    'genre:mystery genre:comedy theme:family mood:funny style:ensemble',
  ),
  C(
    'f12',
    'film',
    'Get Out',
    'Jordan Peele',
    2017,
    'genre:horror genre:thriller theme:identity mood:tense mood:eerie style:high-concept',
  ),
  C(
    't1',
    'tv',
    'Freaks and Geeks',
    'Paul Feig',
    1999,
    'genre:comedy genre:drama theme:friendship theme:coming-of-age theme:nostalgia setting:school mood:funny mood:warm style:ensemble',
  ),
  C(
    't2',
    'tv',
    'Stranger Things',
    'The Duffer Brothers',
    2016,
    'genre:sci-fi genre:horror genre:thriller theme:friendship theme:nostalgia setting:small-town mood:tense style:ensemble style:high-concept',
  ),
  C(
    't3',
    'tv',
    'Fleabag',
    'Phoebe Waller-Bridge',
    2016,
    'genre:comedy genre:drama theme:loss theme:family theme:identity mood:funny style:character-driven setting:city',
  ),
  C(
    't4',
    'tv',
    'Station Eleven (series)',
    'Patrick Somerville',
    2021,
    'genre:sci-fi genre:drama theme:memory theme:loss theme:community theme:art setting:future mood:hopeful style:ensemble style:slow-burn',
  ),
  C(
    't5',
    'tv',
    'Severance',
    'Dan Erickson',
    2022,
    'genre:sci-fi genre:thriller theme:identity setting:workplace mood:eerie style:slow-burn style:high-concept',
  ),
  C(
    't6',
    'tv',
    'The Bear',
    'Christopher Storer',
    2022,
    'genre:drama genre:comedy setting:workplace theme:family theme:community theme:loss mood:tense style:ensemble',
  ),
  C(
    't7',
    'tv',
    'Gilmore Girls',
    'Amy Sherman-Palladino',
    2000,
    'genre:comedy genre:drama genre:romance setting:small-town theme:family theme:friendship theme:community mood:warm mood:funny',
  ),
  C(
    't8',
    'tv',
    'Bridgerton',
    'Chris Van Dusen',
    2020,
    'genre:romance genre:historical genre:drama theme:family theme:identity mood:warm style:ensemble',
  ),
  C(
    't9',
    'tv',
    'Only Murders in the Building',
    'Steve Martin and John Hoffman',
    2021,
    'genre:mystery genre:comedy theme:friendship theme:community setting:city mood:funny mood:warm style:ensemble',
  ),
  C(
    'm1',
    'music',
    'Carrie & Lowell',
    'Sufjan Stevens',
    2015,
    'genre:folk genre:indie theme:loss theme:family theme:memory mood:melancholy style:quiet',
  ),
  C(
    'm2',
    'music',
    'Punisher',
    'Phoebe Bridgers',
    2020,
    'genre:indie genre:folk theme:loss theme:identity mood:melancholy style:quiet',
  ),
  C(
    'm3',
    'music',
    'In Rainbows',
    'Radiohead',
    2007,
    'genre:rock genre:indie mood:melancholy mood:hopeful style:slow-burn',
  ),
  C(
    'm4',
    'music',
    'Currents',
    'Tame Impala',
    2015,
    'genre:pop genre:indie theme:identity mood:hopeful',
  ),
  C(
    'm5',
    'music',
    'Rumours',
    'Fleetwood Mac',
    1977,
    'genre:rock genre:pop theme:loss theme:friendship mood:warm style:ensemble',
  ),
  C(
    'm6',
    'music',
    'the record',
    'boygenius',
    2023,
    'genre:indie genre:rock theme:friendship theme:loss mood:warm mood:melancholy style:ensemble',
  ),
  C(
    'm7',
    'music',
    'Lover',
    'Taylor Swift',
    2019,
    'genre:pop genre:romance theme:identity mood:warm mood:hopeful',
  ),
  C(
    'm8',
    'music',
    'Folklore',
    'Taylor Swift',
    2020,
    'genre:folk genre:indie theme:memory theme:nostalgia mood:melancholy style:quiet',
  ),
  C(
    'm9',
    'music',
    'Blonde',
    'Frank Ocean',
    2016,
    'genre:rnb theme:identity theme:nostalgia theme:memory mood:melancholy style:quiet',
  ),
  C(
    'p1',
    'pod',
    'This American Life',
    'Ira Glass',
    1995,
    'genre:documentary theme:community theme:identity style:ensemble mood:warm mood:funny',
  ),
  C(
    'p2',
    'pod',
    'Heavyweight',
    'Jonathan Goldstein',
    2016,
    'genre:comedy genre:documentary theme:memory theme:friendship theme:nostalgia theme:family mood:funny mood:warm style:character-driven',
  ),
  C(
    'p3',
    'pod',
    '99% Invisible',
    'Roman Mars',
    2010,
    'genre:documentary theme:community setting:city mood:warm',
  ),
  C(
    'p4',
    'pod',
    'Song Exploder',
    'Hrishikesh Hirway',
    2014,
    'genre:documentary theme:art theme:memory style:quiet mood:warm',
  ),
  C(
    'p5',
    'pod',
    'Radiolab',
    'Jad Abumrad and Robert Krulwich',
    2002,
    'genre:documentary style:high-concept mood:hopeful',
  ),
  C(
    'p6',
    'pod',
    'Modern Love',
    'The New York Times',
    2016,
    'genre:romance genre:documentary theme:identity mood:warm style:character-driven',
  ),
  C(
    'p7',
    'pod',
    'Serial',
    'Sarah Koenig',
    2014,
    'genre:true-crime genre:mystery genre:documentary mood:tense style:slow-burn',
  ),
  C(
    'b9',
    'book',
    'Little Women',
    'Louisa May Alcott',
    1868,
    'genre:historical genre:drama genre:romance theme:family theme:coming-of-age theme:friendship mood:warm style:ensemble setting:small-town',
  ),
  C(
    'b10',
    'book',
    'The Hobbit',
    'J.R.R. Tolkien',
    1937,
    'genre:fantasy theme:friendship theme:coming-of-age mood:warm mood:hopeful style:ensemble',
  ),
  C(
    'f13',
    'film',
    'Pride & Prejudice (2005)',
    'Joe Wright',
    2005,
    'genre:romance genre:historical genre:drama theme:family theme:identity mood:warm style:character-driven setting:small-town',
  ),
  C(
    'f14',
    'film',
    "You've Got Mail",
    'Nora Ephron',
    1998,
    'genre:romance genre:comedy theme:identity setting:city mood:warm mood:funny style:character-driven',
  ),
  C(
    't10',
    'tv',
    'Pride and Prejudice (1995)',
    'Simon Langton',
    1995,
    'genre:romance genre:historical genre:drama theme:family theme:identity mood:warm style:ensemble style:slow-burn setting:small-town',
  ),
  C(
    'm10',
    'music',
    'For Emma, Forever Ago',
    'Bon Iver',
    2007,
    'genre:folk genre:indie theme:loss theme:memory mood:melancholy style:quiet',
  ),
  C(
    'b11',
    'book',
    'The Hunger Games',
    'Suzanne Collins',
    2008,
    'genre:sci-fi genre:thriller theme:identity theme:family mood:tense setting:future style:high-concept',
  ),
  C(
    'b12',
    'book',
    'Catching Fire',
    'Suzanne Collins',
    2009,
    'genre:sci-fi genre:thriller theme:identity theme:community mood:tense setting:future',
  ),
  C(
    'b13',
    'book',
    'Mockingjay',
    'Suzanne Collins',
    2010,
    'genre:sci-fi genre:thriller theme:loss theme:community mood:tense setting:future',
  ),
  C(
    'f15',
    'film',
    'The Hunger Games (2012)',
    'Gary Ross',
    2012,
    'genre:sci-fi genre:thriller theme:identity theme:family mood:tense setting:future',
  ),
  C(
    'f16',
    'film',
    'The Hunger Games: Catching Fire',
    'Francis Lawrence',
    2013,
    'genre:sci-fi genre:thriller theme:identity theme:community mood:tense setting:future',
  ),
  C(
    'b14',
    'book',
    'The Lightning Thief',
    'Rick Riordan',
    2005,
    'genre:fantasy theme:coming-of-age theme:friendship theme:family mood:funny mood:hopeful setting:school',
  ),
  C(
    'b15',
    'book',
    'The Sea of Monsters',
    'Rick Riordan',
    2006,
    'genre:fantasy theme:coming-of-age theme:friendship theme:family mood:funny mood:hopeful',
  ),
  C(
    'b16',
    'book',
    "The Titan's Curse",
    'Rick Riordan',
    2007,
    'genre:fantasy theme:coming-of-age theme:friendship theme:loss mood:tense mood:funny',
  ),
  C(
    'b17',
    'book',
    'The Battle of the Labyrinth',
    'Rick Riordan',
    2008,
    'genre:fantasy theme:coming-of-age theme:friendship mood:tense mood:funny',
  ),
  C(
    'b18',
    'book',
    'The Last Olympian',
    'Rick Riordan',
    2009,
    'genre:fantasy theme:coming-of-age theme:friendship theme:loss mood:tense mood:hopeful',
  ),
  C(
    'f17',
    'film',
    'Percy Jackson & the Olympians: The Lightning Thief',
    'Chris Columbus',
    2010,
    'genre:fantasy theme:coming-of-age theme:friendship theme:family mood:funny setting:school',
  ),
  C(
    'f19',
    'film',
    'Percy Jackson: Sea of Monsters',
    'Thor Freudenthal',
    2013,
    'genre:fantasy theme:coming-of-age theme:friendship theme:family mood:funny',
  ),
  C(
    't11',
    'tv',
    'Percy Jackson and the Olympians (series)',
    'Jonathan Steinberg and Rick Riordan',
    2023,
    'genre:fantasy theme:coming-of-age theme:friendship theme:family mood:funny mood:hopeful setting:school',
  ),
  C(
    'f18',
    'film',
    'Little Women (2019)',
    'Greta Gerwig',
    2019,
    'genre:historical genre:drama genre:romance theme:family theme:coming-of-age theme:friendship mood:warm style:ensemble setting:small-town',
  ),
  C(
    'p8',
    'pod',
    'Welcome to Night Vale',
    'Joseph Fink and Jeffrey Cranor',
    2012,
    'genre:mystery genre:comedy mood:eerie mood:funny setting:small-town style:high-concept',
  ),
  C(
    'b19',
    'book',
    'Twilight',
    'Stephenie Meyer',
    2005,
    'genre:romance genre:fantasy theme:identity theme:family mood:tense setting:small-town style:high-concept',
  ),
  C(
    'f20',
    'film',
    'Twilight (2008)',
    'Catherine Hardwicke',
    2008,
    'genre:romance genre:fantasy theme:identity mood:tense setting:small-town',
  ),
];
const ITEM = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
/* Titles from imported files that are not in the sample catalog. They have no taste tags, so they show in the library and counts but do not affect recommendations. */
function addExtra(type, title, by, year) {
  const id =
    'x_' +
    type +
    '_' +
    String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 40);
  if (!ITEM[id]) {
    const x = {
      id,
      type,
      title: String(title).trim(),
      by: by || 'Unknown',
      year: year || '',
      tags: [],
      extra: true,
    };
    CATALOG.push(x);
    ITEM[id] = x;
    if (S.extra && !S.extra.some((e) => e.id === id)) S.extra.push(x);
  }
  return ITEM[id];
}
/* Season labels are my hand-assigned demo labels (northern-hemisphere seasons). They are not data from any service. */
const VIBES = [
  {
    id: 'fall-cozy',
    season: 'Fall',
    label: 'Cozy',
    blurb: 'Warm, unhurried, indoors-with-a-blanket stories.',
    items: [
      ['b7', 'Warm, character-driven romance in a small-town setting'],
      ['t10', 'Slow-burn, ensemble period drama with a warm tone'],
      ['f13', 'Warm period romance centered on family and identity'],
      ['b9', 'Family and friendship story with a warm, ensemble feel'],
      ['t7', 'Small-town setting, warm and funny, built around family'],
      ['f14', 'Warm, funny city romance'],
      ['m8', 'Quiet, nostalgic album'],
      ['p2', 'Warm, funny podcast about memory and friendship'],
    ],
  },
  {
    id: 'fall-spooky',
    season: 'Fall',
    label: 'Spooky',
    blurb: 'Eerie and tense, from light to properly dark.',
    items: [
      ['p8', 'Eerie, funny, small-town setting'],
      ['t2', 'Small-town horror with an ensemble cast and 80s nostalgia'],
      ['b2', 'Tense, slow-burn story set at a school'],
      ['t5', 'Eerie, slow-burn workplace mystery'],
      ['f10', 'Fantasy with an eerie tone and a loss-and-family core'],
      ['f12', 'Tense, eerie horror (the darkest pick here)'],
      ['p7', 'Tense, slow-burn true-crime investigation'],
    ],
  },
  {
    id: 'winter-cozy',
    season: 'Winter',
    label: 'Cozy',
    blurb: 'Quiet, warm, and slow.',
    items: [
      ['b10', 'Warm, hopeful fantasy about friendship'],
      ['m10', 'Quiet, melancholy folk album'],
      ['m1', 'Quiet folk album about family and loss'],
      ['b9', 'Warm family story with an ensemble cast'],
      ['f5', 'Warm, funny ensemble film'],
      ['b6', 'Quiet, melancholy character study'],
      ['p4', 'Quiet, warm podcast about how art gets made'],
    ],
  },
  {
    id: 'spring-fresh',
    season: 'Spring',
    label: 'Fresh',
    blurb: 'Hopeful, light, and a bit of a new start.',
    items: [
      ['b5', 'Hopeful, funny, high-concept science fiction'],
      ['f1', 'Warm, funny coming-of-age film'],
      ['f6', 'Funny, high-concept, family and identity'],
      ['m4', 'Hopeful, pop-leaning album about identity'],
      ['m7', 'Warm, hopeful pop album'],
      ['t9', 'Funny, warm ensemble mystery'],
      ['p5', 'Hopeful, curious science podcast'],
    ],
  },
  {
    id: 'summer-bright',
    season: 'Summer',
    label: 'Bright',
    blurb: 'Easy, nostalgic, and sociable.',
    items: [
      ['f7', 'Funny ensemble film about friendship and nostalgia'],
      ['f3', 'Nostalgic friendship story set in a small town'],
      ['m5', 'Warm, ensemble-driven pop-rock album'],
      ['t1', 'Funny, warm ensemble show about school and friendship'],
      ['m7', 'Warm, hopeful pop album'],
      ['b5', 'Funny, hopeful page-turner'],
      ['p1', 'Warm, funny storytelling radio show'],
    ],
  },
];
/* Titles that tell the same story (adaptations of one novel). */
const SAME = [
  ['b7', 'f13', 't10'],
  ['b11', 'f15'],
  ['b12', 'f16'],
  ['b14', 'f17', 't11'],
  ['b15', 'f19'],
  ['b3', 't4'],
  ['b9', 'f18'],
  ['b19', 'f20'],
];
/* Series, in order. Only titles that are in this small sample catalog are listed, so a series here can be incomplete. */
const SERIES = [
  { n: 'The Hunger Games books', ids: ['b11', 'b12', 'b13'] },
  { n: 'The Hunger Games films', ids: ['f15', 'f16'] },
  { n: 'Percy Jackson & the Olympians books', ids: ['b14', 'b15', 'b16', 'b17', 'b18'] },
  { n: 'Percy Jackson films', ids: ['f17', 'f19'] },
];
/* Extra words search matches besides title, creator and tags: main characters, places, creatures and topics, so typing "vampire" or "Bella Swan" finds Twilight. Hand-written demo data; a real version would get these from a metadata service. */
const SEARCH_WORDS = {
  b1: 'Kathy, Tommy, Ruth, Hailsham, clones, organ donors, boarding school, England',
  b2: 'Richard Papen, Henry Winter, Bunny Corcoran, Julian Morrow, Vermont, college, classics, Greek, murder',
  b3: 'Kirsten Raymonde, Arthur Leander, Traveling Symphony, pandemic, flu, Shakespeare, post-apocalyptic',
  b4: 'Marianne Sheridan, Connell Waldron, Ireland, Sligo, Trinity College, Dublin, first love',
  b5: 'Ryland Grace, Rocky, Eridian, astronaut, space, spaceship, aliens, astrophage, science',
  b6: 'Stevens, butler, Miss Kenton, Darlington Hall, England, road trip, regret',
  b7: 'Elizabeth Bennet, Mr Darcy, Jane Bennet, Bingley, Wickham, Pemberley, Regency, marriage',
  b8: 'Kvothe, Denna, Bast, Chandrian, University, magic, wizard, music, Kingkiller Chronicle',
  f1: 'Christine McPherson, Saoirse Ronan, Sacramento, Catholic school, mother and daughter, prom',
  f2: 'Nora, Hae Sung, Arthur, Greta Lee, Seoul, New York, Korea, childhood sweethearts, fate',
  f3: 'Gordie, Chris, Teddy, Vern, Stephen King, The Body, railroad tracks, summer, boyhood',
  f4: 'Louise Banks, Amy Adams, heptapods, aliens, linguistics, language, time, first contact',
  f5: 'M. Gustave, Zero Moustafa, concierge, hotel, Ralph Fiennes, painting, Zubrowka',
  f6: 'Evelyn Wang, Waymond, Joy, Jobu Tupaki, Michelle Yeoh, multiverse, laundromat, taxes, everything bagel',
  f7: 'Wooderson, Mitch Kramer, Pink, Matthew McConaughey, 1976, last day of school, Texas, hazing',
  f8: 'Jesse, Celine, Ethan Hawke, Julie Delpy, Vienna, train, one night, strangers',
  f9: 'Marianne, Heloise, painter, portrait, Brittany, island, 18th century, French',
  f10: 'Ofelia, the faun, Pale Man, Captain Vidal, Spanish Civil War, fairy tale, labyrinth',
  f11: 'Benoit Blanc, Harlan Thrombey, Marta Cabrera, Daniel Craig, whodunit, detective, murder, family inheritance',
  f12: 'Chris Washington, Rose Armitage, Daniel Kaluuya, the Sunken Place, hypnosis, horror, girlfriend’s parents',
  f13: 'Elizabeth Bennet, Mr Darcy, Keira Knightley, Matthew Macfadyen, Pemberley, Regency',
  f14: 'Kathleen Kelly, Joe Fox, Meg Ryan, Tom Hanks, bookstore, email, New York, rom-com',
  f15: 'Katniss Everdeen, Peeta Mellark, Gale, Haymitch, Effie, Jennifer Lawrence, District 12, Panem, arena',
  f16: 'Katniss Everdeen, Peeta Mellark, Finnick Odair, Quarter Quell, Jennifer Lawrence, Panem, arena',
  f17: 'Percy Jackson, Annabeth Chase, Grover Underwood, Poseidon, Zeus, demigods, Greek gods, Camp Half-Blood',
  f18: 'Jo March, Meg, Amy, Beth, Laurie, Saoirse Ronan, Florence Pugh, sisters, Civil War',
  f19: 'Percy Jackson, Annabeth Chase, Grover, Tyson, Golden Fleece, demigods, Greek gods, sea monsters',
  f20: 'Bella Swan, Edward Cullen, Jacob Black, Kristen Stewart, Robert Pattinson, vampires, vampire, werewolves, Forks, Washington',
  t1: 'Lindsay Weir, Sam Weir, Daniel Desario, Nick Andopolis, Ken, Bill Haverchuck, 1980, high school, Michigan',
  t2: 'Eleven, Mike Wheeler, Dustin, Lucas, Will Byers, Hopper, Joyce, Steve Harrington, Hawkins, Upside Down, Demogorgon, 1980s',
  t3: 'Fleabag, the Priest, Hot Priest, Claire, Boo, godmother, London, café, guinea pig, breaking the fourth wall',
  t4: 'Kirsten, Jeevan, Arthur Leander, Traveling Symphony, pandemic, flu, Mackenzie Davis, post-apocalyptic',
  t5: 'Mark Scout, Helly R, Dylan, Irving, Milchick, Harmony Cobel, Lumon, innie, outie, Adam Scott, office',
  t6: 'Carmy Berzatto, Sydney, Richie, Marcus, Jeremy Allen White, Chicago, restaurant, chef, kitchen, Italian beef',
  t7: 'Lorelai Gilmore, Rory Gilmore, Luke Danes, Stars Hollow, Chilton, Yale, Paris Geller, coffee, mother and daughter',
  t8: 'Daphne Bridgerton, Simon Basset, Anthony, Kate Sharma, Penelope Featherington, Colin, Lady Whistledown, Regency, London, Julia Quinn',
  t9: 'Charles, Oliver, Mabel, Selena Gomez, Steve Martin, Martin Short, Arconia, podcast, true crime, New York',
  t10: 'Elizabeth Bennet, Mr Darcy, Colin Firth, Jennifer Ehle, Pemberley, BBC, Regency',
  t11: 'Percy Jackson, Annabeth Chase, Grover Underwood, Walker Scobell, demigods, Greek gods, Camp Half-Blood',
  m1: 'Sufjan, folk, grief, mother, Oregon, Fourth of July, Should Have Known Better',
  m2: 'Phoebe Bridgers, Kyoto, Garden Song, Moon Song, I Know the End, indie, sad',
  m3: 'Thom Yorke, Radiohead, Nude, Reckoner, Weird Fishes, All I Need, pay what you want',
  m4: 'Kevin Parker, Tame Impala, The Less I Know the Better, Let It Happen, psychedelic',
  m5: 'Stevie Nicks, Lindsey Buckingham, Christine McVie, Dreams, Go Your Own Way, The Chain, 1970s',
  m6: 'Phoebe Bridgers, Julien Baker, Lucy Dacus, boygenius, Not Strong Enough, supergroup',
  m7: 'Taylor Swift, Cruel Summer, Lover, The Archer, pop, love songs',
  m8: 'Taylor Swift, cardigan, august, betty, exile, the 1, Bon Iver, Aaron Dessner, pandemic',
  m9: 'Frank Ocean, Blond, Nikes, Ivy, Pink + White, Self Control, Nights, R&B',
  m10: 'Justin Vernon, Bon Iver, Skinny Love, Flume, cabin, Wisconsin, winter, heartbreak',
  p1: 'Ira Glass, public radio, stories, WBEZ, Chicago, documentary',
  p2: 'Jonathan Goldstein, Gimlet, regrets, unfinished business, phone calls',
  p3: 'Roman Mars, design, architecture, cities, objects, flags',
  p4: 'Hrishikesh Hirway, songwriting, how songs are made, musicians',
  p5: 'Jad Abumrad, Robert Krulwich, science, curiosity, WNYC',
  p6: 'New York Times, love stories, relationships, essays, dating',
  p7: 'Sarah Koenig, Adnan Syed, Hae Min Lee, true crime, murder, Baltimore, investigation',
  p8: 'Cecil Palmer, Carlos, Night Vale, desert, radio host, conspiracy, supernatural',
  b9: 'Jo March, Meg, Beth, Amy, Laurie, Marmee, sisters, Civil War, Massachusetts',
  b10: 'Bilbo Baggins, Gandalf, Thorin, Smaug, dwarves, dragon, hobbit, the One Ring, Middle-earth, Lord of the Rings',
  b11: 'Katniss Everdeen, Peeta Mellark, Gale Hawthorne, Haymitch, District 12, Panem, Capitol, arena, tributes',
  b12: 'Katniss Everdeen, Peeta Mellark, Finnick Odair, Quarter Quell, Panem, rebellion, mockingjay',
  b13: 'Katniss Everdeen, Peeta Mellark, Gale, President Snow, President Coin, District 13, Panem, rebellion, war',
  b14: 'Percy Jackson, Annabeth Chase, Grover Underwood, Poseidon, Zeus, demigods, Greek gods, Camp Half-Blood',
  b15: 'Percy Jackson, Annabeth Chase, Grover, Tyson, Golden Fleece, cyclops, demigods, Greek gods',
  b16: 'Percy Jackson, Annabeth Chase, Thalia, Artemis, the Titan’s Curse, Nico di Angelo, demigods, Greek gods',
  b17: 'Percy Jackson, Annabeth Chase, Daedalus, labyrinth, Luke, demigods, Greek gods, Camp Half-Blood',
  b18: 'Percy Jackson, Annabeth Chase, Kronos, Luke Castellan, Titans, Olympus, demigods, Greek gods',
  b19: 'Bella Swan, Edward Cullen, Jacob Black, the Cullens, vampires, vampire, werewolves, Forks, Washington, Twilight Saga',
};
const creators = (by) =>
  String(by)
    .split(/,\s*|\s+and\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
const byCreator = (name) => CATALOG.filter((c) => creators(c.by).includes(name));
const creatorLinks = (by) => {
  const L = creators(by).map(
    (n) => `<button class="linkbtn" data-act="creator" data-v="${esc(n)}">${esc(n)}</button>`,
  );
  return L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L.join('');
};
const sameStory = (a, b) => SAME.some((g) => g.includes(a) && g.includes(b));
const seasonNow = () => {
  const m = new Date().getMonth();
  return m >= 8 && m <= 10 ? 'Fall' : m === 11 || m <= 1 ? 'Winter' : m <= 4 ? 'Spring' : 'Summer';
};
const MORE = [
  [
    'kn',
    'Kindle',
    'Amazon’s “Request your data” page (Account → Data and privacy) can include Kindle reading insights as JSON, according to one third-party guide. I haven’t confirmed that on Amazon’s own pages or seen a sample file, so import isn’t built yet.',
  ],
  [
    'au',
    'Audible',
    'Audible is owned by Amazon, but I couldn’t confirm that the Amazon data request includes listening history. Nothing is promised here yet.',
  ],
  [
    'li',
    'Libby',
    'Libby’s help page says Shelf → Timeline → Actions → Export Timeline can save your loan history as a spreadsheet. I haven’t seen the file’s columns, so import isn’t built yet. I haven’t checked whether Libby offers any live connection for apps.',
  ],
  [
    'hb',
    'HBO Max',
    'The HBO Max help page I read describes account deletion only, not a data download. A privacy-law request for your data may be possible, but I haven’t confirmed it, so nothing is promised yet.',
  ],
  [
    'pk',
    'Peacock',
    'I couldn’t confirm a viewing-history download from Peacock’s own pages. Third-party summaries of its privacy policy mention rights to access your information, which I haven’t verified.',
  ],
];
const PLATS = {
  book: ['Kindle', 'Libby', 'Audible', 'Library or print'],
  film: [
    'Netflix',
    'Disney+',
    'Prime Video',
    'HBO Max',
    'Hulu',
    'Apple TV+',
    'Peacock',
    'Paramount+',
    'Theater',
    'Other',
  ],
  tv: [
    'Netflix',
    'Disney+',
    'Prime Video',
    'HBO Max',
    'Hulu',
    'Apple TV+',
    'Peacock',
    'Paramount+',
    'Other',
  ],
  music: ['Spotify', 'Apple Music', 'YouTube Music', 'Other'],
  pod: ['Spotify', 'Apple Podcasts', 'YouTube', 'Other'],
};
/* Repeat tracking: passes = earlier times you typed in + completed rounds started with "again" + the current finish. Music uses plays instead. */
const passes = (r) => (r.prior || 0) + (r.rounds || []).length + (r.status === 'done' ? 1 : 0);
const againWord = (t) =>
  ({ book: 'Read again', film: 'Watch again', tv: 'Watch again', pod: 'Listen again' })[t];
const timesTxt = (r, t) => {
  const n = passes(r);
  if (!n || t === 'music') return '';
  const v = { book: 'Read', film: 'Watched', tv: 'Watched', pod: 'Listened to' }[t];
  return `${v} ${n} ${n === 1 ? 'time' : 'times'}`;
};
const finishVerb = (t) =>
  ({ book: 'read', film: 'watched', tv: 'watched', music: 'listened to', pod: 'listened to' })[t];
const grp = (t) => t.split(':')[0];
const TN = { 'sci-fi': 'sci-fi', 'hip-hop': 'hip-hop', rnb: 'R&B' };
const tn = (t) => {
  const n = t.split(':')[1];
  return TN[n] || n.replace(/-/g, ' ');
};
const MUSICG = ['folk', 'pop', 'rock', 'hip-hop', 'rnb', 'indie'];
const isMG = (t) => grp(t) === 'genre' && MUSICG.includes(t.split(':')[1]);
const ALLTAGS = [...new Set(CATALOG.flatMap((c) => c.tags))];
const TAGS_OF = (g) => ALLTAGS.filter((t) => grp(t) === g).sort();
/* Music links. These are search links built from the title and artist; exact links would need each service's catalog IDs. */
/* Mood and theme labels for some songs. These are MY interpretation, typed in by hand, not from any service, and may not match how you hear them. Songs without a label are left out of song picks. */
/* Song tags for m6 (boygenius, the record) come from what critics wrote at Gay Times, Albumism and Treble, kept only where at least two reviews agreed. Leonard Cohen, Satanist and We're in Love are left untagged because the reviews were thin or disagreed. All other albums' song tags are my own reading. */
const SONGSRC = { m6: 'critics’ reviews' };
const SONGTAGS = {
  m1: {
    'Fourth of July': 'mood:melancholy theme:loss theme:family theme:memory',
    'Death with Dignity': 'mood:melancholy theme:loss theme:family',
    Eugene: 'theme:memory theme:nostalgia mood:warm',
    'Should Have Known Better': 'mood:hopeful theme:loss theme:family',
  },
  m2: {
    'I Know the End': 'mood:eerie mood:tense theme:loss',
    'Moon Song': 'mood:melancholy theme:loss',
    Kyoto: 'theme:family theme:identity',
  },
  m3: {
    'Weird Fishes/Arpeggi': 'mood:eerie style:slow-burn',
    Nude: 'mood:melancholy theme:identity',
    Videotape: 'mood:melancholy theme:loss',
    'Jigsaw Falling into Place': 'mood:tense',
    'House of Cards': 'mood:warm',
  },
  m4: {
    'The Less I Know the Better': 'mood:warm',
    'Let It Happen': 'mood:hopeful theme:identity',
    Eventually: 'mood:melancholy theme:loss',
  },
  m5: {
    Dreams: 'mood:warm mood:melancholy theme:loss',
    "Don't Stop": 'mood:hopeful',
    'Go Your Own Way': 'mood:tense theme:loss',
    Songbird: 'mood:warm mood:hopeful',
    'The Chain': 'mood:tense theme:loss',
  },
  m6: {
    'Without You Without Them': 'mood:warm theme:friendship theme:family theme:memory',
    $20: 'mood:tense',
    "Emily I'm Sorry": 'mood:melancholy',
    'True Blue': 'mood:warm',
    'Cool About It': 'mood:melancholy',
    'Not Strong Enough': 'mood:hopeful',
    'Revolution 0': 'mood:melancholy',
    'Anti-Curse': 'mood:tense',
    'Letter to an Old Poet': 'theme:nostalgia',
  },
  m7: {
    Lover: 'mood:warm',
    'Cornelia Street': 'theme:nostalgia theme:memory mood:melancholy',
    "Soon You'll Get Better": 'mood:melancholy theme:family theme:loss',
    'Paper Rings': 'mood:warm',
    Daylight: 'mood:hopeful mood:warm',
    'The Archer': 'mood:melancholy theme:identity',
  },
  m8: {
    cardigan: 'theme:nostalgia theme:memory mood:melancholy',
    exile: 'mood:melancholy theme:loss',
    'my tears ricochet': 'mood:melancholy mood:eerie theme:loss',
    august: 'theme:nostalgia theme:memory mood:melancholy',
    seven: 'theme:nostalgia theme:coming-of-age mood:warm',
    betty: 'theme:nostalgia mood:hopeful',
    'invisible string': 'mood:warm mood:hopeful theme:memory',
    'this is me trying': 'mood:melancholy theme:identity',
    epiphany: 'mood:eerie theme:loss',
  },
  m9: {
    Ivy: 'theme:nostalgia theme:memory mood:melancholy',
    'Pink + White': 'mood:warm theme:nostalgia',
    'Self Control': 'mood:melancholy theme:loss',
    Nights: 'theme:identity theme:memory',
    Solo: 'mood:melancholy',
    Seigfried: 'mood:melancholy theme:identity',
    'White Ferrari': 'theme:nostalgia theme:memory mood:warm',
    Godspeed: 'mood:hopeful mood:warm theme:family',
    Nikes: 'theme:identity mood:eerie',
  },
  m10: {
    'Skinny Love': 'mood:melancholy theme:loss',
    Flume: 'mood:melancholy theme:memory',
    're: Stacks': 'mood:melancholy mood:hopeful theme:memory',
    'For Emma': 'mood:melancholy theme:loss',
    'The Wolves (Act I and II)': 'mood:tense mood:eerie',
  },
};
const songTags = (id, n) => {
  const t = (TRACKS[id] || [])[n - 1];
  return t && SONGTAGS[id] && SONGTAGS[id][t] ? SONGTAGS[id][t].split(' ') : [];
};
function trackList(c, parts) {
  const T = TRACKS[c.id];
  return `<div role="list">${T.map((t, i) => {
    const n = i + 1,
      p = parts.find((x) => x.track === n),
      has = p && p.rating != null;
    return `<div class="trow" role="listitem"><span class="tnum">${n}</span><span class="ttl"><span>${esc(t)}</span>${
      songTags(c.id, n).length
        ? `<span class="row" style="gap:4px">${songTags(c.id, n)
            .map((g) => `<span class="tag">${tn(g)}</span>`)
            .join('')}</span>`
        : ''
    }${p && p.note ? `<span class="note">“${esc(p.note)}”</span>` : ''}${lyOf(c.id, n) ? `<span class="note">♪ Your favorite lyric: “${esc(lyOf(c.id, n).text)}”</span>` : ''}</span><span class="note">${S.rt && S.rt[c.id + '#' + n] != null ? fmtSong(S.rt[c.id + '#' + n]) : ''}</span><span class="trate">${has ? `<span style="color:var(--star)">★</span> ${p.rating}` : ''}</span><button class="btn sm ${has ? 'ghost' : ''}" data-act="songrate" data-v="${c.id}|${n}" aria-label="${has ? 'Edit rating for' : 'Rate'} ${esc(t)}">${has ? 'Edit' : 'Rate it'}</button></div>`;
  }).join('')}</div>`;
}
const EPT = {
  t2: {
    1: [
      'Chapter One: The Vanishing of Will Byers',
      'Chapter Two: The Weirdo on Maple Street',
      'Chapter Three: Holly, Jolly',
      'Chapter Four: The Body',
      'Chapter Five: The Flea and the Acrobat',
      'Chapter Six: The Monster',
      'Chapter Seven: The Bathtub',
      'Chapter Eight: The Upside Down',
    ],
  },
  t5: {
    1: [
      'Good News About Hell',
      'Half Loop',
      'In Perpetuity',
      'The You You Are',
      'The Grim Barbarity of Optics and Despair',
      'Hide and Seek',
      'Defiant Jazz',
      'What\u2019s for Dinner?',
      'The We We Are',
    ],
  },
  t6: { 1: ['System', 'Hands', 'Brigade', 'Dogs', 'Sheridan', 'Ceres', 'Review', 'Braciole'] },
};
const epName = (id, s, e) => (EPT[id] && EPT[id][s] && EPT[id][s][e - 1]) || '';
const epKnown = (c) => c.type === 'tv' && SEASONS[c.id] && SEASONS[c.id].every((x) => x != null);
const epListed = (c, p) =>
  !!(p.season && p.ep && SEASONS[c.id] && SEASONS[c.id][p.season - 1] >= p.ep);
function epList(c, parts) {
  const id = c.id,
    SE = SEASONS[id],
    r = rec(id),
    n = (r && r.detail && r.detail.eps) || 0;
  let cur = SE.length,
    cum = 0;
  for (let i = 0; i < SE.length; i++) {
    if (n < cum + SE[i]) {
      cur = i + 1;
      break;
    }
    cum += SE[i];
  }
  const sel = Math.min(SE.length, Math.max(1, ui.sel[id] || cur)),
    prev = SE.slice(0, sel - 1).reduce((a, b) => a + b, 0);
  const rows = Array.from({ length: SE[sel - 1] }, (_, i) => {
    const e = i + 1,
      p = parts.find((x) => x.season === sel && x.ep === e),
      has = p && p.rating != null,
      watched = r && (r.status === 'done' || prev + e <= n),
      title =
        (p && p.name && p.name.indexOf(' · ') > -1
          ? p.name.split(' · ').slice(1).join(' · ')
          : '') || epName(id, sel, e);
    return `<div class="trow" role="listitem"><span class="tnum">${e}</span><span class="ttl"><span>${title ? esc(title) : 'Episode ' + e}</span>${title ? `<span class="note">Episode ${e}</span>` : ''}${watched ? '<span class="note">✓ Watched</span>' : ''}${p && p.note ? `<span class="note">“${esc(p.note)}”</span>` : ''}</span><span class="trate">${has ? `<span style="color:var(--star)">★</span> ${p.rating}` : ''}</span><button class="btn sm ${has ? 'ghost' : ''}" data-act="eprow" data-v="${id}|${sel}|${e}" aria-label="${has ? 'Edit rating for' : 'Rate'} season ${sel} episode ${e}">${has ? 'Edit' : 'Rate it'}</button></div>`;
  }).join('');
  return `<label class="inline">Season <select id="ep-season" data-id="${id}" aria-label="Season">${SE.map((q, i) => `<option value="${i + 1}" ${i + 1 === sel ? 'selected' : ''}>Season ${i + 1} (${q} episodes)</option>`).join('')}</select></label><div role="list">${rows}</div>`;
}
/* Episode counts per season, entered by hand for the sample shows. null = count unknown (number box). Newer seasons may be missing. */
const SEASONS = {
  t1: [18],
  t2: [8, 9, 8, 9, 8],
  t3: [6, 6],
  t4: [10],
  t5: [9, 10],
  t6: [8, 10, 10],
  t7: [21, 22, 22, 22, 22, 22, 22],
  t8: [8, 8, 8],
  t9: [10, 10, 10, 10],
  t10: [6],
  t11: [8],
};
/* Standard-edition track lists, entered by hand from memory. Deluxe and bonus tracks are left out, and an edition you own may differ. */
const TRACKS = {
  m1: [
    'Death with Dignity',
    'Should Have Known Better',
    'All of Me Wants All of You',
    'Drawn to the Blood',
    'Eugene',
    'Fourth of July',
    'The Only Thing',
    'Carrie & Lowell',
    'John My Beloved',
    'No Shade in the Shadow of the Cross',
    'Blue Bucket of Gold',
  ],
  m2: [
    'DVD Menu',
    'Garden Song',
    'Kyoto',
    'Punisher',
    'Halloween',
    'Chinese Satellite',
    'Moon Song',
    'Savior Complex',
    'ICU',
    'Graceland Too',
    'I Know the End',
  ],
  m3: [
    '15 Step',
    'Bodysnatchers',
    'Nude',
    'Weird Fishes/Arpeggi',
    'All I Need',
    'Faust Arp',
    'Reckoner',
    'House of Cards',
    'Jigsaw Falling into Place',
    'Videotape',
  ],
  m4: [
    'Let It Happen',
    'Nangs',
    'The Moment',
    "Yes I'm Changing",
    'Eventually',
    'Gossip',
    'The Less I Know the Better',
    'Past Life',
    'Disciples',
    "'Cause I'm a Man",
    'Reality in Motion',
    'Love/Paranoia',
    'New Person, Same Old Mistakes',
  ],
  m5: [
    'Second Hand News',
    'Dreams',
    'Never Going Back Again',
    "Don't Stop",
    'Go Your Own Way',
    'Songbird',
    'The Chain',
    'You Make Loving Fun',
    "I Don't Want to Know",
    'Oh Daddy',
    'Gold Dust Woman',
  ],
  m6: [
    'Without You Without Them',
    '$20',
    "Emily I'm Sorry",
    'True Blue',
    'Cool About It',
    'Not Strong Enough',
    'Revolution 0',
    'Leonard Cohen',
    'Satanist',
    "We're in Love",
    'Anti-Curse',
    'Letter to an Old Poet',
  ],
  m7: [
    'I Forgot That You Existed',
    'Cruel Summer',
    'Lover',
    'The Man',
    'The Archer',
    'I Think He Knows',
    'Miss Americana & the Heartbreak Prince',
    'Paper Rings',
    'Cornelia Street',
    'Death by a Thousand Cuts',
    'London Boy',
    "Soon You'll Get Better",
    'False God',
    'You Need to Calm Down',
    'Afterglow',
    'ME!',
    "It's Nice to Have a Friend",
    'Daylight',
  ],
  m8: [
    'the 1',
    'cardigan',
    'the last great american dynasty',
    'exile',
    'my tears ricochet',
    'mirrorball',
    'seven',
    'august',
    'this is me trying',
    'illicit affairs',
    'invisible string',
    'mad woman',
    'epiphany',
    'betty',
    'peace',
    'hoax',
  ],
  m9: [
    'Nikes',
    'Ivy',
    'Pink + White',
    'Be Yourself',
    'Solo',
    'Skyline To',
    'Self Control',
    'Good Guy',
    'Nights',
    'Solo (Reprise)',
    'Pretty Sweet',
    'Facebook Story',
    'Close to You',
    'White Ferrari',
    'Seigfried',
    'Godspeed',
    'Futura Free',
  ],
  m10: [
    'Flume',
    'Lump Sum',
    'Skinny Love',
    'The Wolves (Act I and II)',
    'Blindsided',
    'Creature Fear',
    'Team',
    'For Emma',
    're: Stacks',
  ],
};
const epLabel = (id, n) => {
  const SE = SEASONS[id];
  if (!SE || SE.some((x) => x == null)) return 'Episode ' + n;
  let rem = n;
  for (let i = 0; i < SE.length; i++) {
    if (rem <= SE[i]) return 'S' + (i + 1) + ' E' + rem;
    rem -= SE[i];
  }
  return 'Episode ' + n;
};
const epOpts = (id, sn) => {
  const SE = SEASONS[id] || [],
    cnt = SE[sn - 1];
  const done = new Set((S.parts[id] || []).filter((p) => p.season === sn).map((p) => p.ep));
  if (cnt == null) return '';
  return Array.from(
    { length: cnt },
    (_, i) => `<option value="${i + 1}">${done.has(i + 1) ? '✓ ' : ''}Episode ${i + 1}</option>`,
  ).join('');
};
const PARTWORD = {
  tv: ['Episodes', 'episode'],
  pod: ['Episodes', 'episode'],
  music: ['Songs', 'song'],
};
function partFields(c) {
  const id = c.id,
    SE = SEASONS[id];
  if (c.type === 'tv' && SE) {
    const unk = SE[0] == null;
    return `<label>Season<select id="p-season">${SE.map((n, i) => `<option value="${i + 1}">Season ${i + 1}</option>`).join('')}<option value="0">Other…</option></select></label>
 <label id="w-ep">Episode ${unk ? '<input id="p-ep" type="number" min="1" max="99" placeholder="number">' : `<select id="p-ep">${epOpts(id, 1)}</select>`}</label>
 <label id="w-other" hidden>Season and episode numbers<span class="row"><input id="p-sn" type="number" min="1" placeholder="season" style="width:90px"><input id="p-en" type="number" min="1" placeholder="episode" style="width:90px"></span></label>
 <label class="full">Episode title (optional)<input id="p-name" maxlength="80"></label><p class="note full">Episode counts for these sample shows were entered by hand and may be missing newer seasons (use Other). A real build would pull seasons and episode titles from a metadata service such as TMDB.</p>`;
  }
  if (c.type === 'tv')
    return `<label>Season number<input id="p-sn" type="number" min="1"></label><label>Episode number<input id="p-en" type="number" min="1"></label><label class="full">Episode title (optional)<input id="p-name" maxlength="80"></label>`;
  if (c.type === 'pod')
    return `<label>Episode number (optional)<input id="p-en" type="number" min="1"></label><label class="full">Episode title<input id="p-name" maxlength="80" placeholder="type the episode title"></label>`;
  return `<label class="full">Song name<input id="p-name" maxlength="80" placeholder="for example: cardigan"></label>`;
}
/* RT0 = run times typed in by hand from a source I read. Everything else is blank until the user enters it. */
const RT0 = { t7: { m: 43, src: 'TheTVDB lists an average of 43 minutes per episode' } };
const rtOf = (id) => (S.rt && S.rt[id] != null ? S.rt[id] : RT0[id] ? RT0[id].m : null);
const albumLen = (id) => {
  if (S.rt && S.rt[id] != null) return { m: S.rt[id], from: 'you' };
  const T = TRACKS[id];
  if (T && T.every((_, i) => S.rt && S.rt[id + '#' + (i + 1)] != null))
    return { m: T.reduce((a, _, i) => a + S.rt[id + '#' + (i + 1)], 0), from: 'songs' };
  return null;
};
const seasonsOf = (id) => {
  const SE = SEASONS[id];
  return SE && SE.every((x) => x != null) ? SE : null;
};
const SER_DEFS = [
  {
    k: 'f-hp',
    type: 'film',
    n: 'Harry Potter',
    items: [
      ["Harry Potter and the Sorcerer's Stone", 2001],
      ['Harry Potter and the Chamber of Secrets', 2002],
      ['Harry Potter and the Prisoner of Azkaban', 2004],
      ['Harry Potter and the Goblet of Fire', 2005],
      ['Harry Potter and the Order of the Phoenix', 2007],
      ['Harry Potter and the Half-Blood Prince', 2009],
      ['Harry Potter and the Deathly Hallows: Part 1', 2010],
      ['Harry Potter and the Deathly Hallows: Part 2', 2011],
    ],
  },
  {
    k: 'f-lotr',
    type: 'film',
    n: 'The Lord of the Rings',
    items: [
      ['The Lord of the Rings: The Fellowship of the Ring', 2001],
      ['The Lord of the Rings: The Two Towers', 2002],
      ['The Lord of the Rings: The Return of the King', 2003],
    ],
  },
  {
    k: 'f-hg',
    type: 'film',
    n: 'The Hunger Games',
    items: [
      ['The Hunger Games', 2012],
      ['The Hunger Games: Catching Fire', 2013],
      ['The Hunger Games: Mockingjay - Part 1', 2014],
      ['The Hunger Games: Mockingjay - Part 2', 2015],
    ],
  },
  {
    k: 'f-pj',
    type: 'film',
    n: 'Percy Jackson',
    items: [
      ['Percy Jackson & the Olympians: The Lightning Thief', 2010],
      ['Percy Jackson: Sea of Monsters', 2013],
    ],
  },
  {
    k: 'f-en',
    type: 'film',
    n: 'Enola Holmes',
    items: [
      ['Enola Holmes', 2020],
      ['Enola Holmes 2', 2022],
      ['Enola Holmes 3', null],
    ],
  },
  {
    k: 'f-kb',
    type: 'film',
    n: 'The Kissing Booth',
    items: [
      ['The Kissing Booth', 2018],
      ['The Kissing Booth 2', 2020],
      ['The Kissing Booth 3', 2021],
    ],
  },
  {
    k: 'b-hp',
    type: 'book',
    n: 'Harry Potter',
    by: 'J.K. Rowling',
    items: [
      ["Harry Potter and the Sorcerer's Stone", 1997],
      ['Harry Potter and the Chamber of Secrets', 1998],
      ['Harry Potter and the Prisoner of Azkaban', 1999],
      ['Harry Potter and the Goblet of Fire', 2000],
      ['Harry Potter and the Order of the Phoenix', 2003],
      ['Harry Potter and the Half-Blood Prince', 2005],
      ['Harry Potter and the Deathly Hallows', 2007],
    ],
  },
  {
    k: 'b-lotr',
    type: 'book',
    n: 'The Lord of the Rings',
    by: 'J.R.R. Tolkien',
    items: [
      ['The Fellowship of the Ring', 1954],
      ['The Two Towers', 1954],
      ['The Return of the King', 1955],
    ],
  },
  {
    k: 'b-hg',
    type: 'book',
    n: 'The Hunger Games',
    by: 'Suzanne Collins',
    items: [
      ['The Hunger Games', 2008],
      ['Catching Fire', 2009],
      ['Mockingjay', 2010],
    ],
  },
  {
    k: 'b-pj',
    type: 'book',
    n: 'Percy Jackson & the Olympians',
    by: 'Rick Riordan',
    items: [
      ['The Lightning Thief', 2005],
      ['The Sea of Monsters', 2006],
      ["The Titan's Curse", 2007],
      ['The Battle of the Labyrinth', 2008],
      ['The Last Olympian', 2009],
    ],
  },
];
const serNorm = (t) =>
  String(t)
    .toLowerCase()
    .replace(/\(\d{4}\)/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/^the /, '')
    .trim();
const serFind = (type, t) => {
  const n = serNorm(t);
  const c = CATALOG.find((c) => c.type === type && serNorm(c.title) === n);
  return c ? c.id : null;
};
const serRes = (x) => x.items.map(([t, y]) => ({ t, y, id: serFind(x.type, t) }));
function serEnsure(x) {
  const ids = x.items.map(
    ([t, y]) => serFind(x.type, t) || addExtra(x.type, t, x.by || '', y || '').id,
  );
  save();
  return ids;
}
const serOf = (type) => SER_DEFS.filter((x) => x.type === type);
