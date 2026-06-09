export type SiteConfig = {
  name: string;
  websiteUrl:string;
  apiBaseUrl: string;
  api: {
    citiesUrl: string;
    commoditiesUrl: string;
    carouselUrl: string;
    streamUrl: string;
    refreshMs: number;
  };
  auth: {
    loginUrl: string;
    registerUrl: string;
  };
  admin: {
    url: string;
  };
  commodityMapping: {
    indianGoldId: number;
    indianSilverId: number;
  };
};

const baseurl='https://elixirgold-client-re34.vercel.app/api/'

export const siteConfig: SiteConfig = {
  name: 'Elixir Gold',
  websiteUrl:'https://elixirgold-client-re34.vercel.app',
  apiBaseUrl: baseurl,
  api: {
    citiesUrl : `${baseurl}cities`,
    commoditiesUrl: 'https://elixirgold-client-re34.vercel.app/api/commodities',
    carouselUrl:`${baseurl}carousel`,
    streamUrl:
      'https://bcast.kanhajewellers.in:7768/VOTSBroadcastStreaming/Services/xml/GetLiveRateByTemplateID/kanha',
    refreshMs: 1000,
  },
  auth: {
    loginUrl: `${baseurl}auth/login`,
    registerUrl: `${baseurl}auth/register`,
  },
  admin: {
    url: 'https://elixirgold-client-re34.vercel.app/admin',
  },
  commodityMapping: {
    indianGoldId: 2753,
    indianSilverId: 2754,
  },
};
