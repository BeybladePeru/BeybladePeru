"use client";

import { Hero } from "@/components/sections/hero";
import { Events } from "@/components/sections/events";
import { Community } from "@/components/sections/community";
import { useState } from "react";

export default function Home() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      <Hero onLoginClick={() => setIsLoginOpen(true)} />
      <Events />
      <Community />
    </div>
  );
}
