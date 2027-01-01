const CACHE='tas-enhanced-v7';
const FILES=['./','index.html','styles.css','app.js','enhancements.js','config.js','manifest.webmanifest','assets/tota-art-school-logo.png','assets/payment-qr.png','assets/admission-form-template.png','assets/school-banner-close.png','assets/school-campus-front-1.png','assets/school-campus-front-2.png','assets/school-campus-roadside.png','assets/school-campus-sign.png','assets/school-classroom.png','assets/school-classroom-landscape.webp','assets/tota-school-stamp-watermark.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))));
self.addEventListener('fetch',event=>{if(event.request.method==='GET')event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));});
