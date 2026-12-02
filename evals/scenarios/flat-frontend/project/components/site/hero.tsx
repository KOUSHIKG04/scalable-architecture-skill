"use client";
import { Button } from "@/components/ui/button";
import { useScrolled } from "./use-scrolled";
import { content } from "./content";
export function Hero() {
  const scrolled = useScrolled(200);
  return (<section className="hero" data-scrolled={scrolled}><h1>{content.hero.title}</h1><Button>Start</Button></section>);
}
