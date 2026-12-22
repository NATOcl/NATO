import { hero, profile, socials, stats } from "../data/content";

/* El logotipo de Ubuntu que usa fastfetch, en blanco y naranja. */
const ubuntuLogo = [
  "            .-/+oossssoo+/-.",
  "        `:+ssssssssssssssssss+:`",
  "      -+ssssssssssssssssssyyssss+-",
  "    .ossssssssssssssssssdMMMNysssso.",
  "   /ssssssssssshdmmNNmmyNMMMMhssssss/",
  "  +ssssssssshmydMMMMMMMNddddyssssssss+",
  " /sssssssshNMMMyhhyyyyhmNMMMNhssssssss/",
  ".ssssssssdMMMNhsssssssssshNMMMdssssssss.",
  "+sssshhhyNMMNyssssssssssssyNMMMysssssss+",
  "ossyNMMMNyMMhsssssssssssssshmmmhssssssso",
  "ossyNMMMNyMMhsssssssssssssshmmmhssssssso",
  "+sssshhhyNMMNyssssssssssssyNMMMysssssss+",
  ".ssssssssdMMMNhsssssssssshNMMMdssssssss.",
  " /sssssssshNMMMyhhyyyyhdNMMMNhssssssss/",
  "  +sssssssssdmydMMMMMMMMddddyssssssss+",
  "   /ssssssssssshdmNNNNmyNMMMMhssssss/",
  "    .ossssssssssssssssssdMMMNysssso.",
  "      -+sssssssssssssssssyyyssss+-",
  "        `:+ssssssssssssssssss+:`",
  "            .-/+oossssoo+/-."
];

function UbuntuLogo() {
  return (
    <pre className="terminal-ubuntu" aria-hidden="true">
      {ubuntuLogo.map((line, lineIndex) => (
        <span className="terminal-ubuntu__line" key={lineIndex}>
          {(line.match(/[MNDmyh]+|[^MNDmyh]+/g) || []).map((part, partIndex) =>
            /[MNDmyh]/.test(part) ? (
              <span className="terminal-ubuntu__hi" key={partIndex}>{part}</span>
            ) : (
              part
            ),
          )}
        </span>
      ))}
    </pre>
  );
}

function Prompt({ children }) {
  return (
    <span className="terminal-prompt">
      <span className="terminal-prompt__host">nato@NATOcl</span>:~${children}
    </span>
  );
}

export default function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="perfil-title">
      <div className="container">
        <div className="hero__terminal">
          <div className="terminal-bar" aria-hidden="true">
            <span className="terminal-lights">
              <span />
              <span />
              <span />
            </span>
            <span className="terminal-title">nato@NATOcl: ~/portafolio</span>
            <span className="terminal-shell">bash</span>
          </div>

          <div className="terminal-body">
            <div className="terminal-line" aria-hidden="true">
              <Prompt />
              <span className="terminal-command"> fastfetch</span>
            </div>

            <div className="terminal-profile">
              <UbuntuLogo />

              <div className="terminal-readout">
                <div className="terminal-host">
                  <span>nato@</span>
                  <h1 id="perfil-title" className="hero__title">{hero.title}</h1>
                </div>

                <dl className="terminal-info">
                  <div className="terminal-info__row">
                    <dt>perfil</dt>
                    <dd>{hero.lead}</dd>
                  </div>
                  <div className="terminal-info__row">
                    <dt>usuario</dt>
                    <dd>{profile.name}</dd>
                  </div>
                  {stats.map((stat) => (
                    <div className="terminal-info__row" key={stat.label}>
                      <dt>{stat.label}</dt>
                      <dd>{stat.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="hero__actions">
                  <a className="btn btn-signal hero__cta" href={hero.cta.href}>
                    {hero.cta.label}
                  </a>
                  <a
                    className="btn btn-outline-signal hero__cta"
                    href={hero.secondaryCta.href}
                  >
                    {hero.secondaryCta.label}
                  </a>
                </div>

                <div className="hero__socials">
                  {socials.map((social) => (
                    <a
                      key={social.href}
                      href={social.href}
                      className="hero__social"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="terminal-line terminal-line--idle" aria-hidden="true">
              <Prompt />
              <span className="terminal-cursor" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
