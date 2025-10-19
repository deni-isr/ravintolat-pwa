export type Restaurant = {
  _id: string;
  name: string;
  address: string;
  postalCode?: string;
  city: string;
  phone?: string;
  company?: string;
  location?: {
    type: 'Point';
    coordinates: [number, number];
  };
};

export type Course = {
  name?: string;
  price?: string;
  diets?: string[] | string;
};

export type DailyMenu = {
  courses?: Course[];
};

export type WeeklyDay = {
  date?: string;
  courses?: Course[];
};

export type WeeklyMenu = {
  days?: WeeklyDay[];
};

export type ViewMode = 'day' | 'week';

export type LatLon = { lat: number; lon: number };
