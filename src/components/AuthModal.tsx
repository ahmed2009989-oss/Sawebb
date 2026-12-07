import React, { useEffect, useState } from 'react';
import { Calendar, LogOut, User as UserIcon, X } from 'lucide-react';
import {
  createProfileForUser,
  loadUserData,
  logoutUser,
  signInWithGoogle,
  type User,
} from '../firebase';
import type { Gender, UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  reasonMessage?: string;
  allowDismiss: boolean;
  incompleteGoogleUser?: User | null;
  onClose: () => void;
  onSuccess: (profile?: UserProfile) => void;
}

function mapGoogleAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'تم إغلاق نافذة تسجيل الدخول، اضغط للمحاولة مجددًا.';
    case 'auth/popup-blocked':
      return 'المتصفح حظر النافذة المنبثقة؛ يرجى السماح بالنوافذ المنبثقة ثم المحاولة مرة أخرى.';
    case 'auth/account-exists-with-different-credential':
      return 'يوجد حساب مرتبط بهذا البريد الإلكتروني بطريقة دخول مختلفة.';
    case 'auth/unauthorized-domain':
      return 'يرجى إضافة هذا النطاق ضمن النطاقات المصرح بها في إعدادات Firebase Authentication.';
    case 'auth/operation-not-allowed':
      return 'يرجى تفعيل تسجيل الدخول بحساب Google من لوحة Firebase Console.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالشبكة، تأكد من اتصال الإنترنت ثم حاول مجددًا.';
    default:
      return 'حدث خطأ أثناء تسجيل الدخول بحساب جوجل، يرجى المحاولة مرة أخرى.';
  }
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  reasonMessage,
  allowDismiss,
  incompleteGoogleUser = null,
  onClose,
  onSuccess,
}) => {
  const [googleUser, setGoogleUser] = useState<User | null>(incompleteGoogleUser);
  const [name, setName] = useState(incompleteGoogleUser?.displayName ?? '');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      if (incompleteGoogleUser) {
        setGoogleUser(incompleteGoogleUser);
        setName((prev) => prev || incompleteGoogleUser.displayName || '');
      }
    }
  }, [isOpen, incompleteGoogleUser]);

  if (!isOpen) return null;

  const activeGoogleUser = googleUser ?? incompleteGoogleUser;

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const user = await signInWithGoogle();
      const data = await loadUserData(user.uid);
      if (data.profile) {
        onSuccess(data.profile);
      } else {
        setGoogleUser(user);
        setName(user.displayName ?? '');
      }
    } catch (err) {
      setErrorMsg(mapGoogleAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGoogleUser) return;
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('يرجى إدخال الاسم الكامل (حرفان على الأقل).');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setErrorMsg('يرجى تحديد تاريخ الميلاد.');
      return;
    }

    setSubmitting(true);
    try {
      const profile = await createProfileForUser({
        user: activeGoogleUser,
        name,
        birthDate,
        gender,
      });
      setGoogleUser(null);
      onSuccess(profile);
    } catch {
      setErrorMsg('تعذر حفظ البيانات، يرجى المحاولة مجددًا.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchAccount = async () => {
    setErrorMsg(null);
    try {
      await logoutUser();
    } catch {
      // Ignore logout failure
    }
    setGoogleUser(null);
    setName('');
    setBirthDate('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#132A24]/55 p-3 sm:p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border border-[#E6DEC8] bg-white p-5 sm:p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="auth-modal-title"
              className="text-xl font-extrabold text-[#132A24]"
            >
              {activeGoogleUser ? 'إكمال بيانات الحساب' : 'تسجيل الدخول إلى صوّب'}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#52655E]">
              {activeGoogleUser
                ? 'مرحبًا بك! أكمل بياناتك الشخصية لمرة واحدة لحفظ نقاطك ومستوياتك.'
                : reasonMessage ??
                  'سجّل دخولك بحساب جوجل لحفظ تقدمك عبر المستويات العشرين والمحطات الفرعية.'}
            </p>
          </div>

          {allowDismiss && (
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52655E] hover:bg-[#FAF7F0]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {!activeGoogleUser ? (
          <div className="mt-5 space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="w-full min-h-[52px] inline-flex items-center justify-center gap-3 rounded-xl border border-[#DFD6C3] bg-white px-5 py-3 text-sm sm:text-base font-extrabold text-[#132A24] shadow-sm transition-colors hover:bg-[#FAF7F0] disabled:opacity-60"
            >
              <svg
                className="h-5 w-5 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>
                {submitting ? 'جاري تسجيل الدخول...' : 'الدخول بحساب جوجل'}
              </span>
            </button>

            <p className="text-center text-xs text-[#52655E]">
              دخول سريع وآمن بحساب جوجل دون الحاجة لكلمة مرور جديدة.
            </p>
          </div>
        ) : (
          <form onSubmit={handleCompleteProfile} className="mt-4 space-y-3.5">
            {activeGoogleUser.email && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E6DEC8] bg-[#FAF7F0] px-3.5 py-2.5 text-xs">
                <span className="truncate font-semibold text-[#132A24]" dir="ltr">
                  {activeGoogleUser.email}
                </span>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="inline-flex shrink-0 items-center gap-1 font-bold text-[#0F6B50] hover:underline"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تبديل الحساب</span>
                </button>
              </div>
            )}

            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-bold text-[#3D524B] mb-1"
              >
                الاسم
              </label>
              <div className="relative">
                <UserIcon
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#52655E]"
                  aria-hidden="true"
                />
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="w-full min-h-[44px] rounded-xl border border-[#DFD6C3] bg-[#FAF7F0] pr-10 pl-3 text-sm text-[#132A24] focus:border-[#0F6B50] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-birthdate"
                className="block text-xs font-bold text-[#3D524B] mb-1"
              >
                تاريخ الميلاد
              </label>
              <div className="relative">
                <Calendar
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#52655E]"
                  aria-hidden="true"
                />
                <input
                  id="profile-birthdate"
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#DFD6C3] bg-[#FAF7F0] pr-10 pl-3 text-sm text-[#132A24] focus:border-[#0F6B50] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-[#3D524B] mb-1">
                الجنس
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors ${
                    gender === 'male'
                      ? 'border-[#0F6B50] bg-[#ECFDF5] text-[#0F6B50]'
                      : 'border-[#DFD6C3] bg-[#FAF7F0] text-[#3D524B]'
                  }`}
                >
                  ذكر
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors ${
                    gender === 'female'
                      ? 'border-[#0F6B50] bg-[#ECFDF5] text-[#0F6B50]'
                      : 'border-[#DFD6C3] bg-[#FAF7F0] text-[#3D524B]'
                  }`}
                >
                  أنثى
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-xl bg-[#0F6B50] px-5 py-3 text-sm sm:text-base font-bold text-white transition-colors hover:bg-[#0B5640] disabled:opacity-60"
            >
              {submitting ? 'جاري الحفظ...' : 'حفظ البيانات والمتابعة'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
