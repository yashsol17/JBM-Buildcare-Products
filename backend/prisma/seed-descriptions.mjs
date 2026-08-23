/**
 * Seeds Hindi and Marathi product descriptions.
 *
 * House style matches the UI copy: technical and trade terms stay in English
 * (AAC, RCC, polymer, vitrified tiles, VOC, pot life, open time), because that
 * is what contractors and site staff actually say and what is printed on the
 * bag. Everything around them is written naturally in each language.
 *
 * Safe to re-run: it matches on slug and only writes the two translation
 * columns, never the English description.
 *
 *   node prisma/seed-descriptions.mjs
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DESCRIPTIONS = {
  "hackplast-guard": {
    hi: "Dolphin HackPlast Guard एक एडवांस्ड acrylic polymer bonding agent है, जो नए और पुराने दोनों तरह के कंक्रीट पर प्लास्टर की पकड़ बेहतर बनाता है। यह प्लास्टर और कंक्रीट के बीच, तथा सिरेमिक या ग्लेज़्ड टाइल और कंक्रीट के बीच मज़बूत जोड़ बनाता है, और प्लास्टर सूखने के साथ यह पकड़ और बढ़ती जाती है। इसका न्यूट्रल फ़ॉर्मूला 3 माइक्रोन से कम porosity देता है, जिससे कंक्रीट carbonation और नमक से होने वाले नुक़सान से बचा रहता है — फिर भी दीवार साँस लेती रहती है, यानी अंदर की नमी बाहर निकल जाती है और बाहर का पानी अंदर नहीं आता। स्टील पर भी इसकी पकड़ बहुत अच्छी है, जिससे जंग से सुरक्षा मिलती है, और rebound loss कम होने से plastering और guniting का काम तेज़ी से होता है।",
    mr: "Dolphin HackPlast Guard हा एक प्रगत acrylic polymer bonding agent आहे, जो नवीन आणि जुन्या दोन्ही प्रकारच्या काँक्रीटवर प्लास्टरची पकड सुधारतो. तो प्लास्टर आणि काँक्रीटमध्ये, तसेच सिरॅमिक किंवा ग्लेझ्ड टाइल आणि काँक्रीटमध्ये मजबूत जोड तयार करतो, आणि प्लास्टर वाळत जाईल तशी ही पकड आणखी वाढते. याचे न्यूट्रल फॉर्म्युलेशन 3 मायक्रॉनपेक्षा कमी porosity देते, त्यामुळे काँक्रीट carbonation आणि क्षारांमुळे होणाऱ्या नुकसानापासून वाचते — तरीही भिंत श्वास घेत राहते, म्हणजे आतील ओलावा बाहेर पडतो आणि बाहेरचे पाणी आत येत नाही. स्टीलवरही याची पकड उत्तम असल्याने गंजापासून संरक्षण मिळते, आणि rebound loss कमी झाल्याने plastering व guniting चे काम अधिक वेगाने होते.",
  },

  "block-jointing-mortar": {
    hi: "Dolphin Block Jointing Mortar एक single-component, तैयार-इस्तेमाल thin-bed jointing mortar है, जिसमें बेहतर polymer additive मिलाया गया है। यह मुख्य रूप से AAC, कंक्रीट और hollow blocks के लिए उपयुक्त है। पारंपरिक सीमेंट-रेत मसाले की जगह इस्तेमाल करने पर यह बेहतर नतीजे देता है — यह self-curing है, हर बार एक जैसी गुणवत्ता देता है, जोड़ों पर shrinkage दरारें नहीं आतीं, और दीवार का काम कम समय में पूरा होता है, वह भी किफ़ायती दर पर। मिलाने के लिए 26-30% पीने योग्य पानी चाहिए (लगभग 10-12 लीटर प्रति बैग), जिसे मशीन से 2-3 मिनट मिलाकर 5 मिनट रखा जाता है, उसके बाद इस्तेमाल करें।",
    mr: "Dolphin Block Jointing Mortar हा single-component, वापरण्यास तयार thin-bed jointing mortar आहे, ज्यात सुधारित polymer additive मिसळलेले आहे. तो प्रामुख्याने AAC, काँक्रीट आणि hollow blocks साठी योग्य आहे. पारंपरिक सिमेंट-वाळू मसाल्याऐवजी वापरल्यास तो अधिक चांगले परिणाम देतो — तो self-curing आहे, दरवेळी सारखीच गुणवत्ता देतो, सांध्यांवर shrinkage भेगा येत नाहीत, आणि भिंतीचे काम कमी वेळात पूर्ण होते, तेही किफायतशीर दरात. मिसळण्यासाठी 26-30% पिण्यायोग्य पाणी लागते (अंदाजे 10-12 लिटर प्रति बॅग), ते यंत्राने 2-3 मिनिटे ढवळून 5 मिनिटे ठेवावे, त्यानंतर वापरावे.",
  },

  "dolphin-ready-mix-plaster": {
    hi: "Dolphin Ready Mix Plaster एक single-component, तैयार-इस्तेमाल सामग्री है, जिसमें filler और polymer additive के साथ 1:4 सीमेंट-रेत अनुपात रखा गया है। यह अंदर और बाहर दोनों तरफ़ के प्लास्टर के काम के लिए है। इसे AAC और RCC सतहों पर (जहाँ hacking या bonding agent ज़रूरी हो), तथा कंक्रीट ब्लॉक, fly ash ईंट, लाल ईंट और hollow block पर लगाया जा सकता है। पारंपरिक सीमेंट-रेत प्लास्टर की जगह इस्तेमाल होने वाला यह प्लास्टर बहुत टिकाऊ है, लगाने में आसान होने से काम जल्दी पूरा होता है, और हर बार एक जैसी गुणवत्ता, कम rebound loss, बेहतर coverage और अच्छी फ़िनिश देता है। सतह समतल करने के बाद प्लास्टर दो परतों में करना चाहिए।",
    mr: "Dolphin Ready Mix Plaster हे single-component, वापरण्यास तयार साहित्य आहे, ज्यात filler आणि polymer additive सह 1:4 सिमेंट-वाळू प्रमाण ठेवले आहे. हे आतील आणि बाहेरील दोन्ही बाजूंच्या प्लास्टरच्या कामासाठी आहे. ते AAC आणि RCC पृष्ठभागांवर (जिथे hacking किंवा bonding agent आवश्यक असेल), तसेच काँक्रीट ब्लॉक, fly ash वीट, लाल वीट आणि hollow block वर लावता येते. पारंपरिक सिमेंट-वाळू प्लास्टरऐवजी वापरले जाणारे हे प्लास्टर अतिशय टिकाऊ आहे, लावायला सोपे असल्याने काम लवकर पूर्ण होते, आणि दरवेळी सारखीच गुणवत्ता, कमी rebound loss, अधिक चांगले coverage व सुंदर फिनिश देते. पृष्ठभाग समतल केल्यानंतर प्लास्टर दोन थरांत करावे.",
  },

  "tile-adhesive-type-1": {
    hi: "Dolphin Tile Adhesive DTA001 (सफ़ेद या ग्रे रंग में उपलब्ध) एक सीमेंट-आधारित adhesive है, जिसमें एडवांस्ड polymer modifications हैं। यह self-curing है और बहुत मज़बूत पकड़ देता है। इसे ख़ास तौर पर टाइल, natural stone, vitrified tiles और mosaic tiles को अंदर-बाहर की दीवारों और फ़र्श पर चिपकाने के लिए बनाया गया है। यह कंक्रीट, cement render और screed, cementitious waterproof coating, सिरेमिक व vitrified टाइल और natural stone पर लगाया जा सकता है। इसमें लंबा open time, बेहतरीन workability, मज़बूत dual bond strength, कोई vertical slip नहीं और बहुत कम VOC (0.5 ग्राम/किलो से कम) है, तथा यह गीली जगहों के लिए भी उपयुक्त है। तैयार परत की मोटाई 3 से 12 मिमी, service temperature -5°C से +70°C, और 23°C पर pot life लगभग 2 घंटे 45 मिनट। टाइल लगाने का काम EN 12004:2017 और IS 15477:2019 मानकों के अनुसार होना चाहिए।",
    mr: "Dolphin Tile Adhesive DTA001 (पांढऱ्या किंवा राखाडी रंगात उपलब्ध) हा सिमेंट-आधारित adhesive आहे, ज्यात प्रगत polymer modifications आहेत. तो self-curing असून अतिशय मजबूत पकड देतो. टाइल, natural stone, vitrified tiles आणि mosaic tiles आतील-बाहेरील भिंतींवर व फरशीवर बसवण्यासाठी तो खास तयार केला आहे. तो काँक्रीट, cement render व screed, cementitious waterproof coating, सिरॅमिक व vitrified टाइल आणि natural stone वर लावता येतो. यात दीर्घ open time, उत्तम workability, मजबूत dual bond strength, vertical slip नाही आणि अत्यंत कमी VOC (0.5 ग्रॅम/किलोपेक्षा कमी) आहे, तसेच तो ओल्या जागांसाठीही योग्य आहे. तयार थराची जाडी 3 ते 12 मिमी, service temperature -5°C ते +70°C, आणि 23°C ला pot life अंदाजे 2 तास 45 मिनिटे. टाइल बसवण्याचे काम EN 12004:2017 आणि IS 15477:2019 मानकांनुसार व्हावे.",
  },

  "tile-adhesive-type-2": {
    hi: "Dolphin Tile Adhesive DTA002 (सफ़ेद या ग्रे रंग में उपलब्ध) एक सीमेंट-आधारित adhesive है, जिसमें एडवांस्ड polymer modifications हैं। यह self-curing है और बहुत मज़बूत पकड़ देता है। इसे ख़ास तौर पर टाइल, natural stone, vitrified tiles और mosaic tiles को अंदर-बाहर की दीवारों और फ़र्श पर 10 फुट ऊँचाई तक चिपकाने के लिए बनाया गया है। यह कंक्रीट, cement render और screed, cementitious waterproof coating, सिरेमिक व vitrified टाइल और natural stone पर लगाया जा सकता है। इसमें लंबा open time, बेहतरीन workability, मज़बूत dual bond strength, कोई vertical slip नहीं और कम VOC है, तथा यह गीली जगहों के लिए भी उपयुक्त है।",
    mr: "Dolphin Tile Adhesive DTA002 (पांढऱ्या किंवा राखाडी रंगात उपलब्ध) हा सिमेंट-आधारित adhesive आहे, ज्यात प्रगत polymer modifications आहेत. तो self-curing असून अतिशय मजबूत पकड देतो. टाइल, natural stone, vitrified tiles आणि mosaic tiles आतील-बाहेरील भिंतींवर व फरशीवर 10 फूट उंचीपर्यंत बसवण्यासाठी तो खास तयार केला आहे. तो काँक्रीट, cement render व screed, cementitious waterproof coating, सिरॅमिक व vitrified टाइल आणि natural stone वर लावता येतो. यात दीर्घ open time, उत्तम workability, मजबूत dual bond strength, vertical slip नाही आणि कमी VOC आहे, तसेच तो ओल्या जागांसाठीही योग्य आहे.",
  },

  "tile-adhesive-type-3": {
    hi: "Dolphin Tile Adhesive DTA003 एक high-strength, सीमेंट-आधारित, polymer-enriched adhesive है, जिसमें एडवांस्ड impact और shock resistance है। यह टाइल और natural stone को अंदर-बाहर की दीवारों तथा फ़र्श पर लगाने के लिए उपयुक्त है। मध्यम से बड़े आकार की vitrified tiles, glass mosaic, संगमरमर और ग्रेनाइट चिपकाने के लिए यह सबसे अच्छा है, और इसे फ़र्श, दीवार, छत, खिड़की-दरवाज़े की चौखट, पानी की टंकी, jacuzzi, steam room, sauna और spa में इस्तेमाल किया जा सकता है। यह झटके, चोट, shrinkage और दरारों से बचाता है, तथा बेहतरीन workability, लंबा open time, मज़बूत dual bond strength और कोई vertical slip नहीं देता। इसका pot life लगभग 2 घंटे 45 मिनट है।",
    mr: "Dolphin Tile Adhesive DTA003 हा high-strength, सिमेंट-आधारित, polymer-enriched adhesive आहे, ज्यात प्रगत impact आणि shock resistance आहे. टाइल आणि natural stone आतील-बाहेरील भिंतींवर तसेच फरशीवर बसवण्यासाठी तो योग्य आहे. मध्यम ते मोठ्या आकाराच्या vitrified tiles, glass mosaic, संगमरवर आणि ग्रॅनाइट बसवण्यासाठी तो सर्वोत्तम आहे, आणि तो फरशी, भिंत, छत, खिडकी-दाराची चौकट, पाण्याच्या टाक्या, jacuzzi, steam room, sauna व spa मध्ये वापरता येतो. तो धक्का, आघात, shrinkage आणि भेगांपासून संरक्षण देतो, तसेच उत्तम workability, दीर्घ open time, मजबूत dual bond strength आणि vertical slip नाही असे गुण देतो. याचे pot life अंदाजे 2 तास 45 मिनिटे आहे.",
  },

  "tile-adhesive-type-4": {
    hi: "Dolphin Tile Adhesive DTA004 एक high-strength, सीमेंट-आधारित, polymer-enriched adhesive है, जिसमें एडवांस्ड impact और shock resistance है। यह टाइल और natural stone को अंदर-बाहर की दीवारों तथा फ़र्श पर लगाने के लिए उपयुक्त है। मध्यम से बड़े आकार की vitrified tiles, glass mosaic, संगमरमर और ग्रेनाइट चिपकाने के लिए यह सबसे अच्छा है, और इसे फ़र्श, दीवार, छत, खिड़की-दरवाज़े की चौखट, पानी की टंकी, jacuzzi, steam room, sauna और spa में इस्तेमाल किया जा सकता है। यह झटके, चोट, shrinkage और दरारों से बचाता है, तथा बेहतरीन workability, लंबा open time, मज़बूत dual bond strength और कोई vertical slip नहीं देता। पूरी रेंज में सबसे लंबा working window इसी का है — बड़े या धीमे काम के लिए इसका pot life लगभग 3 घंटे 45 मिनट है।",
    mr: "Dolphin Tile Adhesive DTA004 हा high-strength, सिमेंट-आधारित, polymer-enriched adhesive आहे, ज्यात प्रगत impact आणि shock resistance आहे. टाइल आणि natural stone आतील-बाहेरील भिंतींवर तसेच फरशीवर बसवण्यासाठी तो योग्य आहे. मध्यम ते मोठ्या आकाराच्या vitrified tiles, glass mosaic, संगमरवर आणि ग्रॅनाइट बसवण्यासाठी तो सर्वोत्तम आहे, आणि तो फरशी, भिंत, छत, खिडकी-दाराची चौकट, पाण्याच्या टाक्या, jacuzzi, steam room, sauna व spa मध्ये वापरता येतो. तो धक्का, आघात, shrinkage आणि भेगांपासून संरक्षण देतो, तसेच उत्तम workability, दीर्घ open time, मजबूत dual bond strength आणि vertical slip नाही असे गुण देतो. संपूर्ण रेंजमध्ये सर्वात दीर्घ working window याचेच आहे — मोठ्या किंवा हळू चालणाऱ्या कामांसाठी याचे pot life अंदाजे 3 तास 45 मिनिटे आहे.",
  },

  "wall-texture-paint": {
    hi: "Dolphin Wall Texture एक तैयार-इस्तेमाल, polymer-modified सजावटी कोटिंग है, जो अंदर और बाहर की दीवारों पर टिकाऊ, उभरी हुई फ़िनिश देती है। primer या प्लास्टर की हुई सतह पर लगाने से एक ही बार में एक जैसी, डिज़ाइनदार texture मिलती है, जिस पर बाद में मनचाहे रंग से पेंट किया जा सकता है। यह बाहरी दीवारों के लिए UV और मौसम से सुरक्षित है, प्लास्टर की महीन दरारों को अच्छी तरह ढक देती है, और साँस लेने वाली फ़िनिश देती है जिससे दीवार में फँसी नमी बाहर निकल जाती है और पेंट उखड़ने या फूलने की समस्या कम होती है। roller, trowel, स्पंज या स्प्रे से कई तरह की texture बनाई जा सकती है। यह low-VOC, पानी-आधारित फ़ॉर्मूला है।",
    mr: "Dolphin Wall Texture हे वापरण्यास तयार, polymer-modified सजावटी कोटिंग आहे, जे आतील आणि बाहेरील भिंतींवर टिकाऊ, उठावदार फिनिश देते. primer लावलेल्या किंवा प्लास्टर केलेल्या पृष्ठभागावर लावल्यास एकाच वेळेत सारखी, आकर्षक texture मिळते, जिच्यावर नंतर हव्या त्या रंगाने पेंट करता येते. ती बाहेरील भिंतींसाठी UV आणि हवामानापासून सुरक्षित आहे, प्लास्टरच्या बारीक भेगा चांगल्या प्रकारे झाकते, आणि श्वास घेणारी फिनिश देते ज्यामुळे भिंतीत अडकलेला ओलावा बाहेर पडतो व पेंट निघण्याची किंवा फुगण्याची समस्या कमी होते. roller, trowel, स्पंज किंवा स्प्रेने अनेक प्रकारच्या texture तयार करता येतात. हे low-VOC, पाणी-आधारित फॉर्म्युलेशन आहे.",
  },

  "asipex-wall-putty": {
    hi: "सफ़ेद सीमेंट आधारित wall putty, जो दीवार को चिकना और पेंट के लिए तैयार बनाती है। यह लिस्टिंग अभी अस्थायी है — पूरी तकनीकी जानकारी आना बाक़ी है।",
    mr: "पांढऱ्या सिमेंटवर आधारित wall putty, जी भिंत गुळगुळीत करून पेंटसाठी तयार करते. ही यादी सध्या तात्पुरती आहे — संपूर्ण तांत्रिक माहिती येणे बाकी आहे.",
  },

  "vivalite-gypsobond": {
    hi: "उच्च क्षमता वाला plaster bonding agent, जो दीवार पर चिकनी और लंबे समय टिकने वाली पकड़ देता है। यह लिस्टिंग अभी अस्थायी है — पूरी तकनीकी जानकारी आना बाक़ी है।",
    mr: "उच्च क्षमतेचा plaster bonding agent, जो भिंतीवर गुळगुळीत आणि दीर्घकाळ टिकणारी पकड देतो. ही यादी सध्या तात्पुरती आहे — संपूर्ण तांत्रिक माहिती येणे बाकी आहे.",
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
    console.log(`  ✓ ${product.name}`);
  }

  console.log(`\nupdated ${updated} product(s)`);
  if (missing.length) console.log(`slug not found: ${missing.join(", ")}`);

  const untranslated = await prisma.product.findMany({
    where: { deletedAt: null, description: { not: null }, descriptionHi: null },
    select: { slug: true },
  });
  if (untranslated.length) {
    console.log(
      `still untranslated: ${untranslated.map((p) => p.slug).join(", ")}`
    );
  }
};

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
