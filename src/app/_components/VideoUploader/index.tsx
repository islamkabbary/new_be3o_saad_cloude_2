'use client'

import { useRef, useState } from 'react'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import { adsService } from '@/services/ads.service'
import { extractApiError } from '@/lib/handleApiError'

const MAX_SIZE_MB = 50
const ACCEPT = 'video/mp4,video/quicktime,video/webm'

interface Props {
  adId: number
  onUploaded?: (video: { id: number; url: string }) => void
}

export default function VideoUploader({ adId, onUploaded }: Props) {
  const { t } = useTranslation()
  const { toast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const handlePick = () => inputRef.current?.click()

  const handleFile = async (file: File) => {
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`> ${MAX_SIZE_MB}MB`)
      return
    }
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    setBusy(true)
    try {
      const res = await adsService.uploadVideo(adId, file)
      onUploaded?.(res.data.video)
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
      {preview && (
        <video src={preview} controls className="w-full max-w-md rounded-lg bg-black" />
      )}
      <button
        type="button"
        onClick={handlePick}
        disabled={busy}
        className="btn-outline btn-sm"
      >
        {busy ? '...' : t('attach') ?? 'Attach video'}
      </button>
      <p className="text-xs text-muted">MP4 / MOV / WebM · ≤ {MAX_SIZE_MB}MB</p>
    </div>
  )
}
