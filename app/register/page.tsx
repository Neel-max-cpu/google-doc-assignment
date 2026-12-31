import Link from "next/link";
import CreateUserForm from "./form";

export default function Register() {
  return (
    <div className="min-h-[calc(100vh-3rem)]">
      <header className="flex items-center justify-between border-b border-[#eee2dc] px-6 py-5 sm:px-10">
        <Link href="/" className="brand-mark">
          <span className="brand-icon">F</span> folio
        </Link>
        <span className="hidden text-xs font-medium tracking-[0.18em] text-[#92796d] sm:block">
          COLLABORATIVE DOCS
        </span>
      </header>
      <div className="grid min-h-[calc(100vh-9rem)] place-items-center px-5 py-12">
        <section className="w-full max-w-md rounded-2xl border border-[#eadbd2] bg-white p-7 shadow-[0_20px_65px_-35px_rgba(87,48,25,0.28)] sm:p-9">
          <Link
            href="/"
            className="text-xs font-medium text-[#8b786d] hover:text-[#99420d]"
          >
            ← Back to profiles
          </Link>
          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.17em] text-[#a4562d]">
            Your next chapter
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#2b211c]">
            Create a profile
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#88766c]">
            Add a name and a little context so teammates know who they’re
            sharing with.
          </p>
          <CreateUserForm />
        </section>
      </div>
      <footer className="flex items-center justify-between px-6 pb-5 text-[11px] font-medium tracking-wide text-[#9b887d] sm:px-10">
        <span>FOLIO WORKSPACE</span>
        <span>TEST ENVIRONMENT</span>
      </footer>
    </div>
  );
}
