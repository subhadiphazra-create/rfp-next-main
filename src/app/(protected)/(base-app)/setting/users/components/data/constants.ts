import countryCodes from "./country-codes.json";

export const CLIENT_ADMIN_GROUP_ID: string =
  "30061e22-f548-4568-b748-636805786947";

export const COUNTRY_CODE_WISE_DIAL_CODE: Record<string, string> = countryCodes.reduce(
  (map, { dial_code, code }) => ({
    ...map,
    [code]: dial_code,
  }),
  {}
);

export const COUNTRY_CODE_WISE_COUNTRY_NAME: Record<string, string> = countryCodes.reduce(
  (map, { name, code }) => ({
    ...map,
    [code]: name,
  }),
  {}
);

export const DIAL_CODE_WISE_COUNTRY_CODE: Record<string, string> = countryCodes.reduce(
  (map, { dial_code, code }) => ({
    ...map,
    [dial_code]: code,
  }),
  {}
);

export const CURRENT_COUNTRY_CODE = "US";
