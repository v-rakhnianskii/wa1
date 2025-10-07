# WhatsApp Message Builder - Technical Specification

## ✅ Full Compliance with Facebook WhatsApp Cloud API

Date: January 2025  
API Version: v23.0  
Documentation: https://developers.facebook.com/docs/whatsapp/cloud-api/messages

---

## �️ Architecture Overview

### Data Model Hierarchy

```
Workspace (Facebook Business Manager)
├── GupshupApp (WhatsApp Business Account)
│   ├── WhatsAppProject (Воронка/Funnel)
│   │   ├── MessageBundle v1 (набор блоков)
│   │   ├── MessageBundle v2 (А/Б тест вариант)
│   │   └── MessageBundle v3 (оптимизированная версия)
```

### Key Concepts

- **MessageBundle** = Человеческое "сообщение" (композиция блоков)
- **Blocks** = Визуальные компоненты (image, text, buttons)
- **Rendered Messages** = Технические WhatsApp API сообщения (on-the-fly)
- **On-the-fly rendering** = Конвертация Bundle → WhatsApp API при отправке

### Why "Bundle"?

1 MessageBundle (UI) → N WhatsApp API messages (runtime)

**Example:**
```typescript
// Bundle в Builder UI:
MessageBundle {
  blocks: [
    { type: 'image', url: '...' },
    { type: 'text', text: 'Привет!' },
    { type: 'buttons', buttons: [...] }
  ]
}

// Рендерится в 2 WhatsApp сообщения:
1. Image message
2. Interactive message (text + buttons)
```

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Flowise ChatFlow                         │
│  ┌────────────────────────────────────────────────────┐     │
│  │ Custom Tool: Send WhatsApp Message                  │     │
│  │ ┌────────────────┐  ┌──────────────────────────┐  │     │
│  │ │ Select Number  │  │ Search & Select Bundle   │  │     │
│  │ │ (GupshupApp)   │  │ (code: "welcome_q1")     │  │     │
│  │ └────────────────┘  └──────────────────────────┘  │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Database Layer                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ WhatsAppProject (Воронка)                            │  │
│  │  - folder: "Sales/Q1-2025"                           │  │
│  │  - tags: ["sales", "promo"]                          │  │
│  │  ├─ MessageBundle v1 (original)                      │  │
│  │  ├─ MessageBundle v2 (A/B test - short text)        │  │
│  │  └─ MessageBundle v3 (A/B test - new image)         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│              On-the-fly Rendering Layer                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ MessageBundle.blocks                                  │  │
│  │  [image, text, buttons]                              │  │
│  │          ↓                                           │  │
│  │ Renderer (gupshup-converter.ts)                      │  │
│  │          ↓                                           │  │
│  │ WhatsApp API Payloads                                │  │
│  │  1. { type: "image", image: {...} }                 │  │
│  │  2. { type: "interactive", interactive: {...} }     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  Gupshup Partner API                         │
│  POST /partner/app/{appId}/v3/message                       │
│  - Sequential sending с 500ms delay                         │
│  - Rate limiting & retry logic                              │
└─────────────────────────────────────────────────────────────┘
                              ↓
                        WhatsApp User
```

---

## �🎯 Quick Start

This builder is **100% compliant** with Facebook WhatsApp Cloud API v23.0.

### ✅ What's Implemented

- **10 message types**: text, image, video, audio, document, buttons, list, contact, location, sticker
- **Full validation**: All WhatsApp API limits enforced
- **Type-safe**: Complete TypeScript definitions
- **Gupshup converter**: Ready-to-use API payload generator
- **Versioning**: А/Б тесты с версионированием bundles
- **Search**: Full-text поиск по названию и содержимому
- **Organization**: 2-уровневая структура папок + теги

---

## 📋 Supported Message Types

| Type | Status | API Endpoint | Max Size | Caption Support |
|------|--------|--------------|----------|-----------------|
| **text** | ✅ Complete | `type: "text"` | 1024 chars | N/A |
| **image** | ✅ Complete | `type: "image"` | 5MB | ✅ Yes |
| **video** | ✅ Complete | `type: "video"` | 16MB | ✅ Yes |
| **audio** | ✅ Complete | `type: "audio"` | 16MB | ❌ **NO** |
| **document** | ✅ Complete | `type: "document"` | 100MB | ✅ Yes |
| **buttons** | ✅ Complete | `type: "interactive"` + `interactive.type: "button"` | N/A | N/A |
| **list** | ✅ Complete | `type: "interactive"` + `interactive.type: "list"` | N/A | N/A |
| **contact** | ✅ Complete | `type: "contacts"` | N/A | N/A |
| **location** | ✅ Complete | `type: "location"` | N/A | N/A |
| **sticker** | ✅ Complete | `type: "sticker"` | 100KB (static), 500KB (animated) | ❌ NO |

---

## 🚨 Critical Differences from Common Assumptions

### 1. **Audio Messages DO NOT Support Captions**
```json
// ❌ WRONG
{ "type": "audio", "audio": { "id": "...", "caption": "Listen to this" } }

// ✅ CORRECT
{ "type": "audio", "audio": { "id": "..." } }
```

### 2. **List Headers are TEXT ONLY**
```json
// ❌ WRONG - Lists cannot have image/video headers
{ "interactive": { "type": "list", "header": { "type": "image" } } }

// ✅ CORRECT - Only text headers for lists
{ "interactive": { "type": "list", "header": { "type": "text", "text": "Choose" } } }
```

### 3. **Buttons CAN Have Media Headers**
```json
// ✅ CORRECT - Buttons support image/video/document headers
{
  "interactive": {
    "type": "button",
    "header": { "type": "image", "image": { "id": "..." } },
    "body": { "text": "..." },
    "action": { "buttons": [...] }
  }
}
```

---

## 📏 Validation Limits

### Interactive Buttons
- **Max buttons**: 3
- **Button title**: max 20 characters
- **Button ID**: max 256 characters
- **Body text**: max 1024 characters
- **Footer text**: max 60 characters
- **Header text**: max 60 characters

### Interactive List
- **Max sections**: 10
- **Max rows (total)**: 10 across all sections
- **Button text**: max 20 characters
- **Section title**: max 24 characters
- **Row title**: max 24 characters
- **Row description**: max 72 characters
- **Row ID**: max 200 characters
- **Header**: TEXT ONLY (max 60 chars)

### Media Sizes
- **Image**: 5MB (JPEG, PNG)
- **Video**: 16MB (MP4, H.264 + AAC)
- **Audio**: 16MB (AAC, MP4, AMR, OGG Opus)
- **Document**: 100MB (PDF, DOC, XLS, PPT, TXT, etc.)
- **Sticker**: 100KB static, 500KB animated (WebP, 512x512px)

---

## 🏗️ Database Schema

### WhatsAppProject Entity
```typescript
@Entity('whatsapp_project')
export class WhatsAppProject {
  @PrimaryGeneratedColumn('uuid')
  id: string
  
  @Column('text')
  gupshupAppId: string  // FK -> GupshupApp.appId
  
  @Column('text')
  workspaceId: string  // FK -> Workspace.id
  
  @Column('text')
  name: string  // "Воронка 34"
  
  @Column('text', { nullable: true })
  parentFolder?: string  // "Sales" - первый уровень
  
  @Column('text')
  folder: string  // "Sales/Q1-2025" - полный путь (макс 2 уровня)
  
  @Column('simple-json', { nullable: true })
  tags?: string[]  // ["sales", "promo", "q1"]
  
  @CreateDateColumn()
  createdDate: Date
}
```

### WhatsAppMessageBundle Entity
```typescript
@Entity('whatsapp_message_bundle')
export class WhatsAppMessageBundle {
  @PrimaryGeneratedColumn('uuid')
  id: string
  
  @Column('text')
  projectId: string  // FK -> WhatsAppProject.id
  
  @Column('text')
  code: string  // "welcome_q1" - уникальный идентификатор
  
  @Column('text')
  name: string  // "Приветствие с квалификацией"
  
  @Column('int', { default: 1 })
  version: number  // Для А/Б тестов (version-per-row approach)
  
  @Column('simple-json')
  blocks: MessageBlock[]  // [image, text, buttons]
  
  @Column('simple-json', { nullable: true })
  tags?: string[]  // ["greeting", "qualification", "step1"]
  
  @Column('tsvector', { 
    generatedType: 'STORED',
    asExpression: `to_tsvector('russian', name || ' ' || blocks::text)` 
  })
  searchVector: any  // Generated для full-text поиска
  
  @Column('text', { nullable: true })
  parentBundleId?: string  // Если импортировано из другого bundle
  
  @Column('boolean', { default: true })
  isActive: boolean  // Активная версия для использования
  
  // === AUDIT (Парето 80/20) ===
  @CreateDateColumn()
  createdDate: Date
  
  @Column('text', { nullable: true })
  createdBy: string  // userId
  
  @UpdateDateColumn()
  updatedDate: Date
  
  @Column('text', { nullable: true })
  updatedBy: string  // userId
  
  @Column('simple-json', { nullable: true })
  changeLog?: Array<{
    date: Date
    userId: string
    action: 'create' | 'update' | 'delete' | 'share'
    changes?: string  // краткое описание
  }>  // Последние 10 изменений
  
  // === ИНДЕКСЫ ===
  @Index(['projectId', 'code', 'version'], { unique: true })
  @Index('idx_search', { synchronize: false })
  // CREATE INDEX idx_search ON whatsapp_message_bundle USING GIN(searchVector);
  @Index('idx_tags', { synchronize: false })
  // CREATE INDEX idx_tags ON whatsapp_message_bundle USING GIN(tags);
}
```

### WhatsAppMessageShare Entity (Multi-workspace Sharing)
```typescript
@Entity('whatsapp_message_share')
export class WhatsAppMessageShare {
  @PrimaryColumn()
  bundleId: string  // FK -> WhatsAppMessageBundle.id
  
  @PrimaryColumn()
  targetWorkspaceId: string  // FK -> Workspace.id
  
  @Column('simple-json')
  permissions: string[]  // ["view", "use", "copy"]
  
  @CreateDateColumn()
  sharedAt: Date
  
  @Column('text')
  sharedBy: string  // userId
  
  @Index(['bundleId', 'targetWorkspaceId'], { unique: true })
}
```

### MessageBlock Structure
```typescript
{
  id: string
  type: 'text' | 'image' | 'video' | 'audio' | 'document' | 'buttons' | 'list' | 'contact' | 'location' | 'sticker'
  content: {
    // Type-specific content
    // See whatsapp-message-types.ts for exact schemas
  }
  order: number
}
```

---

## 🔄 Message Flow

### 1. User Creates Message in Builder
```
User adds blocks → Validate → Save MessageBundle to DB
```

### 2. Versioning & A/B Testing
```
Bundle v1 (original) → Clone → Modify → Bundle v2
ChatFlow A uses v1
ChatFlow B uses v2
Compare conversions → Select winner
```

### 3. Sending to WhatsApp (on-the-fly rendering)
```
1. ChatFlow Custom Tool calls: sendWhatsAppMessage(bundleCode, version)
2. Load MessageBundle from DB
3. Render blocks → WhatsApp API payloads (on-the-fly)
4. Send sequence with 500ms delays
5. Log sent version in ChatMessage.action for analytics
```

### 4. Sequential Sending Example
```
Bundle { blocks: [image, text, buttons] }
  ↓ Render on-the-fly
Message 1: Image → Send → Wait 500ms
Message 2: Interactive (text + buttons) → Send
```

---

## � Usage Examples

### 1. Simple Text Message

```typescript
import { MessageBlock } from './types/whatsapp-message-types'
import { validateMessageContent } from './validators/message-validators'
import { convertMessageToGupshup } from './utils/gupshup-converter'

const message: MessageBlock = {
  id: 'msg-1',
  type: 'text',
  content: {
    text: 'Hello! Visit https://example.com for more info',
    preview_url: true
  },
  order: 1
}

// Validate
const validation = validateMessageContent(message.type, message.content)
if (!validation.valid) {
  console.error(validation.errors)
  return
}

// Convert to Gupshup payload
const payload = convertMessageToGupshup(message, { to: '+1234567890' })

// Send
await sendToGupshup(payload)
```

### 2. Interactive Buttons with Image Header

```typescript
const buttonsMessage: MessageBlock = {
  id: 'msg-2',
  type: 'buttons',
  content: {
    header: {
      type: 'image',
      url: 'https://example.com/product.jpg'
    },
    body: 'Interested in this product?',
    footer: 'Reply quickly!',
    buttons: [
      { id: 'yes', title: 'Yes, tell me more' },
      { id: 'no', title: 'Not interested' },
      { id: 'later', title: 'Maybe later' }
    ]
  },
  order: 1
}
```

### 3. Interactive List Menu

```typescript
const listMessage: MessageBlock = {
  id: 'msg-3',
  type: 'list',
  content: {
    header: 'Choose Service', // TEXT ONLY!
    body: 'What would you like help with?',
    footer: 'Select from menu',
    buttonText: 'View Options',
    sections: [
      {
        title: 'Popular Services',
        rows: [
          { 
            id: 'svc-1', 
            title: 'Technical Support',
            description: '24/7 tech assistance' 
          },
          { 
            id: 'svc-2', 
            title: 'Sales Inquiry',
            description: 'Product information' 
          }
        ]
      },
      {
        title: 'Other',
        rows: [
          { id: 'svc-other', title: 'Something else' }
        ]
      }
    ]
  },
  order: 1
}
```

### 4. Contact Card

```typescript
const contactMessage: MessageBlock = {
  id: 'msg-4',
  type: 'contact',
  content: {
    name: {
      formatted_name: 'John Doe',
      first_name: 'John',
      last_name: 'Doe'
    },
    phones: [
      { 
        phone: '+1234567890', 
        type: 'Mobile',
        wa_id: '1234567890' // Enables "Message" button
      }
    ],
    emails: [
      { email: 'john@example.com', type: 'Work' }
    ],
    org: {
      company: 'Acme Corp',
      title: 'Sales Manager'
    }
  },
  order: 1
}
```

### 5. Location Pin

```typescript
const locationMessage: MessageBlock = {
  id: 'msg-5',
  type: 'location',
  content: {
    latitude: 37.7749,
    longitude: -122.4194,
    name: 'Our Office',
    address: '123 Main St, San Francisco, CA'
  },
  order: 1
}
```

### 6. Creating MessageBundle with Versioning

```typescript
// Создание первой версии
const bundle: WhatsAppMessageBundle = {
  projectId: 'project-uuid',
  code: 'welcome_q1',
  name: 'Приветствие с квалификацией',
  version: 1,
  blocks: [
    { id: '1', type: 'image', content: { url: '...' }, order: 1 },
    { id: '2', type: 'text', content: { text: 'Привет!' }, order: 2 },
    { id: '3', type: 'buttons', content: { ... }, order: 3 }
  ],
  tags: ['greeting', 'qualification'],
  isActive: true
}

// Создание А/Б теста (версия 2)
const bundleV2: WhatsAppMessageBundle = {
  ...bundle,
  id: 'new-uuid',  // Новая запись
  version: 2,
  name: 'Приветствие с квалификацией v2 (короткий текст)',
  blocks: [
    { id: '1', type: 'image', content: { url: '...' }, order: 1 },
    { id: '2', type: 'text', content: { text: 'Привет! Быстрый вопрос' }, order: 2 },
    { id: '3', type: 'buttons', content: { ... }, order: 3 }
  ],
  parentBundleId: bundle.id,  // Связь с оригиналом
  isActive: false  // Неактивная версия для теста
}
```

### 7. Search & Filter Messages

```typescript
// Поиск по тексту
const results = await searchMessages({
  workspaceId: 'xxx',
  query: 'бюджет',  // Full-text поиск
  folder: 'Sales/'  // В папке Sales
})

// Фильтр по тегам
const greetings = await searchMessages({
  workspaceId: 'xxx',
  tags: ['greeting', 'step1']
})

// Комбинированный поиск
const filtered = await searchMessages({
  workspaceId: 'xxx',
  query: 'скидка',
  tags: ['promo'],
  projectId: 'project-uuid'
})
```

### 8. Import/Clone Bundle

```typescript
// Импорт текста из существующего bundle
const cloned = await importFromBundle({
  sourceBundleId: 'bundle-1',
  targetProjectId: 'project-2',
  modifications: {
    name: 'Новая версия для Q2',
    blocks: [
      { order: 1, content: { url: 'new-image.jpg' } }  // Замена картинки
    ]
  }
})

// Результат:
// - Новый bundle в project-2
// - parentBundleId указывает на bundle-1
// - Изменена только картинка, остальное скопировано
```

---

## ✅ Validation

### Validate Before Sending

```typescript
import { validateMessageContent } from './validators/message-validators'

const result = validateMessageContent('buttons', {
  body: 'Choose one',
  buttons: [
    { id: 'a', title: 'Option A' },
    { id: 'b', title: 'Option B' },
    { id: 'c', title: 'Option C' },
    { id: 'd', title: 'Option D' } // ❌ Too many!
  ]
})

if (!result.valid) {
  result.errors.forEach(error => {
    console.log(`${error.field}: ${error.message}`)
    // buttons: Too many buttons (limit: 3)
  })
}
```

### Real-time Validation in UI

```typescript
import { WHATSAPP_LIMITS } from './types/whatsapp-message-types'

function ButtonEditor({ buttons, onChange }) {
  const canAddMore = buttons.length < WHATSAPP_LIMITS.BUTTONS_MAX_COUNT
  
  return (
    <div>
      {buttons.map(btn => (
        <input 
          value={btn.title}
          maxLength={WHATSAPP_LIMITS.BUTTON_TITLE_MAX_LENGTH}
        />
      ))}
      
      {canAddMore && (
        <button onClick={addButton}>Add Button</button>
      )}
      
      {!canAddMore && (
        <p>Maximum {WHATSAPP_LIMITS.BUTTONS_MAX_COUNT} buttons allowed</p>
      )}
    </div>
  )
}
```

### Validation Limits Reference

```typescript
import { WHATSAPP_LIMITS } from './types/whatsapp-message-types'

WHATSAPP_LIMITS.BUTTONS_MAX_COUNT              // 3
WHATSAPP_LIMITS.BUTTON_TITLE_MAX_LENGTH        // 20
WHATSAPP_LIMITS.LIST_ROWS_TOTAL_MAX_COUNT      // 10
WHATSAPP_LIMITS.LIST_SECTIONS_MAX_COUNT        // 10
WHATSAPP_LIMITS.BODY_TEXT_MAX_LENGTH           // 1024
WHATSAPP_LIMITS.FOOTER_TEXT_MAX_LENGTH         // 60
WHATSAPP_LIMITS.HEADER_TEXT_MAX_LENGTH         // 60
```

---

## � Common Errors & Solutions

### 1. "Caption not supported for audio"
```typescript
// ❌ Audio doesn't support captions
{ type: 'audio', content: { url: '...', caption: 'X' } }

// ✅ Remove caption
{ type: 'audio', content: { url: '...' } }
```

### 2. "Too many buttons"
```typescript
// ❌ Max 3 buttons
buttons: [btn1, btn2, btn3, btn4]

// ✅ Limit to 3
buttons: [btn1, btn2, btn3]
```

### 3. "List header must be text"
```typescript
// ❌ Lists don't support image headers
header: { type: 'image', url: '...' }

// ✅ Use text only
header: 'Choose option'
```

### 4. "Button title too long"
```typescript
// ❌ Max 20 chars
{ id: 'x', title: 'This is a very long button title' }

// ✅ Shorten it
{ id: 'x', title: 'Long title' }
```

---

## � Converting to Gupshup API

```typescript
import { convertMessageToGupshup } from './utils/gupshup-converter'

const payload = convertMessageToGupshup(block, {
  to: '+1234567890',
  mediaId: 'uploaded-media-id' // Optional, for uploaded media
})

// Send to Gupshup
await fetch('https://partner.gupshup.io/partner/app/{appId}/v3/message', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${PARTNER_APP_TOKEN}`
  },
  body: JSON.stringify(payload)
})
```

---

## �🔐 Security Considerations

1. **Phone Number Format**: Always include country code with `+`
2. **Media Upload**: Upload media first, get `id`, use `id` instead of `link`
3. **Rate Limiting**: Implement delays between sequential messages (500ms recommended)
4. **Validation**: Always validate before sending to avoid API errors
5. **Error Handling**: Handle 400/401 errors from Gupshup API

---

## 📚 References

- [WhatsApp Cloud API Messages](https://developers.facebook.com/docs/whatsapp/cloud-api/messages)
- [Interactive Reply Buttons](https://developers.facebook.com/docs/whatsapp/cloud-api/messages/interactive-reply-buttons-messages)
- [Interactive List](https://developers.facebook.com/docs/whatsapp/cloud-api/messages/interactive-list-messages)
- [Gupshup Partner API](https://partner-docs.gupshup.io/reference/passthrough-apis)

---

## 🚀 Integration with Flowise

### Custom Tool: Send WhatsApp Message

```typescript
class WhatsAppSendTool extends Tool {
  name = 'send_whatsapp_message'
  description = 'Send WhatsApp message from Message Builder'
  
  inputs = {
    // Dropdown с доступными номерами
    gupshupAppId: {
      type: 'options',
      label: 'WhatsApp Number',
      description: 'Select WhatsApp business number',
      loadMethod: 'getAvailableWhatsAppNumbers',
      placeholder: 'Select number...'
    },
    
    // Поиск и выбор bundle
    bundleCode: {
      type: 'asyncOptions',
      label: 'Message',
      description: 'Search and select message bundle',
      loadMethod: 'searchBundlesForDropdown',
      placeholder: 'Start typing to search...'
    },
    
    // Версия (для А/Б тестов)
    version: {
      type: 'options',
      label: 'Version',
      options: [
        { label: 'Latest Active', value: 'latest' },
        { label: 'Specific Version', value: 'specific' }
      ],
      default: 'latest'
    },
    
    // Переменные для подстановки
    variables: {
      type: 'json',
      label: 'Variables',
      placeholder: '{"name": "{{$vars.userName}}", "budget": "{{$vars.budget}}"}'
    }
  }
  
  async execute(inputs: {
    gupshupAppId: string
    bundleCode: string
    version: string | number
    variables: Record<string, any>
  }) {
    // 1. Load bundle
    const bundle = await db.whatsappMessageBundle.findFirst({
      where: { 
        code: inputs.bundleCode,
        ...(inputs.version === 'latest' 
          ? { isActive: true }
          : { version: inputs.version }
        )
      },
      include: { project: true }
    })
    
    if (!bundle) {
      throw new Error(`Bundle not found: ${inputs.bundleCode}`)
    }
    
    // 2. Get recipient from flow context
    const phone = this.getFlowVariable('subscriber_phone')
    
    // 3. Render blocks on-the-fly
    const messages = []
    for (const block of bundle.blocks) {
      // Validate
      const validation = validateMessageContent(block.type, block.content)
      if (!validation.valid) {
        throw new Error(`Invalid block: ${validation.errors}`)
      }
      
      // Convert to Gupshup payload
      const payload = convertMessageToGupshup(block, {
        to: phone,
        variables: inputs.variables
      })
      messages.push(payload)
    }
    
    // 4. Send sequence
    for (const msg of messages) {
      await gupshupAPI.send(inputs.gupshupAppId, msg)
      await sleep(500) // Delay between messages
    }
    
    // 5. Log for analytics (A/B testing)
    await this.logMessageSent({
      bundleId: bundle.id,
      bundleCode: bundle.code,
      version: bundle.version,
      chatMessageId: this.getChatMessageId()
    })
    
    return {
      success: true,
      bundleCode: inputs.bundleCode,
      version: bundle.version,
      messagesSent: messages.length
    }
  }
  
  // Метод загрузки доступных номеров
  async getAvailableWhatsAppNumbers(workspaceId: string) {
    const apps = await db.gupshupApp.findMany({
      where: { 
        workspaceId,
        status: 'active'
      }
    })
    
    return apps.map(app => ({
      label: `${app.name || app.phone} (${app.phone})`,
      value: app.appId,
      description: app.phone
    }))
  }
  
  // Метод поиска bundles
  async searchBundlesForDropdown(workspaceId: string, query: string) {
    const bundles = await searchMessages({
      workspaceId,
      query,
      isActive: true
    })
    
    return bundles.map(b => ({
      label: `${b.name} (${b.code})`,
      value: b.code,
      description: `v${b.version} • ${b.tags?.join(', ')}`
    }))
  }
}
```

### Handle Interactive Responses

```typescript
// Webhook handler for button/list replies
app.post('/webhook/whatsapp', async (req, res) => {
  const { messages } = req.body.entry[0].changes[0].value
  
  for (const msg of messages) {
    if (msg.type === 'interactive') {
      if (msg.interactive.type === 'button_reply') {
        const buttonId = msg.interactive.button_reply.id
        // Process button click
        await handleButtonClick(msg.from, buttonId)
      }
      
      if (msg.interactive.type === 'list_reply') {
        const rowId = msg.interactive.list_reply.id
        // Process list selection
        await handleListSelection(msg.from, rowId)
      }
    }
  }
  
  res.sendStatus(200)
})
```

---

## 🔍 Search & Organization

### Full-Text Search
```sql
-- PostgreSQL full-text поиск
SELECT * FROM whatsapp_message_bundle
WHERE searchVector @@ plainto_tsquery('russian', 'скидка промо')
  AND isActive = true
ORDER BY ts_rank(searchVector, plainto_tsquery('russian', 'скидка промо')) DESC;
```

### Tag-based Filtering
```sql
-- Поиск по тегам (пересечение)
SELECT * FROM whatsapp_message_bundle
WHERE tags @> '["greeting", "qualification"]'::jsonb
  AND isActive = true;
```

### Folder Navigation
```
Workspace: Facebook BM
├── Sales/                          (parentFolder)
│   ├── Q1-2025/                   (folder: "Sales/Q1-2025")
│   │   ├── Воронка 34
│   │   └── Воронка 35
│   └── Black Friday/              (folder: "Sales/Black Friday")
│       └── Воронка Special
└── Support/                        (parentFolder)
    └── FAQ/                       (folder: "Support/FAQ")
        └── Воронка Help
```

### UI Search Features
- **Real-time search** по названию и содержимому
- **Tag autocomplete** с существующими тегами
- **Folder tree navigation** с drag-and-drop
- **Version selector** для каждого bundle
- **Preview mode** перед отправкой

---

## 📊 A/B Testing Workflow

### 1. Create Test Variants
```typescript
// Original
Bundle v1: "Приветствие" (isActive: true)
  - Блоки: [image1, text1, buttons1]

// Variant A: Короткий текст
Bundle v2: "Приветствие v2" (isActive: false)
  - Блоки: [image1, text2, buttons1]
  - parentBundleId: v1.id

// Variant B: Новая картинка
Bundle v3: "Приветствие v3" (isActive: false)
  - Блоки: [image2, text1, buttons1]
  - parentBundleId: v1.id
```

### 2. Configure ChatFlow
```typescript
// Flow A (50% трафика)
Tool: Send WhatsApp Message
Config: { bundleCode: 'welcome', version: 2 }

// Flow B (50% трафика)
Tool: Send WhatsApp Message
Config: { bundleCode: 'welcome', version: 3 }
```

### 3. Track Results
```typescript
// В ChatMessage логируется версия
ChatMessage {
  action: JSON.stringify({
    bundleCode: 'welcome',
    bundleVersion: 2,
    sentAt: '2025-01-15T10:30:00Z'
  }),
  leadId: 'lead-uuid'
}

// Анализ конверсий
SELECT 
  action->>'bundleVersion' as version,
  COUNT(*) as sent,
  SUM(CASE WHEN lead.converted THEN 1 ELSE 0 END) as conversions,
  AVG(CASE WHEN lead.converted THEN 1 ELSE 0 END) * 100 as conversion_rate
FROM chat_message
JOIN lead ON lead.id = chat_message.leadId
WHERE action->>'bundleCode' = 'welcome'
GROUP BY version;
```

---

## 🔄 Migration from Existing Data

### Current State Analysis
```typescript
// Существующие entities (НЕ требуют изменений):
GupshupApp - уже содержит phone, workspaceId, status
ChatFlow - продолжает работать как есть
ChatMessage - добавим логирование bundle version

// Новые entities (создаём с нуля):
WhatsAppProject - новая таблица
WhatsAppMessageBundle - новая таблица
```

### Migration Strategy
```sql
-- Шаг 1: Создать новые таблицы
CREATE TABLE whatsapp_project (...);
CREATE TABLE whatsapp_message_bundle (...);

-- Шаг 2: НЕ НУЖНА миграция старых данных
-- Причина: в ChatFlow.flowData сейчас нет WhatsApp сообщений
-- Проверено: flowData содержит только nodes/edges структуру Canvas

-- Шаг 3: Начать использовать в новых flows
-- Старые flows продолжат работать без изменений
-- Новые flows будут использовать MessageBundle approach

-- Шаг 4 (опционально): Постепенная миграция
-- Если нужно перенести старые flow на новую архитектуру:
-- 1. Создать bundles вручную через Builder UI
-- 2. Обновить ChatFlow nodes на использование bundleCode
-- 3. Протестировать новую конфигурацию
-- 4. Деплой обновлённого flow
```

### Backward Compatibility
- Существующие ChatFlow работают без изменений
- GupshupApp остаётся единым источником для номеров
- Custom Tools создаются новые, старые не затрагиваются
- Плавный переход без downtime

---

## 🔐 Permissions & Access Control

### Permission-based System (Enterprise RBAC)

Используется существующая система ролей Flowise Enterprise:

```typescript
// packages/server/src/enterprise/database/entities/role.entity.ts
export class Role {
  id: string
  name: string
  permissions: string[]  // Массив строк-permissions
  workspaceId: string
}

// Новые permissions для WhatsApp Builder:
const WHATSAPP_PERMISSIONS = [
  'whatsapp:view',     // Просмотр bundles
  'whatsapp:create',   // Создание bundles
  'whatsapp:update',   // Редактирование bundles
  'whatsapp:delete',   // Удаление bundles
  'whatsapp:share'     // Sharing между workspaces
]
```

### Permission Check Middleware

```typescript
// packages/server/src/enterprise/rbac/PermissionCheck.ts
import { checkPermission } from '../rbac/PermissionCheck'

// Пример использования в API endpoint:
app.post('/api/v1/whatsapp-bundles', 
  checkPermission('whatsapp:create'),
  async (req, res) => {
    // Создание bundle
  }
)

app.delete('/api/v1/whatsapp-bundles/:id',
  checkPermission('whatsapp:delete'),
  async (req, res) => {
    // Удаление bundle
  }
)

app.post('/api/v1/whatsapp-bundles/:id/share',
  checkPermission('whatsapp:share'),
  async (req, res) => {
    // Sharing с другим workspace
  }
)
```

### Role Configuration Examples

```typescript
// Admin Role (полный доступ)
{
  name: 'WhatsApp Admin',
  permissions: [
    'whatsapp:view',
    'whatsapp:create',
    'whatsapp:update',
    'whatsapp:delete',
    'whatsapp:share'
  ]
}

// Editor Role (редактирование без sharing)
{
  name: 'WhatsApp Editor',
  permissions: [
    'whatsapp:view',
    'whatsapp:create',
    'whatsapp:update'
  ]
}

// Viewer Role (только просмотр)
{
  name: 'WhatsApp Viewer',
  permissions: ['whatsapp:view']
}
```

---

## 🔄 Multi-workspace Sharing

### Sharing Architecture

**Isolation Strategy:** Вариант B (sharing между workspaces внутри Organization)

```typescript
// Каждый bundle принадлежит одному workspace (owner)
// Но может быть расшарен в другие workspaces

WhatsAppMessageBundle {
  workspaceId: 'workspace-1'  // Owner workspace
}

// Sharing через отдельную таблицу
WhatsAppMessageShare {
  bundleId: 'bundle-123',
  targetWorkspaceId: 'workspace-2',
  permissions: ['view', 'use'],  // НЕ может 'copy' или 'edit'
  sharedBy: 'user-456'
}
```

### Sharing Permissions

```typescript
type SharePermission = 
  | 'view'   // Просмотр bundle в UI
  | 'use'    // Использование в ChatFlow (read-only)
  | 'copy'   // Копирование в свой workspace
  | 'edit'   // Редактирование (только для owner workspace)
```

### Sharing API Endpoints

```typescript
// Share bundle с другим workspace
POST /api/v1/whatsapp-bundles/:bundleId/share
{
  targetWorkspaceId: 'workspace-2',
  permissions: ['view', 'use', 'copy']
}

// Получить список расшаренных bundles
GET /api/v1/whatsapp-bundles/shared
Response: [
  {
    bundle: { /* bundle data */ },
    sharedFrom: 'workspace-1',
    permissions: ['view', 'use'],
    sharedAt: '2025-01-15T10:00:00Z'
  }
]

// Revoke sharing
DELETE /api/v1/whatsapp-bundles/:bundleId/share/:workspaceId
```

### Sharing Validation Logic

```typescript
// Проверка прав перед использованием bundle
async function canUseBundle(bundleId: string, workspaceId: string): Promise<boolean> {
  const bundle = await db.whatsappMessageBundle.findOne({ 
    where: { id: bundleId } 
  })
  
  // Случай 1: Owner workspace - полный доступ
  if (bundle.workspaceId === workspaceId) {
    return true
  }
  
  // Случай 2: Расшаренный bundle с permission 'use'
  const share = await db.whatsappMessageShare.findOne({
    where: { 
      bundleId,
      targetWorkspaceId: workspaceId
    }
  })
  
  return share && share.permissions.includes('use')
}
```

### Sharing UI Workflow

```typescript
// 1. В Builder UI кнопка "Share"
<Button onClick={() => openShareModal(bundle.id)}>
  Share Bundle
</Button>

// 2. Modal с выбором workspaces
<ShareModal>
  <WorkspaceSelector 
    organizationId={currentOrg.id}
    exclude={[currentWorkspaceId]}
  />
  <PermissionCheckboxes
    options={['view', 'use', 'copy']}
  />
  <Button>Share</Button>
</ShareModal>

// 3. После sharing - badge "Shared" на bundle
<BundleCard>
  <Badge>Shared with 2 workspaces</Badge>
</BundleCard>
```

---

## 📝 Audit Log (Парето 80/20)

### Minimal Audit (встроен в bundle)

**Философия:** 20% усилий = 80% пользы

```typescript
// В самой таблице WhatsAppMessageBundle:
changeLog?: Array<{
  date: Date
  userId: string
  action: 'create' | 'update' | 'delete' | 'share'
  changes?: string
}>
```

### Automatic Logging

```typescript
// При любом изменении bundle автоматически обновляем changeLog
async function updateBundle(bundleId: string, updates: Partial<Bundle>, userId: string) {
  const bundle = await db.whatsappMessageBundle.findOne({ 
    where: { id: bundleId } 
  })
  
  // Добавляем запись в changeLog (макс 10 последних)
  const newLog = {
    date: new Date(),
    userId,
    action: 'update',
    changes: `Updated: ${Object.keys(updates).join(', ')}`
  }
  
  const updatedChangeLog = [
    newLog,
    ...(bundle.changeLog || [])
  ].slice(0, 10)  // Только последние 10
  
  await db.whatsappMessageBundle.update(bundleId, {
    ...updates,
    updatedBy: userId,
    updatedDate: new Date(),
    changeLog: updatedChangeLog
  })
}
```

### Audit UI Display

```typescript
// В Builder UI - вкладка "History"
<BundleHistory bundle={bundle}>
  {bundle.changeLog?.map(log => (
    <HistoryItem key={log.date.toString()}>
      <Avatar userId={log.userId} />
      <span>{log.action}</span>
      <span>{formatDate(log.date)}</span>
      {log.changes && <span>{log.changes}</span>}
    </HistoryItem>
  ))}
</BundleHistory>

// Показываем:
// - Кто создал (createdBy, createdDate)
// - Кто последний редактировал (updatedBy, updatedDate)
// - Последние 10 изменений (changeLog)
```

### What's NOT Included (by design)

❌ Полная история всех версий с diff  
❌ Отдельная таблица audit log  
❌ Snapshot каждого изменения  
❌ Rollback на предыдущую версию

**Почему:** Это усложнение 80% на 20% пользы. Для MVP достаточно знать:
- Кто создал
- Кто последний менял
- Последние 10 действий

**Если нужен полный аудит:** создать отдельную таблицу `WhatsAppAuditLog` позже.

---

## 📊 Metrics & Analytics

### Bundle Usage Tracking

**Где хранятся метрики:** В существующей таблице `ChatMessage`

```typescript
// packages/server/src/database/entities/ChatMessage.ts
export class ChatMessage {
  @Column({ type: 'text', nullable: true })
  action?: string  // Сюда пишем: bundleCode + version
  
  @Column({ type: 'simple-json', nullable: true })
  agentReasoning?: IAgentReasoning  // Metadata отправки
}

// При отправке через Custom Tool:
await chatMessageRepository.save({
  chatflowid: flowId,
  role: 'apiMessage',
  content: 'WhatsApp message sent',
  action: JSON.stringify({
    type: 'whatsapp_bundle',
    bundleCode: 'welcome_q1',
    bundleVersion: 2,
    bundleId: 'uuid',
    gupshupAppId: 'app-123'
  }),
  agentReasoning: {
    sentAt: new Date(),
    blocksCount: 3,
    messagesCount: 2  // 2 WhatsApp API messages
  },
  leadId: currentLeadId
})
```

### Analytics Queries

```sql
-- 1. Популярность bundles
SELECT 
  action->>'bundleCode' as bundle_code,
  action->>'bundleVersion' as version,
  COUNT(*) as total_sent,
  COUNT(DISTINCT "leadId") as unique_recipients
FROM chat_message
WHERE action->>'type' = 'whatsapp_bundle'
  AND "createdDate" >= NOW() - INTERVAL '30 days'
GROUP BY bundle_code, version
ORDER BY total_sent DESC;

-- 2. Конверсия по версиям (A/B тест)
SELECT 
  action->>'bundleCode' as bundle_code,
  action->>'bundleVersion' as version,
  COUNT(*) as sent,
  SUM(CASE WHEN lead.status = 'converted' THEN 1 ELSE 0 END) as conversions,
  ROUND(AVG(CASE WHEN lead.status = 'converted' THEN 1 ELSE 0 END) * 100, 2) as conversion_rate
FROM chat_message
LEFT JOIN lead ON lead.id = chat_message."leadId"
WHERE action->>'bundleCode' = 'welcome_q1'
GROUP BY bundle_code, version
ORDER BY conversion_rate DESC;

-- 3. Timeline использования
SELECT 
  DATE(cm."createdDate") as date,
  action->>'bundleCode' as bundle_code,
  COUNT(*) as messages_sent
FROM chat_message cm
WHERE action->>'type' = 'whatsapp_bundle'
  AND cm."createdDate" >= NOW() - INTERVAL '7 days'
GROUP BY date, bundle_code
ORDER BY date DESC;
```

### Analytics Dashboard (Future)

```typescript
// UI компонент для аналитики (не MVP, но design ready)
<BundleAnalytics bundleCode="welcome_q1">
  <MetricCard title="Total Sent" value={1234} />
  <MetricCard title="Unique Recipients" value={890} />
  <MetricCard title="Avg Conversion" value="23.5%" />
  
  <VersionComparison>
    <VersionRow version={1} sent={500} conversions={100} rate="20%" />
    <VersionRow version={2} sent={734} conversions={195} rate="26.6%" winner />
  </VersionComparison>
  
  <TimelineChart data={timelineData} />
</BundleAnalytics>
```

**Вывод:** Метрики уже есть через ChatMessage, НЕ создаём дополнительные таблицы!

---

## 🎯 Implementation Roadmap

### Phase 1: Database & Backend (Week 1-2)
- ✅ Create TypeScript types (whatsapp-message-types.ts) - **DONE**
- ✅ Create validators (message-validators.ts) - **DONE**
- ✅ Create Gupshup converter (gupshup-converter.ts) - **DONE**
- ⏳ Create database migrations
  - WhatsAppProject entity
  - WhatsAppMessageBundle entity
  - WhatsAppMessageShare entity
- ⏳ Create backend API endpoints
  - CRUD для Projects
  - CRUD для Bundles
  - Search & filtering
  - Sharing management
- ⏳ Integrate with RBAC
  - Add whatsapp:* permissions
  - Permission checks middleware

### Phase 2: UI Builder (Week 3-4)
- ⏳ Project management UI
  - Folder tree navigation
  - Tag management
- ⏳ Bundle editor
  - Drag-and-drop blocks
  - Live preview
  - Validation feedback
- ⏳ Version management
  - Version history
  - A/B test creation
- ⏳ Search & filtering
  - Full-text search
  - Tag filters
  - Folder filters

### Phase 3: Flowise Integration (Week 5)
- ⏳ Custom Tool: "Send WhatsApp Message"
  - Phone number dropdown
  - Bundle search & select
  - Variable substitution
- ⏳ Testing & debugging
  - Unit tests
  - Integration tests
  - E2E scenarios

### Phase 4: Analytics & Optimization (Week 6)
- ⏳ Analytics dashboard
  - Bundle usage stats
  - A/B test results
  - Conversion tracking
- ⏳ Performance optimization
  - Database indexes
  - Query optimization
  - Caching strategy

### Phase 5: Documentation & Training (Week 7)
- ⏳ User documentation
- ⏳ API documentation
- ⏳ Video tutorials
- ⏳ Migration guide

---

## 📋 Key Architecture Decisions

### ✅ РЕШЕНИЯ ПРИНЯТЫ:

#### 1. **Изоляция сообщений: Вариант B**
- **Решение:** Sharing между workspaces внутри Organization
- **Обоснование:** Гибкость + безопасность. Каждый workspace изолирован по умолчанию, но админ может расшарить bundles
- **Реализация:** Отдельная таблица `WhatsAppMessageShare` с granular permissions

#### 2. **Права доступа: Permission-based через RBAC**
- **Решение:** Использовать существующую систему Flowise Enterprise RBAC
- **Обоснование:** Консистентность с остальной системой, проверенная архитектура
- **Permissions:** `whatsapp:view`, `whatsapp:create`, `whatsapp:update`, `whatsapp:delete`, `whatsapp:share`

#### 3. **Sharing Architecture: Отдельная таблица (Вариант A)**
- **Решение:** `WhatsAppMessageShare` entity с composite key
- **Обоснование:** Гибкость в permissions, легко добавлять/удалять sharing, простые запросы
- **Альтернатива отклонена:** Массив workspace IDs в bundle (негибко для permissions)

#### 4. **Аудит изменений: Парето 80/20**
- **Решение:** Минимальный audit встроен в `WhatsAppMessageBundle`
- **Реализация:** `changeLog` массив (последние 10 записей), `createdBy/updatedBy`, timestamps
- **Обоснование:** 20% усилий = 80% пользы. Для MVP достаточно
- **Future:** При необходимости создать отдельную таблицу `WhatsAppAuditLog`

#### 5. **Импорт/Экспорт: Отложен**
- **Решение:** НЕ включать в MVP
- **Обоснование:** Low priority, можно добавить позже без breaking changes
- **Placeholder:** `parentBundleId` поле готово для future import tracking

#### 6. **Метрики использования: Через ChatMessage**
- **Решение:** Логировать bundle usage в существующей таблице `ChatMessage`
- **Обоснование:** Таблица уже используется, не создаём дубликаты, консистентность с Flowise
- **Реализация:** `action` field содержит `bundleCode + version`, `agentReasoning` содержит metadata

#### 7. **Хранение: НЕ CustomTemplate**
- **Решение:** Новые таблицы `WhatsAppProject` + `WhatsAppMessageBundle`
- **Обоснование:** CustomTemplate для flow templates, не для messages. Разные use cases
- **Confirmed:** После анализа кода CustomTemplate - концептуально другая сущность

#### 8. **Связь Project ↔ ChatFlow: Библиотека (не 1:1)**
- **Решение:** Один Project = библиотека bundles для N ChatFlows
- **Обоснование:** Гибкость, переиспользование, central management
- **Реализация:** ChatFlow Custom Tool ссылается на `bundleCode`, не привязан к Project напрямую

#### 9. **Версионирование: Version-per-row**
- **Решение:** Отдельная DB запись для каждой версии
- **Обоснование:** Простота запросов, immutability, легко rollback
- **Альтернатива отклонена:** JSONB history (сложные queries, нет foreign keys)

#### 10. **Рендеринг: On-the-fly**
- **Решение:** Конвертация Bundle → WhatsApp API messages при отправке
- **Обоснование:** Гибкость A/B тестов, no data migration, актуальность
- **Trade-off:** Чуть медленнее vs pre-render, но выигрыш в flexibility

---

## 🔒 Security Considerations

### Data Isolation
- Bundles строго изолированы по `workspaceId`
- Sharing требует explicit permission
- Все queries фильтруются по `workspaceId` OR `sharedWithWorkspace`

### Permission Validation
```typescript
// Каждый API endpoint проверяет права
async function validateBundleAccess(
  bundleId: string, 
  userId: string, 
  requiredPermission: string
): Promise<boolean> {
  const user = await getUser(userId)
  const role = await getRole(user.roleId)
  
  // Проверка 1: Есть ли permission у роли
  if (!role.permissions.includes(requiredPermission)) {
    return false
  }
  
  // Проверка 2: Доступ к bundle (owner или shared)
  const bundle = await getBundle(bundleId)
  if (bundle.workspaceId === user.workspaceId) {
    return true
  }
  
  const share = await getShare(bundleId, user.workspaceId)
  return share && share.permissions.includes(requiredPermission.split(':')[1])
}
```

### Input Validation
- Все blocks валидируются через `message-validators.ts`
- WhatsApp API limits enforced на уровне validator
- XSS protection для text content
- URL validation для media links

### Rate Limiting
```typescript
// API endpoints с rate limit
app.use('/api/v1/whatsapp-bundles', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // 100 requests per window
}))
```

---

## 🧪 Testing Strategy

### Unit Tests
```typescript
// validators
describe('validateMessageContent', () => {
  it('should reject audio with caption', () => {
    const result = validateMessageContent('audio', {
      link: 'https://...',
      caption: 'Invalid'
    })
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Audio messages do not support captions')
  })
})

// converters
describe('convertMessageToGupshup', () => {
  it('should convert buttons block correctly', () => {
    const result = convertMessageToGupshup(buttonsBlock, phone)
    expect(result.type).toBe('interactive')
    expect(result.interactive.type).toBe('button')
  })
})
```

### Integration Tests
```typescript
// API endpoints
describe('POST /api/v1/whatsapp-bundles', () => {
  it('should create bundle with valid data', async () => {
    const response = await request(app)
      .post('/api/v1/whatsapp-bundles')
      .set('Authorization', `Bearer ${token}`)
      .send(validBundleData)
    
    expect(response.status).toBe(201)
    expect(response.body.id).toBeDefined()
  })
  
  it('should reject without whatsapp:create permission', async () => {
    const response = await request(app)
      .post('/api/v1/whatsapp-bundles')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send(validBundleData)
    
    expect(response.status).toBe(403)
  })
})
```

### E2E Tests
```typescript
// Flowise Custom Tool
describe('Send WhatsApp Message Tool', () => {
  it('should send bundle via ChatFlow', async () => {
    // 1. Create test bundle
    const bundle = await createTestBundle()
    
    // 2. Run ChatFlow with tool
    const result = await executeChatFlow(flowId, {
      bundleCode: bundle.code,
      phone: testPhone
    })
    
    // 3. Verify messages sent
    expect(result.messagesSent).toBe(2)
    
    // 4. Check ChatMessage log
    const log = await getChatMessage(result.logId)
    expect(log.action).toContain(bundle.code)
  })
})
```

---

## 📚 References

### Facebook Documentation
- [WhatsApp Cloud API v23.0](https://developers.facebook.com/docs/whatsapp/cloud-api/messages)
- [Interactive Messages](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/send-messages#interactive-messages)
- [Media Messages](https://developers.facebook.com/docs/whatsapp/cloud-api/reference/media)

### Gupshup Documentation
- [Partner API](https://www.gupshup.io/developer/docs/partner-api)
- [WhatsApp Business API](https://www.gupshup.io/developer/docs/bot-platform/guide/whatsapp-api-documentation)

### Internal Documentation
- `docs/tech-docs/Gupshup/` - Gupshup integration guide
- `packages/server/src/enterprise/rbac/` - RBAC implementation
- `packages/server/src/database/entities/` - Database entities

---

**Document Version:** 2.0  
**Last Updated:** October 7, 2025  
**Status:** Architecture Finalized, Ready for Implementation


