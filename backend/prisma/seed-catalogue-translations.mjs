/**
 * Hindi and Marathi descriptions for the catalogue added 21 Aug 2026.
 *
 * Same house style as seed-descriptions.mjs: trade and technical terms stay in
 * English (AAC, GSB, WMM, epoxy, emulsion, primer, grade), everything around
 * them reads naturally. Grades and rates are written the way a site engineer
 * would say them.
 *
 *   node prisma/seed-catalogue-translations.mjs
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const GRADES = "10 mm, 20 mm, 40 mm, 60 mm, 80 mm, 100 mm";

/** The eight sands share one shape — only the name changes. */
const sand = (hiName, mrName) => ({
  hi: `${hiName} घन मीटर के हिसाब से मिलती है, ${GRADES} — इन छह grades में। रेट प्रति घन मीटर है और हर grade का एक ही रहता है। साइट पर खुली डिलीवरी होती है; ज़्यादा मात्रा के लिए समय जानने हेतु संपर्क करें।`,
  mr: `${mrName} घन मीटरच्या हिशोबाने मिळते, ${GRADES} — या सहा grades मध्ये. रेट प्रति घन मीटर असून प्रत्येक grade साठी तोच राहतो. साइटवर सुटी डिलिव्हरी होते; जास्त प्रमाणासाठी वेळ जाणून घेण्यास संपर्क करा.`,
});

const DESCRIPTIONS = {
  /* ------------------------------------------------------------- Plaster */
  "ready-mix-plaster-m-sand": {
    hi: "M-Sand से बना single-component, तैयार-इस्तेमाल प्लास्टर, अंदर और बाहर दोनों तरफ़ के काम के लिए। पारंपरिक सीमेंट-रेत प्लास्टर की जगह इस्तेमाल होने पर हर बैच में एक जैसी गुणवत्ता, कम rebound loss, बेहतर coverage और अच्छी फ़िनिश देता है। सतह समतल करने के बाद दो परतों में लगाएँ।",
    mr: "M-Sand पासून बनवलेले single-component, वापरण्यास तयार प्लास्टर, आतील आणि बाहेरील दोन्ही कामांसाठी. पारंपरिक सिमेंट-वाळू प्लास्टरऐवजी वापरल्यास प्रत्येक बॅचमध्ये सारखीच गुणवत्ता, कमी rebound loss, अधिक चांगले coverage आणि सुंदर फिनिश देते. पृष्ठभाग समतल केल्यानंतर दोन थरांत लावा.",
  },
  "ready-mix-plaster-silica-sand": {
    hi: "Silica Sand से बना single-component, तैयार-इस्तेमाल प्लास्टर, अंदर और बाहर दोनों तरफ़ के काम के लिए। Silica grade होने से M-Sand वाले प्लास्टर से ज़्यादा महीन और चमकदार फ़िनिश मिलती है — जहाँ प्लास्टर खुला छोड़ना हो या उस पर पतली putty की परत लगनी हो, वहाँ यही बेहतर है।",
    mr: "Silica Sand पासून बनवलेले single-component, वापरण्यास तयार प्लास्टर, आतील आणि बाहेरील दोन्ही कामांसाठी. Silica grade मुळे M-Sand च्या प्लास्टरपेक्षा अधिक बारीक आणि उजळ फिनिश मिळते — जिथे प्लास्टर उघडे ठेवायचे असेल किंवा त्यावर पातळ putty चा थर द्यायचा असेल, तिथे हेच अधिक चांगले.",
  },
  "gypsum-powder": {
    hi: "अंदर की दीवारों और छत की चिकनी फ़िनिशिंग के लिए gypsum plaster powder। सीमेंट प्लास्टर से जल्दी सेट होता है, पानी से curing की ज़रूरत नहीं पड़ती, और सतह इतनी समतल छोड़ता है कि सीधे putty या पेंट किया जा सके।",
    mr: "आतील भिंती आणि छताच्या गुळगुळीत फिनिशिंगसाठी gypsum plaster powder. सिमेंट प्लास्टरपेक्षा लवकर सेट होते, पाण्याने curing करावी लागत नाही, आणि पृष्ठभाग इतका समतल राहतो की थेट putty किंवा पेंट करता येते.",
  },
  "lime-plaster": {
    hi: "पारंपरिक और restoration के काम के लिए चूने पर आधारित प्लास्टर। यह साँस लेने वाला और लचीला है, इसलिए पुरानी चिनाई के लिए उपयुक्त है — जहाँ सीमेंट प्लास्टर नमी को अंदर रोक लेता और दरारें डाल देता।",
    mr: "पारंपरिक आणि restoration कामासाठी चुन्यावर आधारित प्लास्टर. हे श्वास घेणारे आणि लवचिक असल्याने जुन्या बांधकामासाठी योग्य आहे — जिथे सिमेंट प्लास्टर ओलावा आत अडकवून भेगा पाडते.",
  },

  /* --------------------------------------------------- Engineering Sands */
  "m-sand": sand("M-Sand", "M-Sand"),
  "crush-sand": sand("Crush Sand", "Crush Sand"),
  "greet-sand": sand("Greet Sand", "Greet Sand"),
  "gsbl-sand": sand("GSBL Sand", "GSBL Sand"),
  "wmm-sand": sand("WMM Sand", "WMM Sand"),
  "rubble-sand": sand("Rubble Sand", "Rubble Sand"),
  "murum-sand": sand("Murum Sand", "Murum Sand"),
  "metal-sand": sand("Metal Sand", "Metal Sand"),

  /* ------------------------------------------------------- Bonding Agent */
  "jk-gold-bond": {
    hi: "प्लास्टर और चिनाई के लिए bonding agent, जो 1, 5, 10 और 20 किलो के पैक में मिलता है। रेट हर पैक साइज़ पर ₹125 प्रति किलो है।",
    mr: "प्लास्टर आणि बांधकामासाठी bonding agent, जो 1, 5, 10 आणि 20 किलोच्या पॅकमध्ये मिळतो. रेट प्रत्येक पॅक साइजसाठी ₹125 प्रति किलो आहे.",
  },
  "hackaid-plast": {
    hi: "Dolphin HackAid Plast एक एडवांस्ड acrylic polymer bonding agent है, जो नए और पुराने दोनों तरह के कंक्रीट पर प्लास्टर की पकड़ बेहतर बनाता है। यह प्लास्टर और कंक्रीट के बीच मज़बूत जोड़ बनाता है, और प्लास्टर सूखने के साथ पकड़ और बढ़ती जाती है। दीवार साँस लेती रहती है — अंदर की नमी बाहर निकलती है और बाहर का पानी अंदर नहीं आता। rebound loss कम होने से plastering का काम तेज़ी से होता है।",
    mr: "Dolphin HackAid Plast हा प्रगत acrylic polymer bonding agent आहे, जो नवीन आणि जुन्या दोन्ही प्रकारच्या काँक्रीटवर प्लास्टरची पकड सुधारतो. तो प्लास्टर आणि काँक्रीटमध्ये मजबूत जोड तयार करतो, आणि प्लास्टर वाळत जाईल तशी पकड आणखी वाढते. भिंत श्वास घेत राहते — आतील ओलावा बाहेर पडतो आणि बाहेरचे पाणी आत येत नाही. rebound loss कमी झाल्याने plastering चे काम वेगाने होते.",
  },

  /* -------------------------------------------------------------- Paints */
  "water-primer": {
    hi: "अंदर और बाहर की दीवारों के लिए पानी-आधारित primer, जो फ़िनिश कोट से पहले सतह को सील कर देता है।",
    mr: "आतील आणि बाहेरील भिंतींसाठी पाणी-आधारित primer, जो फिनिश कोटच्या आधी पृष्ठभाग सील करतो.",
  },
  "oil-bond-distemper": {
    hi: "अंदर की दीवारों के लिए oil-bound distemper, जो किफ़ायती रेट पर धोने लायक matt फ़िनिश देता है।",
    mr: "आतील भिंतींसाठी oil-bound distemper, जो किफायतशीर दरात धुण्यायोग्य matt फिनिश देतो.",
  },
  ace: {
    hi: "बाहर की दीवारों की सामान्य पुताई के लिए exterior emulsion, जिसमें मौसम और UV से सुरक्षा मिलती है।",
    mr: "बाहेरील भिंतींच्या सर्वसाधारण रंगकामासाठी exterior emulsion, ज्यात हवामान आणि UV पासून संरक्षण मिळते.",
  },
  apex: {
    hi: "प्रीमियम exterior emulsion, जो सामान्य exterior ग्रेड से ज़्यादा समय तक मौसम से बचाता है और रंग भी देर तक बनाए रखता है।",
    mr: "प्रीमियम exterior emulsion, जो सर्वसाधारण exterior ग्रेडपेक्षा जास्त काळ हवामानापासून वाचवतो आणि रंगही अधिक काळ टिकवतो.",
  },
  luster: {
    hi: "अंदर की दीवारों के लिए luster फ़िनिश — हल्की चमक, जिसे matt emulsion से आसानी से पोंछा जा सकता है।",
    mr: "आतील भिंतींसाठी luster फिनिश — मंद चमक, जी matt emulsion पेक्षा सहज पुसता येते.",
  },
  "tractor-emulsion": {
    hi: "रोज़मर्रा की अंदरूनी पुताई के लिए interior emulsion, जो अच्छा coverage और चिकनी matt फ़िनिश देता है।",
    mr: "रोजच्या आतील रंगकामासाठी interior emulsion, जो चांगले coverage आणि गुळगुळीत matt फिनिश देतो.",
  },
  "damp-proof": {
    hi: "उन दीवारों के लिए damp-proof कोटिंग जहाँ नीचे से या बाहर से नमी आ रही हो — सजावटी फ़िनिश से पहले लगाई जाती है।",
    mr: "ज्या भिंतींवर खालून किंवा बाहेरून ओलावा येतो त्यांसाठी damp-proof कोटिंग — सजावटीच्या फिनिशच्या आधी लावली जाते.",
  },

  /* ------------------------------------------------- Wall Putty & Primer */
  "dry-wall-putty-coarse": {
    hi: "मोटे grade की dry wall putty, जो फ़िनिश कोट से पहले खुरदरे प्लास्टर को समतल करने के लिए है।",
    mr: "जाड grade ची dry wall putty, जी फिनिश कोटच्या आधी खरखरीत प्लास्टर समतल करण्यासाठी आहे.",
  },
  "dry-wall-putty-fine": {
    hi: "महीन grade की dry wall putty, जो पेंट से ठीक पहले आख़िरी चिकनी परत के लिए है।",
    mr: "बारीक grade ची dry wall putty, जी रंगकामाच्या अगदी आधी शेवटच्या गुळगुळीत थरासाठी आहे.",
  },
  "acrylic-putty": {
    hi: "तैयार-इस्तेमाल acrylic putty, जो लचीली होने के कारण अंदर की दीवारों और छत के लिए उपयुक्त है।",
    mr: "वापरण्यास तयार acrylic putty, जी लवचिक असल्याने आतील भिंती आणि छतासाठी योग्य आहे.",
  },
  "cement-paint": {
    hi: "बाहरी चिनाई के लिए सीमेंट-आधारित पेंट, जो साँस लेने वाला है और बड़े हिस्सों पर किफ़ायती पड़ता है।",
    mr: "बाहेरील बांधकामासाठी सिमेंट-आधारित पेंट, जो श्वास घेणारा असून मोठ्या भागांवर किफायतशीर पडतो.",
  },
  "white-cement-paint": {
    hi: "सफ़ेद सीमेंट पेंट, जो बाहरी और अंदरूनी चिनाई पर उजला base coat देता है।",
    mr: "पांढरा सिमेंट पेंट, जो बाहेरील आणि आतील बांधकामावर उजळ base coat देतो.",
  },
  "epoxy-putty": {
    hi: "दो हिस्सों वाली epoxy putty, जो वहाँ भरने और मरम्मत के लिए है जहाँ ज़्यादा मज़बूती और रसायनों से बचाव चाहिए।",
    mr: "दोन भागांची epoxy putty, जी जिथे जास्त मजबुती आणि रसायनांपासून संरक्षण हवे तिथे भरण्यासाठी व दुरुस्तीसाठी आहे.",
  },
  "polymer-modified-putty": {
    hi: "Polymer-modified putty, जिसकी पकड़ और पानी से बचाव सामान्य white cement putty से बेहतर है।",
    mr: "Polymer-modified putty, जिची पकड आणि पाण्यापासून संरक्षण सर्वसाधारण white cement putty पेक्षा चांगले आहे.",
  },

  /* ------------------------------------------------------ Blocks & Bricks */
  "aac-blocks": {
    hi: "Autoclaved aerated concrete blocks, जो घन मीटर के हिसाब से मिलते हैं। सामान्य चिनाई से हल्के होते हैं और गर्मी से बेहतर बचाव देते हैं। इन्हें सीमेंट-रेत की जगह thin-bed block jointing mortar से जोड़ा जाता है।",
    mr: "Autoclaved aerated concrete blocks, जे घन मीटरच्या हिशोबाने मिळतात. सर्वसाधारण बांधकामापेक्षा हलके असतात आणि उष्णतेपासून चांगले संरक्षण देतात. ते सिमेंट-वाळूऐवजी thin-bed block jointing mortar ने जोडले जातात.",
  },
  "red-bricks": {
    hi: "पारंपरिक पकी हुई मिट्टी की ईंटें, प्रति नग के हिसाब से। रेट grade और ऑर्डर की मात्रा पर निर्भर करता है — रेट पूछें, हम आपकी मात्रा के लिए पक्का बता देंगे।",
    mr: "पारंपरिक भाजलेल्या मातीच्या विटा, प्रति नग या हिशोबाने. रेट grade आणि ऑर्डरच्या प्रमाणावर अवलंबून असतो — रेट विचारा, आम्ही तुमच्या प्रमाणासाठी निश्चित सांगू.",
  },

  /* ------------------------------------------------------------- Fillers */
  "grout-cement": {
    hi: "सीमेंट-आधारित टाइल और जोड़ grout। रेट grade और पैक साइज़ पर निर्भर करता है — अपनी ज़रूरत के लिए रेट पूछें।",
    mr: "सिमेंट-आधारित टाइल आणि सांधा grout. रेट grade आणि पॅक साइजवर अवलंबून असतो — तुमच्या गरजेसाठी रेट विचारा.",
  },
  "grout-epoxy": {
    hi: "दो हिस्सों वाला epoxy grout, उन जोड़ों के लिए जहाँ दाग़, रसायन और पानी से बचाव चाहिए — गीली जगहें, रसोई और औद्योगिक फ़र्श। रेट grade और पैक साइज़ पर निर्भर करता है।",
    mr: "दोन भागांचा epoxy grout, ज्या सांध्यांना डाग, रसायने आणि पाण्यापासून संरक्षण हवे त्यांसाठी — ओल्या जागा, स्वयंपाकघर आणि औद्योगिक फरशी. रेट grade आणि पॅक साइजवर अवलंबून असतो.",
  },
  "silica-sand": {
    hi: "प्लास्टर, putty और grout में filler के रूप में इस्तेमाल होने वाली graded silica sand। रेट grade और मात्रा पर निर्भर करता है।",
    mr: "प्लास्टर, putty आणि grout मध्ये filler म्हणून वापरली जाणारी graded silica sand. रेट grade आणि प्रमाणावर अवलंबून असतो.",
  },
  "river-sand": {
    hi: "मसाले और प्लास्टर के मिश्रण के लिए प्राकृतिक नदी की रेत। रेट grade और मात्रा पर निर्भर करता है।",
    mr: "मसाला आणि प्लास्टरच्या मिश्रणासाठी नैसर्गिक नदीची वाळू. रेट grade आणि प्रमाणावर अवलंबून असतो.",
  },
  "burnt-silica-sand": {
    hi: "गर्मी से तैयार की गई silica sand, जो dry-mix उत्पादों में सूखा और एक जैसा filler चाहिए होने पर इस्तेमाल होती है।",
    mr: "उष्णतेने तयार केलेली silica sand, जी dry-mix उत्पादनांमध्ये कोरडा आणि एकसारखा filler हवा असताना वापरली जाते.",
  },
  gp2: {
    hi: "GP2 non-shrink cementitious grout, structural भराई के लिए — मशीन के base, anchor bolt और column pocket। बैग के हिसाब से मिलता है; रेट grade और ऑर्डर की मात्रा पर निर्भर करता है।",
    mr: "GP2 non-shrink cementitious grout, structural भरण्यासाठी — मशीनचे base, anchor bolt आणि column pocket. बॅगच्या हिशोबाने मिळतो; रेट grade आणि ऑर्डरच्या प्रमाणावर अवलंबून असतो.",
  },
};

const main = async () => {
  let updated = 0;
  const missing = [];

  for (const [slug, { hi, mr }] of Object.entries(DESCRIPTIONS)) {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true, name: true },
    });
    if (!product) {
      missing.push(slug);
      continue;
    }
    await prisma.product.update({
      where: { id: product.id },
      data: { descriptionHi: hi, descriptionMr: mr },
    });
    updated += 1;
  }

  console.log(`translated ${updated} product(s)`);
  if (missing.length) console.log(`slug not found: ${missing.join(", ")}`);

  const gaps = await prisma.product.findMany({
    where: { deletedAt: null, description: { not: null }, descriptionHi: null },
    select: { slug: true },
  });
  console.log(
    gaps.length
      ? `still untranslated: ${gaps.map((p) => p.slug).join(", ")}`
      : "every live product has all three languages"
  );
};

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
