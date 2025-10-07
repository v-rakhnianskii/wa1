/**
 * WhatsApp Cloud API Message Types
 * Based on: https://developers.facebook.com/docs/whatsapp/cloud-api/messages
 * Date: January 2025
 */

// ==================== BASE TYPES ====================

export type MessageType = 
  | 'text' 
  | 'image' 
  | 'video' 
  | 'audio' 
  | 'document' 
  | 'buttons' 
  | 'list' 
  | 'contact' 
  | 'location' 
  | 'sticker'

export interface MessageBlock {
  id: string
  type: MessageType
  content: MessageContent
  order: number
}

export type MessageContent = 
  | TextContent
  | ImageContent
  | VideoContent
  | AudioContent
  | DocumentContent
  | ButtonsContent
  | ListContent
  | ContactContent
  | LocationContent
  | StickerContent

// ==================== BASIC MESSAGE TYPES ====================

/**
 * TEXT MESSAGE
 * Simple text with optional link preview
 */
export interface TextContent {
  text: string
  preview_url?: boolean // Enable link preview for first URL in text
}

/**
 * IMAGE MESSAGE
 * Supported: JPEG, PNG (8-bit, RGB or RGBA)
 * Max size: 5MB
 */
export interface ImageContent {
  url: string // Will be converted to id/link in API call
  caption?: string // Optional caption
  fileName?: string // For upload tracking
}

/**
 * VIDEO MESSAGE
 * Supported: MP4 (H.264 video codec, AAC audio codec)
 * Max size: 16MB
 */
export interface VideoContent {
  url: string
  caption?: string
  fileName?: string
}

/**
 * AUDIO MESSAGE
 * Supported: AAC, MP4, AMR, OGG (Opus codec)
 * Max size: 16MB
 * ⚠️ NO CAPTION SUPPORT!
 */
export interface AudioContent {
  url: string
  fileName?: string
  // ❌ caption is NOT supported by WhatsApp API!
}

/**
 * DOCUMENT MESSAGE
 * Supported: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, etc.
 * Max size: 100MB
 */
export interface DocumentContent {
  url: string
  filename: string // Recommended, shown in WhatsApp
  caption?: string
}

// ==================== INTERACTIVE MESSAGE TYPES ====================

/**
 * INTERACTIVE BUTTONS MESSAGE
 * Up to 3 reply buttons with optional header
 */
export interface ButtonsContent {
  header?: ButtonsHeader // Optional header
  body: string // Required body text (max 1024 chars)
  footer?: string // Optional footer text (max 60 chars)
  buttons: ButtonItem[] // Max 3 buttons
}

export type ButtonsHeader = 
  | { type: 'text'; text: string } // Max 60 chars
  | { type: 'image'; url: string }
  | { type: 'video'; url: string }
  | { type: 'document'; url: string; filename: string }

export interface ButtonItem {
  id: string // Unique button ID (max 256 chars)
  title: string // Button text (max 20 chars)
}

/**
 * INTERACTIVE LIST MESSAGE
 * Up to 10 sections, up to 10 rows total
 */
export interface ListContent {
  header?: string // Optional, TEXT ONLY (max 60 chars), NO image/video!
  body: string // Required (max 1024 chars)
  footer?: string // Optional (max 60 chars)
  buttonText: string // Button to open list (max 20 chars)
  sections: ListSection[] // Max 10 sections, max 10 rows total
}

export interface ListSection {
  title: string // Section title (max 24 chars)
  rows: ListRow[] // Options in this section
}

export interface ListRow {
  id: string // Unique row ID (max 200 chars)
  title: string // Row title (max 24 chars)
  description?: string // Optional description (max 72 chars)
}

// ==================== CONTACT MESSAGE ====================

/**
 * CONTACT MESSAGE
 * Send rich contact information (vCard)
 */
export interface ContactContent {
  name: ContactName // Required
  phones?: ContactPhone[]
  emails?: ContactEmail[]
  addresses?: ContactAddress[]
  urls?: ContactUrl[]
  birthday?: string // Format: YYYY-MM-DD
  org?: ContactOrg
}

export interface ContactName {
  formatted_name: string // Required, full name as it should appear
  first_name?: string
  last_name?: string
  middle_name?: string
  suffix?: string // e.g., "Jr.", "Sr."
  prefix?: string // e.g., "Dr.", "Mr."
}

export interface ContactPhone {
  phone: string // Phone number
  type?: string // e.g., "Mobile", "Work", "Home"
  wa_id?: string // WhatsApp ID (enables "Message" button)
}

export interface ContactEmail {
  email: string
  type?: string // e.g., "Work", "Home"
}

export interface ContactAddress {
  street?: string
  city?: string
  state?: string
  zip?: string
  country?: string
  country_code?: string // ISO 3166-1 alpha-2
  type?: string // e.g., "Office", "Home"
}

export interface ContactUrl {
  url: string
  type?: string // e.g., "Company", "Personal"
}

export interface ContactOrg {
  company?: string
  department?: string
  title?: string // Job title
}

// ==================== LOCATION MESSAGE ====================

/**
 * LOCATION MESSAGE
 * Send GPS coordinates with optional name/address
 */
export interface LocationContent {
  latitude: number // Required
  longitude: number // Required
  name?: string // Location name (e.g., "Starbucks")
  address?: string // Full address
}

// ==================== STICKER MESSAGE ====================

/**
 * STICKER MESSAGE
 * Supported: WebP (static or animated)
 * Size: 512x512 pixels
 * Max file size: 100KB (static), 500KB (animated)
 */
export interface StickerContent {
  url: string // Will be converted to id/link
  fileName?: string
}

// ==================== VALIDATION LIMITS ====================

export const WHATSAPP_LIMITS = {
  // Buttons
  BUTTONS_MAX_COUNT: 3,
  BUTTON_TITLE_MAX_LENGTH: 20,
  BUTTON_ID_MAX_LENGTH: 256,
  
  // List
  LIST_SECTIONS_MAX_COUNT: 10,
  LIST_ROWS_TOTAL_MAX_COUNT: 10,
  LIST_BUTTON_TEXT_MAX_LENGTH: 20,
  LIST_SECTION_TITLE_MAX_LENGTH: 24,
  LIST_ROW_TITLE_MAX_LENGTH: 24,
  LIST_ROW_DESCRIPTION_MAX_LENGTH: 72,
  LIST_ROW_ID_MAX_LENGTH: 200,
  
  // Text lengths
  HEADER_TEXT_MAX_LENGTH: 60,
  BODY_TEXT_MAX_LENGTH: 1024,
  FOOTER_TEXT_MAX_LENGTH: 60,
  
  // Media
  IMAGE_MAX_SIZE_MB: 5,
  VIDEO_MAX_SIZE_MB: 16,
  AUDIO_MAX_SIZE_MB: 16,
  DOCUMENT_MAX_SIZE_MB: 100,
  STICKER_STATIC_MAX_SIZE_KB: 100,
  STICKER_ANIMATED_MAX_SIZE_KB: 500,
  STICKER_DIMENSIONS: { width: 512, height: 512 }
} as const

// ==================== HELPER TYPES ====================

export interface MessageValidationError {
  field: string
  message: string
  limit?: number
}

export type ValidationResult = 
  | { valid: true }
  | { valid: false; errors: MessageValidationError[] }
