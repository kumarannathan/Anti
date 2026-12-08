import { Hero, Imports } from './components/home/Top';
import { Privacy, Spaces, Split } from './components/home/Demos';
import { Compare, Details, Faq, FloatingDownload, Footer, Get, Mobile } from './components/home/Rest';

export default function App() {
  return (
    <div className="an">
      <Hero />
      <main>
        <Imports />
        <Spaces />
        <Split />
        <Privacy />
        <Details />
        <Mobile />
        <Compare />
        <Faq />
        <Get />
      </main>
      <Footer />
      <FloatingDownload />
    </div>
  );
}
