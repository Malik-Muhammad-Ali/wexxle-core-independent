declare const wexxleBrand: unique symbol;

export type Brand<TValue, TBrand extends string> = TValue & {
  readonly [wexxleBrand]: TBrand;
};
