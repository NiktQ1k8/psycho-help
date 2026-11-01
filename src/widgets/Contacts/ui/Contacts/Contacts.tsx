import ContactsImage from '../../assets/contacts.png';

import styles from './Contacts.module.scss';

export const Contacts = () => {
  return (
    <section
      className={styles.root}
      aria-labelledby="contacts-title"
      id="contacts"
    >
      <div className={styles.info}>
        <h2 className={styles.title} id="contacts-title">
          Мы всегда рядом
        </h2>
        <p className={styles.text}>
          В выходные и праздничные дни, ночью, за срочной психологической
          помощью можно обратиться по следующим телефонам
        </p>
      </div>
      <div className={styles.content}>
        <img className={styles.image} alt="" src={ContactsImage} />
        <ul className={styles.list} role="list">
          <li className={styles.card}>
            <h3 className={styles.heading} id="moscow-help-heading">
              Горячая линия Московской службы психологической помощи населению:
            </h3>
            <div className={styles.phones}>
              <div className={styles.phone}>
                <a
                  className={styles.link}
                  aria-describedby="moscow-help-heading moscow-help-landline"
                  href="tel:051"
                >
                  051
                </a>
                <span className={styles.caption} id="moscow-help-landline">
                  с городского телефона
                </span>
              </div>
              <div className={styles.phone}>
                <a
                  className={styles.link}
                  aria-describedby="moscow-help-heading moscow-help-mobile"
                  href="tel:8495051"
                >
                  8 (495) 051
                </a>
                <span className={styles.caption} id="moscow-help-mobile">
                  с мобильного телефона
                </span>
              </div>
            </div>
          </li>
          <li className={styles.card}>
            <h3 className={styles.heading} id="student-help-heading">
              Горячей линии по психологической помощи студенческой молодежи
            </h3>
            <a
              className={styles.link}
              aria-describedby="student-help-heading"
              href="tel:+78002225571"
            >
              8 (800) 222-55-71
            </a>
          </li>
          <li className={styles.card}>
            <h3 className={styles.heading} id="family-help-heading">
              Телефон доверия для детей, подростков и их родителей:
            </h3>
            <a
              className={styles.link}
              aria-describedby="family-help-heading"
              href="tel:+78002000122"
            >
              8 (800) 200-01-22
            </a>
          </li>
          <li className={styles.card}>
            <h3 className={styles.heading} id="mchs-help-heading">
              Горячая линия центра экстренной психологической помощи МЧС России:
            </h3>
            <div className={styles.phone}>
              <a
                className={styles.link}
                aria-describedby="mchs-help-heading mchs-help-caption"
                href="tel:+74959895050"
              >
                8 (495) 989-50-50
              </a>
              <span className={styles.caption} id="mchs-help-caption">
                бесплатно по Москве
              </span>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
};
