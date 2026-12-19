import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import ArrowIcon from "@/components/common/ArrowIcon";
import ContactForm from "@/components/contact/ContactForm";
import { CONTACT_CONTENT } from "@/content/contact";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Idea Innovation Cell, VSSUT Burla.",
};

/**
 * Contact page (/contact).
 * Left column presents the h1 heading, club public mailto address, and social channels.
 * Right column hosts the validated contact form backed by POST /api/contact.
 */
export default function ContactPage() {
  return (
    <div className="pt-28 md:pt-36 pb-24 lg:pb-32">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column: heading, intro, public club email, and social channels */}
          <div className="lg:col-span-5 space-y-10">
            <header>
              <SectionHeading
                as="h1"
                monoLabel={CONTACT_CONTENT.monoLabel}
                title={CONTACT_CONTENT.heading}
                subtitle={CONTACT_CONTENT.intro}
              />
            </header>

            <div className="border-t border-line pt-8 space-y-8">
              <div className="space-y-2">
                <p className="font-mono text-xs text-muted lowercase tracking-wider">
                  {"// email"}
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2 font-mono text-sm text-text hover:text-white group transition-colors py-1"
                >
                  <span>{SITE_CONFIG.email}</span>
                  <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
                </a>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-xs text-muted lowercase tracking-wider">
                  {"// channels"}
                </p>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 max-w-xs">
                  {SOCIAL_LINKS.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs lowercase text-muted hover:text-text group transition-colors py-1"
                      >
                        <span>{social.label.toLowerCase()}</span>
                        <ArrowIcon className="w-3 h-3 opacity-80 group-hover:opacity-100" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right column: validated message submission form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </Container>
    </div>
  );
}
