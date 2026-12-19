"use client";

import React, { useRef, useState } from "react";
import { ApiError, sendContactMessage } from "@/lib/api";
import ArrowIcon from "@/components/common/ArrowIcon";

// Mirrors backend/src/controllers/contact.controller.ts validation rules exactly
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[0-9\s+\-()]+$/;

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

type FieldKey = keyof FieldErrors;

/**
 * Validates name, email, optional phone, and message against the backend limits.
 */
function validateFields(values: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  const trimmedName = values.name.trim();
  if (trimmedName.length === 0) {
    errors.name = "name is required";
  } else if (trimmedName.length > 100) {
    errors.name = "name must not exceed 100 characters";
  }

  const trimmedEmail = values.email.trim();
  if (trimmedEmail.length === 0) {
    errors.email = "email is required";
  } else if (trimmedEmail.length > 255) {
    errors.email = "email must not exceed 255 characters";
  } else if (!EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = "email is not valid";
  }

  const trimmedPhone = values.phone.trim();
  if (trimmedPhone.length > 0) {
    if (!PHONE_CHARS_REGEX.test(trimmedPhone)) {
      errors.phone = "phone contains invalid characters";
    } else {
      const digitCount = trimmedPhone.replace(/\D/g, "").length;
      if (digitCount < 7 || digitCount > 15) {
        errors.phone = "phone must contain between 7 and 15 digits";
      }
    }
  }

  const trimmedMessage = values.message.trim();
  if (trimmedMessage.length === 0) {
    errors.message = "message is required";
  } else if (trimmedMessage.length > 2000) {
    errors.message = "message must not exceed 2000 characters";
  }

  return errors;
}

/**
 * Client-side contact form posting to POST /api/contact via sendContactMessage.
 * Handles inline accessible validation (moving focus to first invalid field),
 * live 2000-character counter, aria-live status announcements, and calm success,
 * 400 validation, 429 rate-limit, and network/server error states.
 */
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const clearFieldError = (field: FieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const focusFirstInvalid = (errors: FieldErrors) => {
    if (errors.name) {
      nameRef.current?.focus();
    } else if (errors.email) {
      emailRef.current?.focus();
    } else if (errors.phone) {
      phoneRef.current?.focus();
    } else if (errors.message) {
      messageRef.current?.focus();
    }
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setFieldErrors({});
    setServerError(null);
    setSuccessMessage(null);

    requestAnimationFrame(() => {
      nameRef.current?.focus();
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setServerError(null);

    const errors = validateFields({ name, email, phone, message });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstInvalid(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const trimmedPhone = phone.trim();
      const response = await sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
        message: message.trim(),
      });

      setSuccessMessage(
        response?.message || "Thank you, your message has been received."
      );
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429) {
          setServerError("Too many messages. Please try again later.");
        } else if (err.status === 400) {
          setServerError(err.message);
        } else if (err.status && err.status >= 500) {
          setServerError(
            "Unable to deliver your message right now due to a server issue. Your text is preserved — please try again shortly."
          );
        } else {
          setServerError(err.message);
        }
      } else {
        setServerError(
          "Unable to reach the server right now. Your text is preserved — please try again shortly."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const charCount = message.length;
  const isOverLimit = message.trim().length > 2000;

  return (
    <div>
      {/* Dedicated aria-live region announcing form errors and delivery confirmation */}
      <div aria-live="polite" aria-atomic="true">
        {successMessage ? (
          <div className="border border-line bg-surface p-6 sm:p-8 md:p-10 relative">
            <div className="corner-bracket-tl" />
            <div className="corner-bracket-tr" />
            <div className="corner-bracket-bl" />
            <div className="corner-bracket-br" />

            <div className="space-y-6">
              <p className="font-mono text-xs text-muted lowercase tracking-wider">
                {"// message received"}
              </p>

              <p className="font-sans font-light text-2xl md:text-3xl text-text leading-snug">
                {successMessage}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 font-mono text-xs lowercase tracking-wider text-text hover:text-white group transition-colors py-1"
                >
                  <span>send another message</span>
                  <ArrowIcon
                    direction="right"
                    className="w-4 h-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {!successMessage ? (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-6"
          aria-busy={isSubmitting}
        >
          {/* Server / rate-limit / network banner announced via aria-live */}
          <div aria-live="polite" aria-atomic="true">
            {serverError ? (
              <div
                role="alert"
                className="border border-line bg-surface p-4 border-l-2 border-l-ignition space-y-1"
              >
                <p className="font-mono text-xs text-muted lowercase tracking-wider">
                  {"// submission notice"}
                </p>
                <p className="font-sans font-normal text-base text-text leading-relaxed">
                  {serverError}
                </p>
              </div>
            ) : null}
          </div>

          {/* Name */}
          <div className="space-y-2">
            <label
              htmlFor="contact-name"
              className="block font-mono text-xs text-muted lowercase tracking-wider"
            >
              name
            </label>
            <input
              ref={nameRef}
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "contact-name-error" : undefined
              }
              placeholder="your full name"
              className="w-full border border-line bg-surface text-text placeholder:text-muted px-4 py-3 text-base font-sans font-normal transition-colors focus:border-line-bright focus:outline-2 focus:outline-white/70 focus:outline-offset-2"
            />
            {fieldErrors.name ? (
              <p
                id="contact-name-error"
                role="alert"
                className="font-mono text-xs text-text border-l-2 border-ignition pl-2.5 pt-0.5"
              >
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="contact-email"
              className="block font-mono text-xs text-muted lowercase tracking-wider"
            >
              email
            </label>
            <input
              ref={emailRef}
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={
                fieldErrors.email ? "contact-email-error" : undefined
              }
              placeholder="you@example.com"
              className="w-full border border-line bg-surface text-text placeholder:text-muted px-4 py-3 text-base font-sans font-normal transition-colors focus:border-line-bright focus:outline-2 focus:outline-white/70 focus:outline-offset-2"
            />
            {fieldErrors.email ? (
              <p
                id="contact-email-error"
                role="alert"
                className="font-mono text-xs text-text border-l-2 border-ignition pl-2.5 pt-0.5"
              >
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          {/* Phone (optional) */}
          <div className="space-y-2">
            <label
              htmlFor="contact-phone"
              className="block font-mono text-xs text-muted lowercase tracking-wider"
            >
              phone (optional)
            </label>
            <input
              ref={phoneRef}
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearFieldError("phone");
              }}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? "contact-phone-error" : undefined
              }
              placeholder="optional"
              className="w-full border border-line bg-surface text-text placeholder:text-muted px-4 py-3 text-base font-sans font-normal transition-colors focus:border-line-bright focus:outline-2 focus:outline-white/70 focus:outline-offset-2"
            />
            {fieldErrors.phone ? (
              <p
                id="contact-phone-error"
                role="alert"
                className="font-mono text-xs text-text border-l-2 border-ignition pl-2.5 pt-0.5"
              >
                {fieldErrors.phone}
              </p>
            ) : null}
          </div>

          {/* Message + live n / 2000 counter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs text-muted lowercase tracking-wider"
              >
                message
              </label>
              <span
                className={`font-mono text-xs lowercase tracking-wider ${
                  isOverLimit ? "text-text" : "text-muted"
                }`}
              >
                {`${charCount} / 2000`}
              </span>
            </div>
            <textarea
              ref={messageRef}
              id="contact-message"
              name="message"
              rows={6}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearFieldError("message");
              }}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={
                fieldErrors.message ? "contact-message-error" : undefined
              }
              placeholder="write your message here"
              className="w-full border border-line bg-surface text-text placeholder:text-muted px-4 py-3 text-base font-sans font-normal leading-relaxed resize-y min-h-[156px] transition-colors focus:border-line-bright focus:outline-2 focus:outline-white/70 focus:outline-offset-2"
            />
            {fieldErrors.message ? (
              <p
                id="contact-message-error"
                role="alert"
                className="font-mono text-xs text-text border-l-2 border-ignition pl-2.5 pt-0.5"
              >
                {fieldErrors.message}
              </p>
            ) : null}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-text text-background font-sans font-medium text-sm px-7 py-3 rounded-full hover:bg-white transition-colors shadow-glow disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "sending..." : "send message"}
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
