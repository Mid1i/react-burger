export type TIngredient = {
  _id: string;
  name: string;
  type: string;
  proteins: number;
  fat: number;
  carbohydrates: number;
  calories: number;
  price: number;
  image: string;
  image_large: string;
  image_mobile: string;
  __v: number;
};

export type TOrder = {
  number: number;
};

export type TUser = {
  email: string;
  name: string;
};

export type TLogin = {
  email: string;
  password: string;
};

export type TRegistration = TLogin & { name: string };

export type TTokens = {
  accessToken: string;
  refreshToken: string;
};
