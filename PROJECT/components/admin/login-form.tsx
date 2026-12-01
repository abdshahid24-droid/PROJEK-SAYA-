'use client'

import { useActionState, useState } from 'react'
import { Eye, EyeOff, LoaderCircle, LogIn } from 'lucide-react'
import { loginAdmin, type LoginState } from '@/app/admin/login/actions'
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const initialState: LoginState = { error: null }

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAdmin, initialState)
  const [passwordVisible, setPasswordVisible] = useState(false)

  return (
    <form action={formAction} className="admin-login-form">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="admin-email">Alamat e-mel</FieldLabel>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@ums.edu.my"
            maxLength={320}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="admin-password">Kata laluan</FieldLabel>
          <div className="admin-password-control">
            <Input
              id="admin-password"
              name="password"
              type={passwordVisible ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata laluan"
              maxLength={1024}
              required
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="admin-password-toggle"
              aria-label={passwordVisible ? 'Sembunyikan kata laluan' : 'Paparkan kata laluan'}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              {passwordVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Button>
          </div>
        </Field>
      </FieldGroup>
      {state.error && <p className="admin-login-error" role="alert">{state.error}</p>}
      <Button type="submit" size="lg" className="admin-login-submit" disabled={isPending}>
        {isPending ? <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : <LogIn data-icon="inline-start" aria-hidden="true" />}
        {isPending ? 'Sedang log masuk…' : 'Log masuk ke dashboard'}
      </Button>
    </form>
  )
}
