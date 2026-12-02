import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Faq } from "@/components/site/faq";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";

export default function Page() {
  return (<main className="site"><Header /><Hero /><Faq /><Contact /><Footer /></main>);
}
