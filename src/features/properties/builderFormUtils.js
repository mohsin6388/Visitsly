/**
 * Builder property form: constants, blank records, API <-> form mapping and validation.
 * Used by the 8-step manual form AND the brochure review screen, so both edit
 * and save exactly the same structure.
 *
 * Form values are kept as STRINGS (what inputs give us); builderFormToPayload()
 * turns them into numbers / null for the API. Nothing here talks to the server.
 */
import {
  inventoryFromTower,
  inventoryPayload,
  validateInventory,
} from "./TowerInventory.jsx";

/* ------------------------------ constants ------------------------------ */

export const BUILDER_STEPS = [
  "Project",
  "Configurations",
  "Towers & Inventory",
  "Amenities & Specs",
  "Legal & RERA",
  "Pricing & Charges",
  "Documents & Media",
  "Review",
];

export const PROJECT_TYPES = [
  "Residential",
  "Commercial",
  "Mixed use",
  "Plotted development",
  "Villa community",
];
export const PROPERTY_TYPES = [
  "Apartment",
  "Luxury Apartment",
  "Penthouse",
  "Sky Villa",
  "Villa",
  "Plot",
  "Duplex",
  "Studio",
  "Commercial",
];
export const PROJECT_STATUSES = [
  "Upcoming",
  "New launch",
  "Under construction",
  "Ready to move",
  "Completed",
];
export const TOWER_STATUSES = [
  "Upcoming",
  "Under construction",
  "Ready to move",
  "Completed",
];
export const AREA_UNITS = [
  ["sqft", "sq. ft."],
  ["sqm", "sq. m."],
  ["sqyd", "sq. yd."],
  ["acre", "acre"],
  ["hectare", "hectare"],
  ["other", "other"],
];
export const ROOM_PRESETS = [
  "Study Room",
  "Servant Room",
  "Utility",
  "Utility with Toilet",
  "Puja Room",
  "Family Room",
  "Lounge",
  "Store Room",
  "Store Room with Toilet",
  "Entrance Foyer",
  "Dress Area",
  "Dining Area",
  "Living Area",
  "Kitchen",
];
export const AMENITY_PRESETS = [
  "Swimming Pool",
  "Clubhouse",
  "Gym",
  "Sports Facilities",
  "Children's Play Area",
  "Landscaped Gardens",
  "Jogging Track",
  "24x7 Security",
  "Covered Parking",
  "Power Backup",
  "High-speed Lifts",
];
export const SPEC_CATEGORIES = [
  "Structure",
  "Flooring",
  "Kitchen",
  "Bathroom",
  "Doors and Windows",
  "Electrical",
  "Plumbing",
  "Air Conditioning",
  "Security Systems",
  "Fire Safety",
  "Other",
];
export const LEGAL_CATEGORIES = [
  ["legal", "Legal document"],
  ["approval", "Approval"],
  ["permit", "Permit"],
  ["other", "Other"],
];
export const CHARGE_BASIS = [
  ["fixed", "Fixed amount"],
  ["perSqft", "Per sq. ft."],
  ["percent", "Percent"],
];
export const MAINTENANCE_BASIS = [
  ["", "Not specified"],
  ["fixed", "Fixed"],
  ["perSqft", "Per sq. ft."],
  ["perMonth", "Per month"],
  ["perYear", "Per year"],
];
export const UNIT_STATUSES = [
  ["available", "Available"],
  ["booked", "Booked"],
  ["sold", "Sold"],
];
export const NEARBY_GROUPS = [
  ["metro", "Metro / railway"],
  ["schools", "Schools"],
  ["hospitals", "Hospitals"],
  ["shopping", "Shopping centres"],
  ["roads", "Roads / highways"],
  ["airports", "Airports"],
];

/* ------------------------------ small helpers ------------------------------ */

let seq = 0;
export const uid = () => `b${Date.now().toString(36)}${(seq += 1)}`;
const s = (v) => (v === null || v === undefined ? "" : String(v));
export const num = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};
const dateOnly = (v) => (v ? String(v).slice(0, 10) : "");
const isInt = (n) => Number.isInteger(n);
const key = (v) =>
  String(v || "")
    .trim()
    .toLowerCase();
const arr = (v) => (Array.isArray(v) ? v : []);
export const isHttpUrl = (u) => {
  try {
    const p = new URL(u).protocol;
    return p === "http:" || p === "https:";
  } catch {
    return false;
  }
};
const validDate = (v) => !v || !Number.isNaN(Date.parse(v));
// "a, b\nc" -> ["a","b","c"] (no duplicates)
export const textToList = (t) => {
  const seen = new Set();
  return String(t || "")
    .split(/[,\n;]/)
    .map((x) => x.trim())
    .filter(
      (x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()),
    );
};
export const listToText = (l) => arr(l).join(", ");

/* ------------------------------ blank records ------------------------------ */

export const blankRoom = (type = "", count = "1") => ({
  key: uid(),
  type,
  count,
});
export const blankOtherCharge = () => ({
  key: uid(),
  label: "",
  amount: "",
  basis: "fixed",
  note: "",
});
export const blankConfiguration = () => ({
  key: uid(),
  name: "",
  label: "",
  apartmentType: "",
  bhk: "",
  bedroomCount: "",
  toiletCount: "",
  attachedToilets: "",
  commonToilets: "",
  balconyCount: "",
  rooms: [],
  superBuiltUpArea: "",
  builtUpArea: "",
  carpetArea: "",
  balconyArea: "",
  areaUnit: "sqft",
  otherAreas: [],
  startingPrice: "",
  maxPrice: "",
  baseRatePerSqft: "",
  plc: "",
  floorRise: "",
  otherCharges: [],
  priceNotes: "",
  floorPlanUrls: [],
  towerNames: [],
  phaseNames: [],
  notes: "",
  source: null, // AI source info (pages, evidence, confidence) is kept untouched
});
export const blankPhase = () => ({
  key: uid(),
  name: "",
  reraNumber: "",
  reraAuthority: "",
  reraWebsite: "",
  registrationDate: "",
  proposedCompletionDate: "",
  status: "",
  towerNames: [],
  notes: "",
  source: null,
});
export const blankTower = () => ({
  key: uid(),
  name: "",
  number: "",
  totalFloors: "",
  status: "",
  phaseName: "",
  configurationNames: [],
  amenitiesText: "",
  specifications: [],
  source: null,
  // old fields, kept so existing inventory (unitMix) projects keep working
  unitTypes: [],
  superBuiltUpMin: "",
  superBuiltUpMax: "",
  carpetMin: "",
  carpetMax: "",
  ratePerSqft: "",
  unitMix: [],
});
export const blankSpec = (category = "") => ({
  key: uid(),
  category,
  label: "",
  value: "",
});
export const blankLegalDoc = () => ({
  key: uid(),
  category: "legal",
  name: "",
  number: "",
  issuedBy: "",
  issuedDate: "",
  expiryDate: "",
  phaseName: "",
  url: "",
});
export const blankUnitRecord = () => ({
  key: uid(),
  unitNumber: "",
  towerName: "",
  floorNumber: "",
  configurationName: "",
  area: "",
  carpetArea: "",
  balconyArea: "",
  facing: "",
  status: "available",
  price: "",
  parking: "",
  notes: "",
});
export const blankPaymentPlan = () => ({
  key: uid(),
  name: "",
  notes: "",
  milestones: [{ key: uid(), label: "", percent: "" }],
});

/* ------------------------------ API -> form ------------------------------ */

function configFromApi(c = {}) {
  const a = c.areas || {};
  const p = c.pricing || {};
  return {
    ...blankConfiguration(),
    _id: c._id,
    name: s(c.name),
    label: s(c.label),
    apartmentType: s(c.apartmentType),
    bhk: s(c.bhk),
    bedroomCount: s(c.bedroomCount),
    toiletCount: s(c.toiletCount),
    attachedToilets: s(c.attachedToilets),
    commonToilets: s(c.commonToilets),
    balconyCount: s(c.balconyCount),
    rooms: arr(c.rooms).map((r) => ({
      key: uid(),
      type: s(r.type),
      count: s(r.count ?? 1),
    })),
    superBuiltUpArea: s(a.superBuiltUpArea),
    builtUpArea: s(a.builtUpArea),
    carpetArea: s(a.carpetArea),
    balconyArea: s(a.balconyArea),
    areaUnit: a.unit || "sqft",
    otherAreas: arr(a.otherAreas).map((o) => ({
      key: uid(),
      label: s(o.label),
      value: s(o.value),
    })),
    startingPrice: s(p.startingPrice),
    maxPrice: s(p.maxPrice),
    baseRatePerSqft: s(p.baseRatePerSqft),
    plc: s(p.plc),
    floorRise: s(p.floorRise),
    otherCharges: arr(p.otherCharges).map((o) => ({
      key: uid(),
      label: s(o.label),
      amount: s(o.amount),
      basis: o.basis || "fixed",
      note: s(o.note),
    })),
    priceNotes: s(p.notes),
    floorPlanUrls: arr(c.floorPlanUrls),
    towerNames: arr(c.towerNames),
    phaseNames: arr(c.phaseNames),
    notes: s(c.notes),
    source: c.source || null,
  };
}

function phaseFromApi(p = {}) {
  return {
    ...blankPhase(),
    _id: p._id,
    name: s(p.name),
    reraNumber: s(p.reraNumber),
    reraAuthority: s(p.reraAuthority),
    reraWebsite: s(p.reraWebsite),
    registrationDate: dateOnly(p.registrationDate),
    proposedCompletionDate: dateOnly(p.proposedCompletionDate),
    status: s(p.status),
    towerNames: arr(p.towerNames),
    notes: s(p.notes),
    source: p.source || null,
  };
}

function towerFromApi(t = {}) {
  return {
    ...blankTower(),
    key: uid(),
    name: s(t.name),
    number: s(t.number),
    totalFloors: s(t.totalFloors),
    status: s(t.status),
    phaseName: s(t.phaseName),
    configurationNames: arr(t.configurationNames),
    amenitiesText: listToText(t.amenities),
    specifications: arr(t.specifications).map((x) => ({
      key: uid(),
      category: s(x.category),
      label: s(x.label),
      value: s(x.value),
    })),
    source: t.source || null,
    unitTypes: arr(t.unitTypes),
    superBuiltUpMin: s(t.superBuiltUpMin),
    superBuiltUpMax: s(t.superBuiltUpMax),
    carpetMin: s(t.carpetMin),
    carpetMax: s(t.carpetMax),
    ...inventoryFromTower(t), // _id, ratePerSqft, unitMix
  };
}

function chargesFromApi(c = {}) {
  return {
    basePrice: s(c.basePrice),
    priceMin: s(c.priceMin),
    priceMax: s(c.priceMax),
    ratePerSqft: s(c.ratePerSqft),
    plc: s(c.plc),
    clubCharges: s(c.clubCharges),
    parkingCharges: s(c.parkingCharges),
    maintenanceCharges: s(c.maintenanceCharges),
    maintenanceBasis: s(c.maintenanceBasis),
    gstPercent: s(c.gstPercent),
    registrationCharges: s(c.registrationCharges),
    otherCharges: arr(c.otherCharges).map((o) => ({
      key: uid(),
      label: s(o.label),
      amount: s(o.amount),
      basis: o.basis || "fixed",
      note: s(o.note),
    })),
    paymentPlans: arr(c.paymentPlans).map((pl) => ({
      key: uid(),
      name: s(pl.name),
      notes: s(pl.notes),
      milestones: arr(pl.milestones).map((m) => ({
        key: uid(),
        label: s(m.label),
        percent: s(m.percent),
      })),
    })),
    notes: s(c.notes),
  };
}

/**
 * Saved property OR AI-extracted data -> form state. (Both have the same shape.)
 * Pass nothing for a new, empty project.
 */
export function initBuilderForm(p = null) {
  const src = p || {};
  const land = src.totalLandArea || {};
  const nearby = src.nearby || {};
  return {
    projectName: s(src.projectName),
    builderName: s(src.builderName),
    projectType: s(src.projectType),
    propertyType: s(src.propertyType) || "Apartment",
    description: s(src.description),
    location: s(src.location),
    city: s(src.city),
    state: s(src.state),
    country: s(src.country),
    pinCode: s(src.pinCode),
    mapsLink: s(src.mapsLink),
    website: s(src.website),
    projectStatus: s(src.projectStatus),
    launchDate: dateOnly(src.launchDate),
    possessionDate: dateOnly(src.possessionDate),
    landValue: s(land.value),
    landUnit: land.unit || "acre",
    totalTowers: s(src.totalTowers),
    totalFloors: s(src.totalFloors),
    totalUnits: s(src.totalUnits),
    nearby: Object.fromEntries(
      NEARBY_GROUPS.map(([k]) => [k, listToText(nearby[k])]),
    ),
    // old single-line fields, kept so older properties do not lose them
    nearbyMetro: s(src.nearbyMetro),
    nearbySchool: s(src.nearbySchool),
    nearbyHospital: s(src.nearbyHospital),
    amenities: arr(src.amenities),
    parking: Boolean(src.parking),
    images: arr(src.images),
    masterPlanUrl: s(src.masterPlanUrl),
    reraNumber: s(src.reraNumber),
    reraAuthority: s(src.reraAuthority),
    reraWebsite: s(src.reraWebsite),
    phases: arr(src.phases).map(phaseFromApi),
    legalDocuments: arr(src.legalDocuments).map((d) => ({
      ...blankLegalDoc(),
      _id: d._id,
      category: d.category || "other",
      name: s(d.name),
      number: s(d.number),
      issuedBy: s(d.issuedBy),
      issuedDate: dateOnly(d.issuedDate),
      expiryDate: dateOnly(d.expiryDate),
      phaseName: s(d.phaseName),
      url: s(d.url),
    })),
    configurations: arr(src.configurations).map(configFromApi),
    towers: arr(src.towers).length ? src.towers.map(towerFromApi) : [],
    specifications: arr(src.specifications).map((x) => ({
      key: uid(),
      category: s(x.category),
      label: s(x.label),
      value: s(x.value),
    })),
    charges: chargesFromApi(src.charges),
    units: arr(src.units).map((u) => ({
      ...blankUnitRecord(),
      _id: u._id,
      unitNumber: s(u.unitNumber),
      towerName: s(u.towerName),
      floorNumber: s(u.floorNumber),
      configurationName: s(u.configurationName),
      area: s(u.area),
      carpetArea: s(u.carpetArea),
      balconyArea: s(u.balconyArea),
      facing: s(u.facing),
      status: u.status || "available",
      price: s(u.price),
      parking: s(u.parking),
      notes: s(u.notes),
    })),
    budgetMin: s(src.budgetMin), // left blank = calculated from configurations
    budgetMax: s(src.budgetMax),
    isActive: src.isActive ?? true,
    assignedTo: src.assignedTo ? String(src.assignedTo) : "",
    // Dubai fields (kept as they are; the Project step shows them for AE only)
    permitNumber: s(src.permitNumber),
    permitExpiry: dateOnly(src.permitExpiry),
    permitQrUrl: s(src.permitQrUrl),
    developerName: s(src.developerName),
    handoverDate: dateOnly(src.handoverDate),
    isFreehold:
      src.isFreehold === true
        ? "true"
        : src.isFreehold === false
          ? "false"
          : "",
    serviceChargePerSqft: s(src.serviceChargePerSqft),
    escrowAccountNote: s(src.escrowAccountNote),
    brochureExtraction: src.brochureExtraction || null, // AI warnings, sent back unchanged on confirm
  };
}

/* ------------------------------ link names ------------------------------ */

/** When a tower / phase / configuration is renamed, fix every link that used the old name. */
export function renameLinked(form, kind, oldName, newName) {
  const swap = (list) =>
    arr(list).map((n) => (key(n) === key(oldName) ? newName : n));
  const next = { ...form };
  if (kind === "tower") {
    next.configurations = form.configurations.map((c) => ({
      ...c,
      towerNames: swap(c.towerNames),
    }));
    next.phases = form.phases.map((p) => ({
      ...p,
      towerNames: swap(p.towerNames),
    }));
    next.units = form.units.map((u) =>
      key(u.towerName) === key(oldName) ? { ...u, towerName: newName } : u,
    );
  } else if (kind === "phase") {
    next.configurations = form.configurations.map((c) => ({
      ...c,
      phaseNames: swap(c.phaseNames),
    }));
    next.towers = form.towers.map((t) =>
      key(t.phaseName) === key(oldName) ? { ...t, phaseName: newName } : t,
    );
    next.legalDocuments = form.legalDocuments.map((d) =>
      key(d.phaseName) === key(oldName) ? { ...d, phaseName: newName } : d,
    );
  } else if (kind === "configuration") {
    next.towers = form.towers.map((t) => ({
      ...t,
      configurationNames: swap(t.configurationNames),
    }));
    next.units = form.units.map((u) =>
      key(u.configurationName) === key(oldName)
        ? { ...u, configurationName: newName }
        : u,
    );
  }
  return next;
}

/** When something is removed, drop the links that pointed to it. */
export function removeLinked(form, kind, name) {
  const drop = (list) => arr(list).filter((n) => key(n) !== key(name));
  const next = { ...form };
  if (kind === "tower") {
    next.configurations = form.configurations.map((c) => ({
      ...c,
      towerNames: drop(c.towerNames),
    }));
    next.phases = form.phases.map((p) => ({
      ...p,
      towerNames: drop(p.towerNames),
    }));
    next.units = form.units.map((u) =>
      key(u.towerName) === key(name) ? { ...u, towerName: "" } : u,
    );
  } else if (kind === "phase") {
    next.configurations = form.configurations.map((c) => ({
      ...c,
      phaseNames: drop(c.phaseNames),
    }));
    next.towers = form.towers.map((t) =>
      key(t.phaseName) === key(name) ? { ...t, phaseName: "" } : t,
    );
    next.legalDocuments = form.legalDocuments.map((d) =>
      key(d.phaseName) === key(name) ? { ...d, phaseName: "" } : d,
    );
  } else if (kind === "configuration") {
    next.towers = form.towers.map((t) => ({
      ...t,
      configurationNames: drop(t.configurationNames),
    }));
    next.units = form.units.map((u) =>
      key(u.configurationName) === key(name)
        ? { ...u, configurationName: "" }
        : u,
    );
  }
  return next;
}

/* ------------------------------ form -> API ------------------------------ */

const towerHasData = (t) =>
  Boolean(
    t.name.trim() ||
    t.number.trim() ||
    t.totalFloors !== "" ||
    t.status ||
    t.phaseName ||
    t.configurationNames.length ||
    t.unitTypes.length ||
    t.superBuiltUpMin !== "" ||
    t.superBuiltUpMax !== "" ||
    t.carpetMin !== "" ||
    t.carpetMax !== "" ||
    t.ratePerSqft !== "" ||
    t.unitMix.length ||
    t.amenitiesText.trim() ||
    t.specifications.length,
  );
const withId = (o) => (o._id ? { _id: o._id } : {});
const withSource = (o) =>
  o.source && typeof o.source === "object" ? { source: o.source } : {};

const otherChargesPayload = (list) =>
  list
    .filter((o) => o.label.trim())
    .map((o) => ({
      label: o.label.trim(),
      amount: num(o.amount),
      basis: o.basis || "fixed",
      ...(o.note.trim() ? { note: o.note.trim() } : {}),
    }));

function configToPayload(c) {
  const rooms = c.rooms
    .filter((r) => r.type.trim())
    .map((r) => ({ type: r.type.trim(), count: num(r.count) ?? 1 }));
  const otherAreas = c.otherAreas
    .filter((o) => o.label.trim() && num(o.value) !== null)
    .map((o) => ({ label: o.label.trim(), value: num(o.value) }));
  return {
    ...withId(c),
    name: c.name.trim(),
    label: c.label.trim(),
    apartmentType: c.apartmentType.trim(),
    bhk: num(c.bhk),
    bedroomCount: num(c.bedroomCount),
    toiletCount: num(c.toiletCount),
    attachedToilets: num(c.attachedToilets),
    commonToilets: num(c.commonToilets),
    balconyCount: num(c.balconyCount),
    rooms,
    areas: {
      superBuiltUpArea: num(c.superBuiltUpArea),
      builtUpArea: num(c.builtUpArea),
      carpetArea: num(c.carpetArea),
      balconyArea: num(c.balconyArea),
      otherAreas,
      unit: c.areaUnit || "sqft",
    },
    pricing: {
      startingPrice: num(c.startingPrice),
      maxPrice: num(c.maxPrice),
      baseRatePerSqft: num(c.baseRatePerSqft),
      plc: num(c.plc),
      floorRise: num(c.floorRise),
      otherCharges: otherChargesPayload(c.otherCharges),
      notes: c.priceNotes.trim(),
    },
    floorPlanUrls: c.floorPlanUrls,
    towerNames: c.towerNames,
    phaseNames: c.phaseNames,
    notes: c.notes.trim(),
    ...withSource(c),
  };
}

/**
 * Form state -> API body (same body for POST /properties, PATCH /properties/:id and
 * POST /properties/brochure/confirm; confirm also needs `brochure` + `images` added by the caller).
 * options: { isEdit, isOwner, isAE }
 */
export function builderFormToPayload(
  f,
  { isEdit = false, isOwner = false, isAE = false } = {},
) {
  const nearby = {};
  for (const [k] of NEARBY_GROUPS) {
    const list = textToList(f.nearby[k]);
    if (list.length) nearby[k] = list;
  }
  const land = num(f.landValue);
  const charges = f.charges;
  const payload = {
    builderDataVersion: 2,
    projectName: f.projectName.trim(),
    builderName: f.builderName.trim(),
    projectType: f.projectType,
    propertyType: f.propertyType,
    description: f.description,
    location: f.location.trim(),
    city: f.city.trim(),
    state: f.state.trim(),
    country: f.country.trim(),
    pinCode: f.pinCode.trim(),
    mapsLink: f.mapsLink.trim(),
    website: f.website.trim(),
    projectStatus: f.projectStatus,
    launchDate: f.launchDate || null,
    possessionDate: f.possessionDate || null,
    ...(land !== null
      ? { totalLandArea: { value: land, unit: f.landUnit || "acre" } }
      : {}),
    totalTowers: num(f.totalTowers),
    totalFloors: num(f.totalFloors),
    totalUnits: num(f.totalUnits),
    ...(Object.keys(nearby).length ? { nearby } : {}),
    nearbyMetro: f.nearbyMetro,
    nearbySchool: f.nearbySchool,
    nearbyHospital: f.nearbyHospital,
    amenities: f.amenities,
    parking: f.parking,
    images: f.images,
    masterPlanUrl: f.masterPlanUrl.trim(),
    reraNumber: f.reraNumber.trim(),
    reraAuthority: f.reraAuthority.trim(),
    reraWebsite: f.reraWebsite.trim(),
    phases: f.phases
      .filter((p) => p.name.trim())
      .map((p) => ({
        ...withId(p),
        name: p.name.trim(),
        reraNumber: p.reraNumber.trim(),
        reraAuthority: p.reraAuthority.trim(),
        reraWebsite: p.reraWebsite.trim(),
        registrationDate: p.registrationDate || null,
        proposedCompletionDate: p.proposedCompletionDate || null,
        status: p.status.trim(),
        towerNames: p.towerNames,
        notes: p.notes.trim(),
        ...withSource(p),
      })),
    legalDocuments: f.legalDocuments
      .filter((d) => d.name.trim())
      .map((d) => ({
        ...withId(d),
        category: d.category,
        name: d.name.trim(),
        number: d.number.trim(),
        issuedBy: d.issuedBy.trim(),
        issuedDate: d.issuedDate || null,
        expiryDate: d.expiryDate || null,
        phaseName: d.phaseName.trim(),
        url: d.url.trim(),
      })),
    configurations: f.configurations
      .filter((c) => c.name.trim())
      .map(configToPayload),
    towers: f.towers.filter(towerHasData).map((t) => ({
      name: t.name.trim(),
      number: t.number.trim(),
      totalFloors: num(t.totalFloors),
      status: t.status,
      phaseName: t.phaseName,
      configurationNames: t.configurationNames,
      amenities: textToList(t.amenitiesText),
      specifications: t.specifications
        .filter((x) => x.label.trim() || x.value.trim())
        .map((x) => ({
          category: x.category.trim() || "Other",
          label: x.label.trim(),
          value: x.value.trim(),
        })),
      unitTypes: t.unitTypes,
      superBuiltUpMin: num(t.superBuiltUpMin),
      superBuiltUpMax: num(t.superBuiltUpMax),
      carpetMin: num(t.carpetMin),
      carpetMax: num(t.carpetMax),
      ...inventoryPayload(t), // _id, ratePerSqft, unitMix (existing inventory flow, unchanged)
      ...withSource(t),
    })),
    specifications: f.specifications
      .filter((x) => x.label.trim() || x.value.trim())
      .map((x) => ({
        category: x.category.trim() || "Other",
        label: x.label.trim(),
        value: x.value.trim(),
      })),
    charges: {
      basePrice: num(charges.basePrice),
      priceMin: num(charges.priceMin),
      priceMax: num(charges.priceMax),
      ratePerSqft: num(charges.ratePerSqft),
      plc: num(charges.plc),
      clubCharges: num(charges.clubCharges),
      parkingCharges: num(charges.parkingCharges),
      maintenanceCharges: num(charges.maintenanceCharges),
      ...(charges.maintenanceBasis
        ? { maintenanceBasis: charges.maintenanceBasis }
        : {}),
      gstPercent: num(charges.gstPercent),
      registrationCharges: num(charges.registrationCharges),
      otherCharges: otherChargesPayload(charges.otherCharges),
      paymentPlans: charges.paymentPlans
        .map((pl) => ({
          name: pl.name.trim(),
          notes: pl.notes.trim(),
          milestones: pl.milestones
            .filter((m) => m.label.trim() || m.percent !== "")
            .map((m) => ({ label: m.label.trim(), percent: num(m.percent) })),
        }))
        .filter((pl) => pl.name || pl.milestones.length),
      notes: charges.notes.trim(),
    },
    units: f.units
      .filter((u) => u.unitNumber.trim())
      .map((u) => ({
        ...withId(u),
        unitNumber: u.unitNumber.trim(),
        towerName: u.towerName,
        floorNumber: num(u.floorNumber),
        configurationName: u.configurationName,
        area: num(u.area),
        carpetArea: num(u.carpetArea),
        balconyArea: num(u.balconyArea),
        facing: u.facing.trim(),
        status: u.status || "available",
        price: num(u.price),
        parking: u.parking.trim(),
        notes: u.notes.trim(),
      })),
    // blank = the server works it out from the configurations
    budgetMin: num(f.budgetMin),
    budgetMax: num(f.budgetMax),
    isActive: f.isActive,
    ...(isOwner ? { assignedTo: f.assignedTo || null } : {}),
    ...(isAE
      ? {
          permitNumber: f.permitNumber,
          permitExpiry: f.permitExpiry || null,
          permitQrUrl: f.permitQrUrl,
          developerName: f.developerName,
          handoverDate: f.handoverDate || null,
          isFreehold: f.isFreehold === "" ? null : f.isFreehold === "true",
          serviceChargePerSqft: num(f.serviceChargePerSqft),
          escrowAccountNote: f.escrowAccountNote,
        }
      : {}),
    ...(f.brochureExtraction
      ? { brochureExtraction: f.brochureExtraction }
      : {}),
  };
  // New project: leave empty lists out. Edit: send them (an empty list clears what was saved).
  if (!isEdit) {
    for (const k of [
      "phases",
      "legalDocuments",
      "configurations",
      "towers",
      "specifications",
      "units",
    ]) {
      if (!payload[k].length) delete payload[k];
    }
  }
  return payload;
}

/* ------------------------------ validation ------------------------------ */

const need = (errs, k, ok, msg) => {
  if (!ok) errs[k] = msg;
};
const optNum = (
  errs,
  k,
  v,
  { min = 0, positive = false, integer = false, max, label = "Value" } = {},
) => {
  if (v === "" || v === null || v === undefined) return;
  const n = num(v);
  if (n === null) return void (errs[k] = `${label} must be a number`);
  if (positive && !(n > 0))
    return void (errs[k] = `${label} must be greater than 0`);
  if (n < min) return void (errs[k] = `${label} cannot be negative`);
  if (integer && !isInt(n))
    return void (errs[k] = `${label} must be a whole number`);
  if (max !== undefined && n > max)
    errs[k] = `${label} cannot be more than ${max}`;
};
const dupes = (items, getName) => {
  const seen = new Map();
  const out = new Set();
  items.forEach((it, i) => {
    const k = key(getName(it));
    if (!k) return;
    if (seen.has(k)) out.add(i);
    seen.set(k, true);
  });
  return out;
};

/** Errors for ONE step (1..8). Keys like "projectName", "configurations.0.name". Empty object = OK. */
export function validateBuilderStep(step, f) {
  const e = {};
  const towerNames = new Set(f.towers.map((t) => key(t.name)).filter(Boolean));
  const phaseNames = new Set(f.phases.map((p) => key(p.name)).filter(Boolean));
  const configNames = new Set(
    f.configurations.map((c) => key(c.name)).filter(Boolean),
  );

  if (step === 1) {
    need(e, "projectName", f.projectName.trim(), "Project name is required");
    if (f.website.trim())
      need(
        e,
        "website",
        isHttpUrl(f.website.trim()),
        "Enter a valid link starting with http(s)://",
      );
    if (f.mapsLink.trim())
      need(
        e,
        "mapsLink",
        isHttpUrl(f.mapsLink.trim()),
        "Enter a valid link starting with http(s)://",
      );
    need(e, "launchDate", validDate(f.launchDate), "Enter a valid date");
    need(
      e,
      "possessionDate",
      validDate(f.possessionDate),
      "Enter a valid date",
    );
    if (f.pinCode.trim().length > 12) e.pinCode = "PIN code is too long";
    optNum(e, "landValue", f.landValue, { positive: true, label: "Land area" });
    for (const k of ["totalTowers", "totalFloors", "totalUnits"])
      optNum(e, k, f[k], { integer: true, label: "Count" });
  }

  if (step === 2) {
    const dup = dupes(f.configurations, (c) => c.name);
    f.configurations.forEach((c, i) => {
      const p = `configurations.${i}`;
      need(
        e,
        `${p}.name`,
        c.name.trim(),
        "Configuration name is required (e.g. Type A)",
      );
      if (dup.has(i))
        e[`${p}.name`] =
          "This name is already used. Use a different name, e.g. Type B";
      if (c.bhk !== "") {
        const n = num(c.bhk);
        if (n === null || n < 0 || n > 20 || !isInt(n * 2))
          e[`${p}.bhk`] = "BHK must be 0 (studio), 1, 2, 2.5 ...";
      }
      for (const k of [
        "bedroomCount",
        "toiletCount",
        "attachedToilets",
        "commonToilets",
        "balconyCount",
      ]) {
        optNum(e, `${p}.${k}`, c[k], {
          integer: true,
          max: 50,
          label: "Count",
        });
      }
      for (const k of [
        "superBuiltUpArea",
        "builtUpArea",
        "carpetArea",
        "balconyArea",
      ]) {
        optNum(e, `${p}.${k}`, c[k], { positive: true, label: "Area" });
      }
      c.otherAreas.forEach((o, j) => {
        if (o.value !== "")
          optNum(e, `${p}.otherAreas.${j}`, o.value, {
            positive: true,
            label: "Area",
          });
      });
      c.rooms.forEach((r, j) => {
        const n = num(r.count);
        if (r.type.trim() && (n === null || !isInt(n) || n < 1))
          e[`${p}.rooms.${j}`] = "Room count must be 1 or more";
      });
      for (const k of [
        "startingPrice",
        "maxPrice",
        "baseRatePerSqft",
        "plc",
        "floorRise",
      ])
        optNum(e, `${p}.${k}`, c[k], { label: "Amount" });
      if (
        num(c.startingPrice) !== null &&
        num(c.maxPrice) !== null &&
        num(c.startingPrice) > num(c.maxPrice)
      ) {
        e[`${p}.startingPrice`] =
          "Starting price cannot be more than maximum price";
      }
    });
  }

  if (step === 3) {
    f.towers.forEach((t, i) => {
      const p = `towers.${i}`;
      if (towerHasData(t))
        need(e, `${p}.name`, t.name.trim(), "Tower name is required");
      optNum(e, `${p}.totalFloors`, t.totalFloors, {
        integer: true,
        label: "Floors",
      });
      if (t.phaseName && f.phases.length)
        need(
          e,
          `${p}.phaseName`,
          phaseNames.has(key(t.phaseName)),
          "This phase does not exist",
        );
    });
    const tdup = dupes(f.towers, (t) => t.name);
    tdup.forEach(
      (i) => (e[`towers.${i}.name`] = "Two towers have the same name"),
    );
    validateInventory(f.towers, e); // existing unit-mix rules (keys are tower.key_unit.key)
    const seen = new Set();
    f.units.forEach((u, i) => {
      const p = `units.${i}`;
      need(
        e,
        `${p}.unitNumber`,
        u.unitNumber.trim(),
        "Unit number is required",
      );
      const k = `${key(u.towerName)}|${key(u.unitNumber)}`;
      if (u.unitNumber.trim() && seen.has(k))
        e[`${p}.unitNumber`] = "This unit is already added";
      seen.add(k);
      if (u.towerName && towerNames.size)
        need(
          e,
          `${p}.towerName`,
          towerNames.has(key(u.towerName)),
          "This tower does not exist",
        );
      if (u.configurationName && configNames.size)
        need(
          e,
          `${p}.configurationName`,
          configNames.has(key(u.configurationName)),
          "This configuration does not exist",
        );
      optNum(e, `${p}.floorNumber`, u.floorNumber, {
        min: -5,
        integer: true,
        label: "Floor",
      });
      for (const k2 of ["area", "carpetArea", "balconyArea"])
        optNum(e, `${p}.${k2}`, u[k2], { positive: true, label: "Area" });
      optNum(e, `${p}.price`, u.price, { label: "Price" });
    });
  }

  if (step === 4) {
    f.specifications.forEach((x, i) => {
      if ((x.label.trim() || x.value.trim()) && !x.category.trim())
        e[`specifications.${i}.category`] = "Choose a category";
    });
  }

  if (step === 5) {
    if (f.reraWebsite.trim())
      need(
        e,
        "reraWebsite",
        isHttpUrl(f.reraWebsite.trim()),
        "Enter a valid link starting with http(s)://",
      );
    const dup = dupes(f.phases, (p) => p.name);
    f.phases.forEach((p, i) => {
      const k = `phases.${i}`;
      need(e, `${k}.name`, p.name.trim(), "Phase name is required");
      if (dup.has(i)) e[`${k}.name`] = "Two phases have the same name";
      if (p.reraWebsite.trim())
        need(
          e,
          `${k}.reraWebsite`,
          isHttpUrl(p.reraWebsite.trim()),
          "Enter a valid link starting with http(s)://",
        );
      need(
        e,
        `${k}.registrationDate`,
        validDate(p.registrationDate),
        "Enter a valid date",
      );
      need(
        e,
        `${k}.proposedCompletionDate`,
        validDate(p.proposedCompletionDate),
        "Enter a valid date",
      );
    });
    f.legalDocuments.forEach((d, i) => {
      const k = `legalDocuments.${i}`;
      need(e, `${k}.name`, d.name.trim(), "Document name is required");
      if (d.url.trim())
        need(
          e,
          `${k}.url`,
          isHttpUrl(d.url.trim()),
          "Enter a valid link starting with http(s)://",
        );
      need(e, `${k}.issuedDate`, validDate(d.issuedDate), "Enter a valid date");
      need(e, `${k}.expiryDate`, validDate(d.expiryDate), "Enter a valid date");
    });
  }

  if (step === 6) {
    const c = f.charges;
    for (const k of [
      "basePrice",
      "priceMin",
      "priceMax",
      "ratePerSqft",
      "plc",
      "clubCharges",
      "parkingCharges",
      "maintenanceCharges",
      "registrationCharges",
    ]) {
      optNum(e, `charges.${k}`, c[k], { label: "Amount" });
    }
    optNum(e, "charges.gstPercent", c.gstPercent, { max: 100, label: "GST" });
    if (
      num(c.priceMin) !== null &&
      num(c.priceMax) !== null &&
      num(c.priceMin) > num(c.priceMax)
    )
      e["charges.priceMin"] = "Minimum price cannot be more than maximum price";
    optNum(e, "budgetMin", f.budgetMin, { label: "Amount" });
    optNum(e, "budgetMax", f.budgetMax, { label: "Amount" });
    if (
      num(f.budgetMin) !== null &&
      num(f.budgetMax) !== null &&
      num(f.budgetMin) > num(f.budgetMax)
    )
      e.budgetMin = "Minimum price cannot be more than maximum price";
    c.otherCharges.forEach((o, i) => {
      if (o.label.trim())
        optNum(e, `charges.otherCharges.${i}`, o.amount, { label: "Amount" });
    });
    c.paymentPlans.forEach((pl, i) => {
      let total = 0;
      pl.milestones.forEach((m, j) => {
        if (m.percent === "") return;
        const n = num(m.percent);
        if (n === null || n < 0 || n > 100)
          e[`charges.paymentPlans.${i}.milestones.${j}`] =
            "Percent must be between 0 and 100";
        else total += n;
      });
      if (total > 100.0001)
        e[`charges.paymentPlans.${i}.total`] =
          "Milestones add up to more than 100%";
    });
  }

  if (step === 7) {
    if (f.masterPlanUrl.trim())
      need(
        e,
        "masterPlanUrl",
        isHttpUrl(f.masterPlanUrl.trim()),
        "Enter a valid link starting with http(s)://",
      );
    f.images.forEach((u, i) =>
      need(e, `images.${i}`, isHttpUrl(u), "Image link is not valid"),
    );
  }
  return e;
}

/** First step that has an error (1..7), or 0 if everything is valid. */
export function firstInvalidStep(f) {
  for (let step = 1; step <= 7; step += 1) {
    if (Object.keys(validateBuilderStep(step, f)).length) return step;
  }
  return 0;
}

/** Which step shows an error key (to jump the user there from the Review step). */
export function stepOfError(errKey) {
  const k = String(errKey);
  if (k.startsWith("configurations")) return 2;
  if (k.startsWith("towers") || k.startsWith("units")) return 3;
  if (k.startsWith("specifications")) return 4;
  if (
    k.startsWith("phases") ||
    k.startsWith("legalDocuments") ||
    k === "reraWebsite"
  )
    return 5;
  if (k.startsWith("charges") || k === "budgetMin" || k === "budgetMax")
    return 6;
  if (k.startsWith("images") || k === "masterPlanUrl") return 7;
  if (/^[a-z0-9]+_/i.test(k) && !k.includes(".")) return 3; // inventory keys: <towerKey>_rate / <towerKey>_<unitKey>
  return 1;
}

/** Short counts for the Review step. */
export function summarizeBuilderForm(f) {
  return {
    configurations: f.configurations.filter((c) => c.name.trim()).length,
    towers: f.towers.filter(towerHasData).length,
    phases: f.phases.filter((p) => p.name.trim()).length,
    units: f.units.filter((u) => u.unitNumber.trim()).length,
    amenities: f.amenities.length,
    specifications: f.specifications.filter(
      (x) => x.label.trim() || x.value.trim(),
    ).length,
    floorPlans: f.configurations.reduce(
      (n, c) => n + c.floorPlanUrls.length,
      0,
    ),
  };
}
