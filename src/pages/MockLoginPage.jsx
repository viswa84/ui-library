import { useRef, useState } from 'react';
import {
  ArrowRight, BadgeCheck, Headset, KeyRound, LockKeyhole, ShieldCheck, Sparkles, UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';

function BrandMark() {
  return (
    <div className="relative h-14 w-14">
      <div className="absolute left-1 top-2 h-7 w-2.5 rounded-full bg-[#0f6b66]" />
      <div className="absolute left-6 top-0 h-10 w-2.5 rounded-full bg-[#0f6b66]" />
      <div className="absolute left-1 top-6 h-2.5 w-10 rounded-full bg-[#cc7a2f]" />
      <div className="absolute left-1 top-5 h-8 w-10 rounded-full border-[6px] border-transparent border-t-[#2aa198] border-l-[#2aa198]" />
    </div>
  );
}

export default function MockLoginPage() {
  const { show } = useToast();
  const [form, setForm] = useState({
    licenseeCode: '',
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const fieldRefs = useRef({});

  const registerField = (name) => (node) => {
    fieldRefs.current[name] = node;
  };

  const setField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.licenseeCode.trim()) nextErrors.licenseeCode = 'Licensee code is required.';
    if (!form.username.trim()) nextErrors.username = 'User name is required.';
    if (!form.password.trim()) nextErrors.password = 'Password is required.';

    setErrors(nextErrors);

    const firstInvalidField = Object.keys(nextErrors)[0];
    if (firstInvalidField) {
      const target = fieldRefs.current[firstInvalidField]?.querySelector('input');
      target?.focus();
      show({
        type: 'error',
        title: 'Login details missing',
        message: 'Please fill all mandatory fields before continuing.',
      });
      return false;
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    show({
      type: 'success',
      title: 'OTP sent',
      message: `Mock OTP sent for ${form.username}.`,
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4efe7] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(42,161,152,0.18),_transparent_38%),radial-gradient(circle_at_85%_18%,_rgba(204,122,47,0.18),_transparent_26%),linear-gradient(135deg,_#f8f4ec_0%,_#f2f7f6_48%,_#f7efe4_100%)]" />
      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#2aa198]/12 blur-3xl" />
      <div className="absolute bottom-10 right-10 h-80 w-80 rounded-full bg-[#cc7a2f]/10 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 lg:px-10">
        <header className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-xl font-black tracking-tight text-[#103c3d]">Headtler ERP</p>
              <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#0f6b66]/70">Mock Login Experience</p>
            </div>
          </Link>

          <Link
            to="/"
            className="rounded-full border border-[#0f6b66]/15 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur hover:border-[#0f6b66]/30 hover:text-[#103c3d]"
          >
            Back To Library
          </Link>
        </header>

        <main className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.08fr_0.92fr]">
          <section className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0f6b66]/15 bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#0f6b66] shadow-sm backdrop-blur">
              <Sparkles size={13} />
              New Warm Teal Theme
            </div>

            <h1 className="mt-6 max-w-xl text-5xl font-black leading-[0.95] tracking-tight text-[#103c3d] sm:text-6xl">
              Secure access with a calmer, sharper ERP login.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              This mock page keeps the Headtler ERP login flow simple, but gives it a stronger product feel with a
              warmer color palette, clearer hierarchy, and a cleaner OTP-first sign-in experience.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { value: 'OTP Ready', label: 'Mock auth action' },
                { value: 'Responsive', label: 'Desktop and mobile layout' },
                { value: 'Focused', label: 'Field validation and alerts' },
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-[0_18px_45px_rgba(16,60,61,0.08)] backdrop-blur">
                  <p className="text-lg font-black text-[#103c3d]">{item.value}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-[28px] border border-white/80 bg-white/80 p-6 shadow-[0_24px_70px_rgba(16,60,61,0.1)] backdrop-blur">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#103c3d] text-white">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#103c3d]">Trusted session controls</p>
                    <p className="text-xs text-slate-500">OTP, role-based entry, and audit visibility.</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {['Workspace validation', 'Branch-aware access', 'Fast support escalation'].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-slate-600">
                      <BadgeCheck size={15} className="text-[#2aa198]" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-[#0f6b66]/10 bg-[#103c3d] p-6 text-white shadow-[0_24px_70px_rgba(16,60,61,0.16)]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9edfd5]">Environment</p>
                <p className="mt-3 text-3xl font-black">Production Mock</p>
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  Use this screen as the reference login layout for a future real auth flow, branch selection, and
                  license validation.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#f4c48a]">
                  Explore the login card
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </section>

          <section className="flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-[34px] border border-white/80 bg-white/78 p-7 shadow-[0_28px_90px_rgba(16,60,61,0.16)] backdrop-blur">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-[#103c3d] text-white shadow-lg">
                    <BrandMark />
                  </div>
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#0f6b66]">Welcome Back</p>
                    <h2 className="mt-1 text-2xl font-black tracking-tight text-[#103c3d]">Sign in to Headtler</h2>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                Enter your workspace credentials to receive a one-time verification code and continue securely.
              </p>

              <div className="mt-7 space-y-4">
                <div ref={registerField('licenseeCode')}>
                  <Input
                    label="Licensee Code"
                    required
                    placeholder="Enter licensee code"
                    value={form.licenseeCode}
                    onChange={(event) => setField('licenseeCode', event.target.value)}
                    error={errors.licenseeCode}
                    iconLeft={<KeyRound size={14} />}
                    size="lg"
                  />
                </div>

                <div ref={registerField('username')}>
                  <Input
                    label="User Name"
                    required
                    placeholder="Enter user name"
                    value={form.username}
                    onChange={(event) => setField('username', event.target.value)}
                    error={errors.username}
                    iconLeft={<UserRound size={14} />}
                    size="lg"
                  />
                </div>

                <div ref={registerField('password')}>
                  <Input
                    label="Password"
                    required
                    type="password"
                    placeholder="Enter password"
                    value={form.password}
                    onChange={(event) => setField('password', event.target.value)}
                    error={errors.password}
                    iconLeft={<LockKeyhole size={14} />}
                    size="lg"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-500">
                  <input type="checkbox" className="h-4 w-4 rounded accent-[#0f6b66]" />
                  Keep me signed in
                </label>
                <button className="text-sm font-semibold text-[#0f6b66] hover:text-[#103c3d]">
                  Forgot password?
                </button>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={handleSubmit}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0f6b66] text-sm font-bold text-white shadow-[0_18px_35px_rgba(15,107,102,0.28)] transition hover:-translate-y-0.5 hover:bg-[#115c58]"
                >
                  Send OTP
                  <ArrowRight size={16} />
                </button>

                <button className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#cc7a2f]/35 bg-[#fff7ef] text-sm font-bold text-[#8a4b16] transition hover:border-[#cc7a2f]/60 hover:bg-[#fff2e2]">
                  <Headset size={16} />
                  Support
                </button>
              </div>

              <div className="mt-6 rounded-3xl border border-[#0f6b66]/10 bg-[#f4faf9] p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-[#dff4f2] text-[#0f6b66]">
                    <ShieldCheck size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#103c3d]">Mock security note</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      This demo page shows validation, focus-on-error, and a more premium login presentation. It does
                      not connect to a real authentication API.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
