"use client";

import { Header } from "@/components/sections/header";
import { Hero } from "@/components/sections/hero";
import { Tournaments } from "@/components/sections/tournaments";
import { Community } from "@/components/sections/community";
import { Footer } from "@/components/sections/footer";
import { useState } from "react";

export default function Home() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      <Header />
      <Hero onLoginClick={() => setIsLoginOpen(true)} />
      <Tournaments />
      <Community />
      <Footer />
    </div>
  );
}
