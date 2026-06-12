import type { Metadata } from 'next'
import Header from '@/app/_components/Header/page'
import HomeSlider from '@/app/_components/HomeSlider/page'
import LatestProduct from '@/app/_components/LatestProduct/page'
import WhyChoose from '@/app/_components/WhyChoose/page'
import PersonalizedFeed from '@/app/_components/PersonalizedFeed'

export const metadata: Metadata = {
  title: 'Be3ly — Buy & Sell in Egypt',
  description:
    "Find the best deals on electronics, furniture, vehicles, jobs, clothes, and more on Be3ly — Egypt's #1 classified marketplace.",
}

export default function Home() {
  return (
    <>
      <Header />
      <HomeSlider />
      <PersonalizedFeed />
      <LatestProduct />
      <WhyChoose />
    </>
  )
}
