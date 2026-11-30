'use client';

import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';

const fieldClass =
  'focus-ring w-full rounded-2xl border-0 bg-white/60 px-4 py-3 text-[15px] text-fg shadow-[inset_0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.07)] backdrop-blur-xl placeholder:text-subtle transition focus:bg-white';

/**
 * No backend: submitting opens the visitor's email client with the message pre-filled,
 * so nothing is silently dropped. Swap for a server action + email provider later if needed.
 */
export const ContactForm = ({ email }: { email: string }) => {
  const [opened, setOpened] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const subject = `Hello from ${name || 'your portfolio'}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    setOpened(true);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 border-t border-black/10 pt-6">
      <h2 className="text-lg font-semibold">Send a message</h2>

      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          autoComplete="name"
          className={fieldClass}
          placeholder="Jane Doe"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="message" className="text-sm font-medium">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          rows={5}
          className={`${fieldClass} resize-y`}
          placeholder="What would you like to talk about?"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button type="submit" className="btn-primary focus-ring">
          <Send className="h-4 w-4" aria-hidden /> Open in email
        </button>
        <p className="text-xs text-subtle" role="status">
          {opened ? (
            <>
              Your email app should open. If not, write to{' '}
              <a href={`mailto:${email}`} className="link-underline text-fg">
                {email}
              </a>
              .
            </>
          ) : (
            'Opens your email app with this message filled in.'
          )}
        </p>
      </div>
    </form>
  );
};
