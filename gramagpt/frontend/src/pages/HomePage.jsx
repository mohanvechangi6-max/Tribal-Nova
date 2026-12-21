import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CloudSun,
  ExternalLink,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Leaf,
  MapPin,
  MapPinned,
  Menu,
  PhoneCall,
  Search,
  Sparkles,
  Users,
  Wheat,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import AlluriBanner from "../components/home/AlluriBanner";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { publicService } from "../services/publicService";
import { getApiErrorMessage } from "../utils/apiError";
import "leaflet/dist/leaflet.css";

const paderuReferenceCenter = [18.0791533, 82.6632234];
const referenceMandals = [
  "Ananthagiri",
  "Araku Valley",
  "Chinthapalli",
  "Dumbriguda",
  "G. Madugula",
  "Gudem Kotha Veedhi",
  "Hukumpeta",
  "Koyyuru",
  "Munchingi Puttu",
  "Paderu",
  "Peda Bayalu",
];

const mapIcon = L.divIcon({
  className: "gramagpt-map-marker",
  html: '<span style="display:block;width:18px;height:18px;border:3px solid white;border-radius:9999px;background:#10b981;box-shadow:0 2px 12px #062b4580"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const liveLocationIcon = L.divIcon({
  className: "gramagpt-live-location-marker",
  html: '<span style="display:block;width:22px;height:22px;border:3px solid white;border-radius:9999px;background:#ef4444;box-shadow:0 0 0 6px #ef444455,0 2px 12px #062b4580"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

// Service card photos: Wikimedia Commons, credited below the cards as their licenses require.
const servicePhotoCredits = [
  { key: "health", author: "Kavali Chandrakanth KCK", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Front_View_of_Primary_Health_Centre_Addakal_Mahabubnagar_Telanagana_India.jpg" },
  { key: "education", author: "Wise Droid", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Activity-based_Learning.jpg" },
  { key: "jobs", author: "Gavaskar.tk", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Self_help_group_selling_goods.JPG" },
  { key: "schemes", author: "Bhargav Vajinepali", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:GOVERNMENT_RATION_SHOP_WYRA.jpg" },
  { key: "agriculture", author: "Yann", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Ploughing_paddy_field_with_oxen,_Umaria_district,_MP,_India.jpg" },
  { key: "community", author: "Ganesh Dhamodkar", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Self_Help_Group.jpg" },
  { key: "map", author: "Pratishkhedekar", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Araku_Valley_from_Galikonda_View_Point_01.jpg" },
  { key: "emergency", author: "YVSREDDY", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Health_for_All_Ambulance_AP.jpg" },
];

const services = [
  { title: "healthServiceTitle", photo: "health", description: "healthServiceDescription", icon: HeartPulse, to: "/health", color: "from-rose-100 via-rose-50 to-white", border: "border-rose-200", iconColor: "text-rose-600", actionColor: "text-rose-700" },
  { title: "educationServiceTitle", photo: "education", description: "educationServiceDescription", icon: GraduationCap, to: "/education", color: "from-sky-100 via-sky-50 to-white", border: "border-sky-200", iconColor: "text-sky-700", actionColor: "text-sky-800" },
  { title: "jobsServiceTitle", photo: "jobs", description: "jobsServiceDescription", icon: BriefcaseBusiness, to: "/services", color: "from-amber-100 via-amber-50 to-white", border: "border-amber-200", iconColor: "text-amber-700", actionColor: "text-amber-800" },
  { title: "schemesServiceTitle", photo: "schemes", description: "schemesServiceDescription", icon: HandHeart, to: "/schemes", color: "from-emerald-100 via-emerald-50 to-white", border: "border-emerald-200", iconColor: "text-brand-forest", actionColor: "text-emerald-800" },
  { title: "agricultureServiceTitle", photo: "agriculture", description: "agricultureServiceDescription", icon: Wheat, to: "/agriculture", color: "from-lime-100 via-lime-50 to-white", border: "border-lime-200", iconColor: "text-lime-700", actionColor: "text-lime-800" },
  { title: "communityServiceTitle", photo: "community", description: "communityServiceDescription", icon: Users, to: "/services", color: "from-cyan-100 via-cyan-50 to-white", border: "border-cyan-200", iconColor: "text-cyan-700", actionColor: "text-cyan-800" },
  { title: "mapServiceTitle", photo: "map", description: "mapServiceDescription", icon: MapPinned, to: "#mandals", color: "from-blue-100 via-blue-50 to-white", border: "border-blue-200", iconColor: "text-blue-700", actionColor: "text-blue-800" },
  { title: "emergencyServiceTitle", photo: "emergency", description: "emergencyServiceDescription", icon: PhoneCall, to: "/emergency", color: "from-orange-100 via-orange-50 to-white", border: "border-orange-200", iconColor: "text-orange-700", actionColor: "text-orange-800" },
];

const navItems = [
  { key: "navHome", href: "#home" },
  { key: "navDistrict", href: "#district" },
  { key: "navMandals", href: "#mandals" },
  { key: "navSchemes", href: "/schemes", protected: true },
  { key: "navServices", href: "#services" },
  { key: "navDevelopment", href: "#updates" },
  { key: "navHelp", href: "#help" },
];

function isValidCoordinates(village) {
  return Number.isFinite(village.latitude) && Number.isFinite(village.longitude);
}

function isValidLiveLocation(location) {
  return Boolean(
    location &&
      typeof location.id === "string" &&
      typeof location.name === "string" &&
      ["field_staff", "village_vehicle"].includes(location.deviceType) &&
      Number.isFinite(location.latitude) &&
      Number.isFinite(location.longitude),
  );
}

function LiveLocationMapCenter({ center, locations }) {
  const map = useMap();
  const centeredOnLiveLocation = useRef(false);

  useEffect(() => {
    if (!center) return;
    map.setView(center, 8, { animate: false });
    centeredOnLiveLocation.current = false;
  }, [center, map]);

  useEffect(() => {
    if (center) return;
    if (!locations.length) {
      centeredOnLiveLocation.current = false;
      return;
    }
    if (centeredOnLiveLocation.current) return;
    const firstLocation = locations[0];
    map.setView([firstLocation.latitude, firstLocation.longitude], 8, { animate: false });
    centeredOnLiveLocation.current = true;
  }, [center, locations, map]);

  return null;
}

function SectionHeading({ eyebrow, title, description, light = false }) {
  return (
    <div className={`mx-auto mb-9 max-w-2xl text-center ${light ? "text-white" : ""}`}>
      <p className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] ${
        light ? "bg-white/10 text-emerald-100" : "bg-brand-mint text-brand-forest"
      }`}>
        <Sparkles size={14} aria-hidden="true" /> {eyebrow}
      </p>
      <h2 className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${light ? "text-white" : "text-brand-navy"}`}>
        {title}
      </h2>
      {description && <p className={`mt-3 text-base leading-7 ${light ? "text-blue-100" : "text-slate-600"}`}>{description}</p>}
    </div>
  );
}

function AnimatedCounter({ value }) {
  const reduceMotion = useReducedMotion();
  const [count, setCount] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!Number.isFinite(value)) return undefined;
    if (reduceMotion) {
      setCount(value);
      return undefined;
    }

    let startTime;
    let frameId;
    const update = (timestamp) => {
      if (startTime === undefined) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 650, 1);
      setCount(Math.round(value * progress));
      if (progress < 1) frameId = window.requestAnimationFrame(update);
    };
    frameId = window.requestAnimationFrame(update);
    return () => window.cancelAnimationFrame(frameId);
  }, [reduceMotion, value]);

  return <>{Number.isFinite(value) ? count : "—"}</>;
}

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const { socket, connected: socketConnected } = useSocket();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [homeData, setHomeData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [villageSearch, setVillageSearch] = useState("");
  const [selectedMandal, setSelectedMandal] = useState("all");
  const [selectedVillageId, setSelectedVillageId] = useState("");
  const [facilities, setFacilities] = useState([]);
  const [facilityLoading, setFacilityLoading] = useState(false);
  const [facilityError, setFacilityError] = useState("");
  const [weatherResult, setWeatherResult] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [liveLocations, setLiveLocations] = useState([]);
  const [isLocationStarting, setIsLocationStarting] = useState(false);
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const [locationDeviceType, setLocationDeviceType] = useState("field_staff");
  const [vehicleLabel, setVehicleLabel] = useState("");
  const [locationError, setLocationError] = useState("");
  const locationWatchIdRef = useRef(null);
  const locationHeartbeatRef = useRef(null);
  const latestLocationRef = useRef(null);
  const lastLocationSentAtRef = useRef(0);

  const locale = ["te", "en", "hi"].includes(i18n.resolvedLanguage) ? i18n.resolvedLanguage : "te";
  const canShareLocation = user?.roles?.some((role) =>
    ["Village Secretary", "Village Admin", "District Admin"].includes(role),
  );
  const villages = homeData?.villages || [];
  const mappableVillages = useMemo(() => villages.filter(isValidCoordinates), [villages]);
  const selectedVillage = villages.find((village) => village.id === selectedVillageId) || null;
  const mapCenter = useMemo(() => {
    if (!mappableVillages.length) return null;
    const latitude = mappableVillages.reduce((total, village) => total + village.latitude, 0) / mappableVillages.length;
    const longitude = mappableVillages.reduce((total, village) => total + village.longitude, 0) / mappableVillages.length;
    return [latitude, longitude];
  }, [mappableVillages]);
  const mapDisplayCenter = mapCenter || paderuReferenceCenter;

  const mandalOptions = useMemo(() => {
    const actualNames = villages.map((village) => village.mandal).filter(Boolean);
    return [...new Set([...referenceMandals, ...actualNames])];
  }, [villages]);

  const filteredVillages = useMemo(() => {
    const query = villageSearch.trim().toLocaleLowerCase();
    return villages.filter((village) => {
      const matchesMandal = selectedMandal === "all" ||
        village.mandal.toLocaleLowerCase() === selectedMandal.toLocaleLowerCase();
      const matchesSearch = !query ||
        village.name.toLocaleLowerCase().includes(query) ||
        village.mandal.toLocaleLowerCase().includes(query);
      return matchesMandal && matchesSearch;
    });
  }, [selectedMandal, villageSearch, villages]);

  const visibleMappedVillages = filteredVillages.filter(isValidCoordinates);
  const stats = homeData?.statistics || {};
  const motionInitial = reduceMotion ? false : { opacity: 0, y: 22 };
  const motionVisible = { opacity: 1, y: 0 };

  const stopLocationSharing = useCallback(() => {
    if (locationWatchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(locationWatchIdRef.current);
      locationWatchIdRef.current = null;
    }
    if (locationHeartbeatRef.current !== null) {
      window.clearInterval(locationHeartbeatRef.current);
      locationHeartbeatRef.current = null;
    }
    latestLocationRef.current = null;
    lastLocationSentAtRef.current = 0;
    setIsLocationStarting(false);
    setIsLocationSharing(false);
    if (socket?.connected) socket.emit("location:stop");
  }, [socket]);

  const publishLiveLocation = useCallback((location, force = false) => {
    if (!socket?.connected) return;
    const now = Date.now();
    if (!force && now - lastLocationSentAtRef.current < 5000) return;
    lastLocationSentAtRef.current = now;
    socket.emit("location:share", location, (result) => {
      if (result?.success) {
        setIsLocationStarting(false);
        setIsLocationSharing(true);
        return;
      }
      if (result?.code === "rate_limited") return;
      setLocationError(t("homePage.liveShareFailed"));
      stopLocationSharing();
    });
  }, [socket, stopLocationSharing, t]);

  const startLocationSharing = useCallback(() => {
    if (!canShareLocation) {
      setLocationError(t("homePage.liveShareStaffOnly"));
      return;
    }
    if (!socketConnected || !socket?.connected) {
      setLocationError(t("homePage.liveConnectionUnavailable"));
      return;
    }
    if (!navigator.geolocation) {
      setLocationError(t("homePage.liveGeolocationUnsupported"));
      return;
    }
    if (locationDeviceType === "village_vehicle" && !vehicleLabel.trim()) {
      setLocationError(t("homePage.liveVehicleLabelRequired"));
      return;
    }

    setLocationError("");
    setIsLocationStarting(true);
    lastLocationSentAtRef.current = 0;
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          deviceType: locationDeviceType,
          label: locationDeviceType === "village_vehicle" ? vehicleLabel.trim() : "",
        };
        latestLocationRef.current = location;
        publishLiveLocation(location);
      },
      (error) => {
        setLocationError(t(
          error.code === 1
            ? "homePage.livePermissionDenied"
            : "homePage.livePositionUnavailable",
        ));
        stopLocationSharing();
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );
    locationWatchIdRef.current = watchId;
    locationHeartbeatRef.current = window.setInterval(() => {
      if (latestLocationRef.current) publishLiveLocation(latestLocationRef.current, true);
    }, 10000);
    setIsLocationSharing(true);
  }, [
    canShareLocation,
    locationDeviceType,
    publishLiveLocation,
    socket,
    socketConnected,
    stopLocationSharing,
    t,
    vehicleLabel,
  ]);

  useEffect(() => {
    if (!isAuthenticated || !canShareLocation) stopLocationSharing();
  }, [canShareLocation, isAuthenticated, stopLocationSharing]);

  useEffect(() => {
    if (!isAuthenticated || !socket || !socketConnected) {
      setLiveLocations([]);
      return undefined;
    }

    const handleSnapshot = (payload) => {
      const locations = Array.isArray(payload?.locations)
        ? payload.locations.filter(isValidLiveLocation)
        : [];
      setLiveLocations(locations);
    };
    const handleLocationUpdate = (location) => {
      if (!isValidLiveLocation(location)) return;
      setLiveLocations((current) => [
        ...current.filter((item) => item.id !== location.id),
        location,
      ]);
    };
    const handleLocationStopped = (payload) => {
      const id = payload?.id;
      if (typeof id !== "string") return;
      setLiveLocations((current) => current.filter((item) => item.id !== id));
    };

    socket.on("location:snapshot", handleSnapshot);
    socket.on("location:update", handleLocationUpdate);
    socket.on("location:stopped", handleLocationStopped);
    socket.emit("location:subscribe", (result) => {
      if (result && !result.success) setLocationError(t("homePage.liveConnectionUnavailable"));
    });
    if (isLocationSharing && latestLocationRef.current) {
      publishLiveLocation(latestLocationRef.current, true);
    }

    return () => {
      socket.off("location:snapshot", handleSnapshot);
      socket.off("location:update", handleLocationUpdate);
      socket.off("location:stopped", handleLocationStopped);
      socket.emit("location:unsubscribe");
    };
  }, [isAuthenticated, isLocationSharing, publishLiveLocation, socket, socketConnected, t]);

  useEffect(() => () => {
    if (locationWatchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(locationWatchIdRef.current);
    }
    if (locationHeartbeatRef.current !== null) {
      window.clearInterval(locationHeartbeatRef.current);
    }
    if (socket?.connected) socket.emit("location:stop");
  }, [socket]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
      if (current) setActiveSection(current.target.id);
    }, { rootMargin: "-18% 0px -68% 0px", threshold: [0, 0.2, 0.5] });
    navItems
      .filter((item) => !item.protected)
      .map((item) => document.querySelector(item.href))
      .filter(Boolean)
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    publicService.getHome()
      .then((data) => {
        if (!active) return;
        setHomeData(data);
        const firstVillage = data.villages.find(isValidCoordinates) || data.villages[0];
        if (firstVillage) setSelectedVillageId(firstVillage.id);
      })
      .catch((error) => {
        if (active) setLoadError(getApiErrorMessage(error, t("homePage.loadError")));
      });
    return () => { active = false; };
  }, [t]);

  useEffect(() => {
    if (!selectedVillageId) return undefined;
    let active = true;
    setWeatherLoading(true);
    publicService.getVillageWeather(selectedVillageId)
      .then((result) => {
        if (active) setWeatherResult(result);
      })
      .catch(() => {
        if (active) setWeatherResult({ weather: null, unavailableReason: t("homePage.weatherUnavailable") });
      })
      .finally(() => {
        if (active) setWeatherLoading(false);
      });
    return () => { active = false; };
  }, [selectedVillageId, t]);

  useEffect(() => {
    if (!selectedVillageId) {
      setFacilities([]);
      return undefined;
    }
    let active = true;
    setFacilityLoading(true);
    setFacilityError("");
    publicService.getVillageFacilities(selectedVillageId)
      .then((result) => {
        if (active) setFacilities(result);
      })
      .catch((error) => {
        if (active) setFacilityError(getApiErrorMessage(error, t("homePage.facilityError")));
      })
      .finally(() => {
        if (active) setFacilityLoading(false);
      });
    return () => { active = false; };
  }, [selectedVillageId, t]);

  const navigateToItem = (item) => {
    setMenuOpen(false);
    if (item.protected && !isAuthenticated) {
      navigate("/login", { state: { from: { pathname: item.href } } });
      return;
    }
    scrollTo(item.href);
  };

  const scrollTo = (href) => {
    setMenuOpen(false);
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }
    navigate(href);
  };

  const announcementDate = (date) => {
    const value = new Date(date);
    return Number.isNaN(value.getTime())
      ? ""
      : new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(value);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-gradient-to-r from-brand-navy via-[#07523e] to-brand-forest text-white shadow-lg shadow-brand-navy/10">
        <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#home" onClick={(event) => { event.preventDefault(); scrollTo("#home"); }} className="flex min-h-12 items-center gap-3 rounded-xl">
            <img src="/images/home/tribalnova-logo.webp" alt="" width="48" height="48" className="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/40 shadow-lg shadow-black/20" />
            <span className="leading-tight">
              <span className="block text-base font-extrabold sm:text-lg">Alluri TribalNova</span>
              <span className="block text-xs text-emerald-100">మన అల్లూరి</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 xl:flex" aria-label={t("homePage.navigation")}>
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateToItem(item)}
                aria-current={activeSection === item.href.slice(1) ? "location" : undefined}
                className={`group relative min-h-11 rounded-xl px-3 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white focus-visible:ring-white after:absolute after:bottom-1 after:left-3 after:h-0.5 after:rounded-full after:bg-brand-gold after:transition-all after:duration-200 after:content-[''] ${
                  activeSection === item.href.slice(1) ? "after:w-[calc(100%-24px)]" : "after:w-0 hover:after:w-[calc(100%-24px)]"
                }`}
              >
                {t(`homePage.${item.key}`)}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher />
            {!isAuthenticated && (
              <Link
                to="/register"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087a4b] px-4 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 transition hover:bg-[#06663f]"
              >
                {t("homePage.registration")}
              </Link>
            )}
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-emerald to-brand-forest px-4 text-sm font-bold text-white shadow-lg shadow-emerald-950/20 transition hover:brightness-110"
            >
              {isAuthenticated ? t("homePage.dashboard") : t("homePage.login")}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            className="grid h-12 w-12 place-items-center rounded-xl border border-white/20 text-white hover:bg-white/10 xl:hidden"
            aria-label={menuOpen ? t("homePage.closeMenu") : t("homePage.openMenu")}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-white/10 bg-brand-navy xl:hidden"
            >
              <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3 sm:px-6" aria-label={t("homePage.navigation")}>
                {navItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateToItem(item)}
                    className="min-h-12 rounded-xl px-3 text-left font-semibold text-white/90 hover:bg-white/10"
                  >
                    {t(`homePage.${item.key}`)}
                  </button>
                ))}
                <div className="flex flex-wrap items-center gap-3 py-2">
                  <LanguageSwitcher />
                  {!isAuthenticated && (
                    <Link to="/register" onClick={() => setMenuOpen(false)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#087a4b] px-4 font-bold text-white hover:bg-[#06663f]">
                      {t("homePage.registration")}
                    </Link>
                  )}
                  <Link to={isAuthenticated ? "/dashboard" : "/login"} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-emerald px-4 font-bold text-white">
                    {isAuthenticated ? t("homePage.dashboard") : t("homePage.login")} <ArrowRight size={16} />
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        <AlluriBanner reduceMotion={reduceMotion} />

        <section id="services" className="bg-gradient-to-b from-white to-brand-mint/60 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t("homePage.servicesEyebrow")}
              title={t("homePage.servicesTitle")}
              description={t("homePage.servicesDescription")}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service, index) => {
                const Icon = service.icon;
                const cardContent = (
                  <motion.div
                    initial={motionInitial}
                    whileInView={motionVisible}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : (index % 4) * 0.06 }}
                    whileHover={reduceMotion ? undefined : { y: -5 }}
                    className={`group flex h-full flex-col overflow-hidden rounded-3xl border ${service.border} bg-gradient-to-br ${service.color} shadow-[0_8px_24px_rgba(6,43,69,0.07)] transition hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(8,122,70,0.13)]`}
                  >
                    <div className="relative h-40 overflow-hidden bg-slate-100">
                      <img
                        src={`/images/services/${service.photo}.webp`}
                        alt={t(`homePage.servicePhotos.${service.photo}`)}
                        width="640"
                        height="400"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden="true" />
                    </div>
                    <div className="relative flex flex-1 flex-col px-5 pb-5">
                    <span className={`-mt-7 grid h-14 w-14 place-items-center rounded-2xl border-4 border-white bg-white shadow-md transition group-hover:scale-105 ${service.iconColor}`}>
                      <Icon size={24} aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-lg font-bold text-brand-navy">{t(`homePage.${service.title}`)}</h3>
                    <p className="mt-2 min-h-[48px] text-sm leading-6 text-slate-600">{t(`homePage.${service.description}`)}</p>
                    <span className={`mt-auto inline-flex min-h-10 items-center gap-2 pt-3 text-sm font-bold ${service.actionColor}`}>
                      {t("homePage.explore")} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                    </span>
                    </div>
                  </motion.div>
                );
                return service.to.startsWith("#") ? (
                  <button key={service.title} type="button" onClick={() => scrollTo(service.to)} className="h-full rounded-3xl text-left">{cardContent}</button>
                ) : (
                  <Link key={service.title} to={service.to} className="h-full rounded-3xl">{cardContent}</Link>
                );
              })}
            </div>
            <details className="mt-6 text-xs text-slate-600">
              <summary className="inline-flex min-h-9 cursor-pointer items-center font-semibold text-slate-700 hover:text-forest-800">{t("homePage.photoCredits")}</summary>
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {servicePhotoCredits.map((credit) => (
                  <li key={credit.key}>
                    <a href={credit.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{t(`homePage.servicePhotos.${credit.key}`)}</a> — {credit.author}, {credit.license}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>

        <section id="district" className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="relative overflow-hidden rounded-[2rem] bg-brand-navy p-7 text-white sm:p-10">
              <div className="absolute inset-0 bg-[url('/images/araku-valley-hills.jpg')] bg-cover bg-center opacity-55" aria-hidden="true" />
              <div className="absolute inset-0 bg-gradient-to-br from-brand-navy/65 to-brand-forest/60" aria-hidden="true" />
              <div className="relative">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-brand-aqua"><MapPinned size={28} /></span>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">{t("homePage.districtEyebrow")}</p>
                <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">{t("homePage.districtTitle")}</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100">{t("homePage.districtDescription")}</p>
                <button type="button" onClick={() => scrollTo("#mandals")} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-gold px-5 font-bold text-brand-navy transition hover:brightness-105">
                  {t("homePage.exploreDistrict")} <ArrowRight size={17} />
                </button>
              </div>
            </div>
            <div>
              <SectionHeading
                eyebrow={t("homePage.overviewEyebrow")}
                title={t("homePage.overviewTitle")}
                description={t("homePage.overviewDescription")}
              />
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-3xl border border-sky-100 bg-sky-50/80 p-5">
                  <MapPin className="text-sky-700" size={23} />
                  <p className="mt-4 text-3xl font-black text-brand-navy"><AnimatedCounter value={11} /></p>
                  <p className="mt-1 text-sm font-bold text-slate-700">{t("homePage.mandalReferenceCount")}</p>
                </div>
                <div className="rounded-3xl border border-emerald-100 bg-brand-mint p-5">
                  <Users className="text-brand-forest" size={23} />
                  <p className="mt-4 text-3xl font-black text-brand-navy"><AnimatedCounter value={stats.villageRecords ?? Number.NaN} /></p>
                  <p className="mt-1 text-sm font-bold text-slate-700">{t("homePage.villageRecordCount")}</p>
                </div>
                <div className="rounded-3xl border border-amber-100 bg-amber-50 p-5">
                  <HandHeart className="text-amber-700" size={23} />
                  <p className="mt-4 text-3xl font-black text-brand-navy"><AnimatedCounter value={stats.activeSchemes ?? Number.NaN} /></p>
                  <p className="mt-1 text-sm font-bold text-slate-700">{t("homePage.publishedSchemesCount")}</p>
                </div>
                <div className="rounded-3xl border border-cyan-100 bg-cyan-50 p-5">
                  <CheckCircle2 className="text-cyan-700" size={23} />
                  <p className="mt-4 text-3xl font-black text-brand-navy"><AnimatedCounter value={stats.activeServices ?? Number.NaN} /></p>
                  <p className="mt-1 text-sm font-bold text-slate-700">{t("homePage.villageServicesCount")}</p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-slate-500">{t("homePage.dataQualification")}</p>
            </div>
          </div>
        </section>

        <section id="mandals" className="bg-brand-navy px-4 py-16 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t("homePage.mapEyebrow")}
              title={t("homePage.mapTitle")}
              description={t("homePage.mapDescription")}
              light
            />
            <div className="grid gap-5 lg:grid-cols-[1.45fr_0.75fr]">
              <div className="overflow-hidden rounded-3xl border border-white/15 bg-white p-3 text-brand-navy shadow-2xl">
                <div className="mb-3 rounded-2xl border border-sky-100 bg-sky-50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="max-w-2xl">
                      <h3 className="flex items-center gap-2 font-bold text-brand-navy">
                        <MapPinned size={18} className="text-brand-forest" aria-hidden="true" />
                        {t("homePage.liveTrackingTitle")}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-slate-600">{t("homePage.liveTrackingPrivacy")}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      socketConnected ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
                    }`}>
                      {isAuthenticated
                        ? t(socketConnected ? "homePage.liveConnected" : "homePage.liveDisconnected")
                        : t("homePage.liveSignInRequired")}
                    </span>
                  </div>

                  {isAuthenticated ? (
                    <div className="mt-4 flex flex-wrap items-end gap-3">
                      {canShareLocation ? (
                        <>
                          <label className="min-w-52 flex-1">
                            <span className="mb-1 block text-xs font-semibold text-slate-700">{t("homePage.liveDeviceType")}</span>
                            <select
                              value={locationDeviceType}
                              onChange={(event) => setLocationDeviceType(event.target.value)}
                              disabled={isLocationSharing}
                              className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-navy disabled:bg-slate-100"
                            >
                              <option value="field_staff">{t("homePage.liveFieldStaff")}</option>
                              <option value="village_vehicle">{t("homePage.liveVillageVehicle")}</option>
                            </select>
                          </label>
                          {locationDeviceType === "village_vehicle" && (
                            <label className="min-w-52 flex-1">
                              <span className="mb-1 block text-xs font-semibold text-slate-700">{t("homePage.liveVehicleLabel")}</span>
                              <input
                                value={vehicleLabel}
                                onChange={(event) => setVehicleLabel(event.target.value)}
                                disabled={isLocationSharing}
                                maxLength={60}
                                placeholder={t("homePage.liveVehiclePlaceholder")}
                                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-brand-navy placeholder:text-slate-500 disabled:bg-slate-100"
                              />
                            </label>
                          )}
                          {isLocationStarting || isLocationSharing ? (
                            <button
                              type="button"
                              onClick={stopLocationSharing}
                              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 font-bold text-white transition hover:bg-rose-800"
                            >
                              <X size={17} aria-hidden="true" /> {t("homePage.liveStopSharing")}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={startLocationSharing}
                              disabled={!socketConnected}
                              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-emerald px-4 font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <MapPin size={17} aria-hidden="true" /> {t("homePage.liveStartSharing")}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-slate-700">{t("homePage.liveStaffOnly")}</p>
                      )}
                      <p className="w-full text-xs font-semibold text-brand-forest">
                        {liveLocations.length
                          ? t("homePage.liveDevicesCount", { count: liveLocations.length })
                          : t("homePage.liveNoDevices")}
                      </p>
                    </div>
                  ) : (
                    <Link
                      to="/login"
                      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-emerald px-4 text-sm font-bold text-white transition hover:brightness-110"
                    >
                      {t("homePage.liveSignIn")}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  )}
                  {isLocationSharing && (
                    <p className="mt-2 text-xs text-emerald-800" role="status">{t("homePage.liveSharingActive")}</p>
                  )}
                  {isLocationStarting && !isLocationSharing && (
                    <p className="mt-2 text-xs text-amber-800" role="status">{t("homePage.livePermissionPending")}</p>
                  )}
                  {locationError && <p className="mt-2 text-xs text-rose-700" role="alert">{locationError}</p>}
                </div>
                <div className="grid gap-3 p-2 sm:grid-cols-[0.8fr_1.2fr]">
                  <label className="relative block">
                    <span className="sr-only">{t("homePage.chooseMandal")}</span>
                    <select value={selectedMandal} onChange={(event) => setSelectedMandal(event.target.value)} className="min-h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 pr-10 text-sm font-semibold text-brand-navy">
                      <option value="all">{t("homePage.allMandals")}</option>
                      {mandalOptions.map((mandal) => <option key={mandal} value={mandal}>{mandal}</option>)}
                    </select>
                    <ChevronDown size={17} className="pointer-events-none absolute right-3 top-4 text-slate-500" aria-hidden="true" />
                  </label>
                  <label className="relative block">
                    <span className="sr-only">{t("homePage.searchVillages")}</span>
                    <Search size={17} className="absolute left-3 top-4 text-slate-500" aria-hidden="true" />
                    <input value={villageSearch} onChange={(event) => setVillageSearch(event.target.value)} placeholder={t("homePage.searchPlaceholder")} className="min-h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-brand-navy placeholder:text-slate-500" />
                  </label>
                </div>
                {!mappableVillages.length && (
                  <div className="mx-2 mb-2 rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                    <p className="font-semibold">{t("homePage.mapNoCoordinates")}</p>
                    <p>{t("homePage.mapCoordinateNote")}</p>
                  </div>
                )}
                <MapContainer center={mapDisplayCenter} zoom={mapCenter ? 8 : 7} scrollWheelZoom={false} className="h-[360px] w-full rounded-2xl sm:h-[440px]" aria-label={t("homePage.mapTitle")}>
                    <LiveLocationMapCenter center={mapCenter} locations={liveLocations} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {visibleMappedVillages.map((village) => (
                      <Marker key={village.id} position={[village.latitude, village.longitude]} icon={mapIcon}>
                        <Popup>
                          <div className="min-w-36">
                            <strong>{village.name}</strong>
                            <p>{village.mandal}</p>
                            {village.isSampleData && <small>{t("homePage.sampleData")}</small>}
                            <button type="button" onClick={() => setSelectedVillageId(village.id)} className="mt-2 block font-semibold text-emerald-800 underline">
                              {t("homePage.viewVillageServices")}
                            </button>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                    {liveLocations.map((location) => (
                      <Marker
                        key={`live-${location.id}`}
                        position={[location.latitude, location.longitude]}
                        icon={liveLocationIcon}
                      >
                        <Popup>
                          <div className="min-w-40">
                            <strong>
                              {location.deviceType === "village_vehicle"
                                ? location.label
                                : t("homePage.liveFieldStaff")}
                            </strong>
                            <p>{location.name}</p>
                            <p className="mt-1 text-xs">
                              {t("homePage.liveLocationUpdated", {
                                value: new Date(location.updatedAt).toLocaleTimeString(locale, {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }),
                              })}
                            </p>
                            <p className="text-xs">{t("homePage.liveLocationAccuracy", { value: Math.round(location.accuracy) })}</p>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 pb-1 text-xs text-slate-600">
                  <span>{t("homePage.mapRecords", { shown: visibleMappedVillages.length, total: filteredVillages.length })}</span>
                  <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 font-semibold text-brand-forest underline underline-offset-2">
                    {t("homePage.openStreetMap")} <ExternalLink size={13} />
                  </a>
                </div>
              </div>

              <aside className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-emerald/20 text-brand-aqua"><MapPin size={22} /></span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-100">{t("homePage.villageDirectory")}</p>
                    <h3 className="text-xl font-bold">{selectedVillage?.name || t("homePage.chooseVillage")}</h3>
                  </div>
                </div>
                <label className="mt-5 block">
                  <span className="mb-2 block text-xs font-semibold text-blue-100">{t("homePage.selectVillage")}</span>
                  <select value={selectedVillageId} onChange={(event) => setSelectedVillageId(event.target.value)} className="min-h-12 w-full rounded-xl border border-white/20 bg-brand-navy px-3 text-sm text-white">
                    <option value="">{t("homePage.chooseVillage")}</option>
                    {filteredVillages.map((village) => (
                      <option key={village.id} value={village.id}>{village.name} · {village.mandal}</option>
                    ))}
                  </select>
                </label>
                <div className="mt-5 border-t border-white/15 pt-4">
                  <h4 className="flex items-center gap-2 font-bold"><BookOpen size={17} className="text-brand-aqua" /> {t("homePage.nearbyServices")}</h4>
                  {facilityLoading ? <p className="mt-3 text-sm text-blue-100">{t("homePage.loadingFacilities")}</p> : null}
                  {facilityError ? <p className="mt-3 text-sm text-rose-200" role="alert">{facilityError}</p> : null}
                  {!facilityLoading && !facilityError && facilities.length === 0 && (
                    <p className="mt-3 text-sm leading-6 text-blue-100">{t("homePage.noFacilities")}</p>
                  )}
                  <div className="mt-3 max-h-56 space-y-3 overflow-y-auto">
                    {facilities.map((facility) => (
                      <article key={facility.id} className="rounded-xl border border-white/10 bg-white/10 p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h5 className="font-semibold">{facility.name}</h5>
                          {facility.isSampleData && <span className="rounded-full bg-brand-gold/20 px-2 py-1 text-[10px] font-bold text-amber-100">{t("homePage.sampleData")}</span>}
                        </div>
                        <p className="mt-1 text-xs text-blue-100">{facility.type} · {facility.address}</p>
                        {facility.contactPhone && <a className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-brand-aqua underline" href={`tel:${facility.contactPhone}`}><PhoneCall size={13} /> {facility.contactPhone}</a>}
                      </article>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl bg-brand-navy/60 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold"><CloudSun size={18} className="text-brand-gold" /> {t("homePage.weatherTitle")}</div>
                    {weatherLoading ? <p className="mt-2 text-sm text-blue-100">{t("homePage.weatherLoading")}</p> : null}
                    {!weatherLoading && weatherResult?.weather && (
                      <div className="mt-2">
                        <p className="text-3xl font-black">{Math.round(weatherResult.weather.temperatureCelsius)}°C</p>
                        <p className="text-xs text-blue-100">{t("homePage.weatherHumidity", { value: weatherResult.weather.relativeHumidity ?? "—" })}</p>
                        {weatherResult.weather.observedAt && <p className="mt-1 text-[11px] text-blue-200">{t("homePage.weatherObserved", { value: weatherResult.weather.observedAt })}</p>}
                      </div>
                    )}
                    {!weatherLoading && !weatherResult?.weather && <p className="mt-2 text-xs leading-5 text-blue-100">{weatherResult?.unavailableReason || t("homePage.weatherUnavailable")}</p>}
                    <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-brand-aqua underline">
                      {t("homePage.weatherSource")} <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </aside>
            </div>
            <p className="mt-5 text-center text-xs leading-5 text-blue-100/80">{t("homePage.mapDataNote")}</p>
          </div>
        </section>

        <section id="updates" className="bg-gradient-to-b from-brand-mint/50 to-white px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t("homePage.updatesEyebrow")}
              title={t("homePage.updatesTitle")}
              description={t("homePage.updatesDescription")}
            />
            {loadError && (
              <div className="mx-auto mb-5 max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
                {loadError}
              </div>
            )}
            {homeData?.announcements?.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {homeData.announcements.map((announcement, index) => (
                  <motion.article
                    key={announcement.id}
                    initial={motionInitial}
                    whileInView={motionVisible}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : index * 0.05 }}
                    className="overflow-hidden rounded-3xl border border-white bg-white shadow-[0_10px_28px_rgba(6,43,69,0.08)]"
                  >
                    <div className="flex h-36 items-center justify-center bg-gradient-to-br from-brand-navy via-brand-forest to-brand-emerald">
                      <CalendarDays size={38} className="text-white/85" aria-hidden="true" />
                    </div>
                    <div className="p-5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{announcementDate(announcement.publishedAt)}</span>
                        {announcement.village?.name && <span>· {announcement.village.name}</span>}
                        <span className="rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">
                          {t("homePage.lastVerified")}: {announcementDate(announcement.lastVerifiedAt)}
                        </span>
                        {announcement.isSampleData && <span className="rounded-full bg-amber-100 px-2 py-1 font-bold text-amber-900">{t("homePage.sampleData")}</span>}
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-brand-navy">{announcement.title}</h3>
                      <a href={announcement.officialSourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs font-bold text-brand-forest underline underline-offset-2">
                        {t("contentPage.officialSource")} <ExternalLink size={12} />
                      </a>
                      <details className="group mt-3">
                        <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm font-bold text-brand-forest marker:hidden">
                          {t("homePage.readMore")} <ArrowRight size={15} className="transition group-open:rotate-90" />
                        </summary>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{announcement.body}</p>
                      </details>
                    </div>
                  </motion.article>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-emerald-200 bg-white/80 px-5 py-12 text-center">
                <CalendarDays className="mx-auto text-brand-forest" size={32} />
                <p className="mt-3 font-semibold text-brand-navy">{t("homePage.noUpdates")}</p>
                <p className="mt-1 text-sm text-slate-600">{t("homePage.noUpdatesDescription")}</p>
              </div>
            )}
          </div>
        </section>

        <section id="help" className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              eyebrow={t("homePage.communityEyebrow")}
              title={t("homePage.communityTitle")}
              description={t("homePage.communityDescription")}
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <article className="rounded-3xl border border-sky-100 bg-sky-50 p-5">
                <CloudSun className="text-sky-700" size={25} />
                <h3 className="mt-4 font-bold text-brand-navy">{t("homePage.weatherTitle")}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{selectedVillage?.name || t("homePage.chooseVillage")}: {weatherResult?.weather ? `${Math.round(weatherResult.weather.temperatureCelsius)}°C` : weatherResult?.unavailableReason || t("homePage.weatherUnavailable")}</p>
                <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-bold text-brand-forest underline">{t("homePage.weatherSource")} <ExternalLink size={12} /></a>
              </article>
              <article className="rounded-3xl border border-lime-100 bg-lime-50 p-5">
                <Leaf className="text-lime-700" size={25} />
                <h3 className="mt-4 font-bold text-brand-navy">{t("homePage.agricultureTitle")}</h3>
                {homeData?.cropInfo ? (
                  <>
                    <p className="mt-2 text-sm font-semibold text-slate-700">{homeData.cropInfo.cropName} · {homeData.cropInfo.season}</p>
                    <p className="mt-1 line-clamp-3 text-sm leading-6 text-slate-600">{homeData.cropInfo.recommendations?.[0] || homeData.cropInfo.description}</p>
                    {homeData.cropInfo.isSampleData && <span className="mt-2 inline-block rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900">{t("homePage.sampleData")}</span>}
                    {homeData.cropInfo.sources?.[0]?.url && (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <a href={homeData.cropInfo.sources[0].url} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 text-xs font-bold text-brand-forest underline">{t("homePage.cropSource")} <ExternalLink size={12} /></a>
                        <span className="text-[11px] text-slate-500">{t("homePage.lastVerified")}: {announcementDate(homeData.cropInfo.sources[0].lastVerifiedAt)}</span>
                      </div>
                    )}
                  </>
                ) : <p className="mt-2 text-sm leading-6 text-slate-600">{t("homePage.noVerifiedCropInfo")}</p>}
              </article>
              <article className="rounded-3xl border border-emerald-100 bg-brand-mint p-5">
                <Users className="text-brand-forest" size={25} />
                <h3 className="mt-4 font-bold text-brand-navy">{t("homePage.communityCardTitle")}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t("homePage.communityCardText")}</p>
                <Link to="/community" className="mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-bold text-brand-forest underline">{t("homePage.openCommunity")} <ArrowRight size={13} /></Link>
              </article>
              <article className="rounded-3xl border border-amber-100 bg-amber-50 p-5">
                <PhoneCall className="text-amber-700" size={25} />
                <h3 className="mt-4 font-bold text-brand-navy">{t("homePage.quickLinks")}</h3>
                <div className="mt-2 grid gap-1 text-sm">
                  <Link to="/services" className="inline-flex min-h-10 items-center justify-between rounded-lg px-2 font-semibold text-slate-700 hover:bg-white/70">{t("homePage.citizenServices")} <ArrowRight size={14} /></Link>
                  <Link to="/complaints" className="inline-flex min-h-10 items-center justify-between rounded-lg px-2 font-semibold text-slate-700 hover:bg-white/70">{t("homePage.publicGrievances")} <ArrowRight size={14} /></Link>
                  <Link to="/facilities" className="inline-flex min-h-10 items-center justify-between rounded-lg px-2 font-semibold text-slate-700 hover:bg-white/70">{t("homePage.contactUs")} <ArrowRight size={14} /></Link>
                  <Link to="/emergency" className="inline-flex min-h-10 items-center justify-between rounded-lg px-2 font-semibold text-slate-700 hover:bg-white/70">{t("homePage.moreEmergencyContacts")} <ArrowRight size={14} /></Link>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1 border-t border-amber-200 pt-2">
                  {[
                    ["112", t("homePage.emergencyHelp")],
                    ["108", t("emergencyPage.contacts.ambulance")],
                    ["100", t("emergencyPage.contacts.police")],
                    ["101", t("emergencyPage.contacts.fire")],
                    ["1098", t("emergencyPage.contacts.childHelpline")],
                  ].map(([number, label]) => (
                    <a key={number} href={`tel:${number}`} className="inline-flex min-h-10 flex-col items-center justify-center rounded-lg px-1 text-[11px] font-bold text-amber-900 hover:bg-white/70">
                      <span>{number}</span><span className="font-medium">{label}</span>
                    </a>
                  ))}
                </div>
              </article>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">{t("homePage.emergencyNote")}</p>
          </div>
        </section>

        <section className="bg-gradient-to-r from-brand-navy to-brand-forest px-4 py-12 text-white sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-100">{t("homePage.readyEyebrow")}</p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{t("homePage.readyTitle")}</h2>
            </div>
            <Link to={isAuthenticated ? "/dashboard" : "/register"} className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-gold px-5 font-bold text-brand-navy shadow-lg transition hover:brightness-105">
              {isAuthenticated ? t("homePage.dashboard") : t("homePage.createAccount")} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-[#041f32] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src="/images/home/tribalnova-logo.webp" alt="" width="44" height="44" className="h-11 w-11 rounded-2xl object-cover ring-2 ring-white/30" />
              <div>
                <p className="font-extrabold">Alluri TribalNova</p>
                <p className="text-xs text-emerald-100">మన అల్లూరి</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-blue-100">{t("homePage.footerDescription")}</p>
            <p className="mt-3 text-xs text-blue-200">{t("homePage.footerTagline")}</p>
          </div>
          <div>
            <h2 className="font-bold">{t("homePage.footerExplore")}</h2>
            <div className="mt-3 grid gap-1 text-sm text-blue-100">
              <button type="button" onClick={() => scrollTo("#services")} className="min-h-9 text-left hover:text-white">{t("homePage.navServices")}</button>
              <button type="button" onClick={() => scrollTo("#mandals")} className="min-h-9 text-left hover:text-white">{t("homePage.navMandals")}</button>
              <button type="button" onClick={() => scrollTo("#updates")} className="min-h-9 text-left hover:text-white">{t("homePage.navDevelopment")}</button>
            </div>
          </div>
          <div>
            <h2 className="font-bold">{t("homePage.footerUseful")}</h2>
            <div className="mt-3 grid gap-1 text-sm text-blue-100">
              <Link to="/login" className="inline-flex min-h-9 items-center hover:text-white">{t("homePage.login")} <ArrowRight size={13} className="ml-1" /></Link>
              <a href="tel:112" className="inline-flex min-h-9 items-center hover:text-white">{t("homePage.emergencyHelp")} <ArrowRight size={13} className="ml-1" /></a>
              <Link to="/facilities" className="inline-flex min-h-9 items-center hover:text-white">{t("homePage.footerContact")} <ArrowRight size={13} className="ml-1" /></Link>
              <a href="https://commons.wikimedia.org/wiki/File:Alluri_Sitaram_Raju_as_a_student.jpg" target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center hover:text-white">{t("homePage.imageCredit")} <ExternalLink size={13} className="ml-1" /></a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-white/15 pt-5 text-xs leading-5 text-blue-200">
          <p>{t("homePage.footerDataNote")}</p>
          <p className="mt-2">© {new Date().getFullYear()} Alluri TribalNova · {t("homePage.footerNotGovernment")}</p>
        </div>
      </footer>
    </div>
  );
}
