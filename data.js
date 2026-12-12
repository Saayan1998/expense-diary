// সব ক্যাটাগরি ও তার ভেতরের জিনিস — [বাংলা নাম, English name, emoji]
const CATEGORIES = [
  {
    id: 'grocery', bn: 'বাজার ও মুদি', en: 'Groceries', icon: '🛒', color: ['#ff9a44', '#fc6076'],
    items: [
      ['চাল', 'Rice', '🍚'], ['আটা', 'Atta / Flour', '🌾'], ['ময়দা', 'Maida', '🥣'], ['সুজি', 'Suji / Semolina', '🥣'],
      ['ডাল', 'Dal / Lentils', '🫘'], ['সর্ষের তেল', 'Mustard Oil', '🫗'], ['সাদা তেল', 'Refined Oil', '🛢️'],
      ['নুন', 'Salt', '🧂'], ['চিনি', 'Sugar', '🍬'], ['গুড়', 'Jaggery', '🟤'], ['মশলা', 'Spices', '🌶️'],
      ['হলুদ', 'Turmeric', '🟡'], ['লঙ্কা', 'Chilli', '🌶️'], ['জিরে', 'Cumin', '🌿'],
      ['পেঁয়াজ', 'Onion', '🧅'], ['আলু', 'Potato', '🥔'], ['রসুন', 'Garlic', '🧄'], ['আদা', 'Ginger', '🫚'],
      ['সবজি', 'Vegetables', '🥦'], ['শাক', 'Leafy Greens', '🥬'], ['টমেটো', 'Tomato', '🍅'],
      ['ফল', 'Fruits', '🍎'], ['কলা', 'Banana', '🍌'], ['মাছ', 'Fish', '🐟'], ['চিংড়ি', 'Prawn', '🦐'],
      ['মুরগির মাংস', 'Chicken', '🍗'], ['খাসির মাংস', 'Mutton', '🥩'], ['ডিম', 'Eggs', '🥚'],
      ['দুধ', 'Milk', '🥛'], ['দই', 'Curd', '🥣'], ['পনির', 'Paneer', '🧀'], ['মাখন', 'Butter', '🧈'], ['ঘি', 'Ghee', '🫙'],
      ['পাউরুটি', 'Bread', '🍞'], ['বিস্কুট', 'Biscuits', '🍪'], ['মুড়ি', 'Puffed Rice / Muri', '🍿'],
      ['চিঁড়ে', 'Flattened Rice / Chira', '🥣'], ['নুডলস', 'Noodles', '🍜'], ['চা পাতা', 'Tea Leaves', '🍵'],
      ['কফি', 'Coffee', '☕'], ['সস / আচার', 'Sauce / Pickle', '🥫'], ['শুকনো ফল', 'Dry Fruits', '🥜'],
      ['জলের বোতল / জার', 'Drinking Water', '💧'], ['কোল্ড ড্রিংকস', 'Cold Drinks', '🥤'], ['চিপস / স্ন্যাকস', 'Chips / Snacks', '🍟'],
      ['মিষ্টি', 'Sweets', '🍮'], ['বরফ', 'Ice', '🧊'],
    ],
  },
  {
    id: 'eatout', bn: 'বাইরে খাওয়া', en: 'Eating Out', icon: '🍔', color: ['#f6d365', '#fda085'],
    items: [
      ['সকালের জলখাবার', 'Breakfast', '🥐'], ['দুপুরের খাবার', 'Lunch', '🍛'], ['রাতের খাবার', 'Dinner', '🍽️'],
      ['টিফিন', 'Tiffin', '🍱'], ['চা', 'Tea', '🍵'], ['কফি', 'Coffee', '☕'], ['ফুচকা', 'Phuchka', '🥟'],
      ['রোল / চাউমিন', 'Roll / Chowmein', '🌯'], ['মোমো', 'Momo', '🥟'], ['বিরিয়ানি', 'Biryani', '🍛'],
      ['পিৎজা', 'Pizza', '🍕'], ['বার্গার', 'Burger', '🍔'], ['তেলেভাজা / সিঙ্গারা', 'Snacks / Singara', '🥠'],
      ['মিষ্টির দোকান', 'Sweet Shop', '🍮'], ['আইসক্রিম', 'Ice Cream', '🍦'], ['জুস / শরবত', 'Juice', '🧃'],
      ['রেস্টুরেন্ট', 'Restaurant', '🍴'], ['অনলাইন খাবার অর্ডার', 'Online Food Order', '🛵'], ['ক্যান্টিন', 'Canteen', '🏫'],
      ['পার্টি / ট্রিট', 'Party / Treat', '🎉'],
    ],
  },
  {
    id: 'medicine', bn: 'ওষুধ ও স্বাস্থ্য', en: 'Medicine & Health', icon: '💊', color: ['#43e97b', '#38a3a5'],
    items: [
      ['ওষুধ', 'Medicine', '💊'], ['জ্বর / ব্যথার ওষুধ', 'Fever / Pain Medicine', '🌡️'], ['গ্যাস / অম্বলের ওষুধ', 'Gastric Medicine', '💊'],
      ['সর্দি-কাশির ওষুধ', 'Cold & Cough Medicine', '🤧'], ['প্রেসার / সুগারের ওষুধ', 'BP / Sugar Medicine', '🩸'],
      ['ভিটামিন', 'Vitamins', '🍊'], ['ডাক্তারের ফি', 'Doctor Fee', '👨‍⚕️'], ['হাসপাতাল', 'Hospital', '🏥'],
      ['ব্লাড টেস্ট', 'Blood Test', '🧪'], ['এক্স-রে / স্ক্যান', 'X-Ray / Scan', '🩻'], ['দাঁতের ডাক্তার', 'Dentist', '🦷'],
      ['চোখের ডাক্তার', 'Eye Checkup', '👁️'], ['চশমা', 'Spectacles', '👓'], ['ইনজেকশন / টিকা', 'Injection / Vaccine', '💉'],
      ['ফার্স্ট এইড', 'First Aid', '🩹'], ['মাস্ক / স্যানিটাইজার', 'Mask / Sanitizer', '😷'], ['ফিজিওথেরাপি', 'Physiotherapy', '🦵'],
      ['হোমিওপ্যাথি / আয়ুর্বেদ', 'Homeopathy / Ayurveda', '🌿'], ['অ্যাম্বুলেন্স', 'Ambulance', '🚑'],
      ['হেলথ ইন্সুরেন্স', 'Health Insurance', '🛡️'], ['মেডিক্যাল যন্ত্র', 'Medical Device', '🩺'],
    ],
  },
  {
    id: 'transport', bn: 'যাতায়াত', en: 'Transport', icon: '🚌', color: ['#4facfe', '#00c6fb'],
    items: [
      ['বাস', 'Bus', '🚌'], ['অটো', 'Auto', '🛺'], ['টোটো', 'Toto / E-Rickshaw', '🛺'], ['রিকশা', 'Rickshaw', '🚲'],
      ['ট্যাক্সি / ক্যাব', 'Taxi / Cab', '🚕'], ['বাইক ট্যাক্সি', 'Bike Taxi', '🏍️'], ['ট্রেন', 'Train', '🚆'],
      ['মেট্রো', 'Metro', '🚇'], ['লোকাল ট্রেনের মান্থলি', 'Train Monthly Pass', '🎫'], ['ফেরি / লঞ্চ', 'Ferry / Launch', '⛴️'],
      ['প্লেন', 'Flight', '✈️'], ['পেট্রোল', 'Petrol', '⛽'], ['ডিজেল', 'Diesel', '⛽'], ['সিএনজি', 'CNG', '🔋'],
      ['ইলেকট্রিক চার্জিং', 'EV Charging', '🔌'], ['পার্কিং', 'Parking', '🅿️'], ['টোল', 'Toll', '🛣️'],
      ['বাইক সার্ভিসিং', 'Bike Service', '🏍️'], ['গাড়ি সার্ভিসিং', 'Car Service', '🚗'], ['পাংচার / রিপেয়ার', 'Puncture / Repair', '🔧'],
      ['গাড়ির ইন্সুরেন্স', 'Vehicle Insurance', '🛡️'], ['সাইকেল রিপেয়ার', 'Cycle Repair', '🚲'],
    ],
  },
  {
    id: 'bills', bn: 'বিল ও রিচার্জ', en: 'Bills & Recharge', icon: '💡', color: ['#f7971e', '#ffd200'],
    items: [
      ['ইলেকট্রিক বিল', 'Electricity Bill', '💡'], ['জলের বিল', 'Water Bill', '🚰'], ['গ্যাস সিলিন্ডার', 'Gas Cylinder', '🔥'],
      ['মোবাইল রিচার্জ', 'Mobile Recharge', '📱'], ['ইন্টারনেট / ওয়াইফাই', 'Internet / WiFi', '📶'],
      ['ডিশ / কেবল টিভি', 'DTH / Cable TV', '📺'], ['ল্যান্ডলাইন', 'Landline', '☎️'], ['মেইনটেন্যান্স চার্জ', 'Maintenance Charge', '🏢'],
      ['পৌরসভা ট্যাক্স', 'Municipal Tax', '🏛️'], ['কেরোসিন', 'Kerosene', '🛢️'], ['ইনভার্টার / ব্যাটারি', 'Inverter / Battery', '🔋'],
    ],
  },
  {
    id: 'home', bn: 'বাড়ি ও ভাড়া', en: 'Home & Rent', icon: '🏠', color: ['#a18cd1', '#fbc2eb'],
    items: [
      ['বাড়ি ভাড়া', 'House Rent', '🏠'], ['মেস / পিজি ভাড়া', 'Mess / PG Rent', '🛏️'], ['কাজের লোকের মাইনে', 'Maid Salary', '🧹'],
      ['রান্নার লোক', 'Cook Salary', '👩‍🍳'], ['দারোয়ান / সিকিউরিটি', 'Security', '💂'], ['বাড়ি মেরামত', 'Home Repair', '🔨'],
      ['মিস্ত্রি', 'Mason', '🧱'], ['প্লাম্বার', 'Plumber', '🚿'], ['ইলেকট্রিশিয়ান', 'Electrician', '🔌'],
      ['রং করা', 'Painting', '🎨'], ['আসবাবপত্র', 'Furniture', '🛋️'], ['ছুতোর / কাঠমিস্ত্রি', 'Carpenter', '🪚'],
      ['পর্দা / বিছানার চাদর', 'Curtain / Bedsheet', '🛏️'], ['গাছ / বাগান', 'Plants / Garden', '🪴'], ['পেস্ট কন্ট্রোল', 'Pest Control', '🐜'],
      ['ঘর সাজানো', 'Home Decor', '🖼️'], ['জমি / প্রপার্টি ট্যাক্স', 'Property Tax', '📜'],
    ],
  },
  {
    id: 'household', bn: 'সংসারের জিনিস', en: 'Household Items', icon: '🧺', color: ['#30cfd0', '#5b6cf0'],
    items: [
      ['ডিটারজেন্ট / সাবান গুঁড়ো', 'Detergent', '🧺'], ['বাসন মাজার সাবান', 'Dishwash', '🍽️'], ['ফ্লোর ক্লিনার / ফিনাইল', 'Floor Cleaner', '🧴'],
      ['টয়লেট ক্লিনার', 'Toilet Cleaner', '🚽'], ['ঝাঁটা / মপ', 'Broom / Mop', '🧹'], ['বালতি / মগ', 'Bucket / Mug', '🪣'],
      ['বাসনপত্র', 'Utensils', '🍳'], ['লাইট / বাল্ব', 'Light / Bulb', '💡'], ['মশার ধূপ / লিকুইড', 'Mosquito Repellent', '🦟'],
      ['মশারি', 'Mosquito Net', '🕸️'], ['টিস্যু পেপার', 'Tissue Paper', '🧻'], ['দেশলাই / লাইটার', 'Matchbox / Lighter', '🔥'],
      ['মোমবাতি', 'Candle', '🕯️'], ['ব্যাটারি (সেল)', 'Batteries', '🔋'], ['প্লাস্টিকের জিনিস', 'Plastic Items', '🧃'],
      ['তালা / চাবি', 'Lock / Key', '🔒'], ['সুই-সুতো', 'Needle & Thread', '🪡'], ['গার্বেজ ব্যাগ', 'Garbage Bag', '🗑️'], ['ধূপকাঠি', 'Incense Sticks', '🪔'],
    ],
  },
  {
    id: 'clothes', bn: 'জামাকাপড় ও শপিং', en: 'Clothes & Shopping', icon: '👕', color: ['#f093fb', '#f5576c'],
    items: [
      ['শার্ট', 'Shirt', '👔'], ['টি-শার্ট', 'T-Shirt', '👕'], ['প্যান্ট / জিন্স', 'Pant / Jeans', '👖'], ['শাড়ি', 'Saree', '🥻'],
      ['চুড়িদার / সালোয়ার', 'Salwar / Churidar', '👗'], ['কুর্তা / পাঞ্জাবি', 'Kurta / Panjabi', '🧥'], ['লুঙ্গি / গামছা', 'Lungi / Gamchha', '🧣'],
      ['ভেতরের জামা', 'Innerwear', '🩲'], ['শীতের পোশাক', 'Winter Wear', '🧥'], ['বাচ্চাদের জামা', 'Kids Clothes', '👶'],
      ['জুতো', 'Shoes', '👟'], ['চটি / স্যান্ডেল', 'Slippers / Sandals', '🩴'], ['ব্যাগ', 'Bag', '👜'], ['ঘড়ি', 'Watch', '⌚'],
      ['গয়না', 'Jewellery', '💍'], ['বেল্ট / মানিব্যাগ', 'Belt / Wallet', '👛'], ['ছাতা', 'Umbrella', '☂️'],
      ['দর্জি', 'Tailor', '🧵'], ['লন্ড্রি / ড্রাই ক্লিন', 'Laundry / Dry Clean', '👚'], ['অনলাইন শপিং', 'Online Shopping', '📦'],
    ],
  },
  {
    id: 'personal', bn: 'ব্যক্তিগত যত্ন', en: 'Personal Care', icon: '🧴', color: ['#ff758c', '#ff7eb3'],
    items: [
      ['সাবান', 'Soap', '🧼'], ['শ্যাম্পু', 'Shampoo', '🧴'], ['টুথপেস্ট', 'Toothpaste', '🪥'], ['টুথব্রাশ', 'Toothbrush', '🪥'],
      ['চুলের তেল', 'Hair Oil', '💆'], ['ক্রিম / লোশন', 'Cream / Lotion', '🧴'], ['পাউডার', 'Powder', '🫧'], ['ফেসওয়াশ', 'Face Wash', '🧖'],
      ['প্রসাধনী / মেকআপ', 'Cosmetics / Makeup', '💄'], ['পারফিউম / ডিও', 'Perfume / Deo', '🌸'], ['চুল কাটা / সেলুন', 'Haircut / Salon', '💇'],
      ['পার্লার', 'Beauty Parlour', '💅'], ['দাড়ি কামানো', 'Shaving', '🪒'], ['স্যানিটারি প্যাড', 'Sanitary Pad', '🩸'],
      ['চিরুনি / ক্লিপ', 'Comb / Clip', '🪮'], ['নেলকাটার', 'Nail Cutter', '✂️'],
    ],
  },
  {
    id: 'education', bn: 'পড়াশোনা', en: 'Education', icon: '📚', color: ['#667eea', '#764ba2'],
    items: [
      ['স্কুলের ফি', 'School Fee', '🏫'], ['কলেজের ফি', 'College Fee', '🎓'], ['টিউশন', 'Tuition', '👩‍🏫'], ['কোচিং', 'Coaching', '📖'],
      ['বই', 'Books', '📚'], ['খাতা', 'Notebooks', '📓'], ['পেন / পেন্সিল', 'Pen / Pencil', '✏️'], ['স্টেশনারি', 'Stationery', '📐'],
      ['পরীক্ষার ফি', 'Exam Fee', '📝'], ['ফর্ম ফিলাপ', 'Form Fill-up', '🧾'], ['অনলাইন কোর্স', 'Online Course', '💻'],
      ['স্কুল ইউনিফর্ম', 'School Uniform', '👔'], ['স্কুল ব্যাগ', 'School Bag', '🎒'], ['স্কুল ভ্যান / বাস', 'School Van / Bus', '🚐'],
      ['জেরক্স / প্রিন্ট', 'Xerox / Print', '🖨️'], ['লাইব্রেরি', 'Library', '🏛️'], ['প্রজেক্ট খরচ', 'Project Work', '🔬'],
    ],
  },
  {
    id: 'entertain', bn: 'বিনোদন', en: 'Entertainment', icon: '🎬', color: ['#fc466b', '#3f5efb'],
    items: [
      ['সিনেমা', 'Movie', '🎬'], ['ওটিটি সাবস্ক্রিপশন', 'OTT Subscription', '📺'], ['গান / মিউজিক অ্যাপ', 'Music App', '🎵'],
      ['গেম', 'Games', '🎮'], ['পিকনিক', 'Picnic', '🧺'], ['পার্টি', 'Party', '🥳'], ['কনসার্ট / অনুষ্ঠান', 'Concert / Event', '🎤'],
      ['মেলা', 'Fair / Mela', '🎡'], ['পার্ক / চিড়িয়াখানা', 'Park / Zoo', '🦁'], ['খেলাধুলো', 'Sports', '⚽'], ['ক্লাব চাঁদা', 'Club Fee', '🏆'],
      ['শখের জিনিস', 'Hobby', '🎨'], ['ম্যাগাজিন / খবরের কাগজ', 'Newspaper / Magazine', '📰'],
    ],
  },
  {
    id: 'travel', bn: 'ভ্রমণ', en: 'Travel & Trip', icon: '✈️', color: ['#00b09b', '#96c93d'],
    items: [
      ['হোটেল', 'Hotel', '🏨'], ['ট্যুর প্যাকেজ', 'Tour Package', '🧳'], ['যাতায়াতের টিকিট', 'Travel Ticket', '🎫'],
      ['গাড়ি ভাড়া', 'Car Rental', '🚙'], ['ঘোরাঘুরি / সাইটসিইং', 'Sightseeing', '🏞️'], ['গাইড', 'Guide', '🧭'],
      ['ঘুরতে গিয়ে খাওয়া', 'Food on Trip', '🍲'], ['কেনাকাটা / স্মারক', 'Souvenir', '🎁'], ['এন্ট্রি টিকিট', 'Entry Ticket', '🎟️'],
      ['ভিসা / পাসপোর্ট', 'Visa / Passport', '🛂'],
    ],
  },
  {
    id: 'family', bn: 'পরিবার ও শিশু', en: 'Family & Kids', icon: '👨‍👩‍👧', color: ['#ffecd2', '#fcb69f'],
    items: [
      ['বেবি ফুড', 'Baby Food', '🍼'], ['ডায়াপার', 'Diapers', '👶'], ['খেলনা', 'Toys', '🧸'], ['বাচ্চার হাতখরচ', 'Pocket Money', '🪙'],
      ['বাবা-মায়ের জন্য', 'For Parents', '👴'], ['বাড়িতে টাকা পাঠানো', 'Money Sent Home', '📤'], ['আয়া / বেবিসিটার', 'Babysitter', '🧑‍🍼'],
      ['আত্মীয়ের বাড়ি', 'Relatives Visit', '🏡'], ['স্ত্রী / স্বামীর জন্য', 'For Spouse', '💑'],
    ],
  },
  {
    id: 'festival', bn: 'উৎসব, উপহার ও দান', en: 'Festivals, Gifts & Donation', icon: '🎁', color: ['#ee0979', '#ff6a00'],
    items: [
      ['জন্মদিনের উপহার', 'Birthday Gift', '🎂'], ['বিয়ের উপহার', 'Wedding Gift', '💐'], ['অন্নপ্রাশন / অনুষ্ঠান', 'Ceremony', '🎊'],
      ['দুর্গাপুজো', 'Durga Puja', '🪔'], ['কালীপুজো / দীপাবলি', 'Kali Puja / Diwali', '🎆'], ['সরস্বতী পুজো', 'Saraswati Puja', '🎻'],
      ['লক্ষ্মী পুজো', 'Lakshmi Puja', '🪷'], ['ঈদ', 'Eid', '🌙'], ['বড়দিন', 'Christmas', '🎄'], ['নববর্ষ', 'New Year', '🎉'],
      ['ভাইফোঁটা / রাখি', 'Bhai Phonta / Rakhi', '🧿'], ['হোলি / দোল', 'Holi / Dol', '🌈'], ['পুজোর চাঁদা', 'Puja Donation', '🙏'],
      ['ঠাকুরের জিনিস / ফুল', 'Puja Items / Flowers', '🌺'], ['মন্দির / মসজিদে দান', 'Religious Offering', '🛕'],
      ['দান / সাহায্য', 'Charity / Help', '🤲'], ['উপহার', 'Gift', '🎁'],
    ],
  },
  {
    id: 'electronics', bn: 'ইলেকট্রনিক্স', en: 'Electronics', icon: '📱', color: ['#232526', '#5c6b80'],
    items: [
      ['মোবাইল ফোন', 'Mobile Phone', '📱'], ['চার্জার / কেবল', 'Charger / Cable', '🔌'], ['ইয়ারফোন / হেডফোন', 'Earphone / Headphone', '🎧'],
      ['ল্যাপটপ / কম্পিউটার', 'Laptop / Computer', '💻'], ['টিভি', 'TV', '📺'], ['ফ্রিজ', 'Fridge', '🧊'], ['ফ্যান', 'Fan', '🌀'],
      ['এসি / কুলার', 'AC / Cooler', '❄️'], ['ওয়াশিং মেশিন', 'Washing Machine', '🫧'], ['মিক্সি / রান্নার যন্ত্র', 'Mixer / Kitchen Appliance', '🍲'],
      ['ইস্ত্রি', 'Iron', '🧺'], ['মোবাইল কভার / গ্লাস', 'Phone Cover / Glass', '🛡️'], ['মেমোরি কার্ড / পেনড্রাইভ', 'Memory Card / Pendrive', '💾'],
      ['মেরামত', 'Repair', '🛠️'], ['স্মার্ট ওয়াচ', 'Smart Watch', '⌚'],
    ],
  },
  {
    id: 'finance', bn: 'লোন, ইএমআই ও ব্যাংক', en: 'Loan, EMI & Bank', icon: '🏦', color: ['#1d976c', '#2c3e50'],
    items: [
      ['লোনের ইএমআই', 'Loan EMI', '🏦'], ['ক্রেডিট কার্ড বিল', 'Credit Card Bill', '💳'], ['ধার শোধ', 'Debt Repayment', '🤝'],
      ['কাউকে ধার দেওয়া', 'Money Lent', '📤'], ['লাইফ ইন্সুরেন্স', 'Life Insurance', '🛡️'], ['ব্যাংক চার্জ', 'Bank Charges', '🏧'],
      ['ইনকাম ট্যাক্স', 'Income Tax', '🧾'], ['সুদ', 'Interest', '📈'], ['এসআইপি / সঞ্চয়', 'SIP / Savings', '💰'],
      ['এলআইসি প্রিমিয়াম', 'LIC Premium', '📜'], ['জরিমানা / ফাইন', 'Fine / Penalty', '⚠️'],
    ],
  },
  {
    id: 'work', bn: 'কাজ ও ব্যবসা', en: 'Work & Business', icon: '💼', color: ['#536976', '#292e49'],
    items: [
      ['অফিসের জিনিস', 'Office Supplies', '🗂️'], ['প্রিন্ট / জেরক্স', 'Print / Xerox', '🖨️'], ['কুরিয়ার / পোস্ট', 'Courier / Post', '📮'],
      ['ব্যবসার মাল', 'Business Stock', '📦'], ['দোকান ভাড়া', 'Shop Rent', '🏪'], ['কর্মচারীর মাইনে', 'Staff Salary', '👷'],
      ['সফটওয়্যার / অ্যাপ', 'Software / App', '💻'], ['যন্ত্রপাতি', 'Tools', '🧰'], ['বিজ্ঞাপন', 'Advertisement', '📣'],
      ['অফিস যাতায়াত', 'Office Travel', '🚖'], ['মিটিং / ক্লায়েন্ট', 'Meeting / Client', '🤝'],
    ],
  },
  {
    id: 'fitness', bn: 'ফিটনেস ও খেলা', en: 'Fitness & Sports', icon: '🏋️', color: ['#f12711', '#f5af19'],
    items: [
      ['জিম', 'Gym', '🏋️'], ['যোগা ক্লাস', 'Yoga Class', '🧘'], ['খেলার সরঞ্জাম', 'Sports Equipment', '🏏'],
      ['সাপ্লিমেন্ট / প্রোটিন', 'Supplements / Protein', '🥤'], ['সাঁতার', 'Swimming', '🏊'], ['স্পোর্টস জুতো / পোশাক', 'Sports Shoes / Wear', '👟'],
      ['ম্যারাথন / টুর্নামেন্ট ফি', 'Tournament Fee', '🏅'],
    ],
  },
  {
    id: 'pets', bn: 'পোষা প্রাণী', en: 'Pets', icon: '🐶', color: ['#c79081', '#dfa579'],
    items: [
      ['পোষ্যের খাবার', 'Pet Food', '🦴'], ['পশু ডাক্তার', 'Vet', '🩺'], ['টিকা', 'Vaccination', '💉'],
      ['খেলনা / বেল্ট', 'Toys / Leash', '🎾'], ['গ্রুমিং', 'Grooming', '✂️'], ['মাছ / পাখির খাবার', 'Fish / Bird Food', '🐠'],
    ],
  },
  {
    id: 'habits', bn: 'পান, বিড়ি ও অভ্যাস', en: 'Paan & Habits', icon: '🚬', color: ['#757f9a', '#d7dde8'],
    items: [
      ['পান', 'Paan', '🍃'], ['সিগারেট / বিড়ি', 'Cigarette / Bidi', '🚬'], ['গুটখা / খৈনি', 'Gutkha / Khaini', '🌿'],
      ['লটারি', 'Lottery', '🎰'], ['চা-আড্ডা', 'Tea Adda', '☕'],
    ],
  },
  {
    id: 'others', bn: 'অন্যান্য', en: 'Others', icon: '🧾', color: ['#8e9eab', '#5d6d7e'],
    items: [
      ['বখশিস', 'Tips', '💵'], ['হারিয়ে গেছে', 'Lost Money', '😢'], ['ঘুষ / অতিরিক্ত চার্জ', 'Extra Charge', '💸'],
      ['সরকারি কাজ / ডকুমেন্ট', 'Govt Work / Documents', '📄'], ['উকিল / আইনি', 'Lawyer / Legal', '⚖️'],
      ['ফটো / স্টুডিও', 'Photo / Studio', '📸'], ['অন্য খরচ', 'Miscellaneous', '🧾'],
    ],
  },
];
