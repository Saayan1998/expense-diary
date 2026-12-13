/* Smart search: finds items when people type Bangla or Hindi words in English letters
   (Benglish / Hinglish), e.g. "dudh", "chawal", "jilipi", and suggests a new item when
   nothing in the list fits. */
'use strict';

/* ---------- Bangla & Hindi script → English letters ---------- */
const TR = {
  // Bengali
  bnV: { 'অ': 'a', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou' },
  bnM: { 'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou' },
  bnC: { 'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n', 'ট': 't', 'ঠ': 'th',
    'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n', 'প': 'p', 'ফ': 'f', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
    'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h', 'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't' },
  bnNukta: { 'ড': 'r', 'ঢ': 'rh', 'য': 'y' },
  bnX: { 'ং': 'ng', 'ঃ': '', 'ঁ': '' },
  // Devanagari (Hindi)
  hiV: { 'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o' },
  hiM: { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e' },
  hiC: { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n', 'ट': 't', 'ठ': 'th',
    'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h' },
  hiNukta: { 'ड': 'r', 'ढ': 'rh', 'ज': 'z', 'फ': 'f', 'क': 'q', 'ख': 'kh', 'ग': 'g' },
  hiX: { 'ं': 'n', 'ँ': 'n', 'ः': 'h' },
};
const INDIC = /[ऀ-ॿঀ-৿]/;
const trCache = new Map();

function translit(str) {
  if (!str || !INDIC.test(str)) return str || '';
  if (trCache.has(str)) return trCache.get(str);
  const s = str.normalize('NFC');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const bn = ch >= 'ঀ' && ch <= '৿';
    const V = bn ? TR.bnV : TR.hiV, M = bn ? TR.bnM : TR.hiM, C = bn ? TR.bnC : TR.hiC;
    const X = bn ? TR.bnX : TR.hiX, NUK = bn ? TR.bnNukta : TR.hiNukta;
    const VIRAMA = bn ? '্' : '्', NUKTA = bn ? '়' : '़';
    if (C[ch] !== undefined) {
      let base = C[ch];
      if (s[i + 1] === NUKTA) { base = NUK[ch] || base; i++; }
      out += base;
      const nx = s[i + 1];
      if (nx !== undefined && M[nx] !== undefined) { out += M[nx]; i++; }
      else if (nx === VIRAMA) { i++; }
      else if (nx !== undefined && (C[nx] !== undefined || V[nx] !== undefined || X[nx] !== undefined)) out += 'a'; // inherent vowel inside a word
    } else if (V[ch] !== undefined) out += V[ch];
    else if (M[ch] !== undefined) out += M[ch];
    else if (X[ch] !== undefined) out += X[ch];
    else if (ch === '্' || ch === '्' || ch === '়' || ch === '़') { /* skip */ }
    else out += ch;
  }
  trCache.set(str, out);
  return out;
}

/* ---------- sound-alike folding: dudh = doodh, chal = chaal, pyaj = peyaj ---------- */
const foldCache = new Map();
function fold(str) {
  const key = str || '';
  if (foldCache.has(key)) return foldCache.get(key);
  let s = translit(key).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  s = s.replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/chh/g, 'ch').replace(/ch/g, 'C').replace(/c/g, 'k').replace(/C/g, 'c')
    .replace(/ph/g, 'f').replace(/sh/g, 's').replace(/([kgjtdpbr])h/g, '$1')
    .replace(/[vw]/g, 'b').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/y/g, 'i')
    .replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/o/g, 'a')
    .replace(/(.)\1+/g, '$1');
  foldCache.set(key, s);
  return s;
}
const skel = w => (w ? w[0] + w.slice(1).replace(/[aeiouh]/g, '') : '');

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** how well one typed word matches a list of name words (0 = no match) */
function wordScore(q, words) {
  const qs = skel(q);
  let best = 0;
  for (const w of words) {
    if (w === q) return 120;
    if (q.length >= 2 && w.startsWith(q)) best = Math.max(best, 100);
    const ws = skel(w);
    if (qs.length >= 3 && ws === qs) best = Math.max(best, 85);
    else if (qs.length >= 3 && ws.startsWith(qs)) best = Math.max(best, 65);
    if (q.length >= 5 && ws.length === qs.length) {      // small spelling slips
      const d = lev(w, q, 2);
      if (d === 1) best = Math.max(best, 75);
      else if (d === 2 && q.length >= 7) best = Math.max(best, 55);
    }
  }
  return best;
}

const wordStart = (text, q) => text.startsWith(q) || [' ', '/', '(', '-'].some(sep => text.includes(sep + q));

/* ---------- common Benglish / Hinglish words → items (and ideas for new items) ----------
   [typed words, existing items (English names), new item idea {bn, en, hi, e, cat} or null] */
const SYN = [
  // sweets & snacks
  ['jilipi, jilapi, jalebi, jilebi, jalabi', ['Sweets', 'Sweet Shop'], ['জিলিপি', 'Jalebi', 'जलेबी', '🥨', 'eatout']],
  ['rosogolla, rasgulla, roshogolla, rasogolla, rasagola', ['Sweets', 'Sweet Shop'], ['রসগোল্লা', 'Rasgulla', 'रसगुल्ला', '⚪', 'eatout']],
  ['sandesh, sondesh', ['Sweets', 'Sweet Shop'], ['সন্দেশ', 'Sandesh', 'संदेश', '🍬', 'eatout']],
  ['laddu, ladoo, ladu, naru', ['Sweets', 'Sweet Shop'], ['লাড্ডু', 'Laddu', 'लड्डू', '🟠', 'eatout']],
  ['gulab jamun, pantua, kalojam, ledikeni', ['Sweets', 'Sweet Shop'], ['গুলাব জামুন / পান্তুয়া', 'Gulab Jamun / Pantua', 'गुलाब जामुन', '🟤', 'eatout']],
  ['barfi, burfi', ['Sweets', 'Sweet Shop'], ['বরফি', 'Barfi', 'बर्फ़ी', '🟨', 'eatout']],
  ['mishti doi, misti doi, meetha dahi', ['Curd', 'Sweets'], ['মিষ্টি দই', 'Mishti Doi', 'मीठा दही', '🍮', 'grocery']],
  ['payesh, payes, kheer, khir', ['Sweets'], ['পায়েস', 'Payesh / Kheer', 'खीर', '🍚', 'grocery']],
  ['mishti, misti, mithai', ['Sweets', 'Sweet Shop'], null],
  ['chocolate, chocolet, dairy milk, kitkat, cadbury', ['Sweets'], ['চকোলেট', 'Chocolate', 'चॉकलेट', '🍫', 'grocery']],
  ['chewing gum, chuingum', [], ['চুইংগাম', 'Chewing Gum', 'च्युइंग गम', '🍬', 'grocery']],
  ['samosa, singara, shingara', ['Snacks / Singara'], null],
  ['kachori, kochuri', ['Breakfast', 'Snacks / Singara'], ['কচুরি', 'Kachori', 'कचौड़ी', '🥟', 'eatout']],
  ['luchi, puri, poori', ['Breakfast'], ['লুচি / পুরি', 'Luchi / Puri', 'पूरी', '🫓', 'eatout']],
  ['paratha, porota, parota, parotta', ['Breakfast'], ['পরোটা', 'Paratha', 'पराठा', '🫓', 'eatout']],
  ['roti, ruti, chapati, chapathi', ['Atta / Flour', 'Dinner'], ['রুটি', 'Roti', 'रोटी', '🫓', 'eatout']],
  ['idli, vada, uttapam, sambar', ['Dosa / South Indian'], null],
  ['pakora, pakoda, telebhaja, tele bhaja, chop, beguni, bhajia, bhaji', ['Snacks / Singara'], null],
  ['golgappa, panipuri, pani puri, puchka, fuchka, gupchup', ['Phuchka'], null],
  ['chowmin, chaumin, chowmein', ['Roll / Chowmein'], null],
  ['maggi, maggie', ['Noodles', 'Roll / Chowmein'], null],
  ['egg roll, chicken roll, kathi roll', ['Roll / Chowmein'], null],
  ['fried rice, chilli chicken, manchurian', ['Chinese Food'], null],
  ['papri chaat, papdi chaat, papri chat, papdi chat', ['Jhalmuri / Chaat'], ['পাপড়ি চাট', 'Papri Chaat', 'पापड़ी चाट', '🥗', 'eatout']],
  ['bhel puri, bhelpuri, bhel', ['Jhalmuri / Chaat'], ['ভেলপুরি', 'Bhel Puri', 'भेलपुरी', '🥗', 'eatout']],
  ['aloo chaat, alu chaat, aloo chat, alu chat', ['Jhalmuri / Chaat'], ['আলু চাট', 'Aloo Chaat', 'आलू चाट', '🥔', 'eatout']],
  ['ghugni, ghugni chaat, matar chaat', ['Jhalmuri / Chaat', 'Snacks / Singara'], ['ঘুগনি', 'Ghugni', 'घुगनी', '🍛', 'eatout']],
  ['pav bhaji, pao bhaji', ['Snacks / Singara', 'Restaurant'], ['পাও ভাজি', 'Pav Bhaji', 'पाव भाजी', '🍛', 'eatout']],
  ['vada pav, bada pao', ['Snacks / Singara'], ['বড়া পাও', 'Vada Pav', 'वड़ा पाव', '🍔', 'eatout']],
  ['sev puri, dahi puri, dahi vada, dahi bhalla, tikki, aloo tikki, chaat, chat', ['Jhalmuri / Chaat'], null],
  ['sandwich, sendwich', ['Breakfast', 'Restaurant'], ['স্যান্ডউইচ', 'Sandwich', 'सैंडविच', '🥪', 'eatout']],
  ['pasta', ['Restaurant'], ['পাস্তা', 'Pasta', 'पास्ता', '🍝', 'eatout']],
  ['popcorn', ['Chips / Snacks', 'Movie'], ['পপকর্ন', 'Popcorn', 'पॉपकॉर्न', '🍿', 'grocery']],
  ['kulfi', ['Ice Cream'], null],
  ['daab, dab, dab er jol, coconut water, nariyal pani', ['Juice', 'Coconut'], ['ডাব', 'Coconut Water (Daab)', 'नारियल पानी', '🥥', 'grocery']],
  ['akher ros, akh, ganne ka ras, sugarcane', ['Juice'], null],
  ['sharbat, shorbot, lemon water, nimbu pani', ['Juice'], null],
  ['pepsi, coke, coca cola, thums up, sprite, limca, frooti, maaza, fanta', ['Cold Drinks'], null],
  ['lays, kurkure, bhujia, chanachur, namkeen', ['Chips / Snacks'], null],
  ['parle, britannia, good day, marie, bourbon', ['Biscuits'], null],
  ['bisleri, kinley, jol, jal, pani, water', ['Drinking Water'], null],
  ['chai, cha', ['Tea', 'Tea Leaves'], null],
  // groceries
  ['bhat, bhaat, chawal, chaal, chal', ['Rice', 'Lunch'], null],
  ['mangsho, mangso, gosht, meat', ['Mutton', 'Chicken'], null],
  ['khasi, khasir, bakri, pathar', ['Mutton'], null],
  ['murgi, murga, deshi murgi', ['Chicken'], null],
  ['dim, deem, anda, ande, egg', ['Eggs'], null],
  ['ilish, hilsa, ilish mach', ['Fish'], ['ইলিশ মাছ', 'Hilsa (Ilish)', 'हिल्सा मछली', '🐟', 'grocery']],
  ['rui, katla, pabda, tangra, bhetki, pomfret, pomplet, magur, koi, tilapia, shol, parshe, mach, machli', ['Fish'], null],
  ['chingri, jhinga, shrimp', ['Prawn'], null],
  ['begun, baingan, brinjal', ['Vegetables'], ['বেগুন', 'Brinjal', 'बैंगन', '🍆', 'grocery']],
  ['phulkopi, fulkopi, phool gobi, gobi, cauliflower', ['Vegetables'], ['ফুলকপি', 'Cauliflower', 'फूलगोभी', '🥦', 'grocery']],
  ['bandhakopi, badhakopi, patta gobi, cabbage', ['Vegetables'], ['বাঁধাকপি', 'Cabbage', 'पत्ता गोभी', '🥬', 'grocery']],
  ['kumro, kumra, kaddu, pumpkin', ['Vegetables'], ['কুমড়ো', 'Pumpkin', 'कद्दू', '🎃', 'grocery']],
  ['potol, parwal, parval', ['Vegetables'], ['পটল', 'Pointed Gourd (Potol)', 'परवल', '🥒', 'grocery']],
  ['lau, lauki, bottle gourd', ['Vegetables'], ['লাউ', 'Bottle Gourd (Lau)', 'लौकी', '🥒', 'grocery']],
  ['korola, karela, ucche, uchhe, bitter gourd', ['Vegetables'], ['করলা / উচ্ছে', 'Bitter Gourd', 'करेला', '🥒', 'grocery']],
  ['dherosh, bhindi, bhendi, okra, lady finger', ['Vegetables'], ['ঢেঁড়স', 'Lady Finger (Bhindi)', 'भिंडी', '🫛', 'grocery']],
  ['gajor, gajar, carrot', ['Vegetables'], ['গাজর', 'Carrot', 'गाजर', '🥕', 'grocery']],
  ['motorshuti, matar, peas', ['Vegetables'], ['মটরশুঁটি', 'Green Peas', 'मटर', '🫛', 'grocery']],
  ['sosha, shosha, kheera, khira, cucumber', ['Vegetables'], ['শসা', 'Cucumber', 'खीरा', '🥒', 'grocery']],
  ['capsicum, shimla mirch', ['Vegetables'], ['ক্যাপসিকাম', 'Capsicum', 'शिमला मिर्च', '🫑', 'grocery']],
  ['dhone pata, dhaniya, coriander', ['Leafy Greens', 'Spices'], ['ধনে পাতা', 'Coriander Leaves', 'धनिया पत्ती', '🌿', 'grocery']],
  ['palong, palak, spinach, shak, saag', ['Leafy Greens'], null],
  ['sabji, sobji, sabzi, torkari, tarkari, tarkari bazar', ['Vegetables'], null],
  ['lonka, kancha lonka, mirchi, hari mirch, green chilli', ['Chilli'], null],
  ['pyaj, peyaj, piyaj, piyaz, kanda', ['Onion'], null],
  ['alu, aloo, batata', ['Potato'], null],
  ['rosun, roshun, lehsun, lahsun', ['Garlic'], null],
  ['ada, adrak', ['Ginger'], null],
  ['holud, haldi', ['Turmeric'], null],
  ['jira, jeera', ['Cumin'], null],
  ['tel, oil', ['Mustard Oil', 'Refined Oil'], null],
  ['sorsher tel, sorser tel, sarson tel, sarso tel', ['Mustard Oil'], null],
  ['nun, noon, namak, lobon', ['Salt'], null],
  ['chini, cheeni, shakkar, sugar', ['Sugar'], null],
  ['gur, gud, khejur gur, nolen gur', ['Jaggery'], null],
  ['dal, daal, musur, masoor, mug, moong, arhar, toor, chana dal, kolai', ['Dal / Lentils'], null],
  ['atta, ata, gom, gehu', ['Atta / Flour'], null],
  ['pauruti, pawruti, double roti, pav, bun', ['Bread'], null],
  ['muri, murmura, jhalmuri', ['Puffed Rice / Muri', 'Jhalmuri / Chaat'], null],
  ['chire, chira, chiwda, poha', ['Flattened Rice / Chira'], null],
  ['suji, sooji, rava, rawa', ['Suji / Semolina'], null],
  ['dudh, doodh, milk, amul, mother dairy', ['Milk'], null],
  ['doi, dahi, curd', ['Curd'], null],
  ['chhana, chana paneer', ['Paneer'], null],
  ['makhon, makkhan', ['Butter'], null],
  ['ghee, ghi', ['Ghee'], null],
  ['mosla, moshla, masala', ['Spices'], null],
  ['kola, kela, banana', ['Banana'], null],
  ['aam, mango', ['Fruits'], ['আম', 'Mango', 'आम', '🥭', 'grocery']],
  ['apel, apple, seb', ['Fruits'], ['আপেল', 'Apple', 'सेब', '🍎', 'grocery']],
  ['komla, kamla, komlalebu, santra, orange', ['Fruits'], ['কমলালেবু', 'Orange', 'संतरा', '🍊', 'grocery']],
  ['angur, grapes', ['Fruits'], ['আঙুর', 'Grapes', 'अंगूर', '🍇', 'grocery']],
  ['tormuj, tarbuj, tarbooz, watermelon', ['Fruits'], ['তরমুজ', 'Watermelon', 'तरबूज़', '🍉', 'grocery']],
  ['pepe, papita, papaya', ['Fruits'], ['পেঁপে', 'Papaya', 'पपीता', '🥭', 'grocery']],
  ['peyara, piyara, amrud, guava', ['Fruits'], ['পেয়ারা', 'Guava', 'अमरूद', '🍐', 'grocery']],
  ['anaros, ananas, pineapple', ['Fruits'], ['আনারস', 'Pineapple', 'अनानास', '🍍', 'grocery']],
  ['bedana, anar, dalim, pomegranate', ['Fruits'], ['বেদানা', 'Pomegranate', 'अनार', '🍎', 'grocery']],
  ['lichu, litchi, lychee', ['Fruits'], ['লিচু', 'Litchi', 'लीची', '🍒', 'grocery']],
  ['phol, fol, fal, fruit', ['Fruits'], null],
  // medicine
  ['dawai, dawa, dabai, osudh, oshudh, osud, medicine, tablet goli', ['Medicine'], null],
  ['paracetamol, crocin, dolo, calpol, combiflam, painkiller, jor, jwor, bukhar, fever', ['Fever / Pain Medicine'], null],
  ['digene, eno, pantop, pan 40, omez, gas er osudh, ombol, acidity', ['Gastric Medicine'], null],
  ['cough syrup, kashi, khansi, sordi, sardi, jukham, vicks', ['Cold & Cough Medicine'], null],
  ['insulin, bp er osudh, sugar er osudh', ['BP / Sugar Medicine'], null],
  ['daktar, doctor, dactar, dr fees', ['Doctor Fee'], null],
  ['haspatal, aspatal, hospital, nursing home', ['Hospital'], null],
  ['chashma, chosma, chasma', ['Spectacles'], null],
  ['daat, dant, daant, teeth', ['Dentist'], null],
  ['tika, tikka, injection, sui', ['Injection / Vaccine'], null],
  ['bandage, dettol, savlon, band aid, tula', ['First Aid'], null],
  // transport
  ['ola, uber, rapido, cab', ['Taxi / Cab', 'Bike Taxi'], null],
  ['gari, gaadi, car', ['Car Service', 'Petrol'], null],
  ['bike, motorcycle, scooty', ['Bike Service', 'Petrol'], null],
  ['tren, rail, local train, train ticket', ['Train'], null],
  ['plane, biman, flight ticket, hawai jahaj', ['Flight'], null],
  ['lanch, launch, jahaj', ['Ferry / Launch'], null],
  ['bus bhara, bus ticket', ['Bus'], null],
  // bills
  ['current bill, bijli, bidyut, electric bill, light bill, cesc, wbsedcl', ['Electricity Bill'], null],
  ['jio, airtel, vodafone, bsnl, data pack, phone recharge', ['Mobile Recharge'], null],
  ['wifi, broadband, net bill, internet bill', ['Internet / WiFi'], null],
  ['cylinder, indane, hp gas, bharat gas, lpg, ranna gas', ['Gas Cylinder'], null],
  ['dish, tata play, cable', ['DTH / Cable TV'], null],
  // home
  ['bhara, bari bhara, ghar kiraya, kiraya, rent', ['House Rent'], null],
  ['kajer lok, kajer mashi, mashi, bai, kamwali, maid', ['Maid Salary'], null],
  ['randhuni, rasoiya, cook', ['Cook Salary'], null],
  ['raj mistri, mistri', ['Mason'], null],
  ['kol mistri, plumber', ['Plumber'], null],
  ['electric mistri, bijli mistri', ['Electrician'], null],
  ['rong, rang, paint', ['Painting'], null],
  ['khat, alna, almari, chair, table, sofa, palang', ['Furniture'], null],
  ['chador, chadar, bedsheet, porda, parda, balish, takiya, pillow', ['Curtain / Bedsheet'], null],
  // household
  ['surf, rin, tide, ariel, wheel, sabun guro, washing powder', ['Detergent'], null],
  ['vim, pril, bason maja, bartan sabun', ['Dishwash'], null],
  ['harpic', ['Toilet Cleaner'], null],
  ['lizol, phenyl, finail', ['Floor Cleaner'], null],
  ['jhanta, jharu, jhadu, pocha, pocha', ['Broom / Mop'], null],
  ['balti, mog', ['Bucket / Mug'], null],
  ['bason, bartan, kadai, korai, pressure cooker, tawa, thala', ['Utensils'], null],
  ['bulb, tubelight, led light', ['Light / Bulb'], null],
  ['good knight, all out, mortein, machhar, mosha, mosquito coil', ['Mosquito Repellent'], null],
  ['moshari, machhardani', ['Mosquito Net'], null],
  ['dhup, dhoop, agarbatti', ['Incense Sticks'], null],
  ['mombati, momo bati', ['Candle'], null],
  ['deshlai, machis', ['Matchbox / Lighter'], null],
  ['cell, battery', ['Batteries'], null],
  ['tala, chabi', ['Lock / Key'], null],
  // clothes
  ['jama, kamiz', ['Shirt'], null],
  ['genji, ganji, banyan, vest, jangia', ['Innerwear'], null],
  ['kapor, kapda, kapde, jamakapor, dress', ['Shirt', 'Pant / Jeans', 'Saree', 'Online Shopping'], null],
  ['juto, jutta, joota', ['Shoes'], null],
  ['chappal, choti, hawai chappal', ['Slippers / Sandals'], null],
  ['chata, chhata', ['Umbrella'], null],
  ['ghori, ghadi', ['Watch'], null],
  ['gohona, gehna, angti, ring, chain', ['Jewellery', 'Gold Purchase'], null],
  ['dorji, darzi', ['Tailor'], null],
  ['dhopa, dhobi', ['Laundry / Dry Clean', 'Ironing / Press'], null],
  ['soyetar, sweater, jacket, shawl, chador shawl', ['Winter Wear'], null],
  // personal care
  ['saban, sabun, lux, lifebuoy, dove', ['Soap'], null],
  ['colgate, pepsodent, close up, dant majon, manjan', ['Toothpaste'], null],
  ['chul kata, chul kaata, baal katna, salon', ['Haircut / Salon'], null],
  ['parlour, facial, waxing, threading', ['Beauty Parlour'], null],
  ['nail polish, lipstick, kajal, makeup', ['Cosmetics / Makeup'], null],
  ['razor, blade, gillette', ['Shaving'], null],
  ['whisper, stayfree, pad', ['Sanitary Pad'], null],
  ['chiruni, kanghi', ['Comb / Clip'], null],
  ['boroline, vaseline', ['Cream / Lotion'], null],
  ['narkel tel, parachute, chuler tel', ['Hair Oil'], null],
  // education
  ['boi, kitab', ['Books', 'Story Books / Novels'], null],
  ['khata, copy, notebook', ['Notebooks'], null],
  ['kolom, kalam, rubber, eraser, scale, geometry box', ['Pen / Pencil', 'Stationery'], null],
  ['private tuition, master moshai, tuition fee', ['Tuition'], null],
  ['photocopy, print out', ['Xerox / Print'], null],
  // entertainment & subscriptions
  ['cinema, sinema, picture, film', ['Movie'], null],
  ['netflix, hotstar, prime video, zee5, sonyliv, jiocinema, hoichoi', ['OTT / Streaming (Netflix, Prime, Hotstar)', 'OTT Subscription'], null],
  ['spotify, gaana, wynk', ['Music (Spotify, YouTube Music)', 'Music App'], null],
  ['khela, cricket, football', ['Sports'], null],
  ['chatgpt, gemini, claude, ai subscription', ['AI Tools (ChatGPT, Gemini etc.)'], null],
  ['google one, icloud, drive storage', ['Cloud Storage (Google One, iCloud)'], null],
  ['amazon prime, flipkart plus', ['Shopping Membership (Amazon Prime, Flipkart Plus)'], null],
  ['swiggy one, zomato gold', ['Food Delivery Membership (Swiggy One, Zomato Gold)'], null],
  ['swiggy, zomato', ['Online Food Order'], null],
  ['amazon, flipkart, meesho, myntra, ajio', ['Online Shopping'], null],
  // festivals & ceremonies
  ['pujo, puja, durga pujo', ['Durga Puja', 'Puja Items / Flowers'], null],
  ['diwali, deepavali, kalipujo, kali pujo', ['Kali Puja / Diwali'], null],
  ['chanda, chada', ['Puja Donation'], null],
  ['phul, ful, mala, flower', ['Puja Items / Flowers'], null],
  ['dan, sahajjo, donation', ['Charity / Help'], null],
  ['upohar, tohfa, gift', ['Gift', 'Birthday Gift'], null],
  ['rakhi, bhaiphonta, bhai fota, bhai dooj', ['Bhai Phonta / Rakhi'], null],
  ['biye, biyer khoroch, shaadi, shadi, wedding', ['Caterer', 'Venue / Hall', 'Decorator / Pandal'], null],
  ['shraddho, sraddho, shraddha, antim sanskar, funeral', ['Shraddha / Last Rites'], null],
  // electronics
  ['mobile, phone, smartphone', ['Mobile Phone'], null],
  ['data cable, charger', ['Charger / Cable'], null],
  ['earbuds, airpods, headset', ['Earphone / Headphone'], null],
  ['pakha, pankha', ['Fan'], null],
  ['istri, press machine', ['Iron'], null],
  ['keyboard', [], ['কিবোর্ড', 'Keyboard', 'कीबोर्ड', '⌨️', 'electronics']],
  ['mouse', [], ['মাউস', 'Mouse', 'माउस', '🖱️', 'electronics']],
  ['bulb holder, extension board, switch board, plug', ['Repair'], ['এক্সটেনশন বোর্ড', 'Extension Board', 'एक्सटेंशन बोर्ड', '🔌', 'electronics']],
  // money
  ['emi, kisti, installment', ['Loan EMI'], null],
  ['dhar, udhar, karz, karja', ['Debt Repayment', 'Money Lent'], null],
  ['bima, insurance, lic', ['Life Insurance', 'LIC Premium'], null],
  ['mutual fund, sip', ['SIP / Savings'], null],
  ['sona, gold', ['Gold Purchase', 'Jewellery'], null],
  ['tax, kor', ['Income Tax'], null],
  ['jorimana, challan, fine', ['Fine / Penalty', 'Police / Court Fees'], null],
  // habits & others
  ['mod, daru, sharab, beer, whisky, rum', ['Alcohol'], null],
  ['bidi, beedi, sigaret, cigarette, gold flake', ['Cigarette / Bidi'], null],
  ['gutka, khaini, tobacco', ['Gutkha / Khaini'], null],
  ['supari, pan masala, rajnigandha', ['Supari / Pan Masala', 'Paan'], null],
  ['bokshish, bakshish, baksheesh, tip', ['Tips'], null],
  ['kukur, kutta, dog food, pedigree, whiskas, biral, billi, cat food', ['Pet Food'], null],
];

/* folded synonym phrases, built once */
const SYN_IDX = SYN.map(([words, items, idea]) => ({
  phrases: words.split(',').map(w => fold(w.trim())).filter(Boolean),
  items, idea: idea && { bn: idea[0], en: idea[1], hi: idea[2], e: idea[3], cat: idea[4] },
}));

function phraseMatch(fq, phrases) {
  const qs = skel(fq.replace(/ /g, ''));
  for (const p of phrases) {
    if (p === fq) return 3;
    if (fq.length >= 4 && p.startsWith(fq) && p.length - fq.length <= 2) return 2;   // still typing
    if (qs.length >= 3 && skel(p.replace(/ /g, '')) === qs) return 2;                // same sounds, other spelling
  }
  return 0;
}

/**
 * smartSearch(query, catId?) →
 *   sugg:  items the typed word most likely means (from the Benglish/Hinglish word list)
 *   hits:  items whose names match the typed text
 *   ideas: new items worth adding (name + icon + category) when the list has no exact one
 *   guess: when nothing matches at all, a best guess for a new item
 */
function smartSearch(query, catId) {
  const raw = (query || '').trim();
  const fq = fold(raw);
  if (!fq) return { sugg: [], hits: [], ideas: [], guess: null };
  const qWords = fq.split(' ').filter(Boolean);
  const rawLow = raw.toLowerCase();

  // every item with its searchable words
  const pool = [];
  const cats = catId ? [getCat(catId)] : allCats();
  cats.forEach(c => catItems(c).forEach((it, i) => {
    const hi = (typeof HI_NAMES !== 'undefined' && HI_NAMES[it.en]) || it.hi || '';
    const names = [it.en, it.bn, hi];
    const words = [...new Set(names.flatMap(n => fold(n).split(' ')).filter(w => w.length > 1))];
    pool.push({ c, it, i, names, words, full: names.map(fold).join(' | ') });
  }));

  // 1. word-list suggestions
  const sugg = [], ideas = [], seen = new Set();
  let knownWord = false;   // the whole query is a known everyday word (e.g. "current bill")
  SYN_IDX.forEach(s => {
    if (!phraseMatch(fq, s.phrases)) return;
    knownWord = true;
    s.items.forEach(en => pool.filter(p => p.it.en === en).forEach(p => {
      const k = p.c.id + '|' + p.i;
      if (!seen.has(k)) { seen.add(k); sugg.push(p); }
    }));
    if (s.idea && (!catId || s.idea.cat === catId) && !pool.some(p => p.it.en.toLowerCase() === s.idea.en.toLowerCase())) ideas.push(s.idea);
  });

  // 2. name matches
  const hits = [];
  pool.forEach(p => {
    let score = 0;
    if (p.names.some(n => n && (INDIC.test(raw) ? n.includes(raw) : wordStart(n.toLowerCase(), rawLow)))) score = 130;
    else {
      let total = 0;
      for (const w of qWords) { const s = wordScore(w, p.words); if (!s) { total = 0; break; } total += s; }
      if (total) score = total / qWords.length;
      if (!score && fq.length >= 5 && p.full.includes(fq)) score = 60;
    }
    if (score >= 55 && !seen.has(p.c.id + '|' + p.i)) hits.push({ ...p, score });
  });
  hits.sort((a, b) => b.score - a.score);

  // 3. several words and no full match ("papri chat", "masala dosa") → items matching single words are the
  //    best bet; the last word usually names the thing itself, so it counts most
  if (!sugg.length && !hits.length && qWords.length > 1) {
    const cand = new Map();
    const put = (p, r) => { const k = p.c.id + '|' + p.i; if (!cand.has(k) || cand.get(k).r < r) cand.set(k, { p, r }); };
    qWords.forEach((w, wi) => {
      if (w.length < 3) return;
      SYN_IDX.forEach(sy => { if (phraseMatch(w, sy.phrases) === 3) sy.items.forEach(en => pool.filter(p => p.it.en === en).forEach(p => put(p, wi * 1000 + 130))); });
      pool.forEach(p => { if (wordScore(w, p.words) >= 120) put(p, wi * 1000 + 120); });   // whole-word matches only
    });
    [...cand.values()].sort((a, b) => b.r - a.r).slice(0, 5).forEach(({ p }) => { seen.add(p.c.id + '|' + p.i); sugg.push(p); });
  }

  // 4. no item with exactly this name → offer it as a new item too, styled after the best match
  let guess = null;
  const exact = pool.some(p => p.names.some(n => n && fold(n) === fq));
  const strongName = hits.some(h => h.score >= 120);
  if (!exact && !ideas.length && !strongName && !(knownWord && qWords.length === 1)) {
    let near = sugg[0] || hits[0] || null;
    if (!near) {
      let best = null, bestD = 99;
      pool.forEach(p => p.words.forEach(w => { const d = lev(w, fq.replace(/ /g, ''), 2); if (d < bestD) { bestD = d; best = p; } }));
      near = best && bestD <= 1 && fq.length >= 4 ? best : null;
    }
    const title = raw.replace(/\s+/g, ' ').replace(/(^|\s)\S/g, m => m.toUpperCase());
    const isIndic = INDIC.test(raw);
    guess = {
      bn: isIndic ? raw : '', en: isIndic ? translit(raw).replace(/(^|\s)\S/g, m => m.toUpperCase()) : title, hi: '',
      e: near ? near.it.e : (catId ? getCat(catId).icon : '🧾'),
      cat: catId || (near ? near.c.id : 'others'),
    };
  }
  return { sugg: sugg.slice(0, 8), hits: hits.slice(0, 40), ideas: ideas.slice(0, 3), guess };
}
