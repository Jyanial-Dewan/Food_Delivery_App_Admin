export interface Token {
  isLoggedIn: boolean;
  user_id: number;
  user_type: string;
  access_token: string;
  refresh_token: string;
  issuedAt: string;
  message: string;
}

export interface IUser {
  user_id: number;
  username: string;
  user_type: string;
  email: string;
  phone: string[];
  first_name: string;
  last_name: string;
  created_at: string;
  latitude: number | null;
  longitude: number | null;
  connection_time: string | null;
  profile_image_original: string;
  profile_image_thumbnail: string;
  address?: string;
}

export interface IActiveUser {
  userId: number;
  sessions: number;
}
