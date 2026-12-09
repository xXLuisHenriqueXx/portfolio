import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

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
import { CONTACT_DATA } from "@src/static/data/Contact.data";
import { trackEvent } from "@src/utils/analytics";

const FLOATING_LABEL_CLASS =
  "pointer-events-none absolute left-4 top-3.5 origin-left px-1 text-sm text-foreground/60 transition-[transform,color,background-color] duration-200 ease-out motion-reduce:transition-none peer-focus:-translate-y-6 peer-focus:scale-85 peer-focus:bg-background peer-focus:text-primary peer-[:not(:placeholder-shown)]:-translate-y-6 peer-[:not(:placeholder-shown)]:scale-85 peer-[:not(:placeholder-shown)]:bg-background peer-[:not(:placeholder-shown)]:text-foreground/80 peer-aria-invalid:text-destructive";

const FormEmail = () => {
  const { t, i18n } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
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

  const onSubmit = (data: ContactFormValues) => {
    setLoading(true);
    setFeedback(t("contact.alert.success"));

    const subject = encodeURIComponent(data.title);
    const body = encodeURIComponent(
      `${t("contact.form.name")}: ${data.name}\n\n${data.message}`,
    );

    const mailtoUrl = `mailto:${CONTACT_DATA.email}?subject=${subject}&body=${body}`;
    trackEvent("contact_form_submit", { language: i18n.language });
    window.location.href = mailtoUrl;

    reset();
    setTimeout(() => {
      setLoading(false);
    }, 1000);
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

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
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
              className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl border border-primary/30 bg-primary/10 text-sm font-medium text-foreground animate-in fade-in-0 zoom-in-95 duration-200 motion-reduce:animate-none"
            >
              <LottieCheck size={22} className="text-primary" />
              <span>{feedback}</span>
            </div>
          )}

          <Button className="w-full" type="submit" disabled={loading} magnetic>
            {loading ? t("contact.form.opening") : t("contact.form.send")}
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
};

export default FormEmail;
