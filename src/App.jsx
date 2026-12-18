import { useEffect, useRef, useState } from "react";
import "./App.css";
import { getAuth } from "firebase/auth";
import Player from "@vimeo/player";
import { useNavigate } from "react-router-dom";
import { ref, push, set } from "firebase/database";
import { db } from "./firebase";
import slika1 from "./assets/clients/slika1.webp";
import slika2 from "./assets/clients/slika2.webp";
import slika3 from "./assets/clients/slika3.webp";
import slika4 from "./assets/clients/slika4.webp";
import slika5 from "./assets/clients/slika5.webp";
import slika6 from "./assets/clients/slika6.webp";
import slika7 from "./assets/clients/Slika7.webp";
import slika8 from "./assets/clients/slika8.webp";
import preposleImage from "./assets/prePosle.webp";
import poster from "./assets/IMG_0828.webp";
import { Analytics } from "@vercel/analytics/react";




import {
  FaBolt,
  FaShieldAlt,
  FaCheckCircle,
  FaChartLine,
  FaMoneyBillWave,
  FaFingerprint
} from "react-icons/fa";
// UBACI SVOJ LOGO OVDJE
import logo from "./assets/LOGO_FINAL.webp";

const phoneCountries = [
  { code: "AL", name: "Albanija", dial: "+355", flag: "🇦🇱" },
  { code: "AT", name: "Austrija", dial: "+43", flag: "🇦🇹" },
  { code: "BE", name: "Belgija", dial: "+32", flag: "🇧🇪" },
  { code: "BA", name: "Bosna i Hercegovina", dial: "+387", flag: "🇧🇦" },
  { code: "BG", name: "Bugarska", dial: "+359", flag: "🇧🇬" },
  { code: "ME", name: "Crna Gora", dial: "+382", flag: "🇲🇪" },
  { code: "CZ", name: "Češka", dial: "+420", flag: "🇨🇿" },
  { code: "DK", name: "Danska", dial: "+45", flag: "🇩🇰" },
  { code: "FI", name: "Finska", dial: "+358", flag: "🇫🇮" },
  { code: "FR", name: "Francuska", dial: "+33", flag: "🇫🇷" },
  { code: "DE", name: "Njemačka", dial: "+49", flag: "🇩🇪" },
  { code: "GR", name: "Grčka", dial: "+30", flag: "🇬🇷" },
  { code: "HR", name: "Hrvatska", dial: "+385", flag: "🇭🇷" },
  { code: "HU", name: "Mađarska", dial: "+36", flag: "🇭🇺" },
  { code: "IE", name: "Irska", dial: "+353", flag: "🇮🇪" },
  { code: "IT", name: "Italija", dial: "+39", flag: "🇮🇹" },
  { code: "LU", name: "Luksemburg", dial: "+352", flag: "🇱🇺" },
  { code: "MK", name: "Sjeverna Makedonija", dial: "+389", flag: "🇲🇰" },
  { code: "NL", name: "Nizozemska", dial: "+31", flag: "🇳🇱" },
  { code: "NO", name: "Norveška", dial: "+47", flag: "🇳🇴" },
  { code: "PL", name: "Poljska", dial: "+48", flag: "🇵🇱" },
  { code: "PT", name: "Portugal", dial: "+351", flag: "🇵🇹" },
  { code: "RO", name: "Rumunija", dial: "+40", flag: "🇷🇴" },
  { code: "RS", name: "Srbija", dial: "+381", flag: "🇷🇸" },
  { code: "SK", name: "Slovačka", dial: "+421", flag: "🇸🇰" },
  { code: "SI", name: "Slovenija", dial: "+386", flag: "🇸🇮" },
  { code: "ES", name: "Španija", dial: "+34", flag: "🇪🇸" },
  { code: "SE", name: "Švedska", dial: "+46", flag: "🇸🇪" },
  { code: "CH", name: "Švicarska", dial: "+41", flag: "🇨🇭" },
  { code: "TR", name: "Turska", dial: "+90", flag: "🇹🇷" },
  { code: "GB", name: "Ujedinjeno Kraljevstvo", dial: "+44", flag: "🇬🇧" },
  { code: "US", name: "Sjedinjene Američke Države", dial: "+1", flag: "🇺🇸" },
];

function CountryPicker({ phoneCountry, setPhoneCountry, isCountryMenuOpen, setIsCountryMenuOpen, phoneCountrySelectedManually }) {
  return (
              <div className="trial-country-picker">
                <button
                  type="button"
                  className="trial-country-trigger"
                  aria-label={phoneCountries.find((country) => country.code === phoneCountry)
                    ? `Država i pozivni broj: ${phoneCountries.find((country) => country.code === phoneCountry).name}`
                    : "Država nije prepoznata. Izaberite državu ručno."}
                  aria-expanded={isCountryMenuOpen}
                  onClick={() => setIsCountryMenuOpen((open) => !open)}
                >
                  {phoneCountry ? <>
                    <img
                      className="trial-country-flag"
                      src={`https://flagcdn.com/w40/${phoneCountry.toLowerCase()}.png`}
                      alt=""
                    />
                    <span>({phoneCountries.find((country) => country.code === phoneCountry)?.dial})</span>
                  </> : <span>Odaberi</span>}
                  <span className="trial-country-chevron">▾</span>
                </button>
                {isCountryMenuOpen && (
                  <div className="trial-country-menu" role="listbox" aria-label="Izaberi državu">
                    {phoneCountries.map((country) => (
                      <button
                        type="button"
                        role="option"
                        aria-selected={phoneCountry === country.code}
                        key={country.code}
                        onClick={() => {
                          phoneCountrySelectedManually.current = true;
                          setPhoneCountry(country.code);
                          setIsCountryMenuOpen(false);
                        }}
                      >
                        <img
                          className="trial-country-flag"
                          src={`https://flagcdn.com/w40/${country.code.toLowerCase()}.png`}
                          alt=""
                        />
                        <span>{country.name}</span>
                        <span>({country.dial})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
  );
}

function App() {
  const [activeSection, setActiveSection] = useState("pocetna");
const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);








  const [vimeoStarted, setVimeoStarted] = useState(false);
const iframeRef = useRef(null);

useEffect(() => {
  if (!iframeRef.current) return;

  const player = new Player(iframeRef.current);

  const handlePlay = () => {
  setTimeout(() => {
    setVimeoStarted(true);
  }, 150);
};

  player.on("play", handlePlay);

  return () => {
    player.off("play", handlePlay);
  };
}, []);

/* 
 
 Sekcija ima vise od linkova

const sections = [
  { id: "pocetna", label: "Početna" },
  { id: "problem", label: "Problem" },
  { id: "rjesenje", label: "Rješenje" },
  { id: "funkcije", label: "Funkcije" },
  { id: "pre/posle", label: "Pre/Posle" },
  { id: "kako-zapoceti", label: "Kako-započeti" },
  { id: "paketi", label: "Paketi" },
  { id: "klijenti", label: "Klijenti" },
  { id: "faq", label: "FAQ" },
  { id: "kontakt", label: "Kontakt" },
];
*/


const sections = [
  { id: "pocetna", label: "Početna" },
  { id: "rjesenje", label: "Rješenje" },
  { id: "paketi", label: "Paketi" },
  { id: "klijenti", label: "Klijenti" },
  { id: "faq", label: "FAQ" },
  { id: "kontakt", label: "Kontakt" },
];

  const navigate = useNavigate();



const auth = getAuth();

const [phone, setPhone] = useState("");
const [phoneCountry, setPhoneCountry] = useState(null);
const [isCountryMenuOpen, setIsCountryMenuOpen] = useState(false);
const phoneCountrySelectedManually = useRef(false);
const [info, setInfo] = useState("");
const [sent, setSent] = useState(false);
const [sent1, setSent1] = useState(false);

const [isTrialOpen, setIsTrialOpen] = useState(false);

useEffect(() => {
  const controller = new AbortController();
  fetch("https://ipapi.co/json/", { signal: controller.signal })
    .then((response) => response.ok ? response.json() : null)
    .then((location) => {
      if (!phoneCountrySelectedManually.current
        && location?.country_code
        && phoneCountries.some((country) => country.code === location.country_code)) {
        setPhoneCountry(location.country_code);
      }
    })
    .catch(() => {});
  return () => controller.abort();
}, []);



const [socialDialog, setSocialDialog] = useState(null);

const [openFaq, setOpenFaq] = useState(null);

const [toast, setToast] = useState(null);
const [toastType, setToastType] = useState("error");
const toastTimeoutRef = useRef(null);


const [activeTestimonial, setActiveTestimonial] = useState(0);
const testimonialTrackRef = useRef(null);

const scrollToSection = (id) => {
  const target = document.getElementById(id);

  if (!target) return;

  const start = window.scrollY;
  const end = target.getBoundingClientRect().top + window.scrollY;
  const distance = end - start;

  const duration = 800;
  let startTime = null;




 



  const animateScroll = (currentTime) => {
    if (!startTime) startTime = currentTime;

    const progress = Math.min(
      (currentTime - startTime) / duration,
      1
    );

    // Smooth ease-in-out
    const eased =
      progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

    window.scrollTo(
      0,
      start + distance * eased
    );

    if (progress < 1) {
      requestAnimationFrame(animateScroll);
    }
  };

  requestAnimationFrame(animateScroll);
};

 
 
 
const openTrialDialog = () => {
  setSent1(false);
  setIsTrialOpen(true);
  document.body.style.overflow = "hidden";

  window.history.pushState({ trialModal: true }, "");
};

const closeTrialDialog = (fromBack = false) => {
  setIsTrialOpen(false);
  setSent1(false);
  document.body.style.overflow = "";

  if (!fromBack && window.history.state?.trialModal) {
    window.history.back();
  }
};



const openSocialDialog = (platform) => {
  setSocialDialog(platform);
  document.body.style.overflow = "hidden";

  window.history.pushState({ socialModal: true }, "");
};

const closeSocialDialog = (fromBack = false) => {
  setSocialDialog(null);
  document.body.style.overflow = "";

  if (!fromBack && window.history.state?.socialModal) {
    window.history.back();
  }
};

const openSocialPage = () => {
  const url =
    socialDialog === "instagram"
      ? "https://www.instagram.com/vasrestoran/"
      : "https://www.facebook.com/profile.php?id=61594371663467";

  window.open(url, "_blank", "noopener,noreferrer");

  closeSocialDialog();
};





useEffect(() => {
  const handlePopState = () => {
    if (isTrialOpen) {
      closeTrialDialog(true);
      return;
    }

    if (socialDialog) {
      closeSocialDialog(true);
    }
  };

  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, [isTrialOpen, socialDialog]);




useEffect(() => {
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      closeTrialDialog();
    }
  };

  if (isTrialOpen) {
    document.addEventListener("keydown", handleKeyDown);
  }

  return () => {
    document.removeEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "";
  };
}, [isTrialOpen]);
 

const handlePanel = () => {
    const user = auth.currentUser;

    if (user) {
      navigate("/Prijave");
    } else {
      navigate("/Login");
    }
  };



const handleSubmit = async () => {
  if (!phone.trim()) {
    showToast("Unesite broj telefona.", "error");
    return;
  }

  if (phone.trim().replace(/\D/g, "").length < 4) {
    showToast("Unesite ispravan broj telefona.", "error");
    return;
  }

  try {
    const newRequestRef = push(ref(db, "PRIJAVE"));

    const selectedCountry = phoneCountries.find((country) => country.code === phoneCountry);
    const localNumber = phone.trim();
    if (!selectedCountry && !localNumber.startsWith("+")) {
      showToast("Izaberite državu i pozivni broj.", "error");
      return;
    }
    await set(newRequestRef, {
      phone: localNumber.startsWith("+") ? localNumber : `${selectedCountry.dial} ${localNumber}`,
      phoneCountry: selectedCountry?.code || "",
      info: info.trim(),
      timestamp: Date.now(),
    });

    if (window.fbq) {
      window.fbq("track", "Lead");
    }

    setPhone("");
    setInfo("");

    // Prikaži uspješnu poruku
    setSent(true);

    // Nakon 5 sekundi vrati formu
    setTimeout(() => {
      setSent(false);
    }, 5000);

  } catch (error) {
    console.error(error);

    showToast(
      "Došlo je do greške. Pokušajte ponovo.",
      "error"
    );
  }
};



const handleSubmit1 = async () => {
  if (!phone.trim()) {
    showToast("Unesite broj telefona.", "error");
    return;
  }

  if (phone.trim().replace(/\D/g, "").length < 4) {
    showToast("Unesite ispravan broj telefona.", "error");
    return;
  }

  try {
    const selectedCountry = phoneCountries.find((country) => country.code === phoneCountry);
    const localNumber = phone.trim();
    if (!selectedCountry && !localNumber.startsWith("+")) {
      showToast("Sačekajte prepoznavanje države ili je izaberite ručno.", "error");
      return;
    }
    const internationalNumber = localNumber.startsWith("+")
      ? localNumber
      : `${selectedCountry.dial} ${localNumber}`;
    const newRequestRef = push(ref(db, "PRIJAVE"));

    await set(newRequestRef, {
      phone: internationalNumber,
      phoneCountry: selectedCountry?.code || "",
      info: info.trim(),
      timestamp: Date.now(),
    });

    if (window.fbq) {
      window.fbq("track", "Lead");
    }

    setPhone("");
    setInfo("");

    // Prikaži success ekran u modalu
    setSent1(true);

  } catch (error) {
    console.error(error);

    showToast(
      "Došlo je do greške. Pokušajte ponovo.",
      "error"
    );
  }
};

const showToast = (message, type = "error") => {
  setToast(message);
  setToastType(type);

  if (toastTimeoutRef.current) {
    clearTimeout(toastTimeoutRef.current);
  }

  toastTimeoutRef.current = setTimeout(() => {
    setToast(null);
  }, 3000);
};


useEffect(() => {
  const track = testimonialTrackRef.current;

  if (!track) return;

  const updateActiveTestimonial = () => {
    const cards = track.querySelectorAll(".testimonial-card");

    if (!cards.length) return;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;

      const distance = Math.abs(cardCenter - trackCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveTestimonial(closestIndex);
  };

  track.addEventListener("scroll", updateActiveTestimonial, {
    passive: true,
  });

  window.addEventListener("resize", updateActiveTestimonial);

  updateActiveTestimonial();

  return () => {
    track.removeEventListener("scroll", updateActiveTestimonial);
    window.removeEventListener("resize", updateActiveTestimonial);
  };
}, []);
 
 
 
 
 
useEffect(() => {
  const handleScroll = () => {
    let currentSection = sections[0].id;

    for (const section of sections) {
      const element = document.getElementById(section.id);

      if (!element) continue;

      const rect = element.getBoundingClientRect();

      if (rect.top <= 120) {
        currentSection = section.id;
      }
    }

    // Ako smo na samom dnu stranice,
    // zadnja sekcija je aktivna
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 5;

    if (atBottom) {
      currentSection = sections[sections.length - 1].id;
    }

    setActiveSection(currentSection);
  };

  window.addEventListener("scroll", handleScroll, {
    passive: true,
  });

  handleScroll();

  return () => {
    window.removeEventListener("scroll", handleScroll);
  };
}, []);
 
 
 




const faqs = [
  {
    q: "Kome je aplikacija namijenjena?",
    a: "Aplikacija je namijenjena svim ugostiteljskim objektima koji žele da digitalizuju proces naručivanja hrane, unaprijede organizaciju rada i u svakom trenutku imaju uvid u promet i poslovne izvještaje."
  },

  {
    q: "Da li obučavate osoblje?",
    a: "Da. Nakon instalacije pružamo besplatnu kratku obuku kako bi konobari, kuhinja i administratori mogli da koriste sistem."
  },

  {
    q: "Na kojim jezicima je dostupna aplikacija?",
    a: "Aplikacija trenutno podržava Srpski, Engleski, Francuski i Njemački jezik."
  },

  {
    q: "Da li aplikacija radi bez interneta?",
    a: "Ne, aplikacija za sinhronizaciju podataka zahtijeva aktivnu internet konekciju kako bi sve funkcije radile ispravno i podaci bili ažurirani u realnom vremenu."
  },

  {
    q: "Da li aplikacija dobija redovne nadogradnje?",
    a: "Da. Aplikacija se kontinuirano unapređuje kroz nove funkcionalnosti, optimizacije i poboljšanja sistema, kako bi uvijek bila u skladu sa potrebama ugostiteljskog poslovanja."
  },

  {
    q: "Koliko traje instalacija?",
    a: "Instalacija se završava u kratkom roku i aplikacija je odmah spremna za korišćenje na vašim uređajima."
  },

  {
    q: "Da li mogu koristiti postojeći tablet ili telefon?",
    a: "Možete pristupiti i preko web verzije. Javite nam koje uređaje koristite pa ćemo provjeriti pristup i zajedno proći prvu narudžbu."
  },

  {
    q: "Da li je moguće prilagoditi aplikaciju mom restoranu?",
    a: "Da. Moguće je prilagoditi meni, kategorije, korisnička prava i dodatne funkcionalnosti prema vašim potrebama."
  },

  {
    q: "Da li aplikacija zamjenjuje fiskalnu kasu?",
    a: "Ne. Narudžba iz aplikacije stiže šanku ili kuhinji. Pri naplati artikle ručno unosite u fiskalnu kasu."
  },

  {
    q: "Ko unosi meni i koliko traje proba?",
    a: "Besplatno unosimo artikle i cijene sa fotografije menija i obučavamo ekipu. Početak probe dogovaramo s vama. Proba traje sedam dana bez obaveze nastavka."
  },

  {
    q: "Da li su podaci sigurni?",
    a: "Da. Podaci se čuvaju sigurno i pristup imaju samo ovlašteni korisnici prema dodijeljenim ovlaštenjima."
  },

  {
    q: "Koji su načini plaćanja?",
    a: "Mjesečna pretplata je 39 €, a godišnja 399 €. Plaćanje je bankovnim transferom. Nakon odluke dobićete uputstva za uplatu. Ako uplaćujete iz BiH, provjerite uslove sa svojom bankom."
  }
];














  return (
    <div className="app">

      {/* ================= NAVBAR ================= */}

    
<header className="navbar">
  <div className="navbar-inner">
    <a
      href="#pocetna"
      className="logo-link"
      onClick={() => setIsMobileMenuOpen(false)}
    >
      <img src={logo} alt="Vaš restoran" className="logo" />
    </a>
	
	<div className="mobile-brand-name">
  Vaš restoran
</div>
	

    {/* DESKTOP NAVIGACIJA */}
    <nav className="nav-links">
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection(section.id);
          }}
          className={
            activeSection === section.id
              ? "nav-link active"
              : "nav-link"
          }
        >
          {section.label}
        </a>
      ))}
    </nav>

    {/* HAMBURGER */}
    <button
      type="button"
      className={`mobile-menu-button ${
        isMobileMenuOpen ? "open" : ""
      }`}
      onClick={() => setIsMobileMenuOpen((prev) => !prev)}
      aria-label={isMobileMenuOpen ? "Zatvori meni" : "Otvori meni"}
      aria-expanded={isMobileMenuOpen}
      aria-controls="mobile-navigation"
    >
      <span></span>
      <span></span>
      <span></span>
    </button>
  </div>

  {/* MOBILNI MENI */}
  <div
    id="mobile-navigation"
    className={`mobile-menu ${
      isMobileMenuOpen ? "open" : ""
    }`}
  >
    <nav className="mobile-nav-links">
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          onClick={(e) => {
            e.preventDefault();
            scrollToSection(section.id);
            setIsMobileMenuOpen(false);
          }}
          className={
            activeSection === section.id
              ? "mobile-nav-link active"
              : "mobile-nav-link"
          }
        >
          {section.label}
        </a>
      ))}
    </nav>
  </div>
</header>











<div className="floating-socials">

  {/* Instagram */}
  <button
    type="button"
    className="floating-social-button"
    onClick={() => openSocialDialog("instagram")}
    aria-label="Instagram"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5a4.25 4.25 0 0 0 4.25 4.25h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5a4.25 4.25 0 0 0-4.25-4.25h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.25a1.125 1.125 0 1 1 0 2.25 1.125 1.125 0 0 1 0-2.25Z"
      />
    </svg>
  </button>

  {/* Facebook */}
  <button
    type="button"
    className="floating-social-button"
    onClick={() => openSocialDialog("facebook")}
    aria-label="Facebook"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M14 8h3V4h-3c-2.761 0-5 2.239-5 5v3H6v4h3v6h4v-6h3l1-4h-4V9c0-.552.448-1 1-1Z"
      />
    </svg>
  </button>

</div>

      {/* ================= HERO ================= */}
 
<section id="pocetna" className="hero">

  <div className="hero-video-container">

    <img
      className={`hero-video-poster ${
        vimeoStarted ? "poster-hidden" : ""
      }`}
      src={poster}
      alt=""
    />

    <iframe
      ref={iframeRef}
      className="hero-video"
      src="https://player.vimeo.com/video/1232658602?background=1&autoplay=1&loop=1&muted=1"
      title="Restaurant video"
      frameBorder="0"
      allow="autoplay; fullscreen"
      allowFullScreen
    ></iframe>

  </div>

  <div className="hero-overlay"></div>

  <div className="hero-content">

    <h1>
      <span>Narudžba ide na šank.</span>
      <span>Konobar do sljedećeg stola.</span>
    </h1>

    <p>
      Pošaljite fotografiju menija ili cjenovnika. Besplatno unosimo artikle i cijene, podešavamo aplikaciju i obučavamo vašu ekipu. Isprobajte je sedam dana u svom lokalu, bez obaveze nastavka.
    </p>

    <div className="hero-buttons">

      <button
        className="hero-button"
        onClick={openTrialDialog}
      >
        Dogovorite besplatnu prezentaciju
      </button>

    </div>

  </div>

  <div className="hero-bottom-text">
    VAŠ RESTORAN · SOFTVER ZA UGOSTITELJE
  </div>

</section>
	        {/* ================= PROBLEM ================= */}

      
<section id="problem" className="content-section">

  <div className="section-container">

    <span className="section-label">
      {/*Ovdje ide teekst "PROBLEM" */}
    </span>

    <h2>
      Kada je restoran pun, svaka greška skupo košta.
    </h2>

    <p>
      Pogrešno unešena porudžbina, loše naplaćen račun, haos u kuhinji a na sve to gosti koji ti broje svaki sekund čekanja.
       
    </p>
	
	<p>
      Vlasniku je važno da tokom smjene vidi šta je naručeno, šta je spremno i kakav je promet.
       
    </p>
	
	<p>
      Problem nije u tome što vaš tim ne radi dovoljno već u tome što sistem rada ne funkcioniše kako treba ili još gore, uopšte ne postoji.
    </p>

  </div>

</section>

	  
	  
	  

{/* ================= RJESENJE ================= */}
 
<section id="rjesenje" className="content-section solution-section">

  <div className="section-container">

    <span className="section-label">
      {/*Ovdje ide teekst "RJESENJE" */}
    </span>

    <h2>Od stola do šanka ili kuhinje</h2>
    <p className="saas-section-intro">Pogledajte tok jedne narudžbe na dva uređaja. Konobar je šalje sa stola, a ekipa na šanku ili u kuhinji odmah vidi šta treba pripremiti.</p>

 
	


    {/* =========================================
        RESTAURANT WORKFLOW
        ========================================= */}

    <div className="restaurant-flow">

      {/* STEP 01 */}
      <div className="flow-step">

        <div className="flow-video-wrap">

          <div className="flow-video">
           <iframe
  src="https://player.vimeo.com/video/1232456821?autoplay=1&muted=1&loop=1&background=1&autopause=0"
  title="Konobar unosi porudžbinu"
  allow="autoplay; fullscreen; picture-in-picture"
  allowFullScreen
/>
          </div>

        </div>

        <div className="flow-content">

          <span className="flow-label">
            KORAK 01
          </span>

          <h3>
            Konobar unosi porudžbinu
          </h3>

          <p>
            Konobar bira sto i artikle na telefonu ili tabletu i šalje narudžbu.
          </p>

        </div>

      </div>


      {/* ARROW */}
      <div className="flow-arrow" aria-hidden="true">
        <span>→</span>
      </div>


      {/* STEP 02 */}
      <div className="flow-step">

        <div className="flow-video-wrap">

          <div className="flow-video">
            <iframe
  src="https://player.vimeo.com/video/1232456752?autoplay=1&muted=1&loop=1&background=1&autopause=0"
  title="Kuhinja prima porudžbinu"
  allow="autoplay; fullscreen; picture-in-picture"
  allowFullScreen
/>
          </div>

        </div>

        <div className="flow-content">

          <span className="flow-label">
            KORAK 02
          </span>

          <h3>Šank ili kuhinja prima narudžbu</h3>

          <p>
            Narudžba se prikazuje ekipi na drugom uređaju čim je konobar pošalje.
          </p>

        </div>

      </div>


      {/* ARROW */}
      <div className="flow-arrow" aria-hidden="true">
        <span>→</span>
      </div>


      {/* STEP 03 */}
      <div className="flow-step">

        <div className="flow-video-wrap">

          <div className="flow-video">
         <iframe
  src="https://player.vimeo.com/video/1232469575?autoplay=1&muted=1&loop=1&background=1&autopause=0"
  title="Konobar dobija obavijest o spremnom jelu"
  allow="autoplay; fullscreen; picture-in-picture"
  allowFullScreen
/>
          </div>

        </div>

        <div className="flow-content">

          <span className="flow-label">
            KORAK 03
          </span>

          <h3>
            Jelo je spremno za serviranje
          </h3>

          <p>
            Konobar dobija notifikaciju i servira jelo.
          </p>

        </div>

      </div>


      {/* ARROW */}
      <div className="flow-arrow" aria-hidden="true">
        <span>→</span>
      </div>


      {/* STEP 04 */}
      <div className="flow-step flow-step-owner">

        <div className="flow-video-wrap">

          <div className="flow-video">
          <iframe
  src="https://player.vimeo.com/video/1232456781?autoplay=1&muted=1&loop=1&background=1&autopause=0"
  title="Vlasnik prati poslovanje"
  allow="autoplay; fullscreen; picture-in-picture"
  allowFullScreen
          />
          </div>

        </div>

        <div className="flow-content">

          <span className="flow-label">
            KORAK 04
          </span>

          <h3>
            Vlasnik prati statistiku 24/7
          </h3>

          <p>
            Vlasnik prati statistiku i poslovanje gdje god da se nalazi.
          </p>

        </div>

      </div>

    </div>


<button
  className="start-button"
  onClick={openTrialDialog}
>
  Dogovorite besplatnu prezentaciju
</button>

    <p>
      Vaš Restoran povezuje konobare, kuhinju i vlasnika u jednostavan tok rada, tako da se svaka narudžbina kreće kroz restoran bez nepotrebnog prepisivanja, traženja i gubljenja vremena.
    </p>

    <p>
      Vlasnik može provjeriti promet smjene i pregledati poslovanje na svom uređaju.
    </p>

    <p>
      Pri naplati artikle ručno unosite u fiskalnu kasu. Za rad aplikacije potrebna je internet veza.
    </p>



  </div>

</section>
      

 
      {/* ================= FUNKCIJE ================= */}

 <section id="funkcije" className="content-section funkcije-section">

  <div className="section-container funkcije-container">

    <span className="section-label">
      
    </span>

    <h2>
      Još uvijek se pitaš zašto nas biraju?
    </h2>

    <p className="funkcije-intro">
      Sve što je potrebno da restoran radi brže, jednostavnije i sa više kontrole.
    </p>

    <div className="funkcije-cards">

      {/* BRŽI RAD */}
      <div className="funkcija-card">

        <div className="funkcija-icon">
          <FaBolt />
        </div>

        <h3>
          BRŽI RAD
        </h3>

        <p>
          Brže primanje i obrada narudžbina, manje nepotrebnih koraka
          i manje čekanja između konobara i kuhinje.
        </p>

      </div>


      {/* MANJE GREŠAKA */}
      <div className="funkcija-card">

        <div className="funkcija-icon">
          <FaCheckCircle />
        </div>

        <h3>
          MANJE GREŠAKA
        </h3>

        <p>
          Svaka narudžbina se unosi jednom i prati kroz sistem,
          bez papira, prepisivanja i nepotrebnog ponavljanja.
        </p>

      </div>


      {/* POTPUNA KONTROLA */}
      <div className="funkcija-card">

        <div className="funkcija-icon">
          <FaChartLine />
        </div>

        <h3>
          POTPUNA KONTROLA
        </h3>

        <p>
          U svakom trenutku imate pregled narudžbina, računa, smena
          i poslovanja, čak i kada niste u lokalu.
        </p>

      </div>

    </div>

  </div>

</section>





{/* PRE/POSLE */}

<section id="pre/posle" className="content-section preposle-section">
  <div className="section-container preposle-container">

    <span className="section-label">
      {/* PRIJE / POSLIJE */}
    </span>

    <h2>
      Od papira do digitalnog poslovanja
    </h2>

    <p className="preposle-intro">
      Pogledajte kako izgleda svakodnevni rad restorana prije i nakon
      uvođenja našeg sistema.
    </p>

    <div className="preposle-image-wrapper">
      <img
        src={preposleImage}
        alt="Prikaz poslovanja restorana prije i nakon uvođenja sistema"
        className="preposle-image"
      />
    </div>

  </div>
</section>





{/* kako-zapoceti */}
<section id="kako-zapoceti" className="content-section onboarding-section">
  <div className="onboarding-inner">
    <header className="onboarding-header">
      <span className="onboarding-eyebrow">Kako početi</span>
      <h2>Kako izgleda prva smjena?</h2>
      <p>Od dogovora do prve narudžbe, uz besplatnu pripremu i obuku vaše ekipe.</p>
    </header>

    <div className="onboarding-grid">
      <article className="onboarding-card">
        <div className="onboarding-card-top">
          <span className="onboarding-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>
          </span>
          <span className="onboarding-index">1</span>
        </div>
        <h3>Ostavite broj telefona</h3>
        <p>Javljamo vam se i dogovaramo termin besplatne prezentacije. Ako meni još nije spreman, možemo početi s nekoliko primjera.</p>
      </article>

      <article className="onboarding-card">
        <div className="onboarding-card-top">
          <span className="onboarding-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
          </span>
          <span className="onboarding-index">2</span>
        </div>
        <h3>Mi pripremamo meni</h3>
        <p>Pošaljite fotografiju menija. Besplatno unosimo artikle i cijene, a postavke zatim provjeravamo zajedno s vama.</p>
      </article>

      <article className="onboarding-card">
        <div className="onboarding-card-top">
          <span className="onboarding-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7 5.5-5.5"/></svg>
          </span>
          <span className="onboarding-index">3</span>
        </div>
        <h3>Ekipa šalje prvu narudžbu</h3>
        <p>Prolazimo slanje narudžbe, prijem na šanku i pregled pazara. Nakon obuke dogovaramo početak sedmodnevne probe.</p>
      </article>
    </div>

    <div className="onboarding-action">
      <button type="button" className="onboarding-button" onClick={openTrialDialog}>
        Dogovorite besplatnu prezentaciju
        <span aria-hidden="true">→</span>
      </button>
      <p>Besplatna priprema i obuka · 7 dana probe</p>
    </div>
  </div>
</section>















 
 
{/* ================= PAKETI ================= */}

<section id="paketi" className="pricing-section">

  <div className="pricing-wrapper">

    <span className="pricing-label">
       
    </span>

    <h2>
      Jednostavni paketi
    </h2>

    <p className="pricing-intro">
      Odaberite paket koji odgovara načinu rada
      vašeg restorana.
    </p>

    <div className="pricing-cards">

      {/* 7 DANA */}

      <div
        className="pricing-card free"
        onClick={openTrialDialog}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            openTrialDialog();
          }
        }}
      >

        <h3>
          7 dana
        </h3>

        <p className="price">
          0€
        </p>

        <p className="desc">
          Uključeno: potpuni pristup svim funkcijama
          tokom 7 dana, bez obaveze plaćanja i mogućnost
          da isprobate sistem prije odabira paketa.
        </p>

      </div>


      {/* MJESEČNO */}

      <div
        className="pricing-card monthly"
        onClick={openTrialDialog}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            openTrialDialog();
          }
        }}
      >

        <h3>
          Mjesečno
        </h3>

        <p className="price">
          39 € <span>/ mjesec</span>
        </p>

        <p className="desc">
          Uključeno: potpuni pristup svim funkcijama,
          korištenje sistema bez ograničenja i podrška
          tokom korištenja usluge.
        </p>

      </div>


      {/* GODIŠNJE */}

      <div
        className="pricing-card yearly"
        onClick={openTrialDialog}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            openTrialDialog();
          }
        }}
      >

        <div className="recommendedBadge">
          PREPORUČENO
        </div>

        <h3>
          Godišnje
        </h3>

        <p className="price">
          399 € <span className="old-price">468 €</span>
        </p>

        <p className="desc">
          Uključeno: potpuni pristup svim funkcijama,
          korištenje sistema bez ograničenja i podrška
          tokom cijele godine. Uštedite 69 € u odnosu
          na mjesečnu pretplatu.
        </p>

      </div>

    </div>

  </div>

</section>
 





{/* ================= SOCIAL PROOF ================= */}

<section id="klijenti" className="content-section social-proof-section">
  <div className="section-container social-proof-container">

    <span className="section-label">
      {/* SOCIA PROOF */}
    </span>

    <h2>
      Ugostitelji koji su prešli na jednostavniji način rada.
    </h2>

    <p className="social-proof-description">
      Pogledajte restorane i ugostiteljske objekte koji koriste naš sistem
      za svakodnevno poslovanje.
    </p>


    {/* ================= LOGOI KLIJENATA ================= */}

<div className="clients-logos">

  <div className="clients-logos-track">

    {/* PRVI SET */}
    <div className="clients-logos-group">

      <div className="client-logo">
        <img src={slika1} alt="Klijent 1" />
      </div>

      <div className="client-logo">
        <img src={slika2} alt="Klijent 2" />
      </div>

      <div className="client-logo">
        <img src={slika3} alt="Klijent 3" />
      </div>

      <div className="client-logo">
        <img src={slika4} alt="Klijent 4" />
      </div>

      <div className="client-logo">
        <img src={slika5} alt="Klijent 5" />
      </div>

      <div className="client-logo">
        <img src={slika6} alt="Klijent 6" />
      </div>
	  
	   <div className="client-logo">
        <img src={slika7} alt="" />
      </div>
	  
	  <div className="client-logo">
        <img src={slika8} alt="" />
      </div>

    </div>


    {/* DRUGI IDENTIČAN SET */}
    <div className="clients-logos-group" aria-hidden="true">

      <div className="client-logo">
        <img src={slika1} alt="" />
      </div>

      <div className="client-logo">
        <img src={slika2} alt="" />
      </div>

      <div className="client-logo">
        <img src={slika3} alt="" />
      </div>

      <div className="client-logo">
        <img src={slika4} alt="" />
      </div>

      <div className="client-logo">
        <img src={slika5} alt="" />
      </div>

      <div className="client-logo">
        <img src={slika6} alt="" />
      </div>
	  
	   <div className="client-logo">
        <img src={slika7} alt="" />
      </div>
	  
	    <div className="client-logo">
        <img src={slika8} alt="" />
      </div>

    </div>

  </div>

</div>


    {/* ================= RECENZIJE ================= */}

    <div className="testimonial-slider">

      <button
        className="testimonial-arrow testimonial-arrow-left"
        aria-label="Prethodni utisak"
        onClick={() => {
          const cards =
            testimonialTrackRef.current?.querySelectorAll(
              ".testimonial-card"
            );

          if (!cards?.length) return;

          const nextIndex = Math.max(activeTestimonial - 1, 0);

          cards[nextIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
          });
        }}
      >
        ←
      </button>


      <div
        className="testimonial-track"
        ref={testimonialTrackRef}
      >

        {/* TESTIMONIJAL 1 */}
        <article className="testimonial-card">

          <div className="testimonial-stars">
            ★★★★★
          </div>



          <p className="testimonial-text">
            "Jednostavno za korišćenje i mnogo praktičnije od
            papirnih narudžbi."
          </p>

           

          <div className="testimonial-author">

            <div className="testimonial-avatar">
              A
            </div>

            <div>
              <strong>Marko</strong>
              <span>Vlasnik restorana</span>
            </div>

          </div>

        </article>


        {/* TESTIMONIJAL 2 */}
        <article className="testimonial-card">

          <div className="testimonial-stars">
            ★★★★★
          </div>

          <p className="testimonial-text">
            "Konobari sada sve unose direktno preko telefona,
            a kuhinja dobija narudžbu bez dodatnog dogovaranja."
          </p>

          <div className="testimonial-author">

            <div className="testimonial-avatar">
              N
            </div>

            <div>
              <strong>Nikola</strong>
              <span>Menadžer lokala</span>
            </div>

          </div>

        </article>


        {/* TESTIMONIJAL 3 */}
        <article className="testimonial-card">

          <div className="testimonial-stars">
            ★★★★★
          </div>

          <p className="testimonial-text">
            "Najviše nam znači što imamo bolji pregled narudžbi,
            smjena i prometa na jednom mjestu."
          </p>

          <div className="testimonial-author">

            <div className="testimonial-avatar">
              S
            </div>

            <div>
              <strong>Stefan</strong>
              <span>Vlasnik kafića</span>
            </div>

          </div>

        </article>


        {/* TESTIMONIJAL 4 */}
        <article className="testimonial-card">

          <div className="testimonial-stars">
            ★★★★★
          </div>

          <p className="testimonial-text">
            "Od kada koristimo sistem, narudžbe su mnogo preglednije
            i kuhinja odmah zna šta treba da pripremi."
          </p>

          <div className="testimonial-author">

            <div className="testimonial-avatar">
              M
            </div>

            <div>
              <strong>Miloš</strong>
              <span>Ugostitelj</span>
            </div>

          </div>

        </article>

      </div>


      <button
        className="testimonial-arrow testimonial-arrow-right"
        aria-label="Sljedeći utisak"
        onClick={() => {
          const cards =
            testimonialTrackRef.current?.querySelectorAll(
              ".testimonial-card"
            );

          if (!cards?.length) return;

          const nextIndex = Math.min(
            activeTestimonial + 1,
            cards.length - 1
          );

          cards[nextIndex]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
          });
        }}
      >
        →
      </button>

    </div>


    {/* ================= DONJA TRAKA ================= */}

    <div className="clients-bottom">
      <span></span>

      <p>
        ISKUSTVA UGOSTITELJA KOJI KORISTE NAŠ SISTEM
      </p>

      <span></span>
    </div>


    {/* DOTS */}

    <div className="testimonial-dots">

      {[0, 1, 2, 3].map((index) => (
        <button
          key={index}
          type="button"
          className={`testimonial-dot ${
            activeTestimonial === index ? "active" : ""
          }`}
          onClick={() => {
            const cards =
              testimonialTrackRef.current?.querySelectorAll(
                ".testimonial-card"
              );

            if (!cards?.[index]) return;

            cards[index].scrollIntoView({
              behavior: "smooth",
              block: "nearest",
              inline: "center",
            });
          }}
          aria-label={`Prikaži utisak ${index + 1}`}
        />
      ))}

    </div>

  </div>
</section>




      {/* ================= FAQ ================= */}
 
{/* FAQ */}
<section id="faq" className="faq-section">
  <div className="faq-container">

    <span className="faq-label">
      {/*Ovdje ide teekst "FAQ" */}
    </span>

    <h2>
      Često postavljena pitanja
    </h2>

    <p className="faq-intro">
      Sve što želite da znate o sistemu,
      načinu rada i korišćenju aplikacije.
    </p>

    <div className="faq-list">

      {faqs.map((item, index) => (
        <div
          key={index}
          className={`faq-item ${
            openFaq === index ? "active" : ""
          }`}
        >

          <div
            className="faq-question"
            onClick={() =>
              setOpenFaq(
                openFaq === index ? null : index
              )
            }
          >

            <span>
              {item.q}
            </span>

            <span className="faq-icon">
              {openFaq === index ? "−" : "+"}
            </span>

          </div>

          <div className="faq-answer">
            <p>
              {item.a}
            </p>
          </div>

        </div>
      ))}

    </div>

  </div>
</section>




	  



{/* ================= KONTAKT ================= */}

<section className="contact-section" id="kontakt">
  <div className="contact-container">

    <div className="contact-info">

      <h2>Imate pitanje?</h2>

      <p>
        Javite nam se ili ostavite podatke i saznajte kako vaš ugostiteljski objekat može biti bolje organizovan.
      </p>

      <div className="contact-details">

        <div className="contact-detail">
          <span>📞</span>
          <div>
            <small>Telefon</small>
            <strong>+382 68 274 764</strong>
          </div>
        </div>

        <div className="contact-detail">
          <span>📧</span>
          <div>
            <small>Email</small>
            <strong>Selmirmne@hotmail.com</strong>
          </div>
        </div>

        <div className="contact-detail">
          <span>📍</span>
          <div>
            <small>Lokacija</small>
            <strong>Plav, Montenegro</strong>
          </div>
        </div>

      </div>


 
 

{/* ================= DRUŠTVENE MREŽE ================= */}
<div className="contact-socials">

  <button
    type="button"
    aria-label="Instagram"
    className="instagram"
    onClick={() => openSocialDialog("instagram")}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5a4.25 4.25 0 0 0 4.25 4.25h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5a4.25 4.25 0 0 0-4.25-4.25h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.25a1.125 1.125 0 1 1 0 2.25 1.125 1.125 0 0 1 0-2.25Z" />
    </svg>
  </button>

  <button
    type="button"
    aria-label="Facebook"
    className="facebook"
    onClick={() => openSocialDialog("facebook")}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 8h3V4h-3c-2.761 0-5 2.239-5 5v3H6v4h3v6h4v-6h3l1-4h-4V9c0-.552.448-1 1-1Z" />
    </svg>
  </button>

</div>


      

    </div>


    {/* ================= DESNA STRANA - FORMA ================= */}

   <div className="contact-form-card">

  <div className="contact-form-heading">
    <h3>Dogovorite prikaz za svoj lokal</h3>
    <p className="saas-form-intro">Ostavite broj da dogovorimo termin. Fotografiju menija možete poslati naknadno. Priprema i obuka su besplatne.</p>
    
  </div>

   

      {!sent ? (

        <div className="contact-form">


          <div className="contact-field">
            <label>Broj telefona</label>

            <div className="trial-phone-field contact-phone-field">
              <CountryPicker
                phoneCountry={phoneCountry}
                setPhoneCountry={setPhoneCountry}
                isCountryMenuOpen={isCountryMenuOpen}
                setIsCountryMenuOpen={setIsCountryMenuOpen}
                phoneCountrySelectedManually={phoneCountrySelectedManually}
              />
              <input
                type="tel"
                placeholder="Broj telefona"
                value={phone}
                autoComplete="tel-national"
                inputMode="tel"
                onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ""))}
              />
            </div>
          </div>


          <div className="contact-field">
            <label>Naziv lokala (opciono)</label>

            <input
              type="text"
              placeholder="Ime vašeg restorana (nije obavezno)"
              value={info}
              autoComplete="off"
              onChange={(e) => setInfo(e.target.value)}
            />
          </div>


          <button
            className="contact-submit"
            onClick={handleSubmit}
          >
            Želim prikaz
          </button>


          <small className="contact-security">
            🔒 Vaši podaci su sigurni i koriste se samo za kontakt.
          </small>

        </div>

      ) : (

        <div className="contact-success">

          <div className="check">✓</div>

          <b>Prijava uspješna</b>

          <p>
            Kontaktiraćemo vas uskoro
          </p>

        </div>

      )}

    </div>

  </div>
</section>


 

	  
	  
	  {/* TOAST */}
 {toast && (
  <div className="notification">
    <div className="notification-icon">
      {toastType === "success" ? "✓" : "!"}
    </div>

    <div className="notification-content">
      <div className="notification-title">
        {toastType === "success" ? "Uspješno" : "Provjerite podatke"}
      </div>

      <div className="notification-message">
        {toast}
      </div>
    </div>

    <button
      className="notification-close"
      onClick={() => setToast(null)}
      aria-label="Zatvori"
    >
      ×
    </button>
  </div>
)}






{/* ================= SOCIAL DIALOG ================= */}

{socialDialog && (
  <div
    className="social-modal-overlay"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) {
        closeSocialDialog();
      }
    }}
  >
    <div className="social-modal">

      <button
        className="social-modal-close"
        onClick={() => closeSocialDialog()}
        aria-label="Zatvori"
      >
        ×
      </button>

    <div
  className={`social-modal-icon ${
    socialDialog === "instagram" ? "instagram" : "facebook"
  }`}
>
        {socialDialog === "instagram" ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5a4.25 4.25 0 0 0 4.25 4.25h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5a4.25 4.25 0 0 0-4.25-4.25h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.25-2.25a1.125 1.125 0 1 1 0 2.25 1.125 1.125 0 0 1 0-2.25Z"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M14 8h3V4h-3c-2.761 0-5 2.239-5 5v3H6v4h3v6h4v-6h3l1-4h-4V9c0-.552.448-1 1-1Z"
            />
          </svg>
        )}
      </div>

      <h2>
        Otvoriti{" "}
        {socialDialog === "instagram"
          ? "Instagram"
          : "Facebook"}?
      </h2>

      <p>
        Bićete preusmjereni na naš{" "}
        {socialDialog === "instagram"
          ? "Instagram"
          : "Facebook"} profil.
      </p>

      <div className="social-modal-actions">

        <button
          type="button"
          className="social-modal-cancel"
          onClick={() => closeSocialDialog()}
        >
          Ostani na sajtu
        </button>

        <button
          type="button"
          className="social-modal-confirm"
          onClick={openSocialPage}
        >
          Otvori
        </button>

      </div>

    </div>
  </div>
)}








	  {/* ================= TRIAL DIALOG ================= */}

{isTrialOpen && (
  <div
    className="trial-modal-overlay"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) {
        closeTrialDialog();
      }
    }}
  >

    <div className="trial-modal">

      {/* CLOSE */}

      <button
        className="trial-modal-close"
        onClick={closeTrialDialog}
        aria-label="Zatvori"
      >
        ×
      </button>


     {!sent1 ? (
        <>

          <div className="trial-modal-top">

            <div className="trial-modal-badge">
              BESPLATNA PREZENTACIJA
            </div>

            <h2>
              Dogovorite besplatnu prezentaciju
            </h2>

            <p>
              Ostavite broj telefona da dogovorimo termin. Fotografiju menija možete poslati naknadno, a unos i obuka su besplatni.
            </p>

          </div>


          <div className="trial-modal-benefits">

            <div>
              <span>✓</span>
              Potpuni pristup sistemu
            </div>

            <div>
              <span>✓</span>
              Besplatna kratka obuka
            </div>

            <div>
              <span>✓</span>
              Bez obaveze nakon probnog perioda
            </div>

          </div>


          <div className="trial-form">

            <label>
              Broj telefona
            </label>

            <div className="trial-phone-field">
              <CountryPicker
                phoneCountry={phoneCountry}
                setPhoneCountry={setPhoneCountry}
                isCountryMenuOpen={isCountryMenuOpen}
                setIsCountryMenuOpen={setIsCountryMenuOpen}
                phoneCountrySelectedManually={phoneCountrySelectedManually}
              />
              <input
                type="tel"
                placeholder="Broj telefona"
                value={phone}
                autoComplete="tel-national"
                inputMode="tel"
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d+]/g, "");
                  setPhone(value);
                }}
              />
            </div>


            <label>
              Naziv lokala (opciono)
              
            </label>

            <input
              type="text"
              placeholder="Npr. Restoran Aurora (nije obavezno)"
              value={info}
              autoComplete="off"
              onChange={(e) => setInfo(e.target.value)}
            />


         <button
  className="trial-submit"
  onClick={handleSubmit1}
>
  Želim prikaz
</button>

          </div>


          <div className="trial-modal-note">
            Vaši podaci se koriste samo za kontakt
            i dogovor oko početka testiranja.
          </div>

        </>
      ) : (

  
  
<div className="trial-success trial-success--animated" role="status" aria-live="polite">

  <div className="trial-success-icon">
    ✓
  </div>

  <h2>
    Prijava je uspješna!
  </h2>

  <p>
    Hvala vam na prijavi. Javićemo vam se da dogovorimo prezentaciju, pripremu menija i početak sedmodnevne probe.
  </p>

<a
  href="https://github.com/selmirmne-tech/restoranAplikacija/raw/main/VasRestoran.apk"
  className="trial-download-button"
  download="RESTORAN.apk"
>
  <span className="download-icon">
    <svg viewBox="0 0 24 24" width="23" height="23"
         fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <path d="M7 10l5 5 5-5"/>
      <path d="M12 15V3"/>
    </svg>
  </span>
  <span>Preuzmi Android aplikaciju</span>
</a>


<a
  href="https://test.vasrestoran.com/"
  className="trial-download-button"
  target="_blank"
  rel="noopener noreferrer"
>
  <span className="download-icon">
    <svg
      viewBox="0 0 24 24"
      width="23"
      height="23"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15 15 0 0 1 0 20" />
      <path d="M12 2a15 15 0 0 0 0 20" />
    </svg>
  </span>

  <span>Web verzija / iOS uređaji</span>
</a>




  <p>Pristup aplikaciji možete otvoriti kada s našim timom dogovorite početak probe.</p>

</div>

  




      )}

    </div>

  </div>
  
  
)}


  <button
  type="button"
  className="panelBtn"
  onClick={handlePanel}
>
  📊 Panel
</button>



<Analytics />


    </div>



 

	
  );
}

export default App;
