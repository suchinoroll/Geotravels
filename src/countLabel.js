// Each row lists the forms used with a number in this language.
const words = {
  en: {
    days: ['day', 'days'],
    people: ['person', 'people'], guides: ['guide', 'guides'], rooms: ['room', 'rooms'],
    stars: ['star', 'stars'], seats: ['seat', 'seats'], photos: ['photo', 'photos'],
    vehicles: ['vehicle available', 'vehicles available'],
  },
  ka: {
    days: ['დღე'],
    people: ['ადამიანი'], guides: ['გიდი'], rooms: ['ნომერი'], stars: ['ვარსკვლავი'],
    seats: ['ადგილი'], photos: ['ფოტო'], vehicles: ['მანქანა ხელმისაწვდომია'],
  },
  ru: {
    days: ['день', 'дня', 'дней'],
    people: ['человек', 'человека', 'человек'], guides: ['гид', 'гида', 'гидов'],
    rooms: ['номер', 'номера', 'номеров'], stars: ['звезда', 'звезды', 'звёзд'],
    seats: ['место', 'места', 'мест'], photos: ['фотография', 'фотографии', 'фотографий'],
    vehicles: ['автомобиль доступен', 'автомобиля доступны', 'автомобилей доступно'],
  },
  ar: {
    days: ['يوم واحد', 'يومان', 'أيام', 'يومًا', 'يوم'],
    people: ['شخص واحد', 'شخصان', 'أشخاص', 'شخصًا', 'شخص'],
    guides: ['مرشد واحد', 'مرشدان', 'مرشدين', 'مرشدًا', 'مرشد'],
    rooms: ['غرفة واحدة', 'غرفتان', 'غرف', 'غرفة', 'غرفة'],
    stars: ['نجمة واحدة', 'نجمتان', 'نجوم', 'نجمة', 'نجمة'],
    seats: ['مقعد واحد', 'مقعدان', 'مقاعد', 'مقعدًا', 'مقعد'],
    photos: ['صورة واحدة', 'صورتان', 'صور', 'صورة', 'صورة'],
    vehicles: ['سيارة واحدة متاحة', 'سيارتان متاحتان', 'سيارات متاحة', 'سيارة متاحة', 'سيارة متاحة'],
  },
}

const rules = Object.fromEntries(Object.keys(words).map(code => [code, new Intl.PluralRules(code)]))
export function countLabel(language, key, count) {
  const code = words[language] ? language : 'en'
  const forms = words[code][key]
  const category = rules[code].select(Number(count))
  if (code === 'ar') {
    if (category === 'one' || category === 'two') return forms[category === 'one' ? 0 : 1]
    return count + ' ' + forms[category === 'few' ? 2 : category === 'many' ? 3 : 4]
  }
  return count + ' ' + (category === 'one' ? forms[0] : category === 'few' ? forms[1] : forms.at(-1))
}
