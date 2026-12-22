import AdminInbox from './pages/AdminInbox'
import AdminWhitelist from './pages/AdminWhitelist'
import PageHero from './components/PageHero'
import catalogueTranslations from './catalogueTranslations.json'
import { excludesHotel } from './itinerary'
import TourTags from './components/TourTags'
import { connected, useAdminResource, siteRequest, legacyWrite } from './siteApi'
import { countLabel } from './countLabel'
import { useEffect, useRef, useState } from 'react'
import './App.css'
import SiteHeader from './components/SiteHeader'
import AiUnavailableSplash from './components/AiUnavailableSplash'
import ContentEditor from './components/ContentEditor'
import HomePage from './pages/HomePage'
import ToursPage from './pages/ToursPage'
import HotelsPage from './pages/HotelsPage'
import VehiclesPage from './pages/VehiclesPage'
import GalleryPage from './pages/GalleryPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import ContactCallout from './components/ContactCallout'
import { publicOrigin } from './hosts'
import BookingDetailPage from './pages/BookingDetailPage'

const asset = (path) => `${import.meta.env.BASE_URL}${path}`

const navigation = [
  ['Main', 'main.svg'], ['Tours', 'tours.svg'], ['Hotels', 'hotels.svg'],
  ['Vehicles', 'vehicles.svg'], ['Gallery', 'gallery.svg'], ['About Us', 'about us.svg'], ['Contact', 'Contact.svg'],
]

const highlights = [
  'Comfortable cars', 'Beautiful, well-equipped hotels', 'Tours to every destination in Georgia',
  'Experienced local guides', 'Personalized travel planning', '24/7 support',
]

const services = [
  ['Custom tours', 'Explore Georgia at your own pace, with a route tailored to your interests.', 'tours.svg'],
  ['Hotel bookings', 'We find hotels that suit your route, preferences, and budget.', 'hotels.svg'],
  ['Local guides', 'Get to know each place through the stories of local guides.', 'about us.svg'],
  ['Event planning', 'We plan your celebration from start to finish.', 'Contact.svg'],
]

const publicTranslations = {
  en: { nav: ['Home', 'Tours', 'Hotels', 'Vehicles', 'Gallery', 'About Us', 'Contact'], aboutLabel: 'About us', aboutIntro: 'Explore the mountains of Kazbegi, the caves of Imereti, and the coast of Adjara.', aboutText: 'GeoTravels plans private and group tours across Georgia. We arrange your transport, hotels, and guides around your itinerary.', highlights, servicesHeading: <>We make <span>Georgia</span> easy to <span>explore</span>.</>, services },
  ka: { nav: ['მთავარი', 'ტურები', 'სასტუმროები', 'ტრანსპორტი', 'გალერეა', 'ჩვენს შესახებ', 'კონტაქტი'], aboutLabel: 'ჩვენს შესახებ', aboutIntro: 'აღმოაჩინე ყაზბეგის მთები, იმერეთის მღვიმეები და აჭარის სანაპირო.', aboutText: 'GeoTravels გთავაზობს ინდივიდუალურ და ჯგუფურ ტურებს საქართველოს მასშტაბით. ჩვენ ვიზრუნებთ ტრანსპორტზე, განთავსებასა და გიდის მომსახურებაზე.', highlights: ['კომფორტული ტრანსპორტი', 'კეთილმოწყობილი სასტუმროები', 'ტურები საქართველოს ყველა კუთხეში', 'გამოცდილი ადგილობრივი გიდები', 'შენზე მორგებული მარშრუტები', '24/7 მხარდაჭერა'], servicesHeading: <>საქართველოში მოგზაურობა <span>მარტივია</span>.</>, services: [['ინდივიდუალური ტურები', 'შენზე მორგებული მარშრუტები საქართველოს ყველა კუთხეში.', 'tours.svg'], ['სასტუმროს დაჯავშნა', 'შენი მარშრუტისა და ბიუჯეტის მიხედვით შეგირჩევთ სასტუმროს.', 'hotels.svg'], ['ადგილობრივი გიდები', 'აღმოაჩინე საქართველო ადგილობრივ გიდებთან ერთად.', 'about us.svg'], ['ღონისძიებების დაგეგმვა', 'შენი ღონისძიების ყველა დეტალზე ვიზრუნებთ.', 'Contact.svg']] },
  ru: { nav: ['Главная', 'Туры', 'Отели', 'Транспорт', 'Галерея', 'О нас', 'Контакты'], aboutLabel: 'О нас', aboutIntro: 'Посетите самые красивые уголки Грузии — от Казбеги и Имерети до Аджарии.', aboutText: 'GeoTravels организует индивидуальные и групповые туры по Грузии. Мы подберём транспорт, отели и гидов с учётом вашего маршрута.', highlights: ['Комфортный транспорт', 'Удобные отели', 'Туры по всей Грузии', 'Опытные гиды', 'Планирование с учётом ваших пожеланий', 'Поддержка 24/7'], servicesHeading: <>Путешествовать по <span>Грузии</span> легко.</>, services: [['Индивидуальные туры', 'Мы составим маршрут с учётом ваших интересов и привычного темпа.', 'tours.svg'], ['Бронирование отелей', 'Комфортные места для отдыха на каждом этапе пути.', 'hotels.svg'], ['Местные гиды', 'Живые истории и полезные советы от наших гидов.', 'about us.svg'], ['Организация мероприятий', 'Поможем выбрать площадку и организуем ваше мероприятие.', 'Contact.svg']] },
  ar: { nav: ['الرئيسية', 'الجولات', 'الفنادق', 'المواصلات', 'المعرض', 'من نحن', 'اتصل بنا'], aboutLabel: 'من نحن', aboutIntro: 'اكتشف جبال كازبيجي وكهوف إيميريتي وساحل أدجارا.', aboutText: 'تنظم GeoTravels رحلات فردية وجماعية في جورجيا. نرتّب لك المواصلات والإقامة وخدمات الإرشاد السياحي وفقًا لمسار رحلتك.', highlights: ['مواصلات مريحة', 'فنادق مجهزة جيداً', 'جولات إلى كل وجهات جورجيا', 'مرشدون سياحيون محليون', 'تخطيط يناسب احتياجاتك', 'دعم على مدار الساعة'], servicesHeading: <>السفر في <span>جورجيا</span> سهل.</>, services: [['جولات مخصصة', 'نصمّم لك رحلة في جورجيا تناسب وقتك واهتماماتك.', 'tours.svg'], ['حجز الفنادق', 'إقامات مريحة تناسب خط سير رحلتك وميزانيتك.', 'hotels.svg'], ['مرشدون محليون', 'اكتشف الأماكن من خلال قصص وتجارب محلية حقيقية.', 'about us.svg'], ['تخطيط الفعاليات', 'ننظّم فعاليتك ونهتم بكل تفاصيلها من البداية إلى النهاية.', 'Contact.svg']] },
}

// Editable copy for every existing homepage section, kept separate from layout/icon data.
const editableSectionDefaults = {
  en: { aboutLabel: 'About us', aboutIntro: 'Explore the mountains of Kazbegi, the caves of Imereti, and the coast of Adjara.', aboutText: 'GeoTravels plans private and group tours across Georgia. We arrange your transport, hotels, and guides around your itinerary.', servicesLead: 'We make ', servicesAccent: 'Georgia', servicesTail: ' easy to explore.', service0Title: 'Custom tours', service0Description: 'Explore Georgia at your own pace, with a route tailored to your interests.', service1Title: 'Hotel bookings', service1Description: 'We find hotels that suit your route, preferences, and budget.', service2Title: 'Local guides', service2Description: 'Get to know each place through the stories of local guides.', service3Title: 'Event planning', service3Description: 'We plan your celebration from start to finish.' },
  ka: { aboutLabel: 'ჩვენს შესახებ', aboutIntro: 'აღმოაჩინე ყაზბეგის მთები, იმერეთის მღვიმეები და აჭარის სანაპირო.', aboutText: 'GeoTravels გთავაზობს ინდივიდუალურ და ჯგუფურ ტურებს საქართველოს მასშტაბით. ჩვენ ვიზრუნებთ ტრანსპორტზე, განთავსებასა და გიდის მომსახურებაზე.', servicesLead: 'საქართველოში მოგზაურობა ', servicesAccent: 'მარტივია', servicesTail: '.', service0Title: 'ინდივიდუალური ტურები', service0Description: 'შენზე მორგებული მარშრუტები საქართველოს ყველა კუთხეში.', service1Title: 'სასტუმროს დაჯავშნა', service1Description: 'შენი მარშრუტისა და ბიუჯეტის მიხედვით შეგირჩევთ სასტუმროს.', service2Title: 'ადგილობრივი გიდები', service2Description: 'აღმოაჩინე საქართველო ადგილობრივ გიდებთან ერთად.', service3Title: 'ღონისძიებების დაგეგმვა', service3Description: 'შენი ღონისძიების ყველა დეტალზე ვიზრუნებთ.' },
  ru: { aboutLabel: 'О нас', aboutIntro: 'Посетите самые красивые уголки Грузии — от Казбеги и Имерети до Аджарии.', aboutText: 'GeoTravels организует индивидуальные и групповые туры по Грузии. Мы подберём транспорт, отели и гидов с учётом вашего маршрута.', servicesLead: 'Путешествовать по ', servicesAccent: 'Грузии', servicesTail: ' легко.', service0Title: 'Индивидуальные туры', service0Description: 'Мы составим маршрут с учётом ваших интересов и привычного темпа.', service1Title: 'Бронирование отелей', service1Description: 'Комфортные места для отдыха на каждом этапе пути.', service2Title: 'Местные гиды', service2Description: 'Живые истории и полезные советы от наших гидов.', service3Title: 'Организация мероприятий', service3Description: 'Поможем выбрать площадку и организуем ваше мероприятие.' },
  ar: { aboutLabel: 'من نحن', aboutIntro: 'اكتشف جبال كازبيجي وكهوف إيميريتي وساحل أدجارا.', aboutText: 'تنظم GeoTravels رحلات فردية وجماعية في جورجيا. نرتّب لك المواصلات والإقامة وخدمات الإرشاد السياحي وفقًا لمسار رحلتك.', servicesLead: 'السفر في ', servicesAccent: 'جورجيا', servicesTail: ' سهل.', service0Title: 'جولات مخصصة', service0Description: 'نصمّم لك رحلة في جورجيا تناسب وقتك واهتماماتك.', service1Title: 'حجز الفنادق', service1Description: 'إقامات مريحة تناسب خط سير رحلتك وميزانيتك.', service2Title: 'مرشدون محليون', service2Description: 'اكتشف الأماكن من خلال قصص وتجارب محلية حقيقية.', service3Title: 'تخطيط الفعاليات', service3Description: 'ننظّم فعاليتك ونهتم بكل تفاصيلها من البداية إلى النهاية.' },
}

const adminNavigation = ['მიმოხილვა', 'ჯავშნები', 'ტურები', 'სასტუმროები', 'ტრანსპორტი', 'კონტენტი', 'პარამეტრები']
const seedBookings = []
// Imported from the previous GeoTravels catalogue so they remain editable in the new admin.
const seedTours = [
  { id: 1700000000002, price: 1600, status: 'გამოქვეყნებული', people: '2', guides: '1', vehicle: 'car', hotel: true, image: 'https://geotravels.ge/images/martvili-canyons-georgia.jpg', translations: { en: { title: 'Georgia’s Classic Route', duration: '7 days', location: 'Georgia', description: 'A seven-day road journey with a driver, from Tbilisi’s old streets to Borjomi, Bakuriani, Batumi, Gonio, Martvili and Okatse. The tour includes six nights in Tbilisi, Bakuriani and Batumi.' }, ka: { title: 'საქართველოს კლასიკური მარშრუტი', duration: '7 დღე', location: 'საქართველო', description: 'შვიდი დღის განმავლობაში მძღოლთან ერთად მოინახულებ თბილისს, ბორჯომს, ბაკურიანს, ბათუმს, გონიოს, მარტვილსა და ოკაცეს. ტური მოიცავს ექვს ღამეს თბილისში, ბაკურიანსა და ბათუმში.' }, ru: { title: 'Классический маршрут по Грузии', duration: '7 дней', location: 'Грузия', description: 'Семидневное путешествие с водителем: старый Тбилиси, Боржоми, Бакуриани, Батуми, Гонио, Мартвили и Окаце. В программу входят шесть ночёвок в Тбилиси, Бакуриани и Батуми.' }, ar: { title: 'المسار الكلاسيكي في جورجيا', duration: '7 أيام', location: 'جورجيا', description: 'رحلة برية لمدة سبعة أيام مع سائق، من أزقة تبليسي القديمة إلى بورجومي وباكورياني وباتومي وغونيو ومارتفيلي وأوكاتسي. تشمل ست ليالٍ في تبليسي وباكورياني وباتومي.' } } },
  { id: 1700000000003, price: 2100, status: 'გამოქვეყნებული', people: '2', guides: '1', vehicle: 'car', hotel: true, image: 'https://geotravels.ge/images/Bakuriani5%20-%20Copy.jpg', translations: { en: { title: 'The Complete Georgia Circuit', duration: '10 days', location: 'Georgia', description: 'A ten-day, driver-led circuit through Tbilisi, Gudauri, Kazbegi, Bakuriani, Borjomi, Rabati, Batumi and Martvili, with nine nights of accommodation in Tbilisi, Bakuriani and Batumi.' }, ka: { title: 'საქართველოს დიდი წრე', duration: '10 დღე', location: 'საქართველო', description: 'ათდღიანი მარშრუტი მძღოლთან ერთად თბილისიდან გუდაურში, ყაზბეგში, ბაკურიანში, ბორჯომში, რაბათში, ბათუმსა და მარტვილში. ტური მოიცავს ცხრა ღამეს თბილისში, ბაკურიანსა და ბათუმში.' }, ru: { title: 'Большое путешествие по Грузии', duration: '10 дней', location: 'Грузия', description: 'Десятидневное путешествие с водителем по Тбилиси, Гудаури, Казбеги, Бакуриани, Боржоми, Рабати, Батуми и Мартвили. В программу входят девять ночёвок в Тбилиси, Бакуриани и Батуми.' }, ar: { title: 'الجولة الكبرى في جورجيا', duration: '10 أيام', location: 'جورجيا', description: 'جولة لمدة عشرة أيام مع سائق عبر تبليسي وغوداوري وكازبيجي وباكورياني وبورجومي وراباتي وباتومي ومارتفيلي، مع تسع ليالٍ في تبليسي وباكورياني وباتومي.' } } },
  { id: 1700000000004, price: 300, status: 'გამოქვეყნებული', people: '2', guides: '1', vehicle: 'car', hotel: false, image: 'https://geotravels.ge/images/Kutaisi.jpg', translations: { en: { title: 'Kutaisi Caves & Old Town Escape', duration: '1 day', location: 'Kutaisi', description: 'A relaxed day in western Georgia: explore Prometheus Cave and Sataplia Cave, then wander through Kutaisi’s historic center.' }, ka: { title: 'ქუთაისის მღვიმეები და ძველი ქალაქი', duration: '1 დღე', location: 'ქუთაისი', description: 'მშვიდი დღე დასავლეთ საქართველოში — აღმოაჩინე პრომეთესა და სათაფლიის მღვიმეები, შემდეგ კი გაისეირნე ძველი ქუთაისის ქუჩებში.' }, ru: { title: 'Пещеры и старый город Кутаиси', duration: '1 день', location: 'Кутаиси', description: 'Спокойный день в западной Грузии: пещера Прометея, пещера Сатаплия и прогулка по историческому центру Кутаиси.' }, ar: { title: 'كهوف ومدينة كوتايسي القديمة', duration: 'يوم واحد', location: 'كوتايسي', description: 'يوم هادئ في غرب جورجيا: استكشف كهف بروميثيوس وكهف ساتابليا، ثم تجول في البلدة القديمة في كوتايسي.' } } },
  { id: 1700000000005, price: 1100, status: 'გამოქვეყნებული', people: '2', guides: '1', vehicle: 'car', hotel: true, image: 'https://geotravels.ge/images/batumi.jpg', translations: { en: { title: 'West Georgia Explorer', duration: '5 days', location: 'Kutaisi', description: 'Begin at Kutaisi Airport and explore Sataplia, Martvili, Okatse, Batumi, Makhuntseti, Tskaltubo and Prometheus Cave with a private driver. The tour includes four nights in Kutaisi and Batumi.' }, ka: { title: 'დასავლეთ საქართველოს აღმოჩენა', duration: '5 დღე', location: 'ქუთაისი', description: 'დაიწყე მოგზაურობა ქუთაისის აეროპორტიდან და მძღოლთან ერთად აღმოაჩინე სათაფლია, მარტვილი, ოკაცე, ბათუმი, მახუნცეთი, წყალტუბო და პრომეთეს მღვიმე. ტური მოიცავს ოთხ ღამეს ქუთაისსა და ბათუმში.' }, ru: { title: 'Открывая западную Грузию', duration: '5 дней', location: 'Кутаиси', description: 'Начните путешествие в аэропорту Кутаиси и с личным водителем откройте Сатаплию, Мартвили, Окаце, Батуми, Махунцети, Цхалтубо и пещеру Прометея. В программу входят четыре ночёвки в Кутаиси и Батуми.' }, ar: { title: 'استكشاف غرب جورجيا', duration: '5 أيام', location: 'كوتايسي', description: 'ابدأ من مطار كوتايسي واستكشف ساتابليا ومارتفيلي وأوكاتسي وباتومي وماخونتسيتي وتسقالتوبو وكهف بروميثيوس مع سائق خاص. تشمل الرحلة أربع ليالٍ في كوتايسي وباتومي.' } } },
]
const hotelImages = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=82&fm=webp',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=82&fm=webp',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=82&fm=webp',
]
const seedHotels = []

const tourPageLabels = {
  en: { eyebrow: 'Curated journeys', title: <>Explore <span>Georgia</span> your way.</>, location: 'Georgia', people: '2 people', vehicle: 'Car', guide: 'guide', hotel: 'Hotel', view: 'View', empty: 'No tours are available yet.' },
  ka: { eyebrow: 'შერჩეული მარშრუტები', title: <>აღმოაჩინე <span>საქართველო</span> შენებურად.</>, location: 'საქართველო', people: '2 ადამიანი', vehicle: 'მანქანა', guide: 'გიდი', hotel: 'სასტუმრო', view: 'ნახვა', empty: 'ტურები ჯერ არ არის დამატებული.' },
  ru: { eyebrow: 'Авторские маршруты', title: <>Откройте <span>Грузию</span> по-своему.</>, location: 'Грузия', people: '2 человека', vehicle: 'машина', guide: 'гид', hotel: 'отель', view: 'Посмотреть', empty: 'Туры пока не добавлены.' },
  ar: { eyebrow: 'رحلات مختارة', title: <>اكتشف <span>جورجيا</span> بطريقتك.</>, location: 'جورجيا', people: 'شخصان', vehicle: 'سيارة', guide: 'دليل', hotel: 'فندق', view: 'عرض', empty: 'لا توجد جولات مضافة بعد.' },
}
const hotelPageLabels = {
  en: { eyebrow: 'Selected stays', title: <>Find your perfect stay in <span>Georgia</span>.</>, location: 'Georgia', rooms: 'rooms', stars: 'stars', book: 'Book now', priceOnRequest: 'Price on request', empty: 'No hotels are available yet.' },
  ka: { eyebrow: 'შერჩეული სასტუმროები', title: <>იპოვე სასტუმრო <span>საქართველოში</span>.</>, location: 'საქართველო', rooms: 'ნომერი', stars: 'ვარსკვლავი', book: 'დაჯავშნა', priceOnRequest: 'ფასი მოთხოვნისამებრ', empty: 'სასტუმროები ჯერ არ არის დამატებული.' },
  ru: { eyebrow: 'Выбранные отели', title: <>Найдите отель в <span>Грузии</span>.</>, location: 'Грузия', rooms: 'номеров', stars: 'звёзд', book: 'Забронировать', priceOnRequest: 'Цена по запросу', empty: 'Отели пока не добавлены.' },
  ar: { eyebrow: 'إقامات مختارة', title: <>اختر فندقك في <span>جورجيا</span>.</>, location: 'جورجيا', rooms: 'غرفة', stars: 'نجوم', book: 'احجز الآن', priceOnRequest: 'السعر عند الطلب', empty: 'لا توجد فنادق متاحة بعد.' },
}
const galleryPageLabels = {
  en: { eyebrow: 'A visual journey', title: <>See <span>Georgia</span> unfold.</>, intro: 'Explore Georgia through photos of its towns, mountains, and coast.', items: 'photos', image: 'Georgia', loading: 'Loading the gallery…', empty: 'The gallery is unavailable right now.' },
  ka: { eyebrow: 'ვიზუალური მოგზაურობა', title: <>ნახე <span>საქართველო</span> ახალი თვალით.</>, intro: 'ფოტოები საქართველოს სხვადასხვა კუთხიდან.', items: 'ფოტო', image: 'საქართველო', loading: 'გალერეა იტვირთება…', empty: 'გალერეა ახლა მიუწვდომელია.' },
  ru: { eyebrow: 'Визуальное путешествие', title: <>Увидьте <span>Грузию</span> по-новому.</>, intro: 'Города, горы и побережье Грузии в фотографиях.', items: 'фотографий', image: 'Грузия', loading: 'Галерея загружается…', empty: 'Галерея сейчас недоступна.' },
  ar: { eyebrow: 'رحلة بصرية', title: <>اكتشف <span>جورجيا</span> بالصور.</>, intro: 'صور من مدن جورجيا وجبالها وسواحلها.', items: 'صور', image: 'لحظة من جورجيا', loading: 'جارٍ تحميل المعرض…', empty: 'المعرض غير متاح الآن.' },
}
const aboutPageLabels = {
  en: { eyebrow: 'About GeoTravels', title: <>More than a trip.<br />Get to know <span>Georgia</span>.</>, story: 'Our approach', promise: 'Travel made personal', values: ['Local knowledge', 'Thoughtful pacing', 'Real care'], valueText: ['Routes shaped by people who know the country.', 'Take time to explore each stop at your own pace.', 'We’re here to help before, during, and after your trip.'], note: 'One country. Infinite stories.' },
  ka: { eyebrow: 'GeoTravels-ის შესახებ', title: <>მოგზაურობაზე მეტი.<br />გაიცანი <span>საქართველო</span> ახლოდან.</>, story: 'ჩვენი მიდგომა', promise: 'შენზე მორგებული მოგზაურობა', values: ['ადგილობრივი გამოცდილება', 'ზუსტად შერჩეული ტემპი', 'ნამდვილი ზრუნვა'], valueText: ['მარშრუტებს ადგილობრივი გიდები ადგენენ.', 'თითოეული ადგილის გასაცნობად საკმარისი დრო გექნება.', 'მხარდაჭერა მოგზაურობამდე, მოგზაურობისას და მის შემდეგ.'], note: 'ერთი ქვეყანა. უსასრულო ისტორიები.' },
  ru: { eyebrow: 'О GeoTravels', title: <>Больше, чем поездка.<br />Познакомьтесь с <span>Грузией</span> по-настоящему.</>, story: 'Наш подход', promise: 'Путешествие для вас', values: ['Знание страны', 'Продуманный ритм', 'Настоящая забота'], valueText: ['Маршруты от людей, которые действительно знают страну.', 'У вас будет время познакомиться с каждым местом.', 'Мы на связи до поездки, во время путешествия и после возвращения.'], note: 'Одна страна. Бесконечные истории.' },
  ar: { eyebrow: 'عن GeoTravels', title: <>أكثر من رحلة.<br />تعرّف على <span>جورجيا</span> عن قرب.</>, story: 'نهجنا', promise: 'رحلة مصممة لك', values: ['معرفة محلية', 'إيقاع مدروس', 'اهتمام حقيقي'], valueText: ['مسارات من أشخاص يعرفون البلاد حقاً.', 'نمنحك وقتًا كافيًا لاستكشاف كل وجهة.', 'نحن معك قبل الرحلة وأثناءها وبعدها.'], note: 'بلد واحد. حكايات لا تنتهي.' },
}
const contactPageLabels = {
  en: { eyebrow: 'Start a conversation', title: <>Let’s plan your trip to <span>Georgia</span>.</>, intro: 'Tell us where you’d like to go and how much time you have. We’ll help you plan the route.', asideTitle: 'A great trip starts with a conversation.', asideText: 'Start with your dates, group size, and interests.', response: 'Personalized planning · Local guides · Flexible itineraries', formTitle: 'Tell us about your trip', name: 'Your name', email: 'Email address', dates: 'Preferred dates', message: 'What would you love to experience?', details: ['WhatsApp', 'Phone', 'Address'], missingDetails: 'Add your details', ctaTitle: <>Ready to see <span>Georgia</span> differently?</>, ctaText: 'Tell us what you’d like to see, and we’ll help plan your trip.', ctaButton: 'Contact us' },
  ka: { eyebrow: 'დავიწყოთ საუბარი', title: <>ერთად დავგეგმოთ შენი მოგზაურობა <span>საქართველოში</span>.</>, intro: 'მოგვიყევი, როგორი მოგზაურობა გინდა. შენი ინტერესებისა და დროის გათვალისწინებით მარშრუტს ერთად შევადგენთ.', asideTitle: 'კარგი მოგზაურობა საუბრით იწყება.', asideText: 'მოგვწერე მოგზაურობის თარიღები, მგზავრების რაოდენობა და შენი ინტერესები.', response: 'ინდივიდუალური დაგეგმვა · ადგილობრივი გიდები · მოქნილი მარშრუტები', formTitle: 'მოგვიყევი შენი მოგზაურობის შესახებ', name: 'შენი სახელი', email: 'ელფოსტის მისამართი', dates: 'სასურველი თარიღები', message: 'რისი ნახვა ან გამოცდა გინდა?', details: ['WhatsApp', 'ტელეფონი', 'მისამართი'], missingDetails: 'დაამატე დეტალები', ctaTitle: <>გინდა, <span>საქართველო</span> ახალი თვალით დაინახო?</>, ctaText: 'გვითხარი, რისი ნახვა გინდა. მარშრუტს ერთად შევადგენთ.', ctaButton: 'დაგვიკავშირდი' },
  ru: { eyebrow: 'Начнём разговор', title: <>Давайте спланируем поездку в <span>Грузию</span>.</>, intro: 'Расскажите, каким вы видите путешествие. Мы подберём маршрут и учтём ваши пожелания.', asideTitle: 'Продуманная поездка начинается с настоящего разговора.', asideText: 'Укажите даты поездки, количество участников и ваши интересы.', response: 'Индивидуальный подход · Местные гиды · Гибкие маршруты', formTitle: 'Расскажите о вашей поездке', name: 'Ваше имя', email: 'Электронная почта', dates: 'Желаемые даты', message: 'Что вы хотите увидеть и почувствовать?', details: ['WhatsApp', 'Телефон', 'Адрес'], missingDetails: 'Добавьте данные', ctaTitle: <>Хотите увидеть <span>Грузию</span> иначе?</>, ctaText: 'Расскажите о своей мечте — и мы поможем проложить путь.', ctaButton: 'Связаться с нами' },
  ar: { eyebrow: 'لنبدأ محادثة', title: <>لنخطّط معًا لرحلتك إلى <span>جورجيا</span>.</>, intro: 'أخبرنا عن الرحلة التي تريدها. سنساعدك في اختيار مسار يناسب وقتك واهتماماتك.', asideTitle: 'الرحلة المدروسة تبدأ بمحادثة حقيقية.', asideText: 'شاركنا الأساسيات وسنجد أفضل نقطة للبدء معاً.', response: 'تخطيط حسب رغبتك · مرشدون محليون · مسارات مرنة', formTitle: 'أخبرنا عن رحلتك', name: 'اسمك', email: 'البريد الإلكتروني', dates: 'التواريخ المفضلة', message: 'ما التجربة التي ترغب بها؟', details: ['واتساب', 'الهاتف', 'العنوان'], missingDetails: 'أضف بياناتك', ctaTitle: <>هل تريد رؤية <span>جورجيا</span> بطريقة مختلفة؟</>, ctaText: 'أخبرنا بما تحلم به وسنساعدك في رسم الطريق.', ctaButton: 'تواصل معنا' },
}
const contactDetails = [
  { value: '+995 593 527 724', href: 'https://wa.me/995593527724', external: true },
  { value: '+995 593 527 724', href: 'tel:+995593527724' },
  { value: '12 Tsereteli Str., Kutaisi, Georgia', href: 'http://maps.google.com/?q=42.268949,42.704097', external: true },
]
const vehiclePageLabels = {
  en: { eyebrow: 'Travel your way', title: <>Choose your <span>ride</span>.</>, intro: 'Find a vehicle for city trips or mountain drives.', city: 'City', brand: 'Brand', color: 'Color', allCities: 'All cities', allBrands: 'All brands', carType: 'Car type', allTypes: 'All types', allColors: 'All colors', available: 'available vehicles', empty: 'No vehicles match your filters.', seats: 'seats', perDay: '/ day', request: 'Request a vehicle', cities: { tbilisi: 'Tbilisi', batumi: 'Batumi', kutaisi: 'Kutaisi' }, colors: { black: 'Black', white: 'White', silver: 'Silver', red: 'Red' } },
  ka: { eyebrow: 'იმოგზაურე შენებურად', title: <>აირჩიე შენი <span>მანქანა</span>.</>, intro: 'სანდო ტრანსპორტი ნებისმიერი მარშრუტისთვის — ქალაქიდან მთის გზებამდე.', city: 'ქალაქი', brand: 'ბრენდი', color: 'ფერი', allCities: 'ყველა ქალაქი', allBrands: 'ყველა ბრენდი', carType: 'მანქანის ტიპი', allTypes: 'ყველა ტიპი', allColors: 'ყველა ფერი', available: 'მანქანა ხელმისაწვდომია', empty: 'ამ კრიტერიუმებით მანქანა ვერ მოიძებნა.', seats: 'ადგილი', perDay: '/ დღე', request: 'მანქანის დაჯავშნა', cities: { tbilisi: 'თბილისი', batumi: 'ბათუმი', kutaisi: 'ქუთაისი' }, colors: { black: 'შავი', white: 'თეთრი', silver: 'ვერცხლისფერი', red: 'წითელი' } },
  ru: { eyebrow: 'Путешествуйте по-своему', title: <>Выберите свой <span>автомобиль</span>.</>, intro: 'Надёжный транспорт для любого маршрута — от города до горных дорог.', city: 'Город', brand: 'Марка', color: 'Цвет', allCities: 'Все города', allBrands: 'Все марки', carType: 'Тип автомобиля', allTypes: 'Все типы', allColors: 'Все цвета', available: 'автомобилей доступно', empty: 'По заданным параметрам автомобили не найдены.', seats: 'мест', perDay: '/ день', request: 'Забронировать авто', cities: { tbilisi: 'Тбилиси', batumi: 'Батуми', kutaisi: 'Кутаиси' }, colors: { black: 'Чёрный', white: 'Белый', silver: 'Серебристый', red: 'Красный' } },
  ar: { eyebrow: 'سافر بطريقتك', title: <>اختر <span>سيارتك</span>.</>, intro: 'نقل موثوق لكل مسار، من شوارع المدينة إلى طرق الجبال.', city: 'المدينة', brand: 'العلامة', color: 'اللون', allCities: 'كل المدن', allBrands: 'كل العلامات', carType: 'نوع السيارة', allTypes: 'جميع الأنواع', allColors: 'كل الألوان', available: 'سيارات متاحة', empty: 'لا توجد سيارات تطابق هذه التصفية حالياً.', seats: 'مقاعد', perDay: '/ يوم', request: 'اطلب السيارة', cities: { tbilisi: 'تبليسي', batumi: 'باتومي', kutaisi: 'كوتايسي' }, colors: { black: 'أسود', white: 'أبيض', silver: 'فضي', red: 'أحمر' } },
}
const seedVehicles = []
const tourImages = [
  'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1200&q=82&fm=webp',
  'https://images.unsplash.com/photo-1596395819057-e37f55a85103?auto=format&fit=crop&w=1200&q=82&fm=webp',
  'https://images.unsplash.com/photo-1551041777-ed277775d3e4?auto=format&fit=crop&w=1200&q=82&fm=webp',
]
const blankTour = () => ({ price: '', status: 'გამოქვეყნებული', people: '2', guides: '1', vehicle: 'car', hotel: false, image: '', translations: Object.fromEntries(languageOptions.map(([code]) => [code, { title: '', duration: '', description: '', location: '' }])) })
const blankHotel = () => ({ price: '', status: 'გამოქვეყნებული', stars: '4', rooms: '12', image: '', translations: Object.fromEntries(languageOptions.map(([code]) => [code, { title: '', description: '', location: '' }])) })
const blankVehicle = () => ({ brand: '', model: '', type: 'car', color: 'black', seats: '4', price: '', image: '' })
// A very small pointer pull gives catalogue cards a tactile response without feeling game-like.
const magneticCardMotion = {
  onMouseMove: (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    event.currentTarget.style.setProperty('--magnetic-x', `${(x - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-y', `${(y - .5) * 14}px`)
    event.currentTarget.style.setProperty('--magnetic-tilt-x', `${(y - .5) * -4.4}deg`)
    event.currentTarget.style.setProperty('--magnetic-tilt-y', `${(x - .5) * 4.4}deg`)
    event.currentTarget.classList.add('is-magnetic')
  },
  onMouseLeave: (event) => {
    event.currentTarget.classList.remove('is-magnetic')
    event.currentTarget.style.removeProperty('--magnetic-x')
    event.currentTarget.style.removeProperty('--magnetic-y')
    event.currentTarget.style.removeProperty('--magnetic-tilt-x')
    event.currentTarget.style.removeProperty('--magnetic-tilt-y')
  },
}
const normalizeTour = (tour) => {
  const vehicle = tour.vehicle === false || tour.vehicle === '' ? '' : tour.vehicle === true || tour.vehicle === undefined ? 'car' : tour.vehicle
  const english = tour.translations?.en ?? { title: tour.title || '', duration: tour.duration || '', description: '', location: '' }
  return { people: '2', guides: '1', hotel: false, image: '', ...tour, vehicle, translations: Object.fromEntries(languageOptions.map(([code]) => [code, { ...english, ...tour.translations?.[code] }])) }
}
const normalizeHotel = (hotel) => ({ price: '', status: 'გამოქვეყნებული', stars: '', rooms: '', image: '', ...hotel, translations: Object.fromEntries(languageOptions.map(([code]) => [code, { title: hotel.title || '', description: '', location: '', ...hotel.translations?.en, ...hotel.translations?.[code] }])) })
const normalizeVehicle = (vehicle) => ({ brand: '', model: '', type: 'car', color: 'black', seats: '4', price: '', image: '', ...vehicle })

const languageOptions = [
  ['en', 'English'], ['ka', 'ქართული'], ['ru', 'Русский'], ['ar', 'العربية'],
]

const legacyImageBase = {
  hotels: 'https://geotravels.ge/images/hotels/',
  gallery: 'https://geotravels.ge/images/galery/',
}

// Request translations together so changing language also works inside an open detail page.
const loadLegacyCatalogue = async (resource, signal) => {
  const endpoint = { tours: 'items', hotels: 'Hotels', gallery: 'Galery' }[resource]
  const response = await fetch('/api/' + endpoint, {
    signal, cache: 'no-store', credentials: 'omit',
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(resource === 'gallery' ? { rows: 'all' } : { translations: true }),
  })
  if (!response.ok) throw new Error('Catalogue unavailable')
  const payload = await response.json()
  const rows = resource === 'tours' ? payload?.[0]?.posts : payload
  if (!Array.isArray(rows)) throw new Error('Invalid catalogue')
  return resource === 'tours' ? rows.filter(row => Number(row.active) === 1) : rows
}

const importLegacyHotel = (record) => ({
  id: 800000 + Number(record.id),
  legacyId: String(record.id),
  originalCover: record.img ? legacyImageBase.hotels + encodeURIComponent(record.img) : '',
  legacySource: 'geotravels.ge',
  price: '',
  stars: '',
  rooms: '',
  status: 'გამოქვეყნებული',
  image: record.img ? `${legacyImageBase.hotels}${encodeURIComponent(record.img)}` : '',
  bookingUrl: record.link || '',
  translations: Object.fromEntries(languageOptions.map(([code]) => [code, {
    title: record.name || '',
    description: '',
    location: record.address || '',
    ...catalogueCopy('hotels', record, code),
  }])),
})

// Fresh source imagery and links win, while dashboard edits such as translations and optional pricing stay intact.
const mergeLegacyHotels = (current, records) => {
  const imported = records.map(importLegacyHotel)
  const manual = current.filter((hotel) => hotel.legacySource !== 'geotravels.ge')
  const refreshed = imported.map((incoming) => {
    const existing = current.find((hotel) => hotel.legacySource === 'geotravels.ge' && hotel.legacyId === incoming.legacyId)
    return existing ? { ...incoming, ...existing, image: incoming.image, bookingUrl: incoming.bookingUrl, translations: existing.translations || incoming.translations } : incoming
  })
  return [...manual, ...refreshed]
}

// Vehicle labels stay consistent across the admin preview and the public catalogue.
const vehicleTypes = {
  car: { en: 'Car', ka: 'მანქანა', ru: 'машина', ar: 'سيارة' },
  suv: { en: 'SUV', ka: 'ჯიპი', ru: 'внедорожник', ar: 'سيارة دفع رباعي' },
  minivan: { en: 'Minivan', ka: 'მინივენი', ru: 'минивэн', ar: 'ميني فان' },
  bus: { en: 'Bus', ka: 'ავტობუსი', ru: 'автобус', ar: 'حافلة' },
}
// Each page mount picks its artwork once. Language changes and data loads keep it stable.
function PageView({ children }) {
  const [art] = useState(() => Math.floor(Math.random() * 3) + 1)
  const artwork = asset(`hero/hero${art}`)
  return <div className="page-view" style={{
    '--phone-art': `url("${artwork}-960.webp")`,
    '--tablet-art': `url("${artwork}-1600.webp")`,
    '--header-art': `url("${artwork}.webp")`,
  }}>{children}</div>
}

const defaultSiteContent = {
  version: 2,
  appearance: { accent: '#f70826', background: '#141414', heroScale: 100, heroImage: '', images: {}, imageCrops: {}, sectionStyles: {} }, customSections: [],
  languages: {
    en: { heroLead: 'Start your journey', heroCountry: 'through Georgia today!', discoverAccent: 'Georgia', discoverRest: 'Beyond expectations', discoverDescription: 'Discover places worth getting lost in.', aboutBefore: 'Welcome to', aboutGeorgia: 'Georgia', aboutAfter: 'for an unforgettable', aboutTrip: 'trip.' },
    ka: { heroLead: 'დაიწყე მოგზაურობა', heroCountry: 'საქართველოში დღესვე!', discoverAccent: 'საქართველო', discoverRest: 'მოლოდინს მიღმა', discoverDescription: 'აღმოაჩინე ადგილები, სადაც დაბრუნება მოგინდება.', aboutBefore: 'აღმოაჩინე', aboutGeorgia: 'საქართველო', aboutAfter: 'ჩვენთან ერთად', aboutTrip: '.' },
    ru: { heroLead: 'Начните путешествие', heroCountry: 'по Грузии сегодня!', discoverAccent: 'Грузия', discoverRest: 'Больше, чем вы ожидаете', discoverDescription: 'Откройте для себя места, куда захочется вернуться.', aboutBefore: 'Откройте для себя', aboutGeorgia: 'Грузию', aboutAfter: 'вместе', aboutTrip: 'с нами.' },
    ar: { heroLead: 'ابدأ رحلتك في', heroCountry: 'جورجيا اليوم!', discoverAccent: 'جورجيا', discoverRest: 'أجمل مما تتخيّل', discoverDescription: 'اكتشف أماكن ستودّ العودة إليها.', aboutBefore: 'اكتشف', aboutGeorgia: 'جورجيا', aboutAfter: 'في رحلة', aboutTrip: 'لا تُنسى.' },
  },
}
// Merge new appearance fields into previously saved local content without discarding edits.
// Update only unchanged defaults in existing browser saves. Keep custom translations.
const previousCopy = {
  "en": {
    "aboutIntro": "Visit the most beautiful corners of Georgia, from Kazbegi and Imereti to Adjara. Enjoy the journey and make it one to remember.",
    "aboutText": "GeoTravels creates individual and group tours around Georgia. We make every journey comfortable, personal, and full of lasting impressions.",
    "service0Description": "Thoughtfully planned trips across Georgia, made around your pace and interests.",
    "service1Description": "Comfortable stays selected to fit your route, style, and budget.",
    "service2Description": "Knowledgeable guides who make each destination feel more personal.",
    "service3Description": "Memorable celebrations and gatherings, organised from start to finish.",
    "heroLead": "start your Georgian",
    "heroCountry": "travel journey today!"
  },
  "ka": {
    "aboutIntro": "აღმოაჩინე საქართველოს ულამაზესი კუთხეები — ყაზბეგიდან კახეთამდე და აჭარამდე.",
    "aboutText": "GeoTravels გთავაზობთ ინდივიდუალურ და ჯგუფურ ტურებს საქართველოში. ჩვენ ვიზრუნებთ კომფორტულ, პერსონალურ და დაუვიწყარ მოგზაურობაზე.",
    "service1Description": "კომფორტული განთავსება შენი მარშრუტისა და ბიუჯეტისთვის.",
    "service2Description": "გაიცანი ადგილები ადამიანებთან ერთად, რომლებსაც ისინი ყველაზე კარგად იციან.",
    "service3Description": "შენი ღონისძიების ყველა დეტალს თავიდან ბოლომდე მოვუვლით.",
    "discoverDescription": "იპოვე ადგილები, სადაც დაკარგვა გინდება."
  },
  "ru": {
    "aboutText": "GeoTravels организует индивидуальные и групповые туры по Грузии. Мы делаем каждую поездку комфортной, личной и запоминающейся.",
    "service0Description": "Маршруты по Грузии, созданные под ваш темп и интересы.",
    "service3Title": "Планирование событий",
    "service3Description": "Организуем важные события от идеи до последней детали.",
    "discoverRest": "за пределами ожиданий",
    "discoverDescription": "Откройте места, где хочется потеряться.",
    "aboutBefore": "Добро пожаловать в",
    "aboutAfter": "для незабываемого",
    "aboutTrip": "путешествия."
  },
  "ar": {
    "aboutIntro": "اكتشف أجمل زوايا جورجيا، من كازبيجي وإيميريتي إلى أدجارا.",
    "aboutText": "تنظم GeoTravels رحلات فردية وجماعية في جورجيا. نجعل كل رحلة مريحة وشخصية ولا تُنسى.",
    "service0Description": "رحلات في جورجيا مصممة حسب إيقاعك واهتماماتك.",
    "service2Title": "أدلاء محليون",
    "service3Description": "ننظم الفعاليات والتفاصيل الصغيرة من البداية للنهاية.",
    "discoverRest": "تتجاوز التوقعات",
    "discoverDescription": "اكتشف أماكن تستحق أن تضل طريقك فيها.",
    "aboutBefore": "مرحباً بكم في",
    "aboutAfter": "من أجل رحلة"
  }
}
function editedFields(code, saved = {}) {
  return Object.fromEntries(Object.entries(saved).filter(([key, value]) =>
    previousCopy[code]?.[key] !== value))
}

const normalizeSiteContent = (value) => value?.version === 2 ? { ...defaultSiteContent, ...value, appearance: { ...defaultSiteContent.appearance, ...value.appearance, background: !value.appearance?.background || value.appearance.background === '#f4f5f6' ? defaultSiteContent.appearance.background : value.appearance.background, images: { ...defaultSiteContent.appearance.images, ...value.appearance?.images }, imageCrops: { ...defaultSiteContent.appearance.imageCrops, ...value.appearance?.imageCrops }, sectionStyles: { ...defaultSiteContent.appearance.sectionStyles, ...value.appearance?.sectionStyles } }, customSections: value.customSections ?? [], languages: Object.fromEntries(Object.entries(defaultSiteContent.languages).map(([code, defaults]) => [code, { ...defaults, ...editableSectionDefaults[code], ...editedFields(code, value.languages?.[code]) }])) } : { ...defaultSiteContent, languages: Object.fromEntries(Object.entries(defaultSiteContent.languages).map(([code, defaults]) => [code, { ...defaults, ...editableSectionDefaults[code] }])) }

function buildPublicUi(language, editableCopy) {
  const base = publicTranslations[language] ?? publicTranslations.en
  const copy = { ...editableSectionDefaults[language], ...editableCopy }
  return {
    ...base,
    aboutLabel: copy.aboutLabel,
    aboutIntro: copy.aboutIntro,
    aboutText: copy.aboutText,
    servicesLead: copy.servicesLead,
    servicesAccent: copy.servicesAccent,
    servicesTail: copy.servicesTail,
    servicesHeading: <>{copy.servicesLead}<span>{copy.servicesAccent}</span>{copy.servicesTail}</>,
    services: base.services.map(([, , icon], index) => [copy[`service${index}Title`], copy[`service${index}Description`], icon]),
  }
}

function useStoredState(key, initialValue, preferInitial = false) {
  const [value, setValue] = useState(() => {
    if (preferInitial) return initialValue
    try { return JSON.parse(localStorage.getItem(key)) ?? initialValue } catch { return initialValue }
  })
  useEffect(() => {
    if (!preferInitial) localStorage.setItem(key, JSON.stringify(value))
  }, [key, value, preferInitial])
  return [value, setValue]
}

// The dashboard chart is derived from saved bookings rather than presentation-only demo bars.
function BookingActivityChart({ bookings }) {
  const recent = bookings.slice(-7)
  const series = Array.from({ length: 7 }, (_, index) => recent[index - (7 - recent.length)] ?? null)
  const peak = Math.max(1, ...series.map((booking) => Number(booking?.value || 0)))
  return <section className="admin-card activity-card"><p className="eyebrow">მიმდინარე მონაცემები</p><h2>ჯავშნების აქტივობა</h2><div className="activity-chart" aria-label="Booking value chart">{series.map((booking, index) => { const value = Number(booking?.value || 0); const height = value ? Math.max(10, Math.round((value / peak) * 100)) : 4; return <i key={`${booking?.id ?? 'empty'}-${index}`} className={value && value === peak ? 'is-peak' : ''} style={{ height: `${height}%` }} title={booking ? `₾${value}` : '₾0'} /> })}</div><div className="activity-labels">{series.map((booking, index) => <span key={`${booking?.id ?? 'empty'}-${index}`}>{booking?.date?.slice(0, 7) || '—'}</span>)}</div><p className="activity-note">{bookings.length ? <><b>{bookings.length}</b> ჯავშანი გაქვთ შენახული პანელში.</> : 'ჯერ ჯავშნები არ არის დამატებული.'}</p></section>
}

// Both APIs use original database IDs. A partial translation only replaces
// the supplied fields, leaving the remaining localised copy intact.
function catalogueCopy(resource, row, code) {
  const copy = { ...catalogueTranslations[resource][row.id]?.[code] }
  for (const field of ['title', 'location', 'description']) {
    const value = row.translations?.[code]?.[field]
    if (typeof value === 'string' && value.trim()) copy[field] = value
  }
  return copy
}

function fromServer(data) {
  if (!data) return null
  const tours = data.legacyTours?.map(row => {
    const id = 1700000000000 + Number(row.id)
    const translated = seedTours.find(item => item.id === id)
    const image = /^https:\/\//i.test(row.img) ? row.img : 'https://geotravels.ge/images/' + encodeURIComponent(row.img)
    // The old catalogue's tiny.jpg is a broken placeholder. Keep its replacement.
    const cover = !row.img || row.img === 'tiny.jpg' ? translated?.image || row.fulurlimg || '' : image
    const translations = Object.fromEntries(languageOptions.map(([code]) => {
      const copy = catalogueCopy('tours', row, code)
      const duration = String(row.period ?? '')
      return [code, {
        title: row.city || '', location: translated?.translations?.[code]?.location || '', description: row.shortext || '', ...copy,
        duration: /^\d+$/.test(duration) ? countLabel(code, 'days', duration) : duration,
      }]
    }))
    if (data.versions) {
      const lang = row.lang === 'ge' ? 'ka' : row.lang || 'en'
      translations[lang] = { ...translations[lang], title: row.city, duration: String(row.period ?? ''), description: row.shortext ?? '' }
    }
    return normalizeTour({
      legacy: row, legacyId: row.id, originalCover: cover, title: row.city, duration: row.period, ...translated, image: cover,
      hotel: !excludesHotel(row.text) && Boolean(translated?.hotel),
      id, price: Number(row.price), people: String(row.person), guides: String(row.gidi),
      status: Number(row.active) ? 'გამოქვეყნებული' : 'დრაფტი',
      translations,
    })
  }) ?? data.tours
  const bookings = [...(data.bookings ?? [])]
  for (const row of data.reservations ?? []) {
    const id = 7000000000000 + Number(row.id)
    if (!bookings.some(item => item.id === id)) bookings.push({
      id, legacyId: row.id, guest: row.name, trip: row.tour, email: row.email, phone: row.phone, message: row.message, date: row.addDate, value: 0,
      status: Number(row.archive) > 0 ? 'არქივი' : 'ახალი',
    })
  }
  return { ...data, bookings, tours, hotels: data.legacyHotels?.map(importLegacyHotel) ?? data.hotels }
}

export function AdminPanel({ user, logout, server: snapshot }) {
  const [server] = useState(() => fromServer(snapshot))
  const [section, setSection] = useState('მიმოხილვა')
  const [bookings, setBookings, bookingSync] = useAdminResource('bookings', seedBookings, server)
  const [tours, setTours, tourSync] = useAdminResource('tours', seedTours, server)
  const [hotels, setHotels, hotelSync] = useAdminResource('hotels', seedHotels, server)
  const [vehicles, setVehicles, carSync] = useAdminResource('vehicles', seedVehicles, server)
  const [savedContent, setContent, contentSync] = useAdminResource('content', defaultSiteContent, server)
  const [gallery, , gallerySync] = useAdminResource('gallery', [], server)
  const sync = [bookingSync, tourSync, hotelSync, carSync, contentSync, gallerySync]
  const pending = sync.some(item => item.dirty)
  const failure = sync.find(item => item.status)
  const navigation = server ? ['მიმოხილვა', 'წერილები', 'ჯავშნები', 'ტურები', 'სასტუმროები', 'ტრანსპორტი', 'გალერეა', ...(user?.isOwner ? ['წვდომის მართვა'] : [])] : adminNavigation
  const [saving, setSaving] = useState(false)
  const canEdit = !server || server.writes
  const changeRecord = async (resource, key, item) => {
    if (!server) return true
    if (saving || !canEdit) return false
    setSaving(true)
    try {
      const [path, body] = await legacyWrite(resource, key, item, resource === 'hotels' ? hotelLanguage : tourLanguage)
      await siteRequest(path, { method:'POST', csrf:server.csrf, body })
      if (resource === 'tours') {
        const {posts} = await siteRequest('/Posts')
        setTours(fromServer({legacyTours:posts ?? [], versions:{}}).tours)
      } else if (resource === 'hotels') {
        const [rows] = await siteRequest('/Hotels')
        setHotels((rows ?? []).map(importLegacyHotel))
      } else {
        const {bookings} = await siteRequest('/bookings')
        setBookings(fromServer({reservations:bookings ?? []}).bookings)
      }
      return true
    } catch (error) {
      window.alert(error.status === 422 ? 'შეამოწმეთ ველები და ფოტოს ბმული.' :
        'შენახვა ვერ დადასტურდა. ხელახლა ცდამდე განაახლეთ გვერდი.')
      return false
    } finally { setSaving(false) }
  }
  useEffect(() => {
    if (!pending) return
    const warn = event => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [pending])
  const content = normalizeSiteContent(savedContent)
  const [editLanguage, setEditLanguage] = useState('ka')
  const [showTourForm, setShowTourForm] = useState(false)
  const [tourLanguage, setTourLanguage] = useState('ka')
  const [tourDraft, setTourDraft] = useState(blankTour)
  const [editingTourId, setEditingTourId] = useState(null)
  const [showHotelForm, setShowHotelForm] = useState(false)
  const [hotelLanguage, setHotelLanguage] = useState('ka')
  const [hotelDraft, setHotelDraft] = useState(blankHotel)
  const [editingHotelId, setEditingHotelId] = useState(null)
  const [hotelImporting, setHotelImporting] = useState(false)
  const [hotelImportError, setHotelImportError] = useState('')
  const [legacyHotelsImporting, setLegacyHotelsImporting] = useState(false)
  const [legacyHotelsError, setLegacyHotelsError] = useState('')
  const [showVehicleForm, setShowVehicleForm] = useState(false)
  const [vehicleDraft, setVehicleDraft] = useState(blankVehicle)
  const [editingVehicleId, setEditingVehicleId] = useState(null)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [search, setSearch] = useState('')
  useEffect(() => {
    if (connected || localStorage.getItem('geotravels-demo-bookings-removed')) return
    setBookings((items) => items.filter((booking) => Number(booking.id) > 10))
    localStorage.setItem('geotravels-demo-bookings-removed', 'true')
  }, [setBookings])
  useEffect(() => {
    if (connected || localStorage.getItem('geotravels-old-tours-v2')) return
    setTours((items) => [...items.filter((tour) => Number(tour.id) > 10 && !seedTours.some((imported) => imported.id === tour.id)), ...seedTours])
    localStorage.setItem('geotravels-old-tours-v2', 'true')
  }, [setTours])
  const managedBookings = bookings.filter((booking) => Number(booking.id) > 10)
  const confirmed = managedBookings.filter((booking) => booking.status === 'დადასტურებული')
  const revenue = confirmed.reduce((total, booking) => total + Number(booking.value || 0), 0)
  // Earlier builds included demonstration records with tiny IDs; catalogues now show only managed content.
  const managedTours = tours.filter((tour) => Number(tour.id) > 10)
  const managedHotels = hotels.filter((hotel) => Number(hotel.id) > 10)
  const approve = (id) => server ? changeRecord('bookings', bookings.find(b => b.id === id).legacyId) : setBookings((items) => items.map((booking) => booking.id === id ? { ...booking, status: 'დადასტურებული' } : booking))
  const deleteTour = (id) => server ? changeRecord('tours', tours.find(t => t.id === id).legacyId, null) : setTours((items) => items.filter((tour) => tour.id !== id))
  const deleteHotel = (id) => server ? changeRecord('hotels', hotels.find(h => h.id === id).legacyId, null) : setHotels((items) => items.filter((hotel) => hotel.id !== id))
  const deleteVehicle = (id) => setVehicles((items) => items.filter((vehicle) => vehicle.id !== id))
  const openNewTour = () => { setEditingTourId(null); setTourLanguage('ka'); setTourDraft(blankTour()); setShowTourForm(true) }
  const openTourEditor = (tour) => { setEditingTourId(tour.id); setTourLanguage(tour.legacy?.lang === 'ge' ? 'ka' : tour.legacy?.lang ?? 'ka'); setTourDraft(normalizeTour(tour)); setShowTourForm(true) }
  const openNewHotel = () => { setEditingHotelId(null); setHotelLanguage('ka'); setHotelDraft(blankHotel()); setShowHotelForm(true) }
  const openHotelEditor = (hotel) => { setEditingHotelId(hotel.id); setHotelLanguage(server ? 'en' : 'ka'); setHotelDraft(normalizeHotel(hotel)); setShowHotelForm(true) }
  const openNewVehicle = () => { setEditingVehicleId(null); setVehicleDraft(blankVehicle()); setShowVehicleForm(true) }
  const openVehicleEditor = (vehicle) => { setEditingVehicleId(vehicle.id); setVehicleDraft(normalizeVehicle(vehicle)); setShowVehicleForm(true) }
  const saveTour = async (event) => {
    event.preventDefault()
    const savedTour = { ...tourDraft, localTourDetails: true, id: editingTourId ?? Date.now(), price: Number(tourDraft.price), translations: tourDraft.translations }
    if (!await changeRecord('tours', savedTour.legacyId, savedTour)) return
    if (!server) setTours((items) => editingTourId ? items.map((tour) => tour.id === editingTourId ? savedTour : tour) : [...items, savedTour])
    setShowTourForm(false)
    setEditingTourId(null)
    setTourDraft(blankTour())
  }
  const updateTourDraft = (field, value) => setTourDraft((tour) => ({ ...tour, translations: { ...tour.translations, [tourLanguage]: { ...tour.translations[tourLanguage], [field]: value } } }))
  const saveHotel = async (event) => { event.preventDefault(); const savedHotel = { ...hotelDraft, id: editingHotelId ?? Date.now(), price: hotelDraft.price ? Number(hotelDraft.price) : null, translations: hotelDraft.translations }; if (!await changeRecord('hotels', savedHotel.legacyId, savedHotel)) return; if (!server) setHotels((items) => editingHotelId ? items.map((hotel) => hotel.id === editingHotelId ? savedHotel : hotel) : [...items, savedHotel]); setShowHotelForm(false); setEditingHotelId(null); setHotelDraft(blankHotel()) }
  const updateHotelDraft = (field, value) => setHotelDraft((hotel) => ({ ...hotel, translations: { ...hotel.translations, [hotelLanguage]: { ...hotel.translations[hotelLanguage], [field]: value } } }))
  const refreshLegacyHotels = async () => {
    setLegacyHotelsImporting(true)
    setLegacyHotelsError('')
    try {
      const records = await loadLegacyCatalogue('hotels')
      if (!Array.isArray(records)) throw new Error('სასტუმროების მონაცემები ვერ მოიძებნა.')
      setHotels((current) => mergeLegacyHotels(current, records))
    } catch (error) {
      setLegacyHotelsError(error instanceof Error ? error.message : 'იმპორტი ვერ მოხერხდა.')
    } finally {
      setLegacyHotelsImporting(false)
    }
  }
  const importBookingHotel = async () => {
    const link = hotelDraft.bookingUrl?.trim()
    if (!link) { setHotelImportError('ჩასვი Booking.com-ის ან Hotels.com-ის ბმული.'); return }
    let bookingUrl
    try { bookingUrl = new URL(link) } catch { setHotelImportError('ბმული არასწორია.'); return }
    const supportedSource = ['booking.com', 'hotels.com'].some((host) => bookingUrl.hostname === host || bookingUrl.hostname.endsWith(`.${host}`))
    if (!supportedSource) { setHotelImportError('გამოიყენე Booking.com-ის ან Hotels.com-ის ბმული.'); return }
    setHotelImporting(true); setHotelImportError('')
    try {
      const response = await fetch(`/api/hotel-import?url=${encodeURIComponent(bookingUrl.href)}`)
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || 'ინფორმაციის იმპორტი ვერ მოხერხდა.')
      const html = payload.html
      const documentData = new DOMParser().parseFromString(html, 'text/html')
      const meta = (key) => documentData.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute('content')?.trim() || ''
      const schema = [...documentData.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => { try { const data = JSON.parse(script.textContent || '{}'); return Array.isArray(data) ? data : data['@graph'] || [data] } catch { return [] } }).find((item) => item?.['@type'] === 'Hotel' || item?.['@type']?.includes?.('Hotel')) || {}
      const title = (schema.name || meta('og:title') || documentData.title || '').replace(/\s*[|–-]\s*(Booking|Hotels)\.com.*$/i, '').trim()
      const description = schema.description || meta('og:description') || meta('description')
      const location = schema.address?.addressLocality || schema.address?.addressRegion || ''
      const rating = String(schema.starRating?.ratingValue || '').match(/[1-5]/)?.[0]
      const image = Array.isArray(schema.image) ? schema.image[0] : schema.image || meta('og:image')
      if (!title && !description && !image) throw new Error('no metadata')
      setHotelDraft((hotel) => ({ ...hotel, bookingUrl: bookingUrl.href, stars: rating || hotel.stars, image: image || hotel.image, translations: Object.fromEntries(languageOptions.map(([code]) => [code, { ...hotel.translations[code], title: title || hotel.translations[code].title, location: location || hotel.translations[code].location, description: description || hotel.translations[code].description }])) }))
    } catch (error) { setHotelImportError(error instanceof Error ? error.message : 'ინფორმაციის იმპორტი ვერ მოხერხდა.') } finally { setHotelImporting(false) }
  }
  const saveVehicle = (event) => { event.preventDefault(); const savedVehicle = { ...vehicleDraft, id: editingVehicleId ?? Date.now(), seats: Number(vehicleDraft.seats), price: Number(vehicleDraft.price) }; setVehicles((items) => editingVehicleId ? items.map((vehicle) => vehicle.id === editingVehicleId ? savedVehicle : vehicle) : [...items, savedVehicle]); setShowVehicleForm(false); setEditingVehicleId(null); setVehicleDraft(blankVehicle()) }
  // Resize uploaded photos before saving to local storage so tours stay lightweight.
  const uploadTourImage = (event, field = 'image') => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, (field === 'image' ? 1400 : 500) / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        setTourDraft((tour) => ({ ...tour, [field]: canvas.toDataURL('image/webp', .82) }))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }
  const uploadHotelImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const image = new Image(); image.onload = () => { const scale = Math.min(1, 1400 / Math.max(image.width, image.height)); const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); setHotelDraft((hotel) => ({ ...hotel, image: canvas.toDataURL('image/webp', .82) })) }; image.src = String(reader.result) }
    reader.readAsDataURL(file)
  }
  const uploadVehicleImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const image = new Image(); image.onload = () => { const scale = Math.min(1, 1400 / Math.max(image.width, image.height)); const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); setVehicleDraft((vehicle) => ({ ...vehicle, image: canvas.toDataURL('image/webp', .82) })) }; image.src = String(reader.result) }
    reader.readAsDataURL(file)
  }
  const createBooking = (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); setBookings((items) => [...items, { id: Date.now(), guest: form.get('guest'), trip: form.get('trip'), date: form.get('date'), value: Number(form.get('value')), status: 'ახალი' }]); setShowBookingForm(false); event.currentTarget.reset() }
  const filteredBookings = managedBookings.filter((booking) => `${booking.guest} ${booking.trip}`.toLowerCase().includes(search.toLowerCase()))
  const updateLocale = (field, value) => setContent((current) => ({ ...normalizeSiteContent(current), languages: { ...normalizeSiteContent(current).languages, [editLanguage]: { ...normalizeSiteContent(current).languages[editLanguage], [field]: value } } }))
  const updateAppearance = (field, value) => setContent((current) => ({ ...normalizeSiteContent(current), appearance: { ...normalizeSiteContent(current).appearance, [field]: value } }))
  // Per-section layout settings are kept with the site content, so canvas edits are reflected publicly.
  const updateSectionStyle = (id, field, value) => setContent((current) => { const next = normalizeSiteContent(current); return { ...next, appearance: { ...next.appearance, sectionStyles: { ...next.appearance.sectionStyles, [id]: { ...next.appearance.sectionStyles[id], [field]: value } } } } })
  const updateImageCrop = (id, field, value) => setContent((current) => { const next = normalizeSiteContent(current); return { ...next, appearance: { ...next.appearance, imageCrops: { ...next.appearance.imageCrops, [id]: { ...next.appearance.imageCrops[id], [field]: Number(value) } } } } })
  const updateContentImage = (id, image) => setContent((current) => { const next = normalizeSiteContent(current); return { ...next, appearance: { ...next.appearance, images: { ...next.appearance.images, [id]: image } } } })
  const addCustomSection = () => {
    const id = Date.now()
    setContent((current) => ({ ...normalizeSiteContent(current), customSections: [...normalizeSiteContent(current).customSections, { id, image: '', translations: Object.fromEntries(languageOptions.map(([code]) => [code, { eyebrow: 'GeoTravels', title: '', description: '', action: '' }])) }] }))
    return id
  }
  const updateCustomSection = (id, field, value) => setContent((current) => ({ ...normalizeSiteContent(current), customSections: normalizeSiteContent(current).customSections.map((section) => section.id === id ? field === 'image' ? { ...section, image: value } : { ...section, translations: { ...section.translations, [editLanguage]: { ...section.translations[editLanguage], [field]: value } } } : section) }))
  const updateCustomSectionImage = (id, image) => setContent((current) => ({ ...normalizeSiteContent(current), customSections: normalizeSiteContent(current).customSections.map((section) => section.id === id ? { ...section, image } : section) }))
  const removeCustomSection = (id) => setContent((current) => ({ ...normalizeSiteContent(current), customSections: normalizeSiteContent(current).customSections.filter((section) => section.id !== id) }))
  const moveCustomSection = (id, direction) => setContent((current) => { const next = [...normalizeSiteContent(current).customSections]; const index = next.findIndex((section) => section.id === id); const target = index + direction; if (index < 0 || target < 0 || target >= next.length) return current; [next[index], next[target]] = [next[target], next[index]]; return { ...normalizeSiteContent(current), customSections: next } })
  // Hero uploads use the same lightweight, browser-local approach as tour photos.
  const uploadHeroImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, 1800 / Math.max(image.width, image.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
        updateAppearance('heroImage', canvas.toDataURL('image/webp', .84))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }
  const uploadContentImage = (id, event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const image = new Image(); image.onload = () => { const scale = Math.min(1, 1800 / Math.max(image.width, image.height)); const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); updateContentImage(id, canvas.toDataURL('image/webp', .84)) }; image.src = String(reader.result) }
    reader.readAsDataURL(file)
  }
  const uploadCustomSectionImage = (id, event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { const image = new Image(); image.onload = () => { const scale = Math.min(1, 1600 / Math.max(image.width, image.height)); const canvas = document.createElement('canvas'); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height); updateCustomSectionImage(id, canvas.toDataURL('image/webp', .84)) }; image.src = String(reader.result) }
    reader.readAsDataURL(file)
  }
  const createAction = {
    'ტურები': canEdit && ['+ ტურის შექმნა', openNewTour],
    'სასტუმროები': canEdit && ['+ სასტუმროს დამატება', openNewHotel],
    'ტრანსპორტი': !server?.carsOffline && ['+ მანქანის დამატება', openNewVehicle],
    'ჯავშნები': !server && ['+ ჯავშნის დამატება', () => setShowBookingForm(true)],
  }[section]
  return <main className="admin-shell" lang="ka">
    <aside className="admin-sidebar">
      <a className="admin-brand" href={publicOrigin}><img src={asset('icons/geotravels_logo.svg')} alt="GeoTravels" /></a>
      <nav className="admin-nav" aria-label="ადმინისტრაციის მენიუ">{navigation.map((item) => <button key={item} aria-current={section === item ? "page" : undefined} className={section === item ? 'admin-nav-item active' : 'admin-nav-item'} onClick={() => setSection(item)}><span className="admin-nav-mark" />{item}</button>)}</nav>
      <div className="admin-user"><span>GT</span><div><strong title={user.email}>{user.name}</strong><small>ადმინისტრატორი</small></div></div>
      <button className="admin-ghost" disabled={pending && !failure} onClick={logout}>გასვლა</button>
    </aside>
    <section className="admin-main">
      {server && !canEdit && ['ტურები','სასტუმროები','ჯავშნები'].includes(section) && <p role="status">მხოლოდ წაკითხვა</p>}
      {server?.carsOffline && section === 'ტრანსპორტი' && <p role="status">ტრანსპორტის სერვისი დროებით მიუწვდომელია.</p>}
      {saving && <p role="status">ინახება…</p>}
      {pending && <div className="sync-notice" role="status">
        {failure?.status === 'conflict' ? 'ცვლილებები არ შენახულა. მონაცემები შეიცვალა. შეინახეთ თქვენი ტექსტი და განაახლეთ გვერდი.' :
          failure ? <>ცვლილებები არ შენახულა. <button type="button" onClick={failure.retry}>ხელახლა ცდა</button></> : 'ინახება…'}
      </div>}
      <header className="admin-topbar">
        <h1>{section}<span>.</span></h1>
        <div className="admin-actions">
          <a className="admin-ghost" href={publicOrigin}>საიტის ნახვა ↗</a>
          {createAction && <button className="admin-primary" disabled={saving} onClick={createAction[1]}>{createAction[0]}</button>}
        </div>
      </header>
      {server && section === 'წერილები' && <AdminInbox />}
      {user?.isOwner && section === 'წვდომის მართვა' && <AdminWhitelist csrf={server.csrf} />}
      {server && section === 'გალერეა' && <section className="admin-card">

        {!gallery.length && <p>{server.galleryOffline ? 'გალერეა დროებით მიუწვდომელია.' : 'ფოტოები არ არის.'}</p>}
        <div className="admin-listing-grid">{gallery.map((name) => <div key={name}>
          <img width="100%" loading="lazy" alt={name} src={legacyImageBase.gallery + encodeURIComponent(name)} />
        </div>)}</div>
      </section>}
      {section === 'მიმოხილვა' && <><div className="admin-metrics"><article><p>ახალი მოთხოვნები</p><strong>{managedBookings.filter((booking) => booking.status === 'ახალი').length}</strong><small>თქვენს პასუხს ელოდება</small></article>{server ? <>
        <article><p>არქივში გადატანილი ჯავშნები</p><strong>{managedBookings.filter(item => item.status === 'არქივი').length}</strong></article>
        <article><p>სასტუმროები</p><strong>{managedHotels.length}</strong></article>
        <article><p>ტურები</p><strong>{managedTours.length}</strong></article>
      </> : <><article><p>დადასტურებული ჯავშნები</p><strong>{confirmed.length}</strong><small>შენახული ჯავშნებიდან</small></article><article><p>ტურებიდან მიღებული შემოსავალი</p><strong>₾{revenue.toLocaleString()}</strong><small>დადასტურებული ჯავშნების ჯამი</small></article><article><p>გამოქვეყნებული ტურები</p><strong>{managedTours.filter((tour) => tour.status === 'გამოქვეყნებული').length}</strong><small>სულ {managedTours.length} შენახული</small></article></>}</div><div className="admin-grid"><section className="admin-card booking-card"><div className="admin-card-title"><div><p className="eyebrow">ბოლო</p><h2>ჯავშნები</h2></div><button className="text-button" onClick={() => setSection('ჯავშნები')}>ყველას ნახვა</button></div><div className="booking-list">{managedBookings.length ? managedBookings.slice(-4).reverse().map((booking) => <div className="booking-row" key={booking.id}><div className="booking-avatar">{booking.guest.slice(0, 1)}</div><div className="booking-details"><strong>{booking.guest}</strong>{server && <span>{booking.phone} · {booking.email} · {booking.message}</span>}<span>{booking.trip} · {booking.date}</span></div><span className={`booking-status ${booking.status}`}>{booking.status}</span>{canEdit && booking.status === 'ახალი' && <button className="approve-button" onClick={() => approve(booking.id)}>{server ? 'არქივში გადატანა' : 'დადასტურება'}</button>}</div>) : <p className="admin-empty">ჯერ ჯავშნები არ არის დამატებული.</p>}</div></section><BookingActivityChart bookings={managedBookings} /></div></>}
      {section === 'ჯავშნები' && <section className="admin-card admin-table"><input className="admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="სტუმრის ან ტურის ძიება" /><div className="booking-list">{filteredBookings.map((booking) => <div className="booking-row" key={booking.id}><div className="booking-avatar">{booking.guest.slice(0, 1)}</div><div className="booking-details"><strong>{booking.guest}</strong><span>{booking.trip} · {booking.date}{!server && <> · ₾{booking.value}</>}</span>{server && <span>{[booking.phone, booking.email, booking.message].filter(Boolean).join(' · ')}</span>}</div><span className={`booking-status ${booking.status}`}>{booking.status}</span>{canEdit && booking.status === 'ახალი' && <button className="approve-button" onClick={() => approve(booking.id)}>{server ? 'არქივში გადატანა' : 'დადასტურება'}</button>}</div>)}</div></section>}
      {section === 'ტურები' && <section className="admin-card admin-table admin-catalogue"><div className="admin-listing-grid">{managedTours.length ? managedTours.map((rawTour, index) => { const tour = normalizeTour(rawTour); return <TourCard key={tour.id} tour={tour} language="ka" labels={tourPageLabels.ka} index={index} managementActions={canEdit ? <><button type="button" className="admin-card-edit" onClick={() => openTourEditor(tour)}>რედაქტირება</button><button type="button" className="admin-card-delete" onClick={() => deleteTour(tour.id)}>წაშლა</button></> : <span>მხოლოდ წაკითხვა</span>} /> }) : <p className="admin-empty">ტურები ჯერ არ არის დამატებული.</p>}</div></section>}
      {section === 'სასტუმროები' && <section className="admin-card admin-table admin-catalogue">{!server && <div className="admin-card-title"><button type="button" className="admin-ghost" onClick={refreshLegacyHotels} disabled={legacyHotelsImporting}>{legacyHotelsImporting ? 'იტვირთება…' : 'ძველი საიტიდან განახლება'}</button>{legacyHotelsError && <p className="admin-import-error">{legacyHotelsError}</p>}</div>}<div className="admin-listing-grid">{managedHotels.length ? managedHotels.map((rawHotel, index) => { const hotel = normalizeHotel(rawHotel); return <HotelCard key={hotel.id} hotel={hotel} language="ka" labels={hotelPageLabels.ka} index={index} managementActions={canEdit ? <><button type="button" className="admin-card-edit" onClick={() => openHotelEditor(hotel)}>რედაქტირება</button><button type="button" className="admin-card-delete" onClick={() => deleteHotel(hotel.id)}>წაშლა</button></> : <span>მხოლოდ წაკითხვა</span>} /> }) : <p className="admin-empty">სასტუმროები ჯერ არ არის დამატებული.</p>}</div></section>}
      {section === 'ტრანსპორტი' && !server?.carsOffline && <section className="admin-card admin-table admin-catalogue"><div className="admin-listing-grid">{vehicles.length ? vehicles.map((rawVehicle) => { const vehicle = normalizeVehicle(rawVehicle); return <AdminVehicleCard key={vehicle.id} vehicle={vehicle} onEdit={() => openVehicleEditor(vehicle)} onDelete={() => deleteVehicle(vehicle.id)} /> }) : <p className="admin-empty">მანქანები ჯერ არ არის დამატებული.</p>}</div></section>}
      {section === 'კონტენტი' && <ContentEditor content={content} language={editLanguage} languageOptions={languageOptions} ui={buildPublicUi(editLanguage, content.languages[editLanguage])} onLanguageChange={setEditLanguage} onLocaleChange={updateLocale} onAppearanceChange={updateAppearance} onHeroUpload={uploadHeroImage} onImageUpload={uploadContentImage} onImageCropChange={updateImageCrop} onSectionStyleChange={updateSectionStyle} onAddSection={addCustomSection} onUpdateSection={updateCustomSection} onRemoveSection={removeCustomSection} onMoveSection={moveCustomSection} onSectionImageUpload={uploadCustomSectionImage} />}
      {!server && section === 'პარამეტრები' && <section className="admin-card admin-content"><div><p className="eyebrow">ლოკალური სამუშაო სივრცე</p><h2>პანელის მონაცემები<span>.</span></h2><p>ჯავშნები, ტურები, სასტუმროები, ტრანსპორტი და კონტენტი ინახება ამ ბრაუზერში. გასუფთავება მხოლოდ ამ ლოკალურ მონაცემებს წაშლის.</p></div><button className="admin-ghost" onClick={() => { localStorage.removeItem('geotravels-bookings'); localStorage.removeItem('geotravels-tours'); localStorage.removeItem('geotravels-hotels'); localStorage.removeItem('geotravels-vehicles'); localStorage.removeItem('geotravels-content'); window.location.reload() }}>ლოკალური მონაცემების გასუფთავება</button></section>}
      {(showTourForm || showBookingForm) && <div className={showTourForm ? 'admin-modal tour-editor-screen' : 'admin-modal'} onClick={() => { setShowTourForm(false); setShowBookingForm(false); setEditingTourId(null) }}><form className={showTourForm ? 'admin-modal-card tour-editor-modal' : 'admin-modal-card'} onClick={(event) => event.stopPropagation()} onSubmit={showTourForm ? saveTour : createBooking}><div className="admin-card-title"><div><p className="eyebrow">ტურების კატალოგი</p><h2>{showTourForm ? editingTourId ? 'ტურის რედაქტირება' : 'ტურის შექმნა' : 'ჯავშნის დამატება'}</h2></div><button type="button" className="text-button" onClick={() => { setShowTourForm(false); setShowBookingForm(false); setEditingTourId(null) }}>დახურვა</button></div>{showTourForm ? <div className="tour-editor-layout"><div className="tour-editor-fields">{server ? <>

<label>ენა<select disabled={!!editingTourId} value={tourLanguage} onChange={event => setTourLanguage(event.target.value)}>{languageOptions.map(([code,label]) => <option key={code} value={code}>{label}</option>)}</select></label>
<label>ტურის სახელი<input required maxLength={255} value={tourDraft.translations[tourLanguage].title} onChange={e=>updateTourDraft('title',e.target.value)} /></label>
<label>მოკლე აღწერა<textarea value={tourDraft.translations[tourLanguage].description} onChange={e=>updateTourDraft('description',e.target.value)} /></label>
<label>სრული აღწერა<textarea value={tourDraft.fullText ?? tourDraft.legacy?.text ?? ''} onChange={e=>setTourDraft({...tourDraft,fullText:e.target.value})} /></label>
<label>ხანგრძლივობა (დღე)<input required maxLength={12} value={tourDraft.translations[tourLanguage].duration} onChange={e=>updateTourDraft('duration',e.target.value)} /></label>
{[['people','ადამიანები',1],['guides','გიდები',0],['price','ფასი (₾)',0]].map(([key,label,min])=><label key={key}>{label}<input required type="number" min={min} step={key==='price'?'any':1} value={tourDraft[key]} onChange={e=>setTourDraft({...tourDraft,[key]:e.target.value})} /></label>)}
<label>ფოტოს ბმული<input required type="url" maxLength={255} value={tourDraft.image} onChange={e=>setTourDraft({...tourDraft,image:e.target.value})} /></label>
<button className="admin-primary" disabled={saving}>შენახვა</button></> : <><div className="language-tabs">{languageOptions.map(([code, label]) => <button type="button" key={code} className={tourLanguage === code ? 'active' : ''} onClick={() => setTourLanguage(code)}>{label}</button>)}</div><label>ტურის სახელი<input value={tourDraft.translations[tourLanguage].title} onChange={(event) => updateTourDraft('title', event.target.value)} required={tourLanguage === 'ka'} /></label><label>რეგიონი<input value={tourDraft.translations[tourLanguage].location} onChange={(event) => updateTourDraft('location', event.target.value)} placeholder="მაგ., იმერეთი" /></label><div className="tour-editor-dual"><label>ხანგრძლივობა<input value={tourDraft.translations[tourLanguage].duration} onChange={(event) => updateTourDraft('duration', event.target.value)} required={tourLanguage === 'ka'} /></label><label>ადამიანები<input value={tourDraft.people} onChange={(event) => setTourDraft((tour) => ({ ...tour, people: event.target.value }))} type="number" min="1" /></label></div><label>აღწერა<textarea value={tourDraft.translations[tourLanguage].description} onChange={(event) => updateTourDraft('description', event.target.value)} /></label>
      <label>მარშრუტი (თითოეული გაჩერება ახალ ხაზზე)<textarea value={tourDraft.translations[tourLanguage].route ?? ''} onChange={event => updateTourDraft('route', event.target.value)} /></label>
      <label>დამატებითი ინფორმაცია (შეხვედრის ადგილი, კვება, ბილეთები)<textarea value={tourDraft.translations[tourLanguage].notes ?? ''} onChange={event => updateTourDraft('notes', event.target.value)} /></label><div className="tour-editor-dual"><label>ტრანსპორტი<select value={tourDraft.vehicle} onChange={(event) => setTourDraft((tour) => ({ ...tour, vehicleId: null, vehicle: event.target.value }))}><option value="">ტრანსპორტის გარეშე</option>{Object.entries(vehicleTypes).map(([type, copy]) => <option key={type} value={type}>{copy.ka}</option>)}</select></label><label>გიდების რაოდენობა<input value={tourDraft.guides} onChange={(event) => setTourDraft((tour) => ({ ...tour, guides: event.target.value }))} type="number" min="0" /></label></div><label className="hotel-toggle"><input type="checkbox" checked={tourDraft.hotel} onChange={(event) => setTourDraft((tour) => ({ ...tour, hotel: event.target.checked }))} /><span>სასტუმრო შედის ტურში</span></label>
      {tourDraft.vehicle && <label>მანქანა<select value={tourDraft.vehicleId ?? ''} onChange={event => setTourDraft(tour => ({ ...tour, vehicleId: event.target.value }))}>
        <option value="">მაგალითის ჩვენება</option>
        {vehicles.map(car => <option key={car.id} value={car.id}>{car.brand} {car.model}</option>)}
      </select></label>}
      {tourDraft.hotel && <label>სასტუმრო<select value={tourDraft.hotelId ?? ''} onChange={event => setTourDraft(tour => ({ ...tour, hotelId: event.target.value }))}>
        <option value="">მაგალითის ჩვენება</option>
        {managedHotels.map(hotel => <option key={hotel.id} value={hotel.id}>{hotel.translations?.ka?.title || hotel.translations?.en?.title || hotel.title}</option>)}
      </select></label>}
      {Number(tourDraft.guides) > 0 && <>
        <label>მთავარი გიდის სახელი<input value={tourDraft.guideName ?? ''} onChange={event => setTourDraft(tour => ({ ...tour, guideName: event.target.value }))} /></label>
        <label className="image-upload">გიდის ფოტო<input type="file" accept="image/*" onChange={event => uploadTourImage(event, 'guidePhoto')} /><span>{tourDraft.guidePhoto ? 'ფოტოს შეცვლა' : 'ფაილის არჩევა'}</span></label>
        {tourDraft.guidePhoto && <button type="button" className="admin-ghost" onClick={() => setTourDraft(tour => ({ ...tour, guidePhoto: '' }))}>გიდის ფოტოს წაშლა</button>}
      </>}
      <div className="tour-editor-dual"><label>ფასი (₾)<input value={tourDraft.price} onChange={(event) => setTourDraft((tour) => ({ ...tour, price: event.target.value }))} type="number" min="0" required /></label><label className="image-upload">ტურის ფოტო<input type="file" accept="image/*" onChange={uploadTourImage} /><span>ფაილის არჩევა</span></label></div><label>ან სურათის ბმული<input value={tourDraft.image.startsWith('data:') ? '' : tourDraft.image} onChange={(event) => setTourDraft((tour) => ({ ...tour, image: event.target.value }))} placeholder="https://..." /></label><button className="admin-primary" disabled={saving}>{editingTourId ? 'ცვლილებების შენახვა' : 'ტურის გამოქვეყნება'}</button></>}</div><aside className="tour-live-preview"><div className="preview-heading"><p className="eyebrow">წინასწარი ნახვა</p><span>{languageOptions.find(([code]) => code === tourLanguage)?.[1]}</span></div><TourCard tour={tourDraft} language={tourLanguage} labels={tourPageLabels[tourLanguage]} preview /></aside></div> : <><label>სტუმრის სახელი<input name="guest" required /></label><label>ტური<input name="trip" required /></label><label>თარიღები<input name="date" placeholder="მაგ., 12–15 ივნისი" required /></label><label>ჯავშნის ღირებულება (₾)<input name="value" type="number" min="0" required /></label><button className="admin-primary">შენახვა</button></>}</form></div>}
      {showHotelForm && <div className="admin-modal tour-editor-screen" onClick={() => { setShowHotelForm(false); setEditingHotelId(null) }}><form className="admin-modal-card tour-editor-modal" onClick={(event) => event.stopPropagation()} onSubmit={saveHotel}><div className="admin-card-title"><div><p className="eyebrow">სასტუმროების კატალოგი</p><h2>{editingHotelId ? 'სასტუმროს რედაქტირება' : 'სასტუმროს დამატება'}</h2></div><button type="button" className="text-button" onClick={() => { setShowHotelForm(false); setEditingHotelId(null) }}>დახურვა</button></div><div className="tour-editor-layout"><div className="tour-editor-fields">{server ? <>

<label>სასტუმროს სახელი<input required value={hotelDraft.translations[hotelLanguage].title} onChange={e=>updateHotelDraft('title',e.target.value)} /></label>
<label>მისამართი<input required value={hotelDraft.translations[hotelLanguage].location} onChange={e=>updateHotelDraft('location',e.target.value)} /></label>
<label>ბმული<input type="url" value={hotelDraft.bookingUrl || ''} onChange={e=>setHotelDraft({...hotelDraft,bookingUrl:e.target.value})} /></label>
<label className="image-upload">სასტუმროს ფოტო<input type="file" required={!editingHotelId} accept="image/*" onChange={uploadHotelImage}/><span>ფაილის არჩევა</span></label>
<button className="admin-primary" disabled={saving}>შენახვა</button></> : <><div className="booking-import"><label>Booking.com ან Hotels.com-ის ბმული<input value={hotelDraft.bookingUrl || ''} onChange={(event) => setHotelDraft((hotel) => ({ ...hotel, bookingUrl: event.target.value }))} placeholder="https://www.booking.com/hotel/..." /></label>{!server && <button type="button" className="text-button" onClick={importBookingHotel} disabled={hotelImporting}>{hotelImporting ? 'იტვირთება…' : 'ინფორმაციის იმპორტი'}</button>}{hotelImportError && <p>{hotelImportError}</p>}</div><div className="language-tabs">{languageOptions.map(([code, label]) => <button type="button" key={code} className={hotelLanguage === code ? 'active' : ''} onClick={() => setHotelLanguage(code)}>{label}</button>)}</div><label>სასტუმროს სახელი<input value={hotelDraft.translations[hotelLanguage].title} onChange={(event) => updateHotelDraft('title', event.target.value)} required={hotelLanguage === 'ka'} /></label><label>რეგიონი / ქალაქი<input value={hotelDraft.translations[hotelLanguage].location} onChange={(event) => updateHotelDraft('location', event.target.value)} placeholder="მაგ., თბილისი" /></label><div className="tour-editor-dual"><label>ვარსკვლავები<input value={hotelDraft.stars} onChange={(event) => setHotelDraft((hotel) => ({ ...hotel, stars: event.target.value }))} type="number" min="1" max="5" /></label><label>ნომრები<input value={hotelDraft.rooms} onChange={(event) => setHotelDraft((hotel) => ({ ...hotel, rooms: event.target.value }))} type="number" min="1" /></label></div><label>აღწერა<textarea value={hotelDraft.translations[hotelLanguage].description} onChange={(event) => updateHotelDraft('description', event.target.value)} /></label><div className="tour-editor-dual"><label>ფასი ღამეში (₾)<input value={hotelDraft.price} onChange={(event) => setHotelDraft((hotel) => ({ ...hotel, price: event.target.value }))} type="number" min="0" /></label><label className="image-upload">სასტუმროს ფოტო<input type="file" accept="image/*" onChange={uploadHotelImage} /><span>ფაილის არჩევა</span></label></div><label>ან სურათის ბმული<input value={hotelDraft.image.startsWith('data:') ? '' : hotelDraft.image} onChange={(event) => setHotelDraft((hotel) => ({ ...hotel, image: event.target.value }))} placeholder="https://..." /></label><button className="admin-primary" disabled={saving}>{editingHotelId ? 'ცვლილებების შენახვა' : 'სასტუმროს გამოქვეყნება'}</button></>}</div><aside className="tour-live-preview"><div className="preview-heading"><p className="eyebrow">წინასწარი ნახვა</p><span>{languageOptions.find(([code]) => code === hotelLanguage)?.[1]}</span></div><HotelCard hotel={hotelDraft} language={hotelLanguage} labels={hotelPageLabels[hotelLanguage]} preview /></aside></div></form></div>}
      {showVehicleForm && <div className="admin-modal tour-editor-screen" onClick={() => { setShowVehicleForm(false); setEditingVehicleId(null) }}><form className="admin-modal-card tour-editor-modal" onClick={(event) => event.stopPropagation()} onSubmit={saveVehicle}><div className="admin-card-title"><div><p className="eyebrow">ტრანსპორტის კატალოგი</p><h2>{editingVehicleId ? 'მანქანის რედაქტირება' : 'მანქანის დამატება'}</h2></div><button type="button" className="text-button" onClick={() => { setShowVehicleForm(false); setEditingVehicleId(null) }}>დახურვა</button></div><div className="tour-editor-layout"><div className="tour-editor-fields"><label>ბრენდი<input value={vehicleDraft.brand} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, brand: event.target.value }))} required /></label><label>მოდელი<input value={vehicleDraft.model} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, model: event.target.value }))} required /></label><label>{vehiclePageLabels.ka.carType}<select value={vehicleDraft.type} onChange={event => setVehicleDraft(vehicle => ({ ...vehicle, type: event.target.value }))}>{Object.entries(vehicleTypes).map(([id, name]) => <option key={id} value={id}>{name.ka}</option>)}</select></label><label>ფერი<select value={vehicleDraft.color} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, color: event.target.value }))}><option value="black">შავი</option><option value="white">თეთრი</option><option value="silver">ვერცხლისფერი</option><option value="red">წითელი</option></select></label><div className="tour-editor-dual"><label>ადგილები<input value={vehicleDraft.seats} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, seats: event.target.value }))} type="number" min="1" required /></label><label>ფასი დღეში (₾)<input value={vehicleDraft.price} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, price: event.target.value }))} type="number" min="0" required /></label></div><div className="tour-editor-dual"><label className="image-upload">მანქანის ფოტო<input type="file" accept="image/*" onChange={uploadVehicleImage} /><span>ფაილის არჩევა</span></label><label>ან სურათის ბმული<input value={vehicleDraft.image.startsWith('data:') ? '' : vehicleDraft.image} onChange={(event) => setVehicleDraft((vehicle) => ({ ...vehicle, image: event.target.value }))} placeholder="https://..." /></label></div><button className="admin-primary" disabled={saving}>{editingVehicleId ? 'ცვლილებების შენახვა' : 'მანქანის გამოქვეყნება'}</button></div><aside className="tour-live-preview"><div className="preview-heading"><p className="eyebrow">წინასწარი ნახვა</p></div><VehicleEditorPreview vehicle={vehicleDraft} /></aside></div></form></div>}
    </section>
  </main>
}

function TourCard({ tour: rawTour, language, labels, preview = false, index = 0, managementActions = null, onBook = null }) {
  const tour = normalizeTour(rawTour)
  const copy = tour.translations[language] ?? tour.translations.en
  const image = tour.image || tourImages[index % tourImages.length]

  const vehicleLabel = vehicleTypes[tour.vehicle]?.[language] ?? vehicleTypes[tour.vehicle]?.en
  return <article className={preview ? 'tour-card tour-card-preview' : 'tour-card'} {...(!preview ? magneticCardMotion : {})}><div className="tour-image-wrap"><img className="tour-image" src={image} alt="" loading={preview ? 'eager' : 'lazy'} decoding="async" /><div className="tour-image-fade" /></div>
    <TourTags tour={tour} copy={copy} language={language} labels={labels} vehicle={vehicleLabel} interactive={Boolean(onBook)} />
    <div className="tour-card-copy"><h2>{copy.title || tour.translations.en?.title || '—'}</h2><strong>₾{tour.price || 0}</strong>{managementActions ? <div className="admin-card-actions">{managementActions}</div> : <button type="button" onClick={onBook}>{labels.view}</button>}</div></article>
}

function HotelCard({ hotel: rawHotel, language, labels, preview = false, index = 0, managementActions = null, onBook = null }) {
  const hotel = normalizeHotel(rawHotel)
  const copy = hotel.translations[language] ?? hotel.translations.en
  const image = hotel.image || hotelImages[index % hotelImages.length]
  const hasPrice = Number(hotel.price) > 0
  const hasStars = Number(hotel.stars) > 0
  const hasRooms = Boolean(hotel.rooms)
  return <article className={preview ? 'tour-card tour-card-preview hotel-card' : 'tour-card hotel-card'} {...(!preview ? magneticCardMotion : {})}><div className="tour-image-wrap"><img className="tour-image" src={image} alt="" loading={preview ? 'eager' : 'lazy'} decoding="async" /><div className="tour-image-fade" /></div><div className="tour-pill-row"><span className="tour-pill"><i className="pill-icon region-icon" />{copy.location || labels.location}</span>{hasStars && <span className="tour-pill hotel-rating" aria-label={countLabel(language, 'stars', hotel.stars)}>{Array.from({ length: 5 }, (_, index) => <img key={index} src={asset(`icons/star/${index < Number(hotel.stars) ? 'starfill.svg' : 'starempty.svg'}`)} alt="" />)}</span>}{hasRooms && <span className="tour-pill"><i className="pill-icon person-icon" />{countLabel(language, 'rooms', hotel.rooms)}</span>}</div><div className="tour-card-copy"><h2>{copy.title || hotel.translations.en?.title || '—'}</h2><p>{copy.description}</p><strong>{hasPrice ? <>₾{hotel.price}<small> / {language === 'ka' ? 'ღამე' : language === 'ru' ? 'ночь' : language === 'ar' ? 'ليلة' : 'night'}</small></> : labels.priceOnRequest}</strong>{managementActions ? <div className="admin-card-actions">{managementActions}</div> : <button type="button" onClick={onBook}>{labels.book}</button>}</div></article>
}

function VehicleEditorPreview({ vehicle: rawVehicle }) {
  const vehicle = normalizeVehicle(rawVehicle)
  return <article className="vehicle-card vehicle-card-preview"><div className="vehicle-image">{vehicle.image ? <img src={vehicle.image} alt="" /> : <div className="vehicle-image-placeholder">ფოტოს პრევიუ</div>}</div><div className="vehicle-card-copy"><div className="vehicle-tags"><span>{vehicle.color}</span></div><h2>{vehicle.brand || 'ბრენდი'}</h2><h3>{vehicle.model || 'მოდელი'}</h3><div className="vehicle-details"><span>{vehicle.seats || '—'} ადგილი</span><strong>₾{vehicle.price || 0}<small> / დღე</small></strong></div><button type="button">მანქანის დაჯავშნა</button></div></article>
}

// Uses the same visual treatment as the public vehicle catalogue, with admin actions replacing booking.
function AdminVehicleCard({ vehicle: rawVehicle, onEdit, onDelete }) {
  const vehicle = normalizeVehicle(rawVehicle)
  const labels = vehiclePageLabels.ka
  return <article className="vehicle-card admin-listing-card"><div className="vehicle-image">{vehicle.image ? <img src={vehicle.image} alt={`${vehicle.brand} ${vehicle.model}`} loading="lazy" /> : <div className="vehicle-image-placeholder" />}</div><div className="vehicle-card-copy"><div className="vehicle-tags"><span>{labels.colors[vehicle.color] || vehicle.color}</span></div><h2>{vehicle.brand || '—'}</h2><h3>{vehicle.model || '—'}</h3><div className="vehicle-details"><span>{vehicle.seats || '—'} {labels.seats}</span><strong>₾{vehicle.price || 0}<small> {labels.perDay}</small></strong></div><div className="admin-card-actions"><button type="button" className="admin-card-edit" onClick={onEdit}>რედაქტირება</button><button type="button" className="admin-card-delete" onClick={onDelete}>წაშლა</button></div></div></article>
}

// Keep the public snapshot intact. Only tours explicitly saved in the new editor
// override matching preview entries in this browser.
function readTourEdits() {
  const readList = key => {
    try {
      const list = JSON.parse(localStorage.getItem('geotravels-' + key))
      return Array.isArray(list) ? list : []
    } catch { return [] }
  }
  const tours = readList('tours').filter(tour => tour?.localTourDetails && tour.status === 'გამოქვეყნებული')
  return {
    tours: new Map(tours.map(tour => [String(tour.id), tour])),
    cars: tours.length ? readList('vehicles') : [],
    hotels: tours.length ? readList('hotels') : [],
  }
}

// Public pages use the same read-only requests in development and production.
// Browser drafts are available only through an explicit development preview.
const draftPreview = import.meta.env.DEV && !connected && new URLSearchParams(location.search).has('preview')
const publicLoaders = {
  tours: async signal => fromServer({ legacyTours: await loadLegacyCatalogue('tours', signal) }).tours,
  hotels: async signal => (await loadLegacyCatalogue('hotels', signal)).map(importLegacyHotel),
  gallery: async signal => (await loadLegacyCatalogue('gallery', signal)).filter(name => typeof name === 'string'),
  vehicles: async signal => (await siteRequest('/cars', { signal })).vehicles,
}
const vehicleUnavailable = {
  en: 'Vehicle listings are temporarily unavailable. Contact us for availability.',
  ka: 'ტრანსპორტის სია დროებით მიუწვდომელია. დაგვიკავშირდით მანქანის შესარჩევად.',
  ru: 'Список автомобилей временно недоступен. Свяжитесь с нами, чтобы узнать о наличии.',
  ar: 'قائمة السيارات غير متاحة مؤقتًا. تواصل معنا لمعرفة السيارات المتوفرة.',
}
const catalogueMessages = {
  en: ['Loading…', 'We couldn’t load this section.', 'Try again'],
  ka: ['იტვირთება…', 'ამ განყოფილების ჩატვირთვა ვერ მოხერხდა.', 'ხელახლა ცდა'],
  ru: ['Загрузка…', 'Не удалось загрузить раздел.', 'Повторить'],
  ar: ['جارٍ التحميل…', 'تعذّر تحميل هذا القسم.', 'إعادة المحاولة'],
}
function usePublicCatalogue(resource) {
  const [attempt, retry] = useState(0)
  const [result, setResult] = useState({ rows: [], status: 'loading' })
  // Revalidate when the visitor returns from the admin tab.
  useEffect(() => {
    const refresh = () => retry(n => n + 1)
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)
    let active = true
    publicLoaders[resource](controller.signal).then(rows => {
      if (!Array.isArray(rows)) throw new Error('Invalid catalogue')
      if (active) setResult({ rows, status: 'ready' })
    }).catch(() => {
      if (active) setResult(previous => previous.status === 'ready' ? previous : { rows: [], status: 'error' })
    }).finally(() => clearTimeout(timeout))
    return () => { active = false; clearTimeout(timeout); controller.abort() }
  }, [resource, attempt])
  return { ...result, retry: () => {
    setResult({ rows: [], status: 'loading' })
    retry(n => n + 1)
  } }
}

export default function App({ savedSiteContent }) {
  const [edits] = useState(() => !draftPreview ? { tours: new Map(), cars: [], hotels: [] } : readTourEdits())
  // Tracks the selected navigation item and restarts its click-bounce animation.
  const [active, setActive] = useState(() => ({ tours: 'Tours', hotels: 'Hotels', vehicles: 'Vehicles', gallery: 'Gallery', about: 'About Us', contact: 'Contact' }[new URLSearchParams(window.location.search).get('page')] ?? 'Main'))
  const [pressId, setPressId] = useState(0)
  const [handoff, setHandoff] = useState(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [siteLanguage, setSiteLanguage] = useStoredState('geotravels-site-language', 'en')
  const tours = usePublicCatalogue('tours')
  const hotels = usePublicCatalogue('hotels')
  const gallery = usePublicCatalogue('gallery')
  const vehicles = usePublicCatalogue('vehicles')
  const storedTours = tours.rows
  const storedHotels = hotels.rows
  const storedVehicles = vehicles.rows
  const legacyGallery = gallery.rows
  const galleryLoading = gallery.status === 'loading'
  const [page, setPage] = useState(() => new URLSearchParams(window.location.search).get('page') || 'home')
  const [bookingDetail, setBookingDetail] = useState(null)
  const discoverRef = useRef(null)
  const aboutRef = useRef(null)
  const servicesRef = useRef(null)
  const goHome = (event) => { event?.preventDefault(); window.history.pushState({}, '', asset('')); setPage('home'); setActive('Main'); setHandoff(null) }
  const openBookingDetail = (type, item, index = 0) => {
    window.history.pushState({}, '', `?page=detail&type=${type}`)
    setBookingDetail({ type, item, index })
    setPage('detail')
    window.scrollTo(0, 0)
  }
  const closeBookingDetail = () => {
    const catalogue = bookingDetail?.type === 'hotel' ? 'hotels' : bookingDetail?.type === 'vehicle' ? 'vehicles' : 'tours'
    const activeItem = catalogue === 'hotels' ? 'Hotels' : catalogue === 'vehicles' ? 'Vehicles' : 'Tours'
    window.history.pushState({}, '', `?page=${catalogue}`)
    setPage(catalogue)
    setActive(activeItem)
    setBookingDetail(null)
  }
  const selectNav = (label) => {
    const previous = active
    if (previous === label) return
    setPressId((id) => id + 1)
    setHandoff({ from: previous, to: label })
    if (label === 'Main') { window.history.pushState({}, '', asset('')); setPage('home'); setActive('Main'); return }
    if (label === 'Tours') { setActive('Tours'); window.history.pushState({}, '', '?page=tours'); setPage('tours'); return }
    if (label === 'Hotels') { setActive('Hotels'); window.history.pushState({}, '', '?page=hotels'); setPage('hotels'); return }
    if (label === 'Vehicles') { setActive('Vehicles'); window.history.pushState({}, '', '?page=vehicles'); setPage('vehicles'); return }
    if (label === 'Gallery') { setActive('Gallery'); window.history.pushState({}, '', '?page=gallery'); setPage('gallery'); return }
    if (label === 'About Us') { setActive('About Us'); window.history.pushState({}, '', '?page=about'); setPage('about'); return }
    if (label === 'Contact') { setActive('Contact'); window.history.pushState({}, '', '?page=contact'); setPage('contact'); return }
    setActive(label)
  }
  const siteContent = normalizeSiteContent(savedSiteContent)
  const savedCopy = siteContent.languages[siteLanguage] ?? siteContent.languages.en
  // Upgrade the original preset only. Preserve headlines written in the editor.
  const previousTitle = {
    en: 'Lets explore GEORGIA!',
    ka: 'აღმოაჩინე საქართველო!',
    ru: 'Откройте ГРУЗИЮ!',
    ar: 'اكتشفوا جورجيا!',
  }[siteLanguage]
  const preset = defaultSiteContent.languages[siteLanguage]
  const copy = previousTitle === `${savedCopy.heroLead} ${savedCopy.heroCountry}`
    ? { ...savedCopy, heroLead: preset.heroLead, heroCountry: preset.heroCountry }
    : savedCopy
  const ui = buildPublicUi(siteLanguage, copy)

  // Reveal each content section only after it enters the visitor's viewport.
  useEffect(() => {
    const sections = [discoverRef.current, aboutRef.current, servicesRef.current].filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.16 })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [page])

  const tourLabels = tourPageLabels[siteLanguage] ?? tourPageLabels.en
  const hotelLabels = hotelPageLabels[siteLanguage] ?? hotelPageLabels.en
  const vehicleLabels = vehiclePageLabels[siteLanguage] ?? vehiclePageLabels.en
  const galleryLabels = galleryPageLabels[siteLanguage] ?? galleryPageLabels.en
  const aboutLabels = aboutPageLabels[siteLanguage] ?? aboutPageLabels.en
  const contactLabels = contactPageLabels[siteLanguage] ?? contactPageLabels.en
  const current = new Map([
    ['tours', [tours, tourLabels]], ['hotels', [hotels, hotelLabels]],
    ['vehicles', [vehicles, vehicleLabels]], ['gallery', [gallery, galleryLabels]],
  ]).get(page)
  const [loading, unavailable, retry] = catalogueMessages[siteLanguage] ?? catalogueMessages.en
  const mergedTours = new Map(storedTours.map(tour => [String(tour.id), tour]))
  for (const [id, tour] of edits.tours) mergedTours.set(id, tour)
  const publicTours = [...mergedTours.values()].filter(tour => Number(tour.id) > 10)
  const selectedTour = bookingDetail?.type === 'tour' ? bookingDetail.item : null
  const assignedCar = selectedTour?.vehicleId && [...edits.cars, ...storedVehicles].find(car => String(car.id) === String(selectedTour.vehicleId))
  const assignedHotel = selectedTour?.hotelId && [...edits.hotels, ...storedHotels].find(hotel => String(hotel.id) === String(selectedTour.hotelId))
  const publicHotels = storedHotels.filter((hotel) => Number(hotel.id) > 10)
  return <main className={page === 'tours' || page === 'hotels' || page === 'vehicles' || page === 'gallery' || page === 'about' || page === 'contact' || page === 'detail' ? 'page-shell tours-page' : 'page-shell'} lang={siteLanguage} dir={siteLanguage === 'ar' ? 'rtl' : 'ltr'} style={{ '--red': siteContent.appearance.accent, '--paper': siteContent.appearance.background, '--hero-scale': siteContent.appearance.heroScale / 100 }}>
    <SiteHeader active={active} handoff={handoff} language={siteLanguage} languageOptions={languageOptions} navigation={navigation} labels={ui.nav} pressId={pressId} onNavigate={selectNav} onLanguageChange={setSiteLanguage} onHome={goHome} onAiOpen={() => setAiOpen(true)} />
    <PageView key={page}>{current && current[0].status !== 'ready' ? <>
      <PageHero title={current[1].title} intro={current[1].intro} />
      <section className="tour-catalogue" role="status">
        {current[0].status === 'loading' ? loading : <>{page === 'vehicles' ? vehicleUnavailable[siteLanguage] : unavailable} <button className="back-home" onClick={current[0].retry}>{retry}</button></>}
      </section>
    </> : page === 'detail' && bookingDetail ? <BookingDetailPage detail={bookingDetail} car={assignedCar} hotel={assignedHotel} language={siteLanguage} vehicleLabels={vehicleLabels} fallbackImages={{ tour: tourImages[bookingDetail.index % tourImages.length] || tourImages[0], hotel: hotelImages[0] }} tourLabels={tourLabels} vehicleName={vehicleTypes[bookingDetail.item.vehicle]?.[siteLanguage]} contacts={contactDetails} onBack={closeBookingDetail} /> : page === 'tours' ? <ToursPage labels={tourLabels} tours={publicTours.map(normalizeTour)} TourCard={({ tour, index }) => <TourCard tour={tour} language={siteLanguage} labels={tourLabels} index={index} onBook={() => openBookingDetail('tour', tour, index)} />} /> : page === 'hotels' ? <HotelsPage labels={hotelLabels} hotels={publicHotels.map(normalizeHotel)} HotelCard={({ hotel, index }) => <HotelCard hotel={hotel} language={siteLanguage} labels={hotelLabels} index={index} onBook={() => openBookingDetail('hotel', hotel)} />} /> : page === 'vehicles' ? <VehiclesPage types={vehicleTypes} language={siteLanguage} labels={vehicleLabels} vehicles={storedVehicles.map(normalizeVehicle)} onBook={(vehicle) => openBookingDetail('vehicle', vehicle)} /> : page === 'gallery' ? <GalleryPage language={siteLanguage} labels={galleryLabels} images={legacyGallery} loading={galleryLoading} imageBase={legacyImageBase.gallery} /> : page === 'about' ? <AboutPage labels={aboutLabels} copy={copy} ui={ui} image={siteContent.appearance.images.about} /> : page === 'contact' ? <ContactPage language={siteLanguage} labels={contactLabels} details={contactDetails} /> : <HomePage copy={copy} ui={ui} customSections={siteContent.customSections} language={siteLanguage} heroImage={siteContent.appearance.heroImage} mediaImages={siteContent.appearance.images} imageCrops={siteContent.appearance.imageCrops} sectionStyles={siteContent.appearance.sectionStyles} discoverRef={discoverRef} aboutRef={aboutRef} servicesRef={servicesRef} />}{page !== 'contact' && page !== 'detail' && <ContactCallout labels={contactLabels} />}</PageView>
    {aiOpen && <AiUnavailableSplash language={siteLanguage} onClose={() => setAiOpen(false)} />}
  </main>
}
