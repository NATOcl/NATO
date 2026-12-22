import Hero from "../../src/components/Hero";
import { render } from "../test-utils";

describe("Hero", () => {
  it("presenta la información del perfil dentro de una terminal, con el logo de Ubuntu y los botones", () => {
    const { container } = render(<Hero />);

    expect(container.querySelector("h1").textContent).toBe("NATOcl");
    expect(container.querySelector(".terminal-ubuntu").textContent).toContain(
      "ossssssss",
    );
    expect(container.querySelector(".terminal-info").textContent).toContain(
      "Ingeniería en Informática",
    );

    expect(container.querySelector(".hero__portrait-image")).toBeNull();

    const ctas = container.querySelectorAll(".hero__cta");
    expect(ctas.length).toBe(2);
    expect(ctas[0].getAttribute("href")).toBe("#portafolio");
    expect(ctas[1].getAttribute("href")).toBe("#contacto");

    expect(container.querySelectorAll(".hero__social").length).toBe(3);
    expect(container.querySelectorAll(".terminal-info__row").length).toBe(5);
  });
});
