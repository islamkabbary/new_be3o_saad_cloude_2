'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

export type AttributeValue = string | number | boolean | null

export interface PostAdData {
  // Step 1 - AdInfo
  title: string
  category: string        // frontend label/slug (UI display only)
  categoryId: number | null
  // Step 2 - AdDetails
  price: string
  currency: string        // EGP | USD | SAR | AED
  description: string
  condition: string       // new | used | refurbished
  attributes: Record<number, AttributeValue>
  // Step 3 - UserInfo (location)
  phone: string
  governorate: string
  city: string
  country: string
}

interface IPostAdContext {
  postAdData: PostAdData
  updatePostAdData: (data: Partial<PostAdData>) => void
  setAttributeValue: (attrId: number, value: AttributeValue) => void
  resetPostAdData: () => void
  images: File[]
  setImages: React.Dispatch<React.SetStateAction<File[]>>
}

const DRAFT_KEY = 'postAdDraft'

const defaultData: PostAdData = {
  title: '',
  category: '',
  categoryId: null,
  price: '',
  currency: 'EGP',
  description: '',
  condition: '',
  attributes: {},
  phone: '',
  governorate: '',
  city: '',
  country: '',
}

export const PostAdContext = createContext<IPostAdContext>({
  postAdData: defaultData,
  updatePostAdData: () => {},
  setAttributeValue: () => {},
  resetPostAdData: () => {},
  images: [],
  setImages: () => {},
})

export function usePostAd() {
  return useContext(PostAdContext)
}

export default function PostAdProvider({ children }: { children: React.ReactNode }) {
  const [postAdData, setPostAdData] = useState<PostAdData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(DRAFT_KEY)
      if (saved) {
        try {
          return { ...defaultData, ...(JSON.parse(saved) as Partial<PostAdData>) }
        } catch {
          localStorage.removeItem(DRAFT_KEY)
        }
      }
    }
    return defaultData
  })

  const [images, setImages] = useState<File[]>([])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(postAdData))
    }
  }, [postAdData])

  function updatePostAdData(data: Partial<PostAdData>) {
    setPostAdData((prev) => ({ ...prev, ...data }))
  }

  function setAttributeValue(attrId: number, value: AttributeValue) {
    setPostAdData((prev) => ({
      ...prev,
      attributes: { ...prev.attributes, [attrId]: value },
    }))
  }

  function resetPostAdData() {
    setPostAdData(defaultData)
    setImages([])
    if (typeof window !== 'undefined') {
      localStorage.removeItem(DRAFT_KEY)
    }
  }

  return (
    <PostAdContext.Provider
      value={{ postAdData, updatePostAdData, setAttributeValue, resetPostAdData, images, setImages }}
    >
      {children}
    </PostAdContext.Provider>
  )
}
