import React, { useState } from 'react';
import { LanguageProvider } from './i18n/LanguageContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { CustomCursor } from './components/CustomCursor';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ScrollExperience } from './components/ScrollExperience';
import { ServiceSection } from './components/ServiceSection';
import { GlobalNetworkSection } from './components/GlobalNetworkSection';
import { AboutSection } from './components/AboutSection';
import { CertificationsSection } from './components/CertificationsSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { LogisticsProcess } from './components/LogisticsProcess';
import {
  FreightCalculatorSection,
  CalculatorQuoteTransfer,
} from './components/FreightCalculatorSection';
import { AfricaExportFaqSection } from './components/AfricaExportFaqSection';
import { QuoteForm } from './components/QuoteForm';
import { Footer } from './components/Footer';
import { WhatsAppWidget } from './components/WhatsAppWidget';

const OvalGlobalApp: React.FC = () => {
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [calculatorPrefill, setCalculatorPrefill] = useState<CalculatorQuoteTransfer | undefined>(
    undefined
  );

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen overflow-x-clip bg-white text-oval-navy">
        <CustomCursor />
        <LoadingScreen />
        <Navbar />
        <main id="main-content">
          <HeroSection />
          <ScrollExperience />
          <ServiceSection onSelectServiceForQuote={setPreselectedService} />
          <GlobalNetworkSection />
          <AboutSection />
          <CertificationsSection />
          <WhyChooseUsSection />
          <LogisticsProcess />
          <FreightCalculatorSection onTransferToQuote={setCalculatorPrefill} />
          <AfricaExportFaqSection />
          <QuoteForm
            preselectedService={preselectedService}
            calculatorPrefill={calculatorPrefill}
          />
        </main>
        <Footer />
        <WhatsAppWidget />
      </div>
    </SmoothScrollProvider>
  );
};

export default function App() {
  return (
    <LanguageProvider>
      <OvalGlobalApp />
    </LanguageProvider>
  );
}
