import AboutSection from '../components/landing/AboutSection'
import FeaturesSection from '../components/landing/FeaturesSection'
import Footer from '../components/landing/Footer'
import HeroSection from '../components/landing/HeroSection'
import HowItWorks from '../components/landing/HowItWorks'
import Navbar from '../components/landing/Navbar'

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <Navbar />

      <main className="flex-1">
        <HeroSection getStartedTo="/register" />
        <FeaturesSection />
        <HowItWorks />
        <AboutSection />
      </main>

      <Footer />
    </div>
  )
}
