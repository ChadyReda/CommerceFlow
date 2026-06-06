"use client";

import {
  Package,
  Truck,
  MapPin,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ShipmentWithEvents } from "../types";

const SHIPMENT_LABELS: Record<string, string> = {
  pending: "Awaiting Shipment",
  label_created: "Label Created",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  failed: "Delivery Failed",
};

interface ShipmentTrackingProps {
  shipment: ShipmentWithEvents;
  orderStatus: string;
}

export function ShipmentTracking({ shipment, orderStatus }: ShipmentTrackingProps) {
  if (orderStatus === "pending" || orderStatus === "confirmed") {
    return (
      <div className="rounded-lg border p-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="size-4" />
          Shipment will be created once the order is processed.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium">
            {shipment.carrier ?? "Carrier not assigned"}
          </span>
          {shipment.trackingNumber ? (
            <Badge variant="outline" className="font-mono text-xs">
              {shipment.trackingNumber}
            </Badge>
          ) : null}
        </div>
        <Badge>{SHIPMENT_LABELS[shipment.status] ?? shipment.status}</Badge>
      </div>

      <div className="relative ml-2 space-y-4">
        {shipment.events.length > 0 ? (
          shipment.events.map((event, i) => (
            <div key={event.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                    i === 0
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i === 0 ? (
                    <CheckCircle className="size-3" />
                  ) : (
                    <MapPin className="size-3" />
                  )}
                </div>
                {i < shipment.events.length - 1 ? (
                  <div className="mt-1 h-full w-px bg-border" />
                ) : null}
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium">{event.status}</p>
                {event.location ? (
                  <p className="text-xs text-muted-foreground">
                    {event.location}
                  </p>
                ) : null}
                {event.note ? (
                  <p className="text-xs text-muted-foreground">{event.note}</p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {new Date(event.createdAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Package className="size-4" />
            No tracking events yet
          </div>
        )}
      </div>
    </div>
  );
}
