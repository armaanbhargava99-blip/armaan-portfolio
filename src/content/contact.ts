import type { ContactChannel } from "@/types";
import { profile } from "./profile";

/** Public channels approved by Armaan (23 Dec 2026). The phone number stays private. */
export const contactChannels: ContactChannel[] = [
  { id: "linkedin", label: "LinkedIn", value: "in/armaan-bhargava-31353a369", href: profile.linkedin },
  { id: "email", label: "Email", value: "armaanbhargava99@gmail.com", href: "mailto:armaanbhargava99@gmail.com" },
];

