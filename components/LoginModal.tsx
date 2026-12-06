'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

const cleanEmail = (value: string) =>
  value.replace(/[\s\u200B-\u200F\u202A-\u202E\uFEFF]/g, '').toLowerCase();

const cleanDigits = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/\D/g, '')
    .slice(0, 10);

const translateAuthError = (msg: string) => {
  const lower = (msg || '').toLowerCase();
  if (lower.includes('patient_profiles_national_id_key') || lower.includes('duplicate key')) {
    return 'رقم الهوية / الإقامة مسجّل مسبقاً لحساب آخر.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (lower.includes('user already registered')) {
    return 'هذا البريد الإلكتروني مسجّل مسبقاً، يمكنك تسجيل الدخول مباشرة.';
  }
  if (lower.includes('email rate limit exceeded')) {
    return 'تم تجاوز الحد المسموح لرسائل التحقق مؤقتاً، يرجى المحاولة لاحقاً.';
  }
  if (lower.includes('password should be at least')) {
    return 'كلمة المرور يجب أن تتكون من 6 خانات على الأقل.';
  }
  if (lower.includes('invalid email')) {
    return 'يرجى إدخال بريد إلكتروني بصيغة صحيحة.';
  }
  return msg || 'حدث خطأ أثناء عملية الدخول.';
};

export default function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const sanitizedEmail = cleanEmail(email);
    const sanitizedId = cleanDigits(nationalId);

    // التحقق من المدخلات قبل الإرسال
    if (isSigningUp) {
      if (fullName.trim().length < 3) {
        setErrorMsg('يرجى إدخال الاسم الكامل بشكل صحيح.');
        return;
      }
      if (sanitizedId.length !== 10) {
        setErrorMsg('رقم الهوية / الإقامة يجب أن يتكون من 10 أرقام.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('كلمة المرور يجب أن تتكون من 6 خانات على الأقل.');
        return;
      }
    }

    setLoading(true);

    try {
      if (isSigningUp) {
        // 1. فحص تكرار رقم الهوية قبل إنشاء أي حساب في نظام الدخول
        const { data: idExists, error: checkError } = await supabase.rpc(
          'check_national_id_exists',
          { p_national_id: sanitizedId }
        );

        if (checkError) throw checkError;

        if (idExists) {
          setErrorMsg('رقم الهوية / الإقامة مسجّل مسبقاً لحساب آخر.');
          return;
        }

        // 2. إنشاء حساب جديد في Supabase Auth
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email: sanitizedEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              national_id: sanitizedId,
            },
          },
        });

        if (signUpError) throw signUpError;

        if (authData.user) {
          // 3. حفظ ملف المريض في جدول patient_profiles
          const { error: profileError } = await supabase
            .from('patient_profiles')
            .upsert(
              [
                {
                  id: authData.user.id,
                  full_name: fullName.trim(),
                  national_id: sanitizedId,
                  insurance_provider: 'لا يوجد',
                },
              ],
              { onConflict: 'id' }
            );

          if (profileError) {
            await supabase.auth.signOut();
            throw new Error(profileError.message);
          }

          onSuccess(authData.user);
          onClose();
        }
      } else {
        // تسجيل الدخول لحساب موجود
        const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
          email: sanitizedEmail,
          password,
        });

        if (signInError) throw signInError;

        if (authData.user) {
          onSuccess(authData.user);
          onClose();
        }
      }
    } catch (err: any) {
      setErrorMsg(translateAuthError(err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl text-right dir-rtl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">
            {isSigningUp ? 'إنشاء ملف مريض جديد' : 'تسجيل دخول المريض'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs mb-4 leading-relaxed">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isSigningUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">الاسم الكامل</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl p-2.5 text-sm focus:outline-none focus:border-blue-600"
                  placeholder="مثال: عبدالله عمر الطرباق"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">رقم الهوية / الإقامة (10 أرقام)</label>
                <input
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={nationalId}
                  onChange={(e) => setNationalId(cleanDigits(e.target.value))}
                  className="w-full border border-gray-300 rounded-xl p-2.5 text-sm text-left focus:outline-none focus:border-blue-600"
                  placeholder="10xxxxxxxx"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              dir="ltr"
              required
              value={email}
              onChange={(e) => setEmail(cleanEmail(e.target.value))}
              className="w-full border border-gray-300 rounded-xl p-2.5 text-sm text-left focus:outline-none focus:border-blue-600"
              placeholder="patient@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              كلمة المرور {isSigningUp && <span className="text-gray-400 font-normal">(6 خانات على الأقل)</span>}
            </label>
            <input
              type="password"
              dir="ltr"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-2.5 text-sm text-left focus:outline-none focus:border-blue-600"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all text-sm disabled:opacity-50"
          >
            {loading ? 'جاري المعالجة...' : isSigningUp ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSigningUp(!isSigningUp);
              setErrorMsg('');
            }}
            className="text-xs text-blue-600 hover:underline font-semibold"
          >
            {isSigningUp ? 'لديك حساب بالفعل؟ سجل دخولك' : 'ليس لديك حساب؟ أنشئ ملفاً جديداً'}
          </button>
        </div>
      </div>
    </div>
  );
}
