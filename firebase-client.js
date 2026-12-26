// ==========================================================================
// Diwan Atelier — Shared Firebase Client (ESM CDN Modular SDK v11.4.0)
// Handles Google Auth, Firestore CRUD, client image compression, and public
// portfolio hydration across all multi-page HTML views.
// ==========================================================================
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

let cachedInit = null;

export async function initFirebase() {
  if (cachedInit) return cachedInit;
  const cfg = await fetch('./firebase-applet-config.json').then((r) => {
    if (!r.ok) throw new Error('Unable to load firebase-applet-config.json');
    return r.json();
  });
  const app = getApps().length ? getApp() : initializeApp(cfg);
  // Always pass cfg.firestoreDatabaseId explicitly (never rely on '(default)')
  const db = getFirestore(app, cfg.firestoreDatabaseId);
  const auth = getAuth(app);
  const googleProvider = new GoogleAuthProvider();

  function handleFirestoreError(error, operationType, path) {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid || null,
        email: auth.currentUser?.email || null,
        emailVerified: auth.currentUser?.emailVerified ?? null,
        isAnonymous: auth.currentUser?.isAnonymous ?? null,
        tenantId: auth.currentUser?.tenantId || null,
        providerInfo:
          auth.currentUser?.providerData?.map((p) => ({
            providerId: p.providerId,
            email: p.email,
          })) || [],
      },
      operationType,
      path,
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  // Startup connectivity check (non-blocking)
  if (typeof window !== 'undefined') {
    getDocFromServer(doc(db, 'test', 'connection')).catch((error) => {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
      }
    });
  }

  cachedInit = { app, db, auth, googleProvider, cfg, handleFirestoreError };
  return cachedInit;
}

export function isValidId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(id);
}

export function isSafeImageUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  return (
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)
  );
}

export function sanitizeStr(val, maxLen) {
  return String(val ?? '').trim().slice(0, maxLen);
}

export function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Resizes and compresses an uploaded image file in-browser so it fits comfortably
 * inside Firestore's document size limits with crisp web quality.
 */
export function compressImageFile(file, { maxDim = 1080, quality = 0.76, maxBytes = 250000, preferPng = false } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let mime = preferPng && file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        let dataUrl = canvas.toDataURL(mime, quality);

        // Iteratively step down quality / dimensions if still over budget
        let q = quality;
        let stepW = width;
        let stepH = height;
        let attempts = 0;
        while (dataUrl.length > maxBytes && attempts < 6) {
          attempts++;
          if (mime === 'image/png') {
            mime = 'image/jpeg';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, stepW, stepH);
            ctx.drawImage(img, 0, 0, stepW, stepH);
          } else {
            q = Math.max(0.42, q - 0.1);
            if (q <= 0.45) {
              stepW = Math.max(200, Math.round(stepW * 0.78));
              stepH = Math.max(200, Math.round(stepH * 0.78));
              canvas.width = stepW;
              canvas.height = stepH;
              ctx.drawImage(img, 0, 0, stepW, stepH);
            }
          }
          dataUrl = canvas.toDataURL(mime, q);
        }

        if (dataUrl.length > maxBytes) {
          reject(new Error('Image is still too large after compression. Try a smaller photo or paste an HTTPS URL.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ==========================================================================
// STUDIO & PROJECT CRUD (used by dashboard.html)
// ==========================================================================
export async function fetchStudio(ownerId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}`;
  try {
    const snap = await getDoc(doc(db, 'studios', ownerId));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveStudio(ownerId, payload, isNew) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}`;
  const cleanLogo = sanitizeStr(payload.logoUrl, 180000);
  if (cleanLogo && !isSafeImageUrl(cleanLogo)) {
    throw new Error('Logo must be an http(s) URL or a compressed PNG/JPEG/WebP image.');
  }

  const baseData = {
    studioNameEn: sanitizeStr(payload.studioNameEn, 80),
    studioNameKu: sanitizeStr(payload.studioNameKu, 80),
    studioNameAr: sanitizeStr(payload.studioNameAr, 80),
    wordmarkEn: sanitizeStr(payload.wordmarkEn, 24),
    wordmarkKu: sanitizeStr(payload.wordmarkKu, 24),
    wordmarkAr: sanitizeStr(payload.wordmarkAr, 24),
    architectNameEn: sanitizeStr(payload.architectNameEn, 80),
    architectNameKu: sanitizeStr(payload.architectNameKu, 80),
    architectNameAr: sanitizeStr(payload.architectNameAr, 80),
    logoUrl: cleanLogo,
    heroHeadlineEn: sanitizeStr(payload.heroHeadlineEn, 600),
    heroHeadlineKu: sanitizeStr(payload.heroHeadlineKu, 600),
    heroHeadlineAr: sanitizeStr(payload.heroHeadlineAr, 600),
    aboutBioEn: sanitizeStr(payload.aboutBioEn, 1200),
    aboutBioKu: sanitizeStr(payload.aboutBioKu, 1200),
    aboutBioAr: sanitizeStr(payload.aboutBioAr, 1200),
    regionEn: sanitizeStr(payload.regionEn, 80),
    regionKu: sanitizeStr(payload.regionKu, 80),
    regionAr: sanitizeStr(payload.regionAr, 80),
    publicEmail: sanitizeStr(payload.publicEmail, 120),
    instagramHandle: sanitizeStr(payload.instagramHandle, 80),
    licenseNumber: sanitizeStr(payload.licenseNumber, 60),
    yearsExperience: sanitizeStr(payload.yearsExperience, 24),
    completedAreaSqm: sanitizeStr(payload.completedAreaSqm, 40),
    teamSize: sanitizeStr(payload.teamSize, 24),
    certifications: sanitizeStr(payload.certifications, 300),
    isPublished: Boolean(payload.isPublished),
    updatedAt: serverTimestamp(),
  };

  if (!baseData.studioNameEn) {
    throw new Error('English studio name is required.');
  }

  try {
    const ref = doc(db, 'studios', ownerId);
    if (isNew) {
      await setDoc(ref, {
        ownerId,
        ...baseData,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, baseData);
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function listProjects(ownerId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/projects`;
  try {
    const q = query(collection(db, 'studios', ownerId, 'projects'), orderBy('sortOrder', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveProject(ownerId, projectId, payload) {
  const { db, handleFirestoreError } = await initFirebase();
  const cleanUrl = sanitizeStr(payload.imageUrl, 350000);
  if (!cleanUrl || !isSafeImageUrl(cleanUrl)) {
    throw new Error('A valid cover photo (upload or http(s) URL) is required.');
  }

  const cleanFloorplan = sanitizeStr(payload.floorplanUrl, 260000);
  if (cleanFloorplan && !isSafeImageUrl(cleanFloorplan)) {
    throw new Error('Floorplan must be an http(s) URL or a compressed PNG/JPEG/WebP image.');
  }

  const validCats = ['Residential', 'Hospitality', 'Heritage', 'Cultural'];
  const cat = validCats.includes(payload.category) ? payload.category : 'Residential';
  const validStatuses = ['', 'Concept', 'Schematic', 'Construction', 'Completed'];
  const projStatus = validStatuses.includes(payload.projectStatus) ? payload.projectStatus : '';
  const order = Math.max(0, Math.min(999, Number(payload.sortOrder) || 0));

  const fields = {
    titleEn: sanitizeStr(payload.titleEn, 100),
    titleKu: sanitizeStr(payload.titleKu, 100),
    titleAr: sanitizeStr(payload.titleAr, 100),
    category: cat,
    typologyEn: sanitizeStr(payload.typologyEn, 80),
    typologyKu: sanitizeStr(payload.typologyKu, 80),
    typologyAr: sanitizeStr(payload.typologyAr, 80),
    locationEn: sanitizeStr(payload.locationEn, 80),
    locationKu: sanitizeStr(payload.locationKu, 80),
    locationAr: sanitizeStr(payload.locationAr, 80),
    year: sanitizeStr(payload.year, 12),
    descriptionEn: sanitizeStr(payload.descriptionEn, 1000),
    descriptionKu: sanitizeStr(payload.descriptionKu, 1000),
    descriptionAr: sanitizeStr(payload.descriptionAr, 1000),
    projectStatus: projStatus,
    areaSqm: sanitizeStr(payload.areaSqm, 32),
    structuralSystem: sanitizeStr(payload.structuralSystem, 120),
    leadEngineer: sanitizeStr(payload.leadEngineer, 100),
    clientName: sanitizeStr(payload.clientName, 100),
    floorplanUrl: cleanFloorplan,
    imageUrl: cleanUrl,
    sortOrder: order,
    updatedAt: serverTimestamp(),
  };

  if (!fields.titleEn) {
    throw new Error('English project title is required.');
  }

  try {
    if (projectId) {
      await updateDoc(doc(db, 'studios', ownerId, 'projects', projectId), fields);
      return projectId;
    } else {
      const ref = await addDoc(collection(db, 'studios', ownerId, 'projects'), {
        ownerId,
        ...fields,
        createdAt: serverTimestamp(),
      });
      return ref.id;
    }
  } catch (err) {
    handleFirestoreError(
      err,
      projectId ? OperationType.UPDATE : OperationType.CREATE,
      projectId ? `studios/${ownerId}/projects/${projectId}` : `studios/${ownerId}/projects`
    );
  }
}

export async function removeProject(ownerId, projectId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'studios', ownerId, 'projects', projectId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function listInquiries(ownerId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/inquiries`;
  try {
    const q = query(collection(db, 'studios', ownerId, 'inquiries'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(ownerId, inquiryId, status) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/inquiries/${inquiryId}`;
  if (!['new', 'reviewed', 'archived'].includes(status)) return;
  try {
    await updateDoc(doc(db, 'studios', ownerId, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeInquiry(ownerId, inquiryId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'studios', ownerId, 'inquiries', inquiryId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function submitPublicInquiry(ownerId, payload) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = `studios/${ownerId}/inquiries`;
  try {
    await addDoc(collection(db, 'studios', ownerId, 'inquiries'), {
      clientName: sanitizeStr(payload.clientName, 100),
      clientEmail: sanitizeStr(payload.clientEmail, 120),
      location: sanitizeStr(payload.location, 120),
      scope: sanitizeStr(payload.scope, 80),
      budget: sanitizeStr(payload.budget, 60),
      notes: sanitizeStr(payload.notes, 1500),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function setDefaultShowcaseStudio(studioId) {
  const { db, handleFirestoreError } = await initFirebase();
  const path = 'site/showcase';
  try {
    await setDoc(doc(db, 'site', 'showcase'), {
      studioId,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function signInGoogle() {
  const { auth, googleProvider } = await initFirebase();
  return signInWithPopup(auth, googleProvider);
}

export async function logOutGoogle() {
  const { auth } = await initFirebase();
  return signOut(auth);
}

export async function watchAuth(callback) {
  const { auth } = await initFirebase();
  return onAuthStateChanged(auth, callback);
}

// ==========================================================================
// PUBLIC PORTFOLIO HYDRATION (auto-runs on portfolio pages when imported)
// ==========================================================================
const ACTIVE_STUDIO_SESSION_KEY = 'diwan_active_studio_id';

export async function resolveActiveStudioId() {
  const urlParam = new URLSearchParams(window.location.search).get('studio');
  if (urlParam && isValidId(urlParam)) {
    try { sessionStorage.setItem(ACTIVE_STUDIO_SESSION_KEY, urlParam); } catch {}
    return urlParam;
  }
  try {
    const saved = sessionStorage.getItem(ACTIVE_STUDIO_SESSION_KEY);
    if (saved && isValidId(saved)) return saved;
  } catch {}
  try {
    const { db } = await initFirebase();
    const snap = await getDoc(doc(db, 'site', 'showcase'));
    if (snap.exists() && isValidId(snap.data().studioId)) {
      return snap.data().studioId;
    }
  } catch {
    // Public fallback gracefully uses built-in template content
  }
  return null;
}

export async function loadActivePortfolio() {
  const studioId = await resolveActiveStudioId();
  if (!studioId) return null;
  try {
    const { db } = await initFirebase();
    const studioSnap = await getDoc(doc(db, 'studios', studioId));
    if (!studioSnap.exists()) return null;
    const studio = { id: studioSnap.id, ...studioSnap.data() };
    const projQ = query(collection(db, 'studios', studioId, 'projects'), orderBy('sortOrder', 'asc'), limit(50));
    const projSnap = await getDocs(projQ);
    const projects = projSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { studioId, studio, projects };
  } catch {
    return null;
  }
}

function pickLocalized(obj, baseKey, lang, fallback) {
  const suf = lang === 'ku' ? 'Ku' : lang === 'ar' ? 'Ar' : 'En';
  return obj[baseKey + suf] || obj[baseKey + 'En'] || fallback || '';
}

function renderBrandLogoInHeader(studio, lang) {
  const headerInner = document.querySelector('.site-header-inner');
  if (!headerInner) return;
  const studioName = pickLocalized(studio, 'studioName', lang, 'Diwan Atelier');
  const logoUrl = studio.logoUrl && isSafeImageUrl(studio.logoUrl) ? studio.logoUrl : '';

  let brandAnchor = headerInner.querySelector('.site-live-brand');
  if (!brandAnchor) {
    brandAnchor = document.createElement('a');
    brandAnchor.href = `./index.html?studio=${encodeURIComponent(studio.id)}`;
    brandAnchor.className = 'site-live-brand';
    headerInner.insertBefore(brandAnchor, headerInner.firstChild);
    headerInner.classList.add('has-live-brand');
  }
  brandAnchor.innerHTML = '';
  if (logoUrl) {
    const img = document.createElement('img');
    img.src = logoUrl;
    img.alt = studioName;
    img.className = 'site-live-logo';
    brandAnchor.appendChild(img);
  }
  const span = document.createElement('span');
  span.className = 'site-live-brand-name';
  span.textContent = studioName;
  brandAnchor.appendChild(span);
}

export function applyLiveStudioToPage(data) {
  if (!data || !data.studio) return;
  const { studio, projects, studioId } = data;
  const lang = window.DIWAN_I18N ? window.DIWAN_I18N.getLang() : 'en';

  const studioName = pickLocalized(studio, 'studioName', lang, '');
  const wordmark = pickLocalized(studio, 'wordmark', lang, studioName ? studioName.split(' ')[0].toUpperCase() : '');
  const architectName = pickLocalized(studio, 'architectName', lang, '');
  const heroHeadline = pickLocalized(studio, 'heroHeadline', lang, '');
  const aboutBio = pickLocalized(studio, 'aboutBio', lang, '');
  const region = pickLocalized(studio, 'region', lang, '');

  // Keep studio query param exposed for inquiries.html submissions
  window.DIWAN_ACTIVE_STUDIO = { studioId, studio, projects };

  // Inject header logo + studio name cleanly
  renderBrandLogoInHeader(studio, lang);

  // Override shared i18n BRAND strings for current lang so language switches stay consistent
  if (window.DIWAN_I18N) {
    ['en', 'ku', 'ar'].forEach((l) => {
      const sn = pickLocalized(studio, 'studioName', l, window.DIWAN_I18N.BRAND[l].studio);
      const wm = pickLocalized(studio, 'wordmark', l, sn.split(' ')[0]);
      const an = pickLocalized(studio, 'architectName', l, window.DIWAN_I18N.BRAND[l].architect);
      const rg = pickLocalized(studio, 'region', l, window.DIWAN_I18N.BRAND[l].region);
      window.DIWAN_I18N.BRAND[l].studio = sn;
      window.DIWAN_I18N.BRAND[l].wordmark = wm;
      window.DIWAN_I18N.BRAND[l].fullUpper = sn.toUpperCase();
      window.DIWAN_I18N.BRAND[l].architect = an;
      window.DIWAN_I18N.BRAND[l].region = rg;
      if (studio.publicEmail) window.DIWAN_I18N.BRAND[l].email = studio.publicEmail;
    });
  }

  // Footer wordmark + logo
  const wmEl = document.querySelector('.footer-wordmark');
  if (wmEl && wordmark) {
    wmEl.textContent = wordmark;
    wmEl.setAttribute('aria-label', studioName);
  }
  const caseBrand = document.querySelector('.case-footer-brand');
  if (caseBrand && studioName) caseBrand.textContent = studioName;
  const caseNote = document.querySelector('.case-footer-note');
  if (caseNote && region) caseNote.textContent = region;

  // Footer email & Instagram
  if (studio.publicEmail) {
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.setAttribute('data-copy-email', studio.publicEmail);
    });
    document.querySelectorAll('.direct-email-link').forEach((a) => {
      a.href = `mailto:${studio.publicEmail}`;
      a.textContent = studio.publicEmail;
    });
  }
  if (studio.instagramHandle) {
    document.querySelectorAll('[data-social="Instagram"]').forEach((btn) => {
      btn.setAttribute('data-handle', studio.instagramHandle);
    });
  }

  // Hero headline on index.html
  const heroEl = document.querySelector('.hero-headline');
  if (heroEl && heroHeadline) {
    heroEl.textContent = heroHeadline;
  }

  // About bio on about.html
  const leadEssay = document.querySelector('.about-lead-essay');
  if (leadEssay && aboutBio) {
    leadEssay.textContent = aboutBio;
  }
  const aboutKicker = document.querySelector('.about-chapter-kicker');
  if (aboutKicker && region) {
    aboutKicker.textContent = region;
  }
  const aboutFolio = document.querySelector('.about-folio-bar span:last-child');
  if (aboutFolio && studioName) {
    aboutFolio.textContent = studioName;
  }

  // Render live engineering credentials strip on about.html when provided
  if (leadEssay) {
    const hasCreds = studio.licenseNumber || studio.yearsExperience || studio.completedAreaSqm || studio.teamSize || studio.certifications;
    let strip = document.getElementById('live-eng-credentials');
    if (hasCreds) {
      if (!strip) {
        strip = document.createElement('div');
        strip.id = 'live-eng-credentials';
        strip.className = 'eng-credentials-strip';
        leadEssay.parentElement?.insertBefore(strip, leadEssay.nextSibling);
      }
      const lbl = lang === 'ku'
        ? { lic: 'مۆڵەتی ئەندازیاری', yrs: 'ساڵانی ئەزموون', area: 'کۆی ڕووبەری جێبەجێکراو', team: 'ئەندامانی تیم', cert: 'بڕوانامە و ئەندامێتی' }
        : lang === 'ar'
          ? { lic: 'رقم الترخيص الهندسي', yrs: 'سنوات الخبرة', area: 'المساحة المنجزة', team: 'فريق العمل', cert: 'الشهادات والعضويات' }
          : { lic: 'Engineering License', yrs: 'Experience', area: 'Built Area', team: 'Team Size', cert: 'Accreditations' };
      const items = [];
      if (studio.licenseNumber) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.lic)}</span><span class="eng-cred-val">${escapeHtml(studio.licenseNumber)}</span></div>`);
      if (studio.yearsExperience) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.yrs)}</span><span class="eng-cred-val">${escapeHtml(studio.yearsExperience)}</span></div>`);
      if (studio.completedAreaSqm) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.area)}</span><span class="eng-cred-val">${escapeHtml(studio.completedAreaSqm)}</span></div>`);
      if (studio.teamSize) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.team)}</span><span class="eng-cred-val">${escapeHtml(studio.teamSize)}</span></div>`);
      if (studio.certifications) items.push(`<div class="eng-cred-certs">${escapeHtml(lbl.cert)}: ${escapeHtml(studio.certifications)}</div>`);
      strip.innerHTML = items.join('');
    }
  }

  // Render live engineering credentials strip on about.html when provided
  if (leadEssay) {
    const hasCreds = studio.licenseNumber || studio.yearsExperience || studio.completedAreaSqm || studio.teamSize || studio.certifications;
    let strip = document.getElementById('live-eng-credentials');
    if (hasCreds) {
      if (!strip) {
        strip = document.createElement('div');
        strip.id = 'live-eng-credentials';
        strip.className = 'eng-credentials-strip';
        leadEssay.parentElement?.insertBefore(strip, leadEssay.nextSibling);
      }
      const lbl = lang === 'ku'
        ? { lic: 'مۆڵەتی ئەندازیاری', yrs: 'ساڵانی ئەزموون', area: 'کۆی ڕووبەری جێبەجێکراو', team: 'ئەندامانی تیم', cert: 'بڕوانامە و ئەندامێتی' }
        : lang === 'ar'
          ? { lic: 'رقم الترخيص الهندسي', yrs: 'سنوات الخبرة', area: 'المساحة المنجزة', team: 'فريق العمل', cert: 'الشهادات والعضويات' }
          : { lic: 'Engineering License', yrs: 'Experience', area: 'Built Area', team: 'Team Size', cert: 'Accreditations' };
      const items = [];
      if (studio.licenseNumber) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.lic)}</span><span class="eng-cred-val">${escapeHtml(studio.licenseNumber)}</span></div>`);
      if (studio.yearsExperience) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.yrs)}</span><span class="eng-cred-val">${escapeHtml(studio.yearsExperience)}</span></div>`);
      if (studio.completedAreaSqm) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.area)}</span><span class="eng-cred-val">${escapeHtml(studio.completedAreaSqm)}</span></div>`);
      if (studio.teamSize) items.push(`<div><span class="eng-cred-label">${escapeHtml(lbl.team)}</span><span class="eng-cred-val">${escapeHtml(studio.teamSize)}</span></div>`);
      if (studio.certifications) items.push(`<div class="eng-cred-certs">${escapeHtml(lbl.cert)}: ${escapeHtml(studio.certifications)}</div>`);
      strip.innerHTML = items.join('');
    }
  }

  // Inquiries direct architect block
  const dirBlock = document.querySelector('.direct-block');
  if (dirBlock && architectName) {
    const roleLabel = window.DIWAN_I18N?.INQUIRIES_DATA?.[lang]?.role || 'Principal Architect';
    const mail = studio.publicEmail || 'hello@diwanatelier.studio';
    dirBlock.innerHTML = `${escapeHtml(architectName)}<br>${escapeHtml(roleLabel)}<br><a href="mailto:${escapeHtml(mail)}" class="direct-email-link">${escapeHtml(mail)}</a>`;
  }

  // Live projects on index.html & work.html (only replace default samples when buyer has added projects!)
  if (projects && projects.length > 0) {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    if (page === '' || page === 'index.html') {
      const folioList = document.getElementById('folio-list');
      if (folioList) {
        folioList.innerHTML = projects
          .map((p, idx) => {
            const title = pickLocalized(p, 'title', lang, p.titleEn);
            const typ = pickLocalized(p, 'typology', lang, p.category);
            const loc = pickLocalized(p, 'location', lang, '');
            const tag = [typ, loc, p.year].filter(Boolean).join(' · ');
            return `
              <li class="folio-row ${idx === 0 ? 'is-active' : ''}" data-live-idx="${idx}" tabindex="0">
                <span class="folio-name">${escapeHtml(title)}</span>
                <span class="folio-mid-note"></span>
                <span class="folio-tag">${escapeHtml(tag)}</span>
              </li>`;
          })
          .join('');

        const pBg = document.getElementById('preview-card-bg');
        const pTitle = document.getElementById('preview-title');
        const pSub = document.getElementById('preview-sub');
        const pLeft = document.getElementById('preview-meta-left');
        const pMid = document.getElementById('preview-meta-mid');
        const pRight = document.getElementById('preview-meta-right');
        const pCard = document.getElementById('preview-card');

        const showLivePreview = (idx) => {
          const p = projects[idx];
          if (!p) return;
          folioList.querySelectorAll('.folio-row').forEach((r, i) => r.classList.toggle('is-active', i === idx));
          if (pTitle) pTitle.textContent = pickLocalized(p, 'title', lang, p.titleEn);
          if (pSub) pSub.textContent = pickLocalized(p, 'description', lang, '');
          if (pLeft) pLeft.textContent = pickLocalized(p, 'typology', lang, p.category);
          if (pMid) pMid.textContent = pickLocalized(p, 'location', lang, '');
          if (pRight) pRight.textContent = p.year || '';
          if (pBg && isSafeImageUrl(p.imageUrl)) pBg.src = p.imageUrl;
        };

        showLivePreview(0);
        folioList.querySelectorAll('.folio-row').forEach((row, idx) => {
          row.addEventListener('mouseenter', () => {
            showLivePreview(idx);
            if (pCard && window.innerWidth >= 960) {
              const rowCenterY = row.offsetTop + row.offsetHeight / 2;
              const y = Math.max(0, Math.round(rowCenterY - pCard.offsetHeight / 2));
              pCard.style.transform = `translate3d(${pCard.offsetLeft || 691}px, ${y}px, 0)`;
            }
          });
          row.addEventListener('click', () => {
            window.location.href = `./work.html?studio=${encodeURIComponent(studioId)}`;
          });
        });
      }
    }

    if (page === 'work.html') {
      const stageEl = document.getElementById('work-stage-container');
      const pillsEl = document.getElementById('filter-pills');
      if (pillsEl) pillsEl.style.display = 'none';
      if (stageEl) {
        const statusLabels = {
          en: { Concept: 'Concept', Schematic: 'Schematic', Construction: 'Under Construction', Completed: 'Completed' },
          ku: { Concept: 'بیرۆکەی سەرەتایی', Schematic: 'نەخشەسازی', Construction: 'لە جێبەجێکردندایە', Completed: 'تەواوبووە' },
          ar: { Concept: 'مفهوم أولي', Schematic: 'تصميم أولي', Construction: 'قيد التنفيذ', Completed: 'مكتمل' },
        }[lang] || {};
        const btnLabel = lang === 'ku' ? 'بینینی نەخشە و زانیاری تەکنیکی' : lang === 'ar' ? 'عرض المخطط والمواصفات الفنية' : 'View Blueprint & Specs';

        stageEl.innerHTML = `<div class="work-grid">${projects
          .map((p, idx) => {
            const title = pickLocalized(p, 'title', lang, p.titleEn);
            const typ = pickLocalized(p, 'typology', lang, p.category);
            const loc = pickLocalized(p, 'location', lang, '');
            const desc = pickLocalized(p, 'description', lang, '');
            const sub = [typ, loc, p.year].filter(Boolean).join(' · ');
            const num = String(idx + 1).padStart(2, '0');
            const safeImg = isSafeImageUrl(p.imageUrl) ? p.imageUrl : '';
            const techParts = [
              p.projectStatus ? (statusLabels[p.projectStatus] || p.projectStatus) : '',
              p.areaSqm ? `${p.areaSqm}` : '',
              p.structuralSystem ? p.structuralSystem : '',
            ].filter(Boolean);
            const hasDetails = Boolean(p.floorplanUrl || p.areaSqm || p.structuralSystem || p.leadEngineer || p.clientName || p.projectStatus);
            return `
              <article class="work-card">
                <div class="work-card-media">
                  <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(title)}" loading="lazy">
                  <span class="work-card-num">${num}</span>
                </div>
                <div class="work-card-meta">
                  <div>
                    <h2 class="work-card-title">${escapeHtml(title)}</h2>
                    <p class="work-card-sub">${escapeHtml(sub)}</p>
                    ${techParts.length ? `<p class="work-specs-line">${escapeHtml(techParts.join(' · '))}</p>` : ''}
                  </div>
                </div>
                <p class="work-card-dek">${escapeHtml(desc)}</p>
                ${hasDetails ? `<button type="button" class="work-spec-btn" data-open-spec="${idx}">${escapeHtml(btnLabel)} →</button>` : ''}
              </article>`;
          })
          .join('')}</div>`;

        stageEl.querySelectorAll('[data-open-spec]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = projects[Number(btn.getAttribute('data-open-spec'))];
            if (!p) return;
            openSpecModal(p, lang, statusLabels);
          });
        });
      }
    }
  }
}

function openSpecModal(p, lang, statusLabels) {
  let backdrop = document.getElementById('eng-spec-modal');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'eng-spec-modal';
    backdrop.className = 'eng-modal-backdrop';
    document.body.appendChild(backdrop);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.hidden = true; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !backdrop.hidden) backdrop.hidden = true; });
  }
  const title = pickLocalized(p, 'title', lang, p.titleEn);
  const loc = pickLocalized(p, 'location', lang, '');
  const lbl = lang === 'ku'
    ? { status: 'دۆخی پڕۆژە', area: 'ڕووبەر', struct: 'سیستەمی ستڕاکچەر', eng: 'ئەندازیاری سەرپەرشت', client: 'خاوەنکار', bp: 'نەخشە / بلۆپرینت' }
    : lang === 'ar'
      ? { status: 'حالة المشروع', area: 'المساحة', struct: 'النظام الإنشائي', eng: 'المهندس المسؤول', client: 'العميل / المطور', bp: 'المخطط الهندسي' }
      : { status: 'Status', area: 'Built-Up Area', struct: 'Structural System', eng: 'Lead Engineer', client: 'Client / Developer', bp: 'Floorplan / Blueprint' };
  const specs = [
    p.projectStatus ? [lbl.status, statusLabels[p.projectStatus] || p.projectStatus] : null,
    p.areaSqm ? [lbl.area, p.areaSqm] : null,
    p.structuralSystem ? [lbl.struct, p.structuralSystem] : null,
    p.leadEngineer ? [lbl.eng, p.leadEngineer] : null,
    p.clientName ? [lbl.client, p.clientName] : null,
  ].filter(Boolean);
  const safeBp = p.floorplanUrl && isSafeImageUrl(p.floorplanUrl) ? p.floorplanUrl : '';
  backdrop.innerHTML = `
    <div class="eng-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="eng-modal-head">
        <div>
          <h2 class="eng-modal-title">${escapeHtml(title)}</h2>
          <p class="eng-modal-sub">${escapeHtml([p.category, loc, p.year].filter(Boolean).join(' · '))}</p>
        </div>
        <button type="button" class="eng-modal-close" aria-label="Close">×</button>
      </div>
      ${specs.length ? `<div class="eng-modal-grid">${specs.map(([k, v]) => `<div><span class="eng-modal-spec-label">${escapeHtml(k)}</span><span class="eng-modal-spec-val">${escapeHtml(v)}</span></div>`).join('')}</div>` : ''}
      ${safeBp ? `<div><span class="eng-modal-spec-label" style="margin-bottom:8px;">${escapeHtml(lbl.bp)}</span><img src="${escapeHtml(safeBp)}" alt="${escapeHtml(title)} blueprint" class="eng-modal-bp"></div>` : ''}
    </div>`;
  backdrop.querySelector('.eng-modal-close').addEventListener('click', () => { backdrop.hidden = true; });
  backdrop.hidden = false;
}

// Auto-hydrate portfolio pages (skip dashboard.html which manages itself)
const currentFile = window.location.pathname.split('/').pop() || 'index.html';
if (currentFile !== 'dashboard.html') {
  loadActivePortfolio().then((data) => {
    if (!data) return;
    applyLiveStudioToPage(data);
    window.addEventListener('diwan:langchange', () => applyLiveStudioToPage(data));
  });
}

// Export global helper for classic scripts (e.g. inquiries.html form submit)
window.DIWAN_FIREBASE = {
  submitPublicInquiry,
  loadActivePortfolio,
  resolveActiveStudioId,
};
