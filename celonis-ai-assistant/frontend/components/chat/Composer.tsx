"use client";

import { FormEvent, useState } from "react";
import { ArrowUp, Paperclip } from "lucide-react";

type ComposerProps = {
  disabled?: boolean;
  onSend: (message: string) => void;
};

export function Composer({ disabled, onSend }: ComposerProps) {
  const [value, setValue] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = value.trim();
    if (!message || disabled) {
      return;
    }
    setValue("");
    onSend(message);
  }

  return (
    <form className="composer" onSubmit={submit}>
      <button className="icon-button subtle" type="button" aria-label="Attach file">
        <Paperclip size={18} />
      </button>
      <textarea
        value={value}
        disabled={disabled}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder="Ask about bottlenecks, root causes, vendors, plants, cases, KPIs, or improvement ideas"
      />
      <button className="send-button" type="submit" disabled={!value.trim() || disabled} aria-label="Send message">
        <ArrowUp size={18} />
      </button>
    </form>
  );
}
