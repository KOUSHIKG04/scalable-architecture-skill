"use client";
import { useScrolled } from "./use-scrolled";
import "./header.css";
export function Header() {
  const scrolled = useScrolled();
  return <header className={scrolled ? "header is-scrolled" : "header"}>Studio</header>;
}
