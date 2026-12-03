# Crumb & Hearth — PostgreSQL & Prisma Database Design

This schema models all entities across the Public Storefront, Customer Account, Staff/Kitchen, and Admin panels, with first-class **multi-location support** and **transactional payment/inventory integrity**.

> **Money Precision Rule:** Store monetary values in **minor currency units** (`Int`, e.g., cents/paise) or `Decimal(10, 2)` consistently. The Prisma model below uses `Int` (`amountMinor`, e.g., `2300` = `$23.00` or `₹23.00`) to prevent floating-point rounding bugs and match Razorpay's integer minor-unit API.

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o| CustomerProfile : has
    User ||--o| StaffProfile : has
    User ||--o{ Session : owns
    CustomerProfile ||--o{ CustomerAddress : saves
    BakeryLocation ||--o{ StaffProfile : assigns
    BakeryLocation ||--o{ LocationProduct : stocks
    BakeryLocation ||--o{ DeliveryZone : serves
    BakeryLocation ||--o{ FulfillmentSlot : schedules
    Category ||--o{ Product : groups
    Product ||--o{ LocationProduct : configured_at
    LocationProduct ||--o{ StockMovement : logs
    CustomerProfile ||--o{ Order : places
    BakeryLocation ||--o{ Order : fulfills
    Promotion ||--o{ Order : discounts
    Order ||--|{ OrderItem : contains
    Order ||--o{ OrderStatusHistory : tracks
    Order ||--o{ Payment : settles
    Payment ||--o{ Refund : refunds
```

---

## 2. Core Enums

```prisma
enum UserRole {
  CUSTOMER
  ADMIN
  KITCHEN_MANAGER
  HEAD_BAKER
  PICKUP_COORDINATOR
  DELIVERY_DISPATCHER
}

enum AvailabilityStatus {
  IN_STOCK
  LOW_STOCK
  SOLD_OUT
  PRE_ORDER
}

enum FulfillmentType {
  PICKUP
  DELIVERY
}

enum OrderStatus {
  NEW
  ACCEPTED
  PREPARING
  READY
  OUT_FOR_DELIVERY
  COMPLETED
  CANCELLED
}

enum PaymentStatus {
  PENDING
  AUTHORIZED
  CAPTURED
  FAILED
  PARTIALLY_REFUNDED
  REFUNDED
}

enum StockMovementType {
  RESTOCK
  ORDER_DEDUCTION
  ORDER_RESTORE
  SPOILAGE
  MANUAL_ADJUSTMENT
}

enum DiscountType {
  PERCENTAGE
  FIXED_AMOUNT
  FREE_DELIVERY
}
```

---

## 3. Relational Schema (Prisma Format)

### 3.1 Identity, Auth & Roles
```prisma
model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  fullName     String
  phone        String?
  role         UserRole  @default(CUSTOMER)
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  customerProfile CustomerProfile?
  staffProfile    StaffProfile?
  sessions        Session[]
  passwordResets  PasswordResetToken[]

  @@index([role])
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  tokenHash String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId, expiresAt])
}

model PasswordResetToken {
  id        String    @id @default(cuid())
  userId    String
  tokenHash String    @unique
  expiresAt DateTime
  usedAt    DateTime?
  createdAt DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### 3.2 Customer Profiles, Addresses & Preferences
```prisma
model CustomerProfile {
  id                     String   @id @default(cuid())
  userId                 String   @unique
  preferredLocationId    String?
  dietaryNotes           String?
  defaultFulfillment     FulfillmentType @default(PICKUP)
  notifyOrderUpdates     Boolean  @default(true)
  notifyPromotions       Boolean  @default(true)
  notifyWeeklyMenu       Boolean  @default(false)
  createdAt              DateTime @default(now())
  updatedAt              DateTime @updatedAt

  user              User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  preferredLocation BakeryLocation? @relation(fields: [preferredLocationId], references: [id])
  addresses         CustomerAddress[]
  orders            Order[]
}

model CustomerAddress {
  id           String  @id @default(cuid())
  customerId   String
  label        String  // e.g., "Home", "Studio"
  recipient    String
  phone        String
  streetLine1  String
  streetLine2  String?
  city         String
  state        String
  postalCode   String
  instructions String?
  isDefault    Boolean @default(false)

  customer CustomerProfile @relation(fields: [customerId], references: [id], onDelete: Cascade)
  @@index([customerId])
}
```

### 3.3 Multi-Location, Staff, Delivery Zones & Slots
```prisma
model BakeryLocation {
  id              String   @id @default(cuid())
  slug            String   @unique
  name            String
  address         String
  city            String
  state           String
  postalCode      String
  phone           String
  email           String
  openingHours    Json     // structured daily open/close times
  isActive        Boolean  @default(true)
  acceptsPickup   Boolean  @default(true)
  acceptsDelivery Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  staffMembers     StaffProfile[]
  locationProducts LocationProduct[]
  deliveryZones    DeliveryZone[]
  slots            FulfillmentSlot[]
  orders           Order[]
  preferredBy      CustomerProfile[]
}

model StaffProfile {
  id         String   @id @default(cuid())
  userId     String   @unique
  locationId String
  employeeId String   @unique
  shiftLabel String?
  isOnDuty   Boolean  @default(true)

  user     User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  location BakeryLocation @relation(fields: [locationId], references: [id])
  @@index([locationId])
}

model DeliveryZone {
  id                    String  @id @default(cuid())
  locationId            String
  name                  String  // e.g., "West Village / SoHo Core"
  postalCodes           String[]
  deliveryFeeMinor      Int
  freeThresholdMinor    Int?
  minOrderMinor         Int     @default(0)
  estimatedMinutes      Int     @default(45)
  isActive              Boolean @default(true)

  location BakeryLocation @relation(fields: [locationId], references: [id], onDelete: Cascade)
  @@index([locationId, isActive])
}

model FulfillmentSlot {
  id              String          @id @default(cuid())
  locationId      String
  fulfillmentType FulfillmentType
  label           String          // e.g., "09:00 AM - 10:00 AM"
  startHour       Int
  endHour         Int
  maxOrders       Int             @default(20)
  isActive        Boolean         @default(true)

  location BakeryLocation @relation(fields: [locationId], references: [id], onDelete: Cascade)
  orders   Order[]
  @@index([locationId, fulfillmentType, isActive])
}
```

### 3.4 Catalog, Per-Location Inventory & Stock History
```prisma
model Category {
  id          String    @id @default(cuid())
  slug        String    @unique
  name        String
  description String?
  sortOrder   Int       @default(0)
  isActive    Boolean   @default(true)
  products    Product[]
}

model Product {
  id               String   @id @default(cuid())
  slug             String   @unique
  sku              String   @unique
  name             String
  subtitle         String?
  description      String
  categoryId       String
  basePriceMinor   Int
  imageUrl         String
  allergens        String[]
  isFeatured       Boolean  @default(false)
  isBestseller     Boolean  @default(false)
  isActive         Boolean  @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  category         Category          @relation(fields: [categoryId], references: [id])
  locationProducts LocationProduct[]
  orderItems       OrderItem[]

  @@index([categoryId, isActive])
}

model LocationProduct {
  id                String             @id @default(cuid())
  locationId        String
  productId         String
  priceOverrideMinor Int?
  stockQuantity     Int                @default(0)
  lowStockThreshold Int                @default(5)
  availability      AvailabilityStatus @default(IN_STOCK)
  isEnabled         Boolean            @default(true)
  updatedAt         DateTime           @updatedAt

  location  BakeryLocation  @relation(fields: [locationId], references: [id], onDelete: Cascade)
  product   Product         @relation(fields: [productId], references: [id], onDelete: Cascade)
  movements StockMovement[]

  @@unique([locationId, productId])
  @@index([locationId, availability])
}

model StockMovement {
  id                String            @id @default(cuid())
  locationProductId String
  type              StockMovementType
  quantityDelta     Int
  previousStock     Int
  newStock          Int
  reason            String?
  actorUserId       String?
  referenceOrderId  String?
  createdAt         DateTime          @default(now())

  locationProduct LocationProduct @relation(fields: [locationProductId], references: [id], onDelete: Cascade)
  @@index([locationProductId, createdAt])
}
```

### 3.5 Orders, Status History, Payments & Refunds
```prisma
model Order {
  id                   String          @id @default(cuid())
  orderNumber          String          @unique // e.g., CH-1049
  customerId           String?
  locationId           String
  slotId               String?
  promotionId          String?
  fulfillmentType      FulfillmentType
  status               OrderStatus     @default(NEW)
  paymentStatus        PaymentStatus   @default(PENDING)

  customerName         String
  customerEmail        String
  customerPhone        String
  deliveryAddressSnap  Json?           // immutable snapshot at order time
  pickupCode           String?
  specialInstructions  String?
  estimatedReadyLabel  String?

  subtotalMinor        Int
  discountMinor        Int             @default(0)
  deliveryFeeMinor     Int             @default(0)
  taxMinor             Int             @default(0)
  totalMinor           Int

  assignedBakerId      String?
  assignedDriverName   String?
  createdAt            DateTime        @default(now())
  updatedAt            DateTime        @updatedAt

  customer      CustomerProfile?     @relation(fields: [customerId], references: [id])
  location      BakeryLocation       @relation(fields: [locationId], references: [id])
  slot          FulfillmentSlot?     @relation(fields: [slotId], references: [id])
  promotion     Promotion?           @relation(fields: [promotionId], references: [id])
  items         OrderItem[]
  statusHistory OrderStatusHistory[]
  payments      Payment[]

  @@index([locationId, status, createdAt])
  @@index([customerId, createdAt])
  @@index([orderNumber])
}

model OrderItem {
  id              String  @id @default(cuid())
  orderId         String
  productId       String
  productNameSnap String
  unitPriceMinor  Int
  quantity        Int
  lineTotalMinor  Int
  notes           String?

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])

  @@index([orderId])
}

model OrderStatusHistory {
  id          String      @id @default(cuid())
  orderId     String
  fromStatus  OrderStatus?
  toStatus    OrderStatus
  actorUserId String?
  actorRole   UserRole?
  note        String?
  createdAt   DateTime    @default(now())

  order Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  @@index([orderId, createdAt])
}

model Payment {
  id                String        @id @default(cuid())
  orderId           String
  provider          String        @default("RAZORPAY")
  currency          String        // e.g., "INR" or "USD" (pending confirmation)
  amountMinor       Int
  status            PaymentStatus @default(PENDING)
  razorpayOrderId   String?       @unique
  razorpayPaymentId String?       @unique
  razorpaySignature String?
  idempotencyKey    String        @unique
  rawPayload        Json?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt

  order   Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  refunds Refund[]

  @@index([orderId])
}

model Refund {
  id               String   @id @default(cuid())
  paymentId        String
  razorpayRefundId String?  @unique
  amountMinor      Int
  reason           String
  status           String   // PENDING | PROCESSED | FAILED
  initiatedById    String?
  createdAt        DateTime @default(now())

  payment Payment @relation(fields: [paymentId], references: [id], onDelete: Cascade)
}

model WebhookEvent {
  id          String   @id @default(cuid())
  provider    String   @default("RAZORPAY")
  eventId     String   @unique
  eventType   String
  payload     Json
  processedAt DateTime @default(now())
}
```

### 3.6 Promotions, CMS, Inquiries, Newsletter & Settings
```prisma
model Promotion {
  id              String       @id @default(cuid())
  code            String       @unique
  title           String
  description     String?
  discountType    DiscountType
  discountValue   Int          // percentage (e.g. 15) or minor currency units
  minOrderMinor   Int          @default(0)
  maxDiscountMinor Int?
  usageLimit      Int?
  usageCount      Int          @default(0)
  locationId      String?      // null = valid at all locations
  startsAt        DateTime
  endsAt          DateTime
  isActive        Boolean      @default(true)

  orders Order[]
  @@index([code, isActive])
}

model CmsBanner {
  id        String  @id @default(cuid())
  placement String  // e.g., "HOME_HERO", "ANNOUNCEMENT"
  title     String
  subtitle  String?
  ctaLabel  String?
  ctaHref   String?
  imageUrl  String?
  isActive  Boolean @default(true)
  sortOrder Int     @default(0)
}

model CmsPageBlock {
  id        String   @id @default(cuid())
  pageSlug  String
  blockKey  String
  title     String
  body      String
  mediaUrl  String?
  updatedAt DateTime @updatedAt

  @@unique([pageSlug, blockKey])
}

model Testimonial {
  id         String  @id @default(cuid())
  authorName String
  authorRole String?
  quote      String
  rating     Int     @default(5)
  isPublished Boolean @default(true)
  sortOrder  Int     @default(0)
}

model FaqItem {
  id          String  @id @default(cuid())
  category    String?
  question    String
  answer      String
  isPublished Boolean @default(true)
  sortOrder   Int     @default(0)
}

model ContactInquiry {
  id         String   @id @default(cuid())
  name       String
  email      String
  phone      String?
  subject    String
  message    String
  locationId String?
  status     String   @default("NEW") // NEW | IN_PROGRESS | RESOLVED
  createdAt  DateTime @default(now())
}

model NewsletterSubscriber {
  id           String   @id @default(cuid())
  email        String   @unique
  isSubscribed Boolean  @default(true)
  subscribedAt DateTime @default(now())
}

model StoreSetting {
  key       String   @id // e.g., "general", "notifications", "tax"
  value     Json
  updatedAt DateTime @updatedAt
}
```
