// हिन्दी अनुवाद — Hindi translations (keyed by the English text used in the app)

/* ---------- category, item, income source and payment names ---------- */
const HI_NAMES = {
  // categories
  'Groceries': 'किराना और बाज़ार', 'Eating Out': 'बाहर खाना', 'Medicine & Health': 'दवा और स्वास्थ्य', 'Transport': 'आना-जाना',
  'Bills & Recharge': 'बिल और रिचार्ज', 'Home & Rent': 'घर और किराया', 'Household Items': 'घरेलू सामान', 'Clothes & Shopping': 'कपड़े और शॉपिंग',
  'Personal Care': 'निजी देखभाल', 'Education': 'पढ़ाई', 'Entertainment': 'मनोरंजन', 'Travel & Trip': 'यात्रा और घूमना',
  'Family & Kids': 'परिवार और बच्चे', 'Festivals, Gifts & Donation': 'त्योहार, उपहार और दान', 'Electronics': 'इलेक्ट्रॉनिक्स',
  'Loan, EMI & Bank': 'लोन, EMI और बैंक', 'Work & Business': 'काम और व्यापार', 'Fitness & Sports': 'फिटनेस और खेल', 'Pets': 'पालतू जानवर',
  'Paan & Habits': 'पान और आदतें', 'Others': 'अन्य', 'Other': 'अन्य',

  // groceries
  'Rice': 'चावल', 'Atta / Flour': 'आटा', 'Maida': 'मैदा', 'Suji / Semolina': 'सूजी', 'Dal / Lentils': 'दाल', 'Mustard Oil': 'सरसों का तेल',
  'Refined Oil': 'रिफाइंड तेल', 'Salt': 'नमक', 'Sugar': 'चीनी', 'Jaggery': 'गुड़', 'Spices': 'मसाले', 'Turmeric': 'हल्दी', 'Chilli': 'मिर्च',
  'Cumin': 'जीरा', 'Onion': 'प्याज़', 'Potato': 'आलू', 'Garlic': 'लहसुन', 'Ginger': 'अदरक', 'Vegetables': 'सब्ज़ी', 'Leafy Greens': 'साग',
  'Tomato': 'टमाटर', 'Fruits': 'फल', 'Banana': 'केला', 'Fish': 'मछली', 'Prawn': 'झींगा', 'Chicken': 'चिकन', 'Mutton': 'मटन', 'Eggs': 'अंडे',
  'Milk': 'दूध', 'Curd': 'दही', 'Paneer': 'पनीर', 'Butter': 'मक्खन', 'Ghee': 'घी', 'Bread': 'ब्रेड', 'Biscuits': 'बिस्कुट',
  'Puffed Rice / Muri': 'मुरमुरे', 'Flattened Rice / Chira': 'पोहा', 'Noodles': 'नूडल्स', 'Tea Leaves': 'चायपत्ती', 'Coffee': 'कॉफ़ी',
  'Sauce / Pickle': 'सॉस / अचार', 'Dry Fruits': 'सूखे मेवे', 'Drinking Water': 'पीने का पानी', 'Cold Drinks': 'कोल्ड ड्रिंक',
  'Chips / Snacks': 'चिप्स / नमकीन', 'Sweets': 'मिठाई', 'Ice': 'बर्फ़',

  // eating out
  'Breakfast': 'नाश्ता', 'Lunch': 'दोपहर का खाना', 'Dinner': 'रात का खाना', 'Tiffin': 'टिफ़िन', 'Tea': 'चाय', 'Phuchka': 'गोलगप्पे',
  'Roll / Chowmein': 'रोल / चाउमीन', 'Momo': 'मोमो', 'Biryani': 'बिरयानी', 'Pizza': 'पिज़्ज़ा', 'Burger': 'बर्गर', 'Snacks / Singara': 'समोसा / नाश्ता',
  'Sweet Shop': 'मिठाई की दुकान', 'Ice Cream': 'आइसक्रीम', 'Juice': 'जूस', 'Restaurant': 'रेस्टोरेंट', 'Online Food Order': 'ऑनलाइन खाना ऑर्डर',
  'Canteen': 'कैंटीन', 'Party / Treat': 'पार्टी / ट्रीट',

  // medicine
  'Medicine': 'दवा', 'Fever / Pain Medicine': 'बुखार / दर्द की दवा', 'Gastric Medicine': 'गैस / एसिडिटी की दवा', 'Cold & Cough Medicine': 'सर्दी-खांसी की दवा',
  'BP / Sugar Medicine': 'BP / शुगर की दवा', 'Vitamins': 'विटामिन', 'Doctor Fee': 'डॉक्टर फीस', 'Hospital': 'अस्पताल', 'Blood Test': 'ब्लड टेस्ट',
  'X-Ray / Scan': 'एक्स-रे / स्कैन', 'Dentist': 'दाँत का डॉक्टर', 'Eye Checkup': 'आँखों की जाँच', 'Spectacles': 'चश्मा', 'Injection / Vaccine': 'इंजेक्शन / टीका',
  'First Aid': 'प्राथमिक उपचार', 'Mask / Sanitizer': 'मास्क / सैनिटाइज़र', 'Physiotherapy': 'फिजियोथेरेपी', 'Homeopathy / Ayurveda': 'होम्योपैथी / आयुर्वेद',
  'Ambulance': 'एम्बुलेंस', 'Health Insurance': 'हेल्थ इंश्योरेंस', 'Medical Device': 'मेडिकल उपकरण',

  // transport
  'Bus': 'बस', 'Auto': 'ऑटो', 'Toto / E-Rickshaw': 'ई-रिक्शा', 'Rickshaw': 'रिक्शा', 'Taxi / Cab': 'टैक्सी / कैब', 'Bike Taxi': 'बाइक टैक्सी',
  'Train': 'ट्रेन', 'Metro': 'मेट्रो', 'Train Monthly Pass': 'ट्रेन मासिक पास', 'Ferry / Launch': 'फेरी / नाव', 'Flight': 'हवाई जहाज़',
  'Petrol': 'पेट्रोल', 'Diesel': 'डीज़ल', 'CNG': 'CNG', 'EV Charging': 'EV चार्जिंग', 'Parking': 'पार्किंग', 'Toll': 'टोल',
  'Bike Service': 'बाइक सर्विस', 'Car Service': 'कार सर्विस', 'Puncture / Repair': 'पंक्चर / मरम्मत', 'Vehicle Insurance': 'गाड़ी का इंश्योरेंस',
  'Cycle Repair': 'साइकिल मरम्मत',

  // bills
  'Electricity Bill': 'बिजली बिल', 'Water Bill': 'पानी का बिल', 'Gas Cylinder': 'गैस सिलेंडर', 'Mobile Recharge': 'मोबाइल रिचार्ज',
  'Internet / WiFi': 'इंटरनेट / वाईफ़ाई', 'DTH / Cable TV': 'DTH / केबल टीवी', 'Landline': 'लैंडलाइन', 'Maintenance Charge': 'मेंटेनेंस चार्ज',
  'Municipal Tax': 'नगरपालिका टैक्स', 'Kerosene': 'मिट्टी का तेल', 'Inverter / Battery': 'इन्वर्टर / बैटरी',

  // home
  'House Rent': 'घर का किराया', 'Mess / PG Rent': 'मेस / PG किराया', 'Maid Salary': 'कामवाली की तनख़्वाह', 'Cook Salary': 'रसोइए की तनख़्वाह',
  'Security': 'चौकीदार / सिक्योरिटी', 'Home Repair': 'घर की मरम्मत', 'Mason': 'मिस्त्री', 'Plumber': 'प्लंबर', 'Electrician': 'इलेक्ट्रीशियन',
  'Painting': 'पेंटिंग', 'Furniture': 'फ़र्नीचर', 'Carpenter': 'बढ़ई', 'Curtain / Bedsheet': 'पर्दे / चादर', 'Plants / Garden': 'पौधे / बगीचा',
  'Pest Control': 'पेस्ट कंट्रोल', 'Home Decor': 'घर की सजावट', 'Property Tax': 'प्रॉपर्टी टैक्स',

  // household
  'Detergent': 'डिटर्जेंट', 'Dishwash': 'बर्तन धोने का साबुन', 'Floor Cleaner': 'फ़र्श क्लीनर', 'Toilet Cleaner': 'टॉयलेट क्लीनर',
  'Broom / Mop': 'झाड़ू / पोछा', 'Bucket / Mug': 'बाल्टी / मग', 'Utensils': 'बर्तन', 'Light / Bulb': 'लाइट / बल्ब',
  'Mosquito Repellent': 'मच्छर भगाने वाली दवा', 'Mosquito Net': 'मच्छरदानी', 'Tissue Paper': 'टिशू पेपर', 'Matchbox / Lighter': 'माचिस / लाइटर',
  'Candle': 'मोमबत्ती', 'Batteries': 'बैटरी (सेल)', 'Plastic Items': 'प्लास्टिक का सामान', 'Lock / Key': 'ताला / चाबी', 'Needle & Thread': 'सुई-धागा',
  'Garbage Bag': 'कूड़े का बैग', 'Incense Sticks': 'अगरबत्ती',

  // clothes
  'Shirt': 'शर्ट', 'T-Shirt': 'टी-शर्ट', 'Pant / Jeans': 'पैंट / जींस', 'Saree': 'साड़ी', 'Salwar / Churidar': 'सलवार / चूड़ीदार',
  'Kurta / Panjabi': 'कुर्ता', 'Lungi / Gamchha': 'लुंगी / गमछा', 'Innerwear': 'अंदरूनी कपड़े', 'Winter Wear': 'गर्म कपड़े', 'Kids Clothes': 'बच्चों के कपड़े',
  'Shoes': 'जूते', 'Slippers / Sandals': 'चप्पल / सैंडल', 'Bag': 'बैग', 'Watch': 'घड़ी', 'Jewellery': 'गहने', 'Belt / Wallet': 'बेल्ट / बटुआ',
  'Umbrella': 'छाता', 'Tailor': 'दर्ज़ी', 'Laundry / Dry Clean': 'धुलाई / ड्राई क्लीन', 'Online Shopping': 'ऑनलाइन शॉपिंग',

  // personal care
  'Soap': 'साबुन', 'Shampoo': 'शैम्पू', 'Toothpaste': 'टूथपेस्ट', 'Toothbrush': 'टूथब्रश', 'Hair Oil': 'बालों का तेल', 'Cream / Lotion': 'क्रीम / लोशन',
  'Powder': 'पाउडर', 'Face Wash': 'फ़ेस वॉश', 'Cosmetics / Makeup': 'मेकअप', 'Perfume / Deo': 'परफ़्यूम / डियो', 'Haircut / Salon': 'बाल कटाई / सैलून',
  'Beauty Parlour': 'ब्यूटी पार्लर', 'Shaving': 'शेविंग', 'Sanitary Pad': 'सैनिटरी पैड', 'Comb / Clip': 'कंघी / क्लिप', 'Nail Cutter': 'नेल कटर',

  // education
  'School Fee': 'स्कूल फीस', 'College Fee': 'कॉलेज फीस', 'Tuition': 'ट्यूशन', 'Coaching': 'कोचिंग', 'Books': 'किताबें', 'Notebooks': 'कॉपियाँ',
  'Pen / Pencil': 'पेन / पेंसिल', 'Stationery': 'स्टेशनरी', 'Exam Fee': 'परीक्षा फीस', 'Form Fill-up': 'फ़ॉर्म भरना', 'Online Course': 'ऑनलाइन कोर्स',
  'School Uniform': 'स्कूल यूनिफ़ॉर्म', 'School Bag': 'स्कूल बैग', 'School Van / Bus': 'स्कूल वैन / बस', 'Xerox / Print': 'ज़ेरॉक्स / प्रिंट',
  'Library': 'लाइब्रेरी', 'Project Work': 'प्रोजेक्ट का खर्च',

  // entertainment
  'Movie': 'फ़िल्म', 'OTT Subscription': 'OTT सब्सक्रिप्शन', 'Music App': 'म्यूज़िक ऐप', 'Games': 'गेम्स', 'Picnic': 'पिकनिक', 'Party': 'पार्टी',
  'Concert / Event': 'कॉन्सर्ट / कार्यक्रम', 'Fair / Mela': 'मेला', 'Park / Zoo': 'पार्क / चिड़ियाघर', 'Sports': 'खेल', 'Club Fee': 'क्लब फीस',
  'Hobby': 'शौक', 'Newspaper / Magazine': 'अख़बार / पत्रिका',

  // travel
  'Hotel': 'होटल', 'Tour Package': 'टूर पैकेज', 'Travel Ticket': 'यात्रा टिकट', 'Car Rental': 'किराए की गाड़ी', 'Sightseeing': 'घूमना-फिरना',
  'Guide': 'गाइड', 'Food on Trip': 'सफ़र में खाना', 'Souvenir': 'यादगार सामान', 'Entry Ticket': 'प्रवेश टिकट', 'Visa / Passport': 'वीज़ा / पासपोर्ट',

  // family
  'Baby Food': 'बच्चों का खाना', 'Diapers': 'डायपर', 'Toys': 'खिलौने', 'Pocket Money': 'जेब ख़र्च', 'For Parents': 'माता-पिता के लिए',
  'Money Sent Home': 'घर भेजे पैसे', 'Babysitter': 'आया', 'Relatives Visit': 'रिश्तेदारों के यहाँ', 'For Spouse': 'पति / पत्नी के लिए',

  // festivals
  'Birthday Gift': 'जन्मदिन का उपहार', 'Wedding Gift': 'शादी का उपहार', 'Ceremony': 'समारोह', 'Durga Puja': 'दुर्गा पूजा',
  'Kali Puja / Diwali': 'काली पूजा / दिवाली', 'Saraswati Puja': 'सरस्वती पूजा', 'Lakshmi Puja': 'लक्ष्मी पूजा', 'Eid': 'ईद', 'Christmas': 'क्रिसमस',
  'New Year': 'नया साल', 'Bhai Phonta / Rakhi': 'भाई दूज / राखी', 'Holi / Dol': 'होली', 'Puja Donation': 'पूजा का चंदा',
  'Puja Items / Flowers': 'पूजा सामग्री / फूल', 'Religious Offering': 'मंदिर / मस्जिद में दान', 'Charity / Help': 'दान / मदद', 'Gift': 'उपहार',

  // electronics
  'Mobile Phone': 'मोबाइल फ़ोन', 'Charger / Cable': 'चार्जर / केबल', 'Earphone / Headphone': 'ईयरफ़ोन / हेडफ़ोन', 'Laptop / Computer': 'लैपटॉप / कंप्यूटर',
  'TV': 'टीवी', 'Fridge': 'फ्रिज', 'Fan': 'पंखा', 'AC / Cooler': 'AC / कूलर', 'Washing Machine': 'वॉशिंग मशीन', 'Mixer / Kitchen Appliance': 'मिक्सर / रसोई उपकरण',
  'Iron': 'प्रेस (इस्त्री)', 'Phone Cover / Glass': 'फ़ोन कवर / ग्लास', 'Memory Card / Pendrive': 'मेमोरी कार्ड / पेनड्राइव', 'Repair': 'मरम्मत',
  'Smart Watch': 'स्मार्ट वॉच',

  // finance
  'Loan EMI': 'लोन की EMI', 'Credit Card Bill': 'क्रेडिट कार्ड बिल', 'Debt Repayment': 'उधार चुकाना', 'Money Lent': 'किसी को उधार दिया',
  'Life Insurance': 'जीवन बीमा', 'Bank Charges': 'बैंक चार्ज', 'Income Tax': 'इनकम टैक्स', 'Interest': 'ब्याज', 'SIP / Savings': 'SIP / बचत',
  'LIC Premium': 'LIC प्रीमियम', 'Fine / Penalty': 'जुर्माना',

  // work
  'Office Supplies': 'ऑफ़िस का सामान', 'Print / Xerox': 'प्रिंट / ज़ेरॉक्स', 'Courier / Post': 'कूरियर / डाक', 'Business Stock': 'व्यापार का माल',
  'Shop Rent': 'दुकान का किराया', 'Staff Salary': 'कर्मचारी वेतन', 'Software / App': 'सॉफ़्टवेयर / ऐप', 'Tools': 'औज़ार', 'Advertisement': 'विज्ञापन',
  'Office Travel': 'ऑफ़िस आना-जाना', 'Meeting / Client': 'मीटिंग / क्लाइंट',

  // fitness
  'Gym': 'जिम', 'Yoga Class': 'योग क्लास', 'Sports Equipment': 'खेल का सामान', 'Supplements / Protein': 'सप्लीमेंट / प्रोटीन', 'Swimming': 'तैराकी',
  'Sports Shoes / Wear': 'स्पोर्ट्स जूते / कपड़े', 'Tournament Fee': 'टूर्नामेंट फीस',

  // pets
  'Pet Food': 'पालतू का खाना', 'Vet': 'पशु डॉक्टर', 'Vaccination': 'टीकाकरण', 'Toys / Leash': 'खिलौने / पट्टा', 'Grooming': 'ग्रूमिंग',
  'Fish / Bird Food': 'मछली / पक्षी का दाना',

  // habits
  'Paan': 'पान', 'Cigarette / Bidi': 'सिगरेट / बीड़ी', 'Gutkha / Khaini': 'गुटखा / खैनी', 'Lottery': 'लॉटरी', 'Tea Adda': 'चाय-गपशप',

  // others
  'Tips': 'टिप', 'Lost Money': 'पैसे खो गए', 'Extra Charge': 'अतिरिक्त चार्ज', 'Govt Work / Documents': 'सरकारी काम / दस्तावेज़',
  'Lawyer / Legal': 'वकील / क़ानूनी', 'Photo / Studio': 'फ़ोटो / स्टूडियो', 'Miscellaneous': 'अन्य ख़र्च',

  // added December 2026
  'Mustard Seeds / Poppy': 'राई / खसखस', 'Besan / Gram Flour': 'बेसन', 'Soya Chunks': 'सोया बड़ी',
  'Peanuts': 'मूंगफली', 'Coconut': 'नारियल', 'Lemon': 'नींबू',
  'Mushroom': 'मशरूम', 'Dry Fish': 'सूखी मछली', 'Crab': 'केकड़ा',
  'Honey': 'शहद', 'Jam': 'जैम', 'Cornflakes / Oats': 'कॉर्नफ़्लेक्स / ओट्स',
  'Frozen Food': 'फ़्रोज़न खाना', 'Dosa / South Indian': 'डोसा / साउथ इंडियन', 'Chinese Food': 'चाइनीज़ खाना',
  'Thali / Meals': 'थाली / भोजन', 'Jhalmuri / Chaat': 'झालमुड़ी / चाट', 'Cake / Bakery': 'केक / बेकरी',
  'Lassi / Milkshake': 'लस्सी / मिल्कशेक', 'Dhaba': 'ढाबा', 'Ointment': 'मरहम',
  'Eye / Ear Drops': 'आँख / कान की दवा', 'Sugar Test Strips': 'शुगर टेस्ट स्ट्रिप', 'ECG / Other Tests': 'ECG / अन्य जाँच',
  'Child Specialist': 'बच्चों के डॉक्टर', 'Gynaecologist': 'स्त्री रोग विशेषज्ञ', 'Operation / Surgery': 'ऑपरेशन',
  'Nurse / Attendant': 'नर्स / सहायक', 'Online Doctor': 'ऑनलाइन डॉक्टर', 'FASTag Recharge': 'फ़ास्टैग रिचार्ज',
  'Engine Oil': 'इंजन ऑयल', 'Tyre': 'टायर', 'Car / Bike Wash': 'गाड़ी धुलाई',
  'Pollution Check': 'प्रदूषण जाँच', 'Driving Licence / RTO': 'ड्राइविंग लाइसेंस / RTO', 'Boat': 'नाव',
  'Goods Tempo / Shifting': 'सामान ढोने का टेम्पो', 'Piped Gas': 'पाइपलाइन गैस', 'Garbage Collection': 'कूड़ा उठाने का चार्ज',
  'Prepaid Meter Recharge': 'प्रीपेड मीटर रिचार्ज', 'Rent Advance / Deposit': 'किराए का एडवांस', 'Broker Fee': 'दलाली',
  'House Shifting / Packers': 'घर बदलना / पैकर्स', 'Cement / Sand / Bricks': 'सीमेंट / रेत / ईंट', 'Tiles / Marble': 'टाइल्स / मार्बल',
  'Water Tank Cleaning': 'पानी की टंकी सफ़ाई', 'Hardware / Sanitary Items': 'हार्डवेयर / सैनिटरी सामान', 'Water Filter / RO Service': 'पानी का फ़िल्टर / RO',
  'Room Freshener': 'रूम फ़्रेशनर', 'Hanger / Clothes Clip': 'हैंगर / क्लिप', 'Containers / Boxes': 'डिब्बे / बक्से',
  'Doormat': 'पायदान', 'Foil / Cling Wrap': 'फ़ॉयल / रैप', 'Socks': 'मोज़े',
  'Nightwear': 'रात के कपड़े', 'Cap / Hat': 'टोपी', 'Sunglasses': 'धूप का चश्मा',
  'Raincoat': 'रेनकोट', 'Ironing / Press': 'कपड़े प्रेस', 'Sunscreen': 'सनस्क्रीन',
  'Hair Colour / Mehendi': 'बालों का रंग / मेहंदी', 'Hand Wash': 'हैंडवॉश', 'Lip Balm': 'लिप बाम',
  'Massage / Spa': 'मालिश / स्पा', 'Contact Lens': 'कॉन्टैक्ट लेंस', 'Admission Fee': 'दाख़िला फ़ीस',
  'Hostel Fee': 'हॉस्टल फ़ीस', 'Test Series / Mock Test': 'टेस्ट सीरीज़', 'School Trip': 'स्कूल ट्रिप',
  'Story Books / Novels': 'कहानी की किताबें', 'Theatre / Drama': 'नाटक / थिएटर', 'Match Ticket': 'मैच टिकट',
  'Gaming Zone': 'गेमिंग ज़ोन', 'Photography': 'फ़ोटोग्राफ़ी', 'Pilgrimage': 'तीर्थ यात्रा',
  'Suitcase / Luggage': 'सूटकेस / सामान', 'Porter': 'कुली', 'Travel Insurance': 'यात्रा बीमा',
  'Trekking / Camping Gear': 'ट्रेकिंग / कैंपिंग सामान', 'Kids\' Tiffin / Snacks': 'बच्चों का टिफ़िन', 'Baby Products': 'बेबी प्रोडक्ट',
  'Child\'s Birthday Party': 'बच्चे का जन्मदिन', 'Elder Care': 'बुज़ुर्गों की देखभाल', 'Poila Baishakh': 'पोइला बैसाख (बांग्ला नववर्ष)',
  'Jamai Sasthi': 'जमाई षष्ठी', 'Rath Yatra': 'रथ यात्रा', 'Ganesh Puja': 'गणेश पूजा',
  'Chhath Puja': 'छठ पूजा', 'Navratri / Dussehra': 'नवरात्रि / दशहरा', 'Ramadan / Iftar': 'रमज़ान / इफ़्तार',
  'Festival Shopping': 'त्योहार की ख़रीदारी', 'Speaker': 'स्पीकर', 'Power Bank': 'पावर बैंक',
  'Printer / Ink': 'प्रिंटर / स्याही', 'Geyser': 'गीज़र', 'Wi-Fi Router': 'वाई-फ़ाई राउटर',
  'Tablet': 'टैबलेट', 'Camera': 'कैमरा', 'Gold Purchase': 'सोना ख़रीदना',
  'FD / RD': 'FD / RD', 'Post Office Savings': 'डाकघर बचत', 'Samiti Instalment': 'समिति की किस्त',
  'Shares / Stocks': 'शेयर ख़रीदना', 'Loan Processing Fee': 'लोन प्रोसेसिंग फ़ीस', 'Packaging': 'पैकेजिंग',
  'Goods Transport': 'माल ढुलाई', 'Trade Licence / GST': 'ट्रेड लाइसेंस / GST', 'Labour Wages': 'मज़दूरी',
  'Banner / Visiting Card': 'बैनर / विज़िटिंग कार्ड', 'Website / Domain': 'वेबसाइट / डोमेन', 'Dance Class': 'डांस क्लास',
  'Karate / Martial Arts': 'कराटे', 'Dietitian': 'डायटीशियन', 'Cat Litter': 'बिल्ली का लिटर',
  'Pet Medicine': 'पालतू की दवा', 'Pet Boarding': 'पालतू रखने का ख़र्च', 'Aquarium': 'एक्वेरियम',
  'Alcohol': 'शराब', 'Supari / Pan Masala': 'सुपारी / पान मसाला', 'Hookah / Tobacco': 'हुक्का / तंबाकू',
  'Stamp Paper / Notary': 'स्टांप पेपर / नोटरी', 'Cobbler / Shoe Repair': 'मोची / जूता मरम्मत', 'Key Duplicate': 'चाबी बनवाना',
  'Police / Court Fees': 'थाना / कोर्ट का ख़र्च', 'Caterer': 'कैटरर', 'Decorator / Pandal': 'डेकोरेटर / पंडाल',
  'Venue / Hall': 'समारोह स्थल / हॉल', 'Photographer': 'फ़ोटोग्राफ़र', 'Priest': 'पुरोहित / पंडित',
  'Band / DJ': 'बैंड / डीजे', 'Invitation Cards': 'निमंत्रण कार्ड', 'Bride / Groom Clothes': 'दूल्हा-दुल्हन के कपड़े',
  'Shraddha / Last Rites': 'श्राद्ध / अंतिम संस्कार', 'Wedding & Ceremonies': 'शादी और समारोह', 'Scholarship / Stipend': 'छात्रवृत्ति / वज़ीफ़ा',
  'Govt Scheme / Allowance': 'सरकारी योजना / भत्ता', 'Shares / Mutual Fund Profit': 'शेयर / म्यूचुअल फ़ंड का मुनाफ़ा', 'Online Earning (YouTube etc.)': 'ऑनलाइन कमाई (YouTube आदि)',
  'Insurance Claim': 'बीमा का पैसा मिला',

  // subscriptions
  'Subscriptions': 'सब्सक्रिप्शन', 'OTT / Streaming (Netflix, Prime, Hotstar)': 'OTT / स्ट्रीमिंग (Netflix, Prime, Hotstar)',
  'Music (Spotify, YouTube Music)': 'संगीत (Spotify, YouTube Music)', 'YouTube Premium': 'YouTube Premium',
  'Cloud Storage (Google One, iCloud)': 'क्लाउड स्टोरेज (Google One, iCloud)', 'Shopping Membership (Amazon Prime, Flipkart Plus)': 'शॉपिंग मेंबरशिप (Amazon Prime, Flipkart Plus)',
  'Food Delivery Membership (Swiggy One, Zomato Gold)': 'फ़ूड डिलीवरी मेंबरशिप (Swiggy One, Zomato Gold)', 'Software (Microsoft 365, Canva, Adobe)': 'सॉफ़्टवेयर (Microsoft 365, Canva, Adobe)',
  'AI Tools (ChatGPT, Gemini etc.)': 'AI टूल (ChatGPT, Gemini आदि)', 'Online Learning (Unacademy, Coursera)': 'ऑनलाइन पढ़ाई (Unacademy, Coursera)',
  'News / Magazine': 'समाचार / पत्रिका', 'Gym / Fitness Membership': 'जिम / फ़िटनेस मेंबरशिप',
  'Mobile App / Game Pass': 'ऐप / गेम सब्सक्रिप्शन', 'VPN / Antivirus': 'VPN / एंटीवायरस',
  'Domain / Hosting': 'डोमेन / होस्टिंग', 'Monthly Delivery: Milk, Newspaper': 'मासिक दूध / अख़बार',
  'Other Subscription': 'अन्य सब्सक्रिप्शन',

  // income sources
  'Income': 'आय', 'Salary': 'तनख़्वाह / वेतन', 'Business': 'व्यापार', 'Freelance / Part-time': 'फ्रीलांस / पार्ट-टाइम', 'Tuition (teaching)': 'ट्यूशन पढ़ाना',
  'From family / friend (no need to return)': 'परिवार / दोस्त से मिले (लौटाने नहीं)', 'Rent received': 'किराया मिला', 'Interest / Dividend': 'ब्याज / डिविडेंड', 'Pension': 'पेंशन', 'Bonus': 'बोनस', 'Gift received': 'उपहार मिला',
  'Refund / Cashback': 'रिफ़ंड / कैशबैक', 'Sold something': 'सामान बेचा', 'Other income': 'अन्य आय',

  // payment modes
  'Cash': 'नकद', 'UPI': 'UPI', 'Card': 'कार्ड', 'Net Banking': 'नेट बैंकिंग', 'Wallet': 'वॉलेट', 'Not set': 'नहीं लिखा',
};

/* ---------- interface text ---------- */
const HI_UI = {
  'Could not save! Check storage': 'सेव नहीं हुआ! फ़ोन की स्टोरेज देखें',
  'Total spent': 'कुल ख़र्च', 'Today': 'आज', 'Yesterday': 'कल', 'Install this app': 'यह ऐप इंस्टॉल करें',
  'Get a home-screen icon, works offline': 'होम स्क्रीन पर आइकन आएगा, बिना इंटरनेट भी चलेगा', 'Install': 'इंस्टॉल',
  'Time for a backup': 'बैकअप ले लीजिए', "Don't lose your data if you change phones": 'फ़ोन बदलने पर भी हिसाब नहीं खोएगा', 'Backup': 'बैकअप',
  'Nothing recorded this month': 'इस महीने कुछ नहीं लिखा गया', 'Tap the + button to add an expense or income': 'ख़र्च या आय लिखने के लिए नीचे + दबाएँ',
  'Add expense': 'ख़र्च लिखें', 'income': 'आय', 'Day spent': 'दिन का ख़र्च', 'Delete this day': 'इस दिन का सब मिटाएँ',
  "Today's spending": 'आज का ख़र्च', 'This month': 'इस महीने', 'Last 7 days': 'पिछले 7 दिन', 'Income': 'आय', 'Delete': 'मिटाएँ',
  'Expense': 'ख़र्च', 'Add your income to see how much you saved': 'आय लिखें, तो दिखेगा कितनी बचत हुई', 'Add income': 'आय लिखें',
  'Spent more than earned': 'आय से ज़्यादा ख़र्च', 'Income and expense are equal': 'आय और ख़र्च बराबर', 'Saved this month': 'इस महीने की बचत',
  'of income': 'आय का', 'vs last month': 'पिछले महीने से', 'PDF report for this month': 'इस महीने की PDF रिपोर्ट', 'Save or print': 'सेव या प्रिंट करें',
  'Total this month': 'इस महीने का कुल ख़र्च', 'Daily avg': 'रोज़ का औसत', 'Spend days': 'ख़र्च वाले दिन', 'Highest day': 'सबसे ज़्यादा',
  'Spending by category': 'किस मद में कितना ख़र्च', 'categories': 'मद', 'Tap a category to see item details': 'मद पर दबाएँ, अंदर का हिसाब दिखेगा',
  'Paid by': 'कैसे दिया', 'Day by day': 'दिन के हिसाब से', 'Tap a bar to open that day': 'बार पर दबाएँ, उस दिन का हिसाब खुलेगा',
  'Year overview': 'साल का हिसाब', 'Income sources': 'आय कहाँ से', 'Monthly expense report': 'मासिक ख़र्च रिपोर्ट', 'Generated': 'बनाई गई',
  'Daily average': 'रोज़ का औसत', 'Days with spending': 'ख़र्च वाले दिन', 'Overspent': 'ज़्यादा ख़र्च', 'Saved': 'बचत', 'Date': 'तारीख़',
  'Source': 'स्रोत', 'Received in': 'कैसे मिला', 'Amount': 'रकम', 'Total income': 'कुल आय', 'By category': 'मद के हिसाब से',
  'Category': 'मद', 'Items': 'चीज़ें', 'Total': 'कुल', 'What & how much': 'क्या और कितना', 'Day total': 'दिन का कुल', 'Month total': 'महीने का कुल',
  'Pending loans': 'बाक़ी उधार', 'I have to pay': 'मुझे चुकाना है', 'I will get back': 'मुझे वापस मिलेगा', 'Person': 'व्यक्ति', 'Type': 'प्रकार',
  'Left': 'बाक़ी', 'Language': 'भाषा', 'Install app': 'ऐप इंस्टॉल', 'Install on this device': 'इस फ़ोन में इंस्टॉल करें',
  'Adds an icon to your home screen': 'होम स्क्रीन पर आइकन जुड़ेगा',
  'In Chrome, open the menu (⋮) and choose "Install app" / "Add to Home screen". On iPhone, tap Share (⬆️) in Safari, then "Add to Home Screen".':
    'Chrome में मेनू (⋮) खोलें और "Install app" / "Add to Home screen" चुनें। iPhone में Safari का Share (⬆️) दबाकर "Add to Home Screen" चुनें।',
  'App lock (PIN)': 'ऐप लॉक (PIN)', 'Change PIN': 'PIN बदलें', 'PIN lock is on': 'PIN लॉक चालू है',
  'Turn off fingerprint unlock': 'फ़िंगरप्रिंट से खोलना बंद करें', 'Fingerprint unlock is on': 'फ़िंगरप्रिंट से खोलना चालू है',
  'Also unlock with fingerprint': 'फ़िंगरप्रिंट से भी खोलें', "Uses your phone's fingerprint or face unlock": 'फ़ोन के फ़िंगरप्रिंट या फ़ेस लॉक से खुलेगा',
  'Not available on this phone or browser': 'इस फ़ोन / ब्राउज़र में उपलब्ध नहीं', 'Turn off PIN lock': 'PIN लॉक बंद करें', 'Set a PIN lock': 'PIN लॉक चालू करें',
  'Ask for a 4-digit PIN to open the app': 'ऐप खोलने के लिए 4 अंकों का PIN लगेगा',
  'The app asks again after 30 seconds in the background. If you forget the PIN, all data has to be reset, so keep a backup.':
    'ऐप 30 सेकंड से ज़्यादा बंद रहे तो फिर PIN माँगेगा। PIN भूल गए तो सारा हिसाब मिटाकर नए सिरे से शुरू करना होगा, इसलिए बैकअप रखें।',
  'Backup & Restore': 'बैकअप और रीस्टोर', 'save all your records (expenses, income, loans) into one file on your phone.': 'आपका सारा हिसाब (ख़र्च, आय, उधार) एक फ़ाइल में फ़ोन पर सेव करना।',
  'Restore': 'रीस्टोर', 'bring everything back from that file, e.g. on a new phone or after reinstalling.': 'फ़ोन बदलने या ऐप हटने पर उसी फ़ाइल से सारा हिसाब वापस लाना।',
  'Save a backup file to this phone': 'बैकअप फ़ाइल फ़ोन में सेव करें', 'Saved in your Downloads folder': 'Downloads फ़ोल्डर में सेव होगी',
  'last backup: ': 'आख़िरी बैकअप: ', 'never taken yet': 'अभी तक नहीं लिया', 'Send backup to WhatsApp / Drive / Email': 'बैकअप WhatsApp / Drive / Email पर भेजें',
  'Keeps a copy even if the phone is lost': 'फ़ोन खो जाए तब भी एक कॉपी रहेगी', 'Restore records from a backup file': 'बैकअप फ़ाइल से हिसाब वापस लाएँ',
  'Pick the file you saved before. Nothing here gets deleted.': 'पहले सेव की गई फ़ाइल चुनें। अभी का कुछ नहीं मिटेगा।',
  'Excel sheets': 'Excel फ़ाइलें', 'Expenses & income (CSV)': 'ख़र्च और आय (CSV)', 'Opens in Excel or Google Sheets': 'Excel या Google Sheets में खुलेगी',
  'Loans (CSV)': 'उधार (CSV)', 'Money borrowed and lent': 'लिया और दिया हुआ उधार', 'My custom entries': 'मेरी जोड़ी हुई चीज़ें',
  'Add a new category': 'नई मद जोड़ें', 'While adding an expense, tap "+ New" to add your own item.': 'ख़र्च लिखते समय सूची में न हो तो "+ नई चीज़" दबाकर अपनी चीज़ जोड़ें।',
  'Info': 'जानकारी', 'Total entries': 'कुल एंट्री', 'All-time total': 'अब तक का कुल ख़र्च', 'Tracking since': 'हिसाब शुरू हुआ',
  'Delete expenses': 'हिसाब मिटाएँ', 'Delete a month or date range': 'किसी महीने या तारीख़ों का हिसाब मिटाएँ', 'Clear the list for any period': 'किसी भी समय की सूची साफ़ करें',
  'Delete all data': 'सारा हिसाब मिटाएँ', 'All expenses, loans and custom items': 'सारे ख़र्च, उधार और अपनी जोड़ी चीज़ें',
  'Tap 🗑️ next to an expense to delete it, or the 🗑️ on a day card to delete that whole day. Tap "Undo" right after deleting to bring it back.':
    'एक ख़र्च मिटाने के लिए उसके पास 🗑️ दबाएँ, पूरे दिन का हिसाब मिटाने के लिए दिन वाले कार्ड का 🗑️। मिटाने के तुरंत बाद "वापस लाएँ" दबाने से वापस आ जाएगा।',
  'Your data stays only on this device — never uploaded.': 'आपका हिसाब सिर्फ़ इसी फ़ोन में रहता है — कहीं भेजा नहीं जाता।',
  'I borrowed': 'मैंने उधार लिया', 'Repaid': 'चुका दिया', 'Repaid on': 'चुकाया', 'I lent': 'मैंने उधार दिया', 'Got back': 'वापस मिला', 'Got back on': 'वापस मिला',
  'left': 'बाक़ी', 'of': 'कुल', 'pending': 'बाक़ी', 'Add money borrowed / lent': 'लिया / दिया उधार लिखें', 'Balance by person': 'किसके साथ कितना बाक़ी',
  'owes you': 'आपको देगा', 'you owe': 'आपको देना है', 'All': 'सब', 'Borrowed': 'लिया', 'Lent': 'दिया', 'Pending': 'बाक़ी', 'Settled': 'चुक गया',
  'Tick the box when it is fully paid back. Tap the name to edit or add a part payment.': 'पूरा चुकने पर बाईं ओर के बॉक्स में टिक करें। थोड़ा चुकाने या बदलने के लिए नाम पर दबाएँ।',
  'Nothing here': 'यहाँ कुछ नहीं', 'No loans recorded yet': 'अभी कोई उधार नहीं लिखा', 'Try another filter above': 'ऊपर का फ़िल्टर बदलकर देखें',
  'Note down money you borrow from or lend to someone': 'किसी से पैसे लिए या किसी को दिए तो यहाँ लिखें', 'Marked as pending again': 'फिर से बाक़ी में रखा गया',
  'Undo': 'वापस लाएँ', 'Edit loan': 'उधार बदलें', 'New loan record': 'नया उधार', 'Name': 'नाम', 'Note (optional)': 'नोट (चाहें तो)', 'e.g. for rent': 'जैसे: किराए के लिए',
  'Add': 'जोड़ें', 'Cancel': 'रद्द करें', 'Save': 'सेव करें', 'Paid back a part?': 'कुछ हिस्सा चुकाया?', 'Got a part back?': 'कुछ हिस्सा वापस मिला?',
  'Who did you borrow from?': 'किससे उधार लिया?', 'Who did you lend to?': 'किसे उधार दिया?', 'I have repaid this': 'मैंने चुका दिया', 'I got this money back': 'मुझे पैसे वापस मिल गए',
  'Enter an amount': 'रकम लिखें', 'Delete this record?': 'यह हिसाब मिटाएँ?', 'Deleted': 'मिटा दिया', 'Please enter a name': 'नाम लिखें', 'Pick a date': 'तारीख़ चुनें',
  'Updated': 'बदल दिया', 'saved': 'सेव हुआ', 'CSV downloaded': 'CSV डाउनलोड हुई', 'Where did the money come from?': 'पैसे कहाँ से आए?',
  'What did you spend on?': 'किस पर ख़र्च किया?', 'Choose an item': 'चीज़ चुनें', 'Edit income': 'आय बदलें', 'Edit expense': 'ख़र्च बदलें',
  'How much did you get?': 'कितने पैसे मिले?', 'How much?': 'कितना ख़र्च?', 'Pick where the money came from': 'आय का स्रोत चुनें',
  'Search all items… e.g. Rice, Bus': 'सारी चीज़ें खोजें… जैसे: चावल, बस', 'Recently used': 'हाल में इस्तेमाल', 'Pick a category': 'मद चुनें', 'items': 'चीज़ें',
  'New category': 'नई मद', 'items to choose from': 'चीज़ों में से चुनें', 'Search in this category…': 'इस मद में खोजें…', 'New item': 'नई चीज़', 'Change': 'बदलें',
  'Note (optional) — e.g. for mom': 'नोट (चाहें तो) — जैसे: माँ के लिए', 'Update': 'अपडेट करें', 'income saved': 'आय लिखी गई',
  'Name in Bangla': 'नाम (हिन्दी / बांग्ला में)', 'Name in English': 'नाम (English में)', 'Pick an icon': 'आइकन चुनें',
  'Add a category that is not in the list': 'सूची में न हो ऐसी मद जोड़ें', 'Category added': 'मद जुड़ गई', 'will be added here': 'यहाँ जुड़ेगी',
  'Forgot PIN?': 'PIN भूल गए?', 'Use fingerprint or enter PIN': 'फ़िंगरप्रिंट लगाएँ या PIN डालें', 'Enter your PIN': 'PIN डालें',
  'Too many wrong tries. Wait 30 seconds': 'बहुत बार ग़लत हुआ। 30 सेकंड रुकें', 'Too many wrong tries. Please wait a moment': 'बहुत बार ग़लत हुआ। थोड़ी देर बाद कोशिश करें',
  'Wrong PIN, try again': 'ग़लत PIN, फिर कोशिश करें', 'Choose a 4-digit PIN': 'नया 4 अंकों का PIN चुनें', 'Enter the same PIN again': 'वही PIN फिर डालें',
  "The PINs didn't match. Try again": 'दोनों PIN नहीं मिले, फिर से डालें', 'Enter your current PIN': 'अभी का PIN डालें', 'Wrong PIN': 'ग़लत PIN',
  'Could not turn on fingerprint unlock': 'फ़िंगरप्रिंट चालू नहीं हो सका', 'You can also use your PIN': 'आप PIN से भी खोल सकते हैं', 'Forgot your PIN?': 'PIN भूल गए?',
  'The only way to open the app without the PIN is to delete all data on this phone and start again. If you have a backup file, you can bring everything back later from Settings → Restore.':
    'PIN के बिना ऐप खोलने का एक ही तरीका है: इस फ़ोन का सारा हिसाब मिटाकर नए सिरे से शुरू करना। बैकअप फ़ाइल हो तो बाद में Settings → Restore से सब वापस ला सकते हैं।',
  'Delete all data and reset': 'सब मिटाकर नए सिरे से शुरू करें', 'Go back': 'वापस जाएँ', 'Are you sure?': 'क्या आप पक्का चाहते हैं?',
  'Every expense and loan record will be deleted for good. This cannot be undone.': 'सारे ख़र्च और उधार का हिसाब हमेशा के लिए मिट जाएगा। यह वापस नहीं होगा।',
  'Yes, delete everything': 'हाँ, सब मिटा दें', 'No, go back': 'नहीं, वापस जाएँ', 'Nothing to delete': 'मिटाने को कुछ नहीं', 'Restored': 'वापस आ गया',
  'Delete this income?': 'यह आय मिटाएँ?', 'Delete this expense?': 'यह ख़र्च मिटाएँ?', 'Delete everything on this day?': 'इस दिन का सारा हिसाब मिटाएँ?',
  'Delete all': 'सब मिटाएँ', 'Pick a month or a date range. Every expense in it will be deleted.': 'एक महीना या तारीख़ें चुनें। उस समय का सारा हिसाब मिट जाएगा।',
  'A month': 'एक महीना', 'Date range': 'तारीख़ से तारीख़', 'Month': 'महीना', 'From': 'से', 'To': 'तक', 'No expenses in this period': 'इस समय में कोई हिसाब नहीं',
  'Saved in Downloads: ': 'Downloads में सेव हुई: ', 'Backup shared': 'बैकअप भेजा गया', 'Could not share, use "Save" instead': 'भेजा नहीं जा सका, "सेव करें" इस्तेमाल करें',
  'Restore from backup': 'बैकअप से वापस लाएँ',
  "Next, your phone's files will open. Pick the file named <b>expense-diary-backup-…json</b> (usually in the Downloads folder).":
    'अब फ़ोन की फ़ाइलें खुलेंगी। <b>expense-diary-backup-…json</b> नाम की फ़ाइल चुनें (आमतौर पर Downloads फ़ोल्डर में होती है)।',
  'All records in the file are added here. Nothing here is deleted, and nothing is added twice.': 'फ़ाइल का सारा हिसाब यहाँ जुड़ जाएगा। अभी का कुछ नहीं मिटेगा, और कोई हिसाब दो बार नहीं जुड़ेगा।',
  'Choose file': 'फ़ाइल चुनें', 'records restored': 'हिसाब वापस आए', 'This is not a valid backup file': 'यह सही बैकअप फ़ाइल नहीं है', 'App has been reset': 'ऐप नए सिरे से शुरू हुआ',
  'Delete category?': 'मद मिटाएँ?', 'Past expenses stay, it is only removed from the list.': 'पुराने ख़र्च रहेंगे, सिर्फ़ सूची से हटेगी।',
  'Fingerprint unlock is off': 'फ़िंगरप्रिंट से खोलना बंद हुआ', 'PIN lock is off': 'PIN लॉक बंद हुआ', 'Delete everything?': 'सब कुछ मिटाएँ?',
  'All expenses, loans and custom items will be permanently deleted. Take a backup first!': 'सारे ख़र्च, उधार और अपनी जोड़ी चीज़ें हमेशा के लिए मिट जाएँगी। पहले बैकअप ले लें!',
  'Yes, delete all': 'हाँ, सब मिटाएँ', 'All data deleted': 'सारा हिसाब मिट गया', 'Nothing found. Pick a category and add a "New item".': 'कुछ नहीं मिला। मद चुनकर "नई चीज़" जोड़ें।',
  'Close Expense Diary?': 'Expense Diary बंद करें?', 'Are you sure you want to close the app?': 'क्या आप सच में ऐप बंद करना चाहते हैं?',
  'No, stay': 'नहीं, रुकें', 'Yes, close': 'हाँ, बंद करें', 'Press back once more to close': 'बंद करने के लिए एक बार और Back दबाएँ',
  'App installed!': 'ऐप इंस्टॉल हो गया!', 'expenses': 'ख़र्च', 'expense': 'ख़र्च', 'records deleted': 'हिसाब मिटाए गए', 'record deleted': 'हिसाब मिटाया गया',
  'records': 'हिसाब', 'record': 'हिसाब', 'records (expenses & income) will be deleted': 'हिसाब (ख़र्च और आय) मिट जाएँगे', 'record will be deleted': 'हिसाब मिट जाएगा',
  // navigation, header and menu
  'Daily': 'रोज़ाना', 'Monthly': 'मासिक', 'Loans': 'उधार', 'Settings': 'सेटिंग्स', 'Daily spending tracker': 'रोज़ का ख़र्च हिसाब',
  'Choose language': 'भाषा चुनें', 'Language changed': 'भाषा बदल गई', 'Close': 'बंद करें', 'repaid': 'चुकाया',
  'Paid it back?': 'उधार चुका दिया?', 'Got the money back?': 'पैसे वापस मिल गए?', 'the amount left': 'बाक़ी रकम',
  'The money you pay back is counted as an expense.': 'चुकाए गए पैसे ख़र्च में गिने जाएँगे।', 'The money you get back is counted as income.': 'वापस मिले पैसे आय में गिने जाएँगे।',
  'Paid back by': 'कैसे चुकाया', 'Got it back by': 'कैसे वापस मिला',
  '💡 Money you borrow is counted as income, and paying it back as an expense.': '💡 लिए गए पैसे आय में, और चुकाए गए पैसे ख़र्च में गिने जाएँगे।',
  '💡 Money you lend is counted as an expense, and getting it back as income.': '💡 दिए गए पैसे ख़र्च में, और वापस मिले पैसे आय में गिने जाएँगे।',
  'Change it on the Loans page': 'उधार वाले पेज से बदलें', 'Count loans in income & expense': 'उधार को आय और ख़र्च में गिनें',
  'Lending or repaying = expense · borrowing or getting back = income': 'देना या चुकाना = ख़र्च · लेना या वापस मिलना = आय',
  'Loans now count in income & expense': 'अब उधार आय-ख़र्च में गिना जा रहा है', 'Loans no longer count in income & expense': 'उधार अब आय-ख़र्च में नहीं गिना जा रहा',
  'Done': 'हो गया', 'Remove': 'हटाएँ', 'Tap the one you want to remove. Past expenses stay.': 'जिसे हटाना है उस पर दबाएँ। पुराने ख़र्च नहीं मिटेंगे।',
  'Pick an item': 'चीज़ चुनें', 'Remove this category?': 'यह मद हटाएँ?', 'Remove this item?': 'यह चीज़ हटाएँ?',
  'Your own category will be deleted. Past expenses stay.': 'आपकी जोड़ी मद मिट जाएगी। पुराने ख़र्च रहेंगे।',
  'Your own item will be deleted. Past expenses stay.': 'आपकी जोड़ी चीज़ मिट जाएगी। पुराने ख़र्च रहेंगे।',
  'It will be hidden from the list. Past expenses stay. You can bring it back from Settings → Manage list.': 'सूची से छिप जाएगी। पुराने ख़र्च रहेंगे। Settings → सूची संभालें से वापस ला सकते हैं।',
  'Category removed': 'मद हटा दी गई', 'Item removed': 'चीज़ हटा दी गई', 'Categories & items': 'मद और चीज़ें', 'Hidden': 'छिपी हुई',
  'items shown': 'चीज़ें दिख रही हैं', 'Show': 'वापस', 'Hide': 'छिपाएँ',
  "Hide or delete what you don't use. Past expenses stay. Tap a category to see its items.": 'जो काम का नहीं उसे छिपाएँ या मिटाएँ। पुराने ख़र्च रहेंगे। मद पर दबाएँ, अंदर की चीज़ें दिखेंगी।',
  'Bring back everything hidden': 'सब छिपी चीज़ें वापस लाएँ', 'Everything is back': 'सब वापस आ गया',
  'Manage list — hide, delete or bring back': 'सूची संभालें — छिपाएँ, मिटाएँ या वापस लाएँ', 'hidden right now': 'अभी छिपी हैं',
  'Remove any category or item': 'कोई भी मद या चीज़ हटा सकते हैं',
  'Search… e.g. chal, dudh, jalebi, Bus': 'खोजें… जैसे: chawal, doodh, jalebi, Bus', 'You are probably looking for': 'आप शायद यह खोज रहे हैं',
  'Matching names': 'नाम से मिले', 'No item with exactly this name — add it as a new item': 'ठीक इस नाम से कोई चीज़ नहीं — नई चीज़ के रूप में जोड़ें',
  'Not in the list on its own — add it as a new item if you like': 'सूची में अलग से नहीं है — चाहें तो नई चीज़ के रूप में जोड़ें',
  'Icon': 'आइकन', 'You can change the name, icon and category in the next step': 'नाम, आइकन और मद अगले क़दम में बदल सकते हैं',
  'Add a new item': 'नई चीज़ जोड़ें', 'New item added': 'नई चीज़ जुड़ गई', 'Tap a day to see its list': 'दिन पर दबाएँ, उस दिन की सूची खुलेगी',
  'Close all': 'सब बंद', 'Open all': 'सब खोलें', 'version': 'वर्ज़न', 'A new version of the app is ready': 'ऐप का नया अपडेट आ गया है', 'Report for this month': 'इस महीने की रिपोर्ट', 'Save PDF or share': 'PDF सेव या शेयर करें',
  'Monthly report': 'मासिक रिपोर्ट', 'How would you like the report?': 'रिपोर्ट कैसे चाहिए?', 'Share as a picture': 'तस्वीर के रूप में शेयर करें',
  'Send on WhatsApp, Facebook or any app': 'WhatsApp, Facebook या किसी भी ऐप पर भेजें', 'Share as a message': 'मैसेज के रूप में शेयर करें',
  'A short written summary': 'लिखा हुआ छोटा हिसाब', 'Save as PDF or print': 'PDF सेव या प्रिंट करें', 'Choose "Save as PDF" on the print page': 'प्रिंट वाले पेज पर "Save as PDF" चुनें',
  'Copied — paste it in any app': 'कॉपी हो गया — किसी भी ऐप में पेस्ट करें', 'Could not share': 'शेयर नहीं हो सका', 'Making the picture…': 'तस्वीर बन रही है…',
  'Picture saved in Downloads': 'तस्वीर Downloads में सेव हुई', 'Who gave it? e.g. Father, brother, friend Rahul': 'किसने दिए? जैसे: पिताजी, भाई, दोस्त राहुल', 'received': 'मिला',
};
