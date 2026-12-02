import { ContactForm } from "./contact-form";
import { content } from "./content";
import "./contact.css";
export function Contact() {
  return (<section className="contact"><ContactForm email={content.contact.email} /></section>);
}
