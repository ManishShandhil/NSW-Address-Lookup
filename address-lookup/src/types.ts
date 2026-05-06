export interface Location {
  latitude: number;
  longitude: number;
}

export interface AddressResponse {
  location: Location;
  suburb: string | null;
  stateElectoralDistrict: string | null;
}

export interface ApiError {
  error: string;
}