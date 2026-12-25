import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  KeyRound,
} from "lucide-react";
import authService from "../services/auth";
import toast from "react-hot-toast";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError("សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      setSubmitted(true);
      toast.success(
        "តំណភ្ជាប់សម្រាប់កែប្រែពាក្យសម្ងាត់ត្រូវបានផ្ញើទៅអ៊ីមែលរបស់អ្នកហើយ!",
      );
    } catch (err) {
      console.error("Forgot password error:", err);
      const message =
        err.response?.data?.message ||
        err.message ||
        "បរាជ័យក្នុងការផ្ញើតំណភ្ជាប់កំណត់ពាក្យសម្ងាត់ឡើងវិញ";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex justify-center text-slate-800">
      <div className="w-full max-w-md">
        <div className="bg-white border border-slate-200/80 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.08)] rounded-3xl p-8 md:p-10 relative overflow-hidden">
          <Link
            to="/login"
            className="bg-white hover:bg-slate-50 border border-slate-200/90 shadow-sm inline-flex items-center gap-2 text-xs font-semibold text-slate-600 mb-6 px-3.5 py-2 rounded-xl transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            ត្រឡប់ទៅទំព័រចូលប្រើប្រាស់
          </Link>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 mb-4 text-blue-600 shadow-sm">
              <KeyRound className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              ភ្លេចពាក្យសម្ងាត់?
            </h2>
            <p className="text-slate-500 mt-2 text-sm leading-relaxed font-normal">
              សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក
              ពួកយើងនឹងផ្ញើតំណភ្ជាប់ដើម្បីកំណត់ពាក្យសម្ងាត់ឡើងវិញ។
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-2">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                សូមពិនិត្យមើលសារក្នុងអ៊ីមែលរបស់អ្នក
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                ពួកយើងបានផ្ញើតំណភ្ជាប់សម្រាប់កំណត់ពាក្យសម្ងាត់ឡើងវិញទៅកាន់{" "}
                <strong className="text-slate-900 font-bold">{email}</strong>{" "}
                រួចរាល់ហើយ។
              </p>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
                className="inline-block px-4 py-2 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl mt-2 transition-all"
              >
                មិនបានទទួលអ៊ីមែលមែនទេ? ព្យាយាមម្តងទៀត
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  អាសយដ្ឋានអ៊ីមែល <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    className={`w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                      error ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                    }`}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                {error && (
                  <p className="mt-1.5 text-xs text-rose-500 font-medium flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    កំពុងផ្ញើតំណភ្ជាប់...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    ផ្ញើតំណភ្ជាប់កំណត់ពាក្យសម្ងាត់
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
