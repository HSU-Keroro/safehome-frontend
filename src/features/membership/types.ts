export type SignupForm = {
  name: string;
  postcode: string;
  address: string;
  addressDetail: string;
  /** 숫자만 저장 (YYYYMMDD) */
  birth: string;
  height: string;
  weight: string;
  medicalHistory: string;
  agreeTerms: boolean;
  agreePrivacy: boolean;
};
