import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Copy, Mail, RotateCcw } from "lucide-react";
import { Whatsapp } from "@thesvg/react";

import { Field, FieldError, FieldGroup } from "@src/components/ui/Field";
import { Input } from "@src/components/ui/Input";
import { TextArea } from "@src/components/ui/TextArea";
import { Button } from "@src/components/ui/Button";
import LottieCheck from "@src/components/ui/LottieCheck";
import { cn } from "@src/lib/utils";

import {
  createContactSchema,
  type ContactFormValues,
} from "@src/schemas/ContactSchema";
import {
  buildWhatsAppUrl,
  CONTACT_DATA,
} from "@src/static/data/Contact.data";
import { trackEvent } from "@src/utils/analytics";

const FLOATING_LABEL_CLASS =
  "pointer-events-none absolute left-4 top-3.5 origin-left px-1 text-sm text-foreground/60 transition-[transform,color,background-color] duration-200 ease-out motion-reduce:transition-none peer-focus:-translate-y-6 peer-focus:scale-85 peer-focus:bg-background peer-focus:text-primary peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-85 peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:text-foreground/80 peer-aria-invalid:text-destructive";

type SubmitChannel = "whatsapp" | "email";

const FormEmail = () => {
  const { t, i18n } = useTranslation();

  const hasWhatsApp = Boolean(CONTACT_DATA.whatsapp);
  const [submittingChannel, setSubmittingChannel] =
    useState<SubmitChannel | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [lastFormattedMessage, setLastFormattedMessage] = useState<
    string | null
  >(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const schema = useMemo(() => createContactSchema(t), [t]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      name: "",
      message: "",
    },
  });

  const formatProposalText = (data: ContactFormValues) =>
    `${t("contact.form.title")}: ${data.title}\n${t("contact.form.name")}: ${data.name}\n\n${data.message}`;

  const submitViaEmail = (data: ContactFormValues) => {
    setSubmittingChannel("email");
    setLastFormattedMessage(formatProposalText(data));
    setCopiedMessage(false);
    setFeedback(t("contact.alert.success"));

    const subject = encodeURIComponent(data.title);
    const body = encodeURIComponent(
      `${t("contact.form.name")}: ${data.name}\n\n${data.message}`,
    );

    const mailtoUrl = `mailto:${CONTACT_DATA.email}?subject=${subject}&body=${body}`;
    trackEvent("contact_form_submit", {
      channel: "email",
      language: i18n.language,
    });
    window.location.href = mailtoUrl;

    setTimeout(() => {
      setSubmittingChannel(null);
    }, 900);
  };

  const submitViaWhatsApp = (data: ContactFormValues) => {
    const formatted = formatProposalText(data);
    const url = buildWhatsAppUrl(formatted);
    if (!url) {
      submitViaEmail(data);
      return;
    }

    setSubmittingChannel("whatsapp");
    setLastFormattedMessage(formatted);
    setCopiedMessage(false);
    setFeedback(t("contact.alert.whatsappSuccess"));

    trackEvent("contact_form_submit", {
      channel: "whatsapp",
      language: i18n.language,
    });
    trackEvent("whatsapp_click", {
      location: "contact_form",
      language: i18n.language,
    });

    window.open(url, "_blank", "noopener,noreferrer");

    setTimeout(() => {
      setSubmittingChannel(null);
    }, 900);
  };

  const onInvalid = () => {
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
    setTimeout(() => {
      setIsShaking(false);
    }, 380);
  };

  const handleCopyMessage = async () => {
    if (!lastFormattedMessage) return;
    try {
      await navigator.clipboard.writeText(lastFormattedMessage);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = lastFormattedMessage;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    trackEvent("contact_message_copy", { location: "contact_form" });
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2000);
  };

  const handleClear = () => {
    reset();
    setFeedback(null);
    setLastFormattedMessage(null);
    setCopiedMessage(false);
  };

  const primarySubmit = hasWhatsApp ? submitViaWhatsApp : submitViaEmail;
  const isBusy = submittingChannel !== null;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit(primarySubmit, onInvalid)} noValidate>
        <FieldGroup className="gap-5">
          <Field
            data-invalid={!!errors.title}
            className={cn(errors.title && isShaking && "animate-field-shake")}
          >
            <div className="relative">
              <Input
                id="title"
                placeholder=" "
                className="peer pt-3 pb-2 rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20"
                {...register("title")}
                aria-invalid={!!errors.title}
                autoComplete="off"
              />
              <label htmlFor="title" className={FLOATING_LABEL_CLASS}>
                {t("contact.form.title")}
              </label>
            </div>
            <FieldError errors={[errors.title]} />
          </Field>

          <Field
            data-invalid={!!errors.name}
            className={cn(errors.name && isShaking && "animate-field-shake")}
          >
            <div className="relative">
              <Input
                id="name"
                placeholder=" "
                className="peer pt-3 pb-2 rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20"
                {...register("name")}
                aria-invalid={!!errors.name}
                autoComplete="name"
              />
              <label htmlFor="name" className={FLOATING_LABEL_CLASS}>
                {t("contact.form.name")}
              </label>
            </div>
            <FieldError errors={[errors.name]} />
          </Field>

          <Field
            data-invalid={!!errors.message}
            className={cn(
              errors.message && isShaking && "animate-field-shake",
            )}
          >
            <div className="relative">
              <TextArea
                id="message"
                placeholder=" "
                className="peer pt-4 pb-3 rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20"
                {...register("message")}
                aria-invalid={!!errors.message}
                autoComplete="off"
              />
              <label htmlFor="message" className={FLOATING_LABEL_CLASS}>
                {t("contact.form.message")}
              </label>
            </div>
            <FieldError errors={[errors.message]} />
          </Field>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-3 px-4 py-3 rounded-2xl border border-primary/30 bg-primary/10 text-sm text-foreground animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
            >
              <div className="flex items-start gap-2.5">
                <LottieCheck size={20} className="text-primary mt-0.5" />
                <span className="font-medium leading-snug">{feedback}</span>
              </div>

              {lastFormattedMessage && (
                <div className="flex flex-wrap items-center gap-2 pl-7">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={handleCopyMessage}
                  >
                    {copiedMessage ? (
                      <>
                        <LottieCheck size={14} className="text-primary" />
                        {t("contact.form.messageCopied")}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden />
                        {t("contact.form.copyMessage")}
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="h-8 px-3 text-xs"
                    onClick={handleClear}
                  >
                    <RotateCcw className="size-3.5" aria-hidden />
                    {t("contact.form.clear")}
                  </Button>
                </div>
              )}
            </div>
          )}

          {hasWhatsApp ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button className="w-full" type="submit" disabled={isBusy} magnetic>
                <Whatsapp variant="mono" aria-hidden />
                {submittingChannel === "whatsapp"
                  ? t("contact.form.openingWhatsApp")
                  : t("contact.form.sendWhatsApp")}
              </Button>

              <Button
                className="w-full"
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={handleSubmit(submitViaEmail, onInvalid)}
              >
                <Mail className="size-4" aria-hidden />
                {submittingChannel === "email"
                  ? t("contact.form.opening")
                  : t("contact.form.sendEmail")}
              </Button>
            </div>
          ) : (
            <Button className="w-full" type="submit" disabled={isBusy} magnetic>
              <Mail className="size-4" aria-hidden />
              {submittingChannel === "email"
                ? t("contact.form.opening")
                : t("contact.form.sendEmail")}
            </Button>
          )}
        </FieldGroup>
      </form>
    </div>
  );
};

export default FormEmail;
