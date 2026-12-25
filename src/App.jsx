import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Flow from "./components/Flow";
import Stats from "./components/Stats";
import Services from "./components/Services";
import Automation from "./components/Automation";
import Pricing from "./components/Pricing";
import Portfolio from "./components/Portfolio";
import Process from "./components/Process";
import WhyMe from "./components/WhyMe";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import CTA from "./components/CTA";
import Footer from "./components/Footer";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Navbar />

        <main>
          <Flow />
          <Stats />
          <Automation />
          <Process />
          <WhyMe />
          <Services />
          <Pricing />
          <Portfolio />
          <Testimonials />
          <FAQ />
          <CTA />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default App;
