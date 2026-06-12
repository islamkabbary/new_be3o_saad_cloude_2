import type { AdListItem } from './ad'

export interface HomeFeedSavedSearchMatch {
  saved_search_id: number
  name: string
  new_count: number
  sample: AdListItem[]
}

export interface HomeFeed {
  is_guest: boolean
  popular?: AdListItem[]
  recently_viewed?: AdListItem[]
  recommended?: AdListItem[]
  saved_searches_new?: HomeFeedSavedSearchMatch[]
}
