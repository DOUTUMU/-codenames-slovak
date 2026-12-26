// Words from our first six boards, Christmas 2026: slovak|english|note
export default `MÚKA|flour|
KAPUSTA|cabbage|
SPRCHA|shower|
HUBA|mushroom|Also fungus, and slang for mouth
TELEVÍZIA|television|
TORTA|cake|A layered or birthday-style cake
KLAVÍR|piano|
LONDÝN|London|
FLAUTA|flute|
KABÁT|coat|
ŽELEZO|iron|The metal, not the clothes iron
SALÁMA|salami|
HOLANĎAN|Dutchman|
MORE|sea|
TUČNIAK|penguin|
KURA|hen|
MRAKODRAP|skyscraper|
KORENIE|spice|
ŠAMPÓN|shampoo|
GRÉCKO|Greece|
JESEŇ|autumn|
JEDNOROŽEC|unicorn|
BIOLÓG|biologist|
PERINA|duvet|
JAR|spring|The season, not a coil or water source
PAPUČA|slipper|
NOS|nose|
OKULIARE|glasses|Eyewear, not drinking glasses
ÁZIA|Asia|
ZUB|tooth|
ÚRAD|office|A government office, not a room you work in
VLNA|wave / wool|
KOŠEĽA|shirt|
PAS|passport|
BUDÍK|alarm clock|
SLON|elephant|
KAPITÁNKA|captain (f)|
BRATISLAVA|Bratislava|
BICYKEL|bicycle|
PRÁCA|work|
PEC|oven|Also a furnace or traditional stove
MAČKA|cat|
VODA|water|
HRAČKA|toy|
VESMÍR|space|The universe, not a gap
SLIVKA|plum|
BALET|ballet|
LAMPA|lamp|
VIEDEŇ|Vienna|
BANKA|bank|Only the money kind, not a riverbank
PRINCEZNÁ|princess|
UCHO|ear|Also a mug handle or the eye of a needle
NOHAVICE|trousers|
STANICA|station|
PRASA|pig|
KYTICA|bouquet|
LETO|summer|
PÓL|pole|North or South, not a stick
LÁSKA|love|
KAČKA|duck|
HRA|game|Also a theatre play
AUTO|car|
MARS|Mars|
NARODENINY|birthday|
JASKYŇA|cave|
LÚKA|meadow|
SOĽ|salt|
DÁŽĎ|rain|
KRESLO|armchair|
VALEC|cylinder|Also a roller or steamroller
YETTI|yeti|
KAKTUS|cactus|
OHEŇ|fire|
KOSTOL|church|
EGYPŤAN|Egyptian|
VODIČ|driver|Also an electrical conductor
MÄSO|meat|
SNEH|snow|
PRACH|dust|Also powder, including gunpowder
VIERA|faith|Also a woman's name
VÁHA|scale / weight|For weighing, not fish scales or music
CUKOR|sugar|
KRUH|circle|
FĽAŠA|bottle|
NÔŽ|knife|
ZÁKUSOK|dessert / pastry|
KAMEŇ|stone|
TRÁVA|grass|
ŠPAGETA|spaghetti|
KORUNA|crown|Also a currency and the top of a tree
LOCHNESKA|Loch Ness monster|
DIAMANT|diamond|
FILOZOF|philosopher|
NOHA|leg|Also covers the foot
BERLÍN|Berlin|
DOKTORKA|doctor (f)|
CERUZKA|pencil|
DRAK|dragon|
LYŽICA|spoon|
JAZERO|lake|
UČITEĽKA|teacher (f)|
LUPIČ|robber|
ŽRALOK|shark|
BRUCHO|belly|
PEKING|Beijing|
KLOKAN|kangaroo|
GITARA|guitar|
KLIEŠTE|pliers|
JAŠTERICA|lizard|
VENTIL|valve|
ROBOT|robot|
LOKOMOTÍVA|locomotive|
DEDINA|village|
ČECH|Czech|The person
BANÁN|banana|
UPÍR|vampire|
KÔSTKA|fruit stone / small bone|
ŠKRIATOK|goblin / elf|A small folklore creature
VLAJKA|flag|
TALIANSKO|Italy|
PANNA|virgin / Virgo|
SKRUTKA|screw|
ĽAD|ice|
MRKVA|carrot|
SPEVÁK|singer|
DUCH|ghost / spirit|
STRIEBRO|silver|
PARNÍK|steamboat|
SVADBA|wedding|
STRELEC|shooter|Also Sagittarius and the bishop in chess
KINO|cinema|
KAMIÓN|truck|
SYR|cheese|
KRÍŽ|cross|
DOSKA|board / plank|
POLIEVKA|soup|
PÍLA|saw|Also a sawmill
POHREB|funeral|
KĽÚČ|key|Also a wrench or a musical clef
GUĽA|sphere|A solid ball, like a cannonball
LOPTA|ball|One you play with
MESTO|city|
KLOBÚK|hat|
CHLIEB|bread|
VLKOLAK|werewolf|
SOCHA|statue|
SMRŤ|death|
KRÁĽ|king|`.split('\n').map((l) => { const [sk, en, note] = l.split('|'); return { sk, en, note } })
