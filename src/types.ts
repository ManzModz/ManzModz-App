export interface APK {
  id: string;
  name: string;
  category: string;
  logo: string;
  description: string;
  link: string;
  version: string;
  hits: number;
  date: string;
  changelog: string[];
  info: {
    architecture: string;
    androidSupport: string;
    developer: string;
  };
}

export interface Comment {
  id: string;
  name: string;
  text: string;
  time: string;
}

export interface Request {
  id: string;
  appName: string;
  userName: string;
  time: string;
}
