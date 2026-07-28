export type EmailValidationMessages = {
  emailRequired: string;
  emailInvalid: string;
};

export type CommonValidationMessages = EmailValidationMessages & {
  uuidInvalid: string;
  slugRequired: string;
  slugInvalid: string;
  jsonInvalid: string;
};

export type FullNameValidationMessages = {
  fullNameMin: string;
  fullNameMax: string;
};

export type OnboardingValidationMessages = FullNameValidationMessages & {
  workspaceNameMin: string;
  workspaceNameMax: string;
};

export type PlanFormValidationMessages = {
  nameRequired: string;
  currencyRequired: string;
  priceAmountInvalid: string;
  featuresRequired: string;
  limitsRequired: string;
};

export type PromoCodeValidationMessages = {
  codeRequired: string;
  codeFormat: string;
  discountValueInvalid: string;
  discountValueGt0: string;
  maxRedemptionsGt0: string;
  percentageMax100: string;
};

export type EnterpriseFormValidationMessages = {
  currencyRequired: string;
  overridesInvalidJson: string;
};

export type LegalDocumentValidationMessages = {
  localeRequired: string;
  contentRequired: string;
};
