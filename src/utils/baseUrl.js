import AsyncStorage from "@react-native-async-storage/async-storage";

const defaultBaseURL = "https://jtsc-cbse-webapp.dds-erp.com";
const defaultWebAppBaseURL = "https://jtsc-cbse-webapp.dds-erp.com";

const baseUrlSsc = "https://jtsc-webapp.dds-erp.com";
const webAppBaseUrlSsc = "https://jtsc-webapp.dds-erp.com";

const baseUrlHiraghat = "https://jtsc-hiraghat-webapp.dds-erp.com";
const webAppBaseUrlHiraghat = "https://jtsc-hiraghat-webapp.dds-erp.com";

const STORAGE_KEYS = {
  instituteId: "selectedInstituteId",
  apiBaseURL: "apiBaseURL",
  webAppBaseURL: "webAppBaseURL",
};

export const INSTITUTES = [
  {
    id: "ssc",
    label: "Jhulelal Trust School (S.S.C. Board)",
    baseURL: baseUrlSsc,
    webAppBaseURL: webAppBaseUrlSsc,
  },
  {
    id: "cbse",
    label: "Jhulelal Trust School (C.B.S.E. Board)",
    baseURL: defaultBaseURL,
    webAppBaseURL: defaultWebAppBaseURL,
  },
  {
    id: "hiraghat",
    label: "Jhulelal Trust International School Hiraghat, Ulhasnagar 3",
    baseURL: baseUrlHiraghat,
    webAppBaseURL: webAppBaseUrlHiraghat,
  },
];

export async function setSelectedInstitute(instituteId) {
  const institute = INSTITUTES.find((item) => item.id === instituteId);
  if (!institute) return null;

  await Promise.all([
    AsyncStorage.setItem(STORAGE_KEYS.instituteId, institute.id),
    AsyncStorage.setItem(STORAGE_KEYS.apiBaseURL, institute.baseURL),
    AsyncStorage.setItem(STORAGE_KEYS.webAppBaseURL, institute.webAppBaseURL),
  ]);

  return institute;
}

export async function getSelectedInstituteId() {
  return (await AsyncStorage.getItem(STORAGE_KEYS.instituteId)) ?? null;
}

export async function getApiBaseURL() {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.apiBaseURL);
  return stored || defaultBaseURL;
}

export async function getWebAppBaseURL() {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.webAppBaseURL);
  return stored || defaultWebAppBaseURL;
}

const baseURL = defaultBaseURL;
const webAppBaseURL = defaultWebAppBaseURL;

export default baseURL;
export { webAppBaseURL, baseUrlSsc, webAppBaseUrlSsc };
