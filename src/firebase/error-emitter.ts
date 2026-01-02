// A simple event emitter for handling global errors like permission denied.

type Listener<T> = (data: T) => void;

class EventEmitter<T> {
  private listeners: Set<Listener<T>> = new Set();

  on(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    // Return an unsubscribe function
    return () => this.listeners.delete(listener);
  }

  emit(data: T): void {
    this.listeners.forEach(listener => listener(data));
  }
}

// We are specifically creating an emitter for FirestorePermissionError
import type { FirestorePermissionError } from './errors';
export const errorEmitter = new EventEmitter<FirestorePermissionError>();
