'use strict';

const albumOrigin = 'https://album.approvedbytheoffice.com';
const copy = {
  en: {
    title: 'Visitor Information', switchLabel: 'العربية', location: 'Open location',
    loading: 'Loading visitor information…', empty: 'Visitor information is not available yet.',
    error: 'Visitor information is temporarily unavailable. Please try again.',
    photo: 'Visitor photo', video: 'Visitor video',
  },
  ar: {
    title: 'معلومات الزوار', switchLabel: 'English', location: 'فتح الموقع',
    loading: 'جارٍ تحميل معلومات الزوار…', empty: 'معلومات الزوار غير متاحة بعد.',
    error: 'معلومات الزوار غير متاحة مؤقتًا. يرجى المحاولة مرة أخرى.',
    photo: 'صورة للزوار', video: 'فيديو للزوار',
  },
};
const languageButton = document.querySelector('#language');
const title = document.querySelector('#title');
const status = document.querySelector('#status');
const locationLink = document.querySelector('#location');
const photo = document.querySelector('#photo');
const video = document.querySelector('#video');
let language = navigator.language.startsWith('ar') ? 'ar' : 'en';
let view = 'loading';

function renderLanguage() {
  const labels = copy[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = labels.title;
  title.textContent = labels.title;
  languageButton.lang = language === 'ar' ? 'en' : 'ar';
  languageButton.textContent = labels.switchLabel;
  locationLink.textContent = labels.location;
  photo.alt = labels.photo;
  video.setAttribute('aria-label', labels.video);
  status.hidden = view === 'ready';
  status.textContent = labels[view] ?? '';
}

function showMedia(element, path) {
  if (!/^\/api\/visitor\/media\/[\w-]+$/.test(path ?? '')) return;
  element.src = new URL(path, albumOrigin).href;
  element.hidden = false;
}

async function loadVisitor() {
  try {
    const response = await fetch(albumOrigin + '/api/visitor', {
      credentials: 'omit',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw Error('Visitor information unavailable');
    const { locationUrl, photoUrl, videoUrl } = await response.json();
    showMedia(photo, photoUrl);
    showMedia(video, videoUrl);
    const location = locationUrl ? new URL(locationUrl) : null;
    if (location?.protocol === 'https:' && !location.username && !location.password) {
      locationLink.href = location.href;
      locationLink.hidden = false;
    }
    view = [photo, video, locationLink].every(element => element.hidden) ? 'empty' : 'ready';
  } catch {
    view = 'error';
  }
  renderLanguage();
}

languageButton.addEventListener('click', () => {
  language = languageButton.lang;
  renderLanguage();
});
renderLanguage();
void loadVisitor();
