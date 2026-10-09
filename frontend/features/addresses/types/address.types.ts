export interface Address {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  /** Set only when this address was placed via the map picker. */
  latitude: number | null;
  longitude: number | null;
}

export interface AddressListResponse {
  success: boolean;
  data: { addresses: Address[] };
}

export interface AddressResponse {
  success: boolean;
  data: { address: Address };
}
