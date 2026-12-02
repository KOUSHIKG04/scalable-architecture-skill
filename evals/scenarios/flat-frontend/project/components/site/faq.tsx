import { content } from "./content";
export function Faq() {
  return (<section className="faq">{content.faq.map((item) => (<details key={item.q}><summary>{item.q}</summary>{item.a}</details>))}</section>);
}
