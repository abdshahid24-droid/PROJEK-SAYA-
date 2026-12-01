'use client'

import { useState, type FormEvent, type ChangeEvent } from 'react'
import { Calculator, RotateCcw } from 'lucide-react'

type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obesity'
type BmiField = 'weight' | 'height'
type FieldErrors = Partial<Record<BmiField, string>>

type BmiResult = {
  value: number
  category: BmiCategory
  label: string
  explanation: string
  position: number
}

const categoryDetails: Record<BmiCategory, { label: string; explanation: string }> = {
  underweight: {
    label: 'Kurang Berat Badan',
    explanation: 'Nilai BMI berada di bawah julat rujukan umum bagi orang dewasa.',
  },
  normal: {
    label: 'Berat Badan Normal',
    explanation: 'Nilai BMI berada dalam julat rujukan umum bagi orang dewasa.',
  },
  overweight: {
    label: 'Berlebihan Berat Badan',
    explanation: 'Nilai BMI berada di atas julat rujukan umum; BMI tidak mengambil kira komposisi badan.',
  },
  obesity: {
    label: 'Obesiti',
    explanation: 'Nilai BMI berada dalam julat obesiti berdasarkan saringan umum orang dewasa.',
  },
}

function parsePositiveNumber(value: string) {
  const trimmed = value.trim()
  if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(trimmed)) return null
  const parsed = Number(trimmed.replace(',', '.'))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

function getBmiResult(weight: number, heightCm: number): BmiResult | null {
  const heightMetres = heightCm / 100
  const value = weight / (heightMetres * heightMetres)
  if (!Number.isFinite(value) || value <= 0) return null

  let category: BmiCategory
  let position: number
  if (value < 18.5) {
    category = 'underweight'
    position = Math.min((value / 18.5) * 25, 24.5)
  } else if (value < 25) {
    category = 'normal'
    position = 25 + ((value - 18.5) / 6.5) * 25
  } else if (value < 30) {
    category = 'overweight'
    position = 50 + ((value - 25) / 5) * 25
  } else {
    category = 'obesity'
    position = 75 + Math.min(((value - 30) / 20) * 25, 24.5)
  }

  return { value, category, ...categoryDetails[category], position }
}

export function BmiCalculator() {
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [result, setResult] = useState<BmiResult | null>(null)

  function handleChange(field: BmiField, event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value
    if (field === 'weight') setWeight(value)
    else setHeight(value)
    setResult(null)
    setFormError('')
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setResult(null)

    const parsedWeight = parsePositiveNumber(weight)
    const parsedHeight = parsePositiveNumber(height)
    const nextErrors: FieldErrors = {}
    if (parsedWeight === null) {
      nextErrors.weight = 'Masukkan berat badan yang sah dan lebih besar daripada sifar.'
    }
    if (parsedHeight === null) {
      nextErrors.height = 'Masukkan ketinggian yang sah dan lebih besar daripada sifar.'
    }
    setErrors(nextErrors)
    setFormError('')

    if (parsedWeight === null || parsedHeight === null) return

    const bmiResult = getBmiResult(parsedWeight, parsedHeight)
    if (!bmiResult) {
      setFormError('Nilai yang dimasukkan terlalu besar untuk dikira. Sila semak semula input anda.')
      return
    }
    setResult(bmiResult)
  }

  function resetCalculator() {
    setWeight('')
    setHeight('')
    setErrors({})
    setFormError('')
    setResult(null)
  }

  return (
    <section className="section bmi-section" id="kalkulator-bmi" aria-labelledby="bmi-title">
      <div className="section-shell bmi-shell">
        <div className="bmi-heading">
          <p className="bmi-eyebrow">ALAT RUJUKAN KECERGASAN</p>
          <h2 id="bmi-title">KALKULATOR BMI</h2>
          <p>Semak Indeks Jisim Badan anda menggunakan klasifikasi umum dewasa.</p>
        </div>

        <div className="bmi-panel">
          <form className="bmi-form-card" onSubmit={handleSubmit} noValidate>
            <div className="bmi-fields">
              <div className="bmi-field">
                <label htmlFor="bmi-weight">Berat Badan <span>(kg)</span></label>
                <input
                  id="bmi-weight"
                  name="weight"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="Contoh: 65.5"
                  value={weight}
                  onChange={(event) => handleChange('weight', event)}
                  aria-invalid={Boolean(errors.weight)}
                  aria-describedby={errors.weight ? 'bmi-weight-error' : undefined}
                />
                {errors.weight && <p className="bmi-field-error" id="bmi-weight-error">{errors.weight}</p>}
              </div>
              <div className="bmi-field">
                <label htmlFor="bmi-height">Ketinggian <span>(cm)</span></label>
                <input
                  id="bmi-height"
                  name="height"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="Contoh: 170"
                  value={height}
                  onChange={(event) => handleChange('height', event)}
                  aria-invalid={Boolean(errors.height)}
                  aria-describedby={errors.height ? 'bmi-height-error' : undefined}
                />
                {errors.height && <p className="bmi-field-error" id="bmi-height-error">{errors.height}</p>}
              </div>
            </div>

            {formError && <p className="bmi-form-error" role="alert">{formError}</p>}
            <div className="bmi-actions">
              <button className="button button-accent bmi-calculate" type="submit">
                <Calculator aria-hidden="true" /> KIRA BMI
              </button>
              <button className="button bmi-reset" type="button" onClick={resetCalculator}>
                <RotateCcw aria-hidden="true" /> RESET
              </button>
            </div>
            <p className="bmi-form-note">Pengiraan ini berlaku pada peranti anda sahaja.</p>
          </form>

          <div className="bmi-result-card" aria-live="polite" aria-atomic="true">
            {result ? (
              <div className="bmi-result-content" key={`${result.value}-${result.category}`}>
                <p className="bmi-result-label">KEPUTUSAN BMI</p>
                <p className="bmi-result-value">{result.value.toFixed(1)}</p>
                <div className="bmi-category-line">
                  <span className={`bmi-category-indicator bmi-${result.category}`} aria-hidden="true" />
                  <h3>{result.label}</h3>
                </div>
                <p className="bmi-explanation">{result.explanation}</p>
                <div className="bmi-scale-wrap">
                  <div className="bmi-scale" role="img" aria-label={`Skala BMI. Penunjuk berada pada kategori ${result.label}.`}>
                    <span className="bmi-scale-segment bmi-underweight" />
                    <span className="bmi-scale-segment bmi-normal" />
                    <span className="bmi-scale-segment bmi-overweight" />
                    <span className="bmi-scale-segment bmi-obesity" />
                    <span className={`bmi-scale-marker bmi-${result.category}`} style={{ left: `${result.position}%` }} />
                  </div>
                  <div className="bmi-scale-labels" aria-hidden="true">
                    <span>&lt;18.5</span><span>18.5–24.9</span><span>25–29.9</span><span>≥30</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bmi-empty-state">
                <span className="bmi-empty-icon"><Calculator aria-hidden="true" /></span>
                <h3>Keputusan anda akan dipaparkan di sini</h3>
                <p>Masukkan berat dan ketinggian, kemudian tekan KIRA BMI.</p>
              </div>
            )}
          </div>
        </div>

        <p className="bmi-disclaimer">
          Kalkulator BMI ini menggunakan klasifikasi umum untuk orang dewasa. BMI merupakan alat saringan awal dan bukan ukuran mutlak tahap kesihatan atau kecergasan seseorang.
        </p>
      </div>
    </section>
  )
}
