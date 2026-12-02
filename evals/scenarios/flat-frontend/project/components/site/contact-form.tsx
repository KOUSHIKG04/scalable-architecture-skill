"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
export function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  return sent ? <p>Thanks, we will reply from {email}.</p> : (<form onSubmit={(e) => { e.preventDefault(); setSent(true); }}><input name="message" required /><Button>Send</Button></form>);
}
