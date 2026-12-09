import type { RegionItem } from "@/app/lib/types";

export type HardcodedDistrict = RegionItem & { villages: RegionItem[] };
export type HardcodedRegency = RegionItem & { districts: HardcodedDistrict[] };

export const DIY_PROVINCE: RegionItem = {
  "id": "34",
  "nama": "Daerah Istimewa Yogyakarta"
};

export const DIY_REGENCIES: HardcodedRegency[] = [
  {
    "id": "34.01",
    "nama": "Kabupaten Kulon Progo",
    "districts": [
      {
        "id": "34.01.01",
        "nama": "Temon",
        "villages": [
          {
            "id": "34.01.01.2001",
            "nama": "Jangkaran"
          },
          {
            "id": "34.01.01.2002",
            "nama": "Sindutan"
          },
          {
            "id": "34.01.01.2003",
            "nama": "Palihan"
          },
          {
            "id": "34.01.01.2004",
            "nama": "Glagah"
          },
          {
            "id": "34.01.01.2005",
            "nama": "Kalidengen"
          },
          {
            "id": "34.01.01.2006",
            "nama": "Plumbon"
          },
          {
            "id": "34.01.01.2007",
            "nama": "Kedundang"
          },
          {
            "id": "34.01.01.2008",
            "nama": "Demen"
          },
          {
            "id": "34.01.01.2009",
            "nama": "Kulur"
          },
          {
            "id": "34.01.01.2010",
            "nama": "Kaligintung"
          },
          {
            "id": "34.01.01.2011",
            "nama": "Temon Wetan"
          },
          {
            "id": "34.01.01.2012",
            "nama": "Temon Kulon"
          },
          {
            "id": "34.01.01.2013",
            "nama": "Kebonrejo"
          },
          {
            "id": "34.01.01.2014",
            "nama": "Janten"
          },
          {
            "id": "34.01.01.2015",
            "nama": "Karangwuluh"
          }
        ]
      },
      {
        "id": "34.01.02",
        "nama": "Wates",
        "villages": [
          {
            "id": "34.01.02.1008",
            "nama": "Wates"
          },
          {
            "id": "34.01.02.2001",
            "nama": "Karangwuni"
          },
          {
            "id": "34.01.02.2002",
            "nama": "Sogan"
          },
          {
            "id": "34.01.02.2003",
            "nama": "Kulwaru"
          },
          {
            "id": "34.01.02.2004",
            "nama": "Ngestiharjo"
          },
          {
            "id": "34.01.02.2005",
            "nama": "Bendungan"
          },
          {
            "id": "34.01.02.2006",
            "nama": "Triharjo"
          },
          {
            "id": "34.01.02.2007",
            "nama": "Giripeni"
          }
        ]
      },
      {
        "id": "34.01.03",
        "nama": "Panjatan",
        "villages": [
          {
            "id": "34.01.03.2001",
            "nama": "Garongan"
          },
          {
            "id": "34.01.03.2002",
            "nama": "Pleret"
          },
          {
            "id": "34.01.03.2003",
            "nama": "Bugel"
          },
          {
            "id": "34.01.03.2004",
            "nama": "Kanoman"
          },
          {
            "id": "34.01.03.2005",
            "nama": "Depok"
          },
          {
            "id": "34.01.03.2006",
            "nama": "Bojong"
          },
          {
            "id": "34.01.03.2007",
            "nama": "Tayuban"
          },
          {
            "id": "34.01.03.2008",
            "nama": "Gotakan"
          },
          {
            "id": "34.01.03.2009",
            "nama": "Panjatan"
          },
          {
            "id": "34.01.03.2010",
            "nama": "Cerme"
          },
          {
            "id": "34.01.03.2011",
            "nama": "Krembangan"
          }
        ]
      },
      {
        "id": "34.01.04",
        "nama": "Galur",
        "villages": [
          {
            "id": "34.01.04.2001",
            "nama": "Banaran"
          },
          {
            "id": "34.01.04.2002",
            "nama": "Kranggan"
          },
          {
            "id": "34.01.04.2003",
            "nama": "Nomporejo"
          },
          {
            "id": "34.01.04.2004",
            "nama": "Karangsewu"
          },
          {
            "id": "34.01.04.2005",
            "nama": "Tirtorahayu"
          },
          {
            "id": "34.01.04.2006",
            "nama": "Pandowan"
          },
          {
            "id": "34.01.04.2007",
            "nama": "Brosot"
          }
        ]
      },
      {
        "id": "34.01.05",
        "nama": "Lendah",
        "villages": [
          {
            "id": "34.01.05.2001",
            "nama": "Wahyuharjo"
          },
          {
            "id": "34.01.05.2002",
            "nama": "Bumirejo"
          },
          {
            "id": "34.01.05.2003",
            "nama": "Jatirejo"
          },
          {
            "id": "34.01.05.2004",
            "nama": "Sidorejo"
          },
          {
            "id": "34.01.05.2005",
            "nama": "Gulurejo"
          },
          {
            "id": "34.01.05.2006",
            "nama": "Ngentakrejo"
          }
        ]
      },
      {
        "id": "34.01.06",
        "nama": "Sentolo",
        "villages": [
          {
            "id": "34.01.06.2001",
            "nama": "Demangrejo"
          },
          {
            "id": "34.01.06.2002",
            "nama": "Srikayangan"
          },
          {
            "id": "34.01.06.2003",
            "nama": "Tuksono"
          },
          {
            "id": "34.01.06.2004",
            "nama": "Salamrejo"
          },
          {
            "id": "34.01.06.2005",
            "nama": "Sukoreno"
          },
          {
            "id": "34.01.06.2006",
            "nama": "Kaliagung"
          },
          {
            "id": "34.01.06.2007",
            "nama": "Sentolo"
          },
          {
            "id": "34.01.06.2008",
            "nama": "Banguncipto"
          }
        ]
      },
      {
        "id": "34.01.07",
        "nama": "Pengasih",
        "villages": [
          {
            "id": "34.01.07.2001",
            "nama": "Tawangsari"
          },
          {
            "id": "34.01.07.2002",
            "nama": "Karangsari"
          },
          {
            "id": "34.01.07.2003",
            "nama": "Kedungsari"
          },
          {
            "id": "34.01.07.2004",
            "nama": "Margosari"
          },
          {
            "id": "34.01.07.2005",
            "nama": "Pengasih"
          },
          {
            "id": "34.01.07.2006",
            "nama": "Sendangsari"
          },
          {
            "id": "34.01.07.2007",
            "nama": "Sidomulyo"
          }
        ]
      },
      {
        "id": "34.01.08",
        "nama": "Kokap",
        "villages": [
          {
            "id": "34.01.08.2001",
            "nama": "Hargomulyo"
          },
          {
            "id": "34.01.08.2002",
            "nama": "Hargorejo"
          },
          {
            "id": "34.01.08.2003",
            "nama": "Hargowilis"
          },
          {
            "id": "34.01.08.2004",
            "nama": "Kalirejo"
          },
          {
            "id": "34.01.08.2005",
            "nama": "Hargotirto"
          }
        ]
      },
      {
        "id": "34.01.09",
        "nama": "Girimulyo",
        "villages": [
          {
            "id": "34.01.09.2001",
            "nama": "Jatimulyo"
          },
          {
            "id": "34.01.09.2002",
            "nama": "Giripurwo"
          },
          {
            "id": "34.01.09.2003",
            "nama": "Pendoworejo"
          },
          {
            "id": "34.01.09.2004",
            "nama": "Purwosari"
          }
        ]
      },
      {
        "id": "34.01.10",
        "nama": "Nanggulan",
        "villages": [
          {
            "id": "34.01.10.2001",
            "nama": "Banyuroto"
          },
          {
            "id": "34.01.10.2002",
            "nama": "Donomulyo"
          },
          {
            "id": "34.01.10.2003",
            "nama": "Wijimulyo"
          },
          {
            "id": "34.01.10.2004",
            "nama": "Tanjungharjo"
          },
          {
            "id": "34.01.10.2005",
            "nama": "Jatisarono"
          },
          {
            "id": "34.01.10.2006",
            "nama": "Kembang"
          }
        ]
      },
      {
        "id": "34.01.11",
        "nama": "Samigaluh",
        "villages": [
          {
            "id": "34.01.11.2001",
            "nama": "Kebonharjo"
          },
          {
            "id": "34.01.11.2002",
            "nama": "Banjarsari"
          },
          {
            "id": "34.01.11.2003",
            "nama": "Purwoharjo"
          },
          {
            "id": "34.01.11.2004",
            "nama": "Sidoharjo"
          },
          {
            "id": "34.01.11.2005",
            "nama": "Gerbosari"
          },
          {
            "id": "34.01.11.2006",
            "nama": "Ngargosari"
          },
          {
            "id": "34.01.11.2007",
            "nama": "Pagerharjo"
          }
        ]
      },
      {
        "id": "34.01.12",
        "nama": "Kalibawang",
        "villages": [
          {
            "id": "34.01.12.2001",
            "nama": "Banjararum"
          },
          {
            "id": "34.01.12.2002",
            "nama": "Banjarasri"
          },
          {
            "id": "34.01.12.2003",
            "nama": "Banjarharjo"
          },
          {
            "id": "34.01.12.2004",
            "nama": "Banjaroyo"
          }
        ]
      }
    ]
  },
  {
    "id": "34.02",
    "nama": "Kabupaten Bantul",
    "districts": [
      {
        "id": "34.02.01",
        "nama": "Srandakan",
        "villages": [
          {
            "id": "34.02.01.2001",
            "nama": "Poncosari"
          },
          {
            "id": "34.02.01.2002",
            "nama": "Trimurti"
          }
        ]
      },
      {
        "id": "34.02.02",
        "nama": "Sanden",
        "villages": [
          {
            "id": "34.02.02.2001",
            "nama": "Gadingsari"
          },
          {
            "id": "34.02.02.2002",
            "nama": "Gadingharjo"
          },
          {
            "id": "34.02.02.2003",
            "nama": "Srigading"
          },
          {
            "id": "34.02.02.2004",
            "nama": "Murtigading"
          }
        ]
      },
      {
        "id": "34.02.03",
        "nama": "Kretek",
        "villages": [
          {
            "id": "34.02.03.2001",
            "nama": "Tirtomulyo"
          },
          {
            "id": "34.02.03.2002",
            "nama": "Parangtritis"
          },
          {
            "id": "34.02.03.2003",
            "nama": "Donotirto"
          },
          {
            "id": "34.02.03.2004",
            "nama": "Tirtosari"
          },
          {
            "id": "34.02.03.2005",
            "nama": "Tirtohargo"
          }
        ]
      },
      {
        "id": "34.02.04",
        "nama": "Pundong",
        "villages": [
          {
            "id": "34.02.04.2001",
            "nama": "Seloharjo"
          },
          {
            "id": "34.02.04.2002",
            "nama": "Panjangrejo"
          },
          {
            "id": "34.02.04.2003",
            "nama": "Srihardono"
          }
        ]
      },
      {
        "id": "34.02.05",
        "nama": "Bambanglipuro",
        "villages": [
          {
            "id": "34.02.05.2001",
            "nama": "Sidomulyo"
          },
          {
            "id": "34.02.05.2002",
            "nama": "Mulyodadi"
          },
          {
            "id": "34.02.05.2003",
            "nama": "Sumbermulyo"
          }
        ]
      },
      {
        "id": "34.02.06",
        "nama": "Pandak",
        "villages": [
          {
            "id": "34.02.06.2001",
            "nama": "Caturharjo"
          },
          {
            "id": "34.02.06.2002",
            "nama": "Triharjo"
          },
          {
            "id": "34.02.06.2003",
            "nama": "Gilangharjo"
          },
          {
            "id": "34.02.06.2004",
            "nama": "Wijirejo"
          }
        ]
      },
      {
        "id": "34.02.07",
        "nama": "Pajangan",
        "villages": [
          {
            "id": "34.02.07.2001",
            "nama": "Triwidadi"
          },
          {
            "id": "34.02.07.2002",
            "nama": "Sendangsari"
          },
          {
            "id": "34.02.07.2003",
            "nama": "Guwosari"
          }
        ]
      },
      {
        "id": "34.02.08",
        "nama": "Bantul",
        "villages": [
          {
            "id": "34.02.08.2001",
            "nama": "Palbapang"
          },
          {
            "id": "34.02.08.2002",
            "nama": "Ringinharjo"
          },
          {
            "id": "34.02.08.2003",
            "nama": "Bantul"
          },
          {
            "id": "34.02.08.2004",
            "nama": "Trirenggo"
          },
          {
            "id": "34.02.08.2005",
            "nama": "Sabdodadi"
          }
        ]
      },
      {
        "id": "34.02.09",
        "nama": "Jetis",
        "villages": [
          {
            "id": "34.02.09.2001",
            "nama": "Patalan"
          },
          {
            "id": "34.02.09.2002",
            "nama": "Canden"
          },
          {
            "id": "34.02.09.2003",
            "nama": "Sumberagung"
          },
          {
            "id": "34.02.09.2004",
            "nama": "Trimulyo"
          }
        ]
      },
      {
        "id": "34.02.10",
        "nama": "Imogiri",
        "villages": [
          {
            "id": "34.02.10.2001",
            "nama": "Selopamioro"
          },
          {
            "id": "34.02.10.2002",
            "nama": "Sriharjo"
          },
          {
            "id": "34.02.10.2003",
            "nama": "Wukirsari"
          },
          {
            "id": "34.02.10.2004",
            "nama": "Kebonagung"
          },
          {
            "id": "34.02.10.2005",
            "nama": "Karangtengah"
          },
          {
            "id": "34.02.10.2006",
            "nama": "Girirejo"
          },
          {
            "id": "34.02.10.2007",
            "nama": "Karangtalun"
          },
          {
            "id": "34.02.10.2008",
            "nama": "Imogiri"
          }
        ]
      },
      {
        "id": "34.02.11",
        "nama": "Dlingo",
        "villages": [
          {
            "id": "34.02.11.2001",
            "nama": "Mangunan"
          },
          {
            "id": "34.02.11.2002",
            "nama": "Muntuk"
          },
          {
            "id": "34.02.11.2003",
            "nama": "Dlingo"
          },
          {
            "id": "34.02.11.2004",
            "nama": "Temuwuh"
          },
          {
            "id": "34.02.11.2005",
            "nama": "Terong"
          },
          {
            "id": "34.02.11.2006",
            "nama": "Jatimulyo"
          }
        ]
      },
      {
        "id": "34.02.12",
        "nama": "Banguntapan",
        "villages": [
          {
            "id": "34.02.12.2001",
            "nama": "Baturetno"
          },
          {
            "id": "34.02.12.2002",
            "nama": "Banguntapan"
          },
          {
            "id": "34.02.12.2003",
            "nama": "Jagalan"
          },
          {
            "id": "34.02.12.2004",
            "nama": "Singosaren"
          },
          {
            "id": "34.02.12.2005",
            "nama": "Jambidan"
          },
          {
            "id": "34.02.12.2006",
            "nama": "Potorono"
          },
          {
            "id": "34.02.12.2007",
            "nama": "Tamanan"
          },
          {
            "id": "34.02.12.2008",
            "nama": "Wirokerten"
          }
        ]
      },
      {
        "id": "34.02.13",
        "nama": "Pleret",
        "villages": [
          {
            "id": "34.02.13.2001",
            "nama": "Wonokromo"
          },
          {
            "id": "34.02.13.2002",
            "nama": "Pleret"
          },
          {
            "id": "34.02.13.2003",
            "nama": "Segoroyoso"
          },
          {
            "id": "34.02.13.2004",
            "nama": "Bawuran"
          },
          {
            "id": "34.02.13.2005",
            "nama": "Wonolelo"
          }
        ]
      },
      {
        "id": "34.02.14",
        "nama": "Piyungan",
        "villages": [
          {
            "id": "34.02.14.2001",
            "nama": "Sitimulyo"
          },
          {
            "id": "34.02.14.2002",
            "nama": "Srimulyo"
          },
          {
            "id": "34.02.14.2003",
            "nama": "Srimartani"
          }
        ]
      },
      {
        "id": "34.02.15",
        "nama": "Sewon",
        "villages": [
          {
            "id": "34.02.15.2001",
            "nama": "Pendowoharjo"
          },
          {
            "id": "34.02.15.2002",
            "nama": "Timbulharjo"
          },
          {
            "id": "34.02.15.2003",
            "nama": "Bangunharjo"
          },
          {
            "id": "34.02.15.2004",
            "nama": "Panggungharjo"
          }
        ]
      },
      {
        "id": "34.02.16",
        "nama": "Kasihan",
        "villages": [
          {
            "id": "34.02.16.2001",
            "nama": "Bangunjiwo"
          },
          {
            "id": "34.02.16.2002",
            "nama": "Tirtonirmolo"
          },
          {
            "id": "34.02.16.2003",
            "nama": "Tamantirto"
          },
          {
            "id": "34.02.16.2004",
            "nama": "Ngestiharjo"
          }
        ]
      },
      {
        "id": "34.02.17",
        "nama": "Sedayu",
        "villages": [
          {
            "id": "34.02.17.2001",
            "nama": "Argodadi"
          },
          {
            "id": "34.02.17.2002",
            "nama": "Argorejo"
          },
          {
            "id": "34.02.17.2003",
            "nama": "Argosari"
          },
          {
            "id": "34.02.17.2004",
            "nama": "Argomulyo"
          }
        ]
      }
    ]
  },
  {
    "id": "34.03",
    "nama": "Kabupaten Gunungkidul",
    "districts": [
      {
        "id": "34.03.01",
        "nama": "Wonosari",
        "villages": [
          {
            "id": "34.03.01.2001",
            "nama": "Wonosari"
          },
          {
            "id": "34.03.01.2002",
            "nama": "Kepek"
          },
          {
            "id": "34.03.01.2003",
            "nama": "Piyaman"
          },
          {
            "id": "34.03.01.2004",
            "nama": "Gari"
          },
          {
            "id": "34.03.01.2005",
            "nama": "Karangtengah"
          },
          {
            "id": "34.03.01.2006",
            "nama": "Selang"
          },
          {
            "id": "34.03.01.2007",
            "nama": "Baleharjo"
          },
          {
            "id": "34.03.01.2008",
            "nama": "Siraman"
          },
          {
            "id": "34.03.01.2009",
            "nama": "Pulutan"
          },
          {
            "id": "34.03.01.2010",
            "nama": "Wareng"
          },
          {
            "id": "34.03.01.2011",
            "nama": "Duwet"
          },
          {
            "id": "34.03.01.2012",
            "nama": "Mulo"
          },
          {
            "id": "34.03.01.2013",
            "nama": "Wunung"
          },
          {
            "id": "34.03.01.2014",
            "nama": "Karangrejek"
          }
        ]
      },
      {
        "id": "34.03.02",
        "nama": "Nglipar",
        "villages": [
          {
            "id": "34.03.02.2001",
            "nama": "Natah"
          },
          {
            "id": "34.03.02.2002",
            "nama": "Pilangrejo"
          },
          {
            "id": "34.03.02.2003",
            "nama": "Kedungpoh"
          },
          {
            "id": "34.03.02.2004",
            "nama": "Pengkol"
          },
          {
            "id": "34.03.02.2005",
            "nama": "Kedungkeris"
          },
          {
            "id": "34.03.02.2006",
            "nama": "Nglipar"
          },
          {
            "id": "34.03.02.2007",
            "nama": "Katongan"
          }
        ]
      },
      {
        "id": "34.03.03",
        "nama": "Playen",
        "villages": [
          {
            "id": "34.03.03.2001",
            "nama": "Banyusoco"
          },
          {
            "id": "34.03.03.2002",
            "nama": "Plembutan"
          },
          {
            "id": "34.03.03.2003",
            "nama": "Bleberan"
          },
          {
            "id": "34.03.03.2004",
            "nama": "Getas"
          },
          {
            "id": "34.03.03.2005",
            "nama": "Dengok"
          },
          {
            "id": "34.03.03.2006",
            "nama": "Ngunut"
          },
          {
            "id": "34.03.03.2007",
            "nama": "Playen"
          },
          {
            "id": "34.03.03.2008",
            "nama": "Ngawu"
          },
          {
            "id": "34.03.03.2009",
            "nama": "Bandung"
          },
          {
            "id": "34.03.03.2010",
            "nama": "Logandeng"
          },
          {
            "id": "34.03.03.2011",
            "nama": "Gading"
          },
          {
            "id": "34.03.03.2012",
            "nama": "Banaran"
          },
          {
            "id": "34.03.03.2013",
            "nama": "Ngleri"
          }
        ]
      },
      {
        "id": "34.03.04",
        "nama": "Patuk",
        "villages": [
          {
            "id": "34.03.04.2001",
            "nama": "Bunder"
          },
          {
            "id": "34.03.04.2002",
            "nama": "Beji"
          },
          {
            "id": "34.03.04.2003",
            "nama": "Pengkok"
          },
          {
            "id": "34.03.04.2004",
            "nama": "Semoyo"
          },
          {
            "id": "34.03.04.2005",
            "nama": "Salam"
          },
          {
            "id": "34.03.04.2006",
            "nama": "Patuk"
          },
          {
            "id": "34.03.04.2007",
            "nama": "Ngoro-oro"
          },
          {
            "id": "34.03.04.2008",
            "nama": "Nglanggeran"
          },
          {
            "id": "34.03.04.2009",
            "nama": "Putat"
          },
          {
            "id": "34.03.04.2010",
            "nama": "Nglegi"
          },
          {
            "id": "34.03.04.2011",
            "nama": "Terbah"
          }
        ]
      },
      {
        "id": "34.03.05",
        "nama": "Paliyan",
        "villages": [
          {
            "id": "34.03.05.2001",
            "nama": "Sodo"
          },
          {
            "id": "34.03.05.2002",
            "nama": "Pampang"
          },
          {
            "id": "34.03.05.2003",
            "nama": "Grogol"
          },
          {
            "id": "34.03.05.2004",
            "nama": "Karangduwet"
          },
          {
            "id": "34.03.05.2005",
            "nama": "Karangasem"
          },
          {
            "id": "34.03.05.2006",
            "nama": "Mulusan"
          },
          {
            "id": "34.03.05.2007",
            "nama": "Giring"
          }
        ]
      },
      {
        "id": "34.03.06",
        "nama": "Panggang",
        "villages": [
          {
            "id": "34.03.06.2001",
            "nama": "Girikarto"
          },
          {
            "id": "34.03.06.2002",
            "nama": "Girisekar"
          },
          {
            "id": "34.03.06.2003",
            "nama": "Girimulyo"
          },
          {
            "id": "34.03.06.2004",
            "nama": "Giriwungu"
          },
          {
            "id": "34.03.06.2005",
            "nama": "Giriharjo"
          },
          {
            "id": "34.03.06.2006",
            "nama": "Girisuko"
          }
        ]
      },
      {
        "id": "34.03.07",
        "nama": "Tepus",
        "villages": [
          {
            "id": "34.03.07.2001",
            "nama": "Giripanggung"
          },
          {
            "id": "34.03.07.2002",
            "nama": "Sumberwungu"
          },
          {
            "id": "34.03.07.2003",
            "nama": "Sidoharjo"
          },
          {
            "id": "34.03.07.2004",
            "nama": "Tepus"
          },
          {
            "id": "34.03.07.2005",
            "nama": "Purwodadi"
          }
        ]
      },
      {
        "id": "34.03.08",
        "nama": "Semanu",
        "villages": [
          {
            "id": "34.03.08.2001",
            "nama": "Ngeposari"
          },
          {
            "id": "34.03.08.2002",
            "nama": "Semanu"
          },
          {
            "id": "34.03.08.2003",
            "nama": "Pacarejo"
          },
          {
            "id": "34.03.08.2004",
            "nama": "Candirejo"
          },
          {
            "id": "34.03.08.2005",
            "nama": "Dadapayu"
          }
        ]
      },
      {
        "id": "34.03.09",
        "nama": "Karangmojo",
        "villages": [
          {
            "id": "34.03.09.2001",
            "nama": "Bejiharjo"
          },
          {
            "id": "34.03.09.2002",
            "nama": "Wiladeg"
          },
          {
            "id": "34.03.09.2003",
            "nama": "Bendungan"
          },
          {
            "id": "34.03.09.2004",
            "nama": "Kelor"
          },
          {
            "id": "34.03.09.2005",
            "nama": "Ngipak"
          },
          {
            "id": "34.03.09.2006",
            "nama": "Karangmojo"
          },
          {
            "id": "34.03.09.2007",
            "nama": "Gedangrejo"
          },
          {
            "id": "34.03.09.2008",
            "nama": "Ngawis"
          },
          {
            "id": "34.03.09.2009",
            "nama": "Jatiayu"
          }
        ]
      },
      {
        "id": "34.03.10",
        "nama": "Ponjong",
        "villages": [
          {
            "id": "34.03.10.2001",
            "nama": "Umbulrejo"
          },
          {
            "id": "34.03.10.2002",
            "nama": "Sawahan"
          },
          {
            "id": "34.03.10.2003",
            "nama": "Tambakromo"
          },
          {
            "id": "34.03.10.2004",
            "nama": "Kenteng"
          },
          {
            "id": "34.03.10.2005",
            "nama": "Sumbergiri"
          },
          {
            "id": "34.03.10.2006",
            "nama": "Genjahan"
          },
          {
            "id": "34.03.10.2007",
            "nama": "Ponjong"
          },
          {
            "id": "34.03.10.2008",
            "nama": "Karangasem"
          },
          {
            "id": "34.03.10.2009",
            "nama": "Bedoyo"
          },
          {
            "id": "34.03.10.2010",
            "nama": "Sidorejo"
          },
          {
            "id": "34.03.10.2011",
            "nama": "Gombang"
          }
        ]
      },
      {
        "id": "34.03.11",
        "nama": "Rongkop",
        "villages": [
          {
            "id": "34.03.11.2001",
            "nama": "Bohol"
          },
          {
            "id": "34.03.11.2002",
            "nama": "Pringombo"
          },
          {
            "id": "34.03.11.2003",
            "nama": "Botodayaan"
          },
          {
            "id": "34.03.11.2004",
            "nama": "Petir"
          },
          {
            "id": "34.03.11.2005",
            "nama": "Pucanganom"
          },
          {
            "id": "34.03.11.2006",
            "nama": "Semugih"
          },
          {
            "id": "34.03.11.2007",
            "nama": "Melikan"
          },
          {
            "id": "34.03.11.2008",
            "nama": "Karangwuni"
          }
        ]
      },
      {
        "id": "34.03.12",
        "nama": "Semin",
        "villages": [
          {
            "id": "34.03.12.2001",
            "nama": "Kalitekuk"
          },
          {
            "id": "34.03.12.2002",
            "nama": "Kemejing"
          },
          {
            "id": "34.03.12.2003",
            "nama": "Bulurejo"
          },
          {
            "id": "34.03.12.2004",
            "nama": "Sumberejo"
          },
          {
            "id": "34.03.12.2005",
            "nama": "Bendung"
          },
          {
            "id": "34.03.12.2006",
            "nama": "Candirejo"
          },
          {
            "id": "34.03.12.2007",
            "nama": "Rejosari"
          },
          {
            "id": "34.03.12.2008",
            "nama": "Karangsari"
          },
          {
            "id": "34.03.12.2009",
            "nama": "Pundungsari"
          },
          {
            "id": "34.03.12.2010",
            "nama": "Semin"
          }
        ]
      },
      {
        "id": "34.03.13",
        "nama": "Ngawen",
        "villages": [
          {
            "id": "34.03.13.2001",
            "nama": "Tancep"
          },
          {
            "id": "34.03.13.2002",
            "nama": "Sambirejo"
          },
          {
            "id": "34.03.13.2003",
            "nama": "Jurangjero"
          },
          {
            "id": "34.03.13.2004",
            "nama": "Kampung"
          },
          {
            "id": "34.03.13.2005",
            "nama": "Beji"
          },
          {
            "id": "34.03.13.2006",
            "nama": "Watusigar"
          }
        ]
      },
      {
        "id": "34.03.14",
        "nama": "Gedangsari",
        "villages": [
          {
            "id": "34.03.14.2001",
            "nama": "Hargomulyo"
          },
          {
            "id": "34.03.14.2002",
            "nama": "Mertelu"
          },
          {
            "id": "34.03.14.2003",
            "nama": "Watugajah"
          },
          {
            "id": "34.03.14.2004",
            "nama": "Sampang"
          },
          {
            "id": "34.03.14.2005",
            "nama": "Serut"
          },
          {
            "id": "34.03.14.2006",
            "nama": "Ngalang"
          },
          {
            "id": "34.03.14.2007",
            "nama": "Tegalrejo"
          }
        ]
      },
      {
        "id": "34.03.15",
        "nama": "Saptosari",
        "villages": [
          {
            "id": "34.03.15.2001",
            "nama": "Krambilsawit"
          },
          {
            "id": "34.03.15.2002",
            "nama": "Ngloro"
          },
          {
            "id": "34.03.15.2003",
            "nama": "Jetis"
          },
          {
            "id": "34.03.15.2004",
            "nama": "Kepek"
          },
          {
            "id": "34.03.15.2005",
            "nama": "Kanigoro"
          },
          {
            "id": "34.03.15.2006",
            "nama": "Monggol"
          },
          {
            "id": "34.03.15.2007",
            "nama": "Planjan"
          }
        ]
      },
      {
        "id": "34.03.16",
        "nama": "Girisubo",
        "villages": [
          {
            "id": "34.03.16.2001",
            "nama": "Balong"
          },
          {
            "id": "34.03.16.2002",
            "nama": "Jepitu"
          },
          {
            "id": "34.03.16.2003",
            "nama": "Karangawen"
          },
          {
            "id": "34.03.16.2004",
            "nama": "Nglindur"
          },
          {
            "id": "34.03.16.2005",
            "nama": "Jerukwudel"
          },
          {
            "id": "34.03.16.2006",
            "nama": "Tileng"
          },
          {
            "id": "34.03.16.2007",
            "nama": "Pucung"
          },
          {
            "id": "34.03.16.2008",
            "nama": "Songbanyu"
          }
        ]
      },
      {
        "id": "34.03.17",
        "nama": "Tanjungsari",
        "villages": [
          {
            "id": "34.03.17.2001",
            "nama": "Hargosari"
          },
          {
            "id": "34.03.17.2002",
            "nama": "Kemiri"
          },
          {
            "id": "34.03.17.2003",
            "nama": "Kemadang"
          },
          {
            "id": "34.03.17.2004",
            "nama": "Banjarejo"
          },
          {
            "id": "34.03.17.2005",
            "nama": "Ngestirejo"
          }
        ]
      },
      {
        "id": "34.03.18",
        "nama": "Purwosari",
        "villages": [
          {
            "id": "34.03.18.2001",
            "nama": "Giripurwo"
          },
          {
            "id": "34.03.18.2002",
            "nama": "Giricahyo"
          },
          {
            "id": "34.03.18.2003",
            "nama": "Girijati"
          },
          {
            "id": "34.03.18.2004",
            "nama": "Giriasih"
          },
          {
            "id": "34.03.18.2005",
            "nama": "Giritirto"
          }
        ]
      }
    ]
  },
  {
    "id": "34.04",
    "nama": "Kabupaten Sleman",
    "districts": [
      {
        "id": "34.04.01",
        "nama": "Gamping",
        "villages": [
          {
            "id": "34.04.01.2001",
            "nama": "Balecatur"
          },
          {
            "id": "34.04.01.2002",
            "nama": "Ambarketawang"
          },
          {
            "id": "34.04.01.2003",
            "nama": "Banyuraden"
          },
          {
            "id": "34.04.01.2004",
            "nama": "Nogotirto"
          },
          {
            "id": "34.04.01.2005",
            "nama": "Trihanggo"
          }
        ]
      },
      {
        "id": "34.04.02",
        "nama": "Godean",
        "villages": [
          {
            "id": "34.04.02.2001",
            "nama": "Sidorejo"
          },
          {
            "id": "34.04.02.2002",
            "nama": "Sidoluhur"
          },
          {
            "id": "34.04.02.2003",
            "nama": "Sidomulyo"
          },
          {
            "id": "34.04.02.2004",
            "nama": "Sidoagung"
          },
          {
            "id": "34.04.02.2005",
            "nama": "Sidokarto"
          },
          {
            "id": "34.04.02.2006",
            "nama": "Sidoarum"
          },
          {
            "id": "34.04.02.2007",
            "nama": "Sidomoyo"
          }
        ]
      },
      {
        "id": "34.04.03",
        "nama": "Moyudan",
        "villages": [
          {
            "id": "34.04.03.2001",
            "nama": "Sumberrahayu"
          },
          {
            "id": "34.04.03.2002",
            "nama": "Sumbersari"
          },
          {
            "id": "34.04.03.2003",
            "nama": "Sumberagung"
          },
          {
            "id": "34.04.03.2004",
            "nama": "Sumberarum"
          }
        ]
      },
      {
        "id": "34.04.04",
        "nama": "Minggir",
        "villages": [
          {
            "id": "34.04.04.2001",
            "nama": "Sendangarum"
          },
          {
            "id": "34.04.04.2002",
            "nama": "Sendangmulyo"
          },
          {
            "id": "34.04.04.2003",
            "nama": "Sendangagung"
          },
          {
            "id": "34.04.04.2004",
            "nama": "Sendangsari"
          },
          {
            "id": "34.04.04.2005",
            "nama": "Sendangrejo"
          }
        ]
      },
      {
        "id": "34.04.05",
        "nama": "Seyegan",
        "villages": [
          {
            "id": "34.04.05.2001",
            "nama": "Margoluwih"
          },
          {
            "id": "34.04.05.2002",
            "nama": "Margodadi"
          },
          {
            "id": "34.04.05.2003",
            "nama": "Margokaton"
          },
          {
            "id": "34.04.05.2004",
            "nama": "Margomulyo"
          },
          {
            "id": "34.04.05.2005",
            "nama": "Margoagung"
          }
        ]
      },
      {
        "id": "34.04.06",
        "nama": "Mlati",
        "villages": [
          {
            "id": "34.04.06.2001",
            "nama": "Sinduadi"
          },
          {
            "id": "34.04.06.2002",
            "nama": "Sendangadi"
          },
          {
            "id": "34.04.06.2003",
            "nama": "Tlogoadi"
          },
          {
            "id": "34.04.06.2004",
            "nama": "Tirtoadi"
          },
          {
            "id": "34.04.06.2005",
            "nama": "Sumberadi"
          }
        ]
      },
      {
        "id": "34.04.07",
        "nama": "Depok",
        "villages": [
          {
            "id": "34.04.07.2001",
            "nama": "Caturtunggal"
          },
          {
            "id": "34.04.07.2002",
            "nama": "Maguwoharjo"
          },
          {
            "id": "34.04.07.2003",
            "nama": "Condongcatur"
          }
        ]
      },
      {
        "id": "34.04.08",
        "nama": "Berbah",
        "villages": [
          {
            "id": "34.04.08.2001",
            "nama": "Sendangtirto"
          },
          {
            "id": "34.04.08.2002",
            "nama": "Tegaltirto"
          },
          {
            "id": "34.04.08.2003",
            "nama": "Kalitirto"
          },
          {
            "id": "34.04.08.2004",
            "nama": "Jogotirto"
          }
        ]
      },
      {
        "id": "34.04.09",
        "nama": "Prambanan",
        "villages": [
          {
            "id": "34.04.09.2001",
            "nama": "Sumberharjo"
          },
          {
            "id": "34.04.09.2002",
            "nama": "Wukirharjo"
          },
          {
            "id": "34.04.09.2003",
            "nama": "Gayamharjo"
          },
          {
            "id": "34.04.09.2004",
            "nama": "Sambirejo"
          },
          {
            "id": "34.04.09.2005",
            "nama": "Madurejo"
          },
          {
            "id": "34.04.09.2006",
            "nama": "Bokoharjo"
          }
        ]
      },
      {
        "id": "34.04.10",
        "nama": "Kalasan",
        "villages": [
          {
            "id": "34.04.10.2001",
            "nama": "Purwomartani"
          },
          {
            "id": "34.04.10.2002",
            "nama": "Tirtomartani"
          },
          {
            "id": "34.04.10.2003",
            "nama": "Tamanmartani"
          },
          {
            "id": "34.04.10.2004",
            "nama": "Selomartani"
          }
        ]
      },
      {
        "id": "34.04.11",
        "nama": "Ngemplak",
        "villages": [
          {
            "id": "34.04.11.2001",
            "nama": "Sindumartani"
          },
          {
            "id": "34.04.11.2002",
            "nama": "Bimomartani"
          },
          {
            "id": "34.04.11.2003",
            "nama": "Widodomartani"
          },
          {
            "id": "34.04.11.2004",
            "nama": "Wedomartani"
          },
          {
            "id": "34.04.11.2005",
            "nama": "Umbulmartani"
          }
        ]
      },
      {
        "id": "34.04.12",
        "nama": "Ngaglik",
        "villages": [
          {
            "id": "34.04.12.2001",
            "nama": "Sariharjo"
          },
          {
            "id": "34.04.12.2002",
            "nama": "Minomartani"
          },
          {
            "id": "34.04.12.2003",
            "nama": "Sinduharjo"
          },
          {
            "id": "34.04.12.2004",
            "nama": "Sukoharjo"
          },
          {
            "id": "34.04.12.2005",
            "nama": "Sardonoharjo"
          },
          {
            "id": "34.04.12.2006",
            "nama": "Donoharjo"
          }
        ]
      },
      {
        "id": "34.04.13",
        "nama": "Sleman",
        "villages": [
          {
            "id": "34.04.13.2001",
            "nama": "Caturharjo"
          },
          {
            "id": "34.04.13.2002",
            "nama": "Triharjo"
          },
          {
            "id": "34.04.13.2003",
            "nama": "Tridadi"
          },
          {
            "id": "34.04.13.2004",
            "nama": "Pandowoharjo"
          },
          {
            "id": "34.04.13.2005",
            "nama": "Trimulyo"
          }
        ]
      },
      {
        "id": "34.04.14",
        "nama": "Tempel",
        "villages": [
          {
            "id": "34.04.14.2001",
            "nama": "Banyurejo"
          },
          {
            "id": "34.04.14.2002",
            "nama": "Tambakrejo"
          },
          {
            "id": "34.04.14.2003",
            "nama": "Sumberrejo"
          },
          {
            "id": "34.04.14.2004",
            "nama": "Pondokrejo"
          },
          {
            "id": "34.04.14.2005",
            "nama": "Mororejo"
          },
          {
            "id": "34.04.14.2006",
            "nama": "Margorejo"
          },
          {
            "id": "34.04.14.2007",
            "nama": "Lumbungrejo"
          },
          {
            "id": "34.04.14.2008",
            "nama": "Merdikorejo"
          }
        ]
      },
      {
        "id": "34.04.15",
        "nama": "Turi",
        "villages": [
          {
            "id": "34.04.15.2001",
            "nama": "Bangunkerto"
          },
          {
            "id": "34.04.15.2002",
            "nama": "Donokerto"
          },
          {
            "id": "34.04.15.2003",
            "nama": "Girikerto"
          },
          {
            "id": "34.04.15.2004",
            "nama": "Wonokerto"
          }
        ]
      },
      {
        "id": "34.04.16",
        "nama": "Pakem",
        "villages": [
          {
            "id": "34.04.16.2001",
            "nama": "Purwobinangun"
          },
          {
            "id": "34.04.16.2002",
            "nama": "Candibinangun"
          },
          {
            "id": "34.04.16.2003",
            "nama": "Harjobinangun"
          },
          {
            "id": "34.04.16.2004",
            "nama": "Pakembinangun"
          },
          {
            "id": "34.04.16.2005",
            "nama": "Hargobinangun"
          }
        ]
      },
      {
        "id": "34.04.17",
        "nama": "Cangkringan",
        "villages": [
          {
            "id": "34.04.17.2001",
            "nama": "Argomulyo"
          },
          {
            "id": "34.04.17.2002",
            "nama": "Wukirsari"
          },
          {
            "id": "34.04.17.2003",
            "nama": "Glagaharjo"
          },
          {
            "id": "34.04.17.2004",
            "nama": "Kepuharjo"
          },
          {
            "id": "34.04.17.2005",
            "nama": "Umbulharjo"
          }
        ]
      }
    ]
  },
  {
    "id": "34.71",
    "nama": "Kota Yogyakarta",
    "districts": [
      {
        "id": "34.71.01",
        "nama": "Tegalrejo",
        "villages": [
          {
            "id": "34.71.01.1001",
            "nama": "Kricak"
          },
          {
            "id": "34.71.01.1002",
            "nama": "Karangwaru"
          },
          {
            "id": "34.71.01.1003",
            "nama": "Tegalrejo"
          },
          {
            "id": "34.71.01.1004",
            "nama": "Bener"
          }
        ]
      },
      {
        "id": "34.71.02",
        "nama": "Jetis",
        "villages": [
          {
            "id": "34.71.02.1001",
            "nama": "Bumijo"
          },
          {
            "id": "34.71.02.1002",
            "nama": "Cokrodiningratan"
          },
          {
            "id": "34.71.02.1003",
            "nama": "Gowongan"
          }
        ]
      },
      {
        "id": "34.71.03",
        "nama": "Gondokusuman",
        "villages": [
          {
            "id": "34.71.03.1001",
            "nama": "Demangan"
          },
          {
            "id": "34.71.03.1002",
            "nama": "Kotabaru"
          },
          {
            "id": "34.71.03.1003",
            "nama": "Klitren"
          },
          {
            "id": "34.71.03.1004",
            "nama": "Baciro"
          },
          {
            "id": "34.71.03.1005",
            "nama": "Terban"
          }
        ]
      },
      {
        "id": "34.71.04",
        "nama": "Danurejan",
        "villages": [
          {
            "id": "34.71.04.1001",
            "nama": "Suryatmajan"
          },
          {
            "id": "34.71.04.1002",
            "nama": "Tegalpanggung"
          },
          {
            "id": "34.71.04.1003",
            "nama": "Bausasran"
          }
        ]
      },
      {
        "id": "34.71.05",
        "nama": "Gedongtengen",
        "villages": [
          {
            "id": "34.71.05.1001",
            "nama": "Sosromenduran"
          },
          {
            "id": "34.71.05.1002",
            "nama": "Pringgokusuman"
          }
        ]
      },
      {
        "id": "34.71.06",
        "nama": "Ngampilan",
        "villages": [
          {
            "id": "34.71.06.1001",
            "nama": "Ngampilan"
          },
          {
            "id": "34.71.06.1002",
            "nama": "Notoprajan"
          }
        ]
      },
      {
        "id": "34.71.07",
        "nama": "Wirobrajan",
        "villages": [
          {
            "id": "34.71.07.1001",
            "nama": "Pakuncen"
          },
          {
            "id": "34.71.07.1002",
            "nama": "Wirobrajan"
          },
          {
            "id": "34.71.07.1003",
            "nama": "Patangpuluhan"
          }
        ]
      },
      {
        "id": "34.71.08",
        "nama": "Mantrijeron",
        "villages": [
          {
            "id": "34.71.08.1001",
            "nama": "Gedongkiwo"
          },
          {
            "id": "34.71.08.1002",
            "nama": "Suryodiningratan"
          },
          {
            "id": "34.71.08.1003",
            "nama": "Mantrijeron"
          }
        ]
      },
      {
        "id": "34.71.09",
        "nama": "Kraton",
        "villages": [
          {
            "id": "34.71.09.1001",
            "nama": "Patehan"
          },
          {
            "id": "34.71.09.1002",
            "nama": "Panembahan"
          },
          {
            "id": "34.71.09.1003",
            "nama": "Kadipaten"
          }
        ]
      },
      {
        "id": "34.71.10",
        "nama": "Gondomanan",
        "villages": [
          {
            "id": "34.71.10.1001",
            "nama": "Ngupasan"
          },
          {
            "id": "34.71.10.1002",
            "nama": "Prawirodirjan"
          }
        ]
      },
      {
        "id": "34.71.11",
        "nama": "Pakualaman",
        "villages": [
          {
            "id": "34.71.11.1001",
            "nama": "Purwokinanti"
          },
          {
            "id": "34.71.11.1002",
            "nama": "Gunungketur"
          }
        ]
      },
      {
        "id": "34.71.12",
        "nama": "Mergangsan",
        "villages": [
          {
            "id": "34.71.12.1001",
            "nama": "Keparakan"
          },
          {
            "id": "34.71.12.1002",
            "nama": "Wirogunan"
          },
          {
            "id": "34.71.12.1003",
            "nama": "Brontokusuman"
          }
        ]
      },
      {
        "id": "34.71.13",
        "nama": "Umbulharjo",
        "villages": [
          {
            "id": "34.71.13.1001",
            "nama": "Semaki"
          },
          {
            "id": "34.71.13.1002",
            "nama": "Muja Muju"
          },
          {
            "id": "34.71.13.1003",
            "nama": "Tahunan"
          },
          {
            "id": "34.71.13.1004",
            "nama": "Warungboto"
          },
          {
            "id": "34.71.13.1005",
            "nama": "Pandeyan"
          },
          {
            "id": "34.71.13.1006",
            "nama": "Sorosutan"
          },
          {
            "id": "34.71.13.1007",
            "nama": "Giwangan"
          }
        ]
      },
      {
        "id": "34.71.14",
        "nama": "Kotagede",
        "villages": [
          {
            "id": "34.71.14.1001",
            "nama": "Rejowinangun"
          },
          {
            "id": "34.71.14.1002",
            "nama": "Prenggan"
          },
          {
            "id": "34.71.14.1003",
            "nama": "Purbayan"
          }
        ]
      }
    ]
  }
];

export function getDiyRegencyById(regencyId: string) {
  return DIY_REGENCIES.find((regency) => regency.id === regencyId);
}

export function getDiyDistrictById(regencyId: string, districtId: string) {
  return getDiyRegencyById(regencyId)?.districts.find((district) => district.id === districtId);
}

export type DiyRegionLevel = "provinsi" | "kabupaten_kota" | "kecamatan" | "kelurahan_desa";

function regionIdMatches(regionId: string, value: string): boolean {
  if (regionId === value) return true;

  const regionDigits = regionId.replace(/\D/g, "");
  const valueDigits = value.replace(/\D/g, "");
  if (!regionDigits || !valueDigits) return false;

  return regionDigits === valueDigits || `${regionDigits}0` === valueDigits;
}

export function displayDiyRegionValue(level: DiyRegionLevel, value?: string | null): string {
  const normalizedValue = value?.trim();
  if (!normalizedValue) return "";

  if (level === "provinsi") {
    return regionIdMatches(DIY_PROVINCE.id, normalizedValue) ? (DIY_PROVINCE.nama ?? DIY_PROVINCE.name ?? normalizedValue) : normalizedValue;
  }

  if (level === "kabupaten_kota") {
    return DIY_REGENCIES.find((regency) => regionIdMatches(regency.id, normalizedValue))?.nama ?? normalizedValue;
  }

  for (const regency of DIY_REGENCIES) {
    const district = regency.districts.find((item) => regionIdMatches(item.id, normalizedValue));
    if (district && level === "kecamatan") return district.nama ?? normalizedValue;

    if (level === "kelurahan_desa") {
      for (const item of regency.districts) {
        const village = item.villages.find((villageItem) => regionIdMatches(villageItem.id, normalizedValue));
        if (village) return village.nama ?? normalizedValue;
      }
    }
  }

  return normalizedValue;
}

function sameRegionName(left?: string | null, right?: string | null): boolean {
  return (left ?? "").trim().toLowerCase() === (right ?? "").trim().toLowerCase();
}

export function normalizeDiyRegionId(level: DiyRegionLevel, value?: string | null, parentId?: string): string {
  const normalizedValue = value?.trim();
  if (!normalizedValue) return "";

  if (level === "provinsi") {
    return regionIdMatches(DIY_PROVINCE.id, normalizedValue) || sameRegionName(normalizedValue, DIY_PROVINCE.nama ?? DIY_PROVINCE.name)
      ? DIY_PROVINCE.id
      : normalizedValue;
  }

  if (level === "kabupaten_kota") {
    return DIY_REGENCIES.find((regency) => regionIdMatches(regency.id, normalizedValue) || sameRegionName(regency.nama ?? regency.name, normalizedValue))?.id ?? normalizedValue;
  }

  if (level === "kecamatan") {
    const regencies = parentId ? DIY_REGENCIES.filter((regency) => regionIdMatches(regency.id, parentId)) : DIY_REGENCIES;
    for (const regency of regencies) {
      const district = regency.districts.find((item) => regionIdMatches(item.id, normalizedValue) || sameRegionName(item.nama ?? item.name, normalizedValue));
      if (district) return district.id;
    }
    return normalizedValue;
  }

  const districts = parentId
    ? DIY_REGENCIES.flatMap((regency) => regency.districts).filter((district) => district.id === parentId)
    : DIY_REGENCIES.flatMap((regency) => regency.districts);
  for (const district of districts) {
    const village = district.villages.find((item) => regionIdMatches(item.id, normalizedValue) || sameRegionName(item.nama ?? item.name, normalizedValue));
    if (village) return village.id;
  }

  return normalizedValue;
}
