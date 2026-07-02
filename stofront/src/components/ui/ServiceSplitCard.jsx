import { useState } from 'react'
import { motion } from 'framer-motion'
import './ServiceSplitCard.css'

const MotionArticle = motion.article

function ServiceSplitCard({ number, title, bullets, image, imageAlt, reverse = false }) {
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <MotionArticle
      className={`service-split ${reverse ? 'service-split--reverse' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="service-split__text">
        <span className="service-split__index" aria-hidden="true">
          {number}
        </span>
        <h2 className="service-split__title">{title}</h2>
        <ul className="service-split__list">
          {bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="service-split__media">
        {!imgFailed ? (
          <img
            className="service-split__img"
            src={image}
            alt={imageAlt}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : null}
        {imgFailed ? (
          <div className="service-split__placeholder service-split__placeholder--visible" aria-hidden="true">
            <p>Додайте зображення у файл</p>
            <code>
              public
              {image}
            </code>
          </div>
        ) : null}
      </div>
    </MotionArticle>
  )
}

export default ServiceSplitCard
