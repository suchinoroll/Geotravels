import { countLabel } from './countLabel'

const details = {
  en: ['Destination', 'Group size', 'Tour duration', 'Transport', 'Sample guide team', 'Hotel accommodation included'],
  ka: ['დანიშნულების ადგილი', 'ჯგუფის ზომა', 'ტურის ხანგრძლივობა', 'ტრანსპორტი', 'გიდები (მაგალითი)', 'სასტუმროში განთავსება შედის ტურის ფასში'],
  ru: ['Направление', 'Размер группы', 'Продолжительность тура', 'Транспорт', 'Гиды (пример)', 'Проживание в отеле включено'],
  ar: ['الوجهة', 'حجم المجموعة', 'مدة الجولة', 'وسيلة النقل', 'المرشدون (مثال)', 'الإقامة في الفندق مشمولة'],
}

// Placeholder names only. Keep them stable when sorting or switching languages.
const guides = {
  en: ['Nino Beridze', 'Giorgi Kapanadze', 'Mariam Gelashvili', 'Luka Maisuradze'],
  ka: ['ნინო ბერიძე', 'გიორგი კაპანაძე', 'მარიამ გელაშვილი', 'ლუკა მაისურაძე'],
  ru: ['Нино Беридзе', 'Георгий Капанадзе', 'Мариам Гелашвили', 'Лука Маисурадзе'],
  ar: ['نينو بيريدزه', 'غيورغي كابانادزه', 'ماريام غيلاشفيلي', 'لوكا مايسورادزه'],
}

export function tourFacts(tour, copy, language, labels, vehicle) {
  const names = guides[language]
  const start = Math.abs(Number(tour.id) || 0) % names.length
  const team = [...names.slice(start), ...names.slice(0, start)].slice(0, Number(tour.guides))
  const tags = [
    ['region', copy.location || labels.location],
    ['person', countLabel(language, 'people', tour.people || 2)],
    ['calendar', copy.duration || '—'],
    ['vehicle', vehicle],
    ['guide', Number(tour.guides) > 0 && countLabel(language, 'guides', tour.guides)],
    ['hotel', tour.hotel && labels.hotel],
  ]

  return tags.map(([icon, label], index) => ({
    icon, label, heading: icon === 'guide' && tour.guideName?.trim() ? { en: 'Lead guide', ka: 'მთავარი გიდი', ru: 'Главный гид', ar: 'المرشد الرئيسي' }[language] : details[language][index],
    value: icon === 'guide' ? tour.guideName?.trim() || team.join(language === 'ar' ? '، ' : ', ') : label,
  })).filter(fact => fact.label)
}
