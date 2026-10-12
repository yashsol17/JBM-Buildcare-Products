/**
 * Single source of truth for the public-facing company details, so the
 * contact page, footer and anywhere else can't drift apart. The backend keeps
 * its own copy in shared/pdf/invoice.ts for the printed invoice — update both
 * together if any of this changes.
 */
export const COMPANY = {
  name: "JBM Buildcare Products",
  tagline: "Where Future Meets Innovation",

  phoneDisplay: "+91 85303 86363",
  /** Digits only, for the tel: link. */
  phoneHref: "tel:+918530386363",

  emailDisplay: "jbmbuildcareproduct@gmail.com",
  emailHref: "mailto:jbmbuildcareproduct@gmail.com",

  gstin: "27EHDPM8440L1ZV",

  /**
   * Named on the Privacy Policy and Terms. Both the IT Act SPDI Rules 2011 and
   * the Consumer Protection (E-Commerce) Rules 2020 require a real, named
   * person here with contact details — not a role or a shared inbox.
   */
  grievanceOfficer: "Chirag Mittal",

  /** The GST-registered address, as printed on tax invoices and the TDS sheets. */
  addressLine1: "Sr No. 20, Kiwale Gaon, Dehuroad",
  addressLine2: "Pune - 412101, Maharashtra, India",

  /**
   * Pinned by coordinates rather than by address text: the works sits near the
   * Kiwale/Mamurdi boundary, and geocoding the postal address alone lands the
   * pin on the wrong side of it.
   */
  latitude: 18.671176,
  longitude: 73.719705,
} as const;

export const COMPANY_ADDRESS_FULL = `${COMPANY.addressLine1}, ${COMPANY.addressLine2}`;

const COORDS = `${COMPANY.latitude},${COMPANY.longitude}`;

/**
 * The `output=embed` form renders a Google map in an iframe without needing an
 * API key or billing account — worth keeping while the site is pre-launch.
 */
export const MAP_EMBED_URL = `https://www.google.com/maps?q=${COORDS}&z=16&output=embed`;

/** Opens the exact pin in the visitor's own Maps app for directions. */
export const MAP_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${COORDS}`;
