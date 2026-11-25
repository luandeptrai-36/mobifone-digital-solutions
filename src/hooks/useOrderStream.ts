import { useEffect, useRef, useState, useCallback } from 'react';
import { CustomerPurchaseInquiryInput } from '../context/InquiriesContext';
import {
  AdminOrderRecord,
  formatVnd,
} from '../services/api';

export interface OrderStreamEvent {
  id: string;
  ticketId: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  selectedProducts: string[];
  totalPostTrialPriceFormatted: string;
  receivedAt: string;
  orderRecord?: AdminOrderRecord;
}

// Registry of active stream stop callbacks so auth changes (login/logout/401) can halt all streams immediately
const activeStreamStoppers = new Set<() => void>();

export function stopAllActiveOrderStreams() {
  activeStreamStoppers.forEach((stop) => stop());
  activeStreamStoppers.clear();
}

// Queue of incoming real user orders to be dispatched
let pendingRealtimeQueue: AdminOrderRecord[] = [];

export function queueIncomingRealtimeOrder(record: AdminOrderRecord) {
  pendingRealtimeQueue.push(record);
}

interface UseOrderStreamOptions {
  enabled: boolean;
  onNewOrder?: (
    orderInput: CustomerPurchaseInquiryInput,
    eventMeta: OrderStreamEvent
  ) => void;
}

/**
 * Real-time order stream hook for real user actions.
 * Only processes real user orders queued via queueIncomingRealtimeOrder.
 * Does not generate any fake/mock orders automatically.
 */
export function useOrderStream({ enabled, onNewOrder }: UseOrderStreamOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [streamEvents, setStreamEvents] = useState<OrderStreamEvent[]>([]);
  const timerRef = useRef<number | null>(null);
  const onNewOrderRef = useRef(onNewOrder);

  useEffect(() => {
    onNewOrderRef.current = onNewOrder;
  }, [onNewOrder]);

  const stopStream = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const clearStreamState = useCallback(() => {
    stopStream();
    setStreamEvents([]);
  }, [stopStream]);

  const dispatchOrderEvent = useCallback((record: AdminOrderRecord) => {
    const nowStr = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const inquiryInput: CustomerPurchaseInquiryInput = {
      ticketId: record.code,
      companyName: record.companyName,
      taxId: record.taxId,
      contactName: record.contactName,
      position: record.department,
      phone: record.contactPhone,
      email: record.contactEmail,
      province: 'Hà Nội',
      selectedProducts: [record.productName],
      userScale: '100 - 300 nhân sự',
      trialDuration: record.billingCycle,
      totalPostTrialPriceFormatted: formatVnd(record.valueVnd),
      notes: record.notes,
    };

    const eventMeta: OrderStreamEvent = {
      id: `sse-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ticketId: record.code,
      companyName: record.companyName,
      contactName: record.contactName,
      phone: record.contactPhone,
      email: record.contactEmail,
      selectedProducts: [record.productName],
      totalPostTrialPriceFormatted: formatVnd(record.valueVnd),
      receivedAt: nowStr,
      orderRecord: record,
    };

    setStreamEvents((prev) => [eventMeta, ...prev.slice(0, 14)]);
    if (onNewOrderRef.current) {
      onNewOrderRef.current(inquiryInput, eventMeta);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      clearStreamState();
      return;
    }

    setIsConnected(true);

    // Poll for real user orders queued via customer actions
    timerRef.current = window.setInterval(() => {
      if (pendingRealtimeQueue.length > 0) {
        const nextOrder = pendingRealtimeQueue.shift()!;
        dispatchOrderEvent(nextOrder);
      }
    }, 2000);

    activeStreamStoppers.add(clearStreamState);

    return () => {
      clearStreamState();
      activeStreamStoppers.delete(clearStreamState);
    };
  }, [enabled, clearStreamState, dispatchOrderEvent]);

  return {
    isConnected,
    streamEvents,
    stopStream: clearStreamState,
  };
}
