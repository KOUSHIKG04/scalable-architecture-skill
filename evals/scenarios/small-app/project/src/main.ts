import "./style.css";
import { createCounter } from "./counter";

createCounter(document.querySelector<HTMLButtonElement>("#count")!);
