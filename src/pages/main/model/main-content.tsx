import Image1 from '../assets/main-reasons-1.svg';
import Image2 from '../assets/main-reasons-2.svg';
import Image3 from '../assets/main-reasons-3.svg';
import Image4 from '../assets/main-reasons-4.svg';
import Image5 from '../assets/main-reasons-5.svg';
import Image6 from '../assets/main-reasons-6.svg';

export const mainReasons = [
  { text: '...в поиске себя', image: Image1 },
  {
    text: (
      <>
        ...в поиске выхода <br aria-hidden />
        из депрессии
      </>
    ),
    image: Image2,
  },
  {
    text: (
      <>
        ...в преодолении <br aria-hidden />
        перепадов настроения
      </>
    ),
    image: Image3,
  },
  {
    text: (
      <>
        ...в повышении <br aria-hidden />
        концентрации
      </>
    ),
    image: Image4,
  },
  {
    text: (
      <>
        ...в повышении <br aria-hidden />
        самооценки
      </>
    ),
    image: Image5,
  },
  {
    text: (
      <>
        ...в снижении <br aria-hidden />
        уровня стресса
      </>
    ),
    image: Image6,
  },
];

export const mainSchedule = [
  { label: 'Понедельник - Четверг', start: '9:30', end: '18:30' },
  { label: 'Пятница', start: '9:30', end: '17:15' },
  { label: 'Обед', start: '13:00', end: '13:45' },
];
