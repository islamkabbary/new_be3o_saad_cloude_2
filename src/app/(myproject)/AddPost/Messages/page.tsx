'use client'

import Image from 'next/image'
import { useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { UserContext } from '@/app/Context/UserContext'
import { useTranslation } from '@/app/Context/I18nContext'
import { useToast } from '@/app/Context/ToastContext'
import AccountShell from '@/app/_components/AccountShell'
import { conversationService } from '@/services/conversation.service'
import { messageService } from '@/services/message.service'
import { chatTemplateService } from '@/services/chatTemplate.service'
import { extractApiError } from '@/lib/handleApiError'
import type { Conversation, Message } from '@/types/message'

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'

function timeLabel(iso: string | null | undefined, lang: 'ar' | 'en'): string {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    const sameDay = d.toDateString() === new Date().toDateString()
    if (sameDay) {
      return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }
    const ms = Date.now() - d.getTime()
    const days = Math.floor(ms / (1000 * 60 * 60 * 24))
    if (days < 7) return lang === 'ar' ? `منذ ${days} ي` : `${days}d`
    return d.toLocaleDateString(undefined, { month: 'short', day: '2-digit' })
  } catch {
    return ''
  }
}

function peerOf(conv: Conversation, currentUserId: number | undefined) {
  if (!currentUserId) return conv.buyer ?? conv.seller
  return conv.buyer?.id === currentUserId ? conv.seller : conv.buyer
}

export default function MessagesPage() {
  const { t, lang } = useTranslation()
  const { user } = useContext(UserContext)
  const { toast } = useToast()

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [conversationsLoading, setConversationsLoading] = useState(true)
  const [search, setSearch] = useState('')

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messagesLoading, setMessagesLoading] = useState(false)

  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showOfferForm, setShowOfferForm] = useState(false)
  const [offerAmount, setOfferAmount] = useState('')
  const [templates, setTemplates] = useState<string[]>([])

  const scrollRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? null,
    [conversations, selectedId],
  )

  const peer = selectedConv ? peerOf(selectedConv, user?.id) : null
  const isBlocked = selectedConv?.is_blocked ?? false

  // 1) Load conversations on mount.
  useEffect(() => {
    let canceled = false
    ;(async () => {
      setConversationsLoading(true)
      try {
        const res = await conversationService.list({ as: 'all' })
        if (canceled) return
        const list = res.data ?? []
        setConversations(list)
        if (list.length > 0) setSelectedId(list[0].id)
      } catch (err) {
        if (!canceled) toast.error(extractApiError(err).message)
      } finally {
        if (!canceled) setConversationsLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [toast])

  // 2) When the user picks a conversation, fetch its messages and mark-read.
  useEffect(() => {
    if (!selectedId) {
      setMessages([])
      return
    }
    let canceled = false
    ;(async () => {
      setMessagesLoading(true)
      try {
        const res = await messageService.list(selectedId, { per_page: 50 })
        if (canceled) return
        // backend returns latest-first; flip so oldest is on top.
        setMessages([...(res.data ?? [])].reverse())
        // mark all as read.
        await messageService.markRead(selectedId).catch(() => undefined)
        // bump unread count to 0 locally
        setConversations((prev) =>
          prev.map((c) => (c.id === selectedId ? { ...c, unread_count: 0 } : c)),
        )
      } catch (err) {
        if (!canceled) toast.error(extractApiError(err).message)
      } finally {
        if (!canceled) setMessagesLoading(false)
      }
    })()
    return () => {
      canceled = true
    }
  }, [selectedId, toast])

  // 3) Load chat templates once user picks role (buyer/seller).
  useEffect(() => {
    if (!selectedConv || !user) {
      setTemplates([])
      return
    }
    const iAmSeller = selectedConv.seller?.id === user.id
    const role = iAmSeller ? 'seller' : 'buyer_initial'
    let canceled = false
    chatTemplateService
      .list(role)
      .then((res) => {
        if (!canceled) setTemplates(res.data.templates ?? [])
      })
      .catch(() => {
        if (!canceled) setTemplates([])
      })
    return () => {
      canceled = true
    }
  }, [selectedConv, user])

  // 4) Auto-scroll on new messages.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, selectedId])

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return conversations
    return conversations.filter((c) => {
      const peer = peerOf(c, user?.id)
      return (peer?.name ?? '').toLowerCase().includes(q) ||
        (c.ad?.title ?? '').toLowerCase().includes(q)
    })
  }, [conversations, search, user?.id])

  // ===== Send handlers =====

  const sendText = useCallback(
    async (content: string) => {
      if (!selectedId || !content.trim() || sending) return
      setSending(true)
      try {
        const res = await messageService.send(selectedId, {
          message_type: 'text',
          content: content.trim(),
        })
        setMessages((prev) => [...prev, res.data.message])
        setInput('')
      } catch (err) {
        toast.error(extractApiError(err).message)
      } finally {
        setSending(false)
      }
    },
    [selectedId, sending, toast],
  )

  const sendImage = useCallback(
    async (file: File) => {
      if (!selectedId || sending) return
      setSending(true)
      try {
        const res = await messageService.send(selectedId, {
          message_type: 'image',
          attachment: file,
        })
        setMessages((prev) => [...prev, res.data.message])
      } catch (err) {
        toast.error(extractApiError(err).message)
      } finally {
        setSending(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    },
    [selectedId, sending, toast],
  )

  const sendOffer = useCallback(async () => {
    if (!selectedId || !offerAmount || sending) return
    const amount = Number(offerAmount)
    if (Number.isNaN(amount) || amount <= 0) {
      toast.warning(t('msg_offerAmount'))
      return
    }
    setSending(true)
    try {
      const res = await messageService.send(selectedId, {
        message_type: 'offer',
        offer_amount: amount,
      })
      setMessages((prev) => [...prev, res.data.message])
      setOfferAmount('')
      setShowOfferForm(false)
    } catch (err) {
      toast.error(extractApiError(err).message)
    } finally {
      setSending(false)
    }
  }, [selectedId, offerAmount, sending, toast, t])

  const handleAcceptOffer = useCallback(
    async (messageId: number) => {
      if (!selectedId) return
      try {
        const res = await messageService.acceptOffer(selectedId, messageId)
        setMessages((prev) => prev.map((m) => (m.id === messageId ? res.data.message : m)))
        toast.success(t('msg_offerAccepted'))
      } catch (err) {
        toast.error(extractApiError(err).message)
      }
    },
    [selectedId, toast, t],
  )

  const handleRejectOffer = useCallback(
    async (messageId: number) => {
      if (!selectedId) return
      try {
        const res = await messageService.rejectOffer(selectedId, messageId)
        setMessages((prev) => prev.map((m) => (m.id === messageId ? res.data.message : m)))
        toast.info(t('msg_offerRejected'))
      } catch (err) {
        toast.error(extractApiError(err).message)
      }
    },
    [selectedId, toast, t],
  )

  const handleBlock = useCallback(async () => {
    if (!selectedId) return
    try {
      const res = await conversationService.block(selectedId)
      setConversations((prev) =>
        prev.map((c) => (c.id === selectedId ? res.data.conversation : c)),
      )
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }, [selectedId, toast])

  const handleUnblock = useCallback(async () => {
    if (!selectedId) return
    try {
      const res = await conversationService.unblock(selectedId)
      setConversations((prev) =>
        prev.map((c) => (c.id === selectedId ? res.data.conversation : c)),
      )
    } catch (err) {
      toast.error(extractApiError(err).message)
    }
  }, [selectedId, toast])

  return (
    <AccountShell>
      <section className="panel" aria-labelledby="msg-h">
        <div className="chat-grid">
          {/* ===== Left pane: conversations list ===== */}
          <div className="chat-col">
            <div className="p-6 space-y-4 border-b border-line">
              <h1 id="msg-h" className="panel-header">{t('msg_title')}</h1>
              <label className="block">
                <span className="sr-only">{t('msg_searchPlaceholder')}</span>
                <span className="search-wrap">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t('msg_searchPlaceholder')}
                    className="input-search"
                  />
                  <button type="button" className="search-loc-btn" aria-label={t('msg_searchPlaceholder')}>
                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#09537C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </button>
                </span>
              </label>
            </div>

            <ul className="overflow-y-auto max-h-[620px]" role="list">
              {conversationsLoading && (
                <li className="px-5 py-8 text-center text-sm text-muted">...</li>
              )}
              {!conversationsLoading && filteredConversations.length === 0 && (
                <li className="px-5 py-8 text-center text-sm text-muted">{t('msg_emptyList')}</li>
              )}
              {filteredConversations.map((c) => {
                const p = peerOf(c, user?.id)
                const lastMsg = c.last_message
                const lastText =
                  lastMsg?.content ??
                  (lastMsg?.message_type === 'image'
                    ? t('msg_image')
                    : lastMsg?.message_type === 'voice'
                    ? t('msg_voice')
                    : lastMsg?.message_type === 'offer'
                    ? t('msg_offerLbl')
                    : '')
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      className={`thread-item w-full ${c.id === selectedId ? 'thread-item-active' : ''}`}
                      aria-pressed={c.id === selectedId}
                    >
                      <Image
                        src={p?.image || FALLBACK_AVATAR}
                        alt={p?.name ?? ''}
                        width={48}
                        height={48}
                        loading="lazy"
                        className="thread-avatar"
                      />
                      <div className="min-w-0 flex-1 text-start">
                        <p className="thread-name truncate">{p?.name ?? '—'}</p>
                        <p className="thread-last truncate">{lastText}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="thread-time">{timeLabel(lastMsg?.sent_at ?? c.updated_at ?? c.created_at, lang)}</span>
                        {c.unread_count > 0 && (
                          <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-rose-600 text-white text-[11px] font-semibold leading-5 text-center">
                            {c.unread_count > 99 ? '99+' : c.unread_count}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="chat-divider" aria-hidden="true" />

          {/* ===== Right pane: messages ===== */}
          <div className="chat-col">
            {!selectedConv ? (
              <p className="flex-1 grid place-items-center text-muted">{t('msg_emptyList')}</p>
            ) : (
              <div className="flex flex-col h-full">
                <header className="chat-head flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Image
                      src={peer?.image || FALLBACK_AVATAR}
                      alt={peer?.name ?? ''}
                      width={48}
                      height={48}
                      className="chat-head-avatar"
                    />
                    <div>
                      <p className="text-[16px] sm:text-[18px] font-medium">{peer?.name ?? '—'}</p>
                      {selectedConv.ad?.title && (
                        <p className="text-xs text-muted truncate max-w-[300px]">{selectedConv.ad.title}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={isBlocked ? handleUnblock : handleBlock}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    {isBlocked ? t('msg_unblock') : t('msg_block')}
                  </button>
                </header>

                <div className="chat-scroll" ref={scrollRef} role="log" aria-live="polite">
                  {messagesLoading && (
                    <p className="text-center text-muted py-8">...</p>
                  )}
                  {!messagesLoading && messages.length === 0 && (
                    <p className="text-center text-muted py-8">{t('msg_emptyThread')}</p>
                  )}
                  {messages.map((m) => {
                    const isMe = m.sender_id === user?.id
                    if (m.message_type === 'offer') {
                      return (
                        <div key={m.id} className={isMe ? 'chat-row chat-row-me' : 'chat-row'}>
                          <div className={`chat-bubble ${isMe ? 'chat-bubble-me' : 'chat-bubble-them'} bg-amber-50 dark:bg-amber-950/40 ring-1 ring-amber-200 dark:ring-amber-800`}>
                            <p className="text-xs font-semibold uppercase opacity-70">{t('msg_offerLbl')}</p>
                            <p className="text-lg font-bold mt-1">
                              {m.offer_amount} {selectedConv.ad?.currency ?? ''}
                            </p>
                            <span className="chat-time">{timeLabel(m.sent_at, lang)}</span>
                            {!isMe && m.offer_status === 'pending' && (
                              <div className="flex gap-2 mt-2">
                                <button type="button" onClick={() => handleAcceptOffer(m.id)} className="btn-primary btn-sm">
                                  {t('msg_offerAccept')}
                                </button>
                                <button type="button" onClick={() => handleRejectOffer(m.id)} className="btn-outline btn-sm">
                                  {t('msg_offerReject')}
                                </button>
                              </div>
                            )}
                            {m.offer_status === 'accepted' && (
                              <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">✓ {t('msg_offerAccepted')}</p>
                            )}
                            {m.offer_status === 'rejected' && (
                              <p className="text-xs text-rose-700 dark:text-rose-400 mt-1">✕ {t('msg_offerRejected')}</p>
                            )}
                          </div>
                        </div>
                      )
                    }
                    return (
                      <div key={m.id} className={isMe ? 'chat-row chat-row-me' : 'chat-row'}>
                        <Image
                          src={(isMe ? user?.image : peer?.image) || FALLBACK_AVATAR}
                          alt={isMe ? user?.name ?? '' : peer?.name ?? ''}
                          width={40}
                          height={40}
                          className="chat-avatar-sm"
                        />
                        <div className={isMe ? 'chat-bubble chat-bubble-me' : 'chat-bubble chat-bubble-them'}>
                          {m.message_type === 'image' && m.attachment_url ? (
                            <Image
                              src={m.attachment_url}
                              alt=""
                              width={240}
                              height={240}
                              className="rounded-lg object-cover"
                            />
                          ) : m.message_type === 'voice' && m.attachment_url ? (
                            <audio controls src={m.attachment_url} className="max-w-[240px]" />
                          ) : (
                            <p className="whitespace-pre-wrap break-words">{m.content}</p>
                          )}
                          <span className="chat-time">{timeLabel(m.sent_at, lang)}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {templates.length > 0 && !isBlocked && (
                  <div className="px-4 py-2 flex gap-2 flex-wrap border-t border-line bg-gray-50 dark:bg-gray-900/50">
                    <span className="text-xs text-muted self-center">{t('msg_templates')}:</span>
                    {templates.slice(0, 4).map((tpl, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setInput((prev) => (prev ? prev + ' ' + tpl : tpl))}
                        className="text-xs px-2 py-1 rounded-full bg-white dark:bg-gray-800 ring-1 ring-gray-200 dark:ring-gray-700 hover:bg-blue-50 dark:hover:bg-blue-950 transition"
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>
                )}

                {isBlocked ? (
                  <p className="composer text-center text-sm text-rose-600">{t('msg_blocked')}</p>
                ) : showOfferForm ? (
                  <form
                    onSubmit={(e) => { e.preventDefault(); sendOffer() }}
                    className="composer"
                  >
                    <input
                      type="number"
                      min={1}
                      value={offerAmount}
                      onChange={(e) => setOfferAmount(e.target.value)}
                      placeholder={t('msg_offerAmount')}
                      className="composer-input"
                      autoFocus
                    />
                    <button type="button" onClick={() => setShowOfferForm(false)} className="btn-outline btn-sm">
                      ×
                    </button>
                    <button type="submit" className="composer-send" disabled={!offerAmount || sending}>
                      <span className="text-xs px-2">{t('msg_offerSend')}</span>
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => { e.preventDefault(); sendText(input) }}
                    className="composer"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) sendImage(f)
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="composer-attach"
                      aria-label={t('msg_attach')}
                      disabled={sending}
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOfferForm(true)}
                      className="composer-attach"
                      aria-label={t('msg_makeOffer')}
                      disabled={sending}
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M14.5 9.5a2 2 0 0 0-4 0c0 1.3 1 2 2 2s2 .7 2 2a2 2 0 0 1-4 0" />
                        <path d="M12 6v2M12 16v2" />
                      </svg>
                    </button>
                    <label className="flex-1">
                      <span className="sr-only">{t('msg_typePlaceholder')}</span>
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={t('msg_typePlaceholder')}
                        className="composer-input"
                      />
                    </label>
                    <button
                      type="submit"
                      className="composer-send"
                      aria-label={t('msg_send')}
                      disabled={!input.trim() || sending}
                    >
                      <svg aria-hidden="true" className="flip-rtl" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2 21v-6l15-3L2 9V3l22 9z" />
                      </svg>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </AccountShell>
  )
}
