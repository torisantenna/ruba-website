import {
  DeviceIntro,
  EverydayLife,
  HomeFaq,
  HomeHero,
  KitLineup,
  RealStories,
  ResultsCarousel,
} from "@/components/home/HomeSections";

/** Home — Figma "Home" section, frame 3872:43903 (+ carousel states 44085 / 44268 / 44451). */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <DeviceIntro />
      <EverydayLife />
      <KitLineup />
      <ResultsCarousel />
      <RealStories />
      <HomeFaq />
    </>
  );
}
