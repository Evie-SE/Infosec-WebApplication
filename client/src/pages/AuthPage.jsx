import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, LogIn, UserRoundPlus } from 'lucide-react';
import { login, register } from '../api.js';
import logo from '../assets/logo-transparent.png';

const PASSWORD_RULES = [
  { test: (value) => value.length >= 8, label: 'at least 8 characters' },
  { test: (value) => /[A-Z]/.test(value), label: 'an uppercase letter' },
  { test: (value) => /[a-z]/.test(value), label: 'a lowercase letter' },
  { test: (value) => /\d/.test(value), label: 'a number' },
  { test: (value) => /[._-]/.test(value), label: 'a special character (. _ -)' },
];

const PASSWORD_ERROR_MESSAGE =
  'Use 8+ characters with an uppercase letter, lowercase letter, number, and a special character (. _ -).';

const getPasswordError = (password) =>
  PASSWORD_RULES.every((rule) => rule.test(password)) ? '' : PASSWORD_ERROR_MESSAGE;

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isSignUp = mode === 'signup';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessage('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    setMessage('');

    if (isSignUp) {
      const username = String(formData.get('username') || '').trim();
      const passwordError = getPasswordError(password);
      if (passwordError) {
        setMessage(passwordError);
        return;
      }
      if (password !== formData.get('confirmPassword')) {
        setMessage('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const user = await register({ username, email, password });
        onAuthenticated(user);
      } catch (error) {
        setMessage(error.message || 'Could not create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email, password });
      onAuthenticated(user);
    } catch (error) {
      setMessage(error.status === 401 ? 'Incorrect email or password.' : (error.message || 'Could not log in.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-[100dvh] overflow-y-auto place-items-center bg-[#e1edf1] bg-[image:linear-gradient(rgb(192_213_221_/_38%)_1px,transparent_1px),linear-gradient(90deg,rgb(192_213_221_/_38%)_1px,transparent_1px)] bg-[size:68px_68px] px-5 py-8 font-sans text-[#202b2f] max-[420px]:px-4 max-[420px]:py-6">
      <div className="flex w-full max-w-[376px] flex-col items-center ">
        <img
          src={logo}
          alt="Sole Labs"
          className="mb-10 h-auto w-[220px] object-contain"
        />
        <section
          className="w-full overflow-hidden rounded-[17px] border border-[#d5e0e5] bg-white shadow-[0_1px_2px_rgb(22_45_54_/_3%)]"
          aria-label={isSignUp ? 'Create an account' : 'Log in'}
        >
          <div className="px-[27px] py-[22px] max-[420px]:px-[22px]">
            <div
              className="mx-auto mb-[18px] flex w-max gap-[3px] rounded-lg bg-[#f5f9fb] p-[3px]"
              role="tablist"
              aria-label="Account access"
            >
              <button
                type="button"
                role="tab"
                aria-selected={!isSignUp}
                className={`inline-flex min-h-[29px] items-center justify-center gap-[7px] rounded-md border px-[10px] py-1 text-xs leading-[18px] ${
                  !isSignUp
                    ? 'border-[#d7e2e8] bg-white text-[#202b2f] shadow-[0_1px_3px_rgb(15_35_45_/_6%)]'
                    : 'border-transparent bg-transparent text-[#647984]'
                }`}
                onClick={() => switchMode('login')}
              >
                <LogIn className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignUp}
                className={`inline-flex min-h-[29px] items-center justify-center gap-[7px] rounded-md border px-[10px] py-1 text-xs leading-[18px] ${
                  isSignUp
                    ? 'border-[#d7e2e8] bg-white text-[#202b2f] shadow-[0_1px_3px_rgb(15_35_45_/_6%)]'
                    : 'border-transparent bg-transparent text-[#647984]'
                }`}
                onClick={() => switchMode('signup')}
              >
                <UserRoundPlus className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                Sign Up
              </button>
            </div>

            <form className="flex flex-col gap-[15px]" onSubmit={handleSubmit}>
              {isSignUp && (
                <label className="flex min-w-0 flex-col gap-[6px] text-xs leading-[17px] text-[#202b2f]">
                  <span>Username</span>
                  <input
                    name="username"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter your username"
                    minLength={2}
                    required
                    className="h-9 w-full rounded-lg border border-[#d4e0e6] bg-white px-[10px] text-xs leading-[18px] text-[#202b2f] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#71838d] focus:border-[#9ab6c2] focus:shadow-[0_0_0_3px_rgb(154_182_194_/_19%)]"
                  />
                </label>
              )}
              <label className="flex min-w-0 flex-col gap-[6px] text-xs leading-[17px] text-[#202b2f]">
                <span>Email address</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  required
                  className="h-9 w-full rounded-lg border border-[#d4e0e6] bg-white px-[10px] text-xs leading-[18px] text-[#202b2f] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#71838d] focus:border-[#9ab6c2] focus:shadow-[0_0_0_3px_rgb(154_182_194_/_19%)]"
                />
              </label>

              <label className="flex min-w-0 flex-col gap-[6px] text-xs leading-[17px] text-[#202b2f]">
                <span className="flex items-center justify-between gap-2">
                  <span>Password</span>
                  {!isSignUp && (
                    <button
                      className="whitespace-nowrap border-0 bg-transparent p-0 text-[11px] leading-[17px] text-[#202b2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa]"
                      type="button"
                      onClick={() => setMessage('Password reset is not available in this frontend preview.')}
                    >
                      Forgot password?
                    </button>
                  )}
                </span>
                <span className="relative block">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    placeholder="Enter your password"
                    minLength={isSignUp ? 8 : undefined}
                    required
                    className="h-9 w-full rounded-lg border border-[#d4e0e6] bg-white py-0 pl-[10px] pr-[38px] text-xs leading-[18px] text-[#202b2f] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#71838d] focus:border-[#9ab6c2] focus:shadow-[0_0_0_3px_rgb(154_182_194_/_19%)]"
                  />
                  <button
                    className="absolute right-0 top-0 grid size-9 place-items-center rounded-[7px] border-0 bg-transparent text-[#60737d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa]"
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? (
                      <EyeOff className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                    ) : (
                      <Eye className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                    )}
                  </button>
                </span>
                {isSignUp && (
                  <span className="text-[11px] leading-[15px] text-[#71838d]">
                    {PASSWORD_ERROR_MESSAGE}
                  </span>
                )}
              </label>

              {isSignUp && (
                <label className="flex min-w-0 flex-col gap-[6px] text-xs leading-[17px] text-[#202b2f]">
                  <span>Confirm password</span>
                  <span className="relative block">
                    <input
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      minLength={8}
                      required
                      className="h-9 w-full rounded-lg border border-[#d4e0e6] bg-white py-0 pl-[10px] pr-[38px] text-xs leading-[18px] text-[#202b2f] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[#71838d] focus:border-[#9ab6c2] focus:shadow-[0_0_0_3px_rgb(154_182_194_/_19%)]"
                    />
                    <button
                      className="absolute right-0 top-0 grid size-9 place-items-center rounded-[7px] border-0 bg-transparent text-[#60737d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa]"
                      type="button"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      onClick={() => setShowConfirmPassword((visible) => !visible)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                      ) : (
                        <Eye className="size-[14px] stroke-[1.7]" aria-hidden="true" />
                      )}
                    </button>
                  </span>
                </label>
              )}

              {message && (
                <div
                  className="flex items-start gap-2 rounded-lg border border-[#e7b7b4] bg-[#fdf2f1] px-3 py-2 text-xs leading-[17px] text-[#a33b37]"
                  role="alert"
                >
                  <AlertCircle className="mt-px size-[14px] shrink-0" aria-hidden="true" />
                  <span>{message}</span>
                </div>
              )}

              <button
                className="mt-px flex min-h-[39px] items-center justify-center rounded-[9px] border-0 bg-[#202a2d] text-[13px] leading-[19px] text-white transition-[background-color,transform] duration-150 hover:bg-[#111a1d] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa] disabled:opacity-60"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Please wait…' : isSignUp ? 'Create an account' : 'Log In'}
              </button>
            </form>
          </div>

          <footer className="flex min-h-[49px] items-center justify-center gap-[7px] border-t border-[#e1e9ed] bg-[#f6fafc] px-[14px] py-[10px] text-[11px] leading-4 text-[#71838d]">
            {isSignUp ? (
              <>
                Already have an account?
                <button
                  className="border-0 bg-transparent p-0 text-[11px] leading-[17px] font-semibold text-[#202b2f] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa]"
                  type="button"
                  onClick={() => switchMode('login')}
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account yet?
                <button
                  className="border-0 bg-transparent p-0 text-[11px] leading-[17px] font-semibold text-[#202b2f] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f9aaa]"
                  type="button"
                  onClick={() => switchMode('signup')}
                >
                  Sign up
                </button>
              </>
            )}
          </footer>
        </section>
      </div>
    </main>
  );
}
