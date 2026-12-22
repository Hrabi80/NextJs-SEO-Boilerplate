export type CSHoneypotProps = {
  /** Field name the server checks; it must stay empty for real visitors. */
  name: string;
};

/**
 * Anti-spam trap: a text field kept out of sight, out of the tab order and away from
 * assistive technology and autofill. Bots that fill every input reveal themselves; the
 * server ignores such submissions. Server-rendered, no JavaScript.
 */
export function CSHoneypot({ name }: CSHoneypotProps) {
  return (
    <div aria-hidden="true" className="sr-only">
      <label>
        {name}
        {/* Opt out of browser autofill and password managers (1Password, LastPass, Bitwarden, Dashlane),
            which could otherwise fill it and silently drop a real visitor's message. */}
        <input
          type="text"
          name={name}
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore=""
          data-lpignore="true"
          data-bwignore=""
          data-form-type="other"
          defaultValue=""
        />
      </label>
    </div>
  );
}
