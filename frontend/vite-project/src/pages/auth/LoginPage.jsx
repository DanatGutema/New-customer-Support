import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation, Link } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { Input } from "../../components/ui/Field";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/useAuth";
import { AuthApi } from "../../api/authApi";
import {
  FaEye, FaEyeSlash, FaArrowRight, FaUserPlus, FaLifeRing,
  FaEnvelope, FaLock, FaUser, FaInfoCircle, FaShieldAlt, FaTimes, FaHeadset,
} from "react-icons/fa";

// ─── Help steps ───────────────────────────────────────────────────────────────

const HELP_STEPS = [
  { icon: FaEnvelope, title: "Check your email address",   desc: "Make sure you entered your registered email address correctly." },
  { icon: FaLock,     title: "Check your password",        desc: "Ensure your password is correct and Caps Lock is off." },
  { icon: FaUser,     title: "Still can't log in?",        desc: "Contact your system administrator and explain the issue." },
  { icon: FaInfoCircle, title: "Need further assistance?", desc: "Provide your registered email address and any error message you see." },
];

// ─── Help popup (portal — escapes overflow:hidden on the auth card) ───────────

function HelpPopup({ anchorRef, onClose, onSend, loading }) {
  const [pos, setPos] = useState(null);
  const popupRef = useRef(null);

  useEffect(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({
      top:   rect.bottom + window.scrollY + 10,
      right: window.innerWidth - rect.right - window.scrollX,
    });
  }, [anchorRef]);

  useEffect(() => {
    function handleClick(e) {
      if (
        popupRef.current && !popupRef.current.contains(e.target) &&
        anchorRef.current && !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose, anchorRef]);

  if (!pos) return null;

  return createPortal(
    <div
      ref={popupRef}
      style={{ position: "absolute", top: pos.top, right: pos.right, zIndex: 9999, width: 320 }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_rgba(16,32,55,0.18)]"
    >
      {/* Caret arrow */}
      <div style={{ position: "absolute", top: -7, right: 20 }}
        className="h-3.5 w-3.5 rotate-45 border-l border-t border-slate-200 bg-white" />

      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a345b]">
          <FaHeadset size={16} className="text-white" />
        </div>
        <p className="flex-1 text-[13px] font-bold text-slate-800">Need Help Logging In?</p>
        <button type="button" onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
          <FaTimes size={12} />
        </button>
      </div>

      {/* Steps */}
      <div className="space-y-1 px-5 py-4">
        {HELP_STEPS.map((step, i) => (
          <div key={i} className="flex items-start gap-3 py-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#1a345b] text-[10px] font-bold text-[#1a345b]">
              {i + 1}
            </div>
            <div className="flex h-6 w-6 shrink-0 items-center justify-center text-[#567fbd]">
              <step.icon size={13} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold leading-tight text-slate-800">{step.title}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Security notice */}
      <div className="flex items-center gap-2.5 bg-[#1a345b] px-5 py-3">
        <FaShieldAlt size={11} className="shrink-0 text-blue-300" />
        <p className="text-[10px] font-medium text-blue-200">
          Never share your password with anyone, including support staff.
        </p>
      </div>

      {/* Send request */}
      <div className="px-5 py-4">
        <p className="mb-3 text-[11px] text-slate-500">
          Still stuck? Send a help request to the admin team.
        </p>
        <button type="button" onClick={onSend} disabled={loading}
          className="w-full rounded-xl bg-[#1a345b] px-4 py-2.5 text-[12px] font-semibold text-white transition hover:bg-[#234270] disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Sending request…" : "Send help request"}
        </button>
      </div>
    </div>,
    document.body,
  );
}

// ─── Login page ───────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();

  const [form, setForm]               = useState({ email: "", password: "" });
  const [error, setError]             = useState("");
  const [helpMessage, setHelpMessage] = useState("");
  const [loading, setLoading]         = useState(false);
  const [helpLoading, setHelpLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showHelpPopup, setShowHelpPopup] = useState(false);

  const helpBtnRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setHelpMessage("");
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      console.error(err);
      setError("Incorrect email address or password. Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendHelpRequest() {
    setHelpMessage("");
    if (!form.email) {
      setHelpMessage("Enter your email address first so we can send your request.");
      setShowHelpPopup(false);
      return;
    }
    setHelpLoading(true);
    try {
      await AuthApi.signinHelp({ email: form.email });
      setHelpMessage("Your request has been sent to the system admin team. They will contact you soon.");
      setShowHelpPopup(false);
    } catch (err) {
      console.error(err);
      setHelpMessage("Unable to send your help request. Please try again later.");
    } finally {
      setHelpLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your MOTI Partner Support workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* EMAIL */}
        <Input
          id="email" label="Email address" type="email" autoComplete="email"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          placeholder="name@company.com" required
          className="h-[50px] rounded-xl border-[#d9dfe7] bg-[#fbfcfd] px-4 text-[13px] shadow-none transition-all duration-200 focus:border-[#567fbd] focus:bg-white focus:ring-4 focus:ring-[#567fbd]/10"
        />

        {/* PASSWORD */}
        <Input
          id="password" label="Password"
          type={showPassword ? "text" : "password"} autoComplete="current-password"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          placeholder="Enter your password"
          rightIcon={showPassword ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
          onRightIconClick={() => setShowPassword((v) => !v)}
          required
          className="h-[50px] rounded-xl border-[#d9dfe7] bg-[#fbfcfd] px-4 text-[13px] shadow-none transition-all duration-200 focus:border-[#567fbd] focus:bg-white focus:ring-4 focus:ring-[#567fbd]/10"
        />

        {/* ERROR */}
        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-[12px] leading-5 text-red-600">
            {error}
          </div>
        )}

        {/* SIGN IN */}
        <Button type="submit" variant="primary" size="lg" loading={loading}
          className="group h-[51px] w-full rounded-xl border border-[#1a345b] bg-[#1a345b] text-[13px] font-semibold tracking-normal shadow-[0_10px_24px_rgba(26,52,91,0.16)] transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#234270] hover:shadow-[0_14px_30px_rgba(26,52,91,0.22)]">
          {loading ? "Signing in..." : (
            <>
              <span>Sign in to portal</span>
              <FaArrowRight size={11} className="transition-transform duration-200 group-hover:translate-x-1" />
            </>
          )}
        </Button>

        {/* SECONDARY ACTIONS */}
        <div className="border-t border-slate-100 pt-5">
          <div className="grid grid-cols-2 gap-3">

            <Link to="/register"
              className="group flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-3 text-[11px] font-semibold text-slate-600 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900">
              <FaUserPlus size={11} className="text-slate-400 group-hover:text-[#567fbd]" />
              Create account
            </Link>

            <button
              ref={helpBtnRef}
              type="button"
              onClick={() => setShowHelpPopup((v) => !v)}
              className={`group flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-3 text-[11px] font-semibold transition-all duration-200 ${
                showHelpPopup
                  ? "border-[#567fbd] bg-[#eef3fb] text-[#1a345b]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <FaLifeRing size={11} className={showHelpPopup ? "text-[#567fbd]" : "text-slate-400 group-hover:text-[#567fbd]"} />
              Need help?
            </button>

          </div>

          {/* Confirmation message after sending help request */}
          {helpMessage && (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-[11px] leading-5 text-slate-500">
              {helpMessage}
            </div>
          )}
        </div>

      </form>

      {/* Popup rendered via portal so it escapes overflow:hidden on the auth card */}
      {showHelpPopup && (
        <HelpPopup
          anchorRef={helpBtnRef}
          onClose={() => setShowHelpPopup(false)}
          onSend={handleSendHelpRequest}
          loading={helpLoading}
        />
      )}
    </AuthLayout>
  );
}
