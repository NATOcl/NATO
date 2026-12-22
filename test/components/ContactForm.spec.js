import ContactForm, {
  validateContact,
} from "../../src/components/ContactForm";
import { act, render, setFieldValue } from "../test-utils";

const RECIPIENT = "destino@example.com";

const submit = (form) => {
  form.dispatchEvent(
    new Event("submit", { bubbles: true, cancelable: true }),
  );
};

describe("ContactForm", () => {
  let openSpy;

  beforeEach(() => {
    openSpy = spyOn(window, "open");
  });

  it("valida los campos obligatorios y enfoca el primero con error", () => {
    const { container } = render(<ContactForm recipient={RECIPIENT} />);

    const form = container.querySelector("form");
    const name = container.querySelector("#contacto-name");

    act(() => submit(form));

    const errors = container.querySelectorAll(".contact-form__error");
    expect(errors.length).toBe(3);
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(name);
    expect(container.querySelector(".contact-form__success")).toBeNull();
    expect(name.required).toBeTrue();
    expect(name.maxLength).toBe(80);
    expect(container.querySelector("#contacto-message").maxLength).toBe(2000);
  });

  it("actualiza el estado, valida y abre Gmail con el correo preparado", () => {
    const popup = {};
    openSpy.and.returnValue(popup);
    const { container } = render(<ContactForm recipient={RECIPIENT} />);

    const form = container.querySelector("form");
    const name = container.querySelector("#contacto-name");
    const email = container.querySelector("#contacto-email");
    const message = container.querySelector("#contacto-message");

    act(() => {
      setFieldValue(name, "Ana Pérez");
      setFieldValue(email, "ana@example.com");
      setFieldValue(message, "Me interesa conversar sobre una práctica.");
    });

    expect(name.value).toBe("Ana Pérez");
    expect(container.querySelectorAll(".contact-form__error").length).toBe(0);

    act(() => submit(form));

    const success = container.querySelector(".contact-form__success");
    expect(success).not.toBeNull();
    expect(success.textContent).toContain("Tu correo está listo en Gmail");

    const links = success.querySelectorAll("a");
    expect(links.length).toBe(2);

    const gmailLink = links[0];
    expect(gmailLink.textContent.trim()).toBe("Abrir Gmail");
    const href = gmailLink.getAttribute("href");
    expect(href).toContain("https://mail.google.com/mail/?view=cm&fs=1");
    expect(decodeURIComponent(href)).toContain(`to=${RECIPIENT}`);
    expect(decodeURIComponent(href)).toContain(
      "Me interesa conversar sobre una práctica.",
    );
    expect(decodeURIComponent(href)).toContain("ana@example.com");
    expect(decodeURIComponent(href)).toContain("Ana Pérez");
    expect(openSpy).toHaveBeenCalledWith(href, "_blank");
    expect(popup.opener).toBeNull();

    const mailtoHref = links[1].getAttribute("href");
    expect(mailtoHref).toContain(`mailto:${RECIPIENT}?`);
    expect(decodeURIComponent(mailtoHref)).toContain(
      "Me interesa conversar sobre una práctica.",
    );
    expect(decodeURIComponent(mailtoHref)).toContain("ana@example.com");
  });

  it("avisa y enfoca el enlace de Gmail si el navegador bloquea la ventana", () => {
    openSpy.and.returnValue(null);
    const { container } = render(<ContactForm recipient={RECIPIENT} />);

    const form = container.querySelector("form");

    act(() => {
      setFieldValue(container.querySelector("#contacto-name"), "Ana Pérez");
      setFieldValue(container.querySelector("#contacto-email"), "ana@example.com");
      setFieldValue(
        container.querySelector("#contacto-message"),
        "Me interesa conversar sobre una práctica.",
      );
    });

    act(() => submit(form));

    const success = container.querySelector(".contact-form__success");
    expect(success.textContent).toContain("bloqueó la ventana emergente");
    const gmailLink = success.querySelector("a");
    expect(document.activeElement).toBe(gmailLink);
  });

  it("vuelve a ocultar el enlace listo si se edita el mensaje", () => {
    const { container } = render(<ContactForm recipient={RECIPIENT} />);

    const form = container.querySelector("form");
    const message = container.querySelector("#contacto-message");

    act(() => {
      setFieldValue(container.querySelector("#contacto-name"), "Ana");
      setFieldValue(container.querySelector("#contacto-email"), "ana@example.com");
      setFieldValue(message, "Mensaje suficientemente largo.");
    });
    act(() => submit(form));

    expect(container.querySelector(".contact-form__success")).not.toBeNull();

    act(() => setFieldValue(message, "Otro mensaje suficientemente largo."));

    expect(container.querySelector(".contact-form__success")).toBeNull();
  });

  it("valida el correo y la longitud del mensaje desde la función pura", () => {
    const errors = validateContact({
      name: "A",
      email: "correo-invalido",
      message: "corto",
    });

    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.message).toBeDefined();
    expect(
      validateContact({
        name: "Ana",
        email: "ana@example.com",
        message: "Mensaje válido y suficientemente largo.",
      }),
    ).toEqual({});

    const longErrors = validateContact({
      name: "a".repeat(81),
      email: `${"a".repeat(250)}@x.cl`,
      message: "a".repeat(2001),
    });
    expect(longErrors.name).toBeDefined();
    expect(longErrors.email).toBeDefined();
    expect(longErrors.message).toBeDefined();
  });
});
