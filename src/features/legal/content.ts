// Besedili politike zasebnosti in pogojev uporabe. Prikaže ju LegalScreen.
// Ob vsaki vsebinski spremembi popravi tudi LEGAL_DATE. Besedilo je pripravila ekipa in ni pravni nasvet.
// Ko se spremeni, katere podatke hranimo ali komu jih pošiljamo (npr. Expo push za potisna
// obvestila, OBV-3), dopolni razdelka "Katere podatke obdelujemo" in "Kdo podatke obdeluje".

export interface LegalSection {
  title: string;
  text?: string[]; // odstavki
  items?: string[]; // alineje pod odstavki
}

export interface LegalDocument {
  title: string;
  sections: LegalSection[];
}

export const LEGAL_DATE = '2026-12-24';

// Javni e-poštni naslov ekipe Klubko. Dokler ni določen (null), stran napoti samo na klub.
export const CONTACT_EMAIL: string | null = null;

const contactText = CONTACT_EMAIL ? [`Ekipi Klubko lahko pišete na ${CONTACT_EMAIL}.`] : [];

export const PRIVACY: LegalDocument = {
  title: 'Politika zasebnosti',
  sections: [
    {
      title: 'Na kratko',
      text: [
        'Klubko pomaga športnim klubom voditi ekipe, dogodke, prisotnost in članarine. Podatke uporabljamo samo za to. Ne prodajamo jih, ne prikazujemo oglasov in ne sledimo uporabnikom.',
      ],
    },
    {
      title: 'Kdo je odgovoren za podatke',
      text: [
        'Upravljavec podatkov o igralcih, starših in trenerjih je klub, ki mu pripadajo. Klub odloča, katere podatke vpiše in zakaj.',
        'Ekipa Klubko je obdelovalec: podatke hrani in prikazuje po navodilih kluba. Za podatke o vašem uporabniškem računu skrbi ekipa Klubko.',
      ],
    },
    {
      title: 'Katere podatke obdelujemo',
      items: [
        'Uporabniški račun: ime in priimek, e-pošta, geslo (shranjeno tako, da ga ne moremo prebrati), telefon, če je vpisan, in čas sprejema pogojev.',
        'Članstvo: klub, vloga v klubu in ekipe, ki jih vodite.',
        'Igralci, tudi mladoletni: ime in priimek, datum rojstva, številka dresa, ekipa, povezani starši in čas, ko je klub potrdil privolitev staršev.',
        'Dogodki: odgovor o udeležbi, razlog odsotnosti, prisotnost in opombe trenerja.',
        'Napredek: rezultati vaj in testov.',
        'Plačila: opis, znesek, rok in stanje računa. Podatkov o plačilnih karticah ne zbiramo.',
        'Obvestila, ki jih prejmete v aplikaciji.',
      ],
    },
    {
      title: 'Razlog odsotnosti',
      text: [
        'Razlog odsotnosti ni obvezen. Prosimo, da vanj ne vpisujete podrobnosti o zdravju otroka; zadošča na primer »odsoten«.',
      ],
    },
    {
      title: 'Zakaj in na kakšni podlagi',
      items: [
        'Podatke o računu potrebujemo, da vam omogočimo uporabo aplikacije po pogojih, ki ste jih sprejeli.',
        'Podatke o otrocih klub vpiše na podlagi privolitve staršev. Klub mora privolitev pridobiti, preden igralca doda.',
        'Podatke o računih klub potrebuje za vodenje članarin in svoje zakonske obveznosti.',
      ],
    },
    {
      title: 'Kdo podatke vidi',
      items: [
        'Starš vidi podatke svojih otrok, njihove dogodke ter kontakt vodstva kluba in trenerjev. Drugih staršev in otrok ne vidi.',
        'Trener vidi igralce in dogodke svojih ekip ter kontakte članov kluba.',
        'Vodstvo kluba vidi vse podatke svojega kluba.',
        'Skrbnik baze v ekipi Klubko ima do podatkov tehnični dostop, ki ga uporablja samo za vzdrževanje.',
      ],
    },
    {
      title: 'Kdo podatke obdeluje za nas',
      items: [
        'Supabase: prijava in baza podatkov. Podatki so shranjeni v Evropski uniji (Frankfurt, Nemčija).',
        'Vercel: gostovanje spletne strani. Ob obisku obdela tehnične podatke, na primer naslov IP. Podjetje ima sedež v ZDA.',
      ],
    },
    {
      title: 'Kako dolgo podatke hranimo',
      items: [
        'Uporabniški račun: dokler ga ne izbrišete.',
        'Podatki o igralcu, njegovih dogodkih, rezultatih in računih: dokler jih klub ne izbriše. Klub jih mora izbrisati, ko jih ne potrebuje več.',
        'Ob izbrisu igralca se izbrišejo tudi njegovi odgovori, prisotnost, rezultati in računi.',
      ],
    },
    {
      title: 'Izbris računa',
      text: [
        'Račun izbrišete v zavihku »Več« z gumbom »Izbriši račun«. Izbrišejo se vaš profil, članstva in povezave z otroki.',
        'Podatki o otroku ostanejo v klubu. Tudi vaši odgovori o udeležbi ostanejo, vendar niso več povezani z vašim računom. Za njihov izbris se obrnite na klub.',
        'Edini član vodstva mora pred izbrisom računa predati vodenje kluba.',
      ],
    },
    {
      title: 'Vaše pravice',
      text: ['Po Splošni uredbi o varstvu podatkov (GDPR) lahko zase in za svojega otroka zahtevate:'],
      items: [
        'vpogled v podatke in njihovo kopijo,',
        'popravek napačnih podatkov,',
        'izbris podatkov ali omejitev obdelave,',
        'prenos podatkov,',
        'preklic privolitve; preklic ne vpliva na obdelavo pred njim,',
        'ugovor obdelavi.',
      ],
    },
    {
      title: 'Kontakt in pritožba',
      text: [
        'Zahtevo pošljite vodstvu svojega kluba. Kontakt dobite v klubu ali pri trenerju.',
        ...contactText,
        'Če menite, da se podatki ne obdelujejo pravilno, se lahko pritožite pri Informacijskem pooblaščencu Republike Slovenije (www.ip-rs.si).',
      ],
    },
    {
      title: 'Shranjevanje v napravi',
      text: [
        'V brskalniku ali telefonu shranimo samo podatke, ki so nujni za delovanje: prijavo in izbrani klub. Piškotkov za oglaševanje ali analitiko ne uporabljamo.',
      ],
    },
  ],
};

export const TERMS: LegalDocument = {
  title: 'Pogoji uporabe',
  sections: [
    {
      title: 'O storitvi',
      text: [
        'Klubko je aplikacija za športne klube, trenerje in starše. Razvija jo ekipa študentov v okviru študijskega projekta. Uporaba je brezplačna.',
        'Z registracijo potrdite, da se strinjate s temi pogoji in da ste prebrali politiko zasebnosti.',
      ],
    },
    {
      title: 'Uporabniški račun',
      items: [
        'Račun je namenjen odraslim: vodstvu kluba, trenerjem in staršem oziroma skrbnikom.',
        'Vpišite resnične podatke in gesla ne delite z drugimi.',
        'Če sumite, da račun uporablja nekdo drug, takoj zamenjajte geslo in obvestite klub.',
      ],
    },
    {
      title: 'Obveznosti kluba',
      items: [
        'Preden klub vpiše podatke otroka, mora imeti privolitev njegovih staršev ali skrbnikov.',
        'Klub vpiše samo podatke, ki jih potrebuje, in jih izbriše, ko jih ne potrebuje več.',
        'Klub določi, kdo je trener in kateri starš je povezan s katerim otrokom.',
        'Kode za pridružitev klub posreduje samo osebam, ki so jim namenjene.',
      ],
    },
    {
      title: 'Primerna uporaba',
      text: ['V aplikaciji ni dovoljeno:'],
      items: [
        'objavljati žaljivih, lažnih ali nezakonitih vsebin,',
        'uporabljati podatkov drugih članov za namene, ki niso povezani s klubom,',
        'poskušati dostopati do podatkov, do katerih nimate pravice, ali motiti delovanja aplikacije.',
      ],
    },
    {
      title: 'Članarine in računi',
      text: [
        'Klubko prikazuje račune, ki jih vpiše klub, plačil pa ne izvaja. Za znesek, rok in plačilo se dogovorite s klubom.',
      ],
    },
    {
      title: 'Delovanje in odgovornost',
      text: [
        'Trudimo se, da aplikacija deluje zanesljivo, vendar neprekinjenega delovanja ne moremo zagotoviti. O nujnih spremembah naj klub starše obvesti tudi drugače.',
        'Za pravilnost vpisanih podatkov odgovarja tisti, ki jih je vpisal. Ti pogoji ne omejujejo pravic, ki jih imate po zakonu.',
      ],
    },
    {
      title: 'Prenehanje uporabe',
      text: [
        'Aplikacijo lahko kadarkoli prenehate uporabljati in račun izbrišete v zavihku »Več«. Račun, ki huje krši te pogoje, lahko onemogočimo.',
      ],
    },
    {
      title: 'Spremembe in kontakt',
      text: [
        'Ob spremembi pogojev objavimo novo besedilo in datum na tej strani. Za vprašanja se obrnite na vodstvo svojega kluba.',
        ...contactText,
        'Velja pravo Republike Slovenije.',
      ],
    },
  ],
};
