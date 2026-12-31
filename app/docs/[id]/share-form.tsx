"use client";

import { useState } from "react";
import {
  Combobox,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { shareDoc } from "../../actions";

type ProfileOption = { id: string; name: string };

export default function ShareForm({
  documentId,
  profiles,
}: {
  documentId: string;
  profiles: ProfileOption[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const names = new Map(profiles.map((profile) => [profile.id, profile.name]));

  async function submit(form: FormData) {
    if (!selected.length || pending) return;
    setPending(true);
    setMessage("");
    try {
      await shareDoc(documentId, form);
      setSelected([]);
      setMessage(`Access added for ${selected.length} ${selected.length === 1 ? "person" : "people"}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Couldn't share this document.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form action={submit} className="space-y-2.5">
      {selected.map((id) => (
        <input key={id} type="hidden" name="users" value={id} />
      ))}
      <Combobox
        multiple
        items={profiles.map((profile) => profile.id)}
        value={selected}
        onValueChange={(values) => setSelected([...values])}
        itemToStringLabel={(id) => names.get(id) ?? id}
        disabled={profiles.length === 0 || pending}
      >
        <ComboboxChips className="min-h-11 w-full rounded-lg border-[#e8d9cf] bg-white px-2.5 py-1.5 focus-within:border-[#a95625] focus-within:ring-2 focus-within:ring-[#a95625]/15">
          {selected.map((id) => (
            <ComboboxChip
              key={id}
              className="rounded-md bg-[#f8e9df] text-[#713108]"
            >
              {names.get(id) ?? id}
            </ComboboxChip>
          ))}
          <ComboboxChipsInput
            aria-label="Search people to share with"
            placeholder={profiles.length ? "Type a name to search…" : "Everyone already has access"}
          />
        </ComboboxChips>
        <ComboboxContent className="border border-[#ecdfd7] bg-[#fffdfb] text-[#382820]">
          <ComboboxList>
            {profiles.map((profile) => (
              <ComboboxItem
                key={profile.id}
                value={profile.id}
                className="data-highlighted:bg-[#f8e9df] data-highlighted:text-[#713108]"
              >
                {profile.name}
              </ComboboxItem>
            ))}
          </ComboboxList>
          <ComboboxEmpty>No matching people.</ComboboxEmpty>
        </ComboboxContent>
      </Combobox>
      <div className="flex items-center justify-between gap-3">
        <span role="status" className="min-h-5 text-xs text-[#806f65]">{message}</span>
        <button type="submit" disabled={!selected.length || pending} className="button-primary !py-2">
          {pending ? "Sharing…" : "Share"}
        </button>
      </div>
    </form>
  );
}
