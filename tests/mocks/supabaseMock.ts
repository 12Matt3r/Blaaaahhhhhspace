import { vi } from 'vitest';

type PostgrestSingleResult<T> = Promise<{ data: T | null; error: null | { message: string } }>;

export const makeSupabaseMock = (opts?: {
  session?: object | null;
  tableData?: unknown;
}) => {
  const single = vi.fn().mockResolvedValue({ data: opts?.tableData ?? null, error: null });

  const chain = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockReturnThis(),
    single, // finalizer for many chains
  };

  const from = vi.fn().mockReturnValue(chain);

  const getSession = vi.fn().mockResolvedValue({
    data: { session: opts?.session ?? null },
    error: null,
  });

  const onAuthStateChange = vi.fn().mockImplementation((_cb) => ({
    data: { subscription: { unsubscribe: vi.fn() } },
    error: null,
  }));

  const signInWithPassword = vi.fn().mockResolvedValue({ data: {}, error: null });
  const signOut = vi.fn().mockResolvedValue({ error: null });

  const storageFrom = vi.fn().mockReturnValue({
    upload: vi.fn().mockResolvedValue({ data: { path: 'x' }, error: null }),
    getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: 'https://...' }, error: null }),
  });

  return {
    auth: {
      getSession,
      onAuthStateChange,
      signInWithPassword,
      signOut,
    },
    from,
    storage: { from: storageFrom },
    // expose internals if you want to assert on calls
    _internals: { chain, from, getSession, single, onAuthStateChange },
  };
};
