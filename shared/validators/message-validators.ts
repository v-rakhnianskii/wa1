/**
 * WhatsApp Message Content Validators
 * Validates message content against WhatsApp Cloud API limits
 */

import {
  MessageContent,
  TextContent,
  ImageContent,
  VideoContent,
  AudioContent,
  DocumentContent,
  ButtonsContent,
  ListContent,
  ContactContent,
  LocationContent,
  StickerContent,
  MessageValidationError,
  ValidationResult,
  WHATSAPP_LIMITS
} from '../types/whatsapp-message-types'

// ==================== TEXT VALIDATOR ====================

export function validateTextContent(content: TextContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.text || content.text.trim().length === 0) {
    errors.push({ field: 'text', message: 'Text is required' })
  }

  if (content.text && content.text.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'text',
      message: `Text exceeds maximum length`,
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== IMAGE VALIDATOR ====================

export function validateImageContent(content: ImageContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.url) {
    errors.push({ field: 'url', message: 'Image URL is required' })
  }

  if (content.caption && content.caption.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'caption',
      message: 'Caption exceeds maximum length',
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== VIDEO VALIDATOR ====================

export function validateVideoContent(content: VideoContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.url) {
    errors.push({ field: 'url', message: 'Video URL is required' })
  }

  if (content.caption && content.caption.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'caption',
      message: 'Caption exceeds maximum length',
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== AUDIO VALIDATOR ====================

export function validateAudioContent(content: AudioContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.url) {
    errors.push({ field: 'url', message: 'Audio URL is required' })
  }

  // ⚠️ Audio does NOT support caption!
  if ('caption' in content) {
    errors.push({ field: 'caption', message: 'Audio messages do not support captions in WhatsApp API' })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== DOCUMENT VALIDATOR ====================

export function validateDocumentContent(content: DocumentContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.url) {
    errors.push({ field: 'url', message: 'Document URL is required' })
  }

  if (!content.filename || content.filename.trim().length === 0) {
    errors.push({ field: 'filename', message: 'Filename is required for document messages' })
  }

  if (content.caption && content.caption.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'caption',
      message: 'Caption exceeds maximum length',
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== BUTTONS VALIDATOR ====================

export function validateButtonsContent(content: ButtonsContent): ValidationResult {
  const errors: MessageValidationError[] = []

  // Body is required
  if (!content.body || content.body.trim().length === 0) {
    errors.push({ field: 'body', message: 'Body text is required for interactive messages' })
  }

  if (content.body && content.body.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'body',
      message: 'Body text exceeds maximum length',
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  // Footer validation
  if (content.footer && content.footer.length > WHATSAPP_LIMITS.FOOTER_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'footer',
      message: 'Footer text exceeds maximum length',
      limit: WHATSAPP_LIMITS.FOOTER_TEXT_MAX_LENGTH
    })
  }

  // Header validation
  if (content.header) {
    if (content.header.type === 'text' && content.header.text.length > WHATSAPP_LIMITS.HEADER_TEXT_MAX_LENGTH) {
      errors.push({
        field: 'header.text',
        message: 'Header text exceeds maximum length',
        limit: WHATSAPP_LIMITS.HEADER_TEXT_MAX_LENGTH
      })
    }
  }

  // Buttons validation
  if (!content.buttons || content.buttons.length === 0) {
    errors.push({ field: 'buttons', message: 'At least one button is required' })
  }

  if (content.buttons && content.buttons.length > WHATSAPP_LIMITS.BUTTONS_MAX_COUNT) {
    errors.push({
      field: 'buttons',
      message: 'Too many buttons',
      limit: WHATSAPP_LIMITS.BUTTONS_MAX_COUNT
    })
  }

  // Individual button validation
  content.buttons?.forEach((button, index) => {
    if (!button.id || button.id.trim().length === 0) {
      errors.push({ field: `buttons[${index}].id`, message: 'Button ID is required' })
    }

    if (button.id && button.id.length > WHATSAPP_LIMITS.BUTTON_ID_MAX_LENGTH) {
      errors.push({
        field: `buttons[${index}].id`,
        message: 'Button ID exceeds maximum length',
        limit: WHATSAPP_LIMITS.BUTTON_ID_MAX_LENGTH
      })
    }

    if (!button.title || button.title.trim().length === 0) {
      errors.push({ field: `buttons[${index}].title`, message: 'Button title is required' })
    }

    if (button.title && button.title.length > WHATSAPP_LIMITS.BUTTON_TITLE_MAX_LENGTH) {
      errors.push({
        field: `buttons[${index}].title`,
        message: 'Button title exceeds maximum length',
        limit: WHATSAPP_LIMITS.BUTTON_TITLE_MAX_LENGTH
      })
    }
  })

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== LIST VALIDATOR ====================

export function validateListContent(content: ListContent): ValidationResult {
  const errors: MessageValidationError[] = []

  // Body is required
  if (!content.body || content.body.trim().length === 0) {
    errors.push({ field: 'body', message: 'Body text is required for list messages' })
  }

  if (content.body && content.body.length > WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'body',
      message: 'Body text exceeds maximum length',
      limit: WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH
    })
  }

  // Footer validation
  if (content.footer && content.footer.length > WHATSAPP_LIMITS.FOOTER_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'footer',
      message: 'Footer text exceeds maximum length',
      limit: WHATSAPP_LIMITS.FOOTER_TEXT_MAX_LENGTH
    })
  }

  // Header validation (TEXT ONLY for lists!)
  if (content.header && content.header.length > WHATSAPP_LIMITS.HEADER_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'header',
      message: 'Header text exceeds maximum length',
      limit: WHATSAPP_LIMITS.HEADER_TEXT_MAX_LENGTH
    })
  }

  // Button text validation
  if (!content.buttonText || content.buttonText.trim().length === 0) {
    errors.push({ field: 'buttonText', message: 'Button text is required' })
  }

  if (content.buttonText && content.buttonText.length > WHATSAPP_LIMITS.LIST_BUTTON_TEXT_MAX_LENGTH) {
    errors.push({
      field: 'buttonText',
      message: 'Button text exceeds maximum length',
      limit: WHATSAPP_LIMITS.LIST_BUTTON_TEXT_MAX_LENGTH
    })
  }

  // Sections validation
  if (!content.sections || content.sections.length === 0) {
    errors.push({ field: 'sections', message: 'At least one section is required' })
  }

  if (content.sections && content.sections.length > WHATSAPP_LIMITS.LIST_SECTIONS_MAX_COUNT) {
    errors.push({
      field: 'sections',
      message: 'Too many sections',
      limit: WHATSAPP_LIMITS.LIST_SECTIONS_MAX_COUNT
    })
  }

  // Count total rows across all sections
  const totalRows = content.sections?.reduce((sum, section) => sum + section.rows.length, 0) || 0
  if (totalRows > WHATSAPP_LIMITS.LIST_ROWS_TOTAL_MAX_COUNT) {
    errors.push({
      field: 'sections',
      message: 'Too many rows across all sections',
      limit: WHATSAPP_LIMITS.LIST_ROWS_TOTAL_MAX_COUNT
    })
  }

  // Individual section validation
  content.sections?.forEach((section, sectionIndex) => {
    if (!section.title || section.title.trim().length === 0) {
      errors.push({ field: `sections[${sectionIndex}].title`, message: 'Section title is required' })
    }

    if (section.title && section.title.length > WHATSAPP_LIMITS.LIST_SECTION_TITLE_MAX_LENGTH) {
      errors.push({
        field: `sections[${sectionIndex}].title`,
        message: 'Section title exceeds maximum length',
        limit: WHATSAPP_LIMITS.LIST_SECTION_TITLE_MAX_LENGTH
      })
    }

    if (!section.rows || section.rows.length === 0) {
      errors.push({ field: `sections[${sectionIndex}].rows`, message: 'Section must have at least one row' })
    }

    // Individual row validation
    section.rows?.forEach((row, rowIndex) => {
      if (!row.id || row.id.trim().length === 0) {
        errors.push({ field: `sections[${sectionIndex}].rows[${rowIndex}].id`, message: 'Row ID is required' })
      }

      if (row.id && row.id.length > WHATSAPP_LIMITS.LIST_ROW_ID_MAX_LENGTH) {
        errors.push({
          field: `sections[${sectionIndex}].rows[${rowIndex}].id`,
          message: 'Row ID exceeds maximum length',
          limit: WHATSAPP_LIMITS.LIST_ROW_ID_MAX_LENGTH
        })
      }

      if (!row.title || row.title.trim().length === 0) {
        errors.push({ field: `sections[${sectionIndex}].rows[${rowIndex}].title`, message: 'Row title is required' })
      }

      if (row.title && row.title.length > WHATSAPP_LIMITS.LIST_ROW_TITLE_MAX_LENGTH) {
        errors.push({
          field: `sections[${sectionIndex}].rows[${rowIndex}].title`,
          message: 'Row title exceeds maximum length',
          limit: WHATSAPP_LIMITS.LIST_ROW_TITLE_MAX_LENGTH
        })
      }

      if (row.description && row.description.length > WHATSAPP_LIMITS.LIST_ROW_DESCRIPTION_MAX_LENGTH) {
        errors.push({
          field: `sections[${sectionIndex}].rows[${rowIndex}].description`,
          message: 'Row description exceeds maximum length',
          limit: WHATSAPP_LIMITS.LIST_ROW_DESCRIPTION_MAX_LENGTH
        })
      }
    })
  })

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== CONTACT VALIDATOR ====================

export function validateContactContent(content: ContactContent): ValidationResult {
  const errors: MessageValidationError[] = []

  // Name is required
  if (!content.name || !content.name.formatted_name || content.name.formatted_name.trim().length === 0) {
    errors.push({ field: 'name.formatted_name', message: 'Contact name is required' })
  }

  // At least one contact method should be present
  const hasContactMethod =
    (content.phones && content.phones.length > 0) ||
    (content.emails && content.emails.length > 0) ||
    (content.urls && content.urls.length > 0)

  if (!hasContactMethod) {
    errors.push({ field: 'contact', message: 'At least one phone, email, or URL is required' })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== LOCATION VALIDATOR ====================

export function validateLocationContent(content: LocationContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (typeof content.latitude !== 'number') {
    errors.push({ field: 'latitude', message: 'Latitude is required and must be a number' })
  }

  if (typeof content.longitude !== 'number') {
    errors.push({ field: 'longitude', message: 'Longitude is required and must be a number' })
  }

  if (content.latitude < -90 || content.latitude > 90) {
    errors.push({ field: 'latitude', message: 'Latitude must be between -90 and 90' })
  }

  if (content.longitude < -180 || content.longitude > 180) {
    errors.push({ field: 'longitude', message: 'Longitude must be between -180 and 180' })
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== STICKER VALIDATOR ====================

export function validateStickerContent(content: StickerContent): ValidationResult {
  const errors: MessageValidationError[] = []

  if (!content.url) {
    errors.push({ field: 'url', message: 'Sticker URL is required' })
  }

  // Note: Size and dimension validation should be done during upload
  // as we can't check file properties from URL alone

  return errors.length > 0 ? { valid: false, errors } : { valid: true }
}

// ==================== MAIN VALIDATOR ====================

export function validateMessageContent(type: string, content: MessageContent): ValidationResult {
  switch (type) {
    case 'text':
      return validateTextContent(content as TextContent)
    case 'image':
      return validateImageContent(content as ImageContent)
    case 'video':
      return validateVideoContent(content as VideoContent)
    case 'audio':
      return validateAudioContent(content as AudioContent)
    case 'document':
      return validateDocumentContent(content as DocumentContent)
    case 'buttons':
      return validateButtonsContent(content as ButtonsContent)
    case 'list':
      return validateListContent(content as ListContent)
    case 'contact':
      return validateContactContent(content as ContactContent)
    case 'location':
      return validateLocationContent(content as LocationContent)
    case 'sticker':
      return validateStickerContent(content as StickerContent)
    default:
      return { valid: false, errors: [{ field: 'type', message: `Unknown message type: ${type}` }] }
  }
}
