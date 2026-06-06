import type {
  InferSelectModel,
  InferInsertModel,
} from "drizzle-orm";
import type {
  cart as cartTable,
  cartItem as cartItemTable,
  order as orderTable,
  orderItem as orderItemTable,
  payment as paymentTable,
  shipment as shipmentTable,
  shipmentEvent as shipmentEventTable,
} from "@/db/schema/commerce";

export type Cart = InferSelectModel<typeof cartTable>;
export type NewCart = InferInsertModel<typeof cartTable>;

export type CartItem = InferSelectModel<typeof cartItemTable>;
export type NewCartItem = InferInsertModel<typeof cartItemTable>;

export type Order = InferSelectModel<typeof orderTable>;
export type NewOrder = InferInsertModel<typeof orderTable>;
export type OrderStatus = Order["status"];

export type OrderItem = InferSelectModel<typeof orderItemTable>;
export type NewOrderItem = InferInsertModel<typeof orderItemTable>;

export type Payment = InferSelectModel<typeof paymentTable>;
export type NewPayment = InferInsertModel<typeof paymentTable>;

export type Shipment = InferSelectModel<typeof shipmentTable>;
export type NewShipment = InferInsertModel<typeof shipmentTable>;

export type ShipmentEvent = InferSelectModel<typeof shipmentEventTable>;
export type NewShipmentEvent = InferInsertModel<typeof shipmentEventTable>;

export interface CartItemWithProduct extends CartItem {
  product: {
    id: string;
    name: string;
    slug: string;
    price: string;
    compareAtPrice: string | null;
  };
}

export interface CartWithItems extends Cart {
  items: CartItemWithProduct[];
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
  payment: Payment | null;
  shipments: ShipmentWithEvents[];
}

export interface ShipmentWithEvents extends Shipment {
  events: ShipmentEvent[];
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
}
