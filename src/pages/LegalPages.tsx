import type { ReactNode } from 'react';
import { Starfield } from '@/components/Starfield';

export function LegalLayout({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-16">
        <Starfield density={60} />
        <div className="absolute inset-0 bg-aurora opacity-50" />
        <div className="container-x relative">
          <h1 className="animate-fade-in-up font-display text-4xl font-bold text-white sm:text-5xl">{title}</h1>
          <p className="mt-3 text-sm text-slate-500">Last updated: {updated}</p>
        </div>
      </section>
      <section className="pb-32">
        <div className="container-x">
          <div className="max-w-3xl space-y-6 text-slate-300">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="July 2026">
      <p>
        Open Native ("we", "us", "our") respects your privacy. This policy explains what we collect,
        why we collect it, and the choices you have. It applies to OpenNative.space and the platforms
        we operate.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">1. Information we collect</h2>
      <p>
        When you create an account, we collect your name, email address, and any profile information
        you choose to provide. When you interact with our blog or contact forms, we collect the
        content you submit — including post content, comments, and messages. We also collect
        technical information such as browser type, device, and usage data.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">2. How we use information</h2>
      <p>
        We use your information to provide and improve our services, to communicate with you about
        your account and our products, to moderate user-generated content, and to analyze usage
        trends. We do not sell your personal information.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">3. Cookies & authentication</h2>
      <p>
        We use authentication tokens to keep you signed in securely. We do not use tracking cookies
        for advertising. Anonymous analytics may be used to understand how visitors use our site.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">4. Data storage</h2>
      <p>
        Your data is stored securely with our infrastructure providers. Passwords are hashed and
        never stored in plain text. Featured images you upload are stored in dedicated, access-
        controlled storage.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">5. Your rights</h2>
      <p>
        You can access, update, or delete your account and profile information at any time from your
        dashboard. You may request a full export or deletion of your data by contacting us via
        WhatsApp or the contact page.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">6. User-generated content</h2>
      <p>
        Content you publish (posts, comments) is associated with your account. You retain ownership
        of your content. By publishing, you grant us a license to display it on our platform. We
        reserve the right to moderate or remove content that violates our terms.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">7. Contact</h2>
      <p>
        Questions about privacy? Reach us on WhatsApp or through our contact page and we'll respond
        promptly.
      </p>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="July 2026">
      <p>
        Welcome to Open Native. By using OpenNative.space and our platforms, you agree to these
        terms. Please read them carefully.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">1. Your account</h2>
      <p>
        You must provide accurate information when creating an account and keep your credentials
        secure. You are responsible for all activity under your account. You must be at least 13
        years old to create an account.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">2. Acceptable use</h2>
      <p>
        You agree not to use our platforms to publish unlawful, harmful, harassing, defamatory, or
        infringing content. You may not attempt to disrupt service, gain unauthorized access, or
        misuse the blog, comment, or contact systems. We reserve the right to moderate, hide, or
        remove content and to suspend accounts that violate these terms.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">3. User content</h2>
      <p>
        You retain ownership of content you create. By publishing on our platform, you grant Open
        Native a worldwide, non-exclusive license to display, reproduce, and distribute that content
        on our services. You are responsible for ensuring you have the rights to any content you
        upload, including featured images.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">4. Moderation</h2>
      <p>
        Our administrators may approve, reject, feature, or remove posts, and may moderate comments.
        Decisions are made to keep the platform safe and valuable for everyone.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">5. Disclaimers</h2>
      <p>
        Our platforms are provided "as is" without warranty of any kind. We do not guarantee
        uninterrupted availability or that all content is accurate or complete. Use at your own
        risk.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">6. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, Open Native is not liable for indirect, incidental,
        or consequential damages arising from your use of our platforms.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">7. Changes</h2>
      <p>
        We may update these terms from time to time. Continued use after changes are posted
        constitutes acceptance of the updated terms.
      </p>
      <h2 className="mt-10 font-display text-xl font-semibold text-white">8. Contact</h2>
      <p>
        Questions about these terms? Reach us through the contact page or WhatsApp.
      </p>
    </LegalLayout>
  );
}
