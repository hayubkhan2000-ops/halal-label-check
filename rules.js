// What each school says about each kind of ingredient. Every line links to the page it was taken from.
export const SCHOOLS = [
  ['hanafi', 'Hanafi'], ['maliki', 'Maliki'], ['shafii', "Shafi'i"], ['hanbali', 'Hanbali'], ['jafari', "Ja'fari (Shia)"], ['salafi', 'Salafi / Ahl-e-Hadith'], ['cert', 'Halal certifiers'],
];
// status -> [rank, label]
export const STATUS = { halal: [0, 'Halal'], usually: [1, 'Usually allowed'], disliked: [3, 'Disliked'], check: [4, 'Depends'], differ: [4, 'Scholars differ'], cert: [5, 'Needs halal proof'], haram: [6, 'Haram'] };

export const SRC = {
  q53: ["Qur'an 5:3", 'https://quran.com/5/3'], q590: ["Qur'an 5:90", 'https://quran.com/5/90'],
  iifa: ['International Islamic Fiqh Academy, Resolution 210', 'https://iifa-aifi.org/en/33099.html'],
  vin_h: ['SeekersGuidance (Hanafi): white wine vinegar', 'https://seekersguidance.org/uncategorized/white-wine-vinegar-permissible-or-not/'],
  vin_4: ['Darul Ifta Birmingham: vinegar in the four schools', 'https://islamqa.org/hanafi/daruliftaa-birmingham/88217/'],
  vin_iq: ['IslamQA.info 2283: wine vinegar', 'https://islamqa.info/en/answers/2283/is-wine-vinegar-halal'],
  vin_io: ['IslamOnline: wine vinegar', 'https://fiqh.islamonline.net/en/wine-vinegar-halal-or-not'],
  vin_my: ['University of Malaya: wine vinegar fatwas in Malaysia and Indonesia', 'https://fiqh.um.edu.my/article/download/4269/2113'],
  sis_vin: ['Sistani: eating and drinking', 'https://www.sistani.org/english/qa/15359/'],
  ren_iq: ['IslamQA.info 2841: animal rennet', 'https://islamqa.info/en/answers/2841/is-animal-rennet-halal'],
  ren_h: ['Fatwa.ca (Hanafi): rennet and cheese', 'https://islamqa.org/hanafi/fatwa-ca/121507/'],
  sis_ch: ['Sistani: cheese', 'https://sistani.org/english/qa/15471'],
  sis_gel: ['Sistani: gelatine', 'https://www.sistani.org/english/qa/01201/'], sis_gel_ar: ['Sistani: gelatine (Arabic)', 'https://www.sistani.org/arabic/qa/02067/'],
  gel_h: ['Darul Ifta Azaadville (Hanafi): gelatine', 'https://islamqa.org/hanafi/darulifta-azaadville/164879/ruling-of-gelatin/'],
  gel_h2: ['Darul Iftaa Chicago (Hanafi): gelatine capsules', 'https://islamqa.org/?p=271054'],
  gel_s: ["SeekersGuidance (Shafi'i): pork gelatine", 'https://seekersguidance.org/answers/shafii-fiqh/gelatin-derived-pork-permissible-consume/'],
  gel_iq: ['IslamQA.info 219137: gelatine', 'https://islamqa.info/en/answers/219137/the-basic-principle-concerning-things-is-that-they-are-permissible'],
  gel_ist: ['Universiti Malaysia Pahang: transformation in the four schools', 'https://journal.ump.edu.my/ijhtc/article/download/9353/2817/34808'],
  gel_my: ['Malaysian Journal of Syariah and Law: gelatine', 'https://mjsl.usim.edu.my/index.php/jurnalmjsl/article/download/344/284'],
  alc_h: ['Mufti Online (Hanafi): vanilla essence with ethanol', 'https://islamqa.org/hanafi/muftionline/90352/vanilla-essence-containing-ethanol/'],
  alc_my: ['Mufti of Federal Territory, Malaysia: colouring with alcohol', 'https://muftiwp.gov.my/en/artikel/irsyad-fatwa/irsyad-fatwa-umum-cat/3097-irsyad-al-fatwa-series-290-the-ruling-of-food-coloring-containing-20-alcohol'],
  muis: ['MUIS Singapore: ethanol in flavourings', 'https://www.muis.gov.sg/officeofthemufti/Fatwa/English-Ethanol'],
  mui: ['MUI Indonesia: ethanol levels', 'https://halalmui.org/understand-fatwa-mui-about-ethanol-levels-in-food-and-beverage-products/'],
  sis_alc: ['Sistani: alcohol', 'https://sistani.org/english/qa/15614'], sis_beer: ['Sistani: alcohol-free beer', 'https://www.sistani.org/english/qa/01123/'],
  sis_eat: ['Sistani, Islamic Laws: what may be eaten', 'https://sistani.org/english/book/48/8227'],
  e471_h: ['Darul Ifta Birmingham (Hanafi): E471', 'https://islamqa.org/hanafi/daruliftaa-birmingham/19651/e471-2/'],
  e471: ['About Islam: E471 and E481', 'https://aboutislam.net/counseling/ask-the-scholar/food-slaughter/are-e-codes-like-e471-and-e481-halal-or-haram/'],
  e471_c: ['American Halal Foundation: mono- and diglycerides', 'https://halalfoundation.org/are-mono-diglycerides-halal/'],
  cys_iq: ['IslamQA.info 248124: E920 and E-numbers', 'https://islamqa.info/en/248124'], enum_h: ['Ask Imam (Hanafi): additives to check, citing SANHA', 'https://islamqa.org/hanafi/askimam/19202/i-got-a-list-of-ingredients-in-ready-food-saying-haraam-i-want-to-be-sure-are-they-really-haraam-or-not-is-there-any-more-ingredients-that-haraam-in-the-food-of-western-contries/'],
  e_list: ['Muslim Food Guide E-number list', 'https://islamqa.org/hanafi/muftisays/9412/can-you-provide-a-list-of-halal-doubtful-and-haram-e-codes-for-food-ingredients/'],
  car_4: ['Darul Ifta Birmingham: carmine in the four schools', 'https://islamqa.org/hanafi/daruliftaa-birmingham/244749/what-is-the-ruling-of-carmine-cochineal-insects/'],
  car_mui: ['LPPOM MUI: colouring from insects', 'https://halalmui.org/en/law-dye-food-from-insects/'],
  car_br: ['UIN Sunan Kalijaga: carmine fatwas of Indonesia and Brunei', 'https://digilib.uin-suka.ac.id/id/eprint/68760/'],
  she_h: ['Mufti Online (Hanafi): shellac', 'http://muftionline.co.za/node/2241'], she_c: ['Halal Expo blog: shellac', 'https://99-halalexpo.vercel.app/blog/is-shellac-halal'],
  meat_h: ['Qibla.com (Hanafi): supermarket meat', 'https://islamqa.org/hanafi/qibla-hanafi/35702/supermarket-meat-is-not-halal-a-comprehensive-fatwa-on-a-very-common-and-serious-question/'],
  meat_s: ["Qibla.com (Shafi'i): meat in the West", 'https://islamqa.org/shafii/qibla-shafii/34063/shafii-position-on-meat-of-people-of-the-book-ahl-al-kitab-in-the-west/'],
  meat_iw: ['IslamWeb 425902: meat in non-Muslim countries', 'https://islamweb.net/en/printfatwa.php?id=425902'], meat_ai: ['About Islam: meat of the People of the Book', 'https://aboutislam.net/?p=5810'],
  sis_meat: ['Sistani: meat', 'https://www.sistani.org/english/qa/14816/'], meat_c: ['Food fraud and halal meat (Springer)', 'https://link.springer.com/content/pdf/10.1007/s41055-017-0009-1.pdf'],
  sea_4: ['Albalagh: sea food in the four schools', 'https://islamqa.org/hanafi/albalagh/22478/sea-food-in-the-four-madhahib/'], shr_h: ['SeekersGuidance (Hanafi): shrimp', 'https://seekersguidance.org/uncategorized/how-does-the-hanafi-school-classify-shrimp-and-other-seafood/'],
  sis_fish: ['Sistani: fish', 'https://www.sistani.org/english/qa/15375/'], sis_shr: ['Sistani: sea animals and shrimp', 'https://sistani.org/english/qa/25311'], sea_c: ['Islamic Services of America: shellfish', 'https://www.isahalal.com/news-events/blog/halal-seafood-can-muslims-eat-shrimp-and-other-shellfish'],
  snail_iq: ['IslamQA.info 114855: snails', 'https://islamqa.info/en/answers/114855/are-snails-halal'], snail_s: ["SeekersGuidance (Shafi'i): snails and frogs", 'https://seekersguidance.org/answers/halal-and-haram/can-we-eat-snails/'],
  frog: ["Egypt's Dar al-Ifta: frogs", 'https://dar-alifta.org/en/fatwa/details/9399/is-it-permissible-to-catch-slaughter-and-export-frogs-to-lands-where-they-are-e'], wiki_f: ['Wikipedia: comparison table by school', 'https://en.wikipedia.org/wiki/List_of_halal_fish'], imamus: ['I.M.A.M.: sea animals (Sistani)', 'https://imam-us.org/is-lobster-halal'],
  an_h: ['SeekersGuidance (Hanafi): halal and haram animals', 'https://seekersguidance.org/answers/hanafi-fiqh/what-animals-are-halal-and-haram-to-eat-in-the-hanafi-school/'], horse: ['Mufti of Federal Territory, Malaysia: horse meat', 'https://www.muftiwp.gov.my/en/artikel/al-kafi-li-al-fatawi/4469-al-kafi-1711-the-ruling-of-eating-horse-meat'], horse_iq: ['IslamQA.info 70320: horse meat', 'https://islamqa.info/en/ref/70320'], donkey: ['Tohed: hadith on donkey and horse meat (Bukhari 4219)', 'https://en.tohed.com/threads/shar%CA%BFi-ruling-on-eating-horse-meat-and-the-jall%C4%81lah-animal.7370'],
  horse_a: ['Tohed: horse meat by school', 'https://en.tohed.com/shari-ruling-on-eating-horse-meat-and-the-jallalah-animal/'],
  shia_an: ['WikiShia: animals that may not be eaten', 'https://en.wikishia.net/view/Religiously_non-Edible_Animals'], insect_io: ['IslamOnline: carmine and insects', 'https://fiqh.islamonline.net/en/carmine-and-e120-for-muslim-consumers/'],
  nut_h: ['SeekersGuidance (Hanafi): nutmeg', 'https://seekersguidance.org/uncategorized/using-nutmeg-in-food-or-medicine/'], nut_s: ["Dar al-Ifta Jordan (Shafi'i): nutmeg", 'https://islamqa.org/shafii/darul-iftaa-jordan/227857/a-small-amount-of-nutmeg-is-permissible-but-a-large-amount-is-prohibited/'], nut_iq: ['IslamQA.info 39408: nutmeg', 'https://islamqa.info/en/answers/39408'], nut_io: ['IslamOnline: nutmeg', 'https://fiqh.islamonline.net/en/islamic-verdict-on-the-use-of-nutmeg/'],
  enz: ['Al-Islam.org: rennet and pepsin sources', 'https://al-islam.org/node/12256'],
};

const all = (s, t, src) => Object.fromEntries(SCHOOLS.map(([k]) => [k, [s, t, src]]));
const NONE = 'No ruling from this school in my list yet.';
export const RULES = {
  pork: { title: 'Pork or something made from pork', absolute: true, why: 'Pork is forbidden in every school, and this app counts every pork derivative as haram.', by: { ...all('haram', "Forbidden by the Qur'an.", ['q53']), shafii: ['haram', 'Forbidden. Turning pork into gelatine does not make it lawful.', ['q53', 'gel_s']], cert: ['haram', 'Never certified. The Fiqh Academy also bans foods with pork fat and pork rennet.', ['iifa']] } },
  drink: { title: 'Alcoholic drink used as an ingredient', absolute: true, why: 'Wine, beer, rum and other alcoholic drinks are haram as ingredients, even when cooked or in small amounts.', by: { ...all('haram', 'Intoxicating drinks are forbidden. The Fiqh Academy also rejects foods with even a little wine.', ['q590', 'iifa']), jafari: ['haram', 'Drinking alcohol is unlawful, and the small-amount allowance does not cover wine.', ['sis_eat', 'sis_alc']] } },
  blood: { title: 'Blood', absolute: true, why: 'Flowing blood is forbidden in every school.', by: { ...all('haram', "Forbidden by the Qur'an.", ['q53']), jafari: ['haram', 'Blood is among the parts that must not be eaten.', ['sis_eat']] } },
  maybe: { title: 'Possible misreading', why: 'This word is one letter away from something serious. Check it on the pack.', by: all('check', 'Check the word on the pack first.', []) },
  beer_na: { title: 'Alcohol-free beer or wine', why: 'Drinks like these can keep a trace of alcohol, and some scholars reject them by name.', by: { ...all('check', NONE + ' Check the alcohol percentage.', []), jafari: ['haram', 'Not allowed if it counts as beer, even with the alcohol removed.', ['sis_beer']] } },
  drinkflavour: { title: 'Flavouring named after an alcoholic drink', why: 'It may be synthetic, or it may contain the real drink. The label does not say.', by: { ...all('check', 'Fine only if no real drink was used. Ask the maker.', ['iifa']), cert: ['check', 'Alcohol in a flavouring must not come from liquor.', ['muis']] } },
  porkflavour: { title: 'Pork or bacon flavouring', why: 'It may be synthetic, or it may contain real pork. Avoid it unless the pack is marked vegetarian.', by: all('check', 'Haram if any real pork was used.', ['q53']) },
  winegrape: { title: 'Named after a wine or a wine grape', why: 'It may be the wine itself, or just the grape, its juice or its vinegar.', by: all('check', 'Haram if it is wine. Fine if it is the grape or grape juice.', ['q590']) },
  ethanol: { title: 'Alcohol (ethanol) that is not a drink', why: 'Pure alcohol is used in cakes and to carry flavours. The ruling turns on where it came from and how much is left.', by: {
    hanafi: ['usually', 'Allowed in small, non-intoxicating amounts when it is not made from grapes or dates. Leaving it is more cautious.', ['alc_h']],
    maliki: ['check', 'No Maliki source in my list. The Fiqh Academy tolerates it as a minor solvent that evaporates, never wine.', ['iifa']],
    shafii: ['check', 'Malaysia allows up to 0.5% in the final food if the alcohol was not made as liquor.', ['alc_my']],
    hanbali: ['check', 'No Hanbali source in my list. The Fiqh Academy tolerates it as a minor solvent that evaporates, never wine.', ['iifa']],
    jafari: ['usually', 'Allowed when the amount is very small, for example 2%.', ['sis_alc']],
    salafi: ['check', 'No specific source in my list. The Fiqh Academy tolerates it as a minor solvent that evaporates, never wine.', ['iifa']],
    cert: ['check', 'Limits apply. Singapore: 0.5% in the flavouring and 0.1% in the food. Indonesia: under 0.5% in drinks. Never from liquor.', ['muis', 'mui']] } },
  winevinegar: { title: 'Vinegar made from wine', why: 'Wine that has become vinegar no longer intoxicates. The schools differ on vinegar that was made on purpose.', by: {
    hanafi: ['halal', 'Allowed, whether it turned by itself or was made on purpose.', ['vin_h']],
    maliki: ['usually', 'Allowed once it is vinegar, though some Malikis object when it was made on purpose.', ['vin_4', 'vin_iq']],
    shafii: ['check', 'Allowed if it turned by itself. Not allowed if something was added to turn it.', ['vin_4', 'vin_iq']],
    hanbali: ['differ', 'Not allowed when made on purpose, in two of these sources. IslamOnline reports a more permissive view.', ['vin_4', 'vin_iq', 'vin_io']],
    jafari: ['halal', 'Allowed when people would call the product vinegar.', ['sis_vin']],
    salafi: ['check', 'Fine to buy, unless you know it was made on purpose from wine.', ['vin_iq']],
    cert: ['differ', 'Malaysia accepts it only if it turned naturally. Indonesia accepts both kinds.', ['vin_my']] } },
  vinegar: { title: 'Vinegar', soft: true, why: 'Vinegar is praised in the hadith. The stricter view on wine vinegar can reach spirit, cider and malt vinegar too.', by: { ...all('usually', 'Vinegar is lawful food. The debate is about vinegar made on purpose from an alcoholic drink.', ['vin_iq']), hanafi: ['halal', 'Allowed, however it was made.', ['vin_h']], jafari: ['halal', 'Allowed when people would call it vinegar.', ['sis_vin']] } },
  gelatin: { title: 'Gelatine or collagen, animal not named', why: 'Gelatine usually comes from pork or beef skin and bones. The label does not say which.', by: {
    hanafi: ['check', 'Haram from pork. From cattle it needs Islamic slaughter, with an exception some make for bones.', ['gel_h', 'gel_h2']],
    maliki: ['differ', 'Maliki scholars are more open to full transformation. Whether gelatine reaches that point is disputed.', ['gel_ist']],
    shafii: ['check', 'Processing does not change its ruling, so the animal must be halal and slaughtered Islamically.', ['gel_s']],
    hanbali: ['check', 'Haram if it comes from pork or another haram source.', ['gel_iq']],
    jafari: ['check', 'Not allowed from an animal without proven Islamic slaughter. Allowed if you cannot tell whether it is animal or plant, or if it was chemically changed.', ['sis_gel', 'sis_gel_ar']],
    salafi: ['check', "Saudi Arabia's Standing Committee rules it haram when it comes from pork or another haram source.", ['gel_iq']],
    cert: ['check', 'Pork gelatine is refused. Beef gelatine needs Islamic slaughter.', ['gel_my']] } },
  gelatin_halalspecies: { title: 'Beef or poultry gelatine', why: 'The animal is halal, but the label does not show how it was slaughtered.', by: {
    hanafi: ['cert', 'Needs Islamic slaughter. Some allow gelatine made only from bones.', ['gel_h2']],
    maliki: ['differ', 'Maliki scholars are more open to full transformation. Whether gelatine reaches that point is disputed.', ['gel_ist']],
    shafii: ['cert', 'Processing does not change its ruling, so Islamic slaughter is needed.', ['gel_s']],
    hanbali: ['cert', 'Follows the ruling of the animal it came from.', ['gel_iq']],
    jafari: ['cert', 'Not allowed without proven Islamic slaughter, bones included, as a precaution.', ['sis_gel_ar']],
    salafi: ['cert', 'Follows the ruling of the animal it came from.', ['gel_iq']],
    cert: ['cert', 'Beef gelatine is doubtful until the slaughter is certified.', ['gel_my']] } },
  rennet: { title: 'Rennet, source not named', why: 'Rennet comes from calf stomachs or from microbes. Microbial rennet is fine in every school.', by: {
    hanafi: ['usually', 'Calf rennet is allowed even without Islamic slaughter. Pig rennet is not.', ['ren_h', 'ren_iq']],
    maliki: ['check', 'Impure if the calf was not slaughtered Islamically.', ['ren_iq']], shafii: ['check', 'Impure if the calf was not slaughtered Islamically.', ['ren_iq']],
    hanbali: ['differ', 'Two opinions are reported from Imam Ahmad.', ['ren_iq']], jafari: ['halal', 'Allowed, even from an animal not known to be slaughtered Islamically.', ['sis_ch']],
    salafi: ['usually', 'Ibn Taymiyyah judged it pure.', ['ren_iq']], cert: ['check', 'Most Fiqh Academy members reject it without Islamic slaughter. Microbial or engineered rennet passes.', ['iifa']] } },
  cheese: { title: 'Cheese or whey, rennet not named', why: 'Whey and cheese are set with rennet, and the label rarely says which kind.', by: {
    hanafi: ['usually', 'Allowed, unless pig rennet was used.', ['ren_h', 'ren_iq']], maliki: ['check', 'Fine with microbial rennet, or calf rennet from Islamic slaughter.', ['ren_iq']], shafii: ['check', 'Fine with microbial rennet, or calf rennet from Islamic slaughter.', ['ren_iq']],
    hanbali: ['differ', 'Two opinions are reported from Imam Ahmad.', ['ren_iq']], jafari: ['halal', 'Allowed, including imported cheese.', ['sis_ch']], salafi: ['usually', 'Ibn Taymiyyah judged it lawful.', ['ren_iq']], cert: ['check', 'The rennet source must be shown.', ['iifa']] } },
  enzyme: { title: 'Enzyme, source not named', why: 'Most food enzymes are microbial, but pepsin and lipase can come from pigs or calves.', by: { ...all('check', 'Fine if microbial. Haram if it comes from a pig.', ['enz', 'iifa']), jafari: ['usually', 'Allowed unless you know it contains something forbidden.', ['sis_vin']] } },
  additive: { title: 'Additive that can be plant or animal', why: 'Additives such as E471 are made from fat, usually plant oil but sometimes animal fat. A vegetarian mark settles it.', by: {
    ...all('check', 'Fine from plants. Haram from pork. Avoid it if you cannot find out.', ['e471']), hanafi: ['check', 'Fine from plants. Avoid it if the source is in doubt.', ['e471_h']],
    jafari: ['usually', 'Allowed unless you know it contains something forbidden.', ['sis_vin']], salafi: ['differ', 'IslamQA accepts additives that were fully transformed. Others ask you to check the source.', ['cys_iq', 'e471']], cert: ['check', 'Accepted only when shown to be plant, synthetic or halal.', ['e471_c']] } },
  bone: { title: 'Bone phosphate (E542)', why: 'It is extracted from animal bones, and the label does not name the animal.', by: { ...all('check', 'Depends on the animal and how it was slaughtered.', ['e_list']) } },
  cysteine: { title: 'L-cysteine (E920)', why: 'This dough improver can be made from feathers, hair, pig bristle or by fermentation.', by: { ...all('check', NONE + ' Ask the maker for the source.', []), hanafi: ['check', 'On the list of additives to check, taken from the South African certifier SANHA.', ['enum_h']], jafari: ['usually', 'Allowed unless you know it contains something forbidden.', ['sis_vin']], salafi: ['usually', 'IslamQA allows it whatever the source, because it is fully transformed.', ['cys_iq']] } },
  carmine: { title: 'Carmine, a red colour from insects (E120)', why: 'It is made from crushed cochineal insects.', by: {
    hanafi: ['haram', 'Insects may not be eaten, and this colour is made from them.', ['car_4']], maliki: ['differ', 'One fatwa says carmine fails the Maliki condition for eating insects. Indonesia’s council cites Malik as allowing it.', ['car_4', 'car_mui']],
    shafii: ['haram', 'Insects may not be eaten.', ['car_4']], hanbali: ['haram', 'Insects may not be eaten.', ['car_4']], jafari: ['check', 'Insects may not be eaten. My list has no ruling on the colour itself.', ['sis_eat', 'shia_an']],
    salafi: ['check', 'Most scholars forbid insects other than locusts. My list has no specific ruling on the colour.', ['insect_io']], cert: ['differ', "Indonesia's MUI allows it. Brunei's mufti forbids it.", ['car_mui', 'car_br']] } },
  shellac: { title: 'Shellac, a glaze from insects (E904)', why: 'It is a resin that lac insects give off, not the insect itself.', by: { ...all('check', NONE, []), hanafi: ['usually', 'Mufti Online rules that foods with shellac are halal.', ['she_h']], cert: ['differ', 'Certifiers do not agree. This source reports that several refuse it.', ['she_c']] } },
  meat: { title: 'Meat or poultry without halal proof', why: 'The animal can be halal, but the label does not show Islamic slaughter. Look for a certifier’s logo.', by: {
    hanafi: ['cert', 'Ordinary Western supermarket meat is not halal.', ['meat_h']], maliki: ['differ', 'Meat of Jews and Christians is lawful in principle. Whether modern slaughter meets the conditions is disputed.', ['meat_ai']],
    shafii: ['cert', 'Meat commonly sold in the West is not permitted.', ['meat_s']], hanbali: ['differ', 'Meat of Jews and Christians is lawful in principle. Whether modern slaughter meets the conditions is disputed.', ['meat_ai']],
    jafari: ['cert', 'Meat slaughtered by non-Muslims is not halal. You must be certain it was slaughtered Islamically.', ['sis_meat']], salafi: ['differ', 'Scholars disagree. Ibn Uthaymeen held it lawful where most people are Jewish or Christian, unless you know the slaughter was invalid.', ['meat_iw']], cert: ['cert', 'Needs a certificate. Certifiers differ on stunning.', ['meat_c']] } },
  horse: { title: 'Horse meat', why: 'The schools differ on horse, and it still needs Islamic slaughter.', by: { hanafi: ['disliked', 'Disliked according to Abu Hanifa.', ['an_h', 'horse_iq']], maliki: ['disliked', 'Reported as disliked by Malik.', ['horse']], shafii: ['cert', 'Lawful animal, but it needs Islamic slaughter.', ['horse']], hanbali: ['cert', 'Lawful animal, but it needs Islamic slaughter.', ['horse_a']], jafari: ['disliked', 'Disliked, and it needs Islamic slaughter.', ['sis_eat']], salafi: ['cert', 'Lawful animal, but it needs Islamic slaughter.', ['horse_iq']], cert: ['cert', NONE, []] } },
  donkey: { title: 'Donkey meat', why: 'The hadith forbids eating domestic donkeys.', by: { ...all('haram', 'Forbidden in the hadith of Khaybar.', ['donkey']), hanafi: ['haram', 'Named as haram.', ['an_h']], jafari: ['disliked', 'Disliked, not forbidden. It needs Islamic slaughter.', ['sis_eat']] } },
  rabbit: { title: 'Rabbit or hare', why: 'Sunni schools allow rabbit with Islamic slaughter. Ja’fari law does not.', by: { ...all('cert', 'Lawful animal in Sunni law, but it needs Islamic slaughter. I have no linked source yet.', []), jafari: ['haram', 'Counted among the “metamorphosed” animals, which are forbidden.', ['shia_an']] } },
  frog: { title: 'Frog', why: 'A hadith forbids killing frogs, which most schools read as a ban on eating them.', by: { ...all('haram', 'A hadith forbids killing frogs.', ['frog']), hanafi: ['haram', 'Only fish are lawful from the water.', ['sea_4']], maliki: ['differ', 'Listed as allowed in the Maliki school.', ['wiki_f']], shafii: ['haram', 'Excepted from the lawful water animals.', ['snail_s']], jafari: ['haram', 'Amphibians are forbidden.', ['imamus']] } },
  snail: { title: 'Land snail', why: 'Most scholars class land snails with insects.', by: { ...all('haram', 'Classed with insects, which are not eaten.', ['snail_iq']), maliki: ['usually', 'Allowed if killed by boiling or roasting while alive, like locusts.', ['snail_iq']], shafii: ['haram', 'Land snails are unlawful. Sea snails are lawful.', ['snail_s']], jafari: ['haram', 'Shellfish, molluscs and similar animals are forbidden.', ['imamus']], salafi: ['differ', 'IslamQA reports that most scholars forbid it, but its own summary allows it.', ['snail_iq']], cert: ['check', NONE, []] } },
  insect: { title: 'Edible insects', why: 'The EU now allows cricket and mealworm powder in food. Locusts are the exception named in the hadith.', by: { ...all('haram', 'Insects other than locusts may not be eaten.', ['snail_iq']), hanafi: ['haram', 'Insects may not be eaten.', ['car_4']], maliki: ['differ', 'Allowed if killed in an accepted way.', ['car_4', 'snail_iq']], jafari: ['haram', 'Insects are forbidden.', ['shia_an']], cert: ['check', NONE, []] } },
  locust: { title: 'Locust', why: 'The hadith names locusts as lawful.', by: { ...all('halal', 'Named as lawful in the hadith.', ['insect_io']), jafari: ['usually', 'Treated as lawful in Sistani’s rulings.', ['sis_eat']] } },
  animalfat: { title: 'Animal fat', why: 'Fat follows the animal it came from and how it was slaughtered.', by: { ...all('cert', 'Haram from pork. From cattle, sheep or poultry it needs Islamic slaughter.', ['e471_c']), hanafi: ['cert', 'Needs Islamic slaughter.', ['meat_h']], shafii: ['cert', 'Needs Islamic slaughter.', ['meat_s']], jafari: ['cert', 'Not allowed once you know it contains forbidden meat or fat.', ['sis_vin']] } },
  fat: { title: 'Fat or margarine, source not named', why: 'The label says fat without saying plant or animal.', by: { ...all('check', 'Fine from plants. Haram from pork.', ['e471']), jafari: ['usually', 'Allowed unless you know it contains something forbidden.', ['sis_vin']] } },
  sausage: { title: 'Sausage or salami, meat not named', why: 'Most sausage and salami is pork. If the label names beef or turkey, it still needs halal proof.', by: { ...all('check', 'Haram if it contains pork. Other meat needs Islamic slaughter.', ['q53']) } },
  casing: { title: 'Sausage casing', why: 'Natural casings are often pig intestine.', by: { ...all('check', 'Haram from pigs. Other animals need Islamic slaughter.', ['q53']) } },
  shrimp: { title: 'Shrimp or prawns', why: 'Shrimp is debated in the Hanafi school and allowed elsewhere.', by: { hanafi: ['differ', 'Many Hanafis allow it as a kind of fish. Others do not.', ['shr_h', 'sea_4']], maliki: ['halal', 'Sea animals are lawful.', ['sea_4']], shafii: ['halal', 'Sea animals are lawful.', ['sea_4']], hanbali: ['halal', 'Sea animals are lawful.', ['sea_4']], jafari: ['halal', 'The one exception among sea animals that are not scaled fish.', ['sis_shr']], salafi: ['halal', 'Covered by the general permission for sea food.', ['snail_iq']], cert: ['usually', 'The certifier ISA reports it as allowed in most schools.', ['sea_c']] } },
  shellfish: { title: 'Shellfish, squid or octopus', why: 'Three Sunni schools allow all sea animals. The Hanafi and Ja’fari schools do not.', by: { hanafi: ['haram', 'Only fish are lawful from the sea.', ['sea_4']], maliki: ['halal', 'Sea animals are lawful.', ['sea_4']], shafii: ['halal', 'Sea animals are lawful.', ['sea_4']], hanbali: ['halal', 'Sea animals are lawful.', ['sea_4']], jafari: ['haram', 'Only scaled fish and shrimp are lawful.', ['sis_shr', 'sis_fish']], salafi: ['halal', 'Covered by the general permission for sea food.', ['snail_iq']], cert: ['differ', 'Depends on the school the certifier follows.', ['sea_c']] } },
  fish: { title: 'Fish, kind not named', soft: true, why: 'Fish is lawful in every school. Ja’fari law asks for scales.', by: { ...all('halal', 'Fish is lawful and needs no slaughter.', ['sea_4']), jafari: ['check', 'Lawful only if the fish has scales.', ['sis_fish']] } },
  fish_noscale: { title: 'Fish without scales', why: 'Catfish, eel, shark and monkfish have no true scales.', by: { ...all('halal', 'Lawful as a sea animal.', ['sea_4']), hanafi: ['usually', 'Lawful because it has the form of a fish. This source makes an exception for eel.', ['sea_4']], maliki: ['usually', 'Lawful. This source makes an exception for eel.', ['sea_4']], jafari: ['haram', 'Fish without scales are forbidden.', ['sis_fish']] } },
  nutmeg: { title: 'Nutmeg or mace', soft: true, why: 'Nutmeg can intoxicate in very large amounts, so scholars discuss the pinch used in cooking.', by: { hanafi: ['differ', 'SeekersGuidance allows amounts that do not intoxicate. Jordan’s Dar al-Ifta reports a stricter Hanafi view.', ['nut_h', 'nut_s']], maliki: ['usually', 'Some Maliki scholars allow a small amount.', ['nut_s']], shafii: ['usually', 'A small amount is allowed, a large amount is not.', ['nut_s']], hanbali: ['differ', 'No Hanbali-only source in my list. IslamQA says most scholars forbid any amount, while others allow a little.', ['nut_iq']], jafari: ['check', NONE, []], salafi: ['differ', 'IslamQA advises avoiding it to be safe, and quotes scholars who allow a little.', ['nut_iq']], cert: ['usually', 'A medical-fiqh symposium allowed small amounts as flavouring.', ['nut_io']] } },
  flavour: { title: 'Flavouring', soft: true, why: 'Flavourings can carry a trace of alcohol and, less often, an animal extract.', by: { ...all('usually', 'The Fiqh Academy tolerates a minor solvent that evaporates. Haram if it comes from pork or wine.', ['iifa']), hanafi: ['usually', 'A certified flavouring with a little ethanol is permitted. Leaving it is more cautious.', ['alc_h']], shafii: ['usually', 'Allowed when the alcohol was not made as liquor.', ['alc_my']], jafari: ['usually', 'Allowed when any alcohol is very small, for example 2%.', ['sis_alc']], cert: ['usually', 'Accepted within limits. Singapore allows up to 0.5% ethanol in the flavouring.', ['muis']] } },
  otheranimal: { title: 'Unusual animal', why: 'Meat-eating animals and reptiles are forbidden in most schools.', by: { ...all('check', 'Probably forbidden. Ask a scholar about this animal.', ['an_h']) } },
};

const PLANTED = ['usually', 'The label points to a plant, microbial or synthetic source.', []];
export const MINE = { haram: 'haram', cert: 'cert', check: 'doubt', differ: 'doubt', disliked: 'disliked', usually: 'clear', halal: 'clear' };
export function judge(res, opts = {}) {
  const vegMark = opts.vegMark || res.vegClaim, byGroup = new Map();
  for (const f of res.finds) {
    if (f.group === 'ok' || !RULES[f.group] || f.neg) continue;
    let g = f.group;
    if (!byGroup.has(g)) byGroup.set(g, { group: g, rule: RULES[g], items: [], cleared: true, outside: true, traceOnly: true, halal: true });
    const e = byGroup.get(g); e.items.push(f);
    if (!(f.plant || (vegMark && VEGCLEAR.has(g)))) e.cleared = false;
    if (!f.out) e.outside = false; if (!f.trace) e.traceOnly = false; if (!f.halal) e.halal = false;
  }
  const found = [];
  for (const e of byGroup.values()) {
    let by = e.rule.by, note = '', abs = !!e.rule.absolute;
    if (e.cleared && VEGCLEAR.has(e.group)) { by = Object.fromEntries(SCHOOLS.map(([k]) => [k, ['halal', vegMark && !e.items.every(i => i.plant) ? 'The pack is marked vegetarian or vegan, so this is not from an animal.' : PLANTED[1], []]])); note = 'cleared'; }
    else if (e.halal && !abs) { by = Object.fromEntries(SCHOOLS.map(([k]) => [k, ['usually', 'The label calls this halal. Check that the certifier’s logo is there.', []]])); if (SLAUGHTER.has(e.group)) by.jafari = ['check', 'Sistani gives the word halal on a pack no weight by itself. You need to be certain about the slaughter.', ['sis_meat']]; note = 'halal'; }
    else if (abs && e.traceOnly) { abs = false; note = 'trace'; by = all('check', 'Only named as a possible trace or shared factory. It is not listed as an ingredient.', []); }
    else if (abs && e.outside) { abs = false; note = 'outside'; by = all('check', 'Seen outside the ingredient list. Check whether it is an ingredient or a serving tip.', []); }
    else if (abs && e.items.every(i => i.maybe)) { abs = false; note = 'maybe'; by = all('check', 'I am not sure this word is right. Check it on the pack.', []); }
    else if (e.outside) { if (e.rule.soft) continue; note = 'outside'; by = all('check', 'Seen outside the ingredient list. Check whether it is an ingredient.', []); }
    const rank = Math.max(...SCHOOLS.map(([k]) => STATUS[by[k][0]][0]));
    found.push({ ...e, by, note, abs, rank });
  }
  found.sort((a, b) => (b.abs - a.abs) || (b.rank - a.rank) || ((a.rule.soft ? 1 : 0) - (b.rule.soft ? 1 : 0)));
  const schools = SCHOOLS.map(([k, label]) => { let w = ['halal', null]; for (const f of found) if (STATUS[f.by[k][0]][0] > STATUS[w[0]][0]) w = [f.by[k][0], f]; return { k, label, status: w[0], because: w[1] }; });
  const st = schools.map(s => STATUS[s.status][0]), abs = found.filter(f => f.abs);
  const enough = res.count >= 3 && res.share >= (res.header || opts.sure ? .7 : .9) && !res.strange.length && !opts.cut && !opts.lost && (!res.nolist || opts.sure) && (opts.conf ?? 1) >= .8;
  let v;
  if (abs.length) v = 'haram';
  else if (st.every(x => x === 6)) v = 'haram';
  else if (st.some(x => x === 6) ) v = 'differ';
  else if (found.some(f => f.rank === 5)) v = 'cert';
  else if (st.some(x => x >= 3)) v = (new Set(st.map(x => x >= 3))).size > 1 && !found.some(f => ['gelatin', 'sausage', 'porkflavour', 'drinkflavour', 'maybe', 'casing'].includes(f.group) || f.note === 'outside' || f.note === 'maybe') ? 'differ' : 'doubt';
  else v = enough ? 'clear' : 'unsure';
  if (opts.mine && !abs.length && v !== 'unsure') { const m = schools.find(s => s.k === opts.mine); if (m) { v = MINE[m.status]; if (v === 'clear' && !enough) v = 'unsure'; } }
  return { verdict: v, found, schools, enough, vegMark, abs };
}
const SLAUGHTER = new Set(['meat', 'animalfat', 'gelatin', 'gelatin_halalspecies', 'sausage', 'casing', 'rennet', 'horse']);
export const VEGCLEAR = new Set(['additive', 'fat', 'rennet', 'cheese', 'enzyme', 'cysteine', 'gelatin', 'casing', 'sausage', 'porkflavour', 'bone', 'animalfat', 'gelatin_halalspecies']);
