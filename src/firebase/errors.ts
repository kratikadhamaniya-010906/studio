export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any; // Data being written/created/updated
};

/**
 * A custom error class to represent Firestore permission denied errors with rich context.
 */
export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const message = `Firestore Permission Denied: The following request was denied by Firestore Security Rules: ${JSON.stringify(
      {
        method: context.operation,
        path: `/databases/(default)/documents/${context.path}`,
        // In a real scenario, you'd get the auth object from the current user state
        // This is a simplified representation for the error message.
        auth: { uid: 'some-user-id', token: 'some-user-token' },
      },
      null,
      2
    )}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;
  }
}
