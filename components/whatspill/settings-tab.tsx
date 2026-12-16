'use client'

import { useState, type FormEvent } from 'react'
import { cn } from '@/lib/utils'
import { AGE_GROUPS, FONT_SCALES, type FontScale, type Profile } from '@/lib/whatspill-data'

export function SettingsTab({
  fontScale,
  onFontScaleChange,
  profile,
  onSaveProfile,
}: {
  fontScale: FontScale
  onFontScaleChange: (scale: FontScale) => void
  profile: Profile
  onSaveProfile: (profile: Profile) => void
}) {
  const [draft, setDraft] = useState<Profile>(profile)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSaveProfile({ nickname: draft.nickname.trim().slice(0, 12), ageGroup: draft.ageGroup, memo: draft.memo.trim().slice(0, 200) })
  }

  return (
    <div className="flex flex-col gap-6 px-5 pb-8 pt-2">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">설정</h2>

      <section aria-labelledby="font-title" className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h3 id="font-title" className="text-lg font-bold text-foreground">
            글자 크기
          </h3>
          <p className="text-sm text-muted-foreground">앱 전체 글자 크기가 바로 바뀌어요</p>
        </div>
        <div role="radiogroup" aria-labelledby="font-title" className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1">
          {FONT_SCALES.map((scale) => (
            <button
              key={scale.id}
              type="button"
              role="radio"
              aria-checked={fontScale === scale.id}
              onClick={() => onFontScaleChange(scale.id)}
              className={cn(
                'h-11 rounded-xl font-bold transition-all',
                fontScale === scale.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground',
              )}
              style={{ fontSize: `${14 * scale.value}px` }}
            >
              {scale.label}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={submit} aria-labelledby="profile-title" className="flex flex-col gap-5 rounded-3xl bg-muted p-5">
        <div className="flex flex-col gap-0.5">
          <h3 id="profile-title" className="text-lg font-bold text-foreground">
            간편 복약 프로필
          </h3>
          <p className="text-sm text-muted-foreground">로그인 없이 이 기기에서만 사용돼요</p>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-bold text-foreground">닉네임</span>
          <input
            value={draft.nickname}
            onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
            maxLength={12}
            placeholder="예: 건강한하루"
            className="h-12 rounded-xl border bg-background px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold text-foreground">연령대</legend>
          <div className="flex flex-wrap gap-2">
            {AGE_GROUPS.map((age) => (
              <button
                key={age}
                type="button"
                aria-pressed={draft.ageGroup === age}
                onClick={() => setDraft({ ...draft, ageGroup: draft.ageGroup === age ? '' : age })}
                className={cn(
                  'h-9 rounded-full border px-3.5 text-sm font-medium transition-colors',
                  draft.ageGroup === age ? 'border-primary bg-accent text-primary' : 'bg-background text-muted-foreground',
                )}
              >
                {age}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-bold text-foreground">알레르기 · 건강 메모</span>
          <textarea
            value={draft.memo}
            onChange={(e) => setDraft({ ...draft, memo: e.target.value })}
            maxLength={200}
            rows={3}
            placeholder="예: 페니실린 알레르기, 고혈압약 복용 중"
            className="resize-none rounded-xl border bg-background px-4 py-3 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </label>

        <button
          type="submit"
          className="h-12 rounded-xl bg-primary text-base font-bold text-primary-foreground transition-transform active:scale-[0.98]"
        >
          프로필 저장
        </button>
      </form>
    </div>
  )
}
