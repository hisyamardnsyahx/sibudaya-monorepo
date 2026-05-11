import { PrismaClient } from '@prisma/client';

export async function seedRegions(prisma: PrismaClient) {
  console.log('Seeding COMPLETE regional data for DIY...');

  await prisma.reg_provinsi.upsert({
    where: { id: '34' },
    update: { name: 'DAERAH ISTIMEWA YOGYAKARTA' },
    create: { id: '34', name: 'DAERAH ISTIMEWA YOGYAKARTA' },
  });

  const kabupatens = [
  {
    "id": "3401",
    "provinsi_id": "34",
    "name": "KABUPATEN KULON PROGO"
  },
  {
    "id": "3402",
    "provinsi_id": "34",
    "name": "KABUPATEN BANTUL"
  },
  {
    "id": "3403",
    "provinsi_id": "34",
    "name": "KABUPATEN GUNUNG KIDUL"
  },
  {
    "id": "3404",
    "provinsi_id": "34",
    "name": "KABUPATEN SLEMAN"
  },
  {
    "id": "3471",
    "provinsi_id": "34",
    "name": "KOTA YOGYAKARTA"
  }
];
  
  console.log('Seeding Kabupaten/Kota...');
  for (const kab of kabupatens) {
    await prisma.reg_kabupaten.upsert({
      where: { id: kab.id },
      update: { name: kab.name, provinsi_id: kab.provinsi_id },
      create: kab,
    });
  }

  const kecamatans = [
  {
    "id": "3401010",
    "kabupaten_id": "3401",
    "name": "TEMON"
  },
  {
    "id": "3401020",
    "kabupaten_id": "3401",
    "name": "WATES"
  },
  {
    "id": "3401030",
    "kabupaten_id": "3401",
    "name": "PANJATAN"
  },
  {
    "id": "3401040",
    "kabupaten_id": "3401",
    "name": "GALUR"
  },
  {
    "id": "3401050",
    "kabupaten_id": "3401",
    "name": "LENDAH"
  },
  {
    "id": "3401060",
    "kabupaten_id": "3401",
    "name": "SENTOLO"
  },
  {
    "id": "3401070",
    "kabupaten_id": "3401",
    "name": "PENGASIH"
  },
  {
    "id": "3401080",
    "kabupaten_id": "3401",
    "name": "KOKAP"
  },
  {
    "id": "3401090",
    "kabupaten_id": "3401",
    "name": "GIRIMULYO"
  },
  {
    "id": "3401100",
    "kabupaten_id": "3401",
    "name": "NANGGULAN"
  },
  {
    "id": "3401110",
    "kabupaten_id": "3401",
    "name": "KALIBAWANG"
  },
  {
    "id": "3401120",
    "kabupaten_id": "3401",
    "name": "SAMIGALUH"
  },
  {
    "id": "3402010",
    "kabupaten_id": "3402",
    "name": "SRANDAKAN"
  },
  {
    "id": "3402020",
    "kabupaten_id": "3402",
    "name": "SANDEN"
  },
  {
    "id": "3402030",
    "kabupaten_id": "3402",
    "name": "KRETEK"
  },
  {
    "id": "3402040",
    "kabupaten_id": "3402",
    "name": "PUNDONG"
  },
  {
    "id": "3402050",
    "kabupaten_id": "3402",
    "name": "BAMBANG LIPURO"
  },
  {
    "id": "3402060",
    "kabupaten_id": "3402",
    "name": "PANDAK"
  },
  {
    "id": "3402070",
    "kabupaten_id": "3402",
    "name": "BANTUL"
  },
  {
    "id": "3402080",
    "kabupaten_id": "3402",
    "name": "JETIS"
  },
  {
    "id": "3402090",
    "kabupaten_id": "3402",
    "name": "IMOGIRI"
  },
  {
    "id": "3402100",
    "kabupaten_id": "3402",
    "name": "DLINGO"
  },
  {
    "id": "3402110",
    "kabupaten_id": "3402",
    "name": "PLERET"
  },
  {
    "id": "3402120",
    "kabupaten_id": "3402",
    "name": "PIYUNGAN"
  },
  {
    "id": "3402130",
    "kabupaten_id": "3402",
    "name": "BANGUNTAPAN"
  },
  {
    "id": "3402140",
    "kabupaten_id": "3402",
    "name": "SEWON"
  },
  {
    "id": "3402150",
    "kabupaten_id": "3402",
    "name": "KASIHAN"
  },
  {
    "id": "3402160",
    "kabupaten_id": "3402",
    "name": "PAJANGAN"
  },
  {
    "id": "3402170",
    "kabupaten_id": "3402",
    "name": "SEDAYU"
  },
  {
    "id": "3403010",
    "kabupaten_id": "3403",
    "name": "PANGGANG"
  },
  {
    "id": "3403011",
    "kabupaten_id": "3403",
    "name": "PURWOSARI"
  },
  {
    "id": "3403020",
    "kabupaten_id": "3403",
    "name": "PALIYAN"
  },
  {
    "id": "3403030",
    "kabupaten_id": "3403",
    "name": "SAPTO SARI"
  },
  {
    "id": "3403040",
    "kabupaten_id": "3403",
    "name": "TEPUS"
  },
  {
    "id": "3403041",
    "kabupaten_id": "3403",
    "name": "TANJUNGSARI"
  },
  {
    "id": "3403050",
    "kabupaten_id": "3403",
    "name": "RONGKOP"
  },
  {
    "id": "3403051",
    "kabupaten_id": "3403",
    "name": "GIRISUBO"
  },
  {
    "id": "3403060",
    "kabupaten_id": "3403",
    "name": "SEMANU"
  },
  {
    "id": "3403070",
    "kabupaten_id": "3403",
    "name": "PONJONG"
  },
  {
    "id": "3403080",
    "kabupaten_id": "3403",
    "name": "KARANGMOJO"
  },
  {
    "id": "3403090",
    "kabupaten_id": "3403",
    "name": "WONOSARI"
  },
  {
    "id": "3403100",
    "kabupaten_id": "3403",
    "name": "PLAYEN"
  },
  {
    "id": "3403110",
    "kabupaten_id": "3403",
    "name": "PATUK"
  },
  {
    "id": "3403120",
    "kabupaten_id": "3403",
    "name": "GEDANG SARI"
  },
  {
    "id": "3403130",
    "kabupaten_id": "3403",
    "name": "NGLIPAR"
  },
  {
    "id": "3403140",
    "kabupaten_id": "3403",
    "name": "NGAWEN"
  },
  {
    "id": "3403150",
    "kabupaten_id": "3403",
    "name": "SEMIN"
  },
  {
    "id": "3404010",
    "kabupaten_id": "3404",
    "name": "MOYUDAN"
  },
  {
    "id": "3404020",
    "kabupaten_id": "3404",
    "name": "MINGGIR"
  },
  {
    "id": "3404030",
    "kabupaten_id": "3404",
    "name": "SEYEGAN"
  },
  {
    "id": "3404040",
    "kabupaten_id": "3404",
    "name": "GODEAN"
  },
  {
    "id": "3404050",
    "kabupaten_id": "3404",
    "name": "GAMPING"
  },
  {
    "id": "3404060",
    "kabupaten_id": "3404",
    "name": "MLATI"
  },
  {
    "id": "3404070",
    "kabupaten_id": "3404",
    "name": "DEPOK"
  },
  {
    "id": "3404080",
    "kabupaten_id": "3404",
    "name": "BERBAH"
  },
  {
    "id": "3404090",
    "kabupaten_id": "3404",
    "name": "PRAMBANAN"
  },
  {
    "id": "3404100",
    "kabupaten_id": "3404",
    "name": "KALASAN"
  },
  {
    "id": "3404110",
    "kabupaten_id": "3404",
    "name": "NGEMPLAK"
  },
  {
    "id": "3404120",
    "kabupaten_id": "3404",
    "name": "NGAGLIK"
  },
  {
    "id": "3404130",
    "kabupaten_id": "3404",
    "name": "SLEMAN"
  },
  {
    "id": "3404140",
    "kabupaten_id": "3404",
    "name": "TEMPEL"
  },
  {
    "id": "3404150",
    "kabupaten_id": "3404",
    "name": "TURI"
  },
  {
    "id": "3404160",
    "kabupaten_id": "3404",
    "name": "PAKEM"
  },
  {
    "id": "3404170",
    "kabupaten_id": "3404",
    "name": "CANGKRINGAN"
  },
  {
    "id": "3471010",
    "kabupaten_id": "3471",
    "name": "MANTRIJERON"
  },
  {
    "id": "3471020",
    "kabupaten_id": "3471",
    "name": "KRATON"
  },
  {
    "id": "3471030",
    "kabupaten_id": "3471",
    "name": "MERGANGSAN"
  },
  {
    "id": "3471040",
    "kabupaten_id": "3471",
    "name": "UMBULHARJO"
  },
  {
    "id": "3471050",
    "kabupaten_id": "3471",
    "name": "KOTAGEDE"
  },
  {
    "id": "3471060",
    "kabupaten_id": "3471",
    "name": "GONDOKUSUMAN"
  },
  {
    "id": "3471070",
    "kabupaten_id": "3471",
    "name": "DANUREJAN"
  },
  {
    "id": "3471080",
    "kabupaten_id": "3471",
    "name": "PAKUALAMAN"
  },
  {
    "id": "3471090",
    "kabupaten_id": "3471",
    "name": "GONDOMANAN"
  },
  {
    "id": "3471100",
    "kabupaten_id": "3471",
    "name": "NGAMPILAN"
  },
  {
    "id": "3471110",
    "kabupaten_id": "3471",
    "name": "WIROBRAJAN"
  },
  {
    "id": "3471120",
    "kabupaten_id": "3471",
    "name": "GEDONG TENGEN"
  },
  {
    "id": "3471130",
    "kabupaten_id": "3471",
    "name": "JETIS"
  },
  {
    "id": "3471140",
    "kabupaten_id": "3471",
    "name": "TEGALREJO"
  }
];
  
  console.log('Seeding Kecamatan...');
  for (const kec of kecamatans) {
    await prisma.reg_kecamatan.upsert({
      where: { id: kec.id },
      update: { name: kec.name, kabupaten_id: kec.kabupaten_id },
      create: kec,
    });
  }

  const kelurahans = [
  {
    "id": "3401010001",
    "kecamatan_id": "3401010",
    "name": "JANGKARAN"
  },
  {
    "id": "3401010002",
    "kecamatan_id": "3401010",
    "name": "SINDUTAN"
  },
  {
    "id": "3401010003",
    "kecamatan_id": "3401010",
    "name": "PALIHAN"
  },
  {
    "id": "3401010004",
    "kecamatan_id": "3401010",
    "name": "GLAGAH"
  },
  {
    "id": "3401010005",
    "kecamatan_id": "3401010",
    "name": "KALI DENGEN"
  },
  {
    "id": "3401010006",
    "kecamatan_id": "3401010",
    "name": "PLUMBON"
  },
  {
    "id": "3401010007",
    "kecamatan_id": "3401010",
    "name": "KEDUNDANG"
  },
  {
    "id": "3401010010",
    "kecamatan_id": "3401010",
    "name": "KALIGINTUNG"
  },
  {
    "id": "3401010011",
    "kecamatan_id": "3401010",
    "name": "TEMON WETAN"
  },
  {
    "id": "3401010012",
    "kecamatan_id": "3401010",
    "name": "TEMON KULON"
  },
  {
    "id": "3401010013",
    "kecamatan_id": "3401010",
    "name": "KEBONREJO"
  },
  {
    "id": "3401010014",
    "kecamatan_id": "3401010",
    "name": "JANTEN"
  },
  {
    "id": "3401010015",
    "kecamatan_id": "3401010",
    "name": "KARANG WULUH"
  },
  {
    "id": "3401020001",
    "kecamatan_id": "3401020",
    "name": "KARANG WUNI"
  },
  {
    "id": "3401020002",
    "kecamatan_id": "3401020",
    "name": "SOGAN"
  },
  {
    "id": "3401020003",
    "kecamatan_id": "3401020",
    "name": "KULWARU"
  },
  {
    "id": "3401020004",
    "kecamatan_id": "3401020",
    "name": "NGESTIHARJO"
  },
  {
    "id": "3401020005",
    "kecamatan_id": "3401020",
    "name": "TRIHARJO"
  },
  {
    "id": "3401020006",
    "kecamatan_id": "3401020",
    "name": "BENDUNGAN"
  },
  {
    "id": "3401020007",
    "kecamatan_id": "3401020",
    "name": "GIRI PENI"
  },
  {
    "id": "3401020008",
    "kecamatan_id": "3401020",
    "name": "WATES"
  },
  {
    "id": "3401030001",
    "kecamatan_id": "3401030",
    "name": "GARONGAN"
  },
  {
    "id": "3401030004",
    "kecamatan_id": "3401030",
    "name": "KANOMAN"
  },
  {
    "id": "3401030005",
    "kecamatan_id": "3401030",
    "name": "DEPOK"
  },
  {
    "id": "3401030006",
    "kecamatan_id": "3401030",
    "name": "BOJONG"
  },
  {
    "id": "3401030007",
    "kecamatan_id": "3401030",
    "name": "TAYUBAN"
  },
  {
    "id": "3401030008",
    "kecamatan_id": "3401030",
    "name": "GOTAKAN"
  },
  {
    "id": "3401030009",
    "kecamatan_id": "3401030",
    "name": "PANJATAN"
  },
  {
    "id": "3401030011",
    "kecamatan_id": "3401030",
    "name": "KREMBANGAN"
  },
  {
    "id": "3401040001",
    "kecamatan_id": "3401040",
    "name": "KARANG SEWU"
  },
  {
    "id": "3401040002",
    "kecamatan_id": "3401040",
    "name": "BANARAN"
  },
  {
    "id": "3401040003",
    "kecamatan_id": "3401040",
    "name": "KRANGGAN"
  },
  {
    "id": "3401040004",
    "kecamatan_id": "3401040",
    "name": "NOMPOREJO"
  },
  {
    "id": "3401040005",
    "kecamatan_id": "3401040",
    "name": "BROSOT"
  },
  {
    "id": "3401040006",
    "kecamatan_id": "3401040",
    "name": "PANDOWAN"
  },
  {
    "id": "3401040007",
    "kecamatan_id": "3401040",
    "name": "TIRTA RAHAYU"
  },
  {
    "id": "3401050001",
    "kecamatan_id": "3401050",
    "name": "WAHYUHARJO"
  },
  {
    "id": "3401050002",
    "kecamatan_id": "3401050",
    "name": "BUMIREJO"
  },
  {
    "id": "3401050003",
    "kecamatan_id": "3401050",
    "name": "JATIREJO"
  },
  {
    "id": "3401050004",
    "kecamatan_id": "3401050",
    "name": "SIDOREJO"
  },
  {
    "id": "3401050005",
    "kecamatan_id": "3401050",
    "name": "GULUREJO"
  },
  {
    "id": "3401050006",
    "kecamatan_id": "3401050",
    "name": "NGENTAKREJO"
  },
  {
    "id": "3401060001",
    "kecamatan_id": "3401060",
    "name": "DEMANGREJO"
  },
  {
    "id": "3401060002",
    "kecamatan_id": "3401060",
    "name": "SRIKAYANGAN"
  },
  {
    "id": "3401060003",
    "kecamatan_id": "3401060",
    "name": "TUKSONO"
  },
  {
    "id": "3401060004",
    "kecamatan_id": "3401060",
    "name": "SALAMREJO"
  },
  {
    "id": "3401060005",
    "kecamatan_id": "3401060",
    "name": "SUKORENO"
  },
  {
    "id": "3401060006",
    "kecamatan_id": "3401060",
    "name": "KALIAGUNG"
  },
  {
    "id": "3401060007",
    "kecamatan_id": "3401060",
    "name": "SENTOLO"
  },
  {
    "id": "3401060008",
    "kecamatan_id": "3401060",
    "name": "BANGUNCIPTO"
  },
  {
    "id": "3401070001",
    "kecamatan_id": "3401070",
    "name": "TAWANGSARI"
  },
  {
    "id": "3401070002",
    "kecamatan_id": "3401070",
    "name": "KARANGSARI"
  },
  {
    "id": "3401070003",
    "kecamatan_id": "3401070",
    "name": "KEDUNGSARI"
  },
  {
    "id": "3401070004",
    "kecamatan_id": "3401070",
    "name": "MARGOSARI"
  },
  {
    "id": "3401070005",
    "kecamatan_id": "3401070",
    "name": "PENGASIH"
  },
  {
    "id": "3401070006",
    "kecamatan_id": "3401070",
    "name": "SENDANGSARI"
  },
  {
    "id": "3401070007",
    "kecamatan_id": "3401070",
    "name": "SIDOMULYO"
  },
  {
    "id": "3401080001",
    "kecamatan_id": "3401080",
    "name": "HARGOMULYO"
  },
  {
    "id": "3401080002",
    "kecamatan_id": "3401080",
    "name": "HARGOREJO"
  },
  {
    "id": "3401080003",
    "kecamatan_id": "3401080",
    "name": "HARGOWILIS"
  },
  {
    "id": "3401080004",
    "kecamatan_id": "3401080",
    "name": "KALIREJO"
  },
  {
    "id": "3401080005",
    "kecamatan_id": "3401080",
    "name": "HARGOTIRTO"
  },
  {
    "id": "3401090001",
    "kecamatan_id": "3401090",
    "name": "JATIMULYO"
  },
  {
    "id": "3401090002",
    "kecamatan_id": "3401090",
    "name": "GIRIPURWO"
  },
  {
    "id": "3401090003",
    "kecamatan_id": "3401090",
    "name": "PENDOWOREJO"
  },
  {
    "id": "3401090004",
    "kecamatan_id": "3401090",
    "name": "PURWOSARI"
  },
  {
    "id": "3401100001",
    "kecamatan_id": "3401100",
    "name": "BANYUROTO"
  },
  {
    "id": "3401100002",
    "kecamatan_id": "3401100",
    "name": "DONOMULYO"
  },
  {
    "id": "3401100003",
    "kecamatan_id": "3401100",
    "name": "WIJIMULYO"
  },
  {
    "id": "3401100004",
    "kecamatan_id": "3401100",
    "name": "TANJUNGHARJO"
  },
  {
    "id": "3401100005",
    "kecamatan_id": "3401100",
    "name": "JATI SARONO"
  },
  {
    "id": "3401100006",
    "kecamatan_id": "3401100",
    "name": "KEMBANG"
  },
  {
    "id": "3401110001",
    "kecamatan_id": "3401110",
    "name": "BANJARARUM"
  },
  {
    "id": "3401110002",
    "kecamatan_id": "3401110",
    "name": "BANJARASRI"
  },
  {
    "id": "3401110003",
    "kecamatan_id": "3401110",
    "name": "BANJARHARJO"
  },
  {
    "id": "3401110004",
    "kecamatan_id": "3401110",
    "name": "BANJAROYO"
  },
  {
    "id": "3401120001",
    "kecamatan_id": "3401120",
    "name": "KEBON HARJO"
  },
  {
    "id": "3401120002",
    "kecamatan_id": "3401120",
    "name": "BANJARSARI"
  },
  {
    "id": "3401120003",
    "kecamatan_id": "3401120",
    "name": "PURWOHARJO"
  },
  {
    "id": "3401120004",
    "kecamatan_id": "3401120",
    "name": "SIDOHARJO"
  },
  {
    "id": "3401120005",
    "kecamatan_id": "3401120",
    "name": "GERBOSARI"
  },
  {
    "id": "3401120006",
    "kecamatan_id": "3401120",
    "name": "NGARGOSARI"
  },
  {
    "id": "3401120007",
    "kecamatan_id": "3401120",
    "name": "PAGERHARJO"
  },
  {
    "id": "3402010001",
    "kecamatan_id": "3402010",
    "name": "PONCOSARI"
  },
  {
    "id": "3402010002",
    "kecamatan_id": "3402010",
    "name": "TRIMURTI"
  },
  {
    "id": "3402020001",
    "kecamatan_id": "3402020",
    "name": "GADINGSARI"
  },
  {
    "id": "3402020002",
    "kecamatan_id": "3402020",
    "name": "GADINGHARJO"
  },
  {
    "id": "3402020003",
    "kecamatan_id": "3402020",
    "name": "SRIGADING"
  },
  {
    "id": "3402020004",
    "kecamatan_id": "3402020",
    "name": "MURTIGADING"
  },
  {
    "id": "3402030001",
    "kecamatan_id": "3402030",
    "name": "TIRTOHARGO"
  },
  {
    "id": "3402030002",
    "kecamatan_id": "3402030",
    "name": "PARANGTRITIS"
  },
  {
    "id": "3402030003",
    "kecamatan_id": "3402030",
    "name": "DONOTIRTO"
  },
  {
    "id": "3402030004",
    "kecamatan_id": "3402030",
    "name": "TIRTOSARI"
  },
  {
    "id": "3402030005",
    "kecamatan_id": "3402030",
    "name": "TIRTOMULYO"
  },
  {
    "id": "3402040001",
    "kecamatan_id": "3402040",
    "name": "SELOHARJO"
  },
  {
    "id": "3402040002",
    "kecamatan_id": "3402040",
    "name": "PANJANGREJO"
  },
  {
    "id": "3402040003",
    "kecamatan_id": "3402040",
    "name": "SRIHARDONO"
  },
  {
    "id": "3402050001",
    "kecamatan_id": "3402050",
    "name": "SIDOMULYO"
  },
  {
    "id": "3402050002",
    "kecamatan_id": "3402050",
    "name": "MULYODADI"
  },
  {
    "id": "3402050003",
    "kecamatan_id": "3402050",
    "name": "SUMBERMULYO"
  },
  {
    "id": "3402060001",
    "kecamatan_id": "3402060",
    "name": "CATURHARJO"
  },
  {
    "id": "3402060002",
    "kecamatan_id": "3402060",
    "name": "TRIHARJO"
  },
  {
    "id": "3402060003",
    "kecamatan_id": "3402060",
    "name": "GILANGHARJO"
  },
  {
    "id": "3402060004",
    "kecamatan_id": "3402060",
    "name": "WIJIREJO"
  },
  {
    "id": "3402070001",
    "kecamatan_id": "3402070",
    "name": "PALBAPANG"
  },
  {
    "id": "3402070002",
    "kecamatan_id": "3402070",
    "name": "RINGIN HARJO"
  },
  {
    "id": "3402070003",
    "kecamatan_id": "3402070",
    "name": "BANTUL"
  },
  {
    "id": "3402070004",
    "kecamatan_id": "3402070",
    "name": "TRIRENGGO"
  },
  {
    "id": "3402070005",
    "kecamatan_id": "3402070",
    "name": "SABDODADI"
  },
  {
    "id": "3402080001",
    "kecamatan_id": "3402080",
    "name": "PATALAN"
  },
  {
    "id": "3402080002",
    "kecamatan_id": "3402080",
    "name": "CANDEN"
  },
  {
    "id": "3402080003",
    "kecamatan_id": "3402080",
    "name": "SUMBER AGUNG"
  },
  {
    "id": "3402080004",
    "kecamatan_id": "3402080",
    "name": "TRIMULYO"
  },
  {
    "id": "3402090001",
    "kecamatan_id": "3402090",
    "name": "SELOPAMIORO"
  },
  {
    "id": "3402090002",
    "kecamatan_id": "3402090",
    "name": "SRIHARJO"
  },
  {
    "id": "3402090003",
    "kecamatan_id": "3402090",
    "name": "KEBON AGUNG"
  },
  {
    "id": "3402090004",
    "kecamatan_id": "3402090",
    "name": "KARANG TENGAH"
  },
  {
    "id": "3402090005",
    "kecamatan_id": "3402090",
    "name": "GIRIREJO"
  },
  {
    "id": "3402090006",
    "kecamatan_id": "3402090",
    "name": "KARANGTALUN"
  },
  {
    "id": "3402090007",
    "kecamatan_id": "3402090",
    "name": "IMOGIRI"
  },
  {
    "id": "3402090008",
    "kecamatan_id": "3402090",
    "name": "WUKIRSARI"
  },
  {
    "id": "3402100001",
    "kecamatan_id": "3402100",
    "name": "MANGUNAN"
  },
  {
    "id": "3402100003",
    "kecamatan_id": "3402100",
    "name": "DLINGO"
  },
  {
    "id": "3402100005",
    "kecamatan_id": "3402100",
    "name": "JATIMULYO"
  },
  {
    "id": "3402100006",
    "kecamatan_id": "3402100",
    "name": "TERONG"
  },
  {
    "id": "3402110001",
    "kecamatan_id": "3402110",
    "name": "WONOKROMO"
  },
  {
    "id": "3402110003",
    "kecamatan_id": "3402110",
    "name": "SEGOROYOSO"
  },
  {
    "id": "3402110004",
    "kecamatan_id": "3402110",
    "name": "BAWURAN"
  },
  {
    "id": "3402110005",
    "kecamatan_id": "3402110",
    "name": "WONOLELO"
  },
  {
    "id": "3402120001",
    "kecamatan_id": "3402120",
    "name": "SITIMULYO"
  },
  {
    "id": "3402120002",
    "kecamatan_id": "3402120",
    "name": "SRIMULYO"
  },
  {
    "id": "3402120003",
    "kecamatan_id": "3402120",
    "name": "SRIMARTANI"
  },
  {
    "id": "3402130001",
    "kecamatan_id": "3402130",
    "name": "TAMANAN"
  },
  {
    "id": "3402130002",
    "kecamatan_id": "3402130",
    "name": "JAGALAN"
  },
  {
    "id": "3402130003",
    "kecamatan_id": "3402130",
    "name": "SINGOSAREN"
  },
  {
    "id": "3402130004",
    "kecamatan_id": "3402130",
    "name": "WIROKERTEN"
  },
  {
    "id": "3402130005",
    "kecamatan_id": "3402130",
    "name": "JAMBIDAN"
  },
  {
    "id": "3402130006",
    "kecamatan_id": "3402130",
    "name": "POTORONO"
  },
  {
    "id": "3402130007",
    "kecamatan_id": "3402130",
    "name": "BATURETNO"
  },
  {
    "id": "3402130008",
    "kecamatan_id": "3402130",
    "name": "BANGUNTAPAN"
  },
  {
    "id": "3402140001",
    "kecamatan_id": "3402140",
    "name": "PENDOWOHARJO"
  },
  {
    "id": "3402140002",
    "kecamatan_id": "3402140",
    "name": "TIMBULHARJO"
  },
  {
    "id": "3402140003",
    "kecamatan_id": "3402140",
    "name": "BANGUNHARJO"
  },
  {
    "id": "3402140004",
    "kecamatan_id": "3402140",
    "name": "PANGGUNGHARJO"
  },
  {
    "id": "3402150001",
    "kecamatan_id": "3402150",
    "name": "BANGUNJIWO"
  },
  {
    "id": "3402150002",
    "kecamatan_id": "3402150",
    "name": "TIRTONIRMOLO"
  },
  {
    "id": "3402150003",
    "kecamatan_id": "3402150",
    "name": "TAMANTIRTO"
  },
  {
    "id": "3402150004",
    "kecamatan_id": "3402150",
    "name": "NGESTIHARJO"
  },
  {
    "id": "3402160001",
    "kecamatan_id": "3402160",
    "name": "TRIWIDADI"
  },
  {
    "id": "3402160002",
    "kecamatan_id": "3402160",
    "name": "SENDANGSARI"
  },
  {
    "id": "3402160003",
    "kecamatan_id": "3402160",
    "name": "GUWOSARI"
  },
  {
    "id": "3402170001",
    "kecamatan_id": "3402170",
    "name": "ARGODADI"
  },
  {
    "id": "3402170002",
    "kecamatan_id": "3402170",
    "name": "ARGOREJO"
  },
  {
    "id": "3402170003",
    "kecamatan_id": "3402170",
    "name": "ARGOSARI"
  },
  {
    "id": "3402170004",
    "kecamatan_id": "3402170",
    "name": "ARGOMULYO"
  },
  {
    "id": "3403010006",
    "kecamatan_id": "3403010",
    "name": "GIRIHARJO"
  },
  {
    "id": "3403010007",
    "kecamatan_id": "3403010",
    "name": "GIRIWUNGU"
  },
  {
    "id": "3403010008",
    "kecamatan_id": "3403010",
    "name": "GIRIMULYO"
  },
  {
    "id": "3403010009",
    "kecamatan_id": "3403010",
    "name": "GIRIKARTO"
  },
  {
    "id": "3403010010",
    "kecamatan_id": "3403010",
    "name": "GIRISEKAR"
  },
  {
    "id": "3403010011",
    "kecamatan_id": "3403010",
    "name": "GIRISUKO"
  },
  {
    "id": "3403011001",
    "kecamatan_id": "3403011",
    "name": "GIRIJATI"
  },
  {
    "id": "3403011002",
    "kecamatan_id": "3403011",
    "name": "GIRIASIH"
  },
  {
    "id": "3403011003",
    "kecamatan_id": "3403011",
    "name": "GIRICAHYO"
  },
  {
    "id": "3403011004",
    "kecamatan_id": "3403011",
    "name": "GIRIPURWO"
  },
  {
    "id": "3403011005",
    "kecamatan_id": "3403011",
    "name": "GIRITIRTO"
  },
  {
    "id": "3403020001",
    "kecamatan_id": "3403020",
    "name": "KARANG DUWET"
  },
  {
    "id": "3403020002",
    "kecamatan_id": "3403020",
    "name": "KARANG ASEM"
  },
  {
    "id": "3403020003",
    "kecamatan_id": "3403020",
    "name": "MULUSAN"
  },
  {
    "id": "3403020004",
    "kecamatan_id": "3403020",
    "name": "GIRING"
  },
  {
    "id": "3403020005",
    "kecamatan_id": "3403020",
    "name": "SODO"
  },
  {
    "id": "3403020006",
    "kecamatan_id": "3403020",
    "name": "PAMPANG"
  },
  {
    "id": "3403020007",
    "kecamatan_id": "3403020",
    "name": "GROGOL"
  },
  {
    "id": "3403030001",
    "kecamatan_id": "3403030",
    "name": "KRAMBIL SAWIT"
  },
  {
    "id": "3403030002",
    "kecamatan_id": "3403030",
    "name": "KANIGORO"
  },
  {
    "id": "3403030003",
    "kecamatan_id": "3403030",
    "name": "PLANJAN"
  },
  {
    "id": "3403030004",
    "kecamatan_id": "3403030",
    "name": "MONGGOL"
  },
  {
    "id": "3403030006",
    "kecamatan_id": "3403030",
    "name": "NGLORA"
  },
  {
    "id": "3403030007",
    "kecamatan_id": "3403030",
    "name": "JETIS"
  },
  {
    "id": "3403040005",
    "kecamatan_id": "3403040",
    "name": "SIDOHARJO"
  },
  {
    "id": "3403040007",
    "kecamatan_id": "3403040",
    "name": "PURWODADI"
  },
  {
    "id": "3403040008",
    "kecamatan_id": "3403040",
    "name": "GIRIPANGGUNG"
  },
  {
    "id": "3403041001",
    "kecamatan_id": "3403041",
    "name": "KEMADANG"
  },
  {
    "id": "3403041002",
    "kecamatan_id": "3403041",
    "name": "KEMIRI"
  },
  {
    "id": "3403041003",
    "kecamatan_id": "3403041",
    "name": "BANJAREJO"
  },
  {
    "id": "3403041004",
    "kecamatan_id": "3403041",
    "name": "NGESTIREJO"
  },
  {
    "id": "3403041005",
    "kecamatan_id": "3403041",
    "name": "HARGOSARI"
  },
  {
    "id": "3403050007",
    "kecamatan_id": "3403050",
    "name": "MELIKAN"
  },
  {
    "id": "3403050010",
    "kecamatan_id": "3403050",
    "name": "BOHOL"
  },
  {
    "id": "3403050011",
    "kecamatan_id": "3403050",
    "name": "PRINGOMBO"
  },
  {
    "id": "3403050012",
    "kecamatan_id": "3403050",
    "name": "BOTODAYAKAN"
  },
  {
    "id": "3403050013",
    "kecamatan_id": "3403050",
    "name": "PETIR"
  },
  {
    "id": "3403050014",
    "kecamatan_id": "3403050",
    "name": "SEMUGIH"
  },
  {
    "id": "3403050015",
    "kecamatan_id": "3403050",
    "name": "KARANGWUNI"
  },
  {
    "id": "3403050016",
    "kecamatan_id": "3403050",
    "name": "PUCANGANOM"
  },
  {
    "id": "3403051001",
    "kecamatan_id": "3403051",
    "name": "BALONG"
  },
  {
    "id": "3403051002",
    "kecamatan_id": "3403051",
    "name": "JEPITU"
  },
  {
    "id": "3403051003",
    "kecamatan_id": "3403051",
    "name": "KARANGAWEN"
  },
  {
    "id": "3403051004",
    "kecamatan_id": "3403051",
    "name": "TILENG"
  },
  {
    "id": "3403051005",
    "kecamatan_id": "3403051",
    "name": "NGLINDUR"
  },
  {
    "id": "3403051008",
    "kecamatan_id": "3403051",
    "name": "SONGBANYU"
  },
  {
    "id": "3403060001",
    "kecamatan_id": "3403060",
    "name": "PACAREJO"
  },
  {
    "id": "3403060002",
    "kecamatan_id": "3403060",
    "name": "CANDIREJO"
  },
  {
    "id": "3403060003",
    "kecamatan_id": "3403060",
    "name": "DADAPAYU"
  },
  {
    "id": "3403060004",
    "kecamatan_id": "3403060",
    "name": "NGEPOSARI"
  },
  {
    "id": "3403060005",
    "kecamatan_id": "3403060",
    "name": "SEMANU"
  },
  {
    "id": "3403070001",
    "kecamatan_id": "3403070",
    "name": "GOMBANG"
  },
  {
    "id": "3403070002",
    "kecamatan_id": "3403070",
    "name": "SIDOREJO"
  },
  {
    "id": "3403070003",
    "kecamatan_id": "3403070",
    "name": "BEDOYO"
  },
  {
    "id": "3403070004",
    "kecamatan_id": "3403070",
    "name": "KARANG ASEM"
  },
  {
    "id": "3403070005",
    "kecamatan_id": "3403070",
    "name": "PONJONG"
  },
  {
    "id": "3403070006",
    "kecamatan_id": "3403070",
    "name": "GENJAHAN"
  },
  {
    "id": "3403070007",
    "kecamatan_id": "3403070",
    "name": "SUMBER GIRI"
  },
  {
    "id": "3403070009",
    "kecamatan_id": "3403070",
    "name": "TAMBAKROMO"
  },
  {
    "id": "3403070010",
    "kecamatan_id": "3403070",
    "name": "SAWAHAN"
  },
  {
    "id": "3403070011",
    "kecamatan_id": "3403070",
    "name": "UMBUL REJO"
  },
  {
    "id": "3403080001",
    "kecamatan_id": "3403080",
    "name": "BENDUNGAN"
  },
  {
    "id": "3403080002",
    "kecamatan_id": "3403080",
    "name": "BEJIHARJO"
  },
  {
    "id": "3403080003",
    "kecamatan_id": "3403080",
    "name": "WILADEG"
  },
  {
    "id": "3403080004",
    "kecamatan_id": "3403080",
    "name": "KELOR"
  },
  {
    "id": "3403080005",
    "kecamatan_id": "3403080",
    "name": "NGIPAK"
  },
  {
    "id": "3403080006",
    "kecamatan_id": "3403080",
    "name": "KARANGMOJO"
  },
  {
    "id": "3403080007",
    "kecamatan_id": "3403080",
    "name": "GEDANG REJO"
  },
  {
    "id": "3403080008",
    "kecamatan_id": "3403080",
    "name": "NGAWIS"
  },
  {
    "id": "3403080009",
    "kecamatan_id": "3403080",
    "name": "JATI AYU"
  },
  {
    "id": "3403090002",
    "kecamatan_id": "3403090",
    "name": "MULO"
  },
  {
    "id": "3403090004",
    "kecamatan_id": "3403090",
    "name": "WARENG"
  },
  {
    "id": "3403090005",
    "kecamatan_id": "3403090",
    "name": "PULUTAN"
  },
  {
    "id": "3403090006",
    "kecamatan_id": "3403090",
    "name": "SIRAMAN"
  },
  {
    "id": "3403090007",
    "kecamatan_id": "3403090",
    "name": "KARANG REJEK"
  },
  {
    "id": "3403090008",
    "kecamatan_id": "3403090",
    "name": "BALEHARJO"
  },
  {
    "id": "3403090009",
    "kecamatan_id": "3403090",
    "name": "SELANG"
  },
  {
    "id": "3403090010",
    "kecamatan_id": "3403090",
    "name": "WONOSARI"
  },
  {
    "id": "3403090012",
    "kecamatan_id": "3403090",
    "name": "PIYAMAN"
  },
  {
    "id": "3403090013",
    "kecamatan_id": "3403090",
    "name": "KARANG TENGAH"
  },
  {
    "id": "3403090014",
    "kecamatan_id": "3403090",
    "name": "GARI"
  },
  {
    "id": "3403100001",
    "kecamatan_id": "3403100",
    "name": "BANYUSOCO"
  },
  {
    "id": "3403100002",
    "kecamatan_id": "3403100",
    "name": "PLEMBUTAN"
  },
  {
    "id": "3403100003",
    "kecamatan_id": "3403100",
    "name": "BLEBERAN"
  },
  {
    "id": "3403100004",
    "kecamatan_id": "3403100",
    "name": "GETAS"
  },
  {
    "id": "3403100005",
    "kecamatan_id": "3403100",
    "name": "DENGOK"
  },
  {
    "id": "3403100007",
    "kecamatan_id": "3403100",
    "name": "PLAYEN"
  },
  {
    "id": "3403100008",
    "kecamatan_id": "3403100",
    "name": "NGAWU"
  },
  {
    "id": "3403100009",
    "kecamatan_id": "3403100",
    "name": "BANDUNG"
  },
  {
    "id": "3403100010",
    "kecamatan_id": "3403100",
    "name": "LOGANDENG"
  },
  {
    "id": "3403100011",
    "kecamatan_id": "3403100",
    "name": "GADING"
  },
  {
    "id": "3403100012",
    "kecamatan_id": "3403100",
    "name": "BANARAN"
  },
  {
    "id": "3403100013",
    "kecamatan_id": "3403100",
    "name": "NGLERI"
  },
  {
    "id": "3403110001",
    "kecamatan_id": "3403110",
    "name": "SEMOYO"
  },
  {
    "id": "3403110002",
    "kecamatan_id": "3403110",
    "name": "PENGKOK"
  },
  {
    "id": "3403110003",
    "kecamatan_id": "3403110",
    "name": "BEJI"
  },
  {
    "id": "3403110005",
    "kecamatan_id": "3403110",
    "name": "NGLEGI"
  },
  {
    "id": "3403110006",
    "kecamatan_id": "3403110",
    "name": "PUTAT"
  },
  {
    "id": "3403110007",
    "kecamatan_id": "3403110",
    "name": "SALAM"
  },
  {
    "id": "3403110008",
    "kecamatan_id": "3403110",
    "name": "PATUK"
  },
  {
    "id": "3403110009",
    "kecamatan_id": "3403110",
    "name": "NGORO ORO"
  },
  {
    "id": "3403110010",
    "kecamatan_id": "3403110",
    "name": "NGLANGGERAN"
  },
  {
    "id": "3403110011",
    "kecamatan_id": "3403110",
    "name": "TERBAH"
  },
  {
    "id": "3403120001",
    "kecamatan_id": "3403120",
    "name": "NGALANG"
  },
  {
    "id": "3403120002",
    "kecamatan_id": "3403120",
    "name": "HARGO MULYO"
  },
  {
    "id": "3403120004",
    "kecamatan_id": "3403120",
    "name": "TEGALREJO"
  },
  {
    "id": "3403120005",
    "kecamatan_id": "3403120",
    "name": "WATU GAJAH"
  },
  {
    "id": "3403120006",
    "kecamatan_id": "3403120",
    "name": "SAMPANG"
  },
  {
    "id": "3403130001",
    "kecamatan_id": "3403130",
    "name": "KEDUNG KERIS"
  },
  {
    "id": "3403130002",
    "kecamatan_id": "3403130",
    "name": "NGLIPAR"
  },
  {
    "id": "3403130003",
    "kecamatan_id": "3403130",
    "name": "PENGKOL"
  },
  {
    "id": "3403130004",
    "kecamatan_id": "3403130",
    "name": "KEDUNGPOH"
  },
  {
    "id": "3403130005",
    "kecamatan_id": "3403130",
    "name": "KATONGAN"
  },
  {
    "id": "3403130006",
    "kecamatan_id": "3403130",
    "name": "PILANG REJO"
  },
  {
    "id": "3403130007",
    "kecamatan_id": "3403130",
    "name": "NATAH"
  },
  {
    "id": "3403140001",
    "kecamatan_id": "3403140",
    "name": "WATU SIGAR"
  },
  {
    "id": "3403140002",
    "kecamatan_id": "3403140",
    "name": "BEJI"
  },
  {
    "id": "3403140003",
    "kecamatan_id": "3403140",
    "name": "KAMPUNG"
  },
  {
    "id": "3403140004",
    "kecamatan_id": "3403140",
    "name": "JURANG JERO"
  },
  {
    "id": "3403140005",
    "kecamatan_id": "3403140",
    "name": "SAMBIREJO"
  },
  {
    "id": "3403140006",
    "kecamatan_id": "3403140",
    "name": "TANCEP"
  },
  {
    "id": "3403150001",
    "kecamatan_id": "3403150",
    "name": "KALITEKUK"
  },
  {
    "id": "3403150002",
    "kecamatan_id": "3403150",
    "name": "KEMEJING"
  },
  {
    "id": "3403150003",
    "kecamatan_id": "3403150",
    "name": "SEMIN"
  },
  {
    "id": "3403150004",
    "kecamatan_id": "3403150",
    "name": "PUNDUNG SARI"
  },
  {
    "id": "3403150005",
    "kecamatan_id": "3403150",
    "name": "KARANG SARI"
  },
  {
    "id": "3403150006",
    "kecamatan_id": "3403150",
    "name": "REJOSARI"
  },
  {
    "id": "3403150007",
    "kecamatan_id": "3403150",
    "name": "BULUREJO"
  },
  {
    "id": "3403150009",
    "kecamatan_id": "3403150",
    "name": "SUMBERREJO"
  },
  {
    "id": "3403150010",
    "kecamatan_id": "3403150",
    "name": "CANDI REJO"
  },
  {
    "id": "3404010001",
    "kecamatan_id": "3404010",
    "name": "SUMBERRAHAYU"
  },
  {
    "id": "3404010002",
    "kecamatan_id": "3404010",
    "name": "SUMBERSARI"
  },
  {
    "id": "3404010003",
    "kecamatan_id": "3404010",
    "name": "SUMBER AGUNG"
  },
  {
    "id": "3404010004",
    "kecamatan_id": "3404010",
    "name": "SUMBERARUM"
  },
  {
    "id": "3404020001",
    "kecamatan_id": "3404020",
    "name": "SENDANG MULYO"
  },
  {
    "id": "3404020002",
    "kecamatan_id": "3404020",
    "name": "SENDANG ARUM"
  },
  {
    "id": "3404020003",
    "kecamatan_id": "3404020",
    "name": "SENDANG REJO"
  },
  {
    "id": "3404020004",
    "kecamatan_id": "3404020",
    "name": "SENDANGSARI"
  },
  {
    "id": "3404020005",
    "kecamatan_id": "3404020",
    "name": "SENDANGAGUNG"
  },
  {
    "id": "3404030001",
    "kecamatan_id": "3404030",
    "name": "MARGOLUWIH"
  },
  {
    "id": "3404030002",
    "kecamatan_id": "3404030",
    "name": "MARGODADI"
  },
  {
    "id": "3404030003",
    "kecamatan_id": "3404030",
    "name": "MARGOMULYO"
  },
  {
    "id": "3404030004",
    "kecamatan_id": "3404030",
    "name": "MARGOAGUNG"
  },
  {
    "id": "3404030005",
    "kecamatan_id": "3404030",
    "name": "MARGOKATON"
  },
  {
    "id": "3404040001",
    "kecamatan_id": "3404040",
    "name": "SIDOREJO"
  },
  {
    "id": "3404040002",
    "kecamatan_id": "3404040",
    "name": "SIDOLUHUR"
  },
  {
    "id": "3404040003",
    "kecamatan_id": "3404040",
    "name": "SIDOMULYO"
  },
  {
    "id": "3404040004",
    "kecamatan_id": "3404040",
    "name": "SIDOAGUNG"
  },
  {
    "id": "3404040005",
    "kecamatan_id": "3404040",
    "name": "SIDOKARTO"
  },
  {
    "id": "3404040006",
    "kecamatan_id": "3404040",
    "name": "SIDOARUM"
  },
  {
    "id": "3404040007",
    "kecamatan_id": "3404040",
    "name": "SIDOMOYO"
  },
  {
    "id": "3404050001",
    "kecamatan_id": "3404050",
    "name": "BALECATUR"
  },
  {
    "id": "3404050002",
    "kecamatan_id": "3404050",
    "name": "AMBARKETAWANG"
  },
  {
    "id": "3404050003",
    "kecamatan_id": "3404050",
    "name": "BANYURADEN"
  },
  {
    "id": "3404050004",
    "kecamatan_id": "3404050",
    "name": "NOGOTIRTO"
  },
  {
    "id": "3404050005",
    "kecamatan_id": "3404050",
    "name": "TRIHANGGO"
  },
  {
    "id": "3404060001",
    "kecamatan_id": "3404060",
    "name": "TIRTOADI"
  },
  {
    "id": "3404060002",
    "kecamatan_id": "3404060",
    "name": "SUMBERADI"
  },
  {
    "id": "3404060003",
    "kecamatan_id": "3404060",
    "name": "TLOGOADI"
  },
  {
    "id": "3404060004",
    "kecamatan_id": "3404060",
    "name": "SENDANGADI"
  },
  {
    "id": "3404060005",
    "kecamatan_id": "3404060",
    "name": "SINDUADI"
  },
  {
    "id": "3404070001",
    "kecamatan_id": "3404070",
    "name": "CATUR TUNGGAL"
  },
  {
    "id": "3404070002",
    "kecamatan_id": "3404070",
    "name": "MAGUWOHARJO"
  },
  {
    "id": "3404070003",
    "kecamatan_id": "3404070",
    "name": "CONDONG CATUR"
  },
  {
    "id": "3404080001",
    "kecamatan_id": "3404080",
    "name": "SENDANG TIRTO"
  },
  {
    "id": "3404080002",
    "kecamatan_id": "3404080",
    "name": "TEGAL TIRTO"
  },
  {
    "id": "3404080003",
    "kecamatan_id": "3404080",
    "name": "JOGO TIRTO"
  },
  {
    "id": "3404080004",
    "kecamatan_id": "3404080",
    "name": "KALI TIRTO"
  },
  {
    "id": "3404090001",
    "kecamatan_id": "3404090",
    "name": "SUMBER HARJO"
  },
  {
    "id": "3404090002",
    "kecamatan_id": "3404090",
    "name": "WUKIR HARJO"
  },
  {
    "id": "3404090003",
    "kecamatan_id": "3404090",
    "name": "GAYAM HARJO"
  },
  {
    "id": "3404090004",
    "kecamatan_id": "3404090",
    "name": "SAMBI REJO"
  },
  {
    "id": "3404090005",
    "kecamatan_id": "3404090",
    "name": "MADU REJO"
  },
  {
    "id": "3404090006",
    "kecamatan_id": "3404090",
    "name": "BOKO HARJO"
  },
  {
    "id": "3404100001",
    "kecamatan_id": "3404100",
    "name": "PURWO MARTANI"
  },
  {
    "id": "3404100002",
    "kecamatan_id": "3404100",
    "name": "TIRTO MARTANI"
  },
  {
    "id": "3404100003",
    "kecamatan_id": "3404100",
    "name": "TAMAN MARTANI"
  },
  {
    "id": "3404100004",
    "kecamatan_id": "3404100",
    "name": "SELO MARTANI"
  },
  {
    "id": "3404110001",
    "kecamatan_id": "3404110",
    "name": "WEDOMARTANI"
  },
  {
    "id": "3404110002",
    "kecamatan_id": "3404110",
    "name": "UMBULMARTANI"
  },
  {
    "id": "3404110003",
    "kecamatan_id": "3404110",
    "name": "WIDODO MARTANI"
  },
  {
    "id": "3404110004",
    "kecamatan_id": "3404110",
    "name": "BIMO MARTANI"
  },
  {
    "id": "3404110005",
    "kecamatan_id": "3404110",
    "name": "SINDUMARTANI"
  },
  {
    "id": "3404120001",
    "kecamatan_id": "3404120",
    "name": "SARI HARJO"
  },
  {
    "id": "3404120002",
    "kecamatan_id": "3404120",
    "name": "SINDUHARJO"
  },
  {
    "id": "3404120003",
    "kecamatan_id": "3404120",
    "name": "MINOMARTANI"
  },
  {
    "id": "3404120004",
    "kecamatan_id": "3404120",
    "name": "SUKO HARJO"
  },
  {
    "id": "3404120005",
    "kecamatan_id": "3404120",
    "name": "SARDONOHARJO"
  },
  {
    "id": "3404120006",
    "kecamatan_id": "3404120",
    "name": "DONOHARJO"
  },
  {
    "id": "3404130001",
    "kecamatan_id": "3404130",
    "name": "CATUR HARJO"
  },
  {
    "id": "3404130002",
    "kecamatan_id": "3404130",
    "name": "TRIHARJO"
  },
  {
    "id": "3404130003",
    "kecamatan_id": "3404130",
    "name": "TRIDADI"
  },
  {
    "id": "3404130004",
    "kecamatan_id": "3404130",
    "name": "PANDOWO HARJO"
  },
  {
    "id": "3404130005",
    "kecamatan_id": "3404130",
    "name": "TRI MULYO"
  },
  {
    "id": "3404140001",
    "kecamatan_id": "3404140",
    "name": "BANYU REJO"
  },
  {
    "id": "3404140002",
    "kecamatan_id": "3404140",
    "name": "TAMBAK REJO"
  },
  {
    "id": "3404140003",
    "kecamatan_id": "3404140",
    "name": "SUMBER REJO"
  },
  {
    "id": "3404140004",
    "kecamatan_id": "3404140",
    "name": "PONDOK REJO"
  },
  {
    "id": "3404140005",
    "kecamatan_id": "3404140",
    "name": "MORO REJO"
  },
  {
    "id": "3404140006",
    "kecamatan_id": "3404140",
    "name": "MARGO REJO"
  },
  {
    "id": "3404140007",
    "kecamatan_id": "3404140",
    "name": "LUMBUNG REJO"
  },
  {
    "id": "3404140008",
    "kecamatan_id": "3404140",
    "name": "MERDIKO REJO"
  },
  {
    "id": "3404150001",
    "kecamatan_id": "3404150",
    "name": "BANGUN KERTO"
  },
  {
    "id": "3404150002",
    "kecamatan_id": "3404150",
    "name": "DONOKERTO"
  },
  {
    "id": "3404150003",
    "kecamatan_id": "3404150",
    "name": "GIRI KERTO"
  },
  {
    "id": "3404150004",
    "kecamatan_id": "3404150",
    "name": "WONO KERTO"
  },
  {
    "id": "3404160001",
    "kecamatan_id": "3404160",
    "name": "PURWO BINANGUN"
  },
  {
    "id": "3404160002",
    "kecamatan_id": "3404160",
    "name": "CANDI BINANGUN"
  },
  {
    "id": "3404160003",
    "kecamatan_id": "3404160",
    "name": "HARJO BINANGUN"
  },
  {
    "id": "3404160004",
    "kecamatan_id": "3404160",
    "name": "PAKEM BINANGUN"
  },
  {
    "id": "3404160005",
    "kecamatan_id": "3404160",
    "name": "HARGO BINANGUN"
  },
  {
    "id": "3404170001",
    "kecamatan_id": "3404170",
    "name": "WUKIR SARI"
  },
  {
    "id": "3404170002",
    "kecamatan_id": "3404170",
    "name": "ARGO MULYO"
  },
  {
    "id": "3404170003",
    "kecamatan_id": "3404170",
    "name": "GLAGAH HARJO"
  },
  {
    "id": "3404170004",
    "kecamatan_id": "3404170",
    "name": "KEPUH HARJO"
  },
  {
    "id": "3404170005",
    "kecamatan_id": "3404170",
    "name": "UMBUL HARJO"
  },
  {
    "id": "3471010001",
    "kecamatan_id": "3471010",
    "name": "GEDONGKIWO"
  },
  {
    "id": "3471010002",
    "kecamatan_id": "3471010",
    "name": "SURYODININGRATAN"
  },
  {
    "id": "3471010003",
    "kecamatan_id": "3471010",
    "name": "MANTRIJERON"
  },
  {
    "id": "3471020001",
    "kecamatan_id": "3471020",
    "name": "PATEHAN"
  },
  {
    "id": "3471020002",
    "kecamatan_id": "3471020",
    "name": "PANEMBAHAN"
  },
  {
    "id": "3471020003",
    "kecamatan_id": "3471020",
    "name": "KADIPATEN"
  },
  {
    "id": "3471030001",
    "kecamatan_id": "3471030",
    "name": "BRONTOKUSUMAN"
  },
  {
    "id": "3471030002",
    "kecamatan_id": "3471030",
    "name": "KEPARAKAN"
  },
  {
    "id": "3471030003",
    "kecamatan_id": "3471030",
    "name": "WIROGUNAN"
  },
  {
    "id": "3471040001",
    "kecamatan_id": "3471040",
    "name": "GIWANGAN"
  },
  {
    "id": "3471040002",
    "kecamatan_id": "3471040",
    "name": "SOROSUTAN"
  },
  {
    "id": "3471040003",
    "kecamatan_id": "3471040",
    "name": "PANDEYAN"
  },
  {
    "id": "3471040004",
    "kecamatan_id": "3471040",
    "name": "WARUNGBOTO"
  },
  {
    "id": "3471040005",
    "kecamatan_id": "3471040",
    "name": "TAHUNAN"
  },
  {
    "id": "3471040006",
    "kecamatan_id": "3471040",
    "name": "MUJA MUJU"
  },
  {
    "id": "3471040007",
    "kecamatan_id": "3471040",
    "name": "SEMAKI"
  },
  {
    "id": "3471050001",
    "kecamatan_id": "3471050",
    "name": "PRENGGAN"
  },
  {
    "id": "3471050002",
    "kecamatan_id": "3471050",
    "name": "PURBAYAN"
  },
  {
    "id": "3471050003",
    "kecamatan_id": "3471050",
    "name": "REJOWINANGUN"
  },
  {
    "id": "3471060001",
    "kecamatan_id": "3471060",
    "name": "BACIRO"
  },
  {
    "id": "3471060002",
    "kecamatan_id": "3471060",
    "name": "DEMANGAN"
  },
  {
    "id": "3471060003",
    "kecamatan_id": "3471060",
    "name": "KLITREN"
  },
  {
    "id": "3471060004",
    "kecamatan_id": "3471060",
    "name": "KOTABARU"
  },
  {
    "id": "3471060005",
    "kecamatan_id": "3471060",
    "name": "TERBAN"
  },
  {
    "id": "3471070001",
    "kecamatan_id": "3471070",
    "name": "SURYATMAJAN"
  },
  {
    "id": "3471070002",
    "kecamatan_id": "3471070",
    "name": "TEGAL PANGGUNG"
  },
  {
    "id": "3471070003",
    "kecamatan_id": "3471070",
    "name": "BAUSASRAN"
  },
  {
    "id": "3471080001",
    "kecamatan_id": "3471080",
    "name": "PURWO KINANTI"
  },
  {
    "id": "3471090001",
    "kecamatan_id": "3471090",
    "name": "PRAWIRODIRJAN"
  },
  {
    "id": "3471090002",
    "kecamatan_id": "3471090",
    "name": "NGUPASAN"
  },
  {
    "id": "3471100001",
    "kecamatan_id": "3471100",
    "name": "NOTOPRAJAN"
  },
  {
    "id": "3471100002",
    "kecamatan_id": "3471100",
    "name": "NGAMPILAN"
  },
  {
    "id": "3471110001",
    "kecamatan_id": "3471110",
    "name": "PATANGPULUHAN"
  },
  {
    "id": "3471110002",
    "kecamatan_id": "3471110",
    "name": "WIROBRAJAN"
  },
  {
    "id": "3471110003",
    "kecamatan_id": "3471110",
    "name": "PAKUNCEN"
  },
  {
    "id": "3471120001",
    "kecamatan_id": "3471120",
    "name": "PRINGGOKUSUMAN"
  },
  {
    "id": "3471120002",
    "kecamatan_id": "3471120",
    "name": "SOSROMENDURAN"
  },
  {
    "id": "3471130001",
    "kecamatan_id": "3471130",
    "name": "BUMIJO"
  },
  {
    "id": "3471130002",
    "kecamatan_id": "3471130",
    "name": "GOWONGAN"
  },
  {
    "id": "3471130003",
    "kecamatan_id": "3471130",
    "name": "COKRODININGRATAN"
  },
  {
    "id": "3471140001",
    "kecamatan_id": "3471140",
    "name": "TEGALREJO"
  },
  {
    "id": "3471140003",
    "kecamatan_id": "3471140",
    "name": "KRICAK"
  },
  {
    "id": "3471140004",
    "kecamatan_id": "3471140",
    "name": "KARANGWARU"
  }
];
  
  console.log('Seeding Kelurahan/Desa... (This might take a few seconds)');
  const chunkSize = 50;
  for (let i = 0; i < kelurahans.length; i += chunkSize) {
    const chunk = kelurahans.slice(i, i + chunkSize);
    await Promise.all(chunk.map(kel => 
      prisma.reg_kelurahan.upsert({
        where: { id: kel.id },
        update: { name: kel.name, kecamatan_id: kel.kecamatan_id },
        create: kel,
      })
    ));
  }

  console.log('Seeding regions complete.');
}

