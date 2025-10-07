/**
 * WhatsApp Message to Gupshup/Facebook Cloud API Converter
 * Converts internal message format to WhatsApp Cloud API payload
 */

import {
  MessageBlock,
  TextContent,
  ImageContent,
  VideoContent,
  AudioContent,
  DocumentContent,
  ButtonsContent,
  ListContent,
  ContactContent,
  LocationContent,
  StickerContent
} from '../types/whatsapp-message-types'

// ==================== GUPSHUP API TYPES ====================

interface GupshupBasePayload {
  messaging_product: 'whatsapp'
  recipient_type: 'individual'
  to: string
  type: string
}

type GupshupPayload = GupshupBasePayload & Record<string, any>

// ==================== CONVERTERS ====================

export function convertTextToGupshup(content: TextContent, to: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: {
      body: content.text,
      ...(content.preview_url !== undefined && { preview_url: content.preview_url })
    }
  }
}

export function convertImageToGupshup(content: ImageContent, to: string, mediaId?: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'image',
    image: {
      ...(mediaId ? { id: mediaId } : { link: content.url }),
      ...(content.caption && { caption: content.caption })
    }
  }
}

export function convertVideoToGupshup(content: VideoContent, to: string, mediaId?: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'video',
    video: {
      ...(mediaId ? { id: mediaId } : { link: content.url }),
      ...(content.caption && { caption: content.caption })
    }
  }
}

export function convertAudioToGupshup(content: AudioContent, to: string, mediaId?: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'audio',
    audio: {
      ...(mediaId ? { id: mediaId } : { link: content.url })
      // ⚠️ NO caption for audio!
    }
  }
}

export function convertDocumentToGupshup(content: DocumentContent, to: string, mediaId?: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'document',
    document: {
      ...(mediaId ? { id: mediaId } : { link: content.url }),
      filename: content.filename,
      ...(content.caption && { caption: content.caption })
    }
  }
}

export function convertButtonsToGupshup(content: ButtonsContent, to: string, headerMediaId?: string): GupshupPayload {
  const interactivePayload: any = {
    type: 'button',
    body: {
      text: content.body
    },
    action: {
      buttons: content.buttons.map((btn) => ({
        type: 'reply',
        reply: {
          id: btn.id,
          title: btn.title
        }
      }))
    }
  }

  // Add header if present
  if (content.header) {
    if (content.header.type === 'text') {
      interactivePayload.header = {
        type: 'text',
        text: content.header.text
      }
    } else if (content.header.type === 'image') {
      interactivePayload.header = {
        type: 'image',
        image: headerMediaId ? { id: headerMediaId } : { link: content.header.url }
      }
    } else if (content.header.type === 'video') {
      interactivePayload.header = {
        type: 'video',
        video: headerMediaId ? { id: headerMediaId } : { link: content.header.url }
      }
    } else if (content.header.type === 'document') {
      interactivePayload.header = {
        type: 'document',
        document: {
          ...(headerMediaId ? { id: headerMediaId } : { link: content.header.url }),
          filename: content.header.filename
        }
      }
    }
  }

  // Add footer if present
  if (content.footer) {
    interactivePayload.footer = {
      text: content.footer
    }
  }

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: interactivePayload
  }
}

export function convertListToGupshup(content: ListContent, to: string): GupshupPayload {
  const interactivePayload: any = {
    type: 'list',
    body: {
      text: content.body
    },
    action: {
      button: content.buttonText,
      sections: content.sections.map((section) => ({
        title: section.title,
        rows: section.rows.map((row) => ({
          id: row.id,
          title: row.title,
          ...(row.description && { description: row.description })
        }))
      }))
    }
  }

  // Add header if present (TEXT ONLY for lists!)
  if (content.header) {
    interactivePayload.header = {
      type: 'text',
      text: content.header
    }
  }

  // Add footer if present
  if (content.footer) {
    interactivePayload.footer = {
      text: content.footer
    }
  }

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: interactivePayload
  }
}

export function convertContactToGupshup(content: ContactContent, to: string): GupshupPayload {
  const contactPayload: any = {
    name: content.name
  }

  if (content.addresses && content.addresses.length > 0) {
    contactPayload.addresses = content.addresses
  }

  if (content.birthday) {
    contactPayload.birthday = content.birthday
  }

  if (content.emails && content.emails.length > 0) {
    contactPayload.emails = content.emails
  }

  if (content.org) {
    contactPayload.org = content.org
  }

  if (content.phones && content.phones.length > 0) {
    contactPayload.phones = content.phones
  }

  if (content.urls && content.urls.length > 0) {
    contactPayload.urls = content.urls
  }

  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'contacts',
    contacts: [contactPayload]
  }
}

export function convertLocationToGupshup(content: LocationContent, to: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'location',
    location: {
      latitude: content.latitude.toString(),
      longitude: content.longitude.toString(),
      ...(content.name && { name: content.name }),
      ...(content.address && { address: content.address })
    }
  }
}

export function convertStickerToGupshup(content: StickerContent, to: string, mediaId?: string): GupshupPayload {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'sticker',
    sticker: {
      ...(mediaId ? { id: mediaId } : { link: content.url })
    }
  }
}

// ==================== MAIN CONVERTER ====================

export interface ConversionOptions {
  to: string // Recipient phone number
  mediaId?: string // For uploaded media
  headerMediaId?: string // For buttons header media
}

export function convertMessageToGupshup(block: MessageBlock, options: ConversionOptions): GupshupPayload {
  const { to, mediaId, headerMediaId } = options

  switch (block.type) {
    case 'text':
      return convertTextToGupshup(block.content as TextContent, to)
    case 'image':
      return convertImageToGupshup(block.content as ImageContent, to, mediaId)
    case 'video':
      return convertVideoToGupshup(block.content as VideoContent, to, mediaId)
    case 'audio':
      return convertAudioToGupshup(block.content as AudioContent, to, mediaId)
    case 'document':
      return convertDocumentToGupshup(block.content as DocumentContent, to, mediaId)
    case 'buttons':
      return convertButtonsToGupshup(block.content as ButtonsContent, to, headerMediaId)
    case 'list':
      return convertListToGupshup(block.content as ListContent, to)
    case 'contact':
      return convertContactToGupshup(block.content as ContactContent, to)
    case 'location':
      return convertLocationToGupshup(block.content as LocationContent, to)
    case 'sticker':
      return convertStickerToGupshup(block.content as StickerContent, to, mediaId)
    default:
      throw new Error(`Unknown message type: ${block.type}`)
  }
}

// ==================== BATCH CONVERTER ====================

/**
 * Converts multiple message blocks to Gupshup payloads
 * Note: Messages will be sent sequentially with delays
 */
export function convertMessageSequenceToGupshup(
  blocks: MessageBlock[],
  to: string
): Array<{ payload: GupshupPayload; delayMs: number }> {
  // Sort blocks by order
  const sortedBlocks = [...blocks].sort((a, b) => a.order - b.order)

  return sortedBlocks.map((block, index) => ({
    payload: convertMessageToGupshup(block, { to }),
    delayMs: index === 0 ? 0 : 500 // 500ms delay between messages
  }))
}
