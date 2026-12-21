# Interface, Not Abstract Class, For Mock Swap

A real and a mock service share a TypeScript `interface` that both implement, and the app config swaps one for the other at provider time:

```ts
export interface OrdersApiInterface {
  getOrders(): Observable<Order[]>;
  // ...the public surface both implementations must honor
}

@Injectable()
export class OrdersApiService implements OrdersApiInterface { /* real */ }

@Injectable()
export class MockOrdersApiService implements OrdersApiInterface { /* mock */ }

export const ORDERS_API = new InjectionToken<OrdersApiInterface>('OrdersApi');

// app config - one token, swap the implementation
{ provide: ORDERS_API, useClass: environment.useMocks ? MockOrdersApiService : OrdersApiService }
```

## Why

The mock and the real service keep one surface, held by the compiler, so a call the mock lacks fails the build and never a run.

## How To Apply

- Declare an `interface` for the service's public surface, named after its concept with an `Interface` suffix (`XInterface`), and write `implements` on both `XService` and `MockXService`.
- Swap via `useClass` at the app-config layer.
- An interface is erased at runtime, so it cannot be a DI token: the token is an `InjectionToken<XInterface>`.
- With the concrete service as the token, a consumer sees every method of the real service, and a call to one the interface lacks compiles and fails on the mock.
- An `abstract class` port only earns its keep when several production implementations coexist, never for mock substitution.
- `implements` on both sides makes the compiler enforce parity. With bare structural typing a missing method only bites at runtime.
- An interface adds no inheritance, no runtime layer and nothing to construct, which keeps the DI seam simple.

## Related

- [Code Principles](../code/code-principles.md)
- [General Working Rules](../behavior/general-working-rules.md)
