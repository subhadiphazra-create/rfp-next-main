export default async function getCurrentCountryCode(): Promise<string | null> {
  const getFromLocale = () => {
    try {
      const locale = navigator.language;
      if (locale && locale.includes('-')) {
        const countryCode = locale.split('-')[1];
        return countryCode.toUpperCase();
      }
    } catch (error) {
      console.warn("Could not access browser locale:", error);
    }
    return null;
  };

  const getFromIP = async () => {
    try {
      const response = await fetch('https://ip-api.com/json/?fields=countryCode');
      if (!response.ok) return null;
      const data = await response.json();
      return data.countryCode;
    } catch (error) {
      console.warn("Could not fetch country code from IP:", error);
      return null;
    }
  };

  console.info("[COUNTRY_CODE] Attempt 1: Trying to get country code from browser locale...");
  const localeCode = getFromLocale();

  if (localeCode) {
    console.info(`[COUNTRY_CODE] Success from locale: Found country code "${localeCode}".`);
    return localeCode;
  }

  console.info("[COUNTRY_CODE] Attempt 2: Locale failed. Falling back to IP geolocation...");
  const ipCode = await getFromIP();

  if (ipCode) {
    console.info(`[COUNTRY_CODE] Success from IP: Found country code "${ipCode}".`);
  } else {
    console.info("[COUNTRY_CODE] Both methods failed. Could not determine country code.");
  }

  return ipCode;
}
