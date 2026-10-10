/**
 * UI copy in English, Hindi and Marathi.
 *
 * House style for both Indian languages: natural sentences, but product, trade
 * and regulatory terms stay in English — "Tile Adhesive", "GST", "PDF", "OTP".
 * That is how these materials are actually named on site and on the bag, and
 * translating them ("टाइल चिपकाने वाला पदार्थ") reads worse to the very
 * customers this is for. Units follow the same rule: "20 किलो", not "20 kg".
 *
 * Marathi is not transliterated Hindi. It shares the script but takes its own
 * verb forms and vocabulary — "करा" not "करें", "एकूण" not "कुल",
 * "तुमचा" not "आपका" — because Pune customers read the difference immediately.
 *
 * Product names, categories and descriptions come from the database and are
 * shown as entered; they are not routed through here.
 */
export type Language = "en" | "hi" | "mr";

export const LANGUAGES: { code: Language; label: string; english: string }[] = [
  { code: "en", label: "English", english: "English" },
  { code: "hi", label: "हिंदी", english: "Hindi" },
  { code: "mr", label: "मराठी", english: "Marathi" },
];

interface Entry {
  en: string;
  hi: string;
  mr: string;
}

export const translations = {
  /* ---------------------------------------------------------------- common */
  "common.loading": {
    en: "Loading...",
    hi: "लोड हो रहा है...",
    mr: "लोड होत आहे...",
  },
  "common.save": { en: "Save", hi: "सेव करें", mr: "सेव्ह करा" },
  "common.saving": {
    en: "Saving...",
    hi: "सेव हो रहा है...",
    mr: "सेव्ह होत आहे...",
  },
  "common.somethingWrong": {
    en: "Something went wrong",
    hi: "कुछ गड़बड़ हो गई",
    mr: "काहीतरी चूक झाली",
  },
  "common.cancel": { en: "Cancel", hi: "रद्द करें", mr: "रद्द करा" },
  "common.delete": { en: "Delete", hi: "हटाएँ", mr: "काढून टाका" },
  "common.close": { en: "Close", hi: "बंद करें", mr: "बंद करा" },
  "common.total": { en: "Total", hi: "कुल", mr: "एकूण" },
  "common.quantity": { en: "Quantity", hi: "मात्रा", mr: "संख्या" },
  "common.decreaseQty": {
    en: "Decrease quantity",
    hi: "मात्रा घटाएँ",
    mr: "संख्या कमी करा",
  },
  "common.increaseQty": {
    en: "Increase quantity",
    hi: "मात्रा बढ़ाएँ",
    mr: "संख्या वाढवा",
  },

  /* ------------------------------------------------------------------- nav */
  "nav.products": { en: "Products", hi: "प्रोडक्ट्स", mr: "प्रॉडक्ट्स" },
  "nav.about": { en: "About Us", hi: "हमारे बारे में", mr: "आमच्याबद्दल" },
  "nav.contact": { en: "Contact Us", hi: "संपर्क करें", mr: "संपर्क करा" },
  "nav.orders": { en: "Orders", hi: "ऑर्डर", mr: "ऑर्डर" },
  "nav.dashboard": { en: "Dashboard", hi: "डैशबोर्ड", mr: "डॅशबोर्ड" },
  "nav.signIn": { en: "Sign In", hi: "साइन इन", mr: "साइन इन" },
  "nav.cart": { en: "Cart", hi: "कार्ट", mr: "कार्ट" },
  "nav.toggleCart": {
    en: "Toggle cart preview",
    hi: "कार्ट देखें",
    mr: "कार्ट पाहा",
  },
  "nav.toggleMenu": {
    en: "Toggle navigation menu",
    hi: "मेन्यू खोलें",
    mr: "मेनू उघडा",
  },
  "nav.tagline": {
    en: "Where Future Meets Innovation",
    hi: "जहाँ भविष्य मिलता है नए विचारों से",
    mr: "जिथे भविष्य भेटते नव्या कल्पनांना",
  },

  /* ---------------------------------------------------------------- footer */
  "footer.blurb": {
    en: "Trusted bonding agents, plasters and wall finishing solutions for modern construction.",
    hi: "आधुनिक निर्माण के लिए भरोसेमंद Bonding Agents, Plaster और Wall Finishing समाधान।",
    mr: "आधुनिक बांधकामासाठी विश्वासार्ह Bonding Agents, Plaster आणि Wall Finishing उपाय.",
  },
  "footer.getInTouch": { en: "Get in touch", hi: "संपर्क करें", mr: "संपर्क करा" },
  "footer.terms": {
    en: "Terms & Conditions",
    hi: "नियम एवं शर्तें",
    mr: "नियम व अटी",
  },
  "footer.privacy": {
    en: "Privacy Policy",
    hi: "प्राइवेसी पॉलिसी",
    mr: "प्रायव्हसी पॉलिसी",
  },
  "footer.refund": {
    en: "Refund & Cancellation",
    hi: "रिफ़ंड और कैंसलेशन",
    mr: "रिफंड आणि कॅन्सलेशन",
  },
  "footer.rights": {
    en: "All rights reserved.",
    hi: "सर्वाधिकार सुरक्षित।",
    mr: "सर्व हक्क राखीव.",
  },

  /* ------------------------------------------------------------------ home */
  "home.blurb": {
    en: "Trusted bonding agents, plasters, and wall finishing solutions for modern construction.",
    hi: "आधुनिक निर्माण के लिए भरोसेमंद Bonding Agents, Plaster और Wall Finishing समाधान।",
    mr: "आधुनिक बांधकामासाठी विश्वासार्ह Bonding Agents, Plaster आणि Wall Finishing उपाय.",
  },
  "home.browse": {
    en: "Browse Products",
    hi: "प्रोडक्ट्स देखें",
    mr: "प्रॉडक्ट्स पाहा",
  },

  /* -------------------------------------------------------------- products */
  "products.title": {
    en: "Our Products",
    hi: "हमारे प्रोडक्ट्स",
    mr: "आमचे प्रॉडक्ट्स",
  },
  "products.subtitle": {
    en: "Trusted bonding agents, plasters, and wall finishing solutions.",
    hi: "भरोसेमंद Bonding Agents, Plaster और Wall Finishing समाधान।",
    mr: "विश्वासार्ह Bonding Agents, Plaster आणि Wall Finishing उपाय.",
  },
  "products.all": { en: "All", hi: "सभी", mr: "सर्व" },
  "products.mostLoved": { en: "Most Loved", hi: "सबसे पसंदीदा", mr: "सर्वाधिक आवडते" },
  "products.more": { en: "More", hi: "अधिक", mr: "अधिक" },
  "products.searchPlaceholder": {
    en: "Search products...",
    hi: "प्रोडक्ट खोजें...",
    mr: "प्रॉडक्ट शोधा...",
  },
  "products.showingCount": {
    en: "Showing {shown} of {total} products",
    hi: "{total} में से {shown} प्रोडक्ट दिख रहे हैं",
    mr: "{total} पैकी {shown} प्रॉडक्ट दिसत आहेत",
  },
  "products.loadMore": {
    en: "Show more products",
    hi: "और प्रोडक्ट देखें",
    mr: "आणखी प्रॉडक्ट पाहा",
  },
  "products.none": {
    en: "No products found.",
    hi: "कोई प्रोडक्ट नहीं मिला।",
    mr: "एकही प्रॉडक्ट सापडले नाही.",
  },
  "products.notFound": {
    en: "Product not found",
    hi: "प्रोडक्ट नहीं मिला",
    mr: "प्रॉडक्ट सापडले नाही",
  },
  "products.backToProducts": {
    en: "Back to Products",
    hi: "प्रोडक्ट्स पर वापस",
    mr: "प्रॉडक्ट्सकडे परत",
  },
  "products.outOfStock": {
    en: "Out of stock",
    hi: "स्टॉक ख़त्म",
    mr: "स्टॉक संपला",
  },
  "products.addToCart": {
    en: "Add to Cart",
    hi: "कार्ट में डालें",
    mr: "कार्टमध्ये टाका",
  },
  "products.adding": {
    en: "Adding...",
    hi: "डाला जा रहा है...",
    mr: "टाकत आहे...",
  },
  "products.addedToCart": {
    en: "Added {count} to cart.",
    hi: "{count} कार्ट में डाल दिए गए।",
    mr: "{count} कार्टमध्ये टाकले.",
  },
  "products.bulkPricing": {
    en: "Ordering in bulk? Get dealer pricing",
    hi: "थोक में ऑर्डर करना है? डीलर रेट लें",
    mr: "घाऊक ऑर्डर करायची आहे? डीलर रेट घ्या",
  },
  "products.datasheet": {
    en: "Download Technical Data Sheet",
    hi: "Technical Data Sheet डाउनलोड करें",
    mr: "Technical Data Sheet डाउनलोड करा",
  },
  "products.selectPack": {
    en: "Select pack size",
    hi: "पैक साइज़ चुनें",
    mr: "पॅक साइज निवडा",
  },
  "products.boughtTogether": {
    en: "Frequently bought together",
    hi: "अक्सर साथ में खरीदे जाते हैं",
    mr: "बहुतेकदा एकत्र घेतले जातात",
  },
  "products.onRequest": {
    en: "Price on request",
    hi: "रेट के लिए संपर्क करें",
    mr: "रेटसाठी संपर्क करा",
  },
  "products.askForQuote": {
    en: "Request a Quote",
    hi: "रेट पूछें",
    mr: "रेट विचारा",
  },
  "products.enquiryHint": {
    en: "This item is sold on request. Send us an enquiry and we'll confirm the rate for your quantity.",
    hi: "यह सामान ऑर्डर पर मिलता है। हमें बताइए, आपकी मात्रा के हिसाब से रेट बता देंगे।",
    mr: "ही वस्तू मागणीनुसार मिळते. आम्हाला कळवा, तुमच्या प्रमाणानुसार रेट सांगू.",
  },
  "products.rangeHint": {
    en: "The exact rate depends on grade and quantity — request a quote and we'll confirm it.",
    hi: "सही रेट ग्रेड और मात्रा पर निर्भर करता है — रेट पूछें, हम पक्का बता देंगे।",
    mr: "नेमका रेट ग्रेड आणि प्रमाणावर अवलंबून आहे — रेट विचारा, आम्ही निश्चित सांगू.",
  },
  "products.priceFrom": {
    en: "from {price}",
    hi: "{price} से",
    mr: "{price} पासून",
  },
  "products.percentOff": {
    en: "{percent}% off",
    hi: "{percent}% छूट",
    mr: "{percent}% सूट",
  },
  "products.inStock": {
    en: "In stock",
    hi: "स्टॉक में उपलब्ध",
    mr: "स्टॉकमध्ये उपलब्ध",
  },
  "products.descriptionInEnglish": {
    en: "Shown in English",
    hi: "यह जानकारी अभी अंग्रेज़ी में है",
    mr: "ही माहिती सध्या इंग्रजीत आहे",
  },
  "products.cartAutoSave": {
    en: "Changes save to your cart automatically. Set to 0 to remove.",
    hi: "बदलाव अपने आप कार्ट में सेव हो जाते हैं। हटाने के लिए 0 करें।",
    mr: "बदल आपोआप कार्टमध्ये सेव्ह होतात. काढून टाकण्यासाठी 0 करा.",
  },

  /* ------------------------------------------------------------------ cart */
  "cart.title": { en: "Your Cart", hi: "आपका कार्ट", mr: "तुमचा कार्ट" },
  "cart.empty": {
    en: "Your cart is empty.",
    hi: "आपका कार्ट खाली है।",
    mr: "तुमचा कार्ट रिकामा आहे.",
  },
  "cart.continueShopping": {
    en: "Continue Shopping",
    hi: "और खरीदारी करें",
    mr: "आणखी खरेदी करा",
  },
  "cart.summary": { en: "Summary", hi: "कुल जोड़", mr: "एकूण बेरीज" },
  "cart.checkout": {
    en: "Proceed to Checkout",
    hi: "ऑर्डर आगे बढ़ाएँ",
    mr: "ऑर्डर पुढे न्या",
  },
  "cart.bulkQuote": {
    en: "Request a Bulk Quote",
    hi: "थोक रेट माँगें",
    mr: "घाऊक रेट विचारा",
  },
  "cart.outOfStockWarning": {
    en: "Update or remove out-of-stock items before checking out.",
    hi: "ऑर्डर करने से पहले स्टॉक ख़त्म वाली चीज़ें बदलें या हटाएँ।",
    mr: "ऑर्डर करण्यापूर्वी स्टॉक संपलेल्या वस्तू बदला किंवा काढून टाका.",
  },
  "cart.quoteHeading": {
    en: "Request pricing for these items",
    hi: "इन चीज़ों का रेट पूछें",
    mr: "या वस्तूंचा रेट विचारा",
  },
  "cart.quoteSent": {
    en: "Thanks — we'll get back to you with pricing shortly.",
    hi: "धन्यवाद — हम जल्द ही रेट बताकर संपर्क करेंगे।",
    mr: "धन्यवाद — आम्ही लवकरच रेट कळवून संपर्क करू.",
  },
  "cart.alsoBought": {
    en: "You may also need",
    hi: "यह भी काम आ सकता है",
    mr: "हेही उपयोगी पडू शकते",
  },
  "cart.viewCart": { en: "View cart", hi: "कार्ट देखें", mr: "कार्ट पाहा" },
  "cart.removeItem": {
    en: "Remove from cart",
    hi: "कार्ट से हटाएँ",
    mr: "कार्टमधून काढा",
  },
  "cart.company": {
    en: "Company (optional)",
    hi: "कंपनी (ज़रूरी नहीं)",
    mr: "कंपनी (आवश्यक नाही)",
  },
  "cart.notes": {
    en: "Notes (optional)",
    hi: "और कुछ कहना है (ज़रूरी नहीं)",
    mr: "आणखी काही सांगायचे आहे (आवश्यक नाही)",
  },
  "cart.sendRequest": {
    en: "Send Request",
    hi: "रिक्वेस्ट भेजें",
    mr: "विनंती पाठवा",
  },

  /* -------------------------------------------------------------- checkout */
  "checkout.title": {
    en: "Checkout",
    hi: "ऑर्डर पूरा करें",
    mr: "ऑर्डर पूर्ण करा",
  },
  "checkout.deliveryAddress": {
    en: "Delivery Address",
    hi: "डिलीवरी का पता",
    mr: "डिलिव्हरीचा पत्ता",
  },
  "checkout.addAddress": {
    en: "Add a new address",
    hi: "नया पता जोड़ें",
    mr: "नवीन पत्ता जोडा",
  },
  "checkout.orderSummary": {
    en: "Order Summary",
    hi: "ऑर्डर का ब्यौरा",
    mr: "ऑर्डरचा तपशील",
  },
  "checkout.placeOrder": {
    en: "Place Order",
    hi: "ऑर्डर करें",
    mr: "ऑर्डर करा",
  },
  "checkout.placing": {
    en: "Placing order...",
    hi: "ऑर्डर हो रहा है...",
    mr: "ऑर्डर होत आहे...",
  },
  "checkout.notes": {
    en: "Order Notes (optional)",
    hi: "ऑर्डर के बारे में कुछ कहना है (ज़रूरी नहीं)",
    mr: "ऑर्डरबद्दल काही सांगायचे आहे (आवश्यक नाही)",
  },
  "checkout.backToCart": {
    en: "Back to Cart",
    hi: "कार्ट पर वापस",
    mr: "कार्टकडे परत",
  },
  "checkout.signInToCheckout": {
    en: "to checkout.",
    hi: "करके ऑर्डर पूरा करें।",
    mr: "करून ऑर्डर पूर्ण करा.",
  },
  "checkout.useThisAddress": {
    en: "Use This Address",
    hi: "यही पता इस्तेमाल करें",
    mr: "हाच पत्ता वापरा",
  },
  "checkout.payment": { en: "Payment", hi: "पेमेंट", mr: "पेमेंट" },
  "checkout.payOnline": {
    en: "Pay Online Now",
    hi: "अभी ऑनलाइन पेमेंट करें",
    mr: "आत्ताच ऑनलाइन पेमेंट करा",
  },
  "checkout.payOnlineHint": {
    en: "UPI, cards, netbanking — via Razorpay. Order is confirmed instantly on successful payment.",
    hi: "UPI, कार्ड, नेटबैंकिंग — Razorpay से। पेमेंट होते ही ऑर्डर तुरंत पक्का हो जाता है।",
    mr: "UPI, कार्ड, नेटबँकिंग — Razorpay मार्फत. पेमेंट होताच ऑर्डर लगेच पक्की होते.",
  },
  "checkout.payLater": {
    en: "Pay Later",
    hi: "बाद में पेमेंट करें",
    mr: "नंतर पेमेंट करा",
  },
  "checkout.payLaterHint": {
    en: "Bank transfer / COD — we'll follow up to confirm payment for this order.",
    hi: "बैंक ट्रांसफ़र / कैश ऑन डिलीवरी — पेमेंट पक्का करने के लिए हम आपसे संपर्क करेंगे।",
    mr: "बँक ट्रान्सफर / कॅश ऑन डिलिव्हरी — पेमेंट पक्के करण्यासाठी आम्ही तुमच्याशी संपर्क करू.",
  },
  "checkout.notesPlaceholder": {
    en: "Delivery instructions, preferred time, etc.",
    hi: "डिलीवरी कब और कहाँ चाहिए, कोई ख़ास बात, आदि।",
    mr: "डिलिव्हरी कधी आणि कुठे हवी, काही खास सूचना, इत्यादी.",
  },
  "checkout.placeOrderPay": {
    en: "Place Order & Pay",
    hi: "ऑर्डर करें और पेमेंट करें",
    mr: "ऑर्डर करा आणि पेमेंट करा",
  },
  "checkout.emptyCart": {
    en: "Your cart is empty.",
    hi: "आपका कार्ट खाली है।",
    mr: "तुमचा कार्ट रिकामा आहे.",
  },

  /* ------------------------------------------------------------- thank-you */
  "thankYou.title": { en: "Thank You!", hi: "धन्यवाद!", mr: "धन्यवाद!" },
  "thankYou.notFound": {
    en: "Order not found",
    hi: "ऑर्डर नहीं मिला",
    mr: "ऑर्डर सापडली नाही",
  },
  "thankYou.awaitingPayment": {
    en: "We've received your order and are waiting on payment confirmation.",
    hi: "आपका ऑर्डर मिल गया है। पेमेंट पक्का होने का इंतज़ार है।",
    mr: "तुमची ऑर्डर आम्हाला मिळाली आहे. पेमेंट पक्के होण्याची वाट पाहत आहोत.",
  },
  "thankYou.confirmed": {
    en: "Your order is confirmed and on its way.",
    hi: "आपका ऑर्डर पक्का हो गया है और रवाना हो रहा है।",
    mr: "तुमची ऑर्डर पक्की झाली आहे आणि मार्गावर आहे.",
  },
  "thankYou.viewOrder": {
    en: "View Order Details",
    hi: "ऑर्डर का ब्यौरा देखें",
    mr: "ऑर्डरचा तपशील पाहा",
  },
  "thankYou.failedTitle": {
    en: "Payment failed",
    hi: "पेमेंट नहीं हो पाया",
    mr: "पेमेंट झाले नाही",
  },
  "thankYou.failedBody": {
    en: "Your payment didn't go through, so your order has not been confirmed.",
    hi: "आपका पेमेंट पूरा नहीं हुआ, इसलिए आपका ऑर्डर पक्का नहीं हुआ है।",
    mr: "तुमचे पेमेंट पूर्ण झाले नाही, त्यामुळे तुमची ऑर्डर पक्की झालेली नाही.",
  },
  "thankYou.reasonLabel": { en: "Reason", hi: "कारण", mr: "कारण" },
  "thankYou.moneyNote": {
    en: "If any money was deducted from your account, your bank normally refunds it automatically within 5–7 working days.",
    hi: "अगर आपके खाते से पैसे कट गए हैं, तो आमतौर पर बैंक 5–7 कार्य दिवसों में अपने आप वापस कर देता है।",
    mr: "तुमच्या खात्यातून पैसे कापले गेले असतील तर सहसा बँक ५–७ कामकाजाच्या दिवसांत आपोआप परत करते.",
  },
  "thankYou.cancelledTitle": {
    en: "Payment not completed",
    hi: "पेमेंट पूरा नहीं हुआ",
    mr: "पेमेंट पूर्ण झाले नाही",
  },
  "thankYou.cancelledBody": {
    en: "You closed the payment window before paying, so your order has not been confirmed yet.",
    hi: "आपने पेमेंट किए बिना विंडो बंद कर दी, इसलिए ऑर्डर अभी पक्का नहीं हुआ है।",
    mr: "तुम्ही पेमेंट न करताच विंडो बंद केली, त्यामुळे ऑर्डर अजून पक्की झालेली नाही.",
  },
  "thankYou.verifyingTitle": {
    en: "Confirming your payment…",
    hi: "आपका पेमेंट पक्का किया जा रहा है…",
    mr: "तुमचे पेमेंट पक्के केले जात आहे…",
  },
  "thankYou.verifyingBody": {
    en: "We're waiting for your bank to confirm the payment. This usually takes a few seconds.",
    hi: "हम आपके बैंक से पेमेंट की पुष्टि का इंतज़ार कर रहे हैं। इसमें आमतौर पर कुछ सेकंड लगते हैं।",
    mr: "आम्ही तुमच्या बँकेकडून पेमेंटच्या पुष्टीची वाट पाहत आहोत. यासाठी साधारणपणे काही सेकंद लागतात.",
  },
  "thankYou.stillPending": {
    en: "We couldn't confirm your payment yet. If money was deducted, your order will be confirmed automatically shortly; otherwise you can try again.",
    hi: "हम अभी आपके पेमेंट की पुष्टि नहीं कर पाए। अगर पैसे कट गए हैं तो ऑर्डर कुछ ही देर में अपने आप पक्का हो जाएगा; नहीं तो आप दोबारा कोशिश कर सकते हैं।",
    mr: "आम्ही अजून तुमच्या पेमेंटची पुष्टी करू शकलो नाही. पैसे कापले गेले असतील तर ऑर्डर थोड्याच वेळात आपोआप पक्की होईल; अन्यथा तुम्ही पुन्हा प्रयत्न करू शकता.",
  },
  "thankYou.pendingTitle": {
    en: "Payment pending",
    hi: "पेमेंट बाकी है",
    mr: "पेमेंट बाकी आहे",
  },
  "thankYou.pendingBody": {
    en: "This order is waiting for payment. It will be confirmed once the payment goes through.",
    hi: "यह ऑर्डर पेमेंट का इंतज़ार कर रहा है। पेमेंट होते ही ऑर्डर पक्का हो जाएगा।",
    mr: "ही ऑर्डर पेमेंटची वाट पाहत आहे. पेमेंट झाल्यावर ऑर्डर पक्की होईल.",
  },
  "thankYou.tryAgain": {
    en: "Try payment again",
    hi: "दोबारा पेमेंट करें",
    mr: "पुन्हा पेमेंट करा",
  },
  "payment.failedBanner": {
    en: "Payment failed. Your order is not confirmed — please try again.",
    hi: "पेमेंट नहीं हो पाया। आपका ऑर्डर पक्का नहीं हुआ है — कृपया दोबारा कोशिश करें।",
    mr: "पेमेंट झाले नाही. तुमची ऑर्डर पक्की झालेली नाही — कृपया पुन्हा प्रयत्न करा.",
  },

  /* ---------------------------------------------------------------- orders */
  "orders.title": { en: "Your Orders", hi: "आपके ऑर्डर", mr: "तुमच्या ऑर्डर" },
  "orders.items": { en: "Items", hi: "सामान", mr: "वस्तू" },
  "orders.buyAgain": {
    en: "Buy Again",
    hi: "फिर से खरीदें",
    mr: "पुन्हा खरेदी करा",
  },
  "orders.downloadInvoice": {
    en: "Download Invoice",
    hi: "Invoice डाउनलोड करें",
    mr: "Invoice डाउनलोड करा",
  },
  "orders.cancelOrder": {
    en: "Cancel Order",
    hi: "ऑर्डर रद्द करें",
    mr: "ऑर्डर रद्द करा",
  },
  "orders.backToOrders": {
    en: "Back to Orders",
    hi: "ऑर्डर पर वापस",
    mr: "ऑर्डरकडे परत",
  },
  "orders.placedOk": {
    en: "Order placed successfully",
    hi: "ऑर्डर हो गया",
    mr: "ऑर्डर यशस्वीपणे झाली",
  },
  "orders.paymentReceived": {
    en: "Payment received — your order is confirmed.",
    hi: "पेमेंट मिल गया — आपका ऑर्डर पक्का हो गया है।",
    mr: "पेमेंट मिळाले — तुमची ऑर्डर पक्की झाली आहे.",
  },
  "orders.paymentFollowUp": {
    en: "We'll be in touch to confirm payment for this order.",
    hi: "इस ऑर्डर का पेमेंट पक्का करने के लिए हम संपर्क करेंगे।",
    mr: "या ऑर्डरचे पेमेंट पक्के करण्यासाठी आम्ही संपर्क करू.",
  },
  "orders.dismiss": { en: "Dismiss", hi: "ठीक है", mr: "ठीक आहे" },
  "orders.paymentMethod": {
    en: "Method",
    hi: "पेमेंट का तरीक़ा",
    mr: "पेमेंटची पद्धत",
  },
  "orders.methodOnline": { en: "Online", hi: "ऑनलाइन", mr: "ऑनलाइन" },
  "orders.methodOffline": {
    en: "Pay Later (Bank Transfer/COD)",
    hi: "बाद में पेमेंट (बैंक ट्रांसफ़र / कैश ऑन डिलीवरी)",
    mr: "नंतर पेमेंट (बँक ट्रान्सफर / कॅश ऑन डिलिव्हरी)",
  },
  "orders.shippingTo": {
    en: "Shipping To",
    hi: "डिलीवरी यहाँ होगी",
    mr: "डिलिव्हरी इथे होईल",
  },
  "orders.note": { en: "Note", hi: "नोट", mr: "नोंद" },
  "orders.cancelling": {
    en: "Cancelling...",
    hi: "रद्द हो रहा है...",
    mr: "रद्द होत आहे...",
  },
  "orders.keepOrder": {
    en: "Keep Order",
    hi: "ऑर्डर रहने दें",
    mr: "ऑर्डर राहू द्या",
  },
  "orders.cancelConfirmTitle": {
    en: "Cancel this order?",
    hi: "क्या यह ऑर्डर रद्द करना है?",
    mr: "ही ऑर्डर रद्द करायची आहे का?",
  },
  "orders.cancelConfirmBody": {
    en: "This can't be undone. Any items reserved for this order will be released back into stock.",
    hi: "यह वापस नहीं होगा। इस ऑर्डर के लिए रखा गया सामान वापस स्टॉक में चला जाएगा।",
    mr: "हे परत करता येणार नाही. या ऑर्डरसाठी राखून ठेवलेल्या वस्तू पुन्हा स्टॉकमध्ये जातील.",
  },
  "orders.buyAgainNone": {
    en: "None of these items are available anymore.",
    hi: "इनमें से कोई भी चीज़ अब उपलब्ध नहीं है।",
    mr: "यांपैकी एकही वस्तू आता उपलब्ध नाही.",
  },
  "orders.buyAgainAdded": {
    en: "Added {count} item(s) to your cart.",
    hi: "{count} चीज़ें आपके कार्ट में डाल दी गईं।",
    mr: "{count} वस्तू तुमच्या कार्टमध्ये टाकल्या.",
  },
  "orders.searchByNumber": {
    en: "Search by order number...",
    hi: "ऑर्डर नंबर से खोजें...",
    mr: "ऑर्डर नंबरने शोधा...",
  },
  "orders.signInToSee": {
    en: "to see your orders.",
    hi: "करके अपने ऑर्डर देखें।",
    mr: "करून तुमच्या ऑर्डर पाहा.",
  },
  "orders.noneYet": {
    en: "You haven't placed any orders yet.",
    hi: "आपने अभी तक कोई ऑर्डर नहीं किया है।",
    mr: "तुम्ही अजून एकही ऑर्डर केलेली नाही.",
  },
  "orders.noMatch": {
    en: "No orders match your search or filter.",
    hi: "आपकी खोज से मेल खाता कोई ऑर्डर नहीं मिला।",
    mr: "तुमच्या शोधाशी जुळणारी एकही ऑर्डर सापडली नाही.",
  },
  "orders.browseProducts": {
    en: "Browse products",
    hi: "प्रोडक्ट्स देखें",
    mr: "प्रॉडक्ट्स पाहा",
  },
  "orders.buyingAgain": {
    en: "Adding...",
    hi: "डाला जा रहा है...",
    mr: "टाकत आहे...",
  },
  "orders.payNow": {
    en: "Pay Now",
    hi: "अभी पेमेंट करें",
    mr: "आत्ता पेमेंट करा",
  },
  "orders.opening": {
    en: "Opening...",
    hi: "खुल रहा है...",
    mr: "उघडत आहे...",
  },
  "orders.bulkQuotes": {
    en: "Bulk Quote Requests",
    hi: "थोक रेट की रिक्वेस्ट",
    mr: "घाऊक रेटच्या विनंत्या",
  },
  "orders.itemsRequested": {
    en: "{count} item(s) requested",
    hi: "{count} चीज़ों का रेट पूछा गया",
    mr: "{count} वस्तूंचा रेट विचारला",
  },

  /* --- order status. Short, because these render inside small chips.
         Keys mirror the OrderStatus enum exactly. */
  "status.PENDING_PAYMENT": {
    en: "Payment Pending",
    hi: "पेमेंट बाकी",
    mr: "पेमेंट बाकी",
  },
  "status.CONFIRMED": { en: "Confirmed", hi: "पक्का हुआ", mr: "पक्की झाली" },
  "status.PROCESSING": {
    en: "Processing",
    hi: "तैयार हो रहा है",
    mr: "तयार होत आहे",
  },
  "status.SHIPPED": { en: "Shipped", hi: "भेज दिया गया", mr: "पाठवली आहे" },
  "status.DELIVERED": { en: "Delivered", hi: "पहुँच गया", mr: "पोहोचली" },
  "status.CANCELLED": { en: "Cancelled", hi: "रद्द", mr: "रद्द" },
  "status.all": { en: "All statuses", hi: "सभी स्थितियाँ", mr: "सर्व स्थिती" },

  /* ------------------------------------------------------------------ auth */
  "auth.signIn": { en: "Sign In", hi: "साइन इन करें", mr: "साइन इन करा" },
  "auth.signingIn": {
    en: "Signing in...",
    hi: "साइन इन हो रहा है...",
    mr: "साइन इन होत आहे...",
  },
  "auth.signUp": {
    en: "Create an Account",
    hi: "नया खाता बनाएँ",
    mr: "नवीन खाते तयार करा",
  },
  "auth.welcome": { en: "Welcome", hi: "स्वागत है", mr: "स्वागत आहे" },
  "auth.welcomeSub": {
    en: "Sign in to continue to your account.",
    hi: "अपने खाते में जाने के लिए साइन इन करें।",
    mr: "तुमच्या खात्यात जाण्यासाठी साइन इन करा.",
  },
  "auth.createAccount": {
    en: "Create Account",
    hi: "खाता बनाएँ",
    mr: "खाते तयार करा",
  },
  "auth.createAccountSub": {
    en: "Sign up to start shopping with us.",
    hi: "खरीदारी शुरू करने के लिए खाता बनाएँ।",
    mr: "खरेदी सुरू करण्यासाठी खाते तयार करा.",
  },
  "auth.forgotPasswordTitle": {
    en: "Forgot Password",
    hi: "पासवर्ड भूल गए",
    mr: "पासवर्ड विसरलात",
  },
  "auth.forgotPasswordSub": {
    en: "Enter your email and we'll send you a reset link.",
    hi: "अपना ईमेल डालें, हम पासवर्ड बदलने का लिंक भेज देंगे।",
    mr: "तुमचा ईमेल टाका, आम्ही पासवर्ड बदलण्याची लिंक पाठवू.",
  },
  "auth.sendResetLink": {
    en: "Send Reset Link",
    hi: "लिंक भेजें",
    mr: "लिंक पाठवा",
  },
  "auth.resetLinkSent": {
    en: "If an account exists for that email, we've sent a link to reset",
    hi: "अगर उस ईमेल पर खाता है, तो पासवर्ड बदलने का लिंक भेज दिया गया है —",
    mr: "त्या ईमेलवर खाते असल्यास, पासवर्ड बदलण्याची लिंक पाठवली आहे —",
  },
  "auth.rememberedPassword": {
    en: "Remembered your password?",
    hi: "पासवर्ड याद आ गया?",
    mr: "पासवर्ड आठवला का?",
  },
  "auth.resetPasswordTitle": {
    en: "Reset Password",
    hi: "पासवर्ड बदलें",
    mr: "पासवर्ड बदला",
  },
  "auth.resetPasswordSub": {
    en: "Choose a new password for your account.",
    hi: "अपने खाते के लिए नया पासवर्ड चुनें।",
    mr: "तुमच्या खात्यासाठी नवीन पासवर्ड निवडा.",
  },
  "auth.setPasswordTitle": {
    en: "Set Password",
    hi: "पासवर्ड सेट करें",
    mr: "पासवर्ड सेट करा",
  },
  "auth.setPasswordSub": {
    en: "Choose a password for your account. You'll then be able to sign in with your email as well as with Google.",
    hi: "अपने खाते के लिए पासवर्ड चुनें। इसके बाद आप Google के साथ-साथ अपने ईमेल से भी साइन इन कर पाएँगे।",
    mr: "तुमच्या खात्यासाठी पासवर्ड निवडा. त्यानंतर तुम्ही Google बरोबरच तुमच्या ईमेलनेही साइन इन करू शकाल.",
  },
  "auth.settingPassword": {
    en: "Saving...",
    hi: "सेव हो रहा है...",
    mr: "सेव्ह होत आहे...",
  },
  "auth.newPassword": {
    en: "New Password",
    hi: "नया पासवर्ड",
    mr: "नवीन पासवर्ड",
  },
  "auth.resetting": {
    en: "Resetting...",
    hi: "बदला जा रहा है...",
    mr: "बदलत आहे...",
  },
  "auth.verifyEmail": {
    en: "Verify your email",
    hi: "अपना ईमेल पक्का करें",
    mr: "तुमचा ईमेल पडताळा",
  },
  "auth.otpSentTo": {
    en: "We sent a 6-digit code to",
    hi: "हमने 6 अंकों का कोड भेजा है —",
    mr: "आम्ही 6 अंकी कोड पाठवला आहे —",
  },
  "auth.otpEnterBelow": {
    en: "Enter it below to verify your account.",
    hi: "खाता पक्का करने के लिए वह कोड नीचे डालें।",
    mr: "खाते पडताळण्यासाठी तो कोड खाली टाका.",
  },
  "auth.verificationCode": {
    en: "Verification Code",
    hi: "वेरिफ़िकेशन कोड",
    mr: "व्हेरिफिकेशन कोड",
  },
  "auth.resendCode": {
    en: "Resend code",
    hi: "कोड दोबारा भेजें",
    mr: "कोड पुन्हा पाठवा",
  },
  "auth.resending": {
    en: "Resending...",
    hi: "भेजा जा रहा है...",
    mr: "पाठवत आहे...",
  },
  "auth.missingEmail": {
    en: "Missing email address",
    hi: "ईमेल पता नहीं मिला",
    mr: "ईमेल पत्ता मिळाला नाही",
  },
  "auth.verifyFailed": {
    en: "Verification failed",
    hi: "वेरिफ़िकेशन नहीं हो पाया",
    mr: "व्हेरिफिकेशन झाले नाही",
  },
  "auth.resendFailed": {
    en: "Could not resend code",
    hi: "कोड दोबारा नहीं भेजा जा सका",
    mr: "कोड पुन्हा पाठवता आला नाही",
  },
  "auth.email": { en: "Email", hi: "ईमेल", mr: "ईमेल" },
  "auth.emailPlaceholder": {
    en: "Enter your email address",
    hi: "अपना ईमेल पता डालें",
    mr: "तुमचा ईमेल पत्ता टाका",
  },
  "auth.password": { en: "Password", hi: "पासवर्ड", mr: "पासवर्ड" },
  "auth.passwordPlaceholder": {
    en: "Enter your password",
    hi: "अपना पासवर्ड डालें",
    mr: "तुमचा पासवर्ड टाका",
  },
  "auth.confirmPassword": {
    en: "Confirm Password",
    hi: "पासवर्ड दोबारा डालें",
    mr: "पासवर्ड पुन्हा टाका",
  },
  "auth.firstName": { en: "First Name", hi: "पहला नाम", mr: "पहिले नाव" },
  "auth.lastName": { en: "Last Name", hi: "आख़िरी नाम", mr: "आडनाव" },
  "auth.firstNamePlaceholder": {
    en: "John",
    hi: "जैसे — रमेश",
    mr: "उदा. — रमेश",
  },
  "auth.lastNamePlaceholder": {
    en: "Doe",
    hi: "जैसे — शर्मा",
    mr: "उदा. — जोशी",
  },
  "auth.phone": { en: "Phone Number", hi: "मोबाइल नंबर", mr: "मोबाइल नंबर" },
  "auth.phonePlaceholder": {
    en: "10-digit mobile number",
    hi: "10 अंकों का मोबाइल नंबर",
    mr: "10 अंकी मोबाइल नंबर",
  },
  "auth.forgotPassword": {
    en: "Forgot Password?",
    hi: "पासवर्ड भूल गए?",
    mr: "पासवर्ड विसरलात?",
  },
  "auth.rememberMe": {
    en: "Remember me",
    hi: "मुझे याद रखें",
    mr: "मला लक्षात ठेवा",
  },
  "auth.or": { en: "or", hi: "या", mr: "किंवा" },
  "auth.noAccount": {
    en: "Do not have an account?",
    hi: "अभी तक खाता नहीं बनाया?",
    mr: "अजून खाते तयार केले नाही?",
  },
  "auth.haveAccount": {
    en: "Already have an account?",
    hi: "पहले से खाता है?",
    mr: "आधीपासून खाते आहे?",
  },
  "auth.browseAsGuest": {
    en: "Browse as a guest",
    hi: "बिना खाते के देखें",
    mr: "खात्याशिवाय पाहा",
  },
  "auth.browseAsGuestHint": {
    en: "View products and prices — no account needed",
    hi: "प्रोडक्ट और रेट देखें — खाता ज़रूरी नहीं",
    mr: "प्रॉडक्ट आणि रेट पाहा — खाते आवश्यक नाही",
  },
  "auth.openingCatalogue": {
    en: "Opening catalogue...",
    hi: "प्रोडक्ट्स खुल रहे हैं...",
    mr: "प्रॉडक्ट्स उघडत आहेत...",
  },
  "auth.googleFailed": {
    en: "Google sign-in failed",
    hi: "Google से साइन इन नहीं हो पाया",
    mr: "Google ने साइन इन झाले नाही",
  },
  // Shown only inside the mobile app, where Google's own web button can't run.
  "auth.continueWithGoogle": {
    en: "Continue with Google",
    hi: "Google के साथ जारी रखें",
    mr: "Google सह पुढे जा",
  },
  "auth.googleOnlyTitle": {
    en: "This account signs in with Google",
    hi: "इस अकाउंट में Google से साइन इन होता है",
    mr: "या खात्यात Google ने साइन इन होते",
  },
  "auth.googleOnlyBody": {
    en: "It was created with Google, so it has no password yet. Use \"Sign in with Google\" below, or set a password so you can sign in with your email too.",
    hi: "यह अकाउंट Google से बना है, इसलिए अभी इसका कोई पासवर्ड नहीं है। नीचे \"Sign in with Google\" इस्तेमाल करें, या पासवर्ड सेट करें ताकि ईमेल से भी साइन इन हो सके।",
    mr: "हे खाते Google ने तयार झाले आहे, म्हणून अजून पासवर्ड नाही. खालील \"Sign in with Google\" वापरा, किंवा पासवर्ड सेट करा म्हणजे ईमेलनेही साइन इन करता येईल.",
  },
  "auth.googleOnlySetPassword": {
    en: "Email me a link to set a password",
    hi: "पासवर्ड सेट करने का लिंक ईमेल करें",
    mr: "पासवर्ड सेट करण्याची लिंक ईमेल करा",
  },
  "auth.googleOnlySending": {
    en: "Sending…",
    hi: "भेज रहे हैं…",
    mr: "पाठवत आहोत…",
  },
  "auth.googleOnlyLinkSent": {
    en: "We've sent a link to {email}. Open it to set a password — after that you can sign in either way.",
    hi: "हमने {email} पर एक लिंक भेजा है। उसे खोलकर पासवर्ड सेट करें — फिर आप दोनों तरीकों से साइन इन कर पाएँगे।",
    mr: "आम्ही {email} वर एक लिंक पाठवली आहे. ती उघडून पासवर्ड सेट करा — त्यानंतर तुम्ही दोन्ही प्रकारे साइन इन करू शकाल.",
  },
  "auth.createOneHint": {
    en: "Create one to place orders and track your deliveries.",
    hi: "ऑर्डर करने और डिलीवरी देखने के लिए खाता बनाएँ।",
    mr: "ऑर्डर करण्यासाठी आणि डिलिव्हरी पाहण्यासाठी खाते तयार करा.",
  },
  "auth.signInToContinue": {
    en: "Sign in to continue",
    hi: "आगे बढ़ने के लिए साइन इन करें",
    mr: "पुढे जाण्यासाठी साइन इन करा",
  },
  "auth.needAccountFor": {
    en: "You need an account to {action}. Browsing stays free — you can keep looking around without one.",
    hi: "{action} के लिए खाता ज़रूरी है। देखना मुफ़्त है — बिना खाते के भी आप प्रोडक्ट्स देख सकते हैं।",
    mr: "{action} साठी खाते आवश्यक आहे. पाहणे मोफत आहे — खात्याशिवायही तुम्ही प्रॉडक्ट्स पाहू शकता.",
  },
  "auth.keepBrowsing": {
    en: "Keep browsing",
    hi: "देखते रहें",
    mr: "पाहत राहा",
  },
  "auth.passwordMin": {
    en: "At least 8 characters",
    hi: "कम से कम 8 अक्षर",
    mr: "किमान 8 अक्षरे",
  },
  "auth.confirmPasswordPlaceholder": {
    en: "Re-enter your password",
    hi: "पासवर्ड दोबारा डालें",
    mr: "पासवर्ड पुन्हा टाका",
  },
  "auth.creatingAccount": {
    en: "Creating account...",
    hi: "खाता बन रहा है...",
    mr: "खाते तयार होत आहे...",
  },
  "auth.iAgreeTo": {
    en: "I agree to the",
    hi: "मैं सहमत हूँ —",
    mr: "मी सहमत आहे —",
  },
  "auth.termsAndPrivacy": {
    en: "Terms & Conditions and Privacy Policy",
    hi: "नियम एवं शर्तें और प्राइवेसी पॉलिसी",
    mr: "नियम व अटी आणि प्रायव्हसी पॉलिसी",
  },
  "auth.mustAcceptTerms": {
    en: "You must accept the Terms & Conditions and Privacy Policy",
    hi: "आगे बढ़ने के लिए नियम एवं शर्तें और प्राइवेसी पॉलिसी माननी होंगी",
    mr: "पुढे जाण्यासाठी नियम व अटी आणि प्रायव्हसी पॉलिसी मान्य कराव्या लागतील",
  },
  "auth.actionPlaceOrder": {
    en: "place your order",
    hi: "ऑर्डर करने",
    mr: "ऑर्डर करण्या",
  },
  "auth.actionBulkQuote": {
    en: "request a bulk quote",
    hi: "थोक रेट पूछने",
    mr: "घाऊक रेट विचारण्या",
  },

  /* --------------------------------------------------------------- profile */
  "profile.title": {
    en: "Your Profile",
    hi: "आपकी प्रोफ़ाइल",
    mr: "तुमची प्रोफाइल",
  },
  "profile.addresses": { en: "Addresses", hi: "पते", mr: "पत्ते" },
  "profile.addAddress": {
    en: "Add Address",
    hi: "पता जोड़ें",
    mr: "पत्ता जोडा",
  },
  "profile.noAddresses": {
    en: "You haven't saved any addresses yet.",
    hi: "आपने अभी तक कोई पता सेव नहीं किया है।",
    mr: "तुम्ही अजून एकही पत्ता सेव्ह केलेला नाही.",
  },
  "profile.setDefault": {
    en: "Set as default",
    hi: "मुख्य पता बनाएँ",
    mr: "मुख्य पत्ता करा",
  },
  "profile.default": { en: "Default", hi: "मुख्य", mr: "मुख्य" },
  "profile.subtitle": {
    en: "Keep your details up to date so we can reach you about your orders.",
    hi: "अपनी जानकारी सही रखें ताकि हम ऑर्डर के बारे में आपसे संपर्क कर सकें।",
    mr: "तुमची माहिती अद्ययावत ठेवा, म्हणजे ऑर्डरबद्दल आम्ही तुमच्याशी संपर्क करू शकू.",
  },
  "profile.signInToView": {
    en: "to view your profile.",
    hi: "करके अपनी प्रोफ़ाइल देखें।",
    mr: "करून तुमची प्रोफाइल पाहा.",
  },
  "profile.addMobile": {
    en: "Add your mobile number",
    hi: "अपना मोबाइल नंबर जोड़ें",
    mr: "तुमचा मोबाइल नंबर जोडा",
  },
  "profile.addMobileHint": {
    en: "A mobile number is required on your account so we can contact you about orders and deliveries.",
    hi: "खाते में मोबाइल नंबर ज़रूरी है, ताकि ऑर्डर और डिलीवरी के बारे में हम आपसे संपर्क कर सकें।",
    mr: "खात्यावर मोबाइल नंबर आवश्यक आहे, म्हणजे ऑर्डर आणि डिलिव्हरीबद्दल आम्ही संपर्क करू शकू.",
  },
  "profile.fullName": { en: "Full Name", hi: "पूरा नाम", mr: "पूर्ण नाव" },
  "profile.pincodePlaceholder": {
    en: "6-digit PIN code",
    hi: "6 अंकों का पिन कोड",
    mr: "6 अंकी पिन कोड",
  },
  "profile.saveForNextTime": {
    en: "Save this address for next time",
    hi: "यह पता अगली बार के लिए सेव करें",
    mr: "हा पत्ता पुढच्या वेळेसाठी सेव्ह करा",
  },
  "profile.setDefaultAddress": {
    en: "Set as default address",
    hi: "इसे मुख्य पता बनाएँ",
    mr: "हा मुख्य पत्ता करा",
  },
  "profile.changePhoto": {
    en: "Change profile photo",
    hi: "प्रोफ़ाइल फ़ोटो बदलें",
    mr: "प्रोफाइल फोटो बदला",
  },
  "profile.uploading": {
    en: "Uploading...",
    hi: "अपलोड हो रहा है...",
    mr: "अपलोड होत आहे...",
  },
  "profile.avatarNotImage": {
    en: "Please choose an image file",
    hi: "कृपया कोई फ़ोटो चुनें",
    mr: "कृपया एखादा फोटो निवडा",
  },
  "profile.avatarTooBig": {
    en: "Image must be under 5MB",
    hi: "फ़ोटो 5MB से छोटी होनी चाहिए",
    mr: "फोटो 5MB पेक्षा लहान असावा",
  },
  "profile.signInToManage": {
    en: "to manage your addresses.",
    hi: "करके अपने पते देखें और बदलें।",
    mr: "करून तुमचे पत्ते पाहा आणि बदला.",
  },
  "profile.newAddress": { en: "New Address", hi: "नया पता", mr: "नवीन पत्ता" },
  "profile.editAddress": {
    en: "Edit address",
    hi: "पता बदलें",
    mr: "पत्ता बदला",
  },
  "profile.deleteAddress": {
    en: "Delete address",
    hi: "पता हटाएँ",
    mr: "पत्ता काढून टाका",
  },
  "profile.saveAddress": {
    en: "Save Address",
    hi: "पता सेव करें",
    mr: "पत्ता सेव्ह करा",
  },
  "profile.deleteConfirmTitle": {
    en: "Delete this address?",
    hi: "क्या यह पता हटाना है?",
    mr: "हा पत्ता काढून टाकायचा का?",
  },
  "profile.deleteConfirmBody": {
    en: "This can't be undone. Any orders already placed with it are unaffected.",
    hi: "यह वापस नहीं आएगा। इस पते पर पहले किए गए ऑर्डर पर कोई असर नहीं होगा।",
    mr: "हे परत करता येणार नाही. या पत्त्यावर आधी केलेल्या ऑर्डरवर काहीही परिणाम होणार नाही.",
  },
  "profile.addressLine1": {
    en: "Address Line 1",
    hi: "पता — पहली लाइन",
    mr: "पत्ता — पहिली ओळ",
  },
  "profile.addressLine2": {
    en: "Address Line 2",
    hi: "पता — दूसरी लाइन",
    mr: "पत्ता — दुसरी ओळ",
  },
  "profile.city": { en: "City", hi: "शहर", mr: "शहर" },
  "profile.state": { en: "State", hi: "राज्य", mr: "राज्य" },
  "profile.pincode": { en: "PIN Code", hi: "पिन कोड", mr: "पिन कोड" },

  /* --------------------------------------------------------------- contact */
  "contact.title": { en: "Contact Us", hi: "संपर्क करें", mr: "संपर्क करा" },
  "contact.subtitle": {
    en: "Questions about a product, an order, or a bulk purchase? Reach out and we'll get back to you.",
    hi: "प्रोडक्ट, ऑर्डर या थोक ख़रीद के बारे में कुछ पूछना है? हमें बताइए, हम ज़रूर जवाब देंगे।",
    mr: "प्रॉडक्ट, ऑर्डर किंवा घाऊक खरेदीबद्दल काही विचारायचे आहे? आम्हाला सांगा, आम्ही नक्की उत्तर देऊ.",
  },
  "contact.phoneHint": {
    en: "Mon to Sat, for orders and product guidance",
    hi: "सोम से शनि — ऑर्डर और प्रोडक्ट की जानकारी के लिए",
    mr: "सोम ते शनि — ऑर्डर आणि प्रॉडक्टच्या माहितीसाठी",
  },
  "contact.emailHint": {
    en: "Send drawings, quantities or bulk enquiries",
    hi: "ड्रॉइंग, मात्रा या थोक पूछताछ भेजें",
    mr: "ड्रॉइंग, प्रमाण किंवा घाऊक चौकशी पाठवा",
  },
  "contact.phoneOptional": {
    en: "Phone (optional)",
    hi: "फ़ोन (ज़रूरी नहीं)",
    mr: "फोन (आवश्यक नाही)",
  },
  "contact.subject": { en: "Subject", hi: "विषय", mr: "विषय" },
  "contact.phone": { en: "Phone", hi: "फ़ोन", mr: "फोन" },
  "contact.email": { en: "Email", hi: "ईमेल", mr: "ईमेल" },
  "contact.address": { en: "Address", hi: "पता", mr: "पत्ता" },
  "contact.getDirections": {
    en: "Get directions",
    hi: "रास्ता देखें",
    mr: "रस्ता पाहा",
  },
  "contact.callNow": {
    en: "Call Now",
    hi: "अभी कॉल करें",
    mr: "आता कॉल करा",
  },
  "contact.formHeading": {
    en: "Review us / Send us a message",
    hi: "हमें रिव्यू दें / संदेश भेजें",
    mr: "आम्हाला रिव्ह्यू द्या / संदेश पाठवा",
  },
  "contact.yourName": { en: "Your Name", hi: "आपका नाम", mr: "तुमचे नाव" },
  "contact.message": { en: "Message", hi: "संदेश", mr: "संदेश" },
  "contact.send": { en: "Send Message", hi: "संदेश भेजें", mr: "संदेश पाठवा" },
  "contact.sending": {
    en: "Sending...",
    hi: "भेजा जा रहा है...",
    mr: "पाठवत आहे...",
  },
  "contact.whatsapp": {
    en: "Chat on WhatsApp",
    hi: "WhatsApp पर बात करें",
    mr: "WhatsApp वर बोला",
  },

  /* ----------------------------------------------------------------- theme */
  "theme.toDark": {
    en: "Switch to dark mode",
    hi: "डार्क मोड चालू करें",
    mr: "डार्क मोड चालू करा",
  },
  "theme.toLight": {
    en: "Switch to light mode",
    hi: "लाइट मोड चालू करें",
    mr: "लाइट मोड चालू करा",
  },

  /* -------------------------------------------------------------- language */
  "language.label": { en: "Language", hi: "भाषा", mr: "भाषा" },
  "language.choose": {
    en: "Choose language",
    hi: "भाषा चुनें",
    mr: "भाषा निवडा",
  },

  /* ---------------------------------------------------------------- review */
  "review.submit": {
    en: "Submit Feedback",
    hi: "अपनी राय भेजें",
    mr: "तुमचे मत पाठवा",
  },
  "review.submitting": {
    en: "Submitting...",
    hi: "भेजा जा रहा है...",
    mr: "पाठवत आहे...",
  },
  "review.heading": {
    en: "How was your experience?",
    hi: "आपका अनुभव कैसा रहा?",
    mr: "तुमचा अनुभव कसा होता?",
  },
  "review.subheading": {
    en: "A quick rating for order {orderNumber} helps us improve.",
    hi: "ऑर्डर {orderNumber} की छोटी-सी रेटिंग हमें बेहतर होने में मदद करती है।",
    mr: "ऑर्डर {orderNumber} ला दिलेली छोटीशी रेटिंग आम्हाला सुधारायला मदत करते.",
  },
  "review.rateStars": {
    en: "Rate {count} stars",
    hi: "{count} स्टार दें",
    mr: "{count} स्टार द्या",
  },
  "review.pickRating": {
    en: "Pick a star rating first",
    hi: "पहले स्टार रेटिंग चुनें",
    mr: "आधी स्टार रेटिंग निवडा",
  },
  "review.commentPlaceholder": {
    en: "Tell us more (optional)",
    hi: "और कुछ बताना चाहें तो लिखें (ज़रूरी नहीं)",
    mr: "आणखी काही सांगायचे असल्यास लिहा (आवश्यक नाही)",
  },

  /* =========================================================================
     STAFF — admin and manager screens.

     These read differently from the customer copy on purpose: they are
     instructions to an operator, not sales copy, so they stay terse and keep
     the English word for anything that names a system concept (Invoice, CSV,
     SKU, HSN, CRM, Lead), which is what staff already say out loud.
     ========================================================================= */
  "staff.dashboard": { en: "Dashboard", hi: "डैशबोर्ड", mr: "डॅशबोर्ड" },
  "staff.backToDashboard": {
    en: "Back to Dashboard",
    hi: "डैशबोर्ड पर वापस",
    mr: "डॅशबोर्डकडे परत",
  },
  "staff.searchEverything": {
    en: "Search everything...",
    hi: "सब कुछ खोजें...",
    mr: "सर्व काही शोधा...",
  },
  "staff.notifications": { en: "Notifications", hi: "सूचनाएँ", mr: "सूचना" },
  "staff.signOut": { en: "Sign Out", hi: "साइन आउट", mr: "साइन आउट" },
  "staff.noAccess": {
    en: "You don't have access",
    hi: "आपके पास इसका अधिकार नहीं है",
    mr: "तुम्हाला याचा अधिकार नाही",
  },
  "staff.noAccessHint": {
    en: "An Admin needs to grant you this permission before you can use this section.",
    hi: "यह हिस्सा इस्तेमाल करने के लिए किसी एडमिन को आपको यह अधिकार देना होगा।",
    mr: "हा भाग वापरण्यासाठी एखाद्या अ‍ॅडमिनने तुम्हाला हा अधिकार द्यावा लागेल.",
  },
  "staff.allCaughtUp": {
    en: "You're all caught up.",
    hi: "अभी कुछ नया नहीं है।",
    mr: "सध्या नवीन काहीही नाही.",
  },
  "staff.markAllRead": {
    en: "Mark all read",
    hi: "सब पढ़ा हुआ करें",
    mr: "सर्व वाचले म्हणून खूण करा",
  },

  /* --- Staff (people) management */
  "staff.title": { en: "Staff", hi: "स्टाफ़", mr: "स्टाफ" },
  "staff.addHeading": {
    en: "Add Admin or Manager",
    hi: "एडमिन या मैनेजर जोड़ें",
    mr: "अ‍ॅडमिन किंवा मॅनेजर जोडा",
  },
  "staff.role": { en: "Role", hi: "भूमिका", mr: "भूमिका" },
  "staff.roleManager": { en: "Manager", hi: "मैनेजर", mr: "मॅनेजर" },
  "staff.roleAdmin": { en: "Admin", hi: "एडमिन", mr: "अ‍ॅडमिन" },
  "staff.roleCustom": {
    en: "Custom (choose permissions)",
    hi: "कस्टम (अधिकार खुद चुनें)",
    mr: "कस्टम (अधिकार स्वतः निवडा)",
  },
  "staff.customHeading": {
    en: "What can this person do?",
    hi: "यह व्यक्ति क्या-क्या कर सकेगा?",
    mr: "ही व्यक्ती काय काय करू शकेल?",
  },
  "staff.customHint": {
    en: "They are created as a Manager with exactly the capabilities you tick here. You can change these any time from the list below.",
    hi: "इन्हें मैनेजर के रूप में बनाया जाएगा, बस उन्हीं अधिकारों के साथ जो आप यहाँ चुनेंगे। इन्हें नीचे दी गई सूची से कभी भी बदला जा सकता है।",
    mr: "यांना मॅनेजर म्हणून तयार केले जाईल, फक्त तुम्ही इथे निवडलेल्या अधिकारांसह. हे खालच्या यादीतून कधीही बदलता येतील.",
  },
  "staff.customNoneSelected": {
    en: "Pick at least one capability, or choose Manager for the standard set.",
    hi: "कम से कम एक अधिकार चुनें, या मानक सेट के लिए मैनेजर चुनें।",
    mr: "किमान एक अधिकार निवडा, किंवा ठरलेल्या संचासाठी मॅनेजर निवडा.",
  },
  "staff.addMember": {
    en: "Add Staff Member",
    hi: "स्टाफ़ जोड़ें",
    mr: "स्टाफ जोडा",
  },
  "staff.adding": { en: "Adding...", hi: "जोड़ा जा रहा है...", mr: "जोडत आहे..." },
  "staff.addedAs": {
    en: "{name} added as {role}. They'll get an email to set their password.",
    hi: "{name} को {role} के रूप में जोड़ दिया गया। पासवर्ड बनाने का ईमेल उन्हें भेज दिया गया है।",
    mr: "{name} यांना {role} म्हणून जोडले. पासवर्ड तयार करण्यासाठी त्यांना ईमेल पाठवला आहे.",
  },
  "staff.loadFailed": {
    en: "Failed to load staff",
    hi: "स्टाफ़ लोड नहीं हो पाया",
    mr: "स्टाफ लोड होऊ शकला नाही",
  },
  "staff.addFailed": {
    en: "Could not add staff member",
    hi: "स्टाफ़ नहीं जोड़ा जा सका",
    mr: "स्टाफ जोडता आला नाही",
  },
  "staff.updateFailed": {
    en: "Could not update staff member",
    hi: "स्टाफ़ अपडेट नहीं हो सका",
    mr: "स्टाफ अपडेट होऊ शकला नाही",
  },
  "staff.permissionsFailed": {
    en: "Could not update permissions",
    hi: "अधिकार अपडेट नहीं हो सके",
    mr: "अधिकार अपडेट होऊ शकले नाहीत",
  },
  "staff.active": { en: "Active", hi: "सक्रिय", mr: "सक्रिय" },
  "staff.inactive": { en: "Inactive", hi: "निष्क्रिय", mr: "निष्क्रिय" },
  "staff.permissions": { en: "Permissions", hi: "अधिकार", mr: "अधिकार" },
  "staff.you": { en: "You", hi: "आप", mr: "तुम्ही" },
  "staff.adminAlwaysFull": {
    en: "Admins always have full access — permissions can only be customised for Managers.",
    hi: "एडमिन के पास हमेशा पूरा अधिकार रहता है — अधिकार सिर्फ़ मैनेजर के लिए बदले जा सकते हैं।",
    mr: "अ‍ॅडमिनकडे नेहमीच पूर्ण अधिकार असतो — अधिकार फक्त मॅनेजरसाठी बदलता येतात.",
  },

  /* --- staff dashboards */
  "staff.greetingMorning": {
    en: "Good morning",
    hi: "सुप्रभात",
    mr: "सुप्रभात",
  },
  "staff.greetingAfternoon": {
    en: "Good afternoon",
    hi: "नमस्कार",
    mr: "नमस्कार",
  },
  "staff.greetingEvening": {
    en: "Good evening",
    hi: "शुभ संध्या",
    mr: "शुभ संध्याकाळ",
  },
  "staff.yourWorkspace": {
    en: "Your workspace",
    hi: "आपका कार्यक्षेत्र",
    mr: "तुमचे कार्यक्षेत्र",
  },
  "staff.businessOverview": {
    en: "Business overview",
    hi: "कारोबार का हाल",
    mr: "व्यवसायाची स्थिती",
  },
  "staff.signingOut": {
    en: "Signing out...",
    hi: "साइन आउट हो रहा है...",
    mr: "साइन आउट होत आहे...",
  },

  /* --- workspace tiles */
  "tile.products": { en: "Products", hi: "प्रोडक्ट", mr: "प्रॉडक्ट" },
  "tile.productsHint": {
    en: "Add products, edit details and pricing",
    hi: "प्रोडक्ट जोड़ें, जानकारी और रेट बदलें",
    mr: "प्रॉडक्ट जोडा, माहिती आणि रेट बदला",
  },
  "tile.categories": { en: "Categories", hi: "श्रेणियाँ", mr: "श्रेणी" },
  "tile.categoriesHint": {
    en: "Organise how products are grouped",
    hi: "प्रोडक्ट किस समूह में दिखें, यह तय करें",
    mr: "प्रॉडक्ट कोणत्या गटात दिसतील ते ठरवा",
  },
  "tile.inventory": { en: "Stock", hi: "स्टॉक", mr: "स्टॉक" },
  "tile.inventoryHint": {
    en: "Raw materials and product stock, batches and QR labels",
    hi: "कच्चा माल, स्टॉक, बैच और QR लेबल",
    mr: "कच्चा माल, स्टॉक, बॅच आणि QR लेबल",
  },
  "tile.orders": { en: "Orders", hi: "ऑर्डर", mr: "ऑर्डर" },
  "tile.ordersHint": {
    en: "Track, update and fulfil customer orders",
    hi: "ग्राहकों के ऑर्डर देखें, अपडेट करें और पूरे करें",
    mr: "ग्राहकांच्या ऑर्डर पाहा, अपडेट करा आणि पूर्ण करा",
  },
  "tile.quotes": { en: "Bulk Quotes", hi: "थोक रेट", mr: "घाऊक रेट" },
  "tile.quotesHint": {
    en: "Respond to bulk pricing requests",
    hi: "थोक रेट की रिक्वेस्ट का जवाब दें",
    mr: "घाऊक रेटच्या विनंत्यांना उत्तर द्या",
  },
  "tile.staff": { en: "Staff", hi: "स्टाफ़", mr: "स्टाफ" },
  "tile.staffHint": {
    en: "Add managers and set their permissions",
    hi: "मैनेजर जोड़ें और उनके अधिकार तय करें",
    mr: "मॅनेजर जोडा आणि त्यांचे अधिकार ठरवा",
  },
  "tile.customers": { en: "Customers", hi: "ग्राहक", mr: "ग्राहक" },
  "tile.customersHint": {
    en: "Customer history and activity",
    hi: "ग्राहकों का रिकॉर्ड और गतिविधि",
    mr: "ग्राहकांचा रेकॉर्ड आणि हालचाल",
  },
  "tile.leads": { en: "Leads", hi: "नए ग्राहक", mr: "नवीन ग्राहक" },
  "tile.leadsHint": {
    en: "Follow up and convert new enquiries",
    hi: "नई पूछताछ पर फ़ॉलो-अप करें",
    mr: "नवीन चौकशीवर फॉलो-अप करा",
  },
  "tile.tasks": { en: "Tasks", hi: "काम", mr: "कामे" },
  "tile.tasksHint": {
    en: "Assign and track team follow-ups",
    hi: "टीम के फ़ॉलो-अप बाँटें और देखें",
    mr: "टीमची फॉलो-अप कामे वाटा आणि पाहा",
  },
  "tile.myTasks": { en: "My Tasks", hi: "मेरे काम", mr: "माझी कामे" },
  "tile.myTasksHint": {
    en: "Your follow-ups and reminders",
    hi: "आपके फ़ॉलो-अप और रिमाइंडर",
    mr: "तुमची फॉलो-अप कामे आणि स्मरणपत्रे",
  },

  /* --- "needs attention" metric cards */
  "attention.awaitingPayment": {
    en: "Awaiting payment",
    hi: "पेमेंट बाकी",
    mr: "पेमेंट बाकी",
  },
  "attention.awaitingPaymentHint": {
    en: "Orders not paid yet",
    hi: "जिन ऑर्डर का पेमेंट नहीं आया",
    mr: "ज्या ऑर्डरचे पेमेंट आलेले नाही",
  },
  "attention.readyToFulfil": {
    en: "Ready to fulfil",
    hi: "भेजने के लिए तैयार",
    mr: "पाठवण्यासाठी तयार",
  },
  "attention.readyToFulfilHint": {
    en: "Paid and waiting to ship",
    hi: "पेमेंट हो गया, भेजना बाकी",
    mr: "पेमेंट झाले, पाठवणे बाकी",
  },
  "attention.outOfStock": {
    en: "Out of stock",
    hi: "स्टॉक ख़त्म",
    mr: "स्टॉक संपला",
  },
  "attention.outOfStockHint": {
    en: "Cannot be ordered",
    hi: "अभी ऑर्डर नहीं हो सकते",
    mr: "सध्या ऑर्डर होऊ शकत नाही",
  },
  "attention.lowStock": { en: "Low stock", hi: "स्टॉक कम", mr: "स्टॉक कमी" },
  "attention.lowStockHint": {
    en: "Running out soon",
    hi: "जल्द ख़त्म होने वाला है",
    mr: "लवकरच संपणार आहे",
  },
  "attention.overdueTasks": {
    en: "Overdue tasks",
    hi: "देर से चल रहे काम",
    mr: "उशीर झालेली कामे",
  },
  "attention.overdueTasksHint": {
    en: "Past their due date",
    hi: "तय तारीख़ निकल चुकी है",
    mr: "ठरलेली तारीख उलटून गेली आहे",
  },
  "attention.newLeads": {
    en: "New leads",
    hi: "नई पूछताछ",
    mr: "नवीन चौकशी",
  },
  "attention.newLeadsHint": {
    en: "Not contacted yet",
    hi: "अभी संपर्क नहीं किया",
    mr: "अजून संपर्क केलेला नाही",
  },

  /* --- reports */
  "report.totalRevenue": {
    en: "Total Revenue",
    hi: "कुल कमाई",
    mr: "एकूण उत्पन्न",
  },
  "report.totalOrders": {
    en: "Total Orders",
    hi: "कुल ऑर्डर",
    mr: "एकूण ऑर्डर",
  },
  "report.paymentPending": {
    en: "Payment Pending",
    hi: "पेमेंट बाकी",
    mr: "पेमेंट बाकी",
  },
  "report.lowStockItems": {
    en: "Low Stock Items",
    hi: "कम स्टॉक वाले प्रोडक्ट",
    mr: "कमी स्टॉक असलेले प्रॉडक्ट",
  },
  "report.bestSelling": {
    en: "Best-Selling Products",
    hi: "सबसे ज़्यादा बिकने वाले प्रोडक्ट",
    mr: "सर्वाधिक विकले जाणारे प्रॉडक्ट",
  },
  "report.frequentBuyers": {
    en: "Frequent Buyers",
    hi: "नियमित ग्राहक",
    mr: "नियमित ग्राहक",
  },
  "report.noRepeatCustomers": {
    en: "No repeat customers yet.",
    hi: "अभी कोई नियमित ग्राहक नहीं है।",
    mr: "अजून एकही नियमित ग्राहक नाही.",
  },
  "report.month": { en: "Month", hi: "महीना", mr: "महिना" },
  "report.year": { en: "Year", hi: "साल", mr: "वर्ष" },
  "report.loadFailed": {
    en: "Failed to load report",
    hi: "रिपोर्ट लोड नहीं हो पाई",
    mr: "रिपोर्ट लोड होऊ शकली नाही",
  },

  /* --- global search */
  "search.needsAttention": {
    en: "Needs your attention",
    hi: "इन पर ध्यान देना है",
    mr: "याकडे लक्ष द्यायचे आहे",
  },
  "search.placeholder": {
    en: "Search products, orders, customers, leads...",
    hi: "प्रोडक्ट, ऑर्डर, ग्राहक, पूछताछ खोजें...",
    mr: "प्रॉडक्ट, ऑर्डर, ग्राहक, चौकशी शोधा...",
  },
  "search.typeMore": {
    en: "Type at least 2 characters to search.",
    hi: "खोजने के लिए कम से कम 2 अक्षर लिखें।",
    mr: "शोधण्यासाठी किमान 2 अक्षरे लिहा.",
  },
  "search.searching": {
    en: "Searching...",
    hi: "खोजा जा रहा है...",
    mr: "शोधत आहे...",
  },
  "search.noMatches": {
    en: "No matches for",
    hi: "कोई नतीजा नहीं मिला —",
    mr: "काहीही सापडले नाही —",
  },

  /* --- voice search */
  "search.voiceStart": {
    en: "Search by voice",
    hi: "बोलकर खोजें",
    mr: "बोलून शोधा",
  },
  "search.voiceStop": {
    en: "Listening — tap to stop",
    hi: "सुन रहे हैं — रोकने के लिए दबाएँ",
    mr: "ऐकत आहोत — थांबवण्यासाठी दाबा",
  },
  "search.voiceDenied": {
    en: "Microphone blocked — allow it in your browser settings",
    hi: "माइक बंद है — ब्राउज़र सेटिंग में इसकी अनुमति दें",
    mr: "मायक्रोफोन बंद आहे — ब्राउझर सेटिंगमध्ये परवानगी द्या",
  },
  "search.voiceNoSpeech": {
    en: "Didn't catch that — try again",
    hi: "सुनाई नहीं दिया — फिर से बोलें",
    mr: "ऐकू आले नाही — पुन्हा बोला",
  },

  /* --- capability names, shown next to each checkbox */
  "perm.MANAGE_PRODUCTS": {
    en: "Manage Products",
    hi: "प्रोडक्ट संभालें",
    mr: "प्रॉडक्ट सांभाळा",
  },
  "perm.MANAGE_INVENTORY": {
    en: "Manage Inventory",
    hi: "स्टॉक संभालें",
    mr: "स्टॉक सांभाळा",
  },
  "perm.MANAGE_ORDERS": {
    en: "Manage Orders",
    hi: "ऑर्डर संभालें",
    mr: "ऑर्डर सांभाळा",
  },
  "perm.MANAGE_USERS": {
    en: "Manage Users",
    hi: "यूज़र संभालें",
    mr: "युजर सांभाळा",
  },
  "perm.VIEW_REPORTS": {
    en: "View Reports",
    hi: "रिपोर्ट देखें",
    mr: "रिपोर्ट पाहा",
  },
  "perm.MANAGE_CRM": { en: "Manage CRM", hi: "CRM संभालें", mr: "CRM सांभाळा" },

  /* --- what each capability actually lets the person do */
  "permHint.MANAGE_PRODUCTS": {
    en: "Create, edit and delete products, categories and images",
    hi: "प्रोडक्ट, श्रेणियाँ और फ़ोटो जोड़ें, बदलें और हटाएँ",
    mr: "प्रॉडक्ट, श्रेणी आणि फोटो जोडा, बदला आणि काढून टाका",
  },
  "permHint.MANAGE_INVENTORY": {
    en: "Adjust stock levels, low-stock alerts and CSV import/export",
    hi: "स्टॉक, कम-स्टॉक अलर्ट और CSV इम्पोर्ट/एक्सपोर्ट संभालें",
    mr: "स्टॉक, कमी-स्टॉक अलर्ट आणि CSV इम्पोर्ट/एक्सपोर्ट सांभाळा",
  },
  "permHint.MANAGE_ORDERS": {
    en: "View and update customer orders and bulk quote requests",
    hi: "ग्राहकों के ऑर्डर और थोक रेट की रिक्वेस्ट देखें और अपडेट करें",
    mr: "ग्राहकांच्या ऑर्डर आणि घाऊक रेटच्या विनंत्या पाहा व अपडेट करा",
  },
  "permHint.MANAGE_USERS": {
    en: "Add staff accounts and change their permissions",
    hi: "स्टाफ़ खाते जोड़ें और उनके अधिकार बदलें",
    mr: "स्टाफ खाती जोडा आणि त्यांचे अधिकार बदला",
  },
  "permHint.VIEW_REPORTS": {
    en: "See revenue, best sellers and frequent buyers",
    hi: "कमाई, सबसे ज़्यादा बिकने वाले प्रोडक्ट और नियमित ग्राहक देखें",
    mr: "उत्पन्न, सर्वाधिक विकले जाणारे प्रॉडक्ट आणि नियमित ग्राहक पाहा",
  },
  "permHint.MANAGE_CRM": {
    en: "View customer profiles, recover abandoned carts and send review requests",
    hi: "ग्राहक प्रोफ़ाइल देखें, छोड़े गए कार्ट वापस लाएँ और रिव्यू के लिए कहें",
    mr: "ग्राहक प्रोफाइल पाहा, सोडलेले कार्ट परत आणा आणि रिव्ह्यूसाठी विनंती पाठवा",
  },
} satisfies Record<string, Entry>;

export type TranslationKey = keyof typeof translations;
