"use client";

import { useActionState } from "react";
import { createUser, type CreateUserState } from "../actions";

const initialState: CreateUserState = {};

export default function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUser, initialState);

  return (
    <form action={formAction} className="mt-7 space-y-5">
      <label className="block">
        <span className="field-label">Name</span>
        <input
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          defaultValue={state.name}
          placeholder="e.g. Maya Lin"
          className="text-field"
        />
        <span className="field-hint">Shown on documents you own or share.</span>
      </label>
      <label className="block">
        <span className="field-label">
          Description{" "}
          <span className="font-normal text-[#9c8980]">(optional)</span>
        </span>
        <textarea
          name="description"
          rows={3}
          maxLength={160}
          defaultValue={state.description}
          placeholder="e.g. Product designer working on editorial tools."
          className="text-field resize-y"
        />
        <span className="field-hint">
          A short role or note for collaborators, up to 160 characters.
        </span>
      </label>
      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      )}
      <div className="flex items-center justify-end gap-3 border-t border-[#f0e7e1] pt-5">
        <a href="/" className="button-secondary">
          Cancel
        </a>
        <button
          type="submit"
          disabled={pending}
          className="button-primary disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? "Creating…" : "Create profile"}
        </button>
      </div>
    </form>
  );
}
