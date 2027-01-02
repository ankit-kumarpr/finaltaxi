import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Car, Eye, EyeOff, Lock, User, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getHomePath } from '../config/navigation'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, bootstrapping, user } = useAuth()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const from = location.state?.from || '/'

  if (bootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <span className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={from === '/' ? getHomePath(user) : from} replace />
  }

  const validate = () => {
    const next = {}
    const value = identifier.trim()
    if (!value) next.identifier = 'Email or username is required'
    else if (value.includes('@')) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) next.identifier = 'Enter a valid email'
    } else if (!/^[a-zA-Z0-9][a-zA-Z0-9._]{2,31}$/.test(value)) {
      next.identifier = 'Enter a valid email or username'
    }
    if (!password) next.password = 'Password is required'
    else if (password.length < 6) next.password = 'Password must be at least 6 characters'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!validate()) return
    setLoading(true)
    try {
      const nextUser = await login(identifier.trim(), password)
      navigate(from === '/' ? getHomePath(nextUser) : from, { replace: true })
    } catch (err) {
      setFormError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-bg overflow-hidden">
      <div className="hidden lg:flex lg:w-[48%] relative flex-col justify-between p-10 xl:p-14 bg-sidebar overflow-hidden">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 20% 20%, rgba(105,65,217,0.45), transparent 55%), radial-gradient(ellipse 70% 50% at 90% 80%, rgba(139,92,246,0.35), transparent 50%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F5C518] flex items-center justify-center shadow-lg shadow-black/20">
            <Car size={20} className="text-[#191A3A]" strokeWidth={2.5} />
          </div>
          <span className="text-[18px] font-semibold text-white tracking-tight">Trueway Taxis</span>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#A78BFA] mb-3">
            Admin Console
          </p>
          <h1 className="text-[36px] xl:text-[42px] font-semibold text-white leading-[1.15] tracking-tight mb-4">
            Run your taxi & tour business with clarity.
          </h1>
          <p className="text-[14px] text-[#A0A3C0] leading-relaxed">
            Sign in to manage bookings, fleet, drivers and revenue — all in one premium workspace.
          </p>

          <div className="mt-10 flex items-center gap-6">
            {[
              { value: '1.2K+', label: 'Bookings' },
              { value: '4.8★', label: 'Rating' },
              { value: '24/7', label: 'Support' },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[20px] font-bold text-white tracking-tight">{item.value}</p>
                <p className="text-[11px] text-[#777991] mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-[#5A5C7A]">
          © {new Date().getFullYear()} Trueway Taxis. All rights reserved.
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5 sm:px-10 py-10 relative">
        <div
          className="absolute inset-0 pointer-events-none lg:hidden"
          style={{
            background:
              'radial-gradient(ellipse 100% 40% at 50% 0%, rgba(105,65,217,0.08), transparent 60%)',
          }}
        />

        <div className="relative w-full max-w-[400px] mx-auto">
          <div className="flex lg:hidden items-center gap-2.5 mb-8">
            <div className="w-9 h-9 rounded-xl bg-[#F5C518] flex items-center justify-center">
              <Car size={18} className="text-[#191A3A]" strokeWidth={2.5} />
            </div>
            <span className="text-[16px] font-semibold text-text">Trueway Taxis</span>
          </div>

          <div className="mb-8">
            <h2 className="text-[24px] font-semibold text-text tracking-tight">Welcome back</h2>
            <p className="text-[13px] text-text-secondary mt-1.5">
              Sign in with your email or username.
            </p>
          </div>

          {formError && (
            <div className="mb-4 rounded-lg border border-danger/20 bg-danger-bg px-3.5 py-2.5 text-[13px] text-danger">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="identifier" className="form-label">Email or username</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none z-[1]" />
                <input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value)
                    if (errors.identifier) setErrors((x) => ({ ...x, identifier: undefined }))
                  }}
                  placeholder="Email or username"
                  style={{ paddingLeft: 42 }}
                  className={`form-input h-11 text-[14px] ${errors.identifier ? 'border-danger focus:border-danger' : ''}`}
                />
              </div>
              {errors.identifier && <p className="form-error">{errors.identifier}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="form-label !mb-0">Password</label>
                <button type="button" className="text-[12px] font-medium text-primary hover:text-primary-hover transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none z-[1]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((x) => ({ ...x, password: undefined }))
                  }}
                  placeholder="Enter your password"
                  style={{ paddingLeft: 42, paddingRight: 44 }}
                  className={`form-input h-11 text-[14px] ${errors.password ? 'border-danger focus:border-danger' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text p-0.5 z-[1]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                defaultChecked
                className="w-3.5 h-3.5 rounded border-border text-primary accent-primary"
              />
              <span className="text-[12px] text-text-secondary">Remember me for 30 days</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full h-11 text-[14px] font-semibold mt-2 gap-2 shadow-sm shadow-primary/25"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[12px] text-text-secondary mt-8">
            Protected workspace for authorized staff only.
          </p>
        </div>
      </div>
    </div>
  )
}
