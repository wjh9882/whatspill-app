'use client'

import Image from 'next/image'
import { Star, Trash2 } from 'lucide-react'
import type { Drug } from '@/lib/whatspill-data'
import { BrandBadge, EmptyState } from './app-chrome'

export function FavoritesTab({
  favoriteIds,
  findDrug,
  onOpenDrug,
  onRemove,
}: {
  favoriteIds: string[]
  findDrug: (id: string) => Drug | undefined
  onOpenDrug: (id: string) => void
  onRemove: (id: string) => void
}) {
  const drugs = favoriteIds.map(findDrug).filter((d): d is Drug => Boolean(d))

  return (
    <div className="flex flex-col gap-4 px-5 pb-8 pt-2">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">자주 먹는 약</h2>
        <p className="text-sm text-muted-foreground">즐겨찾기한 약을 한 번에 확인하세요</p>
      </div>
      {drugs.length === 0 ? (
        <EmptyState
          icon={<Star className="size-6" aria-hidden="true" />}
          title="아직 즐겨찾기한 약이 없어요"
          body="Home에서 알약을 분석한 뒤, 상세 화면 오른쪽 위의 별을 눌러 저장해 보세요."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {drugs.map((drug) => (
            <li key={drug.id} className="flex items-center gap-2 rounded-3xl border bg-card p-3 pr-2">
              <button
                type="button"
                onClick={() => onOpenDrug(drug.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-muted">
                  <Image src={drug.image} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <p className="truncate text-base font-bold text-foreground">{drug.name}</p>
                  {drug.brand && <BrandBadge>{drug.brand}</BrandBadge>}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onRemove(drug.id)}
                aria-label={`${drug.name} 즐겨찾기 삭제`}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
              >
                <Trash2 className="size-5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
