import Navbar from '../../components/layout/Navbar'
import Footer from '../../components/layout/Footer'
import ServiceSplitCard from '../../components/ui/ServiceSplitCard'
import { servicesSplitBlocks } from '../../data/servicesSplit'
import './Services.css'

function ServicesPage() {
  return (
    <div className="services-page">
      <Navbar />
      <main className="services-page__main">
        <header className="services-page__intro">
          <h1 className="services-page__title">Послуги</h1>
          <p className="services-page__lead">
            Діагностика, ремонт і обслуговування — все в одному місці.
            Без черг, без прихованих цін, з гарантією на кожну роботу. 
          </p>
        </header>
        <div className="services-page__list">
          {servicesSplitBlocks.map((block, index) => (
            <ServiceSplitCard
              key={block.id}
              number={block.number}
              title={block.title}
              bullets={block.bullets}
              image={block.image}
              imageAlt={block.imageAlt}
              reverse={index % 2 === 1}
            />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default ServicesPage
