import { useEffect, useRef, useState } from "react";

const INITIAL_VALUES = { name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 80, email: 254, message: 2000 };

export function validateContact(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = "Escribe tu nombre (mínimo 2 caracteres).";
  } else if (name.length > LIMITS.name) {
    errors.name = `El nombre no puede superar los ${LIMITS.name} caracteres.`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Escribe un correo válido, por ejemplo nombre@dominio.cl.";
  } else if (email.length > LIMITS.email) {
    errors.email = `El correo no puede superar los ${LIMITS.email} caracteres.`;
  }

  if (message.length < 10) {
    errors.message = "Cuéntame un poco más (mínimo 10 caracteres).";
  } else if (message.length > LIMITS.message) {
    errors.message = `El mensaje no puede superar los ${LIMITS.message} caracteres.`;
  }

  return errors;
}

export default function ContactForm({ recipient }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [compose, setCompose] = useState(null);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);
  const fallbackRef = useRef(null);
  const fieldRefs = { name: nameRef, email: emailRef, message: messageRef };

  useEffect(() => {
    if (compose?.blocked) fallbackRef.current?.focus();
  }, [compose]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setCompose(null);

    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validateContact(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setCompose(null);
      const firstInvalid = ["name", "email", "message"].find(
        (field) => nextErrors[field],
      );
      fieldRefs[firstInvalid]?.current?.focus();
      return;
    }

    const subject = `Contacto desde el portafolio — ${values.name.trim()}`;
    const body = [
      values.message.trim(),
      "",
      `— ${values.name.trim()}`,
      values.email.trim(),
    ].join("\n");

    const query = `subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        recipient,
      )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const mailtoUrl = `mailto:${recipient}?${query}`;

    const popup = window.open(gmailUrl, "_blank");
    if (popup) popup.opener = null;
    setCompose({ gmailUrl, mailtoUrl, blocked: !popup });
  };

  const fieldProps = (name) => ({
    id: `contacto-${name}`,
    name,
    value: values[name],
    onChange: updateField,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contacto-${name}-error` : undefined,
    ref: fieldRefs[name],
  });

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <h3 className="contact-form__title">Escríbeme</h3>
      <p className="contact-form__lead">
        Completa el formulario y abriré Gmail con tu mensaje listo para enviar.
        No se envía nada hasta que lo envíes desde Gmail.
      </p>

      <div className="row g-3">
        <div className="col-12 col-sm-6">
          <label className="form-label contact-form__label" htmlFor="contacto-name">
            Nombre
          </label>
          <input
            className={`form-control contact-form__control${
              errors.name ? " is-invalid" : ""
            }`}
            type="text"
            autoComplete="name"
            placeholder="Tu nombre"
            required
            minLength={2}
            maxLength={LIMITS.name}
            {...fieldProps("name")}
          />
          {errors.name && (
            <p className="contact-form__error" id="contacto-name-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div className="col-12 col-sm-6">
          <label className="form-label contact-form__label" htmlFor="contacto-email">
            Correo
          </label>
          <input
            className={`form-control contact-form__control${
              errors.email ? " is-invalid" : ""
            }`}
            type="email"
            autoComplete="email"
            placeholder="nombre@dominio.cl"
            required
            maxLength={LIMITS.email}
            {...fieldProps("email")}
          />
          {errors.email && (
            <p className="contact-form__error" id="contacto-email-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className="col-12">
          <label
            className="form-label contact-form__label"
            htmlFor="contacto-message"
          >
            Mensaje
          </label>
          <textarea
            className={`form-control contact-form__control contact-form__textarea${
              errors.message ? " is-invalid" : ""
            }`}
            rows="4"
            placeholder="Cuéntame qué tienes en mente"
            required
            minLength={10}
            maxLength={LIMITS.message}
            {...fieldProps("message")}
          />
          {errors.message && (
            <p
              className="contact-form__error"
              id="contacto-message-error"
              role="alert"
            >
              {errors.message}
            </p>
          )}
        </div>
      </div>

      <button className="btn btn-signal contact-form__submit" type="submit">
        Preparar correo
      </button>

      <div className="contact-form__status" aria-live="polite">
        {compose && (
          <div className="contact-form__success">
            <p>
              {compose.blocked
                ? "Tu navegador bloqueó la ventana emergente. Usa «Abrir Gmail» o permite las ventanas emergentes."
                : "Tu correo está listo en Gmail. Si no se abrió, ábrelo aquí."}
            </p>
            <a
              ref={fallbackRef}
              className="btn btn-sm btn-outline-signal"
              href={compose.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir Gmail
            </a>
            <a className="btn btn-sm btn-outline-signal" href={compose.mailtoUrl}>
              Usar mi correo
            </a>
          </div>
        )}
      </div>
    </form>
  );
}
