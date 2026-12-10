// Codes ISO 3166-1 alpha-2. Les noms viennent du navigateur (Intl.DisplayNames), dans la langue
// de la page ; le back-end valide le code contre son propre référentiel (UNKNOWN_COUNTRY).
const ALL =
  "AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI CV KH CM CA KY CF TD CL CN CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN WF EH YE ZM ZW".split(
    " ",
  );

// En tête de liste : la RDC, puis les grands pays de la diaspora congolaise.
const FIRST = ["CD", "BE", "FR", "GB", "CA", "US", "ZA", "AE", "CG", "AO"];

export function countryOptions(locale: string): { code: string; name: string }[] {
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const label = (code: string) => names.of(code) ?? code;
  const rest = ALL.filter((code) => !FIRST.includes(code)).sort((a, b) => label(a).localeCompare(label(b), locale));
  return [...FIRST, ...rest].map((code) => ({ code, name: label(code) }));
}

export function isCountryCode(value: string | null): value is string {
  return value !== null && ALL.includes(value.toUpperCase());
}
