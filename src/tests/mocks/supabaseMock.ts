import { vi } from 'vitest';

const createMockQueryBuilder = (data: any, error: any) => {
  const queryBuilder: any = {};

  const then = (onfulfilled: (value: { data: any; error: any; }) => any, onrejected: (reason: any) => any) => {
    // If the mock was created with an error, reject the promise
    if (error) {
      return Promise.reject(error).catch(onrejected);
    }
    // Otherwise, resolve with the data
    return Promise.resolve({ data, error }).then(onfulfilled, onrejected);
  };

  // All chainable methods return the queryBuilder itself
  Object.assign(queryBuilder, {
    select: vi.fn(() => queryBuilder),
    insert: vi.fn(() => queryBuilder),
    update: vi.fn(() => queryBuilder),
    delete: vi.fn(() => queryBuilder),
    from: vi.fn(() => queryBuilder),
    eq: vi.fn(() => queryBuilder),
    in: vi.fn(() => queryBuilder),
    order: vi.fn(() => queryBuilder),
    limit: vi.fn(() => queryBuilder),
    // Methods that terminate the chain and return a promise
    // should return a thenable object.
    single: vi.fn(() => ({ then })),
    maybeSingle: vi.fn(() => ({ then })),
    range: vi.fn(() => ({ then })),
    rpc: vi.fn((..._args: any[]) => ({ then })),
    // The builder itself is thenable
    then,
  });

  return queryBuilder;
};

export const createSupabaseMock = (data: any = {}, error: any = null) => {
  const mockQueryBuilder = createMockQueryBuilder(data, error);

  return {
    from: vi.fn(() => mockQueryBuilder),
    auth: {
      getSession: vi.fn().mockResolvedValue({
        data: { session: data?.session || null },
        error,
      }),
      onAuthStateChange: vi.fn((callback: (event: string, session: any | null) => void) => {
        // In tests, we can now grab this callback and trigger auth state changes manually.
        // For a default behavior, we can simulate an initial state check.
        if (data?.session) {
          callback('INITIAL_SESSION', data.session);
        } else {
          callback('INITIAL_SESSION', null);
        }

        return {
          data: {
            subscription: {
              unsubscribe: vi.fn(),
            },
          },
        };
      }),
      signInWithPassword: vi.fn().mockResolvedValue({
        data: { user: data?.user || { id: 'test-user' }, session: data?.session || { access_token: 'test-token' } },
        error,
      }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      signUp: vi.fn().mockResolvedValue({
        data: { user: data?.user || { id: 'test-user' }, session: data?.session || { access_token: 'test-token' } },
        error,
      }),
    },
    storage: {
      from: vi.fn(() => ({
        upload: vi.fn().mockResolvedValue({ data: { path: 'mock-path' }, error: null }),
        getPublicUrl: vi.fn(() => ({ data: { publicUrl: 'https://mock.url/mock-path' } })),
      })),
    },
    rpc: mockQueryBuilder.rpc,
  };
};
